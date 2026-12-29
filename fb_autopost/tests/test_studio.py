import numpy as np
import pytest
from PIL import Image

pytest.importorskip("scipy")
import studio  # noqa: E402


def test_fill_yarn_holes_lap_soc_len_trang_giu_long_quai():
    """Sọc len trắng bị xoá nhầm (có vân) được lấp lại; lỗ phẳng như nền cũ (lòng quai) vẫn trong suốt."""
    rng = np.random.default_rng(0)
    img = np.full((120, 200, 3), 232.0) + rng.normal(0, 1.0, (120, 200, 3))          # vải nền phẳng
    img[20:100, 20:180] = [40, 110, 60] + rng.normal(0, 30, (80, 160, 3))            # thân túi len xanh
    img[50:60, 40:160] = 232 + rng.normal(0, 25, (10, 120, 3))                       # sọc len trắng (có vân)
    img[70:95, 40:80] = 232 + rng.normal(0, 1.0, (25, 40, 3))                        # lòng quai: thấy vải nền
    alpha = np.zeros((120, 200), np.uint8)
    alpha[20:100, 20:180] = 255
    alpha[50:60, 40:160] = 0
    alpha[70:95, 40:80] = 0
    rgb = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
    out = np.asarray(studio.fill_yarn_holes(rgb, Image.fromarray(alpha)))
    assert out[52:58, 50:150].min() == 255
    assert out[75:90, 45:75].max() == 0


def test_clear_loops_xoa_long_quai_dinh_khan_giu_non_trang():
    """Túi sẫm màu: lòng quai rembg nhận nhầm là hàng (thấy khăn) bị xoá. Nón trắng trên khăn trắng: giữ nguyên."""
    rng = np.random.default_rng(0)
    img = np.full((300, 300, 3), 230.0) + rng.normal(0, 6, (300, 300, 3))    # khăn kem
    img[100:298, 5:295] = [25, 30, 60]                                       # thân túi navy
    img[50:100, 120:132] = img[50:100, 168:180] = img[50:62, 120:180] = [25, 30, 60]  # quai
    alpha = np.zeros((300, 300), np.uint8)
    alpha[100:298, 5:295] = 255
    alpha[50:100, 120:180] = 255                                             # rembg lấy cả lòng quai
    rgb = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
    out = np.asarray(studio.clear_loops(rgb, Image.fromarray(alpha)))
    assert out[66:96, 136:164].max() == 0      # lòng quai: trong suốt
    assert out[110:290, 15:285].min() == 255   # thân túi giữ nguyên
    assert out[52:60, 128:172].min() == 255    # bản quai giữ nguyên
    white = np.full((200, 200, 3), 235.0) + rng.normal(0, 6, (200, 200, 3))
    hat = np.zeros((200, 200), np.uint8)
    hat[30:170, 30:170] = 255
    same = np.asarray(studio.clear_loops(Image.fromarray(np.clip(white, 0, 255).astype(np.uint8)), Image.fromarray(hat)))
    assert np.array_equal(same, hat)


def test_clear_loops_xoa_khan_phang_giua_quai_va_mieng_tui():
    """Túi mint: khe giữa quai dày và miệng túi lộ mặt khăn trắng sáng hơn khăn quanh túi (rembg lấy luôn).
    Bị quai + thân túi bao gần kín nên phép xét vòng quanh coi như sọc len; nhận ra nhờ mặt khăn phẳng, len có vân."""
    rng = np.random.default_rng(1)
    yy, xx = np.mgrid[0:400, 0:400]
    yarn = (((yy + xx) % 2) * 60 - 30)[..., None]                           # vân len: sáng tối xen kẽ
    img = np.array([215.0, 200, 180]) + rng.normal(0, 3, (400, 400, 3))     # khăn kem
    mint = np.array([110.0, 200, 200]) + yarn
    img[200:390, 10:390] = mint[200:390, 10:390]                            # thân túi
    img[120:170, 60:340] = mint[120:170, 60:340]                            # bản quai phía trên
    img[120:200, 60:100] = mint[120:200, 60:100]
    img[120:200, 300:340] = mint[120:200, 300:340]
    img[170:200, 100:300] = np.array([226.0, 226, 216]) + rng.normal(0, 2, (30, 200, 3))  # khăn trong khe, sáng hơn
    img[280:310, 30:370] = (np.array([236.0, 236, 228]) + yarn)[280:310, 30:370]           # sọc len trắng
    alpha = np.zeros((400, 400), np.uint8)
    alpha[200:390, 10:390] = 255
    alpha[120:200, 60:340] = 255                                             # rembg lấy cả khe
    rgb = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
    out = np.asarray(studio.clear_loops(rgb, Image.fromarray(alpha)))
    assert out[175:195, 110:290].max() == 0      # khăn trong khe: trong suốt
    assert out[210:380, 20:380].min() == 255     # thân túi và sọc len trắng giữ nguyên
    assert out[125:165, 70:330].min() == 255     # bản quai giữ nguyên


