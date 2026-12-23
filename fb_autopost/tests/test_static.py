"""Quét lỗi tĩnh (pyflakes): tên chưa định nghĩa, biến dùng trước khi gán, lỗi cú pháp... trong mọi file Python.
Lỗi kiểu này chỉ lộ ra khi lượt chạy đi đúng nhánh code đó (thường là nhánh xử lý lỗi), nên chặn ngay ở CI."""
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
SERIOUS = ("undefined name", "referenced before assignment", "syntax error", "invalid syntax",
           "is not defined", "duplicate argument", "return outside function", "unexpected indent",
           "f-string is missing placeholders", "redefinition of unused")


def test_khong_co_loi_tinh():
    pyflakes = pytest.importorskip("pyflakes.api")
    from pyflakes import reporter as rep

    class Collect(rep.Reporter):
        def __init__(self):
            self.found = []

        def unexpectedError(self, filename, msg):
            self.found.append(f"{filename}: {msg}")

        def syntaxError(self, filename, msg, lineno, offset, text):
            self.found.append(f"{filename}:{lineno}: {msg}")

        def flake(self, message):
            text = str(message)
            # "redefinition of unused" chỉ tính khi là hàm/lớp trùng tên (import lặp trong hàm là cố ý)
            if any(s in text for s in SERIOUS) and not ("redefinition of unused" in text and "import" in text):
                self.found.append(text)

    r = Collect()
    for path in sorted(list(ROOT.glob("*.py")) + list((ROOT / "tests").glob("*.py"))):
        pyflakes.checkPath(str(path), r)
    assert not r.found, "\n".join(r.found)
