"""Dựng Reels bằng Remotion (thư mục reel_remotion/, React). Dùng cho kiểu "kinetic".

Python chuẩn bị ảnh, nhạc và props JSON, rồi gọi `npx remotion render`. Cần Node.js và
`npm ci` trong reel_remotion/ (workflow GitHub Actions đã cài sẵn).
"""
from __future__ import annotations

import io
import json
import os
import shutil
import subprocess
from pathlib import Path

from PIL import Image, ImageOps

PROJECT = Path(__file__).parent / "reel_remotion"
JOB = PROJECT / "public" / "job"
RENDER_TIMEOUT = 900

# Kiểu "sang mịn" bản 15-20 giây (khớp luxe/types.ts: XF = 9 khung hoà tan, LOOP_F = 18 khung nối về đầu)
LUXE_FPS = 30
LUXE_XF = 9 / LUXE_FPS
LUXE_LOOP = 18 / LUXE_FPS
LUXE_MIN, LUXE_MAX = 15.0, 20.0
LUXE_PRICE_S, LUXE_END_S = 2.2, 2.6
# Cảnh cận từ ảnh: phóng vào giữa thân sản phẩm (ảnh sản phẩm luôn chụp/ghép ở giữa khung)
LUXE_CROPS = [{"zoom": 1.7, "x": 0.5, "y": 0.55}, {"zoom": 1.6, "x": 0.5, "y": 0.42},
              {"zoom": 1.55, "x": 0.46, "y": 0.62}]


POP_MIN_AREA, POP_MAX_AREA = 0.12, 0.92  # sản phẩm tách nền chiếm quá ít / gần hết ảnh: tách nền không đáng tin


def pop_cutout(data: bytes, out: Path) -> str | None:
    """Tách nền ảnh sản phẩm thành PNG trong suốt cho cảnh mở đầu "nổi lên" (LuxeReel PopShot).

    Dùng vùng sản phẩm của smooth.product_mask (hợp 2 model isnet + BiRefNet, kiểm bằng ảnh lật ngang): 1 model
    isnet hay xoá nhầm len trắng/kem trên nền sáng (Reels túi đỏ sọc kem 25/12 bị mất cả sọc kem, túi như tách đôi).
    Trả đường dẫn trong public/ hoặc None khi tách không đáng tin (dính mép ảnh, vật quá nhỏ/quá to, model lệch)."""
    try:
        import numpy as np
        from PIL import ImageFilter
        import smooth
        import studio
        img = ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert("RGB")
        info: dict = {}
        region = smooth.product_mask(img, info)
        if region is None:
            print(f"Bỏ cảnh nổi lên: {info.get('skip', 'tách nền không chắc')}", flush=True)
            return None
        small = img.copy()
        small.thumbnail((1600, 1600), Image.LANCZOS)
        mask = Image.fromarray(region.astype(np.uint8) * 255)
        if mask.size != small.size:
            mask = mask.resize(small.size, Image.BILINEAR)
        hard = np.asarray(mask) > 127
        area = float(hard.mean())
        touches = [k for k, c in studio.edge_contact(hard).items() if c > studio.TOUCH_EDGE]
        if touches:
            print(f"Bỏ cảnh nổi lên: sản phẩm dính mép ảnh ({', '.join(touches)})", flush=True)
            return None
        if not POP_MIN_AREA <= area <= POP_MAX_AREA:
            print(f"Bỏ cảnh nổi lên: sản phẩm chiếm {area:.0%} ảnh", flush=True)
            return None
        cut = small.convert("RGBA")
        cut.putalpha(mask.filter(ImageFilter.GaussianBlur(1)))  # viền mềm 1px, trong thân sản phẩm giữ nguyên
        cut = cut.crop(mask.point(lambda a: 255 if a > 24 else 0).getbbox())
        cut.thumbnail((1100, 1100), Image.LANCZOS)
        cut.save(out, "PNG", optimize=True)
        print(f"Cảnh mở đầu nổi lên: đã tách nền ({cut.width}x{cut.height})", flush=True)
        return str(out.relative_to(PROJECT / "public"))
    except Exception as exc:  # không có rembg / lỗi: dùng cảnh mở đầu thường
        print(f"Bỏ cảnh nổi lên: {exc}", flush=True)
        return None


SWAP_MAX = 8  # số mẫu đổi nhau tối đa trong cảnh mở đầu Reels bộ sưu tập


