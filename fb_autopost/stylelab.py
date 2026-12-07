"""Dựng video Reels theo các phong cách của TuNnD Style Library.

Thư viện gốc (style.html + data.js) dựng bằng Remotion trên footage quay thật.
Ở đây tái hiện những kiểu hợp với ảnh tĩnh sản phẩm, vẽ từng khung hình bằng
Pillow/numpy rồi nén bằng ffmpeg:

- lux_gold     ← edit:lux_gold_story / luxury_slow: nền tối, chữ serif vàng
                 (text:gold_luxury, blur_in, tracking_in), chuyển cảnh nhúng vàng
                 (dip_gold), máy đẩy chậm (push_in_slow), màu luxury_gold,
                 vignette + hạt phim + letterbox.
- clean_white  ← edit:framed_story / reels_clean_white: khung bo góc trên nền
                 sáng, tiêu đề 2 màu (text:two_tone, màu nhấn lấy theo sản phẩm),
                 thanh tên (lower_third), quét mềm (wipe_soft_up), màu bright_airy.
- dreamy       ← edit:light_leak_dreamy: rò sáng ấm, màu pastel, chữ lấy nét
                 (blur_in), hoà tan mơ màng (dreamy), kính mờ (glass_plate).

Nhạc nền: các bài Mixkit trong thư viện (giấy phép miễn phí dùng cho video).
"""

import colorsys
import math
import subprocess
import tempfile
from dataclasses import dataclass
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

W, H, FPS = 1080, 1920, 30
FONT_DIR = Path(__file__).parent / "fonts"

GOLD, GOLD_HI, GOLD_LO = (214, 183, 122), (244, 228, 184), (156, 122, 62)
INK, PAPER, MUTED = (28, 28, 30), (236, 232, 223), (141, 138, 131)
COCOA = (98, 60, 48)

STYLES = {
    "lux_gold": {
        "label": "Câu chuyện vàng (edit:lux_gold_story)",
        "shot": 3.4, "td": 0.7, "transition": "dip_gold", "grade": "luxury_gold",
        "music": ["mk_475", "mk_695", "mk_493", "mk_105"],
    },
    "clean_white": {
        "label": "Khung sáng sạch (edit:framed_story)",
        "shot": 3.0, "td": 0.5, "transition": "wipe_soft_up", "grade": "bright_airy",
        "music": ["mk_821", "mk_5", "mk_288", "mk_1000"],
    },
    "dreamy": {
        "label": "Dịu dàng rò sáng (edit:light_leak_dreamy)",
        "shot": 3.4, "td": 0.9, "transition": "dreamy", "grade": "pastel",
        "music": ["mk_443", "mk_292", "mk_148", "mk_324"],
    },
}


# ---------------------------------------------------------------------------
# Tiện ích
# ---------------------------------------------------------------------------

def clamp(v, lo=0.0, hi=1.0):
    return max(lo, min(hi, v))


def ease_out(p):
    p = clamp(p)
    return 1 - (1 - p) ** 3


def ease_in_out(p):
    p = clamp(p)
    return p * p * (3 - 2 * p)


def ease_back(p):
    p = clamp(p)
    c = 1.70158
    return 1 + (c + 1) * (p - 1) ** 3 + c * (p - 1) ** 2


def font(name: str, size: int, weight: int | None = None) -> ImageFont.FreeTypeFont:
    f = ImageFont.truetype(str(FONT_DIR / name), size)
    if weight:
        f.set_variation_by_axes([weight])
    return f


def accent_from(img: Image.Image) -> tuple[int, int, int]:
    """Màu nhấn lấy từ sản phẩm (kiểu two_tone 'màu nhấn theo máy' của thư viện)."""
    small = np.asarray(img.convert("RGB").resize((96, 128)), dtype=np.float32) / 255
    mx, mn = small.max(axis=2), small.min(axis=2)
    sat = (mx - mn) / np.maximum(mx, 1e-6)
    mask = (sat > 0.35) & (mx > 0.25)
    if mask.sum() < 50:
        return (176, 112, 74)
    r, g, b = np.median(small[mask], axis=0)
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    r, g, b = colorsys.hls_to_rgb(h, min(l, 0.5), max(s, 0.55))
    return int(r * 255), int(g * 255), int(b * 255)


# ---------------------------------------------------------------------------
# Màu (grade) – nhẹ tay để giữ đúng màu len
# ---------------------------------------------------------------------------

