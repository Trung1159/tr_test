"""Chặn câu bịa trong caption và chữ trên Reels.

AI hay tự thêm những điều nghe hợp lý nhưng shop chưa từng nói: "số lượng có hạn", "gập gọn bỏ túi",
"giữ ấm", "len cotton", "vòng đầu 56cm"... Mỗi quy tắc dưới đây là một kiểu khẳng định chỉ được viết khi
chính cụm đó có trong thông tin shop (shop_info, ghi chú mẫu, tên thư mục, hoặc "shop_facts" trong
config.json). Muốn cho phép một ý đúng sự thật, thêm câu đó vào "shop_facts" (vd "Nón len mềm, gập lại được").
"""
from __future__ import annotations

import re
import unicodedata

# (tên kiểu khẳng định, biểu thức tìm). Viết thường, so trên chữ đã chuẩn hoá Unicode (NFC).
RULES: list[tuple[str, str]] = [
    ("khan hiếm", r"số lượng[^.,!?\n]{0,15}?(?:có hạn|ít|giới hạn|hạn chế|không nhiều)|chỉ còn|sắp hết|còn (?:rất )?ít"
                  r"|hàng hiếm|độc nhất|duy nhất|limited|nhanh tay|kẻo hết"),
    ("gập gọn", r"g[ậấ]p (?:gọn|lại|nhỏ)|bỏ túi|cuộn (?:gọn|lại)|nhét (?:vừa |gọn )?(?:túi|vali|balo|ba lô)"
                r"|(?:dễ|tiện|gọn)(?: \w+){0,2} mang (?:theo|đi)"),
    ("giữ ấm", r"giữ ấm|chống lạnh|ấm đầu|ấm tai|che gió"),
    ("chống nắng / nước", r"chống (?:nắng|tia|uv|nước|thấm|bám bẩn)|cản (?:nắng|tia)"
                          r"|che nắng (?:tốt|hiệu quả|cực|rất|hoàn hảo)|che mát|mát (?:đầu|rượi|mẻ)"),
    # Cảm giác chất liệu / cân nặng: chỉ nhìn ảnh không biết được (bản caption 18/12: "chất len mềm êm", "nhẹ tênh")
    ("mềm / nhẹ / thoáng", r"mềm (?:mại|êm|mịn)|êm ái|len (?:mềm|êm|mịn)|nhẹ (?:tênh|bẫng|như|hều)|siêu nhẹ"
                           r"|thoáng (?:mát|khí)"),
    ("vừa vặn", r"vừa vặn|ôm (?:vừa |sát |gọn |trọn )?(?:đầu|đầu nàng|vòng đầu)|đội (?:rất |cực )?(?:vừa|êm|thoải mái)"),
    ("chất liệu cụ thể", r"\b(?:cotton|acrylic|cashmere|merino|polyester|nylon)\b|lông cừu|len sữa|len tăm"
                         r"|len lông|sợi tre|\d+ ?%"
                         # da: nhìn ảnh không biết là da thật, da PU hay nhựa (chữ Reels 25/12: "Đáy da gắn chân đế")
                         r"|(?:đáy|đế|quai|viền|nắp|miếng|tấm) da\b|\bda (?:thật|bò|pu|cừu|tổng hợp)\b|simili|giả da"),
    ("kích thước", r"\d+(?:[.,]\d+)? ?(?:cm|mm|inch|m\b)|vòng đầu|free ?size|vừa (?:mọi|tất cả|mọi người)"
                   r"|mọi (?:vòng đầu|cỡ đầu|size|dáng mặt)"),
    ("độ bền / giặt", r"giặt máy|không (?:bị )?(?:phai|xù|giãn|bai|biến dạng)|bền màu|dùng (?:cả )?\d+ năm"
                      r"|chắc chắn|bền bỉ|siêu bền|bền đẹp|bền chắc|cứng cáp|chắc tay"),
    # Giữ dáng: ảnh chụp không chứng minh được túi tự đứng / giữ phom (chữ Reels 25/12: "đứng form")
    ("giữ dáng", r"đứng (?:form|phom|dáng)|giữ (?:form|phom|dáng)|đứng vững|form (?:đứng|chuẩn)|phom (?:đứng|chuẩn)"),
    ("bảo hành / khuyến mãi", r"bảo hành|đổi trả|freeship|free ship|miễn phí (?:ship|vận chuyển|giao)"
                              r"|giảm (?:giá )?\d|\bsale\b|khuyến mãi|tặng kèm|quà tặng kèm"),
    ("đánh giá / bán chạy", r"bán chạy|best ?seller|khách (?:khen|đã mua|feedback|review)|đã bán|hàng trăm"
                            r"|hàng nghìn|cháy hàng|hot trend|được săn"),
    ("thời gian làm", r"\d+ ?(?:giờ|tiếng|ngày|tuần) (?:đan|móc|làm|hoàn thiện)|mất \d+ ?(?:giờ|tiếng|ngày)"),
    # Hẹn thời gian xong hàng / giao hàng: chỉ được nói đúng con số shop đã xác nhận (làm theo yêu cầu 3-5 ngày)
    ("hẹn thời gian", r"(?:xong|giao|nhận hàng|có hàng|hoàn thành|gửi)[^.,!?\n]{0,25}?\d+(?: ?- ?\d+)? ?(?:giờ|tiếng|ngày|tuần)"
                      r"|\d+(?: ?- ?\d+)? ?(?:giờ|tiếng|ngày|tuần) (?:là )?(?:xong|có hàng|nhận hàng)"),
    ("phạm vi giao", r"toàn quốc|ship (?:tỉnh|cod)|giao (?:tỉnh|toàn quốc|khắp)|\bcod\b|gói quà"),
]
# Xin tương tác (engagement bait): Facebook giảm hiển thị bài xin comment/tag/share/thả tim, Page dùng lặp lại còn
# bị giảm cả trang (Meta Content Distribution Guidelines). Lời mời hành động chỉ là nhắn tin Page / Zalo.
BAIT_LABEL = "xin comment/tag/share (Facebook giảm hiển thị)"
BAIT_RE = (r"\bcomment\b|\bcmt\b|\bcòm(?:men)?\b|bình luận|\btag\b|gắn thẻ|\bshare\b"
           r"|chia sẻ (?:ngay|bài|video|cho (?:bạn|hội|người))|gửi (?:ngay )?(?:video |bài |clip )?(?:này )?cho (?:cô bạn|bạn thân"
           r"|bạn bè|hội bạn|đứa bạn|người ấy|nửa kia|cô nàng)|thả (?:tim|like|cảm xúc|tym)|bấm like|\blike\b (?:nếu|ngay)")
