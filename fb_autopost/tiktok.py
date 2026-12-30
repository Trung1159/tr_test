"""Bản riêng cho TikTok (29/12, người dùng: video TikTok kiểu sang mịn chưa hiệu quả, chỉ 16-190 lượt xem).

Reels Facebook vẫn là kiểu sang mịn. Mỗi mẫu có thêm 2 thứ lưu vào cùng thư mục ngày đăng trong Drive "Video":
1. Video "nhịp nhanh" 9-12 giây (composition TikTokReel): cắt thẳng mỗi 0,5-1 giây đúng phách nhạc, xen cận chi tiết
   với cảnh toàn, video sáng đúng màu, chữ kiểu chữ gõ trong app TikTok (câu mở đầu nền trắng ngay khung đầu, giá nền
   vàng ở cảnh cuối). File "<ngày> <tên mẫu> - TikTok nhanh.mp4".
2. Bộ ảnh lướt (chế độ đăng ảnh của TikTok) 1080x1920: ảnh 1 câu mở đầu, các ảnh giữa mỗi ảnh 1 ý ngắn, ảnh cuối giá
   và lời mời nhắn tin. File "<ngày> <tên mẫu> - ảnh lướt N.jpg". Lúc đăng người dùng chọn nhạc đang thịnh hành
   trong app (tài khoản doanh nghiệp chỉ có thư viện nhạc thương mại).

Chữ trên video và ảnh qua fact_guard như Reels (không bịa chất liệu, độ bền...). Nhạc tự dựng chỉ dùng Mixkit.
Tool `tiktok`: làm lại cho các mẫu trong tiktok_plan.json (hoặc mẫu có Reels sắp lên gần nhất), lưu bản xem trước
preview-output/tiktok.mp4, tiktok_anh_*.jpg. Lượt làm bài hằng ngày tự làm sau khi hẹn Reels (config "tiktok_fast").
"""
from __future__ import annotations

import io
import json
import re
import shutil
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

HERE = Path(__file__).parent
FONT_DIR = HERE / "reel_remotion" / "public" / "fonts"
PLAN_FILE = HERE / "tiktok_plan.json"
WORK = HERE / "output" / "tiktok"
W, H = 1080, 1920
HOOK_S, CUT_S, PHOTO_S, END_S = 1.6, 0.8, 0.7, 2.2
MAX_MIDDLES = 8
# Cảnh cận từ ảnh (ảnh sản phẩm luôn chụp/ghép ở giữa khung): thân túi, phần trên, phần dưới
CROPS = [{"zoom": 1.55, "x": 0.5, "y": 0.56}, {"zoom": 1.4, "x": 0.5, "y": 0.4}, {"zoom": 1.5, "x": 0.5, "y": 0.68}]
VIDEO_SUFFIX = " - TikTok nhanh.mp4"
SLIDE_SUFFIX = " - ảnh lướt {n}.jpg"
INFO = "Có sẵn · Giao trong ngày TP.HCM"
CONTACT = "Nhắn Zalo 0393682903"
YELLOW, INK = (255, 216, 77), (20, 20, 20)
CARD_RADIUS = 28
MADE = ("ghep-nen_", "nen-tron_")


# ---------------------------------------------------------------- chữ

def texts_for(entry: dict, config: dict, plan: dict | None = None) -> dict:
    """Chữ cho bản TikTok: câu mở đầu, tới 3 ý ngắn, giá, dòng phụ, lời mời; câu bịa (fact_guard) bị bỏ."""
    import clipreel
    import fact_guard
    plan = plan or {}
    name = re.sub(r"\s*\(DONE\)", "", entry.get("name", ""))
    allowed = "\n".join([config.get("shop_info", ""), config.get("custom_order", ""), name,
                         " ".join(" ".join(v) for v in (config.get("shop_facts") or {}).values())])
    base, _, tail = name.rpartition(" - ")
    price = tail.strip().upper() if re.fullmatch(r"\s*\d+\s*[kK]\s*", tail or "") else None
    hook = (plan.get("hook") or entry.get("video_hook") or entry.get("video_headline") or base or name).strip()
    if fact_guard.scan_text(hook, allowed):
        hook = base or name
    beats = [b.strip() for b in (plan.get("beats") or entry.get("video_beats") or []) if b and b.strip()]
    beats = [b for b in beats if not fact_guard.scan_text(b, allowed)][:3]
    captions = {k: v.strip() for k, v in (plan.get("slide_texts") or {}).items()
                if v and v.strip() and not fact_guard.scan_text(v, allowed)}
    return {"hook": clipreel.wrap_hook(hook, width=18), "beats": beats, "price": price, "captions": captions,
            "info": plan.get("info") or config.get("tiktok_info", INFO),
            "contact": plan.get("contact") or config.get("tiktok_contact", CONTACT)}


