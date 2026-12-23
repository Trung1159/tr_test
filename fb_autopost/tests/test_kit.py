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