RULES.append(("_bait", BAIT_RE))
PHONE_RE = re.compile(r"(?<!\d)0\d{9}(?!\d)")
FIELDS = ("post_caption", "reel_caption", "group_caption", "video_headline", "video_hook", "video_cta")


def _norm(text: str) -> str:
    return unicodedata.normalize("NFC", str(text or "")).lower()


def scan_text(text: str, allowed: str) -> list[tuple[str, str]]:
    """[(kiểu khẳng định, cụm tìm thấy)] cho những cụm không có trong `allowed`."""
    low, ok = _norm(text), _norm(allowed)
    found = []
    for label, pattern in RULES:
        for m in re.finditer(pattern, low):
            phrase = m.group(0).strip()
            if label == "_bait":  # không có ngoại lệ: thông tin shop không bao giờ "cho phép" xin comment
                found.append((BAIT_LABEL, phrase))
            elif phrase and phrase not in ok:
                found.append((label, phrase))
    for m in PHONE_RE.finditer(low):
        if m.group(0) not in ok:
            found.append(("số điện thoại lạ", m.group(0)))
    return found


def scan(content: dict, allowed: str) -> list[dict]:
    """Quét mọi trường chữ của bài; trả danh sách {field, label, phrase}."""
    issues = []
    for field in FIELDS:
        for label, phrase in scan_text(content.get(field, ""), allowed):
            issues.append({"field": field, "label": label, "phrase": phrase})
    for i, beat in enumerate(content.get("video_beats") or []):
        for label, phrase in scan_text(beat, allowed):
            issues.append({"field": f"video_beats[{i}]", "label": label, "phrase": phrase})
    return issues


_SENTENCE_RE = re.compile(r"[^.!?\n]*[.!?]+[^\S\n]*|[^.!?\n]+[^\S\n]*")


