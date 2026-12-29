"""Dựng video Reels theo các phong cách của TuNnD Style Library.

Thư viện gốc (style.html + data.js) dựng bằng Remotion trên footage quay thật.
Ở đây tái hiện những kiểu hợp với ảnh tĩnh sản phẩm, vẽ từng khung hình bằng
Pillow/numpy rồi nén bằng ffmpeg. Mỗi kiểu ghi rõ công thức gốc trong thư viện:

- lux_gold     ← edit:lux_gold_story / luxury_slow: nền tối, chữ serif vàng
                 (text:gold_luxury, blur_in, tracking_in), nhúng vàng (dip_gold).
- sale_pop     ← edit:tiktok_hook_yellow / sale_price_reveal: nền vàng sọc, chữ bật
                 từng từ (word_pop), huy hiệu giá xoay (badge_circle), lia nhanh (whip).
- dreamy       ← edit:light_leak_dreamy: rò sáng ấm, pastel, chữ lấy nét (blur_in).
- magazine     ← edit:fashion_magazine / lux_bodoni_editorial: ảnh tràn màn hình,
                 tiêu đề tạp chí Playfair (tracking_in), trượt lớp (parallax_slide).
- clean_white  ← edit:framed_story / reels_clean_white: khung bo góc nền sáng,
                 tiêu đề 2 màu (two_tone), quét mềm (wipe_soft_up).
- polaroid     ← edit:retro_polaroid / story_diary: ảnh lấy liền trên giấy, chữ viết
                 tay (handwrite), nhúng trắng (dip_white), tiếng màn trập.
- latte        ← edit:aesthetic_latte / calm_morning: nền kem, khung vòm, chữ hiện
                 dần (char_fade), mở tròn (iris_rounded).

Nhạc nền và SFX: chỉ dùng các mục Mixkit (mk_*) trong thư viện – giấy phép miễn phí
dùng cho video, kể cả thương mại.
"""

import colorsys
import math
import subprocess
import tempfile
from dataclasses import dataclass
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageOps

W, H, FPS = 1080, 1920, 30
MAX_SECONDS = 20.0  # Reels 16–20 giây: đủ xem rõ mũi đan mà vẫn giữ người xem tới cuối
MIN_SECONDS = 16.0  # mẫu ít ảnh: kéo dài mỗi cảnh (tối đa MAX_SHOT) để video không quá ngắn
MAX_SHOT = 4.2
FONT_DIR = Path(__file__).parent / "fonts"

GOLD, GOLD_HI, GOLD_LO = (214, 183, 122), (244, 228, 184), (156, 122, 62)
INK, PAPER, MUTED = (28, 28, 30), (236, 232, 223), (141, 138, 131)
COCOA = (98, 60, 48)
YELLOW, RED, BLACK = (255, 214, 64), (226, 54, 64), (20, 20, 22)
SEPIA, CARD_WHITE, TERRACOTTA = (74, 52, 44), (252, 250, 246), (176, 82, 62)
CREAM, ESPRESSO, FOAM = (239, 227, 211), (78, 52, 40), (250, 244, 235)

# Thứ tự xoay vòng: xen kẽ kiểu sang/tối với kiểu tươi/sáng để Page không bị đơn điệu.
ROTATION = ["lux_gold", "sale_pop", "dreamy", "magazine", "clean_white", "polaroid", "latte", "kinetic"]
REMOTION_STYLES = {"kinetic", "story", "luxe"}  # dựng bằng Remotion (remotion_reel.py), không qua build() ở đây

