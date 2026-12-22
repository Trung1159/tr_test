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
    props_file = JOB / "props.json"
    props_file.write_text(json.dumps(props, ensure_ascii=False), encoding="utf-8")
    cmd = ["npx", "remotion", "render", "src/index.ts", "ProductReel", str(Path(out_path).resolve()),
           f"--props={props_file}", "--log=error"]
    if os.environ.get("REMOTION_BROWSER_EXECUTABLE"):
        cmd.append(f"--browser-executable={os.environ['REMOTION_BROWSER_EXECUTABLE']}")
    res = subprocess.run(cmd, cwd=PROJECT, capture_output=True, text=True, timeout=RENDER_TIMEOUT)
    if res.returncode != 0 or not Path(out_path).exists():
        raise RuntimeError(f"Remotion render lỗi: {(res.stderr or res.stdout)[-800:]}")
    shutil.rmtree(JOB, ignore_errors=True)
    return Path(out_path)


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
    props_file = job / "props.json"
    props_file.write_text(json.dumps(props, ensure_ascii=False), encoding="utf-8")
    cmd = ["npx", "remotion", "still", "src/index.ts", "TipCard", str(Path(out_path).resolve()),
           f"--props={props_file}", "--image-format=jpeg", "--jpeg-quality=92", "--log=error"]
    if os.environ.get("REMOTION_BROWSER_EXECUTABLE"):
        cmd.append(f"--browser-executable={os.environ['REMOTION_BROWSER_EXECUTABLE']}")
    res = subprocess.run(cmd, cwd=PROJECT, capture_output=True, text=True, timeout=300)
    if res.returncode != 0 or not Path(out_path).exists():
        raise RuntimeError(f"Remotion still lỗi: {(res.stderr or res.stdout)[-800:]}")
    shutil.rmtree(job, ignore_errors=True)
    return Path(out_path)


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
    props_file = job / "props.json"
    props_file.write_text(json.dumps(props, ensure_ascii=False), encoding="utf-8")
    cmd = ["npx", "remotion", "still", "src/index.ts", "CollectionCard", str(Path(out_path).resolve()),
           f"--props={props_file}", "--image-format=jpeg", "--jpeg-quality=92", "--log=error"]
    if os.environ.get("REMOTION_BROWSER_EXECUTABLE"):
        cmd.append(f"--browser-executable={os.environ['REMOTION_BROWSER_EXECUTABLE']}")
    res = subprocess.run(cmd, cwd=PROJECT, capture_output=True, text=True, timeout=300)
    if res.returncode != 0 or not Path(out_path).exists():
        raise RuntimeError(f"Remotion still lỗi: {(res.stderr or res.stdout)[-800:]}")
    shutil.rmtree(job, ignore_errors=True)
    return Path(out_path)


def _background(data: bytes | None) -> str | None:
    """Lưu ảnh nền mùa lễ cho Reels kiểu khung (thu nhỏ, đằng nào cũng làm mờ); không có thì dùng nền màu."""
    if not data:
        return None
    _save_jpeg(data, JOB / "bg.jpg", max_side=1280)
    return "job/bg.jpg"


def render_story(images: list[bytes], hook: str, beats: list[str], price: str | None, note: str, cta: str,
                 contact: str, brand: str, out_path: Path, accent: tuple[int, int, int] | None = None,
                 music: bytes | None = None, music_start: float = 0.0, price_sfx: bytes | None = None,
                 text_style: str = "sticker", layout: str = "classic", background: bytes | None = None) -> Path:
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
            + [{"kind": "photo", "src": n, "duration": 1.7 if luxe else 1.2} for n in middle],
            priceShot={"kind": "photo", "src": names[0], "duration": 1.8},
            endPhoto=names[1] if len(names) > 1 else names[0],
        )
        if luxe:
            props["endPhoto"] = names[0]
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
    props_file = JOB / "props.json"
    props_file.write_text(json.dumps(props, ensure_ascii=False), encoding="utf-8")
    cmd = ["npx", "remotion", "render", "src/index.ts", composition, str(Path(out_path).resolve()),
           f"--props={props_file}", "--log=error"]
    if os.environ.get("REMOTION_BROWSER_EXECUTABLE"):
        cmd.append(f"--browser-executable={os.environ['REMOTION_BROWSER_EXECUTABLE']}")
    res = subprocess.run(cmd, cwd=PROJECT, capture_output=True, text=True, timeout=RENDER_TIMEOUT)
    if res.returncode != 0 or not Path(out_path).exists():
        raise RuntimeError(f"Remotion render lỗi: {(res.stderr or res.stdout)[-800:]}")
    shutil.rmtree(JOB, ignore_errors=True)
    return Path(out_path)


def render_clips(hook_cut, middle_cuts, price_cut, photos: list[bytes], end_photo: bytes, hook: str,
                 beats: list[str], price: str | None, note: str, cta: str, contact: str, brand: str, out_path: Path,
                 accent: tuple[int, int, int] | None = None, music: bytes | None = None, music_start: float = 0.0,
                 price_sfx: bytes | None = None, text_style: str = "sticker", layout: str = "classic",
                 background: bytes | None = None) -> Path:
    """Reels từ video quay thật (clipreel.Cut) xen ảnh chi tiết, dựng bằng composition ClipReel
    (layout="frame": video nằm trong khung trên nền mùa lễ, composition FrameReel;
    layout="luxe": video tràn màn hình, hoà tan chậm, chữ có chân, composition LuxeReel)."""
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
        return {"kind": "video", "src": copied[key], "start": round(cut.start, 2), "duration": round(cut.duration, 2)}

    photo_names = []
    for i, data in enumerate(photos[:2], 1):
        _save_jpeg(data, JOB / f"p{i}.jpg", max_side=1920)
        photo_names.append(f"job/p{i}.jpg")
    end = _save_jpeg(end_photo, JOB / "end.jpg", max_side=1920)
    shots = [video(hook_cut)]
    for i, cut in enumerate(middle_cuts):
        shots.append(video(cut))
        if i < len(photo_names) and i < len(middle_cuts) - 1:  # ảnh chi tiết xen giữa 2 đoạn video
            shots.append({"kind": "photo", "src": photo_names[i], "duration": 1.4 if layout == "luxe" else 1.0})
    if accent is None:
        import stylelab
        accent = stylelab.accent_from(end)
    props = {
        "shots": shots, "hook": hook, "beats": [b for b in beats if b][:4], "priceShot": video(price_cut),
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
    props_file = JOB / "props.json"
    props_file.write_text(json.dumps(props, ensure_ascii=False), encoding="utf-8")
    cmd = ["npx", "remotion", "render", "src/index.ts", composition, str(Path(out_path).resolve()),
           f"--props={props_file}", "--log=error"]
    if os.environ.get("REMOTION_BROWSER_EXECUTABLE"):
        cmd.append(f"--browser-executable={os.environ['REMOTION_BROWSER_EXECUTABLE']}")
    res = subprocess.run(cmd, cwd=PROJECT, capture_output=True, text=True, timeout=RENDER_TIMEOUT)
    if res.returncode != 0 or not Path(out_path).exists():
        raise RuntimeError(f"Remotion render lỗi: {(res.stderr or res.stdout)[-800:]}")
    shutil.rmtree(JOB, ignore_errors=True)
    return Path(out_path)
