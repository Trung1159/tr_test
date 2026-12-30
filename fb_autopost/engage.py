"""Tương tác với khách trên Page: bình luận chưa trả lời, câu trả lời soạn sẵn đúng thông tin shop, kiểm tra quyền token.

Khách hỏi giá / còn hàng dưới bài mà chờ lâu thì thường bỏ đi (đơn trên Facebook hay chốt trong vài phút đầu sau khi
khách hỏi). Module này:
- tìm bình luận của khách (không phải của Page) trong 7 ngày gần nhất mà Page chưa trả lời, trên bài ảnh, Reels,
  Reels đăng lại và bài nội dung;
- đoán khách hỏi gì (giá, còn hàng / muốn mua, giao hàng, đặt làm riêng, khen) bằng từ khoá tiếng Việt có/không dấu;
- soạn câu trả lời ngắn, chỉ dùng thông tin shop đã xác nhận (giá trong tên mẫu, hàng có sẵn, giao trong ngày nội
  thành TP.HCM, Page/Zalo, nhận làm theo yêu cầu), không hứa điều chưa xác nhận (freeship, giao tỉnh, COD...);
- chế độ "soạn nháp" (mặc định): chỉ in ra để người dùng trả lời tay; chế độ tự động (config engage.auto_reply):
  trả lời công khai dưới bình luận + nhắn tin riêng cho khách (private reply, cần quyền pages_messaging).
Không lưu trạng thái: bình luận đã có Page trả lời thì bỏ qua, nên chạy lại bao nhiêu lần cũng không trả lời trùng.
Bình luận có đường link, lời phàn nàn hay câu không rõ ý: để người dùng tự trả lời (in ra mục "cần bạn xem").
"""
from __future__ import annotations

import os
import re
import unicodedata
import zlib
from datetime import datetime, timedelta, timezone

import requests

VN_TZ = timezone(timedelta(hours=7))
PRIVATE_REPLY_DAYS = 7   # Facebook chỉ cho nhắn riêng trong 7 ngày kể từ lúc khách bình luận
LOOKBACK_DAYS = 14       # xét bài lên trong 14 ngày gần nhất
PHONE = "0393682903"
CUSTOM_DAYS = "3-5 ngày"  # thời gian làm theo yêu cầu, shop xác nhận 23/12 (chỉ giao nội thành TP.HCM, không gói quà)
PRICE_RE = re.compile(r"\d+(?:[.,]\d+)?\s*[kK]\b|\d{2,3}(?:[.,]\d{3})+\s*(?:đ|vnđ|vnd)?", re.I)


def _plain(text: str) -> str:
    """Chữ thường, bỏ dấu (khách hay gõ không dấu: "gia bn", "con hang ko")."""
    text = unicodedata.normalize("NFD", text.lower().replace("đ", "d"))
    return "".join(c for c in text if unicodedata.category(c) != "Mn")


# Thứ tự quan trọng: câu "ship tỉnh không, giá bao nhiêu" xếp vào câu hỏi giá (trả lời được cả hai ý chung)
INTENTS = [
    ("complaint", r"\b(lua dao|scam|hang gia|te qua|that vong|khong giong|cham qua|bom hang)\b"),
    # Hỏi kích thước, chất liệu, đựng vừa gì: shop chưa xác nhận số đo nên để người dùng tự trả lời
    ("detail", r"\b(size|kich thuoc|bao to|rong bao|cao bao|dai bao|dung vua|dung duoc|dung dc|vua khong|"
               r"chat lieu|len gi|soi gi|giat|bao lau)\b"),
    ("price", r"\b(gia|bao nhieu|bn|bnhieu|nhieu tien|bao tien|may k|how much|price|xin gia|ib gia)\b"),
    ("custom", r"\b(lam theo|dat lam|mau khac|dat rieng|theo yeu cau|doi mau|size khac)\b"),
    ("order", r"\b(ib|inbox|check ib|ibox|muon mua|minh mua|em mua|cho mua|mua nha|mua ngay|mua duoc|mua 1|"
              r"mua cai|dat hang|muon dat|minh dat|em dat|cho dat|dat nha|dat 1|dat cai|lay nha|lay 1|lay cai|"
              r"cho lay|chot|order|con khong|con ko|con k|con hang|con hok|"
              r"con hong|het chua|san khong|co san|minh lay|em lay|cho xin)\b"),
    ("ship", r"\b(ship|giao|cod|o tinh|ship tinh|giao tinh|ngoai tinh|cac tinh|ngoai thanh|o dau|dia chi|"
             r"shop o|phi ship)\b"),
    ("compliment", r"(\b(dep|xinh|de thuong|cute|ung|thich|xiu|yeu|tuyet|khen)\b|❤|😍|🥰|💕|💖|👍|🔥)"),
]