def swap_interval(music: bytes | None, music_start: float) -> int:
    """Số khung giữa 2 lần đổi mẫu: đúng 1 phách nhạc (nhanh quá thì 2 phách), trong khoảng 6-15 khung."""
    try:
        import beats as beat_mod
        info = beat_mod.analyse(music, music_start, 30.0) if music else None
    except Exception:
        info = None
    if not info or info.get("clarity", 0) < 1.5:
        return 9
    frames = info["period"] * LUXE_FPS
    while frames < 6:
        frames *= 2
    return int(min(15, round(frames)))


def luxe_length(durations: list[float], price_sec: float, end_sec: float, loop: bool = True) -> float:
    """Độ dài video (giây): tổng các đoạn trừ phần chồng nhau khi hoà tan. price_sec = 0: không có cảnh giá."""
    segs = list(durations) + ([price_sec] if price_sec > 0 else []) + [end_sec] + ([LUXE_LOOP] if loop else [])
    return sum(segs) - LUXE_XF * (len(segs) - 1)


def _video_room(shot: dict) -> float | None:
    """Số giây còn lại trong file video từ điểm bắt đầu của cảnh (để không kéo cảnh dài quá cuối file)."""
    if shot.get("kind") != "video" or not shot.get("_path"):
        return None
    try:
        out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                              str(shot["_path"])], capture_output=True, text=True, timeout=60).stdout
        return max(0.9, float(out.strip()) - shot["start"] - 0.05)
    except (ValueError, OSError, subprocess.SubprocessError):
        return shot["duration"]


def fit_luxe(shots: list[dict], extras: list[dict], music: bytes | None, music_start: float,
             price_sec: float = LUXE_PRICE_S, end_sec: float = LUXE_END_S) -> tuple[list[dict], float, float, str]:
    """Đưa Reels về 15-20 giây và đặt điểm chuyển cảnh đúng phách nhạc.

    - Ngắn quá: chèn cảnh cận từ ảnh (extras) xen giữa cảnh toàn, rồi kéo dài nhẹ các cảnh ảnh.
    - Dài quá: rút ngắn các cảnh sau cảnh mở đầu (không dưới 1,3 giây).
    - Nhạc có nhịp rõ (beats.CLEAR): dời mỗi điểm chuyển cảnh về phách gần nhất (beats.snap_segments).
    price_sec = 0: Reels không có cảnh giá (Reels bộ sưu tập).
    Trả (các cảnh, giây cảnh giá, giây cảnh kết, ghi chú để in log)."""
    import beats as beat_mod

    shots = [dict(s) for s in shots]
    extras = list(extras)
    durs = lambda: [s["duration"] for s in shots]
    pos = 1
    while luxe_length(durs(), price_sec, end_sec) < LUXE_MIN + 0.4 and extras:
        shots.insert(min(pos, len(shots)), dict(extras.pop(0)))
        pos = pos + 3 if pos + 3 <= len(shots) else 2
    for _ in range(20):
        if luxe_length(durs(), price_sec, end_sec) >= LUXE_MIN + 0.2:
            break
        grew = False
        for s in shots:
            if s["kind"] == "photo" and s["duration"] < 2.6:
                s["duration"] = round(s["duration"] + 0.1, 2)
                grew = True
        if not grew:
            break
    while luxe_length(durs(), price_sec, end_sec) > LUXE_MAX - 0.4:
        cand = [s for s in shots[1:] if s["duration"] > 1.3]
        if not cand:
            break
        for s in cand:
            s["duration"] = round(max(1.3, s["duration"] - 0.1), 2)
    note = ""
    info = beat_mod.analyse(music, music_start, 30.0) if music else None
    if info and info["clarity"] >= beat_mod.CLEAR:
        tail = ([price_sec] if price_sec > 0 else []) + [end_sec]
        caps = [_video_room(s) for s in shots] + [None] * (len(tail) + 1)
        snapped = beat_mod.snap_segments(durs() + tail + [LUXE_LOOP], info["beats"], overlap=LUXE_XF,
                                         min_len=0.9, caps=caps)
        for s, d in zip(shots, snapped):
            s["duration"] = d
        if price_sec > 0:
            price_sec = snapped[len(shots)]
        end_sec = snapped[len(shots) + len(tail) - 1]
        note = f"nhịp nhạc {info['bpm']:.0f}/phút (độ rõ {info['clarity']}), chuyển cảnh đúng phách"
    elif info:
        note = f"nhạc êm, nhịp không rõ (độ rõ {info['clarity']}): giữ độ dài cảnh như dự kiến"
    # Làm tròn theo khung hình mà không cộng dồn sai số (điểm chuyển cảnh vẫn trúng phách)
    raw = durs() + ([price_sec] if price_sec > 0 else []) + [end_sec]
    out, acc, prev = [], 0.0, 0
    for d in raw:
        acc += d
        f = round(acc * LUXE_FPS)
        out.append((f - prev) / LUXE_FPS)
        prev = f
    for s, d in zip(shots, out):
        s["duration"] = round(d, 4)
        s.pop("_path", None)
    if price_sec > 0:
        price_sec = round(out[len(shots)], 4)
    end_sec = round(out[-1], 4)
    total = luxe_length([s["duration"] for s in shots], price_sec, end_sec)
    return shots, price_sec, end_sec, (note + "; " if note else "") + f"Reels dài {total:.1f} giây, {len(shots)} cảnh"


