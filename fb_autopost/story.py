"""Tin (Story) trên Page: mỗi bài lên Page (bài ảnh, bài nội dung, Reels) có 1 tin ngay sau khi lên.

API Facebook không hẹn giờ được tin, nên workflow fb-story.yml chạy 15 phút 1 lần trong khung giờ đăng,
tìm bài đã lên trong `story.lookback_hours` giờ gần nhất (config.json) mà chưa có tin rồi đăng:
Reels → tin video (chính video Reels), bài ảnh / bài nội dung → tin ảnh (ảnh đầu tiên của bài).
Tin đã đăng ghi ở stories.json (theo id bài, không đăng trùng). Chỉ cần thư viện requests.

    python fb_autopost/story.py            # lượt tự động
    python fb_autopost/story.py --manual   # chạy tay: đăng cả khi đang tắt (story.enabled = false)
"""

import argparse
import json
import os
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

import requests

HERE = Path(__file__).parent
STATE_FILE = Path(os.environ.get("STATE_FILE", HERE / "posted.json"))
STORIES_FILE = HERE / "stories.json"
CONFIG_FILE = HERE / "config.json"
VN_TZ = timezone(timedelta(hours=7))
MAX_VIDEO_SEC = 60   # tin video trên Page tối đa 60 giây
MAX_TRIES = 3        # bài lỗi quá 3 lần thì thôi, không thử mãi
KEEP_DAYS = 14       # stories.json chỉ giữ 14 ngày gần nhất


def graph_url(path: str) -> str:
    return f"https://graph.facebook.com/{os.environ.get('FB_GRAPH_VERSION', 'v23.0')}/{path}"


def token() -> str:
    """Bỏ khoảng trắng, dấu nháy lỡ dán kèm token (giống autopost.clean_fb_token)."""
    raw = os.environ.get("FB_PAGE_ACCESS_TOKEN", "")
    found = re.search(r"EAA[A-Za-z0-9]+", raw)
    return found.group(0) if found else raw.strip().strip("\"'").strip()


def check(resp: requests.Response) -> dict:
    data = resp.json()
    if resp.status_code >= 400 or "error" in data:
        raise RuntimeError(f"Facebook API lỗi: {data.get('error', data)}")
    return data


def fb_get(path: str, **params) -> dict:
    params["access_token"] = token()
    return check(requests.get(graph_url(path), params=params, timeout=60))


def fb_post(path: str, timeout: int = 120, **kwargs) -> dict:
    kwargs.setdefault("data", {})["access_token"] = token()
    return check(requests.post(graph_url(path), timeout=timeout, **kwargs))


def _time(value):
    return datetime.fromisoformat(value).astimezone(VN_TZ) if value else None


def candidates(state: dict, since: datetime, now: datetime) -> list[dict]:
    """Bài có giờ lên Page trong [since, now], cũ trước mới sau."""
    out = []

    def add(kind: str, obj_id, when, label: str) -> None:
        if obj_id and when and since <= when <= now:
            out.append({"kind": kind, "id": str(obj_id), "at": when, "label": label})

    posted = state.get("posted", {})
    for e in posted.values():
        name = e.get("name", "")
        add("photo", e.get("post_id"), _time(e.get("publish_at") or e.get("posted_at")), f"bài ảnh {name}")
        add("video", e.get("reel_id"), _time(e.get("reel_publish_at") or e.get("posted_at")), f"Reels {name}")
    for fid, r in state.get("reel_remakes", {}).items():
        add("video", r.get("reel_id"), _time(r.get("publish_at")),
            f"Reels đăng lại {posted.get(fid, {}).get('name', '')}")
    for key, c in state.get("content_posts", {}).items():
        if c.get("kind") == "reel":
            add("video", c.get("post_id"), _time(c.get("publish_at")), f"Reels bộ sưu tập {key}")
        else:
            add("photo", c.get("post_id"), _time(c.get("publish_at")), f"bài nội dung {c.get('pillar') or key}")
    return sorted(out, key=lambda c: c["at"])


