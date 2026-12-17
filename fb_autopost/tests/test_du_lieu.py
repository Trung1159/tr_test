"""Các file dữ liệu tool đọc khi chạy: phải đọc được và đúng dạng, caption sắp đăng phải sạch câu bịa."""
import json
from datetime import date, datetime
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]


@pytest.mark.parametrize("path", sorted(p.name for p in ROOT.glob("*.json")))
def test_file_json_doc_duoc(path):
    json.loads((ROOT / path).read_text(encoding="utf-8"))


def test_kho_nen_index():
    items = json.loads((ROOT / "kho_nen" / "index.json").read_text(encoding="utf-8"))["items"]
    assert items
    for e in items:
        assert {"file", "subject", "theme"} <= e.keys(), e
        assert (ROOT / "kho_nen" / e["file"]).is_file(), f"thiếu ảnh nền {e['file']}"


def test_lich_mau_theo_ngay():
    plan = json.loads((ROOT / "product_plan.json").read_text(encoding="utf-8"))
    days = plan["days"]
    dates = [d["date"] for d in days]
    folders = [d["folder"] for d in days]
    assert len(set(dates)) == len(dates), "2 mẫu trùng ngày đăng"
    assert len(set(folders)) == len(folders), "1 thư mục mẫu xếp 2 ngày"
    for d in days:
        date.fromisoformat(d["date"])
        assert d["name"].strip() and d["folder"].strip()
        if d.get("prep_after"):
            datetime.fromisoformat(d["prep_after"])


def test_reel_fixes_dung_dang():
    fixes = json.loads((ROOT / "reel_fixes.json").read_text(encoding="utf-8"))
    for fid, f in fixes.items():
        if fid.startswith("_"):
            continue
        assert isinstance(f.get("hook", ""), str) and isinstance(f.get("cta", ""), str), fid
        assert isinstance(f.get("beats", []), list), fid
        assert isinstance(f.get("post", False), bool), fid


def test_caption_sap_dang_khong_co_cau_bia():
    """Caption Claude viết (caption_updates.json) cho bài chưa lên Page phải qua được fact_guard."""
    import autopost
    import fact_guard
    cfg = autopost.load_config()
    posted = autopost.load_state()["posted"]
    updates = json.loads((ROOT / "caption_updates.json").read_text(encoding="utf-8"))
    now = datetime.now(autopost.VN_TZ)
    checked = 0
    for fid, e in updates.items():
        entry = posted.get(fid) or {}
        at = entry.get("publish_at")
        if not at or datetime.fromisoformat(at) <= now:
            continue  # bài đã lên: không sửa lại được bằng test
        name = entry.get("name", "")
        allowed = "\n".join([cfg.get("shop_info", ""), cfg.get("custom_order", ""), autopost.shop_facts(name), name])
        for key in ("caption", "reel_caption", "group_caption"):
            if e.get(key):
                assert fact_guard.scan_text(e[key], allowed) == [], f"{name} / {key}"
                checked += 1
    print(f"đã kiểm {checked} caption sắp đăng")
