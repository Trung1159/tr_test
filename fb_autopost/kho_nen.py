"""Kho nền cho ảnh ghép sản phẩm.

Thay vì mỗi bài lại nhờ AI vẽ nền mới (dễ hết hạn mức Cloudflare đúng lúc cần), nền được chuẩn bị sẵn:
- Nền chụp thật: ảnh đặt trong thư mục "Kho nền" trên Drive (thư mục gốc sản phẩm). Được dùng trước.
  Tên file có "noel"/"giáng sinh" thì chỉ dùng dịp Noel, có "tết" thì chỉ dùng dịp Tết, còn lại dùng mọi dịp.
- Nền AI: mỗi lượt chạy vẽ thêm vài nền (đã qua kiểm tra: giữa trống, không có sản phẩm/chữ), lưu ở
  fb_autopost/kho_nen/<sản phẩm>/<dịp>/*.jpg và kho_nen/index.json. Nền xấu: xoá file là xong.
Khi đăng, chọn nền ít dùng nhất, không trùng các bài gần đây; nền vẽ mới lúc đăng cũng được cất vào kho.
"""
from __future__ import annotations

import io
import json
import random
import re
import time
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

from PIL import Image, ImageOps

import scene

DIR = Path(__file__).parent / "kho_nen"
INDEX = DIR / "index.json"
VN_TZ = timezone(timedelta(hours=7))
DRIVE_FOLDER_NAMES = {"kho nền", "kho nen"}
TARGET = 8          # số nền AI muốn có sẵn cho mỗi cặp (sản phẩm, dịp)
FILL_PER_RUN = 3    # mỗi lượt đăng thường vẽ thêm tối đa 3 nền (mỗi nền FLUX 4 bước ≈ 58 neurons/lần vẽ)
RECENT = 6          # không dùng lại nền của 6 bài gần nhất (nếu còn nền khác)
MAX_TRY = 3         # số nền thử ghép tối đa cho 1 bài
THEMES = ("noel", "tet", "everyday")
THEME_HINTS = {"noel": ("noel", "giáng sinh", "giang sinh", "christmas", "xmas"), "tet": ("tết", "tet")}


def load() -> dict:
    idx = json.loads(INDEX.read_text(encoding="utf-8")) if INDEX.exists() else {}
    idx.setdefault("items", [])
    idx.setdefault("recent", [])
    idx.setdefault("drive_used", {})
    # Nền đã bị xoá file (người dùng bỏ nền xấu) thì bỏ khỏi danh sách
    idx["items"] = [e for e in idx["items"] if (DIR / e["file"]).exists()]
    return idx