# Video TikTok "nhịp nhanh" (khớp tiktok/types.ts): cắt thẳng, cảnh 0,45-1 giây đúng phách, tổng 9-12 giây
FAST_FPS = 30
FAST_MIN_CUT, FAST_MAX_LEN = 0.45, 12.0


def fit_fast(shots: list[dict], music: bytes | None, music_start: float) -> tuple[list[dict], str]:
    """Video TikTok nhịp nhanh: bỏ bớt cảnh giữa cho tổng không quá 12 giây, rồi dời mỗi điểm cắt cảnh về phách nhạc
    gần nhất (nhạc có nhịp rõ). Cảnh đầu (câu mở đầu) và cảnh cuối (giá) giữ nguyên vị trí. Trả (các cảnh, ghi chú)."""
    import beats as beat_mod

    shots = [dict(s) for s in shots]
    while len(shots) > 4 and sum(s["duration"] for s in shots) > FAST_MAX_LEN:
        shots.pop(len(shots) - 2)
    note = ""
    info = beat_mod.analyse(music, music_start, 30.0) if music else None
    if info and info["clarity"] >= beat_mod.CLEAR:
        caps = [_video_room(s) for s in shots]
        snapped = beat_mod.snap_segments([s["duration"] for s in shots], info["beats"], overlap=0.0,
                                         min_len=FAST_MIN_CUT, max_shift=0.3, caps=caps)
        for s, d in zip(shots, snapped):
            s["duration"] = d
        note = f"nhịp nhạc {info['bpm']:.0f}/phút, cắt cảnh đúng phách; "
    elif info:
        note = "nhạc nhịp không rõ, giữ độ dài cảnh; "
    out, acc, prev = [], 0.0, 0
    for s in shots:  # làm tròn theo khung hình không cộng dồn sai số
        acc += s["duration"]
        f = round(acc * FAST_FPS)
        s["duration"] = round((f - prev) / FAST_FPS, 4)
        prev = f
        s.pop("_path", None)
        out.append(s)
    return out, note + f"video TikTok dài {acc:.1f} giây, {len(out)} cảnh"


def render_tiktok(shots: list[dict], hook: str, beats: list[str], price: str | None, info: str, contact: str,
                  out_path: Path, music: bytes | None = None, music_start: float = 0.0) -> tuple[Path, str]:
    """Video TikTok nhịp nhanh (composition TikTokReel). shots: {"kind": "video", "cut": clipreel.Cut, "duration"}
    hoặc {"kind": "photo", "data": bytes, "duration", "crop"?, "fit"?}, kèm "label" (chữ trên cảnh, tiktok.plan_shots);
    cảnh đầu kèm câu mở đầu, cảnh cuối kèm giá.
    Trả (đường dẫn video, ghi chú để in log)."""
    if not available():
        raise RuntimeError("Chưa cài Remotion (chạy npm ci trong fb_autopost/reel_remotion)")
    shutil.rmtree(JOB, ignore_errors=True)
    JOB.mkdir(parents=True)
    copied: dict[str, str] = {}
    photos: dict[int, str] = {}
    plan = []
    for s in shots:
        if s["kind"] == "video":
            cut = s["cut"]
            key = str(cut.src)
            if key not in copied:
                copied[key] = f"job/v{len(copied)}.mp4"
                shutil.copyfile(cut.src, PROJECT / "public" / copied[key])
            plan.append({"kind": "video", "src": copied[key], "start": round(cut.start, 2),
                         "duration": float(s["duration"]), "_path": str(cut.src), "label": s.get("label", "")})
            continue
        if id(s["data"]) not in photos:
            photos[id(s["data"])] = f"job/p{len(photos)}.jpg"
            _save_jpeg(s["data"], PROJECT / "public" / photos[id(s["data"])], max_side=1920)
        shot = {"kind": "photo", "src": photos[id(s["data"])], "duration": float(s["duration"]),
                "label": s.get("label", "")}
        for k in ("crop", "fit"):
            if s.get(k):
                shot[k] = s[k]
        plan.append(shot)
    plan, note = fit_fast(plan, music, music_start)
    props = {"shots": plan, "hook": hook, "beats": [b for b in beats if b][:4], "price": price, "info": info,
             "contact": contact, "music": None, "musicStart": float(music_start)}
    if music:
        (JOB / "music.mp3").write_bytes(music)
        props["music"] = "job/music.mp3"
    # Video ngắn (~10 giây): dựng chừng 2-4 phút; giới hạn thấp hơn Reels để lượt làm bài không chạy quá giờ
    return _remotion("render", "TikTokReel", props, out_path, JOB, timeout=480), note


