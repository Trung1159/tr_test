"""Nhánh preview-output: lượt mới không xoá bản xem trước của lượt khác, file quá 3 ngày thì bỏ."""
import json
import sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import preview_branch  # noqa: E402


def test_gop_giu_file_cu_bo_file_qua_han(tmp_path):
    old, new, out = tmp_path / "old", tmp_path / "new", tmp_path / "out"
    old.mkdir(), new.mkdir()
    (old / "reels.mp4").write_bytes(b"sang")
    (old / "cu.jpg").write_bytes(b"cu")
    (old / "caption.md").write_text("cũ")
    (old / ".preview_dates.json").write_text(json.dumps({"reels.mp4": "2026-12-23", "cu.jpg": "2026-12-18",
                                                          "caption.md": "2026-12-23"}))
    (new / "bang_mau_1.jpg").write_bytes(b"moi")
    (new / "caption.md").write_text("mới")
    dates = preview_branch.merge(old, new, out, today=date(2026, 12, 24))
    assert (out / "reels.mp4").read_bytes() == b"sang"  # bản xem trước buổi sáng còn nguyên
    assert (out / "caption.md").read_text() == "mới"  # file cùng tên lấy bản mới
    assert not (out / "cu.jpg").exists()  # quá 3 ngày
    assert dates["bang_mau_1.jpg"] == "2026-12-24" and dates["reels.mp4"] == "2026-12-23"
    assert json.loads((out / ".preview_dates.json").read_text())["caption.md"] == "2026-12-24"


def test_chua_co_nhanh(tmp_path):
    new, out = tmp_path / "new", tmp_path / "out"
    new.mkdir()
    (new / "a.jpg").write_bytes(b"x")
    dates = preview_branch.merge(tmp_path / "khong_co", new, out, today=date(2026, 12, 24))
    assert list(dates) == ["a.jpg"]