def grade(img: Image.Image, name: str) -> Image.Image:
    a = np.asarray(img.convert("RGB"), dtype=np.float32) / 255
    if name == "luxury_gold":
        a = a * np.array([1.03, 1.0, 0.95]) + np.array([0.012, 0.008, 0.0])
        a = 0.5 + (a - 0.5) * 1.06
    elif name == "bright_airy":
        a = a ** 0.9
        a = 0.5 + (a - 0.5) * 0.95 + np.array([0.0, 0.004, 0.012])
    elif name == "pastel":
        lum = a.mean(axis=2, keepdims=True)
        a = lum + (a - lum) * 0.9
        a = a * 0.94 + 0.06 + np.array([0.012, 0.0, 0.006])
    return Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))


# ---------------------------------------------------------------------------
# Chữ
# ---------------------------------------------------------------------------

def wrap(text: str, fnt, max_width: int, tracking: float = 0) -> list[str]:
    lines, line = [], ""
    for word in text.split():
        cand = f"{line} {word}".strip()
        if measure(cand, fnt, tracking) <= max_width or not line:
            line = cand
        else:
            lines.append(line)
            line = word
    return lines + ([line] if line else [])


def two_lines(text: str, fnt, max_width: int) -> list[str]:
    """Tiêu đề lớn: từ 3 từ trở lên thì ngắt 2 dòng cân đối cho nổi bật."""
    words = text.split()
    if len(words) >= 3:
        k = min(range(1, len(words)), key=lambda k: abs(
            fnt.getlength(" ".join(words[:k])) - fnt.getlength(" ".join(words[k:]))))
        lines = [" ".join(words[:k]), " ".join(words[k:])]
        if all(fnt.getlength(l) <= max_width for l in lines):
            return lines
    return wrap(text, fnt, max_width)[:2]


def measure(text: str, fnt, tracking: float = 0) -> float:
    if not tracking:
        return fnt.getlength(text)
    return sum(fnt.getlength(c) for c in text) + tracking * max(len(text) - 1, 0)


def render_line(text: str, fnt, fill, tracking: float = 0, shadow: int = 0) -> Image.Image:
    """Một dòng chữ RGBA. fill là màu RGB hoặc 'gold' (gradient vàng)."""
    asc, desc = fnt.getmetrics()
    pad = int(fnt.size * 0.3)
    w = int(measure(text, fnt, tracking)) + pad * 2
    h = asc + desc + pad * 2
    mask = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(mask)
    if tracking:
        x = pad
        for ch in text:
            d.text((x, pad), ch, font=fnt, fill=255)
            x += fnt.getlength(ch) + tracking
    else:
        d.text((pad, pad), text, font=fnt, fill=255)
    if fill == "gold":
        t = np.linspace(0, 1, h)[:, None]
        hi, mid, lo = np.array(GOLD_HI), np.array(GOLD), np.array(GOLD_LO)
        col = np.where(t < 0.55, hi + (mid - hi) * (t / 0.55), mid + (lo - mid) * ((t - 0.55) / 0.45))
        color = Image.fromarray(np.repeat(col[:, None, :], w, axis=1).astype(np.uint8))
    else:
        color = Image.new("RGB", (w, h), fill)
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    if shadow:
        sh = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        sh.putalpha(mask.point(lambda v: v * 0.55).filter(ImageFilter.GaussianBlur(shadow)))
        out = Image.alpha_composite(out, sh)
    color.putalpha(mask)
    return Image.alpha_composite(out, color)


