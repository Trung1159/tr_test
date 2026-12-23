"""Gộp bản xem trước của lượt chạy này vào nhánh preview-output, giữ file của các lượt khác.

Trước đây mỗi lượt có bản xem trước (kể cả lượt chạy 1 công cụ như bảng mẫu, dựng thử bài nội dung) ghi đè cả
nhánh, làm mất bản xem trước của mẫu buổi sáng mà người duyệt cần. Giờ: file mới thay file cùng tên, file cũ giữ
lại tới khi quá KEEP_DAYS ngày kể từ lần cập nhật cuối (sổ ngày cập nhật: .preview_dates.json). Nhánh vẫn đẩy kiểu
1 commit (force) nên không phình lịch sử.

    python fb_autopost/preview_branch.py <thư mục nhánh cũ> <thư mục bản xem trước mới> <thư mục kết quả>
"""
from __future__ import annotations

import json
import shutil
import sys
from datetime import date, timedelta
from pathlib import Path

KEEP_DAYS = 3
MANIFEST = ".preview_dates.json"


def merge(old: Path, new: Path, out: Path, today: date | None = None, keep_days: int = KEEP_DAYS) -> dict:
    """Ghép old + new vào out; trả sổ {tên file: ngày cập nhật}."""
    today = today or date.today()
    out.mkdir(parents=True, exist_ok=True)
    dates: dict[str, str] = {}
    if (old / MANIFEST).exists():
        try:
            dates = json.loads((old / MANIFEST).read_text(encoding="utf-8"))
        except ValueError:
            dates = {}
    cutoff = today - timedelta(days=keep_days)
    if old.exists():
        for f in old.rglob("*"):
            if not f.is_file() or ".git" in f.parts or f.name == MANIFEST:
                continue
            rel = f.relative_to(old).as_posix()
            stamp = dates.get(rel)
            if stamp is None:  # file cũ chưa có trong sổ (nhánh tạo trước khi có sổ): coi như hôm nay
                stamp = today.isoformat()
            if date.fromisoformat(stamp) < cutoff:
                continue
            (out / rel).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(f, out / rel)
            dates[rel] = stamp
    for f in new.rglob("*"):
        if not f.is_file() or f.name == MANIFEST:
            continue
        rel = f.relative_to(new).as_posix()
        (out / rel).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(f, out / rel)
        dates[rel] = today.isoformat()
    dates = {k: v for k, v in dates.items() if (out / k).exists()}
    (out / MANIFEST).write_text(json.dumps(dict(sorted(dates.items())), ensure_ascii=False, indent=1),
                                encoding="utf-8")
    return dates


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    kept = merge(Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3]))
    print(f"Nhánh preview-output: {len(kept)} file (giữ file các lượt khác trong {KEEP_DAYS} ngày).")