def classify(message: str) -> str:
    """Ý chính của bình luận: price / order / ship / custom / compliment / complaint / link / other."""
    if re.search(r"https?://|www\.|\.com\b|\.vn\b", message, re.I):
        return "link"
    plain = _plain(message)
    for name, pattern in INTENTS:
        if re.search(pattern, plain):
            return name
    return "other"


def product_info(name: str) -> tuple[str, str | None]:
    """("túi len vàng nắp lon", "600K") từ tên thư mục mẫu "Túi len vàng nắp lon - 600K"."""
    clean = re.sub(r"\s*\(DONE\)", "", name or "").strip()
    price = PRICE_RE.search(clean.split(" - ")[-1]) if " - " in clean else PRICE_RE.search(clean)
    label = clean.split(" - ")[0].strip() if " - " in clean else clean
    label = label[:1].lower() + label[1:] if label else "mẫu này"
    return label, (re.sub(r"\s+", "", price.group(0)).upper() if price else None)


def _pick(options: list[str], key: str) -> str:
    """Chọn câu theo mã bình luận: cùng bình luận luôn ra cùng câu, các bình luận khác nhau thì đổi câu."""
    return options[zlib.crc32(key.encode()) % len(options)]


def draft_reply(intent: str, product: str | None, price: str | None, comment_id: str, sold: bool = False,
                private: bool = False) -> str | None:
    """Câu trả lời công khai dưới bình luận (None: để người dùng tự trả lời).
    private=True: đã nhắn riêng cho khách, câu công khai nhắc khách xem tin nhắn."""
    item = product or "mẫu này"
    contact = ("Shop vừa nhắn tin riêng cho bạn, bạn xem tin nhắn giúp shop nha"
               if private else f"Bạn nhắn Page hoặc Zalo {PHONE} để shop gửi thêm ảnh thật nha")
    if intent in ("complaint", "link", "detail", "other"):
        return None
    if sold and intent in ("price", "order"):
        return (f"Dạ {item} shop vừa bán mất rồi ạ. Shop nhận làm lại theo yêu cầu, màu và kiểu bạn chọn. "
                f"Bạn nhắn Page hoặc Zalo {PHONE} để shop tư vấn nha.")
    if intent == "price":
        if price:
            return _pick([f"Dạ {item} giá {price} ạ, hàng có sẵn. {contact}.",
                          f"Dạ {price} bạn ơi, {item} đang có sẵn ạ. {contact}."], comment_id)
        return f"Dạ shop gửi bạn giá từng mẫu nha. {contact}."
    if intent == "order":
        return _pick([f"Dạ {item} đang có sẵn ạ{f', giá {price}' if price else ''}. {contact}.",
                      f"Dạ còn bạn ơi{f', {item} giá {price}' if price else ''}. {contact}."], comment_id)
    if intent == "ship":
        return (f"Dạ shop giao trong ngày nội thành TP.HCM ạ. Bạn nhắn Page hoặc Zalo {PHONE} để shop báo phí "
                "và thời gian giao tới chỗ bạn nha.")
    if intent == "custom":
        return (f"Dạ shop có nhận làm theo yêu cầu ạ, màu và kiểu bạn chọn, thường xong trong khoảng {CUSTOM_DAYS}. "
                f"Bạn nhắn Page hoặc Zalo {PHONE} kể shop nghe ý tưởng nha.")
    if intent == "compliment":
        return _pick(["Cảm ơn bạn nhiều nha 💛", "Shop cảm ơn bạn nha, bạn thích là shop vui lắm 💛",
                      "Cảm ơn bạn đã ghé xem nha 🧶"], comment_id)
    return None


