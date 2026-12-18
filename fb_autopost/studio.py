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


HOLE_BODY = 0.8  # ảnh ghép: lỗ bị thân hàng bao ≥80% vòng quanh mới lấp (lòng quai đo được ≤0.69 trên mặt nạ đã gọn)


def fill_yarn_holes(img: Image.Image, alpha: Image.Image) -> Image.Image:
    """Lấp các lỗ bên trong vật thể mà rembg xoá nhầm, vd sọc len trắng của túi chụp trên vải trắng.

    Vân len không phân biệt được với vân khăn, nên xét hình dạng (smooth.product_holes): lỗ bị thân hàng bao
    gần kín (sọc len) thì lấp bằng đúng điểm ảnh gốc; lòng quai (bên kia bản quai là nền) giữ trong suốt."""
    from scipy import ndimage
    import smooth
    fill = smooth.product_holes(np.asarray(alpha) > 128, body=HOLE_BODY, thin=None, tiny=False)
    if not fill.any():
        return alpha
    out = np.asarray(alpha).copy()
    out[ndimage.binary_dilation(fill, iterations=1)] = 255
    return Image.fromarray(out)


LOOP_COLOR = 22.0  # lòng quai bị rembg nhận nhầm là hàng: màu lệch nền khăn quanh hàng dưới mức này (RGB)
LOOP_MIN = 0.002   # và rộng từ 0.2% ảnh
LOOP_LOOSE = 90.0  # mức lệch màu để coi là thân hàng khi khoanh cả lòng quai
LOOP_SHARE = 0.06  # chỉ làm khi phần cùng màu khăn trong vật dưới 6% (nón be trên khăn trắng đo được 11%)


def clear_loops(img: Image.Image, alpha: Image.Image) -> Image.Image:
    """Xoá lòng quai mà rembg nhận nhầm là hàng (thấy rõ nền khăn bên trong vòng quai).

    Ứng viên: mảng cùng màu nền khăn quanh hàng, nằm lọt bên trong vật (không chạm viền ngoài), đủ rộng.
    Chỉ xoá khi hình dạng giống lòng quai (smooth.product_holes không coi là phần thân, vd sọc len trắng)."""
    from scipy import ndimage
    import smooth
    a = np.asarray(alpha) > 128
    rgb = np.asarray(img.convert("RGB"), dtype=np.float32)
    ring = ndimage.binary_dilation(a, iterations=20) & ~ndimage.binary_dilation(a, iterations=5)
    if ring.sum() < 100:
        return alpha
    bg = np.median(rgb[ring], axis=0)
    like_bg = np.abs(rgb - bg).max(axis=2) < LOOP_COLOR
    inner = ndimage.binary_erosion(a, iterations=3)
    if (like_bg & inner).sum() > LOOP_SHARE * inner.sum():
        return alpha  # hàng cùng tông với khăn (nón trắng, túi trắng...): không phân biệt được, giữ nguyên
    lab, n = ndimage.label(inner & ndimage.binary_opening(like_bg, iterations=2))
    if not n:
        return alpha
    outside = ndimage.binary_dilation(~a, iterations=4)
    sizes = ndimage.sum(np.ones_like(a), lab, index=np.arange(1, n + 1))
    touch = ndimage.maximum(outside, lab, index=np.arange(1, n + 1))
    cand = np.isin(lab, np.flatnonzero((sizes >= LOOP_MIN * a.size) & ~touch.astype(bool)) + 1)
    if not cand.any():
        return alpha
    dark = a & (np.abs(rgb - bg).max(axis=2) >= LOOP_LOOSE)  # chắc chắn là thân hàng (khác hẳn màu khăn)
    cand = ndimage.binary_dilation(cand, iterations=3) & a & ~dark  # cả dải viền lòng quai
    body = smooth.product_holes(a & ~cand, body=HOLE_BODY, thin=None, tiny=False)
    clear = cand & ~body
    if not clear.any():
        return alpha
    # mép lòng quai còn sót (mảnh nhỏ cùng màu khăn sát chỗ vừa xoá)
    clear |= like_bg & a & ~body & ndimage.binary_dilation(clear, iterations=max(2, int(0.02 * max(a.shape))))
    clear = ndimage.binary_dilation(clear, iterations=2) & a & ~body & ~dark
    # cả vùng sáng màu khăn bị bản quai bao quanh chứa chỗ vừa xoá (khăn chỗ sáng chỗ tối, viền trong quai)
    lab, n = ndimage.label(ndimage.binary_fill_holes(dark) & ~dark)
    if n:
        hit = np.unique(lab[clear & (lab > 0)])
        clear |= np.isin(lab, hit) & a & ~body
    clear |= a & ~dark & ~body & ndimage.binary_dilation(clear, iterations=max(2, int(0.015 * max(a.shape))))
    # đốm khăn vụn còn lơ lửng trong lòng quai (tách rời khỏi thân hàng) cũng bỏ
    zone = ndimage.binary_dilation(clear, iterations=max(2, int(0.02 * max(a.shape))))
    lab, n = ndimage.label(a & ~clear)
    if n > 1:
        sizes = ndimage.sum(np.ones_like(a), lab, index=np.arange(1, n + 1))
        inzone = ndimage.minimum(zone, lab, index=np.arange(1, n + 1)).astype(bool)
        clear |= np.isin(lab, np.flatnonzero((sizes < 0.0005 * a.size) & inzone) + 1)
    out = np.asarray(alpha).copy()
    out[clear] = 0
    return Image.fromarray(out)


def cutout(data: bytes, max_side: int = 1600, fill_holes: bool = False) -> Image.Image:
    """Ảnh RGBA đã tách nền, cắt sát vật thể.
    fill_holes=True: lấy lại khoen/quai bị làm gọn mất (smooth.attach_parts) và lấp lỗ len bị xoá nhầm
    (fill_yarn_holes), màu lấy thẳng từ ảnh gốc."""
    from rembg import remove
    img = ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert("RGB")
    img.thumbnail((max_side, max_side), Image.LANCZOS)
    out = remove(img, session=_get_session(), post_process_mask=True)
    alpha = out.getchannel("A")
    if fill_holes:
        import smooth
        alpha = Image.fromarray(smooth.attach_parts(np.asarray(alpha), smooth._raw_mask(img)))
        alpha = clear_loops(img, fill_yarn_holes(img, alpha))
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
