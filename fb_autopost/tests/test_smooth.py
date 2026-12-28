import numpy as np
import pytest
from PIL import Image

pytest.importorskip("scipy")
import smooth  # noqa: E402


def _anh_khan(rng):
    """Ảnh giả: khăn trắng có vân, túi xanh có sọc trắng (rembg xoá nhầm) và quai tạo lòng quai thấy khăn."""
    img = 225 + rng.normal(0, 14, (400, 400, 3))                      # khăn: vân rõ
    img[200:360, 80:320] = [40, 110, 60] + rng.normal(0, 25, (160, 240, 3))  # thân túi
    img[60:200, 120:140] = [40, 110, 60]                               # quai trái
    img[60:200, 260:280] = [40, 110, 60]                               # quai phải
    img[60:80, 120:280] = [40, 110, 60]                                # quai trên
    img[270:282, 80:320] = 230 + rng.normal(0, 14, (12, 240, 3))       # sọc len trắng
    raw = np.zeros((400, 400), np.float32)
    raw[200:360, 80:320] = 1
    raw[60:200, 120:140] = raw[60:200, 260:280] = raw[60:80, 120:280] = 1
    raw[271:281, 90:310] = 0                                           # rembg xoá nhầm sọc trắng
    raw[195:205, 320:330] = 0.3                                        # khoen kim loại: rembg chỉ chấm 0.3
    img[195:205, 320:330] = [200, 170, 90]
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)), raw


def _hai_model(monkeypatch, raw, second=None, flipped=None):
    second = raw if second is None else second
    monkeypatch.setattr(smooth, "_raw_mask", lambda _: raw)
    monkeypatch.setattr(smooth, "_second_masks", lambda _: (second, second if flipped is None else flipped))


def test_lam_tron_nen_giu_nguyen_hang(monkeypatch):
    img, raw = _anh_khan(np.random.default_rng(0))
    _hai_model(monkeypatch, raw)
    out = np.asarray(smooth.smooth_background(img), dtype=np.float32)
    src = np.asarray(img, dtype=np.float32)
    assert np.array_equal(out[200:360, 80:320], src[200:360, 80:320])   # thân túi + sọc trắng y nguyên
    assert np.array_equal(out[195:205, 320:330], src[195:205, 320:330])  # khoen giữ nguyên
    assert out[5:40, 5:395].std() < src[5:40, 5:395].std() / 3          # nền khăn hết vân
    assert out[100:190, 160:240].std() < src[100:190, 160:240].std() / 3  # lòng quai cũng trơn


def test_tach_nen_khong_chac_thi_giu_anh_goc(monkeypatch):
    img, raw = _anh_khan(np.random.default_rng(1))
    raw[20:180, 300:390] = 0.2  # mảng hoa văn nệm bị chấm "có thể là hàng", dính sát quai
    raw[180:200, 300:320] = 0.2
    _hai_model(monkeypatch, raw)
    assert np.array_equal(np.asarray(smooth.smooth_background(img)), np.asarray(img))


def test_loi_thi_giu_anh(monkeypatch):
    img, _ = _anh_khan(np.random.default_rng(2))
    monkeypatch.setattr(smooth, "_raw_mask", lambda _: 1 / 0)
    monkeypatch.setattr(smooth, "_second_masks", lambda _: 1 / 0)
    assert smooth.maybe_smooth(img) is img
    monkeypatch.setattr(smooth, "ENABLED", False)
    assert smooth.maybe_smooth(img) is img


def test_model_2_giu_phan_model_1_bo_sot(monkeypatch):
    """Model 1 bỏ sót cả mảng hàng (vành nón trắng) mà vẫn "chắc": model 2 thấy thì vẫn giữ nguyên."""
    img, raw = _anh_khan(np.random.default_rng(3))
    second = raw.copy()
    raw = raw.copy()
    raw[300:360, 80:320] = 0  # model 1: mất nửa dưới thân túi
    _hai_model(monkeypatch, raw, second)
    out = np.asarray(smooth.smooth_background(img), dtype=np.float32)
    src = np.asarray(img, dtype=np.float32)
    assert np.array_equal(out[200:360, 80:320], src[200:360, 80:320])