def draft_private(intent: str, product: str | None, price: str | None, sold: bool = False) -> str | None:
    """Tin nhắn riêng gửi khách (private reply) cho câu hỏi mua hàng; khen thì không nhắn riêng."""
    if intent not in ("price", "order", "ship", "custom"):
        return None
    item = product or "mẫu bạn hỏi"
    if sold:
        return (f"Chào bạn, {item} shop vừa bán mất rồi. Shop nhận làm lại theo yêu cầu, màu và kiểu bạn chọn, "
                f"thường xong trong khoảng {CUSTOM_DAYS}. Bạn thích màu nào cứ nhắn shop nhé.")
    if intent == "custom":
        return (f"Chào bạn, shop nhận làm theo yêu cầu, màu và kiểu bạn chọn, thường xong trong khoảng {CUSTOM_DAYS}. "
                f"Bạn gửi shop ảnh mẫu hoặc kể ý tưởng ngay đây, hoặc Zalo {PHONE} nhé.")
    price_part = f" giá {price}," if price else ","
    return (f"Chào bạn, shop gửi thông tin {item}:{price_part} hàng có sẵn, giao trong ngày nội thành TP.HCM. "
            f"Bạn muốn xem thêm ảnh hay video thật thì nhắn shop ngay đây, hoặc Zalo {PHONE} nhé.")


# ---------------------------------------------------------------------------
# Facebook
# ---------------------------------------------------------------------------

def _graph(path: str) -> str:
    return f"https://graph.facebook.com/{os.environ.get('FB_GRAPH_VERSION', 'v23.0')}/{path}"


def _get(path: str, **params) -> dict:
    params["access_token"] = os.environ["FB_PAGE_ACCESS_TOKEN"]
    resp = requests.get(_graph(path), params=params, timeout=60)
    data = resp.json()
    if resp.status_code >= 400 or "error" in data:
        raise RuntimeError(str(data.get("error", data))[:300])
    return data


def _post(path: str, **body) -> dict:
    resp = requests.post(_graph(path), params={"access_token": os.environ["FB_PAGE_ACCESS_TOKEN"]}, json=body,
                         timeout=60)
    out = resp.json()
    if resp.status_code >= 400 or "error" in out:
        raise RuntimeError(str(out.get("error", out))[:300])
    return out


def targets(state: dict, now: datetime, sold: set | None = None) -> list[dict]:
    """Bài đã lên trong LOOKBACK_DAYS ngày: {"id", "kind", "name", "sold"}. sold: mã thư mục các mẫu đã bán."""
    out, start = [], now - timedelta(days=LOOKBACK_DAYS)
    sold = sold or set()

    def add(obj_id, kind, name, when, folder=None):
        if not obj_id or not when:
            return
        at = datetime.fromisoformat(when)
        if start <= at <= now:
            out.append({"id": str(obj_id), "kind": kind, "name": name, "sold": folder in sold})

    for folder, e in (state.get("posted") or {}).items():
        when = e.get("publish_at") or e.get("posted_at")
        add(e.get("post_id"), "bài ảnh", e.get("name", ""), when, folder)
        add(e.get("reel_id"), "Reels", e.get("name", ""), e.get("reel_publish_at") or when, folder)
    for folder, r in (state.get("reel_remakes") or {}).items():
        if r.get("mode") == "repost":
            name = (state.get("posted") or {}).get(folder, {}).get("name", "")
            add(r.get("reel_id"), "Reels đăng lại", name, r.get("publish_at"), folder)
    for key, c in (state.get("content_posts") or {}).items():
        add(c.get("post_id"), "Reels bộ sưu tập" if c.get("kind") == "reel" else "bài nội dung", c.get("name", ""),
            c.get("publish_at"))
    return out