STYLES = {
    "lux_gold": {
        "label": "Câu chuyện vàng (edit:lux_gold_story)",
        "shot": 3.4, "td": 0.7, "transition": "dip_gold", "grade": "luxury_gold",
        "vignette": 0.55, "grain": 3.5, "letterbox": True, "price_at": 1.0,
        "music": ["mk_475", "mk_695", "mk_493", "mk_105"],
        "sfx": {"price": "mk_3083"},
    },
    "sale_pop": {
        "label": "Sale nổi bật (edit:tiktok_hook_yellow + sale_price_reveal)",
        "shot": 2.6, "td": 0.35, "transition": "whip", "grade": "vivid",
        "price_at": 1.1,
        "music": ["mk_695", "mk_13", "mk_158", "mk_12"],
        "sfx": {"transition": "mk_1490", "price": "mk_2358"},
    },
    "dreamy": {
        "label": "Dịu dàng rò sáng (edit:light_leak_dreamy)",
        "shot": 3.4, "td": 0.9, "transition": "dreamy", "grade": "pastel",
        "vignette": 0.18, "grain": 2.5, "leaks": True, "price_at": 1.0,
        "music": ["mk_443", "mk_292", "mk_148", "mk_324"],
        "sfx": {"price": "mk_3060"},
    },
    "magazine": {
        "label": "Bìa tạp chí (edit:fashion_magazine)",
        "shot": 3.0, "td": 0.6, "transition": "parallax", "grade": "portra",
        "vignette": 0.2, "grain": 2.5, "price_at": 1.2,
        "music": ["mk_1000", "mk_288", "mk_1210", "mk_250"],
        "sfx": {"transition": "mk_1491"},
    },
    "clean_white": {
        "label": "Khung sáng sạch (edit:framed_story)",
        "shot": 3.0, "td": 0.5, "transition": "wipe_soft_up", "grade": "bright_airy",
        "price_at": 0.9,
        "music": ["mk_821", "mk_5", "mk_288", "mk_1000"],
        "sfx": {"transition": "mk_166"},
    },
    "polaroid": {
        "label": "Ảnh lấy liền (edit:retro_polaroid)",
        "shot": 3.0, "td": 0.5, "transition": "dip_white", "grade": "polaroid",
        "vignette": 0.25, "grain": 2.0, "price_at": 1.3,
        "music": ["mk_443", "mk_528", "mk_801", "mk_529"],
        "sfx": {"transition": "mk_1438"},
    },
    "latte": {
        "label": "Latte nhẹ nhàng (edit:aesthetic_latte)",
        "shot": 3.2, "td": 0.8, "transition": "iris", "grade": "latte",
        "vignette": 0.15, "grain": 1.5, "price_at": 1.1,
        "music": ["mk_528", "mk_234", "mk_33", "mk_1072"],
        "sfx": {"price": "mk_3060"},
    },
    "story": {
        "label": "Story Remotion (mở đầu ngay giây đầu, cắt cảnh 0,9s, giá bật, kêu gọi; ~11 giây)",
        "shot": 0.9, "td": 0.1, "transition": "cut", "grade": "vivid",
        "vignette": 0, "grain": 0, "letterbox": False, "price_at": 1.0,
        "music": ["mk_13", "mk_695", "mk_158", "mk_475"],
        "sfx": {"price": "mk_2358"},
    },
    "luxe": {
        "label": "Sang mịn Remotion (video tràn màn hình, hoà tan chậm, chữ có chân, không lấp lánh; ~13 giây)",
        "shot": 1.8, "td": 0.3, "transition": "dissolve", "grade": "none",
        "vignette": 0.3, "grain": 0, "letterbox": False, "price_at": 1.0,
        # 15 bản nhẹ, sang trong thư viện (dreamy, magazine, polaroid, latte, clean_white), đều đã chọn đoạn bắt đầu
        "music": ["mk_443", "mk_528", "mk_1000", "mk_288", "mk_292", "mk_148", "mk_324", "mk_1210", "mk_250",
                  "mk_821", "mk_801", "mk_529", "mk_234", "mk_33", "mk_1072"],
        "sfx": {"price": "mk_3060"},
    },
    "tiktok": {
        "label": "TikTok nhịp nhanh Remotion (cắt thẳng 0,5-1 giây đúng phách, chữ kiểu TikTok; 9-12 giây)",
        "shot": 0.8, "td": 0.0, "transition": "cut", "grade": "none",
        "vignette": 0, "grain": 0, "letterbox": False, "price_at": 1.0,
        # nhạc nhịp rõ, vui (cùng bộ với story/sale_pop) để điểm cắt cảnh bám phách
        "music": ["mk_13", "mk_695", "mk_158", "mk_475", "mk_12"],
        "sfx": {},
    },
    "kinetic": {
        "label": "Chữ động Remotion (spring, chuyển cảnh trượt/quét, nhãn giá bật)",
        "shot": 3.0, "td": 0.6, "transition": "dip_gold", "grade": "luxury_gold",
        "vignette": 0.3, "grain": 0, "letterbox": False, "price_at": 1.0,
        "music": ["mk_695", "mk_13", "mk_475", "mk_158"],
        "sfx": {"price": "mk_2358"},
    },
}

# Đoạn hay nhất của mỗi bài (giây, theo "from" của thư viện) và thời điểm đỉnh của SFX.
MUSIC_FROM = {
    "mk_475": 75, "mk_695": 106, "mk_493": 26, "mk_105": 96, "mk_821": 8, "mk_5": 117, "mk_288": 47,
    "mk_1000": 37, "mk_443": 17, "mk_292": 83, "mk_148": 1, "mk_324": 74, "mk_528": 32, "mk_801": 90,
    "mk_234": 5, "mk_1210": 20, "mk_13": 115, "mk_158": 50, "mk_12": 91, "mk_33": 7, "mk_250": 4,
    "mk_529": 56, "mk_1072": 63,
}
SFX_PEAK = {"mk_3083": 0.52, "mk_1490": 0.72, "mk_2358": 0.02, "mk_3060": 0.26, "mk_1491": 0.28,
            "mk_166": 0.28, "mk_1438": 0.1}
SFX_VOLUME = 0.55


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
    """Màu nhấn lấy từ sản phẩm (kiểu two_tone 'màu nhấn theo sản phẩm' của thư viện)."""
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


def audio_duration(data: bytes) -> float:
    """Độ dài (giây) của 1 file âm thanh/video, 0 nếu không đọc được."""
    with tempfile.NamedTemporaryFile() as f:
        f.write(data)
        f.flush()
        out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                              "-of", "csv=p=0", f.name], capture_output=True, text=True)
    try:
        return float(out.stdout.strip())
    except ValueError:
        return 0.0


# ---------------------------------------------------------------------------
# Màu (grade) – nhẹ tay để giữ đúng màu len
# ---------------------------------------------------------------------------

def grade(img: Image.Image, name: str) -> Image.Image:
    a = np.asarray(img.convert("RGB"), dtype=np.float32) / 255
    lum = a.mean(axis=2, keepdims=True)
    if name == "luxury_gold":
        a = a * np.array([1.03, 1.0, 0.95]) + np.array([0.012, 0.008, 0.0])
        a = 0.5 + (a - 0.5) * 1.06
    elif name == "bright_airy":
        a = a ** 0.9
        a = 0.5 + (a - 0.5) * 0.95 + np.array([0.0, 0.004, 0.012])
    elif name == "pastel":
        a = lum + (a - lum) * 0.9
        a = a * 0.94 + 0.06 + np.array([0.012, 0.0, 0.006])
    elif name == "vivid":
        a = lum + (a - lum) * 1.1
        a = 0.5 + (a - 0.5) * 1.05
    elif name == "portra":
        a = lum + (a - lum) * 0.95
        a = a * np.array([1.02, 1.0, 0.97]) * 0.97 + 0.025
    elif name == "polaroid":
        a = lum + (a - lum) * 0.9
        a = a * np.array([1.03, 1.0, 0.93]) * 0.92 + 0.05
    elif name == "latte":
        a = lum + (a - lum) * 0.9
        a = a * np.array([1.02, 1.0, 0.96]) * 0.96 + 0.03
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
    return wrap(text, fnt, max_width)