def test_lat_anh_lech_thi_giu_anh_goc(monkeypatch):
    """Ảnh cận cảnh khó: model 2 đoán khác hẳn khi lật ảnh → không làm trơn, giữ ảnh gốc."""
    img, raw = _anh_khan(np.random.default_rng(4))
    flipped = raw.copy()
    flipped[200:280, 80:200] = 0
    _hai_model(monkeypatch, raw, raw, flipped)
    info = {}
    assert np.array_equal(np.asarray(smooth.smooth_background(img, info=info)), np.asarray(img))
    assert "lật ảnh" in info["skip"]


def test_bai_anh_uu_tien_anh_da_lam_tron(monkeypatch):
    """Ảnh còn nền khăn gốc xếp sau, tối đa 2 ảnh; thiếu thì bù ảnh đã làm trơn chưa chọn."""
    autopost = pytest.importorskip("autopost")
    names = [f"IMG_{i}.jpg" for i in range(8)]
    monkeypatch.setattr(autopost, "ROUGH_BG", {"IMG_0.jpg", "IMG_1.jpg", "IMG_2.jpg", "IMG_7.jpg"})
    assert autopost.prefer_smooth([0, 1, 2, 3, 4, 5], names) == [3, 4, 5, 6, 0, 1]
    assert autopost.prefer_smooth([3, 0, 4], names) == [3, 4, 0]
    monkeypatch.setattr(autopost, "ROUGH_BG", set(names))  # toàn ảnh nền gốc: giữ nguyên lựa chọn
    assert autopost.prefer_smooth([2, 0, 1, 5], names) == [2, 0, 1, 5]


def test_mang_nen_tach_roi_khac_mau_thi_giu():
    """Lòng túi tối lộ ở góc ảnh (tách rời nền khăn chính, màu không có trong nền) giữ nguyên; mảng nệm hoa văn
    tách rời nhưng cùng màu với chỗ khác trên nệm thì vẫn làm trơn."""
    rgb = np.full((200, 200, 3), 230.0)                 # khăn trắng
    region = np.zeros((200, 200), bool)
    region[60:200, 40:200] = True                       # túi (chạm mép phải, dưới)
    region[0:60, 120:130] = True                        # quai chia góc trên phải thành mảng riêng
    rgb[0:60, 130:200] = [60, 10, 20]                   # lòng túi đỏ sẫm ở góc
    out = smooth.keep_odd_parts(rgb, region)
    assert out[0:60, 130:200].all() and not out[0:60, 0:120].any()
    rgb[0:60, 0:60] = [60, 10, 20]                      # nền chính cũng có mảng màu này (nệm hoa văn)
    assert not smooth.keep_odd_parts(rgb, region)[0:60, 130:200].any()


def test_khan_trong_long_quai_model_1_lap_kin_van_lam_tron(monkeypatch):
    """Model 1 (isnet) lấp kín lòng quai bằng khăn, model 2 chắc chắn là nền (ảnh thường lẫn ảnh lật):
    lòng quai vẫn làm trơn. Sọc len trắng nằm giữa thân túi chỉ model 1 thấy thì vẫn giữ nguyên."""
    img, raw = _anh_khan(np.random.default_rng(5))
    second = raw.copy()
    raw = raw.copy()
    raw[80:200, 140:260] = 0.85      # model 1: lòng quai thành "hàng"
    raw[271:281, 100:300] = 1        # model 1 thấy sọc trắng
    second[271:281, 90:310] = 0.02   # model 2 bỏ sót sọc trắng (sọc bị thân túi bao kín)
    _hai_model(monkeypatch, raw, second)
    out = np.asarray(smooth.smooth_background(img), dtype=np.float32)
    src = np.asarray(img, dtype=np.float32)
    assert out[100:190, 160:240].std() < src[100:190, 160:240].std() / 3  # lòng quai trơn
    assert np.array_equal(out[200:360, 80:320], src[200:360, 80:320])     # thân túi + sọc trắng y nguyên
    assert np.array_equal(out[60:200, 120:140], src[60:200, 120:140])     # quai y nguyên