def post_video_story(data: bytes) -> str:
    """Tin video: khởi tạo, tải video lên, kết thúc (giống Reels nhưng endpoint video_stories)."""
    page_id = os.environ["FB_PAGE_ID"]
    start = fb_post(f"{page_id}/video_stories", timeout=60, data={"upload_phase": "start"})
    upload = requests.post(start["upload_url"], data=data, timeout=600,
                           headers={"Authorization": f"OAuth {token()}", "offset": "0",
                                    "file_size": str(len(data))})
    check(upload)
    done = fb_post(f"{page_id}/video_stories", timeout=60,
                   data={"upload_phase": "finish", "video_id": start["video_id"]})
    return str(done.get("post_id") or start["video_id"])


def post_photo_story(data: bytes) -> str:
    """Tin ảnh: tải ảnh lên ở trạng thái chưa xuất bản rồi đăng thành tin."""
    page_id = os.environ["FB_PAGE_ID"]
    photo = fb_post(f"{page_id}/photos", data={"published": "false"},
                    files={"source": ("tin.jpg", data, "image/jpeg")})
    try:
        done = fb_post(f"{page_id}/photo_stories", timeout=60, data={"photo_id": photo["id"]})
    except RuntimeError as exc:
        raise RuntimeError(f"bước photo_stories: {exc}") from None
    return str(done.get("post_id") or photo["id"])


def first_image_url(post_id: str) -> str | None:
    """Ảnh đầu tiên của bài ở cỡ lớn nhất; None nếu bài chưa lên. Lấy được ảnh gốc thì dùng, không thì full_picture."""
    info = fb_get(post_id, fields="is_published,full_picture,attachments{target,subattachments{target}}")
    if info.get("is_published") is False:
        return None
    url = info.get("full_picture")
    att = (info.get("attachments") or {}).get("data") or []
    if att:
        subs = (att[0].get("subattachments") or {}).get("data") or []
        photo_id = ((subs[0] if subs else att[0]).get("target") or {}).get("id")
        if photo_id:
            try:
                images = fb_get(photo_id, fields="images").get("images") or []
                if images:
                    url = max(images, key=lambda i: i.get("width", 0))["source"]
            except Exception as exc:
                print(f"  (không lấy được ảnh gốc, dùng ảnh bìa: {str(exc)[:150]})")
    if not url:
        raise RuntimeError("bài không có ảnh")
    return url


def download(url: str) -> bytes:
    resp = requests.get(url, timeout=300)
    resp.raise_for_status()
    return resp.content


def make_story(cand: dict) -> str | None:
    """Đăng tin cho 1 bài. None = bài chưa lên Page hẳn (đợi lượt sau)."""
    if cand["kind"] == "video":
        info = fb_get(cand["id"], fields="source,length,published,status")
        status = (info.get("status") or {}).get("video_status")
        if info.get("published") is False or not info.get("source") or status not in (None, "ready"):
            return None
        if float(info.get("length") or 0) > MAX_VIDEO_SEC:
            raise RuntimeError(f"video dài {info['length']}s, tin tối đa {MAX_VIDEO_SEC}s")
        return post_video_story(download(info["source"]))
    url = first_image_url(cand["id"])
    return post_photo_story(download(url)) if url else None


def load_stories() -> dict:
    return json.loads(STORIES_FILE.read_text(encoding="utf-8")) if STORIES_FILE.exists() else {}


