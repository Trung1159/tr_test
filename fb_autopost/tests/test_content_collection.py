"""Bài bộ sưu tập trong content_plan.json: lookbook (ảnh) và Reels bộ sưu tập đúng dạng, ảnh mặc định của thư mục."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import autopost  # noqa: E402


def test_first_image_bo_qua_anh_tu_lam():
    files = [{"name": "nen-tron_IMG_1.jpg", "mimeType": "image/jpeg"}, {"name": "IMG_9.HEIC", "mimeType": "image/heic"},
             {"name": "IMG_2.jpg", "mimeType": "image/jpeg"}, {"name": "a.mov", "mimeType": "video/quicktime"}]
    assert autopost.first_image(files) == "IMG_2.jpg"


def test_bai_bo_suu_tap_dung_dang():
    plan = json.loads((ROOT / "content_plan.json").read_text(encoding="utf-8"))
    for item in plan["posts"]:
        refs = autopost.content_refs(item)
        if item.get("lookbook"):
            assert 2 <= len(item["lookbook"]["items"]) <= 9, item["id"]
            assert item["lookbook"]["title"]
        if item.get("reel"):
            spec = item["reel"]
            assert spec["hook"] and 3 <= len(spec["items"]) <= 12, item["id"]
            body = item["caption"].split("\n#")[0]
            assert len(body) <= 150, (item["id"], len(body))  # caption Reels ngắn, hiện trọn không cần bấm xem thêm
        for ref in refs:
            assert ref.get("folder") and ref.get("label"), item["id"]