def pending_comments(state: dict, now: datetime | None = None, sold: set | None = None) -> list[dict]:
    """Bình luận của khách chưa có Page trả lời, mới nhất trước."""
    now = now or datetime.now(VN_TZ)
    page_id = os.environ["FB_PAGE_ID"]
    found = []
    for t in targets(state, now, sold):
        try:
            data = _get(f"{t['id']}/comments", fields="id,message,created_time,from{id,name},"
                        "comments.limit(25){from{id}}", limit=50, filter="toplevel")
        except Exception as exc:
            print(f"Không đọc được bình luận {t['kind']} {t['name'] or t['id']}: {exc}", flush=True)
            continue
        for c in data.get("data", []):
            if (c.get("from") or {}).get("id") == page_id:
                continue
            replies = (c.get("comments") or {}).get("data", [])
            if any((r.get("from") or {}).get("id") == page_id for r in replies):
                continue
            created = datetime.fromisoformat(c["created_time"].replace("+0000", "+00:00")).astimezone(VN_TZ)
            product, price = product_info(t["name"]) if t["name"] else (None, None)
            intent = classify(c.get("message", ""))
            found.append({**t, "comment_id": c["id"], "message": c.get("message", ""), "created": created,
                          "who": (c.get("from") or {}).get("name", "khách"), "intent": intent,
                          "product": product, "price": price,
                          "private_ok": now - created < timedelta(days=PRIVATE_REPLY_DAYS)})
    return sorted(found, key=lambda c: c["created"], reverse=True)


INTENT_LABEL = {"price": "hỏi giá", "order": "muốn mua / hỏi còn hàng", "ship": "hỏi giao hàng",
                "custom": "đặt làm riêng", "compliment": "khen", "detail": "hỏi kích thước / chất liệu", "complaint": "phàn nàn", "link": "có đường link",
                "other": "chưa rõ ý"}


def run_engage(config: dict, state: dict, send: bool | None = None) -> int:
    """In (và nếu bật engage.auto_reply thì gửi) câu trả lời cho các bình luận khách chưa được trả lời.
    send=False: chỉ soạn nháp dù đã bật tự động (dùng trong check_schedule)."""
    cfg = config.get("engage") or {}
    auto = bool(cfg.get("auto_reply")) if send is None else (send and bool(cfg.get("auto_reply")))
    private_on = cfg.get("private_reply", True)
    try:
        comments = pending_comments(state, sold=set(config.get("sold") or []))
    except KeyError as exc:
        print(f"Thiếu biến môi trường {exc}, bỏ qua bình luận.")
        return 0
    if not comments:
        print("Bình luận: không có bình luận nào của khách đang chờ shop trả lời.")
        return 0
    print(f"Bình luận đang chờ shop trả lời: {len(comments)}" + ("" if auto else " (chế độ soạn nháp, chưa gửi)"))
    failed = 0
    for c in comments:
        head = (f"- {c['created']:%H:%M %d/%m} {c['kind']} {c['name'] or ''}: {c['who']} "
                f"({INTENT_LABEL[c['intent']]}): \"{c['message'][:120]}\"")
        private_text = draft_private(c["intent"], c["product"], c["price"], c["sold"]) if private_on else None
        sent_private = False
        if auto and private_text and c["private_ok"]:
            try:
                _post(f"{os.environ['FB_PAGE_ID']}/messages", recipient={"comment_id": c["comment_id"]},
                      message={"text": private_text})
                sent_private = True
            except Exception as exc:
                print(f"{head}\n    Không nhắn riêng được (thiếu quyền pages_messaging?): {exc}", flush=True)
        reply = draft_reply(c["intent"], c["product"], c["price"], c["comment_id"], c["sold"], sent_private)
        if reply is None:
            print(f"{head}\n    -> CẦN BẠN XEM và tự trả lời.", flush=True)
            continue
        if not auto:
            print(f"{head}\n    Gợi ý trả lời: {reply}" + (f"\n    Gợi ý nhắn riêng: {private_text}" if private_text else ""),
                  flush=True)
            continue
        try:
            _post(f"{c['comment_id']}/comments", message=reply)
            print(f"{head}\n    Đã trả lời: {reply}" + (" (đã nhắn riêng)" if sent_private else ""), flush=True)
        except Exception as exc:
            failed += 1
            print(f"{head}\n    Không trả lời được (thiếu quyền pages_manage_engagement?): {exc}", flush=True)
    return 1 if failed else 0