def save_stories(stories: dict, now: datetime) -> None:
    cutoff = now - timedelta(days=KEEP_DAYS)
    keep = {k: v for k, v in stories.items() if (_time(v.get("post_at")) or now) >= cutoff}
    STORIES_FILE.write_text(json.dumps(keep, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def run(manual: bool = False, hours: float | None = None) -> int:
    config = json.loads(CONFIG_FILE.read_text(encoding="utf-8"))
    cfg = config.get("story", {})
    if not manual and (not cfg.get("enabled", True) or config.get("paused")):
        print("Tự đăng tin đang tắt (config.json → story.enabled / paused).")
        return 0
    now = datetime.now(VN_TZ)
    hours = hours or float(cfg.get("lookback_hours", 6))
    state = json.loads(STATE_FILE.read_text(encoding="utf-8"))
    stories = load_stories()
    changed = failed = 0
    for cand in candidates(state, now - timedelta(hours=hours), now):
        rec = stories.get(cand["id"], {})
        if rec.get("story_id") or rec.get("tries", 0) >= MAX_TRIES:
            continue
        try:
            story_id = make_story(cand)
        except Exception as exc:
            tries = rec.get("tries", 0) + 1
            stories[cand["id"]] = {"label": cand["label"], "post_at": cand["at"].isoformat(),
                                   "tries": tries, "error": str(exc)[:300]}
            changed += 1
            failed += 1
            print(f"Đăng tin cho {cand['label']} lỗi (lần {tries}/{MAX_TRIES}): {exc}")
            continue
        if story_id is None:
            print(f"{cand['label']} ({cand['at']:%H:%M}) chưa lên Page hẳn, lượt sau đăng tin.")
            continue
        stories[cand["id"]] = {"story_id": story_id, "kind": cand["kind"], "label": cand["label"],
                               "post_at": cand["at"].isoformat(),
                               "at": datetime.now(VN_TZ).isoformat(timespec="seconds")}
        changed += 1
        print(f"Đã đăng tin cho {cand['label']} (lên Page {cand['at']:%H:%M %d/%m}): {story_id}")
    if changed:
        save_stories(stories, now)
        try:  # xem tin đang hiện trên Page (không bắt buộc)
            for s in fb_get(f"{os.environ['FB_PAGE_ID']}/stories", limit=5).get("data", []):
                print("  tin trên Page:", json.dumps(s, ensure_ascii=False)[:300])
        except Exception as exc:
            print(f"  (không đọc được danh sách tin: {str(exc)[:200]})")
    else:
        print(f"Không có bài mới lên trong {hours:g} giờ qua cần đăng tin.")
    return 1 if failed else 0


def diagnose() -> int:
    """Kiểm tra quyền đăng tin mà không đăng gì: quyền của token, từng bước API (ảnh chưa xuất bản, mở phiên video)."""
    tok = token()
    try:
        d = requests.get(graph_url("debug_token"), params={"input_token": tok, "access_token": tok},
                         timeout=30).json().get("data", {})
        print("Token:", json.dumps({k: d.get(k) for k in ("application", "app_id", "type", "is_valid", "scopes")},
                                   ensure_ascii=False))
    except Exception as exc:
        print("debug_token lỗi:", exc)
    page_id = os.environ["FB_PAGE_ID"]
    steps = [
        ("mở phiên tin video (video_stories start)",
         lambda: fb_post(f"{page_id}/video_stories", timeout=60, data={"upload_phase": "start"})),
        ("mở phiên Reels (video_reels start, để so sánh)",
         lambda: fb_post(f"{page_id}/video_reels", timeout=60, data={"upload_phase": "start"})),
        ("đọc photo_stories", lambda: fb_get(f"{page_id}/photo_stories", limit=1)),
        ("đọc video_stories", lambda: fb_get(f"{page_id}/video_stories", limit=1)),
        ("tin đang hiện trên Page", lambda: fb_get(f"{page_id}/stories", limit=10)),
    ]
    for label, call in steps:
        try:
            print(f"[OK] {label}: {json.dumps(call(), ensure_ascii=False)[:1500]}")
        except Exception as exc:
            print(f"[LỖI] {label}: {str(exc)[:300]}")
    return 0


def set_page_id() -> None:
    """Page ID không phải bí mật: secret FB_PAGE_ID trống thì lấy fb_page_id trong config.json (giống autopost)."""
    if not os.environ.get("FB_PAGE_ID", "").strip():
        page_id = json.loads(CONFIG_FILE.read_text(encoding="utf-8")).get("fb_page_id")
        if page_id:
            os.environ["FB_PAGE_ID"] = str(page_id).strip()
    if not os.environ.get("FB_PAGE_ID", "").strip():
        raise SystemExit("Thiếu Page ID (secret FB_PAGE_ID hoặc fb_page_id trong config.json).")


def main() -> int:
    set_page_id()
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--diagnose", action="store_true", help="Chỉ kiểm tra quyền đăng tin, không đăng gì.")
    parser.add_argument("--manual", action="store_true", help="Chạy tay: đăng cả khi tự đăng tin đang tắt.")
    parser.add_argument("--hours", type=float, default=float(os.environ.get("STORY_HOURS") or 0) or None,
                        help="Đăng tin cho bài đã lên trong bao nhiêu giờ gần nhất (mặc định theo config).")
    args = parser.parse_args()
    if args.diagnose or os.environ.get("STORY_DIAGNOSE") == "true":
        return diagnose()
    return run(args.manual, args.hours)


if __name__ == "__main__":
    sys.exit(main())
