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


def new_session(model: str):
    """Phiên rembg không giữ vùng nhớ đệm của onnxruntime (nhập khi cần: rembg nặng, lỗi cài đặt không làm hỏng
    việc đăng bài). Mặc định onnxruntime giữ lại vùng nhớ lúc chạy: BiRefNet chiếm ~12 GB sau 1 ảnh, máy GitHub
    16 GB hết RAM khi dựng Reels sau đó (lượt làm bài 19/12 chết giữa chừng). Tắt đi: đỉnh ~7 GB, xong còn ~0.8 GB."""
    import onnxruntime as ort
    from rembg import new_session as rembg_session
    opts = ort.SessionOptions()
    opts.enable_cpu_mem_arena = False
    opts.enable_mem_pattern = False
    return rembg_session(model, sess_opts=opts)


def _get_session():
    global _session
    if _session is None:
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
PALE_CHROMA = 30.0  # khăn trong lòng quai sáng/tối khác khăn quanh hàng: nhận thêm vùng gần như không màu...
PALE_LIGHT = 0.5    # ...không tối hơn nửa độ sáng khăn quanh hàng...
PALE_FLAT = 12.0    # ...và phẳng (độ lệch sáng trong ô 7px; mặt khăn đo được ~7, len/khoen lon 20-40)
TOWEL_FLAT = 0.75   # mảng ≥75% điểm phẳng là mặt khăn (sọc len trắng túi xanh phối trắng chỉ 8%)
SURE_CHROMA = 25.0  # đậm màu hơn khăn từ mức này là thân hàng chắc chắn (len mint, hồng...)


def clear_loops(img: Image.Image, alpha: Image.Image) -> Image.Image:
    """Xoá lòng quai mà rembg nhận nhầm là hàng (thấy rõ nền khăn bên trong vòng quai).

    Ứng viên: mảng cùng màu nền khăn quanh hàng (hoặc gần như không màu và phẳng như mặt khăn), nằm lọt bên
    trong vật (không chạm viền ngoài), đủ rộng. Mảng phẳng như mặt khăn thì xoá luôn (khe giữa quai và miệng túi);
    còn lại chỉ xoá khi hình dạng giống lòng quai (smooth.product_holes không coi là phần thân, vd sọc len trắng)."""
    from scipy import ndimage
    import smooth
    a = np.asarray(alpha) > 128
    rgb = np.asarray(img.convert("RGB"), dtype=np.float32)
    ring = ndimage.binary_dilation(a, iterations=20) & ~ndimage.binary_dilation(a, iterations=5)
    if ring.sum() < 100:
        return alpha
    bg = np.median(rgb[ring], axis=0)
    diff = np.abs(rgb - bg).max(axis=2)
    like_bg = diff < LOOP_COLOR
    inner = ndimage.binary_erosion(a, iterations=3)
    if (like_bg & inner).sum() > LOOP_SHARE * inner.sum():
        return alpha  # hàng cùng tông với khăn (nón trắng, túi trắng...): không phân biệt được, giữ nguyên
    chroma = rgb.max(axis=2) - rgb.min(axis=2)
    lum = rgb.mean(axis=2)
    mean = ndimage.uniform_filter(lum, 7)
    flat = np.sqrt(np.maximum(ndimage.uniform_filter(lum * lum, 7) - mean * mean, 0)) < PALE_FLAT
    pale = (chroma < PALE_CHROMA) & (lum >= PALE_LIGHT * bg.mean()) & flat
    lab, n = ndimage.label(inner & ndimage.binary_opening(like_bg | pale, iterations=2))
    if not n:
        return alpha
    outside = ndimage.binary_dilation(~a, iterations=4)
    idx = np.arange(1, n + 1)
    sizes = ndimage.sum(np.ones_like(a), lab, index=idx)
    touch = ndimage.maximum(outside, lab, index=idx).astype(bool)
    big = (sizes >= LOOP_MIN * a.size) & ~touch
    towel_like = ndimage.mean(flat, lab, index=idx) >= TOWEL_FLAT
    towel = np.isin(lab, np.flatnonzero(big & towel_like) + 1)
    cand = np.isin(lab, np.flatnonzero(big & ~towel_like) + 1)
    if not (towel.any() or cand.any()):
        return alpha
    # chắc chắn là thân hàng: khác hẳn màu khăn, hoặc đậm màu hơn hẳn khăn
    dark = a & ((diff >= LOOP_LOOSE) | (chroma >= bg.max() - bg.min() + SURE_CHROMA))
    clear = np.zeros_like(a)
    if towel.any():
        # mặt khăn phẳng lọt giữa quai và miệng túi: là lòng quai dù bị quai + thân hàng bao gần kín (len có vân,
        # kể cả sọc len trắng, không lọt vào đây). Chỉ nới sang phần nhạt màu sát bên, không lan sang khoen lon
        t = ndimage.binary_dilation(towel, iterations=3) & a & ~dark
        t |= (like_bg | pale) & a & ~dark & ndimage.binary_dilation(t, iterations=max(2, int(0.01 * max(a.shape))))
        clear |= ndimage.binary_dilation(t, iterations=2) & a & ~dark
    if cand.any():
        cand = ndimage.binary_dilation(cand, iterations=3) & a & ~dark  # cả dải viền lòng quai
        body = smooth.product_holes(a & ~cand, body=HOLE_BODY, thin=None, tiny=False)
        c = cand & ~body
        if c.any():
            # mép lòng quai còn sót (mảnh nhỏ cùng màu khăn sát chỗ vừa xoá)
            c |= like_bg & a & ~body & ndimage.binary_dilation(c, iterations=max(2, int(0.02 * max(a.shape))))
            c = ndimage.binary_dilation(c, iterations=2) & a & ~body & ~dark
            # cả vùng sáng màu khăn bị bản quai bao quanh chứa chỗ vừa xoá (khăn chỗ sáng chỗ tối, viền trong quai)
            lab, n = ndimage.label(ndimage.binary_fill_holes(dark) & ~dark)
            if n:
                hit = np.unique(lab[c & (lab > 0)])
                c |= np.isin(lab, hit) & a & ~body
            c |= a & ~dark & ~body & ndimage.binary_dilation(c, iterations=max(2, int(0.015 * max(a.shape))))
            clear |= c
    if not clear.any():
        return alpha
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