# ---------------------------------------------------------------- cảnh

def plan_shots(images: list[tuple[str, bytes]], hook_cut=None, cuts: list | None = None,
               captions: dict | None = None, beats: list[str] | None = None) -> list[dict]:
    """Danh sách cảnh, mỗi cảnh có "label" (chữ hiện trên cảnh đó):
    - Mở đầu: ảnh ghép nền (không có thì ảnh đầu) đặt trọn + câu mở đầu: khung đầu là ảnh bìa trên lưới hồ sơ TikTok
      nên phải thấy trọn mẫu (Gemini từng ghi đoạn cận nắp lon là "thấy trọn túi", ảnh bìa ra cận cảnh).
    - Giữa: video cắt nhanh xen 3 ảnh chụp chi tiết (đáy, lòng túi... video có thể không quay tới). Ảnh có chữ riêng
      (captions: {tên ảnh: chữ}) hiện đúng chữ đó, đặt trọn bề ngang để thấy đúng chi tiết; cảnh còn lại hiện 2 ý ngắn
      đầu (ý chung về thân túi), ý sau thường là chi tiết riêng (đáy, quai) dễ rơi vào cảnh không có chi tiết đó.
    - Cuối: ảnh nền trơn trong khung bo góc + giá (sạch, sáng, chữ giá dễ đọc)."""
    captions = {k.lower(): v for k, v in (captions or {}).items()}
    named = [(Path(n).stem, d) for n, d in images]
    scene = next((d for n, d in named if n.startswith("ghep-nen_")), None)
    studio = next((d for n, d in named if n.startswith("nen-tron_")), None)
    photos = [(n, d) for n, d in named if not n.startswith(MADE)]
    first = scene or (photos[0][1] if photos else studio)
    if first is None:
        raise ValueError("không có ảnh để dựng video TikTok")
    detail = photos[1:] or photos

    def crop(i: int, stem: str, data: bytes, again: bool = False) -> dict:
        label = captions.get(stem.lower(), "")
        if label:  # cảnh có chữ riêng: thấy trọn chi tiết được nhắc tới
            spec = {"crop": {"zoom": 1.0, "x": 0.5, "y": 0.5}} if not again else {"fit": "contain"}
        else:
            spec = {"crop": CROPS[(i + again) % len(CROPS)]}
        return {"kind": "photo", "data": data, "duration": PHOTO_S, "label": label, **spec}

    shots = [{"kind": "photo", "data": first, "duration": HOOK_S, "fit": "contain", "label": ""}]
    if hook_cut is not None:
        vids = [{"kind": "video", "cut": c, "duration": CUT_S, "label": ""} for c in [hook_cut] + list(cuts or [])]
        pics = [crop(i, n, d) for i, (n, d) in enumerate(detail[:3])]
        mixed = vids[:2]
        vids = vids[2:]
        while (vids or pics) and len(mixed) < MAX_MIDDLES:  # sau 2 cảnh video: xen kẽ ảnh chi tiết / video
            for pool in (pics, vids):
                if pool and len(mixed) < MAX_MIDDLES:
                    mixed.append(pool.pop(0))
        shots += mixed
    else:
        # Không có video: mỗi ảnh chụp 2 cảnh (cận + đặt trọn / 2 vùng cận khác nhau)
        for i, (n, d) in enumerate(detail[:4]):
            shots += [crop(i, n, d), crop(i, n, d, again=True)]
        shots = shots[:MAX_MIDDLES + 1]
    general = [b for b in (beats or []) if b][:2]
    free = [s for s in shots[1:] if not s["label"]]
    for k, s in enumerate(free):
        s["label"] = general[k * len(general) // len(free)] if general else ""
    shots.append({"kind": "photo", "data": studio or first, "duration": END_S, "fit": "card", "label": ""})
    return shots


# ---------------------------------------------------------------- ảnh lướt

def _font(size: int, weight: str = "ExtraBold") -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(FONT_DIR / f"BeVietnamPro-{weight}.ttf"), size)


def _wrap(draw: ImageDraw.ImageDraw, text: str, font, width: int) -> list[str]:
    lines = []
    for para in text.split("\n"):
        words, cur = para.split(), ""
        for w in words:
            test = f"{cur} {w}".strip()
            if cur and draw.textlength(test, font=font) > width:
                lines.append(cur)
                cur = w
            else:
                cur = test
        if cur:
            lines.append(cur)
    return lines