def capabilities() -> dict:
    """Quyền của token và những việc tương tác làm được (chỉ đọc, không thay đổi gì)."""
    token, page_id = os.environ["FB_PAGE_ACCESS_TOKEN"], os.environ["FB_PAGE_ID"]
    out: dict = {}
    try:
        debug = requests.get(_graph("debug_token"), params={"input_token": token, "access_token": token},
                             timeout=60).json().get("data", {})
        out["scopes"] = sorted(debug.get("scopes", []))
    except Exception as exc:
        out["scopes_error"] = str(exc)[:200]
    try:
        out["page"] = _get(page_id, fields="name,username,link,category,about,followers_count,fan_count,"
                                           "phone,website,emails")
    except Exception as exc:
        out["page_error"] = str(exc)[:200]
    try:
        _get(f"{page_id}/conversations", limit=1, fields="id,updated_time")
        out["read_messages"] = True
    except Exception as exc:
        out["read_messages"] = False
        out["read_messages_error"] = str(exc)[:200]
    scopes = set(out.get("scopes", []))
    out["reply_comments"] = "pages_manage_engagement" in scopes
    out["private_reply"] = "pages_messaging" in scopes
    out["read_comments"] = bool(scopes & {"pages_read_user_content", "pages_read_engagement"})
    return out


def _try(label: str, fn):
    try:
        return fn()
    except Exception as exc:
        print(f"   {label}: không đọc được ({str(exc)[:160]})")
        return None


