"""Ảnh nền trơn cho sản phẩm: tách nền bằng rembg rồi đặt túi lên nền màu nhẹ, có bóng đổ.

Chiếc túi giữ nguyên là ảnh thật (chỉ cắt ra khỏi nền cũ), không vẽ lại bằng AI, nên màu len,
mũi đan, nắp lon đúng như hàng khách nhận.
"""
from __future__ import annotations

import colorsys
import io

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

MODEL = "isnet-general-use"  # model tách nền tổng quát của rembg, cân bằng giữa độ nét viền và tốc độ CPU
SIZE = (1080, 1350)          # khung 4:5 như ảnh bài đăng Facebook
_session = None


def _get_session():
    global _session
    if _session is None:
        from rembg import new_session  # nhập khi cần: rembg nặng, lỗi cài đặt không làm hỏng việc đăng bài
        _session = new_session(MODEL)
    return _session


def fill_yarn_holes(img: Image.Image, alpha: Image.Image) -> Image.Image:
    """Lấp các lỗ bên trong vật thể mà rembg xoá nhầm, vd sọc len trắng của túi chụp trên vải trắng.

    Lỗ nào có vân len (gồ ghề gần như thân túi) thì lấp lại bằng đúng điểm ảnh gốc. Lỗ phẳng như
    nền cũ (lòng quai túi nhìn xuyên xuống vải) thì giữ trong suốt."""
    from scipy import ndimage
    a = np.asarray(alpha) > 128
    whole = ndimage.binary_fill_holes(a)
    lab, n = ndimage.label(whole & ~a)
    if not n:
        return alpha
    g = np.asarray(img.convert("L"), dtype=np.float32)
    mean = ndimage.uniform_filter(g, 5)
    rough = np.sqrt(np.maximum(ndimage.uniform_filter(g * g, 5) - mean * mean, 0))
    outside = ~ndimage.binary_dilation(whole, iterations=8)
    inside = ndimage.binary_erosion(a, iterations=4)
    if not outside.any() or not inside.any():
        return alpha
    bg_rough, obj_rough = float(np.median(rough[outside])), float(np.median(rough[inside]))
    out = np.asarray(alpha).copy()
    for i in range(1, n + 1):
        hole = lab == i
        core = ndimage.binary_erosion(hole, iterations=3)  # bỏ viền lỗ (chỗ giáp len luôn gồ ghề)
        if core.sum() < 20:
            continue
        r = float(np.median(rough[core]))
        if r > 2 * bg_rough and r > 0.4 * obj_rough:
            out[ndimage.binary_dilation(hole, iterations=1)] = 255
    return Image.fromarray(out)


def cutout(data: bytes, max_side: int = 1600, fill_holes: bool = False) -> Image.Image:
    """Ảnh RGBA đã tách nền, cắt sát vật thể.
    fill_holes=True: lấp lỗ len bị xoá nhầm (fill_yarn_holes), màu lấy thẳng từ ảnh gốc."""
    from rembg import remove
    img = ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert("RGB")
    img.thumbnail((max_side, max_side), Image.LANCZOS)
    out = remove(img, session=_get_session(), post_process_mask=True)
    alpha = out.getchannel("A")
    if fill_holes:
        alpha = fill_yarn_holes(img, alpha)
        out = img.convert("RGBA")
        out.putalpha(alpha)
    box = alpha.point(lambda a: 255 if a > 24 else 0).getbbox()
    if not box:
        raise ValueError("không tìm thấy vật thể trong ảnh")
    cut = out.crop(box)
    # Các cạnh ảnh gốc mà vật thể chạm vào (túi bị cắt mép khi chụp sát): ghép vào nền sẽ lộ đường cắt thẳng
    a = np.asarray(alpha) > 128
    edge = {"left": a[:, :3], "right": a[:, -3:], "top": a[:3, :], "bottom": a[-3:, :]}
    span = {"left": a.shape[0], "right": a.shape[0], "top": a.shape[1], "bottom": a.shape[1]}
    cut.info["touches"] = [k for k, v in edge.items() if v.any(axis=0 if k in ("top", "bottom") else 1).sum() > 0.12 * span[k]]
    return cut


