"""Chỉ tiêu tuần của Facebook ("Kế hoạch hằng tuần" trong Thông tin chi tiết của Page).

Tuần của Facebook chạy từ Chủ nhật đến hết thứ Bảy. Facebook đếm cả bài ảnh, Reels và bài nội dung là "bài viết";
Tin (story) đếm riêng. Ở đây đếm mọi bài trong tuần: đã lên, đã hẹn giờ, và bài sắp làm theo lịch
(ngày trong product_plan.json chưa làm = 1 bài ảnh + 1 Reels; bài trong content_plan.json chưa hẹn = 1 bài).
Mỗi bài có 1 Tin (fb-story.yml), nên Tin sắp có = số bài chưa tới giờ đăng.
"""
from datetime import date, datetime, timedelta

PHOTO, REEL, CONTENT, REPOST = "Bài ảnh", "Reels", "Bài nội dung", "Reels đăng lại"
THU = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"]


def week_of(day: date) -> tuple[date, date]:
    """Chủ nhật đầu tuần và thứ Bảy cuối tuần chứa ngày này."""
    start = day - timedelta(days=(day.weekday() + 1) % 7)
    return start, start + timedelta(days=6)


def _at(value, tz) -> datetime | None:
    return datetime.fromisoformat(value).astimezone(tz) if value else None


def week_items(state: dict, plan_days: list, content_items: list, now: datetime, times: dict) -> list[tuple]:
    """Mọi bài trong tuần chứa `now`: (giờ đăng, loại, tên, trạng thái "đã lên" / "đã hẹn" / "sắp làm")."""
    tz = now.tzinfo
    start, end = week_of(now.date())
    items = []

    def add(when, kind, name, planned=False):
        if when and start <= when.date() <= end:
            items.append((when, kind, name, "sắp làm" if planned else ("đã lên" if when <= now else "đã hẹn")))

    made_days = set()
    for entry in state.get("posted", {}).values():
        photo_at = _at(entry.get("publish_at") or entry.get("posted_at"), tz)
        if photo_at:
            made_days.add(photo_at.date())
        if entry.get("post_id"):
            add(photo_at, PHOTO, entry.get("name", ""))
        if entry.get("reel_id"):
            add(_at(entry.get("reel_publish_at"), tz) or photo_at, REEL, entry.get("name", ""))
    for folder_id, item in (state.get("reel_remakes") or {}).items():
        if item.get("mode") == "repost" and item.get("reel_id"):
            add(_at(item.get("publish_at"), tz), REPOST, state.get("posted", {}).get(folder_id, {}).get("name", ""))
    done_content = set()
    for key, item in (state.get("content_posts") or {}).items():
        if item.get("post_id"):
            done_content.add(key)
            add(_at(item.get("publish_at"), tz), CONTENT, key)
    for day in plan_days:
        d = date.fromisoformat(day["date"])
        if d >= now.date() and d not in made_days:
            add(_slot(d, times.get("photo", "11:30"), tz), PHOTO, day.get("name", ""), planned=True)
            add(_slot(d, times.get("reel", "20:00"), tz), REEL, day.get("name", ""), planned=True)
    plan_dates = {date.fromisoformat(day["date"]) for day in plan_days} | made_days
    for item in content_items:
        d = date.fromisoformat(item["date"])
        if item.get("only_if_free") and d in plan_dates:  # ngày có mẫu mới thì bài giới thiệu lại tự nhường chỗ
            continue
        if item["id"] not in done_content and d >= now.date():
            add(_slot(d, item.get("time", "17:00"), tz), CONTENT, item["id"], planned=True)
    return sorted(items, key=lambda r: r[0])


def _slot(day: date, hhmm: str, tz) -> datetime:
    h, m = (int(x) for x in hhmm.split(":"))
    return datetime(day.year, day.month, day.day, h, m, tzinfo=tz)


def stories_posted(stories: dict, now: datetime) -> int:
    start, end = week_of(now.date())
    return sum(1 for s in stories.values()
               if s.get("at") and start <= datetime.fromisoformat(s["at"]).astimezone(now.tzinfo).date() <= end)


def summary(items: list, stories: dict, now: datetime, goals: dict) -> dict:
    """Tổng kết tuần: số bài theo trạng thái, số Tin, còn thiếu bao nhiêu so với chỉ tiêu (+ phần dư phòng)."""
    count = {s: sum(1 for r in items if r[3] == s) for s in ("đã lên", "đã hẹn", "sắp làm")}
    total = sum(count.values())
    story_total = stories_posted(stories, now) + count["đã hẹn"] + count["sắp làm"]
    want = int(goals.get("posts", 0)) + int(goals.get("margin", 0))
    return {"count": count, "total": total, "stories": story_total, "short": max(0, want - total)}


def free_repost_days(items: list, now: datetime, times: dict, lead: timedelta = timedelta(hours=3)) -> list[date]:
    """Ngày còn lại trong tuần thêm được 1 Reels đăng lại vào giờ Reels chính: chưa có Reels nào đúng giờ đó
    và chưa có Reels đăng lại (Reels mẫu mới làm sau sẽ tự dời sang giờ phụ). Hôm nay chỉ tính nếu còn đủ xa."""
    start, end = week_of(now.date())
    hhmm = times.get("reel", "20:00")
    days = []
    d = now.date()
    while d <= end:
        slot = _slot(d, hhmm, now.tzinfo)
        busy = any(r[0].date() == d and (r[1] == REPOST or (r[1] == REEL and r[0] == slot and r[3] != "sắp làm"))
                   for r in items)
        if slot > now + lead and not busy:
            days.append(d)
        d += timedelta(days=1)
    return days


def report(items: list, stories: dict, now: datetime, goals: dict) -> str:
    start, end = week_of(now.date())
    s = summary(items, stories, now, goals)
    c = s["count"]
    left = (end - now.date()).days
    posts_goal, story_goal = int(goals.get("posts", 0)), int(goals.get("stories", 0))
    ok = lambda have, want: "ĐẠT" if have >= want else f"THIẾU {want - have}"
    lines = [f"Chỉ tiêu tuần {start:%d/%m}–{end:%d/%m} (còn {left} ngày sau hôm nay):",
             f"   Bài viết: {c['đã lên']} đã lên + {c['đã hẹn']} đã hẹn + {c['sắp làm']} sắp làm = {s['total']}"
             f"/{posts_goal} -> {ok(s['total'], posts_goal)}"
             + (f" (muốn dư {goals.get('margin', 0)} bài: còn thiếu {s['short']})" if s["short"] else ""),
             f"   Tin: khoảng {s['stories']}/{story_goal} -> {ok(s['stories'], story_goal)}"]
    d = start
    while d <= end:
        todays = [r for r in items if r[0].date() == d]
        kinds = ", ".join(f"{r[0]:%H:%M} {r[1]}" + (" (sắp làm)" if r[3] == "sắp làm" else "") for r in todays)
        lines.append(f"   {THU[d.weekday()]} {d:%d/%m}: {len(todays)} bài" + (f" - {kinds}" if kinds else ""))
        d += timedelta(days=1)
    return "\n".join(lines)