def _remotion(kind: str, composition: str, props: dict, out_path: Path, job: Path, timeout: int = RENDER_TIMEOUT,
              jpeg_quality: int | None = None, tries: int = 2) -> Path:
    """Chạy `npx remotion render|still` cho 1 composition với props (ghi vào job/props.json); thử lại 1 lần khi lỗi
    (trình duyệt dựng hay sập thoáng qua trên máy GitHub) rồi mới báo lỗi; xong thì xoá thư mục job."""
    props_file = job / "props.json"
    props_file.write_text(json.dumps(props, ensure_ascii=False), encoding="utf-8")
    cmd = ["npx", "remotion", kind, "src/index.ts", composition, str(Path(out_path).resolve()),
           f"--props={props_file}", "--log=error"]
    if jpeg_quality:
        cmd[-1:-1] = ["--image-format=jpeg", f"--jpeg-quality={jpeg_quality}"]
    if os.environ.get("REMOTION_BROWSER_EXECUTABLE"):
        cmd.append(f"--browser-executable={os.environ['REMOTION_BROWSER_EXECUTABLE']}")
    err = ""
    for attempt in range(1, tries + 1):
        try:
            res = subprocess.run(cmd, cwd=PROJECT, capture_output=True, text=True, timeout=timeout)
            if res.returncode == 0 and Path(out_path).exists():
                shutil.rmtree(job, ignore_errors=True)
                return Path(out_path)
            err = (res.stderr or res.stdout)[-800:]
        except subprocess.TimeoutExpired:
            err = f"quá {timeout} giây"
        if attempt < tries:
            print(f"Remotion {kind} {composition} lỗi, thử lại lần {attempt + 1}: {err[-200:]}", flush=True)
    raise RuntimeError(f"Remotion {kind} lỗi: {err}")


def available() -> bool:
    return (PROJECT / "node_modules" / "remotion").exists() and shutil.which("npx") is not None


def _save_jpeg(data: bytes, path: Path, max_side: int = 1600) -> Image.Image:
    img = ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert("RGB")
    img.thumbnail((max_side, max_side))
    img.save(path, "JPEG", quality=90)
    return img


def render(images: list[bytes], headline: str, cta: str, price: str | None, brand: str, subline: str,
           out_path: Path, accent: tuple[int, int, int] | None = None, music: bytes | None = None,
           music_start: float = 0.0, price_sfx: bytes | None = None) -> Path:
    if not available():
        raise RuntimeError("Chưa cài Remotion (chạy npm ci trong fb_autopost/reel_remotion)")
    shutil.rmtree(JOB, ignore_errors=True)
    JOB.mkdir(parents=True)
    names, first = [], None
    for i, data in enumerate(images[:8], 1):
        img = _save_jpeg(data, JOB / f"{i}.jpg")
        first = first or img
        names.append(f"job/{i}.jpg")
    if accent is None and first is not None:
        import stylelab
        accent = stylelab.accent_from(first)
    props = {
        "images": names, "headline": headline, "cta": cta, "price": price, "brand": brand,
        "subline": subline, "accent": "#%02x%02x%02x" % (accent or (176, 112, 74)),
        "music": None, "musicStart": float(music_start), "priceSfx": None,
    }
    if music:
        (JOB / "music.mp3").write_bytes(music)
        props["music"] = "job/music.mp3"
    if price_sfx:
        (JOB / "price.mp3").write_bytes(price_sfx)
        props["priceSfx"] = "job/price.mp3"
    return _remotion("render", "ProductReel", props, out_path, JOB, timeout=RENDER_TIMEOUT)