def visibility() -> None:
    """Người theo dõi có thấy bài không: Page công khai chưa, giới hạn tuổi/quốc gia, quyền xem từng bài, số người
    theo dõi thấy bài (chỉ đọc)."""
    page_id = os.environ["FB_PAGE_ID"]
    print("== Hiển thị của Page và bài đăng:")
    info = _try("trạng thái Page", lambda: _get(page_id, fields="is_published,followers_count,fan_count,"
                                                                 "verification_status,has_transitioned_to_new_page_experience"))
    if info:
        print(f"   Page công khai: {'CÓ' if info.get('is_published') else 'KHÔNG (chưa xuất bản, chỉ quản trị viên thấy)'}"
              f" | người theo dõi: {info.get('followers_count')} | lượt thích: {info.get('fan_count')}"
              f" | trang kiểu mới: {info.get('has_transitioned_to_new_page_experience')}")
    settings = _try("cài đặt giới hạn", lambda: _get(f"{page_id}/settings").get("data", []))
    for item in settings or []:
        if any(k in str(item.get("setting", "")) for k in ("RESTRICT", "AGE", "COUNTRY", "VISIB")):
            print(f"   {item.get('setting')}: {item.get('value')}")
    token = os.environ["FB_PAGE_ACCESS_TOKEN"]
    debug = _try("ứng dụng của token", lambda: requests.get(_graph("debug_token"), timeout=60, params={
        "input_token": token, "access_token": token}).json().get("data", {})) or {}
    if debug.get("app_id"):
        app = _try("ứng dụng", lambda: _get(debug["app_id"], fields="name,link,category")) or {}
        print(f"   Ứng dụng đăng bài: {debug.get('application') or app.get('name')} (mã {debug['app_id']}) | "
              f"danh mục: {app.get('category')}")
    probe = _try("bài mới nhất", lambda: _get(f"{page_id}/published_posts", limit=1,
                                              fields="permalink_url,message").get("data", []))
    if probe:
        url, text = probe[0].get("permalink_url", ""), (probe[0].get("message") or "")[:30]
        # Mở bài như người ngoài (không đăng nhập): bài chỉ người có vai trò trong app thấy thì không có nội dung
        resp = _try("mở bài không đăng nhập", lambda: requests.get(
            url, timeout=30, headers={"User-Agent": "facebookexternalhit/1.1", "Accept-Language": "vi-VN"}))
        if resp is not None:
            body = resp.text
            seen = bool(text) and text.split()[0] in body and "og:description" in body
            print(f"   Mở bài không đăng nhập: HTTP {resp.status_code}, thấy nội dung bài: {'CÓ' if seen else 'KHÔNG'}"
                  f" | {url}")
    posts = _try("bài đã lên", lambda: _get(f"{page_id}/published_posts", limit=8,
                                            fields="id,created_time,is_published,is_hidden,privacy,status_type,"
                                                   "permalink_url").get("data", []))
    for post in posts or []:
        reach = _try("tiếp cận", lambda: {m["name"]: (m.get("values") or [{}])[0].get("value")
                                          for m in _get(f"{post['id']}/insights",
                                                        metric="post_impressions_unique").get("data", [])}) or {}
        print(f"   {post.get('created_time', '')[:16]} {post.get('status_type', '')} | công khai: "
              f"{(post.get('privacy') or {}).get('value') or (post.get('privacy') or {}).get('description')} | "
              f"ẩn khỏi trang: {post.get('is_hidden')} | tiếp cận {reach.get('post_impressions_unique')} | "
              f"{post.get('permalink_url')}")


def run_fb_access() -> int:
    cap = capabilities()
    print("== Quyền token Facebook:", ", ".join(cap.get("scopes", [])) or cap.get("scopes_error", "không rõ"))
    page = cap.get("page") or {}
    if page:
        print(f"== Page: {page.get('name')} | tên rút gọn: {page.get('username') or '(chưa đặt)'} | "
              f"link: {page.get('link')} | danh mục: {page.get('category')} | người theo dõi: "
              f"{page.get('followers_count', page.get('fan_count'))}")
        print(f"   Giới thiệu: {page.get('about') or '(trống)'} | SĐT: {page.get('phone') or '(trống)'} | "
              f"website: {page.get('website') or '(trống)'}")
    else:
        print("== Không đọc được thông tin Page:", cap.get("page_error"))
    yes = lambda b: "ĐƯỢC" if b else "CHƯA"
    print(f"== Đọc bình luận: {yes(cap['read_comments'])} | Trả lời bình luận bằng Page: {yes(cap['reply_comments'])} "
          f"(pages_manage_engagement) | Nhắn riêng cho người bình luận: {yes(cap['private_reply'])} (pages_messaging)"
          f" | Đọc hộp thư: {yes(cap['read_messages'])}")
    if not cap["read_messages"] and cap.get("read_messages_error"):
        print("   (hộp thư:", cap["read_messages_error"], ")")
    visibility()
    reel = os.environ.get("RETENTION_SAMPLE")
    if reel:  # in dữ liệu gốc đường giữ chân của 1 Reels để kiểm tra cách đọc
        try:
            for item in _get(f"{reel}/video_insights").get("data", []):
                print("   ", item.get("name"), item.get("period"), str(item.get("values"))[:300])
            print("    length:", _get(reel, fields="length").get("length"))
        except Exception as exc:
            print("   Không đọc được đường giữ chân:", exc)
    return 0
