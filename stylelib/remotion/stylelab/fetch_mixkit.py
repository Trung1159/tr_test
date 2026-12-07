"""Download free SFX and music from Mixkit (https://mixkit.co, Mixkit free licenses: usable in videos,
commercial included) for the style library. Picks a few items per category, writes the raw mp3s to
remotion/public/stylelab/mixkit/ and their metadata to remotion/public/stylelab/mixkit.json.
(The step that turned them into library items is not included; public/stylelab/audio.json is already built.)

    python3 remotion/stylelab/fetch_mixkit.py
"""
import html
import json
import re
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "remotion/public/stylelab/mixkit"
META = ROOT / "remotion/public/stylelab/mixkit.json"
UA = {"User-Agent": "bot-edit-video style library (python urllib)"}

# category → (how many, role used by the preview cut)
SFX = {
    "whoosh": (6, "whoosh"), "swoosh": (5, "whoosh"), "transition": (6, "whoosh"), "hit": (5, "impact"),
    "boom": (4, "impact"), "cinematic": (6, "impact"), "click": (4, "click"), "pop": (4, "pop"),
    "notification": (4, "ui"), "interface": (3, "ui"), "magic": (5, "shimmer"), "bell": (3, "shimmer"),
    "glitch": (4, "glitch"), "camera": (3, "click"), "typing": (2, "ui"), "digital": (3, "ui"),
    # second batch (Nov 2026): the library grows past 200 SFX
    "woosh": (6, "whoosh"), "swish": (4, "whoosh"), "slide": (5, "whoosh"), "punch": (5, "impact"),
    "explosion": (5, "impact"), "drum": (6, "impact"), "metal": (4, "impact"), "sci-fi": (6, "glitch"),
    "laser": (5, "glitch"), "game": (6, "ui"), "arcade": (5, "pop"), "cartoon": (5, "pop"), "bubbles": (4, "pop"),
    "coin": (5, "shimmer"), "sparkle": (6, "shimmer"), "ding": (5, "shimmer"), "win": (4, "shimmer"),
    "alarm": (4, "ui"), "beep": (4, "ui"), "error": (3, "ui"), "clock": (4, "click"), "heartbeat": (3, "impact"),
    "applause": (3, "shimmer"), "water": (5, "whoosh"), "wind": (3, "whoosh"), "thunder": (3, "impact"),
    "fire": (3, "whoosh"),
}
MUSIC = {"technology": 9, "corporate": 7, "cinematic": 7, "ambient": 5, "electronic": 6, "chill": 6}
# second batch: genre pages (free-stock-music/<genre>/) and more tags (free-stock-music/tag/<tag>/)
GENRES = {"hip-hop": 8, "pop": 8, "funk": 6, "house": 8, "jazz": 5, "trap": 6, "rock": 6, "edm": 8, "lounge": 7,
          "ambient": 11}  # counts are per category in total; ambient also has 5 from its tag page
MUSIC.update({"fashion": 10, "sports": 8, "motivational": 8, "travel": 8, "summer": 6})
VI = {"whoosh": "Vút", "swoosh": "Vút", "transition": "Chuyển cảnh", "hit": "Đập", "boom": "Boom",
      "cinematic": "Điện ảnh", "click": "Click", "pop": "Pop", "notification": "Thông báo", "interface": "Giao diện",
      "magic": "Phép thuật/lấp lánh", "bell": "Chuông", "glitch": "Glitch", "camera": "Máy ảnh", "typing": "Gõ phím",
      "digital": "Số/điện tử", "technology": "công nghệ", "corporate": "doanh nghiệp", "ambient": "ambient",
      "electronic": "điện tử", "chill": "chill",
      "woosh": "Vút", "swish": "Vút", "slide": "Trượt", "punch": "Đấm", "explosion": "Nổ", "drum": "Trống",
      "metal": "Kim loại", "sci-fi": "Sci-fi", "laser": "Laser", "game": "Game", "arcade": "Arcade",
      "cartoon": "Hoạt hình", "bubbles": "Bong bóng", "coin": "Đồng xu", "sparkle": "Lấp lánh", "ding": "Ding",
      "win": "Chiến thắng", "alarm": "Báo động", "beep": "Bíp", "error": "Lỗi", "clock": "Đồng hồ",
      "heartbeat": "Nhịp tim", "applause": "Vỗ tay", "water": "Nước", "wind": "Gió", "thunder": "Sấm",
      "fire": "Lửa", "hip-hop": "hip-hop", "funk": "funk", "house": "house", "jazz": "jazz",
      "trap": "trap", "rock": "rock", "edm": "EDM", "lounge": "lounge", "fashion": "thời trang",
      "sports": "thể thao", "motivational": "truyền cảm hứng", "travel": "du lịch", "summer": "mùa hè"}

CARD = re.compile(
    r'preview-url-value="(https://assets\.mixkit\.co/[^"]+\.mp3)".*?item-grid-card__title">\s*(.*?)\s*</h2>(.*?)'
    r'data-test-id="duration">\s*([\d:]+)', re.S)
TAG = re.compile(r'class="meta-links__link"[^>]*>([^<]+)</a>')


def get(url: str) -> bytes:
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return r.read()


def cards(url: str):
    page = get(url).decode("utf-8", "replace")
    for mp3, title, meta, dur in CARD.findall(page):
        m, s = dur.split(":")[-2:]
        yield {"url": mp3, "id": re.search(r"/(\d+)/", mp3).group(1), "title": html.unescape(title),
               "tags": [html.unescape(t).strip() for t in TAG.findall(meta)], "len": int(m) * 60 + int(s)}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    # keep what earlier runs fetched (their clips are already rendered); only top categories up
    items = json.loads(META.read_text(encoding="utf-8")) if META.exists() else []
    seen = {i["id"] for i in items}
    have = lambda kind, cat: sum(i["kind"] == kind and i["category"] == cat for i in items)
    for cat, (n, role) in SFX.items():
        got = have("sfx", cat)
        for c in cards(f"https://mixkit.co/free-sound-effects/{cat}/"):
            if got == n or c["id"] in seen or not 0 < c["len"] <= 6:
                continue
            seen.add(c["id"])
            items.append({**c, "kind": "sfx", "category": cat, "category_vi": VI[cat], "role": role})
            got += 1
        time.sleep(0.5)
    pages = [(t, n, f"tag/{t}") for t, n in MUSIC.items()] + [(g, n, g) for g, n in GENRES.items()]
    for tag, n, page in pages:
        got = have("music", tag)
        for c in cards(f"https://mixkit.co/free-stock-music/{page}/"):
            if got == n or c["id"] in seen or c["len"] < 60:
                continue
            seen.add(c["id"])
            items.append({**c, "kind": "music", "category": tag, "category_vi": VI[tag]})
            got += 1
        time.sleep(0.5)
    for it in items:
        f = OUT / f"{it['kind']}_{it['id']}.mp3"
        if not f.exists():
            data = get(it["url"])
            assert data[:3] == b"ID3" or data[:2] in (b"\xff\xfb", b"\xff\xf3", b"\xff\xf2"), f"not an mp3: {it['url']}"
            f.write_bytes(data)
            time.sleep(0.3)
        it["file"] = f.name
    META.write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")
    print(sum(i["kind"] == "sfx" for i in items), "sfx,", sum(i["kind"] == "music" for i in items), "music")


if __name__ == "__main__":
    main()