def _boxed(img: Image.Image, text: str, top: int, size: int, bg=(255, 255, 255), fg=INK, weight="ExtraBold") -> int:
    """Chữ trên nền bo góc ôm từng dòng (như chữ có nền trong app TikTok), canh giữa; trả toạ độ dưới cùng."""
    draw = ImageDraw.Draw(img)
    font = _font(size, weight)
    pad_x, pad_y, gap = int(size * 0.34), int(size * 0.16), int(size * 0.12)
    y = top
    for line in _wrap(draw, text, font, 880):
        l, t, r, b = draw.textbbox((0, 0), line, font=font)
        w, h = r - l, int(size * 1.22)
        x = (W - w) // 2
        draw.rounded_rectangle([x - pad_x, y, x + w + pad_x, y + h + 2 * pad_y], radius=int(size * 0.26), fill=bg)
        draw.text((x - l, y + pad_y + (h - (b - t)) // 2 - t), line, font=font, fill=fg)
        y += h + 2 * pad_y + gap
    return y


def _outlined(img: Image.Image, text: str, top: int, size: int) -> int:
    """Chữ trắng viền đen canh giữa; trả toạ độ dưới cùng."""
    draw = ImageDraw.Draw(img)
    font = _font(size)
    y = top
    for line in _wrap(draw, text, font, 860):
        w = draw.textlength(line, font=font)
        draw.text(((W - w) / 2, y), line, font=font, fill="white", stroke_width=max(3, size // 12), stroke_fill="black")
        y += int(size * 1.25)
    return y


def _canvas(data: bytes, box: tuple[int, int, int, int]) -> Image.Image:
    """Khung 1080x1920: nền là chính ảnh phủ kín làm mờ (giữ sáng), ảnh đặt trọn trong `box`."""
    src = ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert("RGB")
    bg = ImageOps.fit(src, (W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(40))
    bg = Image.eval(bg, lambda v: int(v * 0.94))
    x0, y0, x1, y1 = box
    fg = src.copy()
    fg.thumbnail((x1 - x0, y1 - y0), Image.LANCZOS)
    x, y = x0 + (x1 - x0 - fg.width) // 2, y0 + (y1 - y0 - fg.height) // 2
    # Ảnh như tấm thẻ: bo góc nhẹ + bóng mềm (không đụng điểm ảnh bên trong ảnh)
    mask = Image.new("L", fg.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, fg.width - 1, fg.height - 1], radius=CARD_RADIUS, fill=255)
    shadow = Image.new("L", (W, H), 0)
    shadow.paste(mask, (x, y + 16))
    shadow = shadow.filter(ImageFilter.GaussianBlur(26)).point(lambda v: int(v * 0.35))
    bg = Image.composite(Image.new("RGB", (W, H), (0, 0, 0)), bg, shadow)
    bg.paste(fg, (x, y), mask)
    return bg


def slides(images: list[tuple[str, bytes]], texts: dict, captions: dict | None = None) -> list[bytes]:
    """Bộ ảnh lướt 1080x1920 (JPEG): ảnh ghép nền / ảnh đầu + câu mở đầu, tới 4 ảnh chụp thật, ảnh nền trơn + giá +
    lời mời. captions: {tên ảnh không đuôi: chữ} cho ảnh giữa (chỉ ghi điều thấy trong đúng ảnh đó); không có thì ảnh
    giữa để trống chữ (ý ngắn gán theo thứ tự dễ lệch ảnh, vd chữ "đế" nằm trên ảnh lòng túi).
    Chữ trong vùng an toàn (dưới thanh tab trên cùng, trên chú thích dưới đáy)."""
    captions = {k.lower(): v for k, v in (captions or {}).items()}
    named = [(Path(n).stem, d) for n, d in images]
    scene = next(((n, d) for n, d in named if n.startswith("ghep-nen_")), None)
    studio = next((d for n, d in named if n.startswith("nen-tron_")), None)
    photos = [(n, d) for n, d in named if not n.startswith(MADE)]
    order = ([scene] + photos[:4]) if scene else photos[:5]
    if not order and studio is not None:
        order = [("nen-tron", studio)]
    if not order:
        return []
    out = []
    first = _canvas(order[0][1], (0, 300, W, 1640))
    _boxed(first, texts["hook"], 240, 70)
    out.append(first)
    for stem, data in order[1:]:
        img = _canvas(data, (0, 300, W, 1640))
        if captions.get(stem.lower()):
            _outlined(img, captions[stem.lower()], 250, 68)
        out.append(img)
    last = _canvas(studio or order[0][1], (60, 640, W - 60, 1640))
    y = _boxed(last, texts["price"] or texts["contact"], 240, 120, bg=YELLOW, weight="Black")
    y = _outlined(last, texts["info"], y + 20, 50)
    if texts["price"]:
        _boxed(last, texts["contact"], y + 10, 56)
    out.append(last)
    blobs = []
    for img in out:
        buf = io.BytesIO()
        img.save(buf, "JPEG", quality=90)
        blobs.append(buf.getvalue())
    return blobs


# ---------------------------------------------------------------- dựng

def pick_music(drive, root_id: str | None, state: dict | None = None) -> tuple[bytes | None, float, str | None]:
    import autopost
    import stylelab
    library = autopost.LibraryAudio(drive, root_id)
    for sound_id in autopost.fresh_music_order(stylelab.STYLES["tiktok"]["music"], state):
        got = library.get(sound_id, "music")
        if got:
            return got[0], got[1], sound_id
    return None, 0.0, None


def build(drive, root_id: str | None, name: str, images: list[tuple[str, bytes]], videos: list[dict],
          texts: dict, out_path: Path, known: dict | None = None, state: dict | None = None) -> tuple[Path, str]:
    """Dựng video TikTok nhịp nhanh cho 1 mẫu. videos: file video quay trên Drive (tải tối đa 2); lỗi video thì
    dựng từ ảnh. known: các đoạn Gemini đã chọn cho Reels (không hỏi lại). Trả (video, ghi chú)."""
    import clipreel
    import remotion_reel
    music, start, sound = pick_music(drive, root_id, state)
    hook_cut, cuts, note = None, None, "từ ảnh"
    shutil.rmtree(WORK, ignore_errors=True)
    if videos and drive and clipreel.available():
        try:
            data = [(f["name"], drive.download(f)) for f in videos[:2]]
            sources, _ = clipreel.prepare_sources(data, name, WORK, known)
            hook_cut, cuts = clipreel.plan_fast(sources)
            note = f"từ video {', '.join(n for n, _ in data)} ({1 + len(cuts)} đoạn)"
        except Exception as exc:  # video lỗi: vẫn có bản TikTok dựng từ ảnh
            print(f"Video TikTok: không dùng được video quay ({exc}), dựng từ ảnh.", flush=True)
            hook_cut, cuts = None, None
    shots = plan_shots(images, hook_cut, cuts, texts.get("captions"), texts.get("beats"))
    try:
        path, plan = remotion_reel.render_tiktok(shots, texts["hook"], texts["beats"], texts["price"], texts["info"],
                                                 texts["contact"], out_path, music=music, music_start=start)
    finally:
        shutil.rmtree(WORK, ignore_errors=True)
    return path, f"{note}, nhạc {sound or 'không có'}; {plan}"


def save(entry: dict, video: Path | None, slide_blobs: list[bytes]) -> list[str]:
    """Lưu video + bộ ảnh lướt vào thư mục ngày đăng TikTok của mẫu trên Drive (ghi đè bản cũ cùng tên)."""
    import autopost
    base, folder = autopost.tiktok_base_name(entry), autopost.entry_tiktok_folder(entry)
    links = []
    if video:
        link = autopost.save_to_video_folder(base + VIDEO_SUFFIX, video.read_bytes(), "video/mp4", folder=folder,
                                             replace=True)
        if link:
            entry["tiktok_fast"] = link
            links.append(link)
    for n, blob in enumerate(slide_blobs, 1):
        link = autopost.save_to_video_folder(base + SLIDE_SUFFIX.format(n=n), blob, "image/jpeg", folder=folder,
                                             replace=True)
        if link:
            links.append(link)
    if slide_blobs:
        entry["tiktok_slides"] = len(slide_blobs)
    return links


def preview(video: Path | None, slide_blobs: list[bytes]) -> None:
    """Bản xem trước ở nhánh preview-output: tiktok.mp4, tiktok_anh_NN.jpg."""
    import autopost
    out = autopost.OUTPUT_DIR / "preview"
    out.mkdir(parents=True, exist_ok=True)
    if video:
        shutil.copyfile(video, out / "tiktok.mp4")
    for n, blob in enumerate(slide_blobs, 1):
        (out / f"tiktok_anh_{n:02d}.jpg").write_bytes(blob)


def make_for_post(drive, root_id: str | None, entry: dict, images: list[tuple[str, bytes]], videos: list[dict],
                  config: dict, known: dict | None = None, state: dict | None = None) -> None:
    """Lượt làm bài hằng ngày: sau khi hẹn Reels, làm bản TikTok của mẫu (lỗi chỉ in ra, không ảnh hưởng bài đăng)."""
    import autopost
    texts = texts_for(entry, config)
    blobs = slides(images, texts, texts.get("captions"))
    video = None
    try:
        video, note = build(drive, root_id, entry.get("name", ""), images, videos, texts,
                            autopost.OUTPUT_DIR / "tiktok_nhanh.mp4", known, state)
        print(f"Video TikTok nhịp nhanh: {note}", flush=True)
    except Exception as exc:
        print(f"Không dựng được video TikTok nhịp nhanh: {exc}", flush=True)
    preview(video, blobs)
    links = save(entry, video, blobs)
    print(f"Bản TikTok (video nhịp nhanh + {len(blobs)} ảnh lướt): đã lưu {len(links)} file vào Drive.", flush=True)


def _scene_key(name: str) -> str | None:
    """Nền kho đã dùng cho ảnh ghép của mẫu (dựng lại đúng ảnh ghép đã đăng, không hỏi AI)."""
    import kho_nen
    clean = re.sub(r"\s*\(DONE\)", "", name)
    for e in kho_nen.load()["items"]:
        if any(u.get("product") == clean for u in e.get("used", [])):
            return f"ai:{e['file']}"
    return None


def target_ids(state: dict) -> list[str]:
    """Mẫu có Reels sắp lên gần nhất (chưa tới giờ), không có thì mẫu đăng gần nhất."""
    from datetime import datetime

    import autopost
    now = datetime.now(autopost.VN_TZ)
    items = [(e.get("reel_publish_at") or e.get("publish_at") or "", fid) for fid, e in state["posted"].items()
             if e.get("reel_publish_at") or e.get("publish_at")]
    future = sorted((t, f) for t, f in items if t and datetime.fromisoformat(t) > now)
    return [future[0][1]] if future else [max(items)[1]] if items else []


def run_tool(config: dict) -> int:
    """Tool `tiktok`: làm bản TikTok cho các mẫu trong tiktok_plan.json ({id thư mục: {hook, beats, slide_texts,
    moments, images}}), file trống thì cho mẫu có Reels sắp lên gần nhất; lưu Drive + bản xem trước."""
    from datetime import datetime

    import autopost
    plan = json.loads(PLAN_FILE.read_text(encoding="utf-8")) if PLAN_FILE.exists() else {}
    state = autopost.load_state()
    ids = list(plan) or target_ids(state)
    drive = autopost.make_drive()
    root = autopost.folder_id_from(config["drive_folder"])
    failed = 0
    for fid in ids:
        entry = state["posted"].get(fid)
        if not entry:
            print(f"[LỖI] {fid}: không có trong posted.json")
            failed += 1
            continue
        name = re.sub(r"\s*\(DONE\)", "", entry.get("name", fid))
        try:
            item = plan.get(fid) or {}
            texts = texts_for(entry, config, item)
            when = datetime.fromisoformat(entry.get("publish_at") or entry.get("reel_publish_at"))
            # "images" trong tiktok_plan.json: chọn ảnh riêng cho bản TikTok (bỏ ảnh còn sót nền khăn...)
            names = item.get("images") or entry.get("images") or []
            imgs = autopost.rebuild_post_images(drive, fid, entry, names, when, config,
                                                _scene_key(entry.get("name", "")))
            images = [(n, d) for n, d, _m in imgs]
            product = autopost.product_from_folder(drive, {"folder": fid, "name": name,
                                                           "category": entry.get("category", "")})
            known = item.get("moments") or entry.get("clip_moments")
            blobs = slides(images, texts, texts.get("captions"))
            video, note = build(drive, root, name, images, product["videos"], texts,
                                autopost.OUTPUT_DIR / "tiktok_nhanh.mp4", known, state)
            print(f"Video TikTok nhịp nhanh ({name}): {note}", flush=True)
            preview(video, blobs)
            links = save(entry, video, blobs)
            print(f"[OK]  {name}: video TikTok nhịp nhanh + {len(blobs)} ảnh lướt, đã lưu {len(links)} file vào Drive"
                  f" (thư mục Video/{autopost.entry_tiktok_folder(entry)})")
        except Exception as exc:
            failed += 1
            print(f"[LỖI] {name}: {exc}")
    autopost.save_state(state)
    return 1 if failed else 0