def render_card(background: bytes, tag: str, title: str, lines: list[str], accent: str, brand: str,
                out_path: Path) -> Path:
    """Ảnh thẻ 1080x1350 (mẹo, bình chọn...) với ảnh sản phẩm thật làm nền: `npx remotion still`."""
    if not available():
        raise RuntimeError("Chưa cài Remotion (chạy npm ci trong fb_autopost/reel_remotion)")
    job = PROJECT / "public" / "job"
    shutil.rmtree(job, ignore_errors=True)
    job.mkdir(parents=True)
    _save_jpeg(background, job / "bg.jpg", max_side=1800)
    props = {"image": "job/bg.jpg", "tag": tag, "title": title, "lines": lines, "accent": accent, "brand": brand}
    return _remotion("still", "TipCard", props, out_path, job, timeout=300, jpeg_quality=92)


def render_collection(images: list[bytes], labels: list[str], swatches: list[str], tag: str, title: str,
                      footer: str, accent: str, brand: str, out_path: Path) -> Path:
    """Ảnh bộ sưu tập 1080x1350: lưới 2x2 ảnh sản phẩm thật có đánh số (`npx remotion still`)."""
    if not available():
        raise RuntimeError("Chưa cài Remotion (chạy npm ci trong fb_autopost/reel_remotion)")
    job = PROJECT / "public" / "job"
    shutil.rmtree(job, ignore_errors=True)
    job.mkdir(parents=True)
    items = []
    for i, (data, label, swatch) in enumerate(zip(images, labels, swatches), 1):
        _save_jpeg(data, job / f"c{i}.jpg", max_side=1200)
        items.append({"image": f"job/c{i}.jpg", "label": label, "swatch": swatch})
    props = {"items": items, "tag": tag, "title": title, "footer": footer, "accent": accent, "brand": brand}
    return _remotion("still", "CollectionCard", props, out_path, job, timeout=300, jpeg_quality=92)


