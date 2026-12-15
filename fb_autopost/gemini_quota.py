"""Nhớ model Gemini nào đã hết lượt miễn phí trong ngày (hoặc đang quá tải) để các bước sau bỏ qua ngay.

Gói miễn phí giới hạn số lượt mỗi ngày cho từng model (ví dụ 20 lượt/ngày với gemini-flash-latest,
hồi lại lúc 0h giờ Mỹ = 15h giờ Việt Nam). Khi Google báo hết lượt ngày, thử lại chỉ tốn thời gian:
đánh dấu model đó và chuyển sang model nhẹ hơn luôn.
"""
from __future__ import annotations

import re

TEXT_MODELS = ("gemini-flash-latest", "gemini-flash-lite-latest")

DAY_OUT: set[str] = set()

# Model quá tải (HTTP 429/5xx, không phản hồi) BUSY_LIMIT lần trong lượt chạy: các bước sau (caption, tự chấm,
# soát ảnh, chọn đoạn video) bỏ qua nó luôn thay vì lần nào cũng chờ rồi thử lại.
BUSY: dict[str, int] = {}
BUSY_LIMIT = 2


def note_busy(model: str) -> None:
    BUSY[model] = BUSY.get(model, 0) + 1
    if BUSY[model] == BUSY_LIMIT:
        print(f"Model Google '{model}' đang quá tải, bỏ qua trong lượt chạy này.", flush=True)


def busy(model: str) -> bool:
    return BUSY.get(model, 0) >= BUSY_LIMIT


def usable(models) -> list[str]:
    """Các model còn lượt, model không quá tải xếp trước (tất cả đều quá tải thì vẫn trả về để thử)."""
    left = [m for m in models if m not in DAY_OUT]
    return [m for m in left if not busy(m)] + [m for m in left if busy(m)]


def day_quota_out(status: int, text: str) -> bool:
    """True nếu lỗi là hết lượt trong ngày (không phải quá tải tạm thời hay giới hạn theo phút)."""
    return status == 429 and bool(re.search(r"per\s*day|PerDay", text or "", re.I))


def mark(model: str, status: int, text: str) -> bool:
    """Ghi nhận model hết lượt ngày; trả về True nếu đúng là hết lượt ngày."""
    if day_quota_out(status, text):
        if model not in DAY_OUT:
            print(f"Model Google '{model}' đã hết lượt miễn phí hôm nay, chuyển sang model khác.", flush=True)
        DAY_OUT.add(model)
        return True
    return False


def text_model(attempt: int) -> str | None:
    """Model chữ cho lần thử thứ `attempt` (xen kẽ các model còn lượt); None nếu tất cả đã hết lượt."""
    left = usable(TEXT_MODELS)
    return left[attempt % len(left)] if left else None
