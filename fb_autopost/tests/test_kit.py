"""Bộ bài đăng thủ công: mỗi nơi một bản, chỉ dùng chữ của caption đã duyệt."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import kit  # noqa: E402

CAP = ("Quà Noel cho cô bạn mê pastel 🎄\n\nTúi len nắp lon xanh mint, nắp lon móc xen vào len. Shop làm khoá kéo vàng."
       "\n\nTúi có sẵn, 600K. Nhắn Page hoặc Zalo 0393682903.\n\n#tuinaplon #tuilenhandmade")


def test_ban_nhom_mua_ban_va_marketplace():
    post = kit.buyer_group_post("Túi len xanh mint nắp lon - 600K (DONE)", CAP, "Túi xách")
    assert post.startswith("Túi len xanh mint nắp lon handmade") and "Giá 600K" in post
    assert "Mình làm khoá kéo vàng" in post and "Shop" not in post
    mk = kit.marketplace("Túi len xanh mint nắp lon - 600K", CAP, "Túi xách")
    assert mk["price"] == 600000 and mk["title"] == "Túi len xanh mint nắp lon handmade"
    assert "giao trong ngày" in mk["description"]
    assert kit.marketplace("Nón đỏ phối viền đen - 300K", CAP, "Nón")["category"].endswith("(nón, mũ)")


def test_ba_ban_khac_nhau_cho_moi_mau():
    state = json.loads((ROOT / "posted.json").read_text(encoding="utf-8"))
    for e in list(state["posted"].values())[-5:]:
        md = "\n".join(kit.kit_markdown(e))
        blocks = md.split("```text")[1:]
        texts = [b.split("```")[0].strip() for b in blocks]
        assert len(texts) == len(set(texts)), e["name"]


def test_ten_ngan_va_bang_mau():
    import autopost
    import remotion_reel as rr
    from datetime import date
    assert rr.short_label("Túi len xanh phối trắng - 550K") == "Xanh phối trắng"
    assert rr.short_label("Nón đỏ phối viền đen - 300K (DONE)") == "Đỏ viền đen"
    assert len(rr.short_label("Túi len cam đựng phụ kiện có 2 ngăn bên trong - 300K")) <= 26
    state = {"posted": {
        "A": {"name": "Túi len vàng nắp lon - 600K", "post_id": "1", "publish_at": "2026-12-10T11:30:00+07:00",
              "images": ["ghep-nen_IMG_1.jpg", "IMG_1.jpg"], "category": "Túi xách"},
        "B": {"name": "Nón đỏ phối viền đen - 300K", "post_id": "2", "publish_at": "2026-12-09T11:30:00+07:00",
              "images": ["IMG_9.jpg"], "category": "Nón"},
        "C": {"name": "Túi len hồng - 500K", "post_id": "3", "publish_at": "2026-12-30T11:30:00+07:00"},
        "D": {"name": "Túi len trắng - 600K", "post_id": "4", "publish_at": "2026-12-11T11:30:00+07:00"}}}
    items = autopost.catalog_items(state, {"D"}, date(2026, 12, 24))
    assert [i["folder"] for i in items] == ["A", "B"]  # túi trước nón; bỏ mẫu chưa lên và mẫu đã bán
    assert items[0]["image"] == "IMG_1" and items[0]["price"] == "600K"


def test_chon_anh_dep_bo_anh_dinh_mep(monkeypatch):
    import io
    import autopost
    import studio
    from PIL import Image
    files = [{"name": f"IMG_{i}.jpg", "mimeType": "image/jpeg"} for i in (1, 2, 3)]
    sizes = {"IMG_1.jpg": ((900, 900), ["left"]), "IMG_2.jpg": ((300, 300), []), "IMG_3.jpg": ((1000, 1100), [])}

    def fetch(f):
        buf = io.BytesIO()
        Image.new("RGB", (1600, 1600), "white").save(buf, "JPEG")
        return f["name"].encode() + b"|" + buf.getvalue()

    def cutout(data):
        name, _ = data.split(b"|", 1)
        size, touches = sizes[name.decode()]
        img = Image.new("RGBA", size)
        img.info["touches"] = touches
        return img

    real_open = Image.open
    monkeypatch.setattr(autopost.Image, "open", lambda fp: real_open(io.BytesIO(fp.getvalue().split(b"|", 1)[1])))
    monkeypatch.setattr(studio, "cutout", cutout)
    assert autopost.best_image(files, fetch) == "IMG_3.jpg"  # IMG_1 dính mép, IMG_2 quá nhỏ (3,5%)


def test_chia_trang_deu():
    import autopost
    assert [len(p) for p in autopost.split_pages(list(range(11)), 6)] == [6, 5]
    assert [len(p) for p in autopost.split_pages(list(range(6)), 6)] == [6]
    assert [len(p) for p in autopost.split_pages(list(range(13)), 6)] == [5, 5, 3]
    assert autopost.split_pages([], 6) == []