def check_mask(cut: Image.Image, source_size: tuple[int, int]) -> None:
    """Loại kết quả tách nền hỏng: vật thể quá nhỏ (tách nhầm chi tiết) hoặc gần như cả ảnh (không tách được)."""
    alpha = np.asarray(cut.getchannel("A"), dtype=np.float32) / 255
    area = alpha.sum() / (source_size[0] * source_size[1])
    if area < 0.04:
        raise ValueError(f"vật thể tách ra quá nhỏ ({area:.0%} ảnh)")
    if area > 0.93:
        raise ValueError("không tách được nền (gần như cả ảnh)")


def _pastel(accent: tuple[int, int, int]) -> tuple[tuple[int, int, int], tuple[int, int, int]]:
    """Hai màu nền nhạt cùng tông với túi (trên sáng hơn, dưới đậm hơn một chút)."""
    h, _, s = colorsys.rgb_to_hls(*(c / 255 for c in accent))
    top = colorsys.hls_to_rgb(h, 0.95, min(s, 0.45))
    bottom = colorsys.hls_to_rgb(h, 0.86, min(s, 0.35))
    return tuple(int(c * 255) for c in top), tuple(int(c * 255) for c in bottom)


def studio_image(data: bytes, accent: tuple[int, int, int] | None = None, size: tuple[int, int] = SIZE,
                 quality: int = 92) -> bytes:
    """JPEG khung 4:5: túi thật trên nền màu nhẹ cùng tông, bóng đổ mềm dưới đáy."""
    src = Image.open(io.BytesIO(data))
    src_size = ImageOps.exif_transpose(src).size
    cut = cutout(data)
    scale = min(1600 / max(src_size), 1)
    check_mask(cut, (int(src_size[0] * scale), int(src_size[1] * scale)))
    if accent is None:
        import stylelab
        accent = stylelab.accent_from(cut.convert("RGB"))
    top, bottom = _pastel(accent)

    w, h = size
    ramp = np.linspace(0, 1, h)[:, None, None]
    bg = (np.array(top) * (1 - ramp) + np.array(bottom) * ramp) * np.ones((1, w, 1))
    canvas = Image.fromarray(bg.astype(np.uint8), "RGB")

    # Túi chiếm tối đa 78% chiều ngang, 70% chiều cao, đặt hơi cao hơn giữa để chừa chỗ cho bóng
    fit = min(w * 0.78 / cut.width, h * 0.70 / cut.height)
    obj = cut.resize((max(1, int(cut.width * fit)), max(1, int(cut.height * fit))), Image.LANCZOS)
    x = (w - obj.width) // 2
    y = int(h * 0.47 - obj.height / 2)

    # Bóng tiếp đất: hình elip mờ dưới đáy túi
    shadow = Image.new("L", size, 0)
    sw, sh = int(obj.width * 0.8), max(18, int(obj.height * 0.06))
    ImageDraw.Draw(shadow).ellipse(
        [(w - sw) // 2, y + obj.height - sh // 2, (w + sw) // 2, y + obj.height + sh // 2], fill=110)
    shadow = shadow.filter(ImageFilter.GaussianBlur(28))
    # Bóng mềm theo dáng túi, lệch xuống dưới
    soft = Image.new("L", size, 0)
    soft.paste(obj.getchannel("A").point(lambda a: a * 0.35), (x + 10, y + 26))
    soft = soft.filter(ImageFilter.GaussianBlur(34))
    dark = Image.new("RGB", size, tuple(int(c * 0.55) for c in bottom))
    canvas = Image.composite(dark, canvas, shadow)
    canvas = Image.composite(dark, canvas, soft)

    canvas.paste(obj, (x, y), obj)
    out = io.BytesIO()
    canvas.save(out, "JPEG", quality=quality)
    return out.getvalue()