def save(idx: dict) -> None:
    DIR.mkdir(parents=True, exist_ok=True)
    INDEX.write_text(json.dumps(idx, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def count(subject: str, theme: str, idx: dict | None = None) -> int:
    idx = idx or load()
    return sum(1 for e in idx["items"] if e["subject"] == subject and e["theme"] == theme)


def add(data: bytes, subject: str, theme: str, label: str) -> str:
    """Cất 1 nền AI vào kho; trả về khoá của nền."""
    idx = load()
    stamp = datetime.now(VN_TZ).strftime("%Y%m%d-%H%M%S")
    rel = f"{subject}/{theme}/{stamp}-{random.randint(100, 999)}.jpg"
    path = DIR / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    Image.open(io.BytesIO(data)).convert("RGB").save(path, "JPEG", quality=90)
    idx["items"].append({"file": rel, "subject": subject, "theme": theme, "label": label,
                         "created": datetime.now(VN_TZ).isoformat(timespec="seconds"), "used": []})
    save(idx)
    print(f"Đã cất nền vào kho: {rel} ({label})", flush=True)
    return f"ai:{rel}"


def mark_used(key: str | None, product: str) -> None:
    if not key:
        return
    idx = load()
    today = datetime.now(VN_TZ).date().isoformat()
    if key.startswith("ai:"):
        for e in idx["items"]:
            if e["file"] == key[3:]:
                e["used"].append({"day": today, "product": product})
    else:
        idx["drive_used"].setdefault(key, []).append({"day": today, "product": product})
    idx["recent"] = (idx["recent"] + [key])[-20:]
    save(idx)


def _theme_ok(name: str, theme: str) -> bool:
    n = name.lower()
    tagged = [t for t, words in THEME_HINTS.items() if any(w in n for w in words)]
    return not tagged or theme in tagged


def drive_candidates(drive, root_id: str, theme: str, idx: dict) -> list[tuple[bytes, str, str]]:
    """Ảnh nền chụp thật trong thư mục "Kho nền" trên Drive, ít dùng nhất trước."""
    try:
        folders = [f for f in drive.list_children(root_id)
                   if f["mimeType"].endswith(".folder") and f["name"].strip().lower() in DRIVE_FOLDER_NAMES]
        if not folders:
            return []
        files = [f for f in drive.list_children(folders[0]["id"])
                 if (f["mimeType"].startswith("image/") or f["name"].lower().endswith((".heic", ".heif")))
                 and _theme_ok(f["name"], theme)]
    except Exception as exc:  # Drive lỗi thì dùng nền AI
        print(f"Không đọc được thư mục Kho nền trên Drive: {exc}", flush=True)
        return []
    recent = set(idx["recent"][-RECENT:])
    files.sort(key=lambda f: (f"drive:{f['id']}" in recent, len(idx["drive_used"].get(f"drive:{f['id']}", [])),
                              random.random()))
    out = []
    for f in files[:MAX_TRY]:
        try:
            data = drive.download(f)
            img = ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert("RGB")
            img.thumbnail((1600, 1600))
            buf = io.BytesIO()
            img.save(buf, "JPEG", quality=92)
            out.append((buf.getvalue(), f"ảnh chụp thật {f['name']}", f"drive:{f['id']}"))
        except Exception as exc:
            print(f"Bỏ qua nền {f['name']}: {exc}", flush=True)
    return out


def library_candidates(subject: str, theme: str, idx: dict) -> list[tuple[bytes, str, str]]:
    """Nền AI trong kho cho đúng loại sản phẩm và dịp, ít dùng nhất và không trùng bài gần đây trước."""
    recent = set(idx["recent"][-RECENT:])
    items = [e for e in idx["items"] if e["subject"] == subject and e["theme"] == theme]
    items.sort(key=lambda e: (f"ai:{e['file']}" in recent, len(e["used"]), random.random()))
    return [((DIR / e["file"]).read_bytes(), f"kho nền: {e['label']}", f"ai:{e['file']}") for e in items[:MAX_TRY]]


def get(key: str) -> tuple[bytes, str, str]:
    """1 nền AI theo khoá "ai:<file>" (dùng lại đúng nền đã duyệt khi làm lại bài)."""
    rel = key.removeprefix("ai:")
    item = next((e for e in load()["items"] if e["file"] == rel), None)
    if not key.startswith("ai:") or item is None:
        raise ValueError(f"không có nền {key} trong kho")
    return (DIR / rel).read_bytes(), f"kho nền: {item['label']}", key


def candidates(drive, root_id: str | None, subject: str, theme: str) -> list[tuple[bytes, str, str]]:
    idx = load()
    real = drive_candidates(drive, root_id, theme, idx) if drive and root_id else []
    found = (real + library_candidates(subject, theme, idx))[:MAX_TRY]
    print(f"Kho nền ({subject}, {theme}): {len(real)} ảnh chụp thật, {count(subject, theme, idx)} nền AI; "
          f"thử {len(found)} nền", flush=True)
    return found


def wanted(plan_items: list[dict], today: date, days: int = 10) -> list[tuple[str, str]]:
    """Các cặp (sản phẩm, dịp) cần có nền trong `days` ngày tới, cặp cần sớm nhất trước."""
    pairs: list[tuple[str, str]] = []
    for item in sorted(plan_items, key=lambda d: d["date"]):
        day = date.fromisoformat(item["date"])
        if today <= day <= today + timedelta(days=days):
            pair = (scene.subject_for(item.get("category", "")), scene.theme_for(day))
            if pair not in pairs:
                pairs.append(pair)
    for k in range(days + 1):  # túi (hàng đợi thường) cho các dịp sắp tới
        pair = ("bag", scene.theme_for(today + timedelta(days=k)))
        if pair not in pairs:
            pairs.append(pair)
    return pairs


def fill(pairs: list[tuple[str, str]], budget: int = FILL_PER_RUN, target: int = TARGET) -> int:
    """Vẽ thêm nền cho các cặp còn thiếu (tối đa `budget` nền). Hết hạn mức thì dừng, lần sau làm tiếp."""
    made = 0
    for subject, theme in pairs:
        while made < budget and count(subject, theme) < target:
            try:
                data, label = scene.make_background(theme, random.Random(time.time_ns()), subject=subject,
                                                    strict=True)
            except scene.QuotaError as exc:
                print(f"Kho nền: hết hạn mức vẽ nền hôm nay, lần sau vẽ tiếp ({str(exc)[:120]})", flush=True)
                return made
            except Exception as exc:  # nền chưa đạt sau vài lần vẽ: sang cặp khác, lần sau thử lại
                print(f"Kho nền: chưa vẽ được nền {subject}/{theme}: {str(exc)[:200]}", flush=True)
                break
            add(data, subject, theme, label)
            made += 1
        if made >= budget:
            break
    idx = load()
    summary = ", ".join(f"{s}/{t}: {count(s, t, idx)}" for s, t in pairs)
    print(f"Kho nền: vẽ thêm {made} nền. Hiện có {summary} (mục tiêu {target}/loại).", flush=True)
    return made


def contact_sheet(path: Path, thumb: int = 270) -> None:
    """Ảnh tổng hợp các nền AI trong kho để duyệt."""
    idx = load()
    if not idx["items"]:
        return
    from PIL import ImageDraw
    cols = 6
    h = thumb * 5 // 4
    rows = (len(idx["items"]) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * (thumb + 8), rows * (h + 28)), "white")
    draw = ImageDraw.Draw(sheet)
    for i, e in enumerate(idx["items"]):
        img = Image.open(DIR / e["file"]).convert("RGB")
        img.thumbnail((thumb, h))
        x, y = (i % cols) * (thumb + 8), (i // cols) * (h + 28)
        sheet.paste(img, (x, y))
        draw.text((x + 4, y + h + 4), re.sub(r"^.*/", "", e["file"])[:34] + f" ({e['subject']}/{e['theme']})",
                  fill="black")
    sheet.save(path, "JPEG", quality=85)