def _drop_sentences(text: str, allowed: str) -> str:
    """Bỏ câu (hoặc dòng điểm nổi bật) có khẳng định không có trong thông tin shop; giữ nguyên phần còn lại."""
    out_lines = []
    for line in str(text).split("\n"):
        if not scan_text(line, allowed):
            out_lines.append(line)
            continue
        kept = "".join(s if not scan_text(s, allowed) else _drop_clauses(s, allowed)
                       for s in _SENTENCE_RE.findall(line)).strip()
        # dòng điểm nổi bật (bắt đầu bằng emoji) mà chỉ còn emoji thì bỏ cả dòng
        if kept and any(ch.isalpha() for ch in kept):
            out_lines.append(kept)
    text = "\n".join(out_lines)
    return re.sub(r"\n{3,}", "\n\n", text).strip()


def _drop_clauses(sentence: str, allowed: str) -> str:
    """Trong câu có ý bịa, bỏ vế (ngăn bởi dấu phẩy) chứa ý đó nếu các vế khác vẫn đứng được; không thì bỏ cả câu.
    Vd "Hàng có sẵn, số lượng có hạn." → "Hàng có sẵn.\""""
    end = re.search(r"[.!?]+\s*$", sentence)
    tail = end.group(0) if end else ""
    body = sentence[:len(sentence) - len(tail)]
    clauses = re.split(r",\s*", body)
    kept = [c for c in clauses if not scan_text(c, allowed)]
    if not kept or len(kept) == len(clauses) or not any(ch.isalpha() for ch in "".join(kept)):
        return ""
    return ", ".join(kept).rstrip() + (tail or " ")


def _is_bait(text: str) -> bool:
    return bool(re.search(BAIT_RE, _norm(text)))


CTA_RE = re.compile(r"inbox|nhắn|zalo|messenger|gọi", re.I)


def replace_bait(text: str, cta: str) -> str:
    """Thay câu xin comment/tag/share bằng lời mời nhắn tin `cta` (1 lần; câu xin tương tác khác thì bỏ).
    Câu không xin tương tác giữ nguyên từng chữ. Hashtag không bị đụng tới."""
    if not text or not _is_bait(text):
        return text
    used = False
    out_lines = []
    for line in str(text).split("\n"):
        if line.lstrip().startswith("#") or not _is_bait(line):
            out_lines.append(line)
            continue
        parts = []
        for sent in _SENTENCE_RE.findall(line):
            if not _is_bait(sent):
                parts.append(sent)
            elif not used:
                parts.append(cta + (" " if sent.endswith(" ") else ""))
                used = True
        kept = "".join(parts).strip()
        if kept and any(ch.isalpha() for ch in kept):
            out_lines.append(kept)
    text = re.sub(r"\n{3,}", "\n\n", "\n".join(out_lines)).strip()
    if not used and not CTA_RE.search(text):  # câu xin tương tác nằm trong dòng bị bỏ: vẫn phải còn lời mời
        tags = re.search(r"\n\s*(#\S+(?:\s+#\S+)*)\s*$", text)
        text = (text[:tags.start()].rstrip() + "\n" + cta + "\n\n" + tags.group(1)) if tags else text + "\n" + cta
    return text


def clean(content: dict, allowed: str, default_headline: str, default_cta: str = "Nhắn shop để đặt ngay",
          text_cta: str = "Nhắn tin Page hoặc Zalo để đặt mẫu này nhé.") -> list[dict]:
    """Sửa tại chỗ những gì AI viết lại vẫn còn sót: bỏ câu bịa, bỏ ý Reels bịa, thay tiêu đề/CTA mặc định;
    câu xin comment/tag/share được thay bằng lời mời nhắn tin `text_cta`.

    Trả lại danh sách vấn đề đã xử lý (để in log và báo người duyệt)."""
    issues = scan(content, allowed)
    if not issues:
        return []
    for field in ("post_caption", "reel_caption", "group_caption"):
        if content.get(field):
            content[field] = replace_bait(content[field], text_cta)
    for field in ("post_caption", "reel_caption", "group_caption"):
        if content.get(field) and scan_text(content[field], allowed):
            content[field] = _drop_sentences(content[field], allowed)
    for field in ("video_headline", "video_hook"):
        if content.get(field) and scan_text(content[field], allowed):
            content[field] = default_headline
    if content.get("video_cta") and scan_text(content["video_cta"], allowed):
        content["video_cta"] = default_cta
    if content.get("video_beats"):
        content["video_beats"] = [b for b in content["video_beats"] if not scan_text(b, allowed)]
    return issues


def describe(issues: list[dict]) -> str:
    return "; ".join(f"{i['field']}: \"{i['phrase']}\" ({i['label']})" for i in issues)