def headline_fit(text: str, name: str, size: int, weight: int | None, max_width: int,
                 max_lines: int = 2, min_size: int = 56):
    """Chọn cỡ chữ lớn nhất để tiêu đề nằm gọn trong max_lines dòng (không mất chữ)."""
    while True:
        fnt = font(name, size, weight)
        lines = two_lines(text, fnt, max_width)
        if (len(lines) <= max_lines and all(fnt.getlength(l) <= max_width for l in lines)) or size <= min_size:
            return fnt, lines[:max_lines] if size > min_size else lines
        size -= 6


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


def stack(lines: list[Image.Image], gap: float = 0.0, align: str = "center") -> Image.Image:
    w = max(l.width for l in lines)
    trims = [int(l.height * 0.18) for l in lines]
    h = sum(l.height - t for l, t in zip(lines, trims)) + int(gap * (len(lines) - 1))
    out = Image.new("RGBA", (w, h + trims[-1]), (0, 0, 0, 0))
    y = 0
    for l, t in zip(lines, trims):
        out.alpha_composite(l, ((w - l.width) // 2 if align == "center" else 0, y))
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


def rotated(sprite: Image.Image, angle: float) -> Image.Image:
    return sprite.rotate(angle, resample=Image.BICUBIC, expand=True)


def badge(price: str, color=RED, size: int = 270) -> Image.Image:
    """Huy hiệu tròn ghi giá (text:badge_circle)."""
    s = size * 2
    out = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(out)
    d.ellipse((8, 8, s - 8, s - 8), fill=color + (255,))
    d.ellipse((34, 34, s - 34, s - 34), outline=(255, 255, 255, 230), width=6)
    small = render_line("CHỈ", font("BeVietnamPro-Bold.ttf", 58), (255, 255, 255), tracking=6)
    big_f = font("BeVietnamPro-Black.ttf", 150)
    while big_f.getlength(price) > s * 0.7 and big_f.size > 70:
        big_f = font("BeVietnamPro-Black.ttf", big_f.size - 10)
    big = render_line(price, big_f, (255, 255, 255))
    txt = stack([small, big], -30)
    bb = txt.getbbox()
    txt = txt.crop(bb)
    out.alpha_composite(txt, ((s - txt.width) // 2, (s - txt.height) // 2 + 6))
    return out.resize((size, size), Image.LANCZOS)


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
    soft: int = 60            # độ mềm mép khi hiện dần (wipe)
    pulse: bool = False       # nhịp nhẹ theo beat sau khi hiện
    on_photo: bool = False    # nằm đè lên ảnh (tem giá), không tính khi chia khung ảnh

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
        elif self.effect in ("box_pop", "spin_pop") and p < 1:
            s = 0.82 + 0.18 * ease_back(p) if self.effect == "box_pop" else 0.4 + 0.6 * ease_back(p)
            sprite = sprite.resize((max(1, int(sprite.width * s)), max(1, int(sprite.height * s))), Image.BILINEAR)
            if self.effect == "spin_pop":
                sprite = sprite.rotate(-28 * (1 - ease_out(p)), resample=Image.BILINEAR)
            dy = (self.sprite.height - sprite.height) // 2
            alpha = clamp(p * 2.5)
        elif self.effect == "slide_up" and p < 1:
            dy = int(60 * (1 - ease_out(p)))
        elif self.effect == "wipe" and p < 1:
            # chữ hiện dần từ trái sang (handwrite / char_fade)
            x = np.arange(sprite.width, dtype=np.float32)
            edge = ease_in_out(p) * (sprite.width + self.soft)
            ramp = np.clip((edge - x) / self.soft, 0, 1)
            a = np.asarray(sprite.getchannel("A"), dtype=np.float32) * ramp[None, :]
            sprite = sprite.copy()
            sprite.putalpha(Image.fromarray(a.astype(np.uint8)))
            alpha = 1
        if self.pulse and p >= 1:
            s = 1 + 0.035 * max(0.0, math.sin((t - self.start - self.dur) * math.pi * 2 / 0.9))
            if s > 1.002:
                sprite = sprite.resize((int(sprite.width * s), int(sprite.height * s)), Image.BILINEAR)
                dy = (self.sprite.height - sprite.height) // 2
        if alpha < 1:
            sprite = sprite.copy()
            sprite.putalpha(sprite.getchannel("A").point(lambda v: int(v * alpha)))
        frame.paste(sprite, (int(self.x - sprite.width / 2 + dx), int(self.y + dy)), sprite)
        if self.blink and p > 0.3 and int(t / 0.8) % 2 == 0:
            bx, by, br = self.blink
            ImageDraw.Draw(frame).ellipse((bx - br, by - br, bx + br, by + br), fill=(229, 72, 77))


def left(sprite: Image.Image, x0: int) -> int:
    """Toạ độ tâm để sprite canh trái tại x0."""
    return x0 + sprite.width // 2


def word_pop(text: str, fnt, fill, max_width: int, top: int, start: float,
             stagger: float = 0.12, line_gap: float = 0.95) -> list[Overlay]:
    """Từng từ bật lên lần lượt (text:word_pop), canh giữa, tự ngắt dòng."""
    lines = two_lines(text, fnt, max_width)
    space = fnt.getlength(" ")
    asc, desc = fnt.getmetrics()
    out, k = [], 0
    for li, line in enumerate(lines):
        words = line.split()
        sprites = [render_line(w, fnt, fill) for w in words]
        pad = int(fnt.size * 0.3)
        widths = [fnt.getlength(w) for w in words]
        total = sum(widths) + space * (len(words) - 1)
        x = (W - total) / 2
        y = top + int(li * (asc + desc) * line_gap) - pad
        for s, wdt in zip(sprites, widths):
            out.append(Overlay(s, int(x + wdt / 2), y, start + k * stagger, "box_pop", 0.4))
            x += wdt + space
            k += 1
    return out


# ---------------------------------------------------------------------------
# Cảnh (ảnh trong khung + nền) và chuyển cảnh
# ---------------------------------------------------------------------------

@dataclass
class Shot:
    bg: Image.Image
    src: Image.Image | None
    box: tuple[int, int, int, int]
    mask: Image.Image | None
    push: bool
    card: Image.Image | None = None      # polaroid: cả tấm ảnh đã xoay, trôi nhẹ
    card_pos: tuple[int, int] = (0, 0)
    scrim: np.ndarray | None = None      # magazine: lớp tối trên/dưới cho chữ dễ đọc


def fit_box(img: Image.Image, top: int, max_w: int, max_h: int) -> tuple[int, int, int, int]:
    s = min(max_w / img.width, max_h / img.height)
    w, h = int(img.width * s), int(img.height * s)
    x0, y0 = (W - w) // 2, top + (max_h - h) // 2
    return x0, y0, x0 + w, y0 + h


def tinted_bg(photo: Image.Image, color, mix: float, blur: int = 50, noise: float = 0) -> Image.Image:
    bg = ImageOps.fit(photo, (W // 4, H // 4)).filter(ImageFilter.GaussianBlur(blur / 4)).resize((W, H), Image.BILINEAR)
    a = np.asarray(bg, dtype=np.float32) * (1 - mix) + np.array(color, np.float32) * mix
    if noise:
        rng = np.random.default_rng(3)
        n = rng.normal(0, noise, (H // 3, W // 3, 1)).astype(np.float32)
        n = np.asarray(Image.fromarray(np.clip(n[..., 0] + 128, 0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC),
                       dtype=np.float32)[..., None] - 128
        a = a + n
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def arch_mask(w: int, h: int) -> Image.Image:
    m = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(m)
    d.ellipse((0, 0, w - 1, w - 1), fill=255)
    d.rounded_rectangle((0, w // 2, w - 1, h - 1), 26, fill=255)
    return m


def photo_region(layers: list) -> tuple[int, int]:
    """Khoảng dọc trống giữa khối tiêu đề (trên) và khối giá/nút đặt hàng (dưới) để đặt ảnh to nhất có thể."""
    top, bottom = 430, 1470
    for layer in layers:
        if layer.on_photo:
            continue
        bbox = layer.sprite.getchannel("A").getbbox() if layer.sprite.mode == "RGBA" else None
        y0, y1 = (layer.y + bbox[1], layer.y + bbox[3]) if bbox else (layer.y, layer.y + layer.sprite.height)
        if y0 < H * 0.4:
            top = max(top, y1 + 44)
        elif y0 > H * 0.6:
            bottom = min(bottom, y0 - 40)
    return int(top), int(bottom)


def make_shot(photo: Image.Image, style: str, index: int, region: tuple[int, int] = (500, 1420)) -> Shot:
    photo = grade(photo, STYLES[style]["grade"])
    card, card_pos, scrim = None, (0, 0), None
    top, bottom = region
    rh = bottom - top
    if style == "lux_gold":
        bg = ImageOps.fit(photo, (W, H)).filter(ImageFilter.GaussianBlur(50))
        a = np.asarray(bg, dtype=np.float32) * 0.28
        yy, xx = np.mgrid[0:H, 0:W]
        glow = np.clip(1 - np.sqrt(((xx - W / 2) / 900) ** 2 + ((yy + 150) / 700) ** 2), 0, 1)
        a += glow[..., None] * np.array(GOLD) * 0.35
        bg = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
        box = fit_box(photo, top + 12, W - 110, rh - 34)
        mask = None
    elif style == "clean_white":
        bg = ImageOps.fit(photo, (W, H)).filter(ImageFilter.GaussianBlur(60))
        a = np.asarray(bg, dtype=np.float32) * 0.45 + 255 * 0.55
        bg = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
        box = fit_box(photo, top, W - 100, rh - 20)
        mask = rounded_mask(box, 40)
        shadow = Image.new("L", (W, H), 0)
        ImageDraw.Draw(shadow).rounded_rectangle((box[0], box[1] + 18, box[2], box[3] + 18), 40, fill=110)
        bg.paste((60, 50, 40), (0, 0), shadow.filter(ImageFilter.GaussianBlur(28)))
    elif style == "dreamy":
        bg = ImageOps.fit(photo, (W, H)).filter(ImageFilter.GaussianBlur(45))
        a = np.asarray(bg, dtype=np.float32) * 0.6 + np.array([255, 236, 228]) * 0.4
        bg = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
        box = fit_box(photo, top + 14, W - 130, rh - 28)
        mask = rounded_mask(box, 26)
        border = (box[0] - 14, box[1] - 14, box[2] + 14, box[3] + 14)
        ImageDraw.Draw(bg).rounded_rectangle(border, 34, fill=(255, 250, 246))
    elif style == "sale_pop":
        yy, xx = np.mgrid[0:H, 0:W]
        stripes = ((xx + yy) // 70) % 2 == 0
        a = np.where(stripes[..., None], np.array(YELLOW, np.float32), np.array((255, 224, 102), np.float32))
        bg = Image.fromarray(a.astype(np.uint8))
        box = fit_box(photo, top + 8, W - 140, rh - 34)
        mask = rounded_mask(box, 36)
        d = ImageDraw.Draw(bg)
        o = 8
        d.rounded_rectangle((box[0] - o + 18, box[1] - o + 18, box[2] + o + 18, box[3] + o + 18), 44, fill=BLACK)
        d.rounded_rectangle((box[0] - o, box[1] - o, box[2] + o, box[3] + o), 44, fill=BLACK)
    elif style == "magazine":
        # ảnh giữ trọn chiều ngang (không cắt mất sản phẩm), phần thừa trên/dưới là chính ảnh làm mờ
        bg = ImageOps.fit(photo, (W, H)).filter(ImageFilter.GaussianBlur(40))
        box = fit_box(photo, 0, W, H)
        mask = None
        yy = np.arange(H, dtype=np.float32)
        top = np.clip(1 - yy / 640, 0, 1) * 0.55
        bottom = np.clip((yy - 1050) / 870, 0, 1) ** 1.2 * 0.78
        scrim = (1 - np.maximum(top, bottom))[:, None, None].astype(np.float32)
    elif style == "polaroid":
        bg = tinted_bg(photo, (244, 236, 224), 0.88, noise=5)
        inner = fit_box(photo, 0, 800, rh - 34 - 160 - 20)
        pw, ph = inner[2] - inner[0], inner[3] - inner[1]
        side, foot = 34, 160
        c = Image.new("RGBA", (pw + side * 2, ph + side + foot), CARD_WHITE + (255,))
        c.paste(photo.resize((pw, ph), Image.LANCZOS), (side, side))
        note = render_line("handmade with love", font("DancingScript-VF.ttf", 58, 600), SEPIA)
        c.alpha_composite(note, ((c.width - note.width) // 2, ph + side + (foot - note.height) // 2))
        angle = [-3.0, 2.5, -1.5, 3.0][index % 4]
        c = rotated(c, angle)
        sh = Image.new("RGBA", (c.width + 80, c.height + 80), (0, 0, 0, 0))
        a = Image.new("L", sh.size, 0)
        a.paste(c.getchannel("A").point(lambda v: int(v * 0.35)), (40 + 10, 40 + 22))
        sh.putalpha(a.filter(ImageFilter.GaussianBlur(18)))
        sh.alpha_composite(c, (40, 40))
        card = sh
        card_pos = ((W - card.width) // 2, top - 40)
        box = (card_pos[0], card_pos[1], card_pos[0] + card.width, card_pos[1] + card.height)
        mask = None
    else:  # latte
        g = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]
        a = np.array(CREAM, np.float32) * (1 - g) + np.array((228, 210, 189), np.float32) * g
        tint = np.asarray(tinted_bg(photo, CREAM, 0.0, blur=80), dtype=np.float32)
        bg = Image.fromarray(np.clip(a * 0.9 + tint * 0.1, 0, 255).astype(np.uint8))
        box = fit_box(photo, top + 18, W - 200, rh - 36)
        mask = arch_mask(box[2] - box[0], box[3] - box[1])
        o = 18
        outline = arch_mask(box[2] - box[0] + o * 2, box[3] - box[1] + o * 2)
        ring = ImageChops.subtract(outline, outline.filter(ImageFilter.MinFilter(5)))
        bg.paste(ESPRESSO, (box[0] - o, box[1] - o), ring.point(lambda v: int(v * 0.55)))
    if card is not None:
        return Shot(bg, None, box, None, False, card, card_pos)
    bw, bh = box[2] - box[0], box[3] - box[1]
    src = ImageOps.fit(photo, (int(bw * 1.12), int(bh * 1.12)), Image.LANCZOS)
    return Shot(bg, src, box, mask, push=index % 2 == 0, scrim=scrim)


def rounded_mask(box, radius) -> Image.Image:
    m = Image.new("L", (box[2] - box[0], box[3] - box[1]), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, m.width - 1, m.height - 1), radius, fill=255)
    return m


def render_shot(shot: Shot, p: float, style: str) -> np.ndarray:
    """p = tiến độ trong cảnh (0..1). push_in_slow / pull_out_slow lên ảnh trong khung."""
    frame = shot.bg.copy()
    if shot.card is not None:
        # tấm ảnh lấy liền trôi nhẹ lên trên giấy
        dy = int(-26 * ease_in_out(p))
        dx = int(8 * math.sin(p * math.pi))
        frame.paste(shot.card, (shot.card_pos[0] + dx, shot.card_pos[1] + dy), shot.card)
        return np.asarray(frame, dtype=np.float32)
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
    a = np.asarray(frame, dtype=np.float32)
    if shot.scrim is not None:
        a = a * shot.scrim
    return a


_DIST = None


def _center_dist() -> np.ndarray:
    global _DIST
    if _DIST is None:
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        _DIST = np.sqrt((xx - W / 2) ** 2 + (yy - H * 0.5) ** 2)
    return _DIST


def _hblur(a: np.ndarray, k: int) -> np.ndarray:
    p = np.pad(a, ((0, 0), (k, k), (0, 0)), mode="edge")
    c = np.cumsum(p, axis=1, dtype=np.float32)
    c = np.concatenate([np.zeros((a.shape[0], 1, 3), np.float32), c], axis=1)
    return (c[:, 2 * k + 1:] - c[:, :-2 * k - 1]) / (2 * k + 1)


def transition(a: np.ndarray, b: np.ndarray, p: float, kind: str) -> np.ndarray:
    e = ease_in_out(p)
    if kind in ("dip_gold", "dip_white"):
        dip = np.array([196, 164, 104] if kind == "dip_gold" else [253, 251, 247], dtype=np.float32)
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
    if kind == "whip":
        e = ease_in_out(ease_in_out(p))
        off = int(W * e)
        out = np.empty_like(a)
        out[:, :W - off] = a[:, off:]
        out[:, W - off:] = b[:, :off]
        k = int(70 * math.sin(math.pi * p))
        return _hblur(out, k) if k > 2 else out
    if kind == "parallax":
        off_b = int(W * (1 - e))
        off_a = int(0.35 * W * e)
        out = np.empty_like(a)
        out[:, :W - off_a] = a[:, off_a:] * (1 - 0.35 * e)
        out[:, W - off_a:] = a[:, -1:] * (1 - 0.35 * e)
        out[:, off_b:] = b[:, :W - off_b]
        if 0 < off_b < W:
            s = max(0, off_b - 40)
            fade = np.linspace(1, 0.55, off_b - s, dtype=np.float32)[None, :, None]
            out[:, s:off_b] = out[:, s:off_b] * fade
        return out
    if kind == "iris":
        r = e * (math.hypot(W / 2, H / 2) + 60)
        m = np.clip((r - _center_dist()) / 50 + 0.5, 0, 1)[..., None]
        return a * (1 - m) + b * m
    return a * (1 - e) + b * e


# ---------------------------------------------------------------------------
# Hậu kỳ: rò sáng, vignette, hạt phim, letterbox
# ---------------------------------------------------------------------------

class Post:
    def __init__(self, style: str):
        cfg = STYLES[style]
        self.style = style
        self.letterbox = cfg.get("letterbox", False)
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        r = np.sqrt(((xx - W / 2) / (W * 0.75)) ** 2 + ((yy - H / 2) / (H * 0.75)) ** 2)
        strength = cfg.get("vignette", 0)
        self.vignette = (1 - strength * np.clip((r - 0.55) / 0.45, 0, 1))[..., None] if strength else None
        sigma = cfg.get("grain", 0)
        rng = np.random.default_rng(7)
        self.grain = [rng.normal(0, sigma, (H, W, 1)).astype(np.float32) for _ in range(6)] if sigma else None
        self.small = None
        if cfg.get("leaks"):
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
        if self.small is not None:
            l = self.leaks(t)
            a = 255 - (255 - a) * (255 - l) / 255
        if self.vignette is not None:
            a = a * self.vignette
        if self.grain is not None:
            a = a + self.grain[(n // 2) % len(self.grain)]
        if self.letterbox:
            a[:24] = 0
            a[-24:] = 0
        return a


# ---------------------------------------------------------------------------
# Lớp chữ theo từng phong cách
# ---------------------------------------------------------------------------

def overlays(style: str, headline: str, cta: str, price: str | None, brand: str,
             subline: str, accent) -> list[Overlay]:
    out: list[Overlay] = []
    pa = STYLES[style]["price_at"]
    if style == "lux_gold":
        kf = font("BeVietnamPro-SemiBold.ttf", 30)
        kick = brand.upper()

        def kicker(p=1.0):
            return render_line(kick, kf, GOLD, tracking=8 + 22 * (1 - p))
        k = kicker()
        out.append(Overlay(k, W // 2, 118, 0.15, "tracking_in", 1.1, redraw=kicker,
                           blink=(W // 2 - k.width // 2 - 4, 118 + k.height // 2 - 2, 7)))
        hf, hl = headline_fit(headline, "CormorantGaramond-VF.ttf", 100, 600, W - 140)
        lines = [render_line(l, hf, "gold") for l in hl]
        out.append(Overlay(stack(lines, -14), W // 2, 160, 0.35, "blur_in", 1.2))
        y = 1470
        if price:
            pf = font("BeVietnamPro-Bold.ttf", 72)

            def price_img(p=1.0):
                return render_line(price, pf, PAPER, tracking=4 + 30 * (1 - p))
            out.append(Overlay(price_img(), W // 2, y, pa, "tracking_in", 0.9, redraw=price_img))
            y += 90
        if subline:
            sf = font("BeVietnamPro-Medium.ttf", 26)
            out.append(Overlay(render_line(subline.upper(), sf, MUTED, tracking=3), W // 2, y, 1.3, "fade_up"))
        cf = font("BeVietnamPro-SemiBold.ttf", 40)
        out.append(Overlay(boxed(render_line(cta, cf, GOLD_HI), "outline", GOLD), W // 2, H - 300, 1.6, "fade_up"))
    elif style == "clean_white":
        kf = font("BeVietnamPro-Bold.ttf", 28)
        out.append(Overlay(boxed(render_line(brand.upper(), kf, (255, 255, 255), tracking=4), "pill", accent,
                                 pad=(30, 10)), W // 2, 120, 0.1, "box_pop", 0.5))
        hf, lines = headline_fit(headline, "BeVietnamPro-Bold.ttf", 86, None, W - 140, max_lines=3)
        words = headline.split()
        if len(lines) == 1 and len(words) > 2:
            cut = math.ceil(len(words) / 2)
            lines = [" ".join(words[:cut]), " ".join(words[cut:])]
        sprites = [render_line(l, hf, INK if i < len(lines) - 1 else accent) for i, l in enumerate(lines[:3])]
        out.append(Overlay(stack(sprites, -6), W // 2, 200, 0.3, "slide_up", 0.7))
        if price:
            pf = font("BeVietnamPro-Bold.ttf", 46)
            sf = font("BeVietnamPro-Medium.ttf", 26)
            tag = stack([render_line(price, pf, (255, 255, 255)), render_line(subline, sf, (255, 240, 232))], -4)
            out.append(Overlay(boxed(tag, "pill", accent, pad=(40, 16), radius=26), W // 2, 1500, pa, "slide_up", 0.6))
        cf = font("BeVietnamPro-Bold.ttf", 40)
        out.append(Overlay(boxed(render_line(cta, cf, (255, 255, 255)), "pill", INK, pad=(48, 22)),
                           W // 2, H - 290, 1.4, "box_pop", 0.55))
    elif style == "dreamy":
        kf = font("BeVietnamPro-SemiBold.ttf", 28)
        out.append(Overlay(render_line(brand.upper(), kf, COCOA, tracking=10), W // 2, 130, 0.2, "blur_in", 1.0))
        hf, hl = headline_fit(headline, "CormorantGaramond-Italic-VF.ttf", 100, 600, W - 140)
        lines = [render_line(l, hf, COCOA) for l in hl]
        out.append(Overlay(stack(lines, -14), W // 2, 180, 0.4, "blur_in", 1.4))
        if price:
            pf = font("BeVietnamPro-Bold.ttf", 64)
            out.append(Overlay(render_line(price, pf, COCOA), W // 2, 1490, pa, "blur_in", 1.0))
        cf = font("BeVietnamPro-SemiBold.ttf", 38)
        sub = render_line(subline, font("BeVietnamPro-Regular.ttf", 26), (255, 238, 228))
        plate = boxed(stack([render_line(cta, cf, (255, 255, 255)), sub], -2), "pill", COCOA, pad=(50, 20), radius=34)
        out.append(Overlay(plate, W // 2, H - 330, 1.5, "fade_up", 0.9))
    elif style == "sale_pop":
        kf = font("BeVietnamPro-Bold.ttf", 28)
        out.append(Overlay(boxed(render_line(brand.upper(), kf, YELLOW, tracking=3), "pill", BLACK, pad=(30, 10)),
                           W // 2, 96, 0.05, "box_pop", 0.45))
        hf, hl = headline_fit(headline, "BeVietnamPro-Black.ttf", 90, None, W - 120)
        out += word_pop(" ".join(hl), hf, BLACK, W - 120, 190, 0.25)
        if price:
            b = rotated(badge(price), 12)
            out.append(Overlay(b, W - 180, 1250, pa, "spin_pop", 0.55, on_photo=True))
        sf = font("BeVietnamPro-Bold.ttf", 32)
        out.append(Overlay(render_line(subline, sf, BLACK), W // 2, 1500, 1.3, "slide_up", 0.5))
        cf = font("BeVietnamPro-Black.ttf", 44)
        out.append(Overlay(boxed(render_line(cta, cf, YELLOW), "pill", BLACK, pad=(54, 24)),
                           W // 2, H - 330, 1.5, "box_pop", 0.5, pulse=True))
    elif style == "magazine":
        x0 = 70
        kf = font("BeVietnamPro-SemiBold.ttf", 28)
        k = render_line(brand.upper(), kf, (255, 255, 255), tracking=9)
        out.append(Overlay(k, W // 2, 78, 0.1, "fade_up", 0.6))
        mf = font("PlayfairDisplay-VF.ttf", 220, 900)
        while mf.getlength("HANDMADE") > W - 90:
            mf = font("PlayfairDisplay-VF.ttf", mf.size - 8, 900)

        def masthead(p=1.0):
            return render_line("HANDMADE", mf, (255, 255, 255), tracking=2 + 26 * (1 - p), shadow=8)
        out.append(Overlay(masthead(), W // 2, 105, 0.2, "tracking_in", 1.0, redraw=masthead))
        hf, hl = headline_fit(headline, "PlayfairDisplay-Italic-VF.ttf", 98, 600, W - 150)
        head = stack([render_line(l, hf, (255, 255, 255), shadow=10) for l in hl], -12, align="left")
        out.append(Overlay(head, left(head, x0 - 20), 1310 - head.height, 0.5, "fade_up", 0.9))
        if price:
            pf = font("BeVietnamPro-Black.ttf", 84)
            pr = render_line(price, pf, (255, 255, 255), shadow=8)
            bb = pr.getbbox()
            bar = Image.new("RGBA", (pr.width, pr.height + 22), (0, 0, 0, 0))
            bar.alpha_composite(pr, (0, 0))
            ImageDraw.Draw(bar).rectangle((bb[0], bb[3] + 8, bb[0] + 150, bb[3] + 18), fill=accent + (255,))
            out.append(Overlay(bar, left(bar, x0 - 26), 1290, pa, "fade_up", 0.7))
        sf = font("BeVietnamPro-Medium.ttf", 28)
        s = render_line(subline.upper(), sf, (236, 236, 236), tracking=2, shadow=6)
        out.append(Overlay(s, left(s, x0 - 8), 1440, 1.4, "fade_up", 0.6))
        cf = font("BeVietnamPro-Bold.ttf", 38)
        c = boxed(render_line(cta, cf, BLACK), "pill", (255, 255, 255), pad=(46, 20))
        out.append(Overlay(c, left(c, x0 - 4), H - 330, 1.6, "fade_up", 0.6))
    elif style == "polaroid":
        kf = font("BeVietnamPro-SemiBold.ttf", 26)
        out.append(Overlay(render_line(brand.upper(), kf, SEPIA, tracking=8), W // 2, 92, 0.1, "fade_up", 0.6))
        hf, hl = headline_fit(headline, "DancingScript-VF.ttf", 104, 700, W - 120)
        head = stack([render_line(l, hf, SEPIA) for l in hl], -30)
        out.append(Overlay(head, W // 2, 140, 0.3, "wipe", 1.6, soft=90))
        if price:
            pf = font("DancingScript-VF.ttf", 104, 700)
            out.append(Overlay(rotated(render_line(price, pf, TERRACOTTA), 4), W - 190, 1450, pa, "wipe", 0.8, soft=40,
                               on_photo=True))
        cf = font("BeVietnamPro-Bold.ttf", 36)
        sub = render_line(subline, font("BeVietnamPro-Regular.ttf", 24), (238, 226, 210))
        tape = boxed(stack([render_line(cta, cf, CARD_WHITE), sub], -2), "pill", SEPIA, pad=(48, 18), radius=20)
        out.append(Overlay(rotated(tape, -2), W // 2, H - 320, 1.7, "fade_up", 0.7))
    else:  # latte
        kf = font("BeVietnamPro-Medium.ttf", 26)
        out.append(Overlay(render_line(f"— {brand.upper()} —", kf, ESPRESSO, tracking=7), W // 2, 92, 0.1, "fade_up", 0.7))
        hf, hl = headline_fit(headline, "PlayfairDisplay-Italic-VF.ttf", 90, 500, W - 140)
        head = stack([render_line(l, hf, ESPRESSO) for l in hl], -14)
        out.append(Overlay(head, W // 2, 140, 0.3, "wipe", 1.5, soft=260))
        y = 1480
        if price:
            pf = font("BeVietnamPro-SemiBold.ttf", 66)  # số kiểu cũ của Playfair trông như "6ooK"
            out.append(Overlay(render_line(price, pf, ESPRESSO), W // 2, y, pa, "fade_up", 0.8))
            y += 100
        sf = font("BeVietnamPro-Regular.ttf", 28)
        out.append(Overlay(render_line(subline, sf, (118, 90, 74)), W // 2, y, 1.3, "fade_up", 0.7))
        cf = font("BeVietnamPro-SemiBold.ttf", 38)
        out.append(Overlay(boxed(render_line(cta, cf, FOAM), "pill", ESPRESSO, pad=(50, 22)),
                           W // 2, H - 290, 1.6, "fade_up", 0.7))
    return out


# ---------------------------------------------------------------------------
# Dựng video
# ---------------------------------------------------------------------------

def sfx_events(style: str, n_shots: int, step: float, td: float) -> list[tuple[str, float]]:
    """Các điểm chèn SFX: giữa mỗi lần chuyển cảnh và lúc giá hiện ra."""
    cfg, out = STYLES[style].get("sfx", {}), []
    if "transition" in cfg:
        for i in range(1, n_shots):
            out.append((cfg["transition"], i * step + td / 2))
    if "price" in cfg:
        out.append((cfg["price"], STYLES[style]["price_at"] + 0.15))
    return [(sid, max(0.0, t - SFX_PEAK.get(sid, 0.0))) for sid, t in out]


def build(images: list[bytes], style: str, headline: str, cta: str, out_path: Path,
          music: bytes | None = None, price: str | None = None,
          brand: str = "Phụ kiện len · Handmade",
          subline: str = "Hàng có sẵn · Giao trong ngày TP.HCM",
          music_start: float = 0.0, sfx: dict[str, bytes] | None = None) -> Path:
    import io
    if style not in STYLES:
        raise ValueError(f"Không có phong cách '{style}'. Chọn: {', '.join(STYLES)}")
    cfg = STYLES[style]
    photos = [ImageOps.exif_transpose(Image.open(io.BytesIO(b))).convert("RGB") for b in images]
    layers = overlays(style, headline, cta, price if price else None, brand, subline, accent_from(photos[0]))
    region = photo_region(layers)
    shots = [make_shot(p, style, i, region) for i, p in enumerate(photos)]
    shot_len, td = cfg["shot"], cfg["td"]
    if len(shots) == 1:
        shot_len = 6.0
    step = shot_len - td
    if step * len(shots) + td > MAX_SECONDS:
        step = (MAX_SECONDS - td) / len(shots)
        shot_len = step + td
    elif len(shots) > 1 and step * len(shots) + td < MIN_SECONDS:
        step = min((MIN_SECONDS - td) / len(shots), MAX_SHOT - td)
        shot_len = step + td
    total = step * len(shots) + td
    post = Post(style)
    n_frames = int(round(total * FPS))
    events = [(sid, t) for sid, t in sfx_events(style, len(shots), step, td) if sfx and sid in sfx]

    with tempfile.TemporaryDirectory() as tmp:
        cmd = ["ffmpeg", "-y", "-loglevel", "error",
               "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-"]
        if music:
            mpath = Path(tmp) / "music"
            mpath.write_bytes(music)
            cmd += ["-ss", f"{music_start:.2f}", "-stream_loop", "-1", "-i", str(mpath)]
            # loudnorm: bài nào cũng to đều nhau (khoảng -16 LUFS, chuẩn mạng xã hội)
            base = (f"[1:a]atrim=0:{total},asetpts=N/SR/TB,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,"
                    f"afade=t=in:d=0.4,afade=t=out:st={max(total - 1.8, 0)}:d=1.8[m]")
        else:
            cmd += ["-f", "lavfi", "-t", f"{total}", "-i", "anullsrc=r=48000:cl=stereo"]
            base = "[1:a]anull[m]"
        parts, labels = [base], ["[m]"]
        for k, (sid, t) in enumerate(events):
            spath = Path(tmp) / f"sfx{k}"
            spath.write_bytes(sfx[sid])
            cmd += ["-i", str(spath)]
            parts.append(f"[{2 + k}:a]adelay={int(t * 1000)}:all=1,volume={SFX_VOLUME}[s{k}]")
            labels.append(f"[s{k}]")
        if len(labels) > 1:
            parts.append("".join(labels) + f"amix=inputs={len(labels)}:normalize=0:duration=first[a]")
        else:
            parts[0] = parts[0][:-3] + "[a]"
        cmd += ["-filter_complex", ";".join(parts), "-map", "0:v", "-map", "[a]"]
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