def stack(lines: list[Image.Image], gap: float = 0.0) -> Image.Image:
    w = max(l.width for l in lines)
    trims = [int(l.height * 0.18) for l in lines]
    h = sum(l.height - t for l, t in zip(lines, trims)) + int(gap * (len(lines) - 1))
    out = Image.new("RGBA", (w, h + trims[-1]), (0, 0, 0, 0))
    y = 0
    for l, t in zip(lines, trims):
        out.alpha_composite(l, ((w - l.width) // 2, y))
        y += l.height - t + int(gap)
    return out


def boxed(sprite: Image.Image, kind: str, color=(0, 0, 0), pad=(44, 18), radius=0) -> Image.Image:
    bb = sprite.getbbox() or (0, 0, sprite.width, sprite.height)
    content = sprite.crop(bb)
    w, h = content.width + pad[0] * 2, content.height + pad[1] * 2
    out = Image.new("RGBA", (w + 8, h + 8), (0, 0, 0, 0))
    d = ImageDraw.Draw(out)
    box = (4, 4, w + 3, h + 3)
    if kind == "outline":
        d.rectangle(box, fill=(0, 0, 0, 115), outline=color + (210,), width=2)
    elif kind == "pill":
        d.rounded_rectangle(box, radius=radius or h // 2, fill=color + (255,))
    elif kind == "glass":
        d.rounded_rectangle(box, radius=radius or 28, fill=(255, 255, 255, 60), outline=(255, 255, 255, 120), width=2)
    out.alpha_composite(content, (4 + pad[0], 4 + pad[1]))
    return out


@dataclass
class Overlay:
    """Một lớp chữ có hiệu ứng vào (theo text:* trong thư viện)."""
    sprite: Image.Image
    x: int                    # toạ độ tâm
    y: int                    # mép trên
    start: float
    effect: str = "fade_up"
    dur: float = 0.7
    redraw: object = None     # hàm vẽ lại theo tiến độ (tracking_in)
    blink: tuple | None = None  # (x, y, r) chấm đỏ nhấp nháy kiểu REC

    def draw(self, frame: Image.Image, t: float) -> None:
        p = (t - self.start) / self.dur
        if p <= 0:
            return
        sprite, dx, dy, alpha = self.sprite, 0, 0, ease_out(p)
        if self.effect == "fade_up":
            dy = int(36 * (1 - ease_out(p)))
        elif self.effect == "blur_in" and p < 1:
            r = 14 * (1 - ease_out(p))
            if r > 0.4:
                sprite = sprite.filter(ImageFilter.GaussianBlur(r))
        elif self.effect == "tracking_in" and self.redraw and p < 1:
            sprite = self.redraw(ease_out(p))
        elif self.effect == "box_pop" and p < 1:
            s = 0.82 + 0.18 * ease_back(p)
            sprite = sprite.resize((max(1, int(sprite.width * s)), max(1, int(sprite.height * s))), Image.BILINEAR)
            dy = (self.sprite.height - sprite.height) // 2
            alpha = clamp(p * 2.5)
        elif self.effect == "slide_up" and p < 1:
            dy = int(60 * (1 - ease_out(p)))
        if alpha < 1:
            sprite = sprite.copy()
            sprite.putalpha(sprite.getchannel("A").point(lambda v: int(v * alpha)))
        frame.paste(sprite, (int(self.x - sprite.width / 2 + dx), int(self.y + dy)), sprite)
        if self.blink and p > 0.3 and int(t / 0.8) % 2 == 0:
            bx, by, br = self.blink
            ImageDraw.Draw(frame).ellipse((bx - br, by - br, bx + br, by + br), fill=(229, 72, 77))


# ---------------------------------------------------------------------------
# Cảnh (ảnh trong khung + nền) và chuyển cảnh
# ---------------------------------------------------------------------------

@dataclass
class Shot:
    bg: Image.Image
    src: Image.Image
    box: tuple[int, int, int, int]
    mask: Image.Image | None
    push: bool


def fit_box(img: Image.Image, top: int, max_w: int, max_h: int) -> tuple[int, int, int, int]:
    s = min(max_w / img.width, max_h / img.height)
    w, h = int(img.width * s), int(img.height * s)
    x0, y0 = (W - w) // 2, top + (max_h - h) // 2
    return x0, y0, x0 + w, y0 + h


def make_shot(photo: Image.Image, style: str, index: int) -> Shot:
    photo = grade(photo, STYLES[style]["grade"])
    if style == "lux_gold":
        bg = ImageOps.fit(photo, (W, H)).filter(ImageFilter.GaussianBlur(50))
        a = np.asarray(bg, dtype=np.float32) * 0.28
        yy, xx = np.mgrid[0:H, 0:W]
        glow = np.clip(1 - np.sqrt(((xx - W / 2) / 900) ** 2 + ((yy + 150) / 700) ** 2), 0, 1)
        a += glow[..., None] * np.array(GOLD) * 0.35
        bg = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
        box = fit_box(photo, 505, W - 160, 870)
        mask = None
    elif style == "clean_white":
        bg = ImageOps.fit(photo, (W, H)).filter(ImageFilter.GaussianBlur(60))
        a = np.asarray(bg, dtype=np.float32) * 0.45 + 255 * 0.55
        bg = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
        box = fit_box(photo, 500, W - 140, 940)
        mask = rounded_mask(box, 40)
        shadow = Image.new("L", (W, H), 0)
        ImageDraw.Draw(shadow).rounded_rectangle((box[0], box[1] + 18, box[2], box[3] + 18), 40, fill=110)
        bg.paste((60, 50, 40), (0, 0), shadow.filter(ImageFilter.GaussianBlur(28)))
    else:  # dreamy
        bg = ImageOps.fit(photo, (W, H)).filter(ImageFilter.GaussianBlur(45))
        a = np.asarray(bg, dtype=np.float32) * 0.6 + np.array([255, 236, 228]) * 0.4
        bg = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
        box = fit_box(photo, 520, W - 180, 900)
        mask = rounded_mask(box, 26)
        border = (box[0] - 14, box[1] - 14, box[2] + 14, box[3] + 14)
        ImageDraw.Draw(bg).rounded_rectangle(border, 34, fill=(255, 250, 246))
    bw, bh = box[2] - box[0], box[3] - box[1]
    src = photo.resize((int(bw * 1.12), int(bh * 1.12)), Image.LANCZOS)
    return Shot(bg, src, box, mask, push=index % 2 == 0)


def rounded_mask(box, radius) -> Image.Image:
    m = Image.new("L", (box[2] - box[0], box[3] - box[1]), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, m.width - 1, m.height - 1), radius, fill=255)
    return m


def render_shot(shot: Shot, p: float, style: str) -> np.ndarray:
    """p = tiến độ trong cảnh (0..1). push_in_slow / pull_out_slow lên ảnh trong khung."""
    frame = shot.bg.copy()
    z = 1 + 0.07 * (ease_in_out(p) if shot.push else 1 - ease_in_out(p))
    bw, bh = shot.box[2] - shot.box[0], shot.box[3] - shot.box[1]
    sw, sh = shot.src.size
    cw, ch = sw / 1.12 / z, sh / 1.12 / z
    cx, cy = sw / 2, sh / 2
    crop = shot.src.resize((bw, bh), Image.BILINEAR, box=(cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2))
    frame.paste(crop, shot.box[:2], shot.mask)
    if style == "lux_gold":
        d = ImageDraw.Draw(frame, "RGBA")
        x0, y0, x1, y1 = shot.box
        d.rectangle((x0 - 1, y0 - 1, x1, y1), outline=GOLD + (90,), width=2)
        c, o = 34, 18
        for cx_, cy_, sx, sy in [(x0 - o, y0 - o, 1, 1), (x1 + o, y0 - o, -1, 1),
                                 (x0 - o, y1 + o, 1, -1), (x1 + o, y1 + o, -1, -1)]:
            d.line((cx_, cy_, cx_ + sx * c, cy_), fill=GOLD, width=3)
            d.line((cx_, cy_, cx_, cy_ + sy * c), fill=GOLD, width=3)
    return np.asarray(frame, dtype=np.float32)


def transition(a: np.ndarray, b: np.ndarray, p: float, kind: str) -> np.ndarray:
    e = ease_in_out(p)
    if kind == "dip_gold":
        dip = np.array([196, 164, 104], dtype=np.float32)
        if e < 0.5:
            k = e * 2
            return a * (1 - k) + dip * k
        k = (e - 0.5) * 2
        return dip * (1 - k) + b * k
    if kind == "wipe_soft_up":
        edge = H * (1 - e)
        rows = np.clip((np.arange(H, dtype=np.float32) - edge) / 140 + 0.5, 0, 1)[:, None, None]
        return a * (1 - rows) + b * rows
    if kind == "dreamy":
        out = a * (1 - e) + b * e
        bloom = math.sin(math.pi * e) * 0.32
        return out + (255 - out) * bloom
    return a * (1 - e) + b * e


# ---------------------------------------------------------------------------
# Hậu kỳ: rò sáng, vignette, hạt phim, letterbox
# ---------------------------------------------------------------------------

class Post:
    def __init__(self, style: str):
        self.style = style
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        r = np.sqrt(((xx - W / 2) / (W * 0.75)) ** 2 + ((yy - H / 2) / (H * 0.75)) ** 2)
        strength = {"lux_gold": 0.55, "dreamy": 0.18, "clean_white": 0.0}[style]
        self.vignette = (1 - strength * np.clip((r - 0.55) / 0.45, 0, 1))[..., None] if strength else None
        sigma = {"lux_gold": 3.5, "dreamy": 2.5, "clean_white": 0}[style]
        rng = np.random.default_rng(7)
        self.grain = [rng.normal(0, sigma, (H, W, 1)).astype(np.float32) for _ in range(6)] if sigma else None
        if style == "dreamy":
            sy, sx = np.mgrid[0:H // 4, 0:W // 4].astype(np.float32)
            self.small = (sy, sx)

    def leaks(self, t: float) -> np.ndarray:
        sy, sx = self.small
        out = np.zeros(sy.shape + (3,), np.float32)
        for cx, cy, rad, col, sp in [(0.1, 0.15, 0.55, (255, 170, 110), 0.11),
                                     (0.95, 0.75, 0.5, (255, 140, 170), 0.08)]:
            x = (cx + 0.12 * math.sin(t * sp * 6.28)) * sx.shape[1]
            y = (cy + 0.08 * math.cos(t * sp * 6.28)) * sx.shape[0]
            d = np.sqrt((sx - x) ** 2 + (sy - y) ** 2) / (rad * sx.shape[1])
            out += np.clip(1 - d, 0, 1)[..., None] ** 2 * np.array(col, np.float32) * 0.55
        big = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).resize((W, H), Image.BILINEAR)
        return np.asarray(big, dtype=np.float32)

    def apply(self, a: np.ndarray, t: float, n: int) -> np.ndarray:
        if self.style == "dreamy":
            l = self.leaks(t)
            a = 255 - (255 - a) * (255 - l) / 255
        if self.vignette is not None:
            a = a * self.vignette
        if self.grain is not None:
            a = a + self.grain[(n // 2) % len(self.grain)]
        if self.style == "lux_gold":
            a[:24] = 0
            a[-24:] = 0
        return a


# ---------------------------------------------------------------------------
# Lớp chữ theo từng phong cách
# ---------------------------------------------------------------------------

def overlays(style: str, headline: str, cta: str, price: str | None, brand: str,
             subline: str, accent) -> list[Overlay]:
    out: list[Overlay] = []
    if style == "lux_gold":
        kf = font("BeVietnamPro-SemiBold.ttf", 30)
        kick = brand.upper()

        def kicker(p=1.0):
            return render_line(kick, kf, GOLD, tracking=8 + 22 * (1 - p))
        k = kicker()
        out.append(Overlay(k, W // 2, 118, 0.15, "tracking_in", 1.1, redraw=kicker,
                           blink=(W // 2 - k.width // 2 - 4, 118 + k.height // 2 - 2, 7)))
        hf = font("CormorantGaramond-VF.ttf", 112, 600)
        lines = [render_line(l, hf, "gold") for l in two_lines(headline, hf, W - 140)]
        out.append(Overlay(stack(lines, -14), W // 2, 160, 0.35, "blur_in", 1.2))
        y = 1430
        if price:
            pf = font("BeVietnamPro-Bold.ttf", 72)

            def price_img(p=1.0):
                return render_line(price, pf, PAPER, tracking=4 + 30 * (1 - p))
            out.append(Overlay(price_img(), W // 2, y, 1.0, "tracking_in", 0.9, redraw=price_img))
            y += 110
        if subline:
            sf = font("BeVietnamPro-Medium.ttf", 26)
            out.append(Overlay(render_line(subline.upper(), sf, MUTED, tracking=3), W // 2, y, 1.3, "fade_up"))
        cf = font("BeVietnamPro-SemiBold.ttf", 40)
        out.append(Overlay(boxed(render_line(cta, cf, GOLD_HI), "outline", GOLD), W // 2, H - 300, 1.6, "fade_up"))
    elif style == "clean_white":
        kf = font("BeVietnamPro-Bold.ttf", 28)
        out.append(Overlay(boxed(render_line(brand.upper(), kf, (255, 255, 255), tracking=4), "pill", accent,
                                 pad=(30, 10)), W // 2, 120, 0.1, "box_pop", 0.5))
        hf = font("BeVietnamPro-Bold.ttf", 92)
        words = headline.split()
        lines = wrap(headline, hf, W - 140)
        if len(lines) == 1 and len(words) > 2:
            cut = math.ceil(len(words) / 2)
            lines = [" ".join(words[:cut]), " ".join(words[cut:])]
        sprites = [render_line(l, hf, INK if i < len(lines) - 1 else accent) for i, l in enumerate(lines[:3])]
        out.append(Overlay(stack(sprites, -6), W // 2, 200, 0.3, "slide_up", 0.7))
        if price:
            pf = font("BeVietnamPro-Bold.ttf", 46)
            sf = font("BeVietnamPro-Medium.ttf", 26)
            tag = stack([render_line(price, pf, (255, 255, 255)), render_line(subline, sf, (255, 240, 232))], -4)
            out.append(Overlay(boxed(tag, "pill", accent, pad=(40, 16), radius=26), W // 2, 1490, 0.9, "slide_up", 0.6))
        cf = font("BeVietnamPro-Bold.ttf", 40)
        out.append(Overlay(boxed(render_line(cta, cf, (255, 255, 255)), "pill", INK, pad=(48, 22)),
                           W // 2, H - 290, 1.4, "box_pop", 0.55))
    else:  # dreamy
        kf = font("BeVietnamPro-SemiBold.ttf", 28)
        out.append(Overlay(render_line(brand.upper(), kf, COCOA, tracking=10), W // 2, 130, 0.2, "blur_in", 1.0))
        hf = font("CormorantGaramond-Italic-VF.ttf", 112, 600)
        lines = [render_line(l, hf, COCOA) for l in two_lines(headline, hf, W - 140)]
        out.append(Overlay(stack(lines, -14), W // 2, 180, 0.4, "blur_in", 1.4))
        if price:
            pf = font("BeVietnamPro-Bold.ttf", 64)
            out.append(Overlay(render_line(price, pf, COCOA), W // 2, 1465, 1.0, "blur_in", 1.0))
        cf = font("BeVietnamPro-SemiBold.ttf", 38)
        sub = render_line(subline, font("BeVietnamPro-Regular.ttf", 26), (255, 238, 228))
        plate = boxed(stack([render_line(cta, cf, (255, 255, 255)), sub], -2), "pill", COCOA, pad=(50, 20), radius=34)
        out.append(Overlay(plate, W // 2, H - 330, 1.5, "fade_up", 0.9))
    return out


# ---------------------------------------------------------------------------
# Dựng video
# ---------------------------------------------------------------------------

def build(images: list[bytes], style: str, headline: str, cta: str, out_path: Path,
          music: bytes | None = None, price: str | None = None,
          brand: str = "Phụ kiện len · Handmade",
          subline: str = "Hàng có sẵn · Giao trong ngày TP.HCM") -> Path:
    import io
    if style not in STYLES:
        raise ValueError(f"Không có phong cách '{style}'. Chọn: {', '.join(STYLES)}")
    cfg = STYLES[style]
    photos = [ImageOps.exif_transpose(Image.open(io.BytesIO(b))).convert("RGB") for b in images]
    shots = [make_shot(p, style, i) for i, p in enumerate(photos)]
    shot_len, td = cfg["shot"], cfg["td"]
    if len(shots) == 1:
        shot_len = 6.0
    step = shot_len - td
    total = step * len(shots) + td
    layers = overlays(style, headline, cta, price, brand, subline, accent_from(photos[0]))
    post = Post(style)
    n_frames = int(round(total * FPS))

    with tempfile.TemporaryDirectory() as tmp:
        cmd = ["ffmpeg", "-y", "-loglevel", "error",
               "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-"]
        if music:
            mpath = Path(tmp) / "music"
            mpath.write_bytes(music)
            cmd += ["-stream_loop", "-1", "-i", str(mpath),
                    "-filter_complex",
                    f"[1:a]atrim=0:{total},asetpts=N/SR/TB,volume=0.9,"
                    f"afade=t=in:d=0.4,afade=t=out:st={max(total - 1.8, 0)}:d=1.8[a]",
                    "-map", "0:v", "-map", "[a]"]
        else:
            cmd += ["-f", "lavfi", "-t", f"{total}", "-i", "anullsrc=r=48000:cl=stereo", "-map", "0:v", "-map", "1:a"]
        cmd += ["-c:v", "libx264", "-preset", "medium", "-crf", "21", "-maxrate", "9M", "-bufsize", "18M",
                "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-t", f"{total}",
                "-movflags", "+faststart", str(out_path)]
        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        try:
            for n in range(n_frames):
                t = n / FPS
                i = min(int(t // step), len(shots) - 1)
                local = t - i * step
                a = render_shot(shots[i], local / shot_len, style)
                if i + 1 < len(shots) and local > step:
                    b = render_shot(shots[i + 1], (local - step) / shot_len, style)
                    a = transition(a, b, (local - step) / td, cfg["transition"])
                frame = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
                for layer in layers:
                    layer.draw(frame, t)
                out = post.apply(np.asarray(frame, dtype=np.float32), t, n)
                proc.stdin.write(np.clip(out, 0, 255).astype(np.uint8).tobytes())
        finally:
            proc.stdin.close()
            if proc.wait() != 0:
                raise RuntimeError("ffmpeg không dựng được video.")
    return out_path
