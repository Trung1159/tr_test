"""Bộ bài đăng thủ công cho mỗi mẫu: nhóm handmade / trang cá nhân, nhóm mua bán TP.HCM, tin Facebook Marketplace.

Page mới ít người theo dõi nên người mua chủ yếu tới từ nhóm, trang cá nhân và Marketplace. Đăng cùng một đoạn chữ
vào nhiều nhóm dễ bị Facebook coi là spam, nên mỗi nơi một bản khác nhau:
- nhóm handmade / trang cá nhân: group_caption (AI viết giọng "mình" kể chuyện, đã qua fact_guard);
- nhóm mua bán, rao vặt khu vực: đi thẳng vào tên mẫu, chi tiết, giá, khu vực giao, cách đặt;
- Marketplace: tiêu đề có từ khoá người mua hay gõ, giá số, mô tả ngắn.
Hai bản sau dựng từ chính caption bài ảnh (đoạn mô tả chi tiết) nên không thêm thông tin nào ngoài bài đã duyệt.
"""
from __future__ import annotations

import re

PHONE = "0393682903"
PRICE_RE = re.compile(r"(\d+(?:[.,]\d+)?)\s*[kK]\b")


def _paragraphs(caption: str) -> list[str]:
    return [p.strip() for p in (caption or "").split("\n\n") if p.strip() and not p.strip().startswith("#")]


def _name_price(name: str) -> tuple[str, str | None, int | None]:
    clean = re.sub(r"\s*\(DONE\)", "", name or "").strip()
    base, _, tail = clean.rpartition(" - ")
    m = PRICE_RE.search(tail) if base else None
    if not m:
        return clean, None, None
    k = float(m.group(1).replace(",", "."))
    return base.strip(), f"{m.group(1)}K", int(k * 1000)


def details(caption: str) -> str:
    """Đoạn mô tả chi tiết của caption bài ảnh (đoạn 2 trong bố cục 4 phần), giọng "mình" thay cho "shop"."""
    paras = _paragraphs(caption)
    text = paras[1] if len(paras) >= 3 else (paras[0] if paras else "")
    text = re.sub(r"\bShop\b", "Mình", re.sub(r"\bshop\b", "mình", text))
    return text


def buyer_group_post(name: str, caption: str, category: str = "") -> str:
    """Bản cho nhóm mua bán / rao vặt TP.HCM: tên mẫu + chi tiết + giá + giao hàng + cách đặt."""
    base, price, _ = _name_price(name)
    tag = "#nonlen" if re.search(r"nón|mũ", f"{category} {name}", re.I) else "#tuilen"
    lines = [f"{base} handmade, có sẵn tại TP.HCM 🧶", "", details(caption), "",
             (f"Giá {price}. " if price else "") + "Giao trong ngày nội thành TP.HCM. "
             f"Ai cần thì nhắn mình qua Page hoặc Zalo {PHONE}.", "", f"{tag} #handmade"]
    return "\n".join(lines).strip()


def marketplace(name: str, caption: str, category: str = "", custom_order: bool = True) -> dict:
    """Tin Marketplace: tiêu đề (tối đa ~70 ký tự), giá số (đồng), danh mục gợi ý, mô tả."""
    base, _, price_vnd = _name_price(name)
    title = f"{base} handmade"[:70]
    hat = bool(re.search(r"nón|mũ", f"{category} {name}", re.I))
    desc = [details(caption), "", "Hàng có sẵn, giao trong ngày nội thành TP.HCM.",
            f"Nhắn tin hoặc Zalo {PHONE} để xem thêm ảnh và đặt hàng."]
    if custom_order:
        desc.append("Mình cũng nhận làm theo yêu cầu, màu và kiểu tuỳ bạn chọn.")
    return {"title": title, "price": price_vnd, "category": "Phụ kiện thời trang" + (" (nón, mũ)" if hat else " (túi xách)"),
            "condition": "Mới", "description": "\n".join(desc).strip()}


def kit_markdown(entry: dict) -> list[str]:
    """Các dòng markdown của bộ bài đăng cho 1 mẫu (dùng trong caption_nhom.md)."""
    name, caption, cat = entry.get("name", ""), entry.get("caption", ""), entry.get("category", "")
    out = []
    if entry.get("group_caption"):
        out += ["**1. Nhóm handmade, trang cá nhân** (giọng kể chuyện):", "", "```text", entry["group_caption"], "```", ""]
    if caption:
        out += ["**2. Nhóm mua bán, rao vặt TP.HCM** (đi thẳng vào giá):", "", "```text",
                buyer_group_post(name, caption, cat), "```", ""]
        mk = marketplace(name, caption, cat)
        out += ["**3. Marketplace** (Bán > Mặt hàng, ảnh lấy từ bài trên Page):", "",
                f"- Tiêu đề: {mk['title']}", f"- Giá: {mk['price']:,}".replace(",", ".") if mk["price"] else "- Giá: (xem tên mẫu)",
                f"- Danh mục: {mk['category']}, tình trạng: {mk['condition']}", "- Mô tả:", "", "```text",
                mk["description"], "```", ""]
    return out