def test_mang_model_2_khong_chac_thi_giu():
    """Lòng quai model 1 lấp kín: model 2 không chắc là nền (≥ CLEAR_BG) thì giữ (nghi ngờ là giữ); chắc là nền
    thì làm trơn, bản quai giữ nguyên. Dải viền ngoài chạm nền chính thì luôn giữ như cũ."""
    region = np.zeros((300, 300), bool)
    region[50:250, 50:250] = True                       # model 1: quai + lòng quai là một khối
    b = np.zeros((300, 300), np.float32)
    b[50:250, 50:250] = 1
    b[65:235, 65:235] = 0.2                             # lòng quai: model 2 không chắc
    first = region.astype(np.float32)
    assert smooth.drop_one_model_bg(region, first, b, b).sum() == region.sum()
    b[65:235, 65:235] = 0.0                             # model 2 chắc là nền
    out = smooth.drop_one_model_bg(region, first, b, b)
    assert not out[75:225, 75:225].any()
    assert out[50:65, 50:250].all() and out[235:250, 50:250].all() and out[50:250, 50:65].all()
    edge = np.zeros((300, 300), np.float32)
    edge[60:240, 60:240] = 1                            # dải 10px quanh mép: chỉ model 1 thấy, chạm nền chính
    assert smooth.drop_one_model_bg(region, first, edge, edge).sum() == region.sum()


def test_khe_phang_li_tren_anh_da_lam_tron_thi_bo():
    """Cảnh mở đầu Reels tách từ ảnh đã làm trơn: khe giữa quai và thân túi là nền xám phẳng lì, model 2 chỉ chấm
    0.2–0.4 → vẫn tính là nền. Mảng có vân (len) mà model 2 không chắc thì giữ."""
    rng = np.random.default_rng(6)
    region = np.zeros((300, 300), bool)
    region[50:250, 50:250] = True
    b = np.zeros((300, 300), np.float32)
    b[50:250, 50:250] = 1
    b[65:235, 65:235] = 0.3
    first = region.astype(np.float32) * 0.3
    first[50:250, 50:250][b[50:250, 50:250] == 1] = 1
    rgb = np.repeat((200 + rng.normal(0, 25, (300, 300)))[..., None], 3, axis=2).astype(np.float32)
    rgb[65:235, 65:235] = 210 + rng.normal(0, 1.0, (170, 170, 1))   # nền đã làm trơn
    out = smooth.drop_one_model_bg(region, first, b, b, rgb)
    assert not out[75:225, 75:225].any() and out[50:65, 50:250].all()
    rgb[65:235, 65:235] = 200 + rng.normal(0, 25, (170, 170, 1))    # có vân: không chắc thì giữ
    assert smooth.drop_one_model_bg(region, first, b, b, rgb).sum() == region.sum()


def test_long_quai_chi_1_chieu_anh_thay_van_lam_tron(monkeypatch):
    """Model 2 lấp kín lòng quai thấy khăn chỉ trên ảnh thường (ảnh lật đúng là nền): ảnh không bị coi là
    "lật ảnh lệch", lòng quai vẫn làm trơn, thân túi và quai giữ nguyên."""
    img, raw = _anh_khan(np.random.default_rng(6))
    second = raw.copy()
    second[80:200, 140:260] = 0.99   # ảnh thường: lòng quai thành "hàng"; ảnh lật (raw): nền
    _hai_model(monkeypatch, raw, second, raw)
    info = {}
    out = np.asarray(smooth.smooth_background(img, info=info), dtype=np.float32)
    src = np.asarray(img, dtype=np.float32)
    assert "skip" not in info
    assert np.array_equal(out[200:360, 80:320], src[200:360, 80:320])
    assert np.array_equal(out[60:200, 120:140], src[60:200, 120:140])     # quai trái y nguyên
    assert out[100:190, 160:240].std() < src[100:190, 160:240].std() / 3  # lòng quai trơn


def test_mang_lech_khac_mau_nen_trong_long_quai_thi_giu_anh_goc(monkeypatch):
    """Mảng chỉ 1 chiều ảnh coi là hàng mà màu khác hẳn nền khăn (lòng túi tối...) không phải lòng quai
    thấy khăn: vẫn giữ ảnh gốc như trước."""
    img, raw = _anh_khan(np.random.default_rng(7))
    arr = np.asarray(img).copy()
    arr[80:200, 140:260] = [30, 20, 25]
    img = Image.fromarray(arr)
    second = raw.copy()
    second[80:200, 140:260] = 0.99
    _hai_model(monkeypatch, raw, second, raw)
    info = {}
    assert np.array_equal(np.asarray(smooth.smooth_background(img, info=info)), np.asarray(img))
    assert "lật ảnh" in info["skip"]
