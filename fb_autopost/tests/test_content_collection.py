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


def test_bai_gioi_thieu_lai_chon_anh_chua_dang():
    files = [{"name": n, "mimeType": "image/jpeg"} for n in
             ("IMG_1.jpg", "IMG_2.jpg", "IMG_3.jpg", "IMG_4.jpg", "IMG_5.jpg", "nen-tron_IMG_1.jpg")]
    state = {"posted": {"F": {"images": ["ghep-nen_IMG_1.jpg", "IMG_1.jpg", "IMG_2.jpg"]}}}
    refs = autopost.spotlight_refs({"spotlight": {"folder": "F", "count": 4}}, files, state)
    assert [r["image"] for r in refs] == ["img_1", "IMG_3", "IMG_4", "IMG_5"] or \
        [r["image"].lower() for r in refs] == ["img_1", "img_3", "img_4", "img_5"]
    refs = autopost.spotlight_refs({"spotlight": {"folder": "F", "count": 3, "lead": "IMG_4"}}, files, state)
    assert [r["image"].lower() for r in refs] == ["img_4", "img_3", "img_5"]


def test_bo_mau_da_ban_khoi_bo_suu_tap():
    item = {"lookbook": {"items": [{"folder": "A", "label": "a"}, {"folder": "B", "label": "b"}]}}
    assert [r["folder"] for r in autopost.drop_sold(item, {"B"})["lookbook"]["items"]] == ["A"]
    assert len(item["lookbook"]["items"]) == 2  # không sửa bản gốc


def test_tuan_khong_dem_bai_nhuong_cho():
    import weekly
    from datetime import datetime
    now = datetime(2027, 1, 3, 8, 0, tzinfo=autopost.VN_TZ)
    items = weekly.week_items({}, [{"date": "2027-01-04", "name": "X"}],
                              [{"id": "s1", "date": "2027-01-04", "time": "11:30", "only_if_free": True},
                               {"id": "s2", "date": "2027-01-05", "time": "11:30", "only_if_free": True}], now, {})
    names = [r[2] for r in items]
    assert "s2" in names and "s1" not in names