def _edge_color(img: Image.Image) -> tuple[int, int, int]:
    """Màu nền ở mép trên và dưới ảnh (trung vị), để lấp phần trống khi đặt trọn ảnh ngang vào ô dọc."""
    small = img.convert("RGB").resize((64, 64))
    px = [small.getpixel((x, y)) for y in (0, 1, 62, 63) for x in range(64)]
    return tuple(sorted(c[k] for c in px)[len(px) // 2] for k in range(3))


def _still(composition: str, props: dict, out_path: Path) -> Path:
    return _remotion("still", composition, props, out_path, JOB, timeout=300, jpeg_quality=93)


def short_label(name: str, limit: int = 26) -> str:
    """Tên ngắn cho ô lookbook / Reels: "Túi len xanh navy phối viền trắng - 550K" → "Xanh navy viền trắng"."""
    import re
    text = re.sub(r"\s*\(DONE\)|\s+-\s+[\d.,]+\s*[kK]\b.*$", "", name or "").strip()
    text = re.sub(r"^(túi len|túi|nón len|nón)\s+", "", text, flags=re.I)
    text = re.sub(r"kèm túi phụ kiện( nhỏ)?", "kèm túi nhỏ", text)
    text = re.sub(r"\bphối\s+(?=viền)|\s*\b(?:đựng phụ kiện|bên trong|phong cách|đi kèm)\b", "", text)
    text = re.sub(r"\s{2,}", " ", text).strip()
    text = text[:1].upper() + text[1:]
    if len(text) <= limit:
        return text
    cut = text[:limit + 1].rsplit(" ", 1)[0]
    return re.sub(r"\s+(và|với|có|kèm)$", "", cut)


def render_lookbook(images: list[bytes], labels: list[str], prices: list[str | None], kicker: str, title: str,
                    subtitle: str, footer: str, brand: str, out_path: Path, style: int = 0) -> Path:
    """Ảnh bộ sưu tập kiểu trang lookbook 1080x1350 (LookbookCard.tsx): nền kem, lưới tới 9 mẫu, tên + giá."""
    if not available():
        raise RuntimeError("Chưa cài Remotion (chạy npm ci trong fb_autopost/reel_remotion)")
    shutil.rmtree(JOB, ignore_errors=True)
    JOB.mkdir(parents=True)
    items = []
    for i, (data, label, price) in enumerate(zip(images[:9], labels, prices), 1):
        img = _save_jpeg(data, JOB / f"l{i}.jpg", max_side=1000)
        item = {"image": f"job/l{i}.jpg", "label": label, **({"price": price} if price else {})}
        if img.width > img.height * 1.05:  # ảnh ngang: đặt trọn, không cắt sản phẩm, nền là màu mép ảnh
            item.update(fit="contain", bg="#%02x%02x%02x" % _edge_color(img))
        items.append(item)
    return _still("LookbookCard", {"items": items, "kicker": kicker, "title": title, "subtitle": subtitle,
                                   "footer": footer, "brand": brand, "style": int(style)}, out_path)


def render_collection_reel(hero: bytes, images: list[bytes], labels: list[str], hook: str, cta: str, contact: str,
                           brand: str, out_path: Path, end_photo: bytes | None = None, price: str | None = None,
                           note: str = "", music: bytes | None = None, music_start: float = 0.0,
                           variant: int = 0) -> Path:
    """Reels bộ sưu tập 15-20 giây (LuxeReel): cảnh mở đầu có câu hỏi, rồi mỗi cảnh một mẫu kèm tên mẫu,
    chuyển cảnh đúng phách nhạc, (cảnh giá nếu cả bộ chung giá), cảnh kết, nối về đầu."""
    if not available():
        raise RuntimeError("Chưa cài Remotion (chạy npm ci trong fb_autopost/reel_remotion)")
    from clipreel import wrap_hook
    shutil.rmtree(JOB, ignore_errors=True)
    JOB.mkdir(parents=True)
    _save_jpeg(hero, JOB / "hero.jpg", max_side=1920)
    _save_jpeg(end_photo or hero, JOB / "end.jpg", max_side=1920)
    # Cảnh mở đầu: cận chi tiết của ảnh đại diện (ảnh toàn của mẫu đó còn xuất hiện lại trong lượt các mẫu)
    shots = [{"kind": "photo", "src": "job/hero.jpg", "duration": 2.4, "label": "",
              "crop": {"zoom": 1.45, "x": 0.5, "y": 0.5}}]
    # Mở đầu: mẫu tách nền nổi lên (ưu tiên mẫu đại diện; ảnh đó tách nền không đạt thì lấy mẫu kế tiếp tách được),
    # các mẫu khác thay nhau đúng chỗ đó theo phách nhạc: "một kiểu, nhiều màu" ngay giây đầu
    cuts: list[tuple[str, str]] = []  # (ảnh nền trong job/, PNG tách nền)
    if cut := pop_cutout(hero, JOB / "pop.png"):
        cuts.append(("job/hero.jpg", cut))
    for i, data in enumerate([d for d in images[:12] if d != hero], 1):
        if len(cuts) >= SWAP_MAX:
            break
        if c := pop_cutout(data, JOB / f"swap{i}.png"):
            src = f"job/m{images.index(data) + 1}.jpg"
            cuts.append((src, c))
    if cuts:
        shots[0] = {"kind": "photo", "src": cuts[0][0], "duration": 2.4, "label": "", "pop": cuts[0][1]}
        if len(cuts) >= 3:
            shots[0].update(swap=[c for _, c in cuts], swapEvery=swap_interval(music, music_start))
    for i, (data, label) in enumerate(zip(images[:12], labels), 1):
        _save_jpeg(data, JOB / f"m{i}.jpg", max_side=1920)
        shots.append({"kind": "photo", "src": f"job/m{i}.jpg", "duration": 1.9, "label": label})
    price_sec = LUXE_PRICE_S if price else 0.0
    shots, price_sec, end_sec, plan = fit_luxe(shots, [], music, music_start, price_sec=price_sec)
    print(f"Reels bộ sưu tập: {plan}", flush=True)
    labels_out = [s.pop("label", "") for s in shots]
    props = {
        "shots": shots, "labels": labels_out, "hook": wrap_hook(hook), "beats": [],
        "priceShot": {"kind": "photo", "src": "job/end.jpg", "duration": max(price_sec, 1.0)},
        "price": price, "note": note, "endPhoto": "job/end.jpg", "cta": cta, "contact": contact, "brand": brand,
        "accent": "#b0704a", "music": None, "musicStart": float(music_start), "priceSfx": None,
        "priceSec": price_sec or None, "endSec": end_sec, "loop": True, "variant": int(variant),
    }
    if music:
        (JOB / "music.mp3").write_bytes(music)
        props["music"] = "job/music.mp3"
    return _remotion("render", "LuxeReel", props, out_path, JOB, timeout=RENDER_TIMEOUT)


def _background(data: bytes | None) -> str | None:
    """Lưu ảnh nền mùa lễ cho Reels kiểu khung (thu nhỏ, đằng nào cũng làm mờ); không có thì dùng nền màu."""
    if not data:
        return None
    _save_jpeg(data, JOB / "bg.jpg", max_side=1280)
    return "job/bg.jpg"


def render_story(images: list[bytes], hook: str, beats: list[str], price: str | None, note: str, cta: str,
                 contact: str, brand: str, out_path: Path, accent: tuple[int, int, int] | None = None,
                 music: bytes | None = None, music_start: float = 0.0, price_sfx: bytes | None = None,
                 text_style: str = "sticker", layout: str = "classic", background: bytes | None = None,
                 variant: int = 0, intro: str = "pop") -> Path:
    """Reels kiểu "story": câu mở đầu ngay khung hình đầu, cảnh 0,9 giây, giá bật ra, lời kêu gọi (~10-12 giây).
    layout="frame": ảnh nằm trong khung trên nền mùa lễ (composition FrameReel), cảnh dài hơn chút cho kịp đọc.
    layout="luxe": kiểu sang mịn (composition LuxeReel), ảnh trôi chậm, hoà tan giữa các cảnh."""
    if not available():
        raise RuntimeError("Chưa cài Remotion (chạy npm ci trong fb_autopost/reel_remotion)")
    shutil.rmtree(JOB, ignore_errors=True)
    JOB.mkdir(parents=True)
    names, first = [], None
    for i, data in enumerate(images[:7], 1):
        img = _save_jpeg(data, JOB / f"{i}.jpg", max_side=1920)
        first = first or img
        names.append(f"job/{i}.jpg")
    if accent is None and first is not None:
        import stylelab
        accent = stylelab.accent_from(first)
    props = {
        "images": names, "hook": hook, "beats": [b for b in beats if b][:4], "price": price, "note": note,
        "cta": cta, "contact": contact, "brand": brand, "accent": "#%02x%02x%02x" % (accent or (176, 112, 74)),
        "music": None, "musicStart": float(music_start), "priceSfx": None, "textStyle": text_style,
    }
    composition = "StoryReel"
    if layout in ("frame", "luxe") and names:
        from clipreel import wrap_hook
        middle = names[1:6] or names[:1]
        luxe = layout == "luxe"  # kiểu sang mịn: cảnh dài hơn, hoà tan chậm
        props.update(
            hook=wrap_hook(hook),
            shots=[{"kind": "photo", "src": names[0], "duration": 2.4 if luxe else 2.0}]
            + [{"kind": "photo", "src": n, "duration": 1.9 if luxe else 1.2} for n in middle],
            priceShot={"kind": "photo", "src": names[0], "duration": 1.8},
            endPhoto=names[1] if len(names) > 1 else names[0],
        )
        if luxe:
            # Cảnh cận: ảnh bìa trước (ngay sau câu mở đầu: thấy cả chiếc rồi soi chi tiết), rồi các ảnh giữa
            extras = [{"kind": "photo", "src": n, "duration": 1.6, "crop": LUXE_CROPS[i % len(LUXE_CROPS)]}
                      for i, n in enumerate([names[0]] + middle[:2])]
            if intro == "pop" and (cut := pop_cutout(images[0], JOB / "pop.png")):
                props["shots"][0]["pop"] = cut  # mở đầu: sản phẩm tách nền nổi lên, không cần video quay
            shots, price_sec, end_sec, plan = fit_luxe(props["shots"], extras, music, music_start)
            print(f"Reels sang mịn: {plan}", flush=True)
            props.update(shots=shots, priceSec=price_sec, endSec=end_sec, loop=True, endPhoto=names[0],
                         variant=int(variant))
            composition = "LuxeReel"
        else:
            props["background"] = _background(background)
            composition = "FrameReel"
    if music:
        (JOB / "music.mp3").write_bytes(music)
        props["music"] = "job/music.mp3"
    if price_sfx:
        (JOB / "price.mp3").write_bytes(price_sfx)
        props["priceSfx"] = "job/price.mp3"
    return _remotion("render", composition, props, out_path, JOB, timeout=RENDER_TIMEOUT)


def render_clips(hook_cut, middle_cuts, price_cut, photos: list[bytes], end_photo: bytes, hook: str,
                 beats: list[str], price: str | None, note: str, cta: str, contact: str, brand: str, out_path: Path,
                 accent: tuple[int, int, int] | None = None, music: bytes | None = None, music_start: float = 0.0,
                 price_sfx: bytes | None = None, text_style: str = "sticker", layout: str = "classic",
                 background: bytes | None = None, variant: int = 0, intro: str = "pop",
                 pop_photo: bytes | None = None) -> Path:
    """Reels từ video quay thật (clipreel.Cut) xen ảnh chi tiết, dựng bằng composition ClipReel
    (layout="frame": video nằm trong khung trên nền mùa lễ, composition FrameReel;
    layout="luxe": video tràn màn hình, hoà tan chậm, chữ có chân, composition LuxeReel).
    pop_photo: ảnh riêng cho cảnh mở đầu nổi lên (mặc định end_photo), vd khi ảnh bìa dính khăn trong lòng quai."""
    if not available():
        raise RuntimeError("Chưa cài Remotion (chạy npm ci trong fb_autopost/reel_remotion)")
    shutil.rmtree(JOB, ignore_errors=True)
    JOB.mkdir(parents=True)
    copied: dict[str, str] = {}

    def video(cut) -> dict:
        key = str(cut.src)
        if key not in copied:
            copied[key] = f"job/v{len(copied)}.mp4"
            shutil.copyfile(cut.src, PROJECT / "public" / copied[key])
        return {"kind": "video", "src": copied[key], "start": round(cut.start, 2), "duration": round(cut.duration, 2),
                "_path": str(cut.src)}

    photo_names = []
    for i, data in enumerate(photos[:2], 1):
        _save_jpeg(data, JOB / f"p{i}.jpg", max_side=1920)
        photo_names.append(f"job/p{i}.jpg")
    end = _save_jpeg(end_photo, JOB / "end.jpg", max_side=1920)
    shots = [video(hook_cut)]
    for i, cut in enumerate(middle_cuts):
        shots.append(video(cut))
        if i < len(photo_names) and i < len(middle_cuts) - 1:  # ảnh chi tiết xen giữa 2 đoạn video
            shots.append({"kind": "photo", "src": photo_names[i], "duration": 1.6 if layout == "luxe" else 1.0})
    if accent is None:
        import stylelab
        accent = stylelab.accent_from(end)
    price_shot = video(price_cut)
    price_shot.pop("_path", None)
    extra = {}
    if layout == "luxe" and intro == "pop" and (cut := pop_cutout(pop_photo or end_photo, JOB / "pop.png")):
        # Mở đầu bằng cảnh sản phẩm tách nền nổi lên (dựng bằng code), rồi mới tới các đoạn video quay
        pop_src = "job/end.jpg"
        if pop_photo:
            _save_jpeg(pop_photo, JOB / "pop_bg.jpg", max_side=1920)
            pop_src = "job/pop_bg.jpg"
        shots.insert(0, {"kind": "photo", "src": pop_src, "pop": cut, "duration": 2.2})
    if layout == "luxe":  # 15-20 giây, chuyển cảnh đúng phách, nối về đầu (LuxeReel.tsx)
        crops = [{"kind": "photo", "src": n, "duration": 1.5, "crop": LUXE_CROPS[i % len(LUXE_CROPS)]}
                 for i, n in enumerate(["job/end.jpg"] + photo_names)]
        shots, price_sec, end_sec, plan = fit_luxe(shots, crops, music, music_start)
        print(f"Reels sang mịn: {plan}", flush=True)
        extra = {"priceSec": price_sec, "endSec": end_sec, "loop": True, "variant": int(variant)}
    for s in shots:
        s.pop("_path", None)
    props = {
        **extra,
        "shots": shots, "hook": hook, "beats": [b for b in beats if b][:4], "priceShot": price_shot,
        "price": price, "note": note, "endPhoto": "job/end.jpg", "cta": cta, "contact": contact, "brand": brand,
        "accent": "#%02x%02x%02x" % accent, "music": None, "musicStart": float(music_start), "priceSfx": None,
        "textStyle": text_style,
    }
    composition = "ClipReel"
    if layout == "frame":
        props["background"] = _background(background)
        composition = "FrameReel"
    elif layout == "luxe":  # video tràn màn hình, hoà tan chậm, chữ có chân (LuxeReel.tsx)
        composition = "LuxeReel"
    if music:
        (JOB / "music.mp3").write_bytes(music)
        props["music"] = "job/music.mp3"
    if price_sfx:
        (JOB / "price.mp3").write_bytes(price_sfx)
        props["priceSfx"] = "job/price.mp3"
    return _remotion("render", composition, props, out_path, JOB, timeout=RENDER_TIMEOUT)