def test_edge_contact_nhan_dau_vanh_non_bi_khung_cat():
    # Nón chạm mép trên 5% chiều ngang (đầu vành bị khung cắt): phải tính là chạm mép
    m = np.zeros((400, 600), bool)
    m[0:300, 200:230] = True
    m[100:300, 100:500] = True
    contact = studio.edge_contact(m)
    assert contact["top"] == pytest.approx(30 / 600)
    assert [k for k, c in contact.items() if c > studio.TOUCH_EDGE] == ["top"]
    # Nằm gọn trong khung: không chạm mép nào
    inside = np.zeros((400, 600), bool)
    inside[50:350, 100:500] = True
    assert max(studio.edge_contact(inside).values()) == 0


def test_anh_nen_tron_bo_anh_cham_mep_dung_anh_sau(monkeypatch):
    import autopost

    def fake(data):
        if data == b"cham":
            raise ValueError("sản phẩm chạm mép ảnh gốc (top)")
        return b"jpeg"
    monkeypatch.setattr(studio, "studio_image", fake)
    got = autopost.make_studio_photo([("IMG_1.jpg", b"cham", "image/jpeg"), ("IMG_2.jpg", b"ok", "image/jpeg")])
    assert got == ("nen-tron_IMG_2.jpg", b"jpeg", "image/jpeg")
    assert autopost.make_studio_photo([("IMG_1.jpg", b"cham", "image/jpeg")]) is None


def test_anh_ghep_bo_anh_cham_mep(monkeypatch):
    """Ảnh ghép nền không dùng ảnh gốc có hàng chạm mép khung (dây đeo bị cắt ngang, lỗi bài 22/12)."""
    import io
    import scene

    def png(color):
        buf = io.BytesIO()
        Image.new("RGB", (40, 30), color).save(buf, "PNG")
        return buf.getvalue()

    clean, cut_off = png("navy"), png("teal")

    def fake_cutout(data, fill_holes=False, robust=False):
        assert robust
        img = Image.new("RGBA", (40, 30))
        img.info["touches"] = ["top"] if data == cut_off else []
        img.info["src"] = "cham" if data == cut_off else "sach"
        return img
    monkeypatch.setattr(studio, "cutout", fake_cutout)
    monkeypatch.setattr(studio, "check_mask", lambda cut, size: None)
    assert [c.info["src"] for c in scene.cutouts([cut_off, clean])] == ["sach"]
    with pytest.raises(ValueError, match="chạm mép"):
        scene.cutouts([cut_off])


def test_anh_ghep_tach_2_model_lech_thi_dung_cach_cu(monkeypatch):
    """Ảnh ghép lấy vùng hàng từ 2 model (giữ miếng da trắng đầu quai, lỗi bài 30/12); 2 model lệch nhau thì
    dùng lại cách 1 model + lấp lỗ."""
    import io
    import scene
    buf = io.BytesIO()
    Image.new("RGB", (40, 30), "red").save(buf, "PNG")
    calls = []

    def fake_cutout(data, fill_holes=False, robust=False):
        calls.append("robust" if robust else "fill" if fill_holes else "plain")
        if robust:
            raise ValueError("ảnh khó tách nền (lật ảnh lệch 9%)")
        img = Image.new("RGBA", (40, 30))
        img.info["touches"] = []
        return img
    monkeypatch.setattr(studio, "cutout", fake_cutout)
    monkeypatch.setattr(studio, "check_mask", lambda cut, size: None)
    assert len(scene.cutouts([buf.getvalue()])) == 1
    assert calls == ["robust", "fill"]


def test_anh_nen_tron_dung_mat_na_2_model(monkeypatch):
    """Ảnh nền trơn lấy vùng hàng từ smooth.product_mask (2 model); 2 model lệch nhau thì bỏ ảnh."""
    import io
    import numpy as np
    import pytest
    from PIL import Image
    import smooth
    import studio
    img = Image.new("RGB", (1000, 800), (200, 200, 200))
    buf = io.BytesIO()
    img.save(buf, "JPEG")
    data = buf.getvalue()

    def region(box):
        def fake(im, info=None):
            if box is None:
                info["skip"] = "ảnh khó tách nền (lật ảnh lệch 9%)"
                return None
            m = np.zeros((im.height, im.width), bool)
            m[box[1]:box[3], box[0]:box[2]] = True
            return m
        return fake

    monkeypatch.setattr(smooth, "product_mask", region((200, 150, 800, 650)))
    cut = studio.cutout(data, robust=True)
    assert abs(cut.width - 600) <= 4 and abs(cut.height - 500) <= 4 and not cut.info["touches"]
    assert studio.studio_image(data, accent=(80, 160, 60))[:2] == b"\xff\xd8"
    monkeypatch.setattr(smooth, "product_mask", region(None))
    with pytest.raises(ValueError, match="lật ảnh"):
        studio.studio_image(data, accent=(80, 160, 60))