def cutout(data: bytes, max_side: int = 1600, fill_holes: bool = False, robust: bool = False) -> Image.Image:
    """Ảnh RGBA đã tách nền, cắt sát vật thể.
    fill_holes=True: lấy lại khoen/quai bị làm gọn mất (smooth.attach_parts) và lấp lỗ len bị xoá nhầm
    (fill_yarn_holes), màu lấy thẳng từ ảnh gốc.
    robust=True: vùng hàng lấy từ 2 model (smooth.product_mask, như phần làm trơn ảnh và cảnh mở đầu Reels).
    1 model (isnet) từng xoá mất dải len xanh dưới đáy túi nắp lon 26/12 và sọc kem túi đỏ 25/12;
    2 model lệch nhau (ảnh khó) thì báo lỗi để bỏ ảnh này thay vì đăng ảnh hàng bị mất mảng."""
    img = ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert("RGB")
    img.thumbnail((max_side, max_side), Image.LANCZOS)
    if robust:
        import smooth
        info: dict = {}
        region = smooth.product_mask(img, info)
        if region is None:
            raise ValueError(info.get("skip", "tách nền không chắc"))
        alpha = Image.fromarray(region.astype(np.uint8) * 255)
        if alpha.size != img.size:
            alpha = alpha.resize(img.size, Image.NEAREST)
        alpha = alpha.filter(ImageFilter.GaussianBlur(1))
        out = img.convert("RGBA")
        out.putalpha(alpha)
    else:
        from rembg import remove
        out = remove(img, session=_get_session(), post_process_mask=True)
        alpha = out.getchannel("A")
    if fill_holes and not robust:
        import smooth
        alpha = Image.fromarray(smooth.attach_parts(np.asarray(alpha), smooth._raw_mask(img)))
        alpha = clear_loops(img, fill_yarn_holes(img, alpha))
        out = img.convert("RGBA")
        out.putalpha(alpha)
    box = alpha.point(lambda a: 255 if a > 24 else 0).getbbox()
    if not box:
        raise ValueError("không tìm thấy vật thể trong ảnh")
    cut = out.crop(box)
    contact = edge_contact(np.asarray(alpha) > 128)
    cut.info["contact"] = {k: round(c, 3) for k, c in contact.items()}
    cut.info["touches"] = [k for k, c in contact.items() if c > TOUCH_EDGE]
    return cut


TOUCH_EDGE = 0.02  # vật dính mép ảnh gốc quá 2% chiều dài cạnh = bị khung cắt (đo: ảnh sạch 0%; đầu vành nón cụt 4-9%)


def edge_contact(mask: np.ndarray) -> dict[str, float]:
    """Tỉ lệ chiều dài mỗi cạnh ảnh gốc mà vật thể chạm vào (vật bị khung cắt khi chụp sát): đem ghép vào nền
    hay làm ảnh nền trơn sẽ lộ đường cắt thẳng (từng làm cụt đầu vành nón trắng 20/12)."""
    edge = {"left": mask[:, :3], "right": mask[:, -3:], "top": mask[:3, :], "bottom": mask[-3:, :]}
    span = {"left": mask.shape[0], "right": mask.shape[0], "top": mask.shape[1], "bottom": mask.shape[1]}
    return {k: float(v.any(axis=0 if k in ("top", "bottom") else 1).sum()) / span[k] for k, v in edge.items()}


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
    cut = cutout(data, robust=True)
    scale = min(1600 / max(src_size), 1)
    check_mask(cut, (int(src_size[0] * scale), int(src_size[1] * scale)))
    if cut.info.get("touches"):
        raise ValueError(f"sản phẩm chạm mép ảnh gốc ({', '.join(cut.info['touches'])}), nền trơn sẽ lộ đường cắt")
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
