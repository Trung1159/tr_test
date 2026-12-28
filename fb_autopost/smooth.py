"""Làm trơn nền khăn/nệm trong ảnh chụp sản phẩm, giữ nguyên điểm ảnh sản phẩm.

Shop chụp phần lớn ảnh trên khăn hoặc nệm: vân vải, nếp nhăn, hoa văn làm ảnh rối. Bước này:
1. Tách sản phẩm bằng rembg, 2 model (isnet như ảnh ghép nền + BiRefNet), giữ mọi chỗ một model coi là hàng;
   model 2 cho kết quả khác khi lật ảnh (ảnh cận cảnh khó) thì giữ nguyên ảnh; riêng mảng lệch là lòng quai
   thấy khăn (chỉ 1 chiều ảnh lấp kín) thì không tính lệch mà làm trơn luôn.
2. Mọi chỗ nằm trong viền sản phẩm (kể cả sọc len trắng rembg hay xoá nhầm) giữ nguyên ảnh gốc. Lòng quai
   thấy khăn thì làm trơn, kể cả khi model 1 lấp kín lòng quai mà model 2 chắc chắn là nền.
3. Phần nền còn lại thay bằng chính nền đó làm mờ thật mạnh (chỉ lấy điểm ảnh nền, không lem màu
   sản phẩm): giữ màu vải và hướng sáng của ảnh thật, mất vân vải và nếp nhăn.
   Nền hoa văn rối (nhiều màu) được giảm bớt màu để thành 1 tông nhẹ.
4. Thêm bóng mềm sát dưới sản phẩm và hạt ảnh rất nhẹ để ảnh vẫn như chụp thật.
Tách nền không đáng tin (vật quá nhỏ / gần kín ảnh) thì giữ nguyên ảnh.
"""
from __future__ import annotations

import numpy as np
from PIL import Image, ImageFilter

WORK = 640            # cạnh dài (px) khi ước lượng nền trơn: mờ mạnh nên làm ở ảnh nhỏ cho nhanh
BLUR = 0.07           # độ mờ nền, theo cạnh dài
BUSY_CHROMA = 9.0     # độ lệch màu nền (sau khi mờ vừa) trên mức này = nền hoa văn rối
BUSY_KEEP = 0.35      # nền rối: chỉ giữ 35% độ màu
GRAIN = 1.6
SURE = 0.45           # mặt nạ thô từ mức này trở lên = chắc chắn là sản phẩm
MAYBE = 0.12          # từ mức này = có thể là sản phẩm (khoen kim loại, quai trắng): cũng giữ nguyên
MAIN_PART = 0.002     # mảng sản phẩm chính: từ 0.2% ảnh trở lên
NEAR = 0.02           # mảnh nhỏ cách vật chính trong 2% cạnh ảnh vẫn tính là sản phẩm
BAND = 4              # vùng chuyển tiếp bình thường ở viền (px, ảnh tách nền ≤1600px)
UNSURE_MAX = 0.03     # phần "không chắc" xa viền vượt 3% diện tích hàng = tách nền không tin được → giữ ảnh gốc
HOLE_TINY = 0.001     # lỗ nhỏ hơn 0.1% ảnh: giữ nguyên (khe len)
HOLE_RING = 0.08      # vòng xét quanh lỗ: 8% cạnh dài (rộng hơn bản quai)
HOLE_BODY = 0.9       # lỗ bị thân hàng bao ≥90% vòng quanh → giữ nguyên
HOLE_THIN = 0.035     # lỗ mảnh (bề dày ≤3.5% cạnh dài) như sọc len trắng rembg xoá nhầm → giữ nguyên
MIN_AREA, MAX_AREA = 0.03, 0.9
ENABLED = True        # config.json "smooth_background": false để tắt
ODD_COLOR = 40.0      # mảng "nền" tách rời khỏi nền chính, màu lệch mọi màu nền chính từ mức này (RGB) = phần hàng
ODD_MIN = 0.002       # (lòng túi tối lộ ra ở góc ảnh...) từ 0.2% ảnh trở lên: giữ nguyên, không làm trơn
ODD_RARE = 0.05       # "màu lệch" = dưới 5% nền chính có màu gần như thế (mảng hoa văn nệm tách rời thì vẫn làm trơn)
CLEAR_BG = MAYBE      # model 2 chấm dưới mức này trên cả ảnh thường lẫn ảnh lật = chắc là nền
DROP_MIN = 0.0005     # mảng khăn chỉ model 1 thấy, nằm kín trong hàng, từ 0.05% ảnh (vd khăn trong khoen)
FLAT = 3.0            # độ lệch sáng cục bộ (cửa sổ 7px) dưới mức này = phẳng lì: nền đã làm trơn ~1, len ≥9
SECOND_MODEL = "birefnet-general-lite"  # model tách nền thứ 2: tách sạch hàng trắng trên khăn sáng màu
FLIP_IOU = 0.97       # model 2 trên ảnh lật ngang lệch quá 3% so với ảnh thường = ảnh khó (cận cảnh len
                      # kín khung, model đoán bừa từng mảng) → giữ ảnh gốc. Đo: ảnh tách đúng ≥0.997, hỏng ≤0.91
                      # (không tính mảng lệch là lòng quai thấy khăn, xem flip_loops)
LOOP_MIN = 0.002      # mảng lòng quai chỉ 1 chiều ảnh coi là hàng: từ 0.2% ảnh trở lên mới xét
_second = None


def _gauss(a: np.ndarray, sigma: float) -> np.ndarray:
    from scipy import ndimage
    if a.ndim == 3:
        return np.stack([ndimage.gaussian_filter(a[..., c], sigma) for c in range(a.shape[2])], axis=2)
    return ndimage.gaussian_filter(a, sigma)


ATTACH = 0.2          # ảnh ghép: điểm có mặt nạ thô từ mức này, nhô xa khỏi viền = khoen/quai bị làm gọn mất
ATTACH_MIN = 0.0001   # mảnh nhô ra từ 0.01% ảnh trở lên mới tính (bỏ sợi lông khăn lẻ)
ATTACH_THICK = 0.03   # và dày không quá 3% cạnh dài (khoen, xích, đầu quai); mảng dày hơn là nền


def _raw_mask(img: Image.Image) -> np.ndarray:
    """Mặt nạ thô của rembg (0..1, chưa làm gọn) ở cỡ ≤1600px."""
    from rembg import remove
    import studio
    small = img.copy()
    small.thumbnail((1600, 1600), Image.LANCZOS)
    mask = remove(small, session=studio._get_session(), post_process_mask=False, only_mask=True)
    return np.asarray(mask.convert("L"), dtype=np.float32) / 255


def _second_masks(img: Image.Image) -> tuple[np.ndarray, np.ndarray]:
    """Mặt nạ thô của model 2 trên ảnh thường và ảnh lật ngang (đã lật lại), cùng cỡ với _raw_mask."""
    from PIL import ImageOps
    from rembg import remove
    import studio
    global _second
    if _second is None:
        _second = studio.new_session(SECOND_MODEL)
    small = img.copy()
    small.thumbnail((1600, 1600), Image.LANCZOS)

    def mask(im: Image.Image) -> np.ndarray:
        m = remove(im, session=_second, post_process_mask=False, only_mask=True)
        return np.asarray(m.convert("L"), dtype=np.float32) / 255

    return mask(small), mask(ImageOps.mirror(small))[:, ::-1]


def product_mask(img: Image.Image, info: dict | None = None) -> np.ndarray | None:
    """Vùng sản phẩm từ 2 model tách nền (cỡ ≤1600px); None nếu không đáng tin (lý do ghi vào info["skip"]).

    Model 1 (isnet) hay bỏ sót len trắng trên khăn sáng màu mà vẫn rất "chắc" (từng xoá mất vành nón trắng),
    model 2 (BiRefNet) tách các ảnh đó sạch. Lấy hợp của cả hai (chỗ nào một model coi là hàng thì giữ),
    và chỉ tin khi model 2 cho cùng kết quả trên ảnh lật ngang: ảnh cận cảnh len kín khung thì cả hai model
    đều đoán sai từng mảng len, và đoán khác nhau khi lật ảnh."""
    from scipy import ndimage
    info = {} if info is None else info
    b, flipped = _second_masks(img)
    sb, sf = b >= SURE, flipped >= SURE
    small = img.copy()
    small.thumbnail((1600, 1600), Image.LANCZOS)
    rgb = np.asarray(small.convert("RGB"), dtype=np.float32)
    loop = flip_loops(sb, sf, rgb) if rgb.shape[:2] == sb.shape else np.zeros_like(sb)
    agree = float((sb & sf & ~loop).sum()) / max(float(((sb | sf) & ~loop).sum()), 1.0)
    if agree < FLIP_IOU:
        info["skip"] = f"ảnh khó tách nền (lật ảnh lệch {1 - agree:.0%})"
        return None
    first = _raw_mask(img)
    region = product_region(np.maximum(first, np.maximum(b, flipped)))
    if region is None:
        info["skip"] = "tách nền không chắc"
        return None
    region = drop_one_model_bg(region, first, b, flipped, rgb)
    if loop.any():  # bỏ cả dải chuyển tiếp sát quai (chỉ 1 chiều ảnh chắc là hàng); quai, thân túi giữ nguyên
        region &= ~ndimage.binary_dilation(loop, iterations=BAND + 2, mask=region & ~(sb & sf))
    return keep_odd_parts(rgb, region)


def flip_loops(sb: np.ndarray, sf: np.ndarray, rgb: np.ndarray) -> np.ndarray:
    """Lòng quai thấy khăn mà model 2 chỉ coi là hàng ở 1 chiều ảnh (ảnh thường hoặc ảnh lật), bool.

    Vd túi xanh navy 29/12: model 2 trên ảnh thường lấp kín khoảng khăn giữa quai và đáy túi, trên ảnh lật
    thì đúng là nền; mảng lệch này một mình làm ảnh lật lệch 3% nên cả ảnh bị giữ nền khăn. Chỉ tính là lòng
    quai khi mảng lệch: là lỗ kín của mặt nạ chiều kia, đủ lớn và không mảnh (sọc len), không bị thân hàng
    bao gần kín (sọc trắng giữa thân túi thì giữ), và cùng màu nền khăn chính (lòng túi tối thì không phải)."""
    from scipy import ndimage
    out = np.zeros_like(sb, dtype=bool)
    bg, n = ndimage.label(~(sb | sf))
    if not n:
        return out
    sizes = ndimage.sum(np.ones(sb.shape), bg, index=np.arange(1, n + 1))
    ref = rgb[bg == int(np.argmax(sizes)) + 1][::7]  # màu nền khăn chính
    k = max(3, int(HOLE_RING * max(sb.shape)))
    for a, other in ((sb, sf), (sf, sb)):
        holes = ndimage.binary_fill_holes(other) & ~other
        lab, _ = ndimage.label(a & ~other)
        for i, sl in enumerate(ndimage.find_objects(lab), start=1):
            if sl is None:
                continue
            part = lab[sl] == i
            if part.sum() < LOOP_MIN * sb.size or holes[sl][part].mean() < 0.95:
                continue
            if 2 * ndimage.distance_transform_edt(np.pad(part, 1)).max() <= HOLE_THIN * max(sb.shape):
                continue
            y0, x0 = max(sl[0].start - k, 0), max(sl[1].start - k, 0)
            box = (slice(y0, sl[0].stop + k), slice(x0, sl[1].stop + k))
            pb = lab[box] == i
            ring = (ndimage.distance_transform_edt(~pb) <= k) & ~pb
            if other[box][ring].mean() >= HOLE_BODY:
                continue
            color = np.median(rgb[sl][part], axis=0)
            if (np.abs(ref - color).max(axis=1) < ODD_COLOR).mean() < ODD_RARE:
                continue
            out[sl] |= part
    return out


def drop_one_model_bg(region: np.ndarray, first: np.ndarray, b: np.ndarray, flipped: np.ndarray,
                      rgb: np.ndarray | None = None) -> np.ndarray:
    """Bỏ khỏi vùng hàng các mảng khăn chỉ model 1 (isnet) coi là hàng, vd khăn trong lòng quai.

    isnet hay lấp kín lòng quai và khe giữa quai với miệng túi (chấm 0.8–0.9), làm trơn sẽ chừa lại mảng khăn
    có viền răng cưa, cảnh mở đầu Reels thì dính mảng khăn trắng trên nền tối. Chỉ bỏ mảng model 1 chấm là hàng
    mà model 2 chắc là nền trên cả ảnh thường lẫn ảnh lật, có lõi dày hơn dải viền, đủ lớn, nằm kín trong hàng
    (không chạm nền chính: viền ngoài giữ như cũ) và không bị thân hàng bao gần kín (sọc len trắng giữa thân túi
    thì giữ: nghi ngờ là giữ). Lỗ đã lấp vì cả 2 model cùng
    xoá nhầm (product_holes) không đụng tới. Dải chuyển tiếp sát quai và đốm khăn vụn còn sót cũng bỏ theo.
    rgb (cùng cỡ mặt nạ): chỗ phẳng lì không có vân (nền đã làm trơn, vd cảnh mở đầu Reels tách từ ảnh đã làm
    trơn: khe hẹp giữa quai và thân túi model 2 chỉ chấm 0.2–0.4) mà model 2 không chắc là hàng cũng tính là nền."""
    from scipy import ndimage
    sure = (b >= SURE) | (flipped >= SURE)
    clear = region & (first >= MAYBE) & (b < CLEAR_BG) & (flipped < CLEAR_BG)
    if rgb is not None and rgb.shape[:2] == region.shape:  # phẳng lì và không model nào chắc là hàng
        lum = rgb.mean(axis=2)
        mean = ndimage.uniform_filter(lum, 7)
        flat = np.sqrt(np.maximum(ndimage.uniform_filter(lum * lum, 7) - mean * mean, 0)) < FLAT
        clear |= region & flat & ~sure & (first < SURE)
    lab, _ = ndimage.label(clear)
    cores = np.unique(lab[ndimage.binary_opening(clear, iterations=BAND)])
    # Viền ngoài (mảng chạm nền chính) giữ như cũ: thà sót chút nền còn hơn gọt mất lông len ở mép
    bg, n = ndimage.label(~region)
    sizes = ndimage.sum(np.ones(region.shape), bg, index=np.arange(1, n + 1)) if n else np.zeros(1)
    outer = bg == int(np.argmax(sizes)) + 1 if n else np.zeros_like(region, dtype=bool)
    k = max(3, int(HOLE_RING * max(region.shape)))
    drop = np.zeros_like(region, dtype=bool)
    for i, sl in enumerate(ndimage.find_objects(lab), start=1):
        if sl is None or i not in cores or (lab[sl] == i).sum() < DROP_MIN * region.size:
            continue
        y0, x0 = max(sl[0].start - k, 0), max(sl[1].start - k, 0)
        box = (slice(y0, sl[0].stop + k), slice(x0, sl[1].stop + k))
        part = lab[box] == i
        if (ndimage.binary_dilation(part, iterations=2) & outer[box]).any():
            continue
        ring = (ndimage.distance_transform_edt(~part) <= k) & ~part
        if sure[box][ring].mean() < HOLE_BODY:
            drop[box] |= part
    if not drop.any():
        return region
    drop = ndimage.binary_dilation(drop, iterations=BAND + 2, mask=region & ~sure)
    rest, _ = ndimage.label(region & ~drop)  # đốm vụn tách rời còn sót giữa mảng vừa bỏ
    idx = np.unique(rest[ndimage.binary_dilation(drop, iterations=2) & (rest > 0)])
    if idx.size:
        sizes = ndimage.sum(np.ones(region.shape), rest, index=idx)
        drop |= np.isin(rest, idx[sizes < HOLE_TINY * region.size])
    return region & ~drop


def keep_odd_parts(rgb: np.ndarray, region: np.ndarray) -> np.ndarray:
    """Thêm vào vùng hàng các mảng "nền" tách rời khỏi nền chính mà màu khác hẳn nền chính.

    Vd lòng túi lót đỏ sẫm lộ ra ở góc ảnh: cả 2 model coi là nền, không bị hàng bao kín nên phép lấp lỗ
    không giữ được, làm trơn sẽ thành vệt tối loang. Lòng quai thấy khăn (cùng màu nền chính) vẫn làm trơn."""
    from scipy import ndimage
    lab, n = ndimage.label(~region)
    if n < 2:
        return region
    idx = np.arange(1, n + 1)
    sizes = ndimage.sum(np.ones(region.shape), lab, index=idx)
    main = int(np.argmax(sizes)) + 1
    ref = rgb[lab == main][::7]  # màu của nền chính (nệm hoa văn có nhiều màu: so với mọi màu, không chỉ màu giữa)
    out = region.copy()
    for i in idx[(sizes >= ODD_MIN * region.size) & (idx != main)]:
        part = lab == i
        color = np.median(rgb[part], axis=0)
        if (np.abs(ref - color).max(axis=1) < ODD_COLOR).mean() < ODD_RARE:
            out |= part
    return out


def product_region(raw: np.ndarray) -> np.ndarray | None:
    """Vùng sản phẩm (bool) từ mặt nạ thô; None nếu tách nền không đáng tin.

    Mặt nạ đã làm gọn của rembg xoá mất khoen kim loại, quai trắng trên nền trắng (rembg chỉ chấm 0.2–0.6).
    Ở đây mọi chỗ có dấu hiệu là sản phẩm, sát vật chính, đều được giữ: thà sót chút nền cũ còn hơn mất
    chi tiết hàng. Nếu phần "không chắc" (xa viền) quá nhiều, như nệm hoa văn bị lẫn vào quai,
    thì không làm trơn ảnh đó."""
    from scipy import ndimage
    core = raw > MAYBE
    lab, n = ndimage.label(core)
    if not n:
        return None
    sizes = ndimage.sum(core, lab, index=np.arange(1, n + 1))
    main = np.isin(lab, np.flatnonzero(sizes >= MAIN_PART * core.size) + 1)
    if not main.any():
        return None
    near = ndimage.binary_dilation(main, iterations=max(2, int(NEAR * max(raw.shape))))
    keep = main | (core & near)  # mảnh nhỏ sát vật chính (khoen, đầu quai) vẫn là sản phẩm; đốm lẻ xa thì bỏ
    unsure = keep & ~ndimage.binary_dilation(raw >= SURE, iterations=BAND)
    if unsure.sum() > UNSURE_MAX * keep.sum():
        return None
    # Lỗ bên trong: lòng quai (rộng, thấy nền, viền quanh có cả nền ngoài) thì làm trơn; lỗ nhỏ, lỗ mảnh
    # hoặc lỗ bị thân hàng bao gần kín (sọc len trắng rembg xoá nhầm) thì giữ nguyên: nghi ngờ là giữ.
    return keep | product_holes(keep)
    return keep


def attach_parts(alpha: np.ndarray, raw: np.ndarray) -> np.ndarray:
    """Mặt nạ đã làm gọn (uint8) + các chi tiết bị rembg làm gọn mất (khoen kim loại, đầu quai, xích).

    Chỉ lấy mảnh nhô xa khỏi viền (không lấy dải chuyển tiếp quanh viền, tránh viền khăn cũ), sát vật chính,
    và chỉ khi tách nền đáng tin (product_region không trả None)."""
    from scipy import ndimage
    if product_region(raw) is None:
        return alpha
    pp = alpha > 128
    near = ndimage.binary_dilation(pp, iterations=max(2, int(NEAR * max(raw.shape))))
    enclosed = ndimage.binary_fill_holes(pp) & ~pp  # lòng quai: không bao giờ lấy lại (sẽ dính nền cũ)
    add = (raw > ATTACH) & ~pp & near & ~enclosed
    far = add & (ndimage.distance_transform_edt(~pp) > BAND)
    lab, n = ndimage.label(far)
    if not n:
        return alpha
    sizes = ndimage.sum(far, lab, index=np.arange(1, n + 1))
    thick = ndimage.maximum(ndimage.distance_transform_edt(far), lab, index=np.arange(1, n + 1)) * 2
    ok = (sizes >= ATTACH_MIN * raw.size) & (thick <= ATTACH_THICK * max(raw.shape))  # khoen, xích: mảnh, nhỏ
    big = np.isin(lab, np.flatnonzero(ok) + 1)
    if not big.any():
        return alpha
    grown = ndimage.binary_dilation(big, iterations=BAND + 1, mask=add)  # nối mảnh với thân qua dải viền
    out = alpha.copy()
    out[grown] = 255
    return out


def product_holes(keep: np.ndarray, body: float = HOLE_BODY, thin: float | None = HOLE_THIN,
                  tiny: bool = True) -> np.ndarray:
    """Các lỗ bên trong vùng hàng nên coi là hàng (bool), vd sọc len trắng rembg xoá nhầm.

    Xét vòng quanh mỗi lỗ rộng HOLE_RING cạnh dài: lỗ bị thân hàng bao ≥ `body` là hàng. Đo trên 16 ảnh thật:
    sọc trắng 0.9–1.0, mọi lòng quai ≤0.78 (vì bên kia bản quai là nền). `thin`: lỗ mảnh hơn mức này cũng là
    hàng; `tiny`: lỗ rất nhỏ cũng là hàng (làm trơn: nghi ngờ thì giữ; ảnh ghép thì để trong suốt)."""
    from scipy import ndimage
    out = np.zeros_like(keep, dtype=bool)
    holes = ndimage.binary_fill_holes(keep) & ~keep
    # Các mảnh lỗ sát nhau (sọc len bị rembg xoá thành nhiều khúc) xét chung một nhóm
    hl, _ = ndimage.label(ndimage.binary_dilation(holes, iterations=3))
    hl[~holes] = 0
    k = max(3, int(HOLE_RING * max(keep.shape)))
    for i, sl in enumerate(ndimage.find_objects(hl), start=1):
        if sl is None:
            continue
        h = hl[sl] == i
        if h.sum() < HOLE_TINY * keep.size:
            if tiny:
                out[sl] |= h
            continue
        if thin and 2 * ndimage.distance_transform_edt(np.pad(h, 1)).max() <= thin * max(keep.shape):
            out[sl] |= h
            continue
        y0, x0 = max(sl[0].start - k, 0), max(sl[1].start - k, 0)
        box = (slice(y0, sl[0].stop + k), slice(x0, sl[1].stop + k))
        hb = hl[box] == i
        ring = (ndimage.distance_transform_edt(~hb) <= k) & ~hb
        if keep[box][ring].mean() >= body:
            out[box] |= hb
    if out.any():  # mảnh lỗ vụn nằm sát lỗ vừa lấp (đốm thủng trên sọc len) cũng lấp
        near = ndimage.binary_dilation(out, iterations=max(2, int(0.01 * max(keep.shape))))
        lab, _ = ndimage.label(holes & ~out)
        hit = np.unique(lab[near & (lab > 0)])
        small = ndimage.sum(holes, lab, index=hit) < HOLE_TINY * keep.size if hit.size else []
        out |= np.isin(lab, hit[np.asarray(small, dtype=bool)])
    return out


def _smooth_bg(img: Image.Image, whole: np.ndarray) -> np.ndarray:
    """Nền trơn cỡ WORK: trung bình có trọng số chỉ trên điểm ảnh nền + bóng mềm dưới sản phẩm."""
    from scipy import ndimage
    w, h = img.size
    s = WORK / max(w, h)
    sw, sh = max(1, round(w * s)), max(1, round(h * s))
    small = np.asarray(img.convert("RGB").resize((sw, sh), Image.BILINEAR), dtype=np.float32)
    obj = np.asarray(Image.fromarray(whole.astype(np.uint8) * 255).resize((sw, sh), Image.BILINEAR),
                     dtype=np.float32) / 255
    wgt = (ndimage.binary_dilation(obj > 0.02, iterations=2) == 0).astype(np.float32)

    def fill(sigma: float) -> np.ndarray:
        den = _gauss(wgt, sigma)
        out = _gauss(small * wgt[..., None], sigma) / np.maximum(den, 1e-4)[..., None]
        if (den < 0.02).any():  # chỗ quá xa nền thật: lấy theo vùng rộng hơn
            wide = fill(sigma * 2.5) if sigma < WORK else np.broadcast_to(
                (small * wgt[..., None]).sum((0, 1)) / max(wgt.sum(), 1), out.shape)
            out = np.where((den < 0.02)[..., None], wide, out)
        return out

    bg = fill(BLUR * WORK)
    # Nền hoa văn rối: nhìn màu sau khi mờ vừa (vẫn còn mảng màu hoa văn), lệch nhiều thì giảm màu
    mid = fill(0.015 * WORK)
    lum_mid = mid.mean(axis=2, keepdims=True)
    chroma = np.abs(mid - lum_mid).mean(axis=2)[wgt > 0]
    if chroma.size and float(np.std(chroma) + np.mean(chroma)) > BUSY_CHROMA * 2:
        lum = bg.mean(axis=2, keepdims=True)
        bg = lum + (bg - lum) * BUSY_KEEP
    # Bóng mềm sát dưới sản phẩm để không như ảnh dán (lệch nhẹ xuống dưới)
    def shifted(dy: float, dx: float) -> np.ndarray:
        return ndimage.shift(obj, (dy * WORK, dx * WORK), order=1, mode="constant")
    shade = _gauss(shifted(0.006, 0.003), 0.008 * WORK) * 0.12 + _gauss(shifted(0.025, 0.012), 0.04 * WORK) * 0.08
    return bg * (1 - np.clip(shade, 0, 0.2))[..., None]


def smooth_background(img: Image.Image, seed: int = 0, info: dict | None = None) -> Image.Image:
    """Ảnh RGB đã làm trơn nền; điểm ảnh sản phẩm giữ nguyên. Tách nền không đáng tin thì trả ảnh gốc.
    info (nếu có) nhận lý do: {"skip": "..."} khi giữ ảnh gốc."""
    img = img.convert("RGB")
    info = {} if info is None else info
    region = product_mask(img, info)
    if region is None:
        return img
    if not MIN_AREA <= float(region.mean()) <= MAX_AREA:
        info["skip"] = f"vật chiếm {region.mean():.0%} ảnh"
        return img
    whole = np.asarray(Image.fromarray(region.astype(np.uint8) * 255).resize(img.size, Image.BILINEAR)) > 127
    a = np.asarray(Image.fromarray(region.astype(np.uint8) * 255).filter(ImageFilter.BoxBlur(1)).resize(
        img.size, Image.BILINEAR), dtype=np.float32) / 255
    a = np.maximum(a, whole)  # trong vùng hàng: 1 tuyệt đối; viền ngoài chuyển mềm 1–2px
    bg = np.asarray(Image.fromarray(np.clip(_smooth_bg(img, whole), 0, 255).astype(np.uint8)).resize(
        img.size, Image.BICUBIC), dtype=np.float32)
    bg += np.random.default_rng(seed).normal(0, GRAIN, (img.height, img.width, 1))
    src = np.asarray(img, dtype=np.float32)
    out = src * a[..., None] + bg * (1 - a[..., None])
    out[a >= 1] = src[a >= 1]  # điểm ảnh sản phẩm: đúng y ảnh gốc
    return Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8), "RGB")


def maybe_smooth(img: Image.Image, info: dict | None = None) -> Image.Image:
    """Làm trơn nền nếu đang bật; lỗi gì cũng giữ ảnh như cũ (không bao giờ làm hỏng lượt đăng).
    info (nếu có) nhận {"skip": lý do} khi ảnh giữ nền gốc."""
    info = {} if info is None else info
    if not ENABLED:
        info["skip"] = "tắt làm trơn nền"
        return img
    try:
        return smooth_background(img, info=info)
    except Exception as e:  # noqa: BLE001
        info["skip"] = f"lỗi {e}"
        print(f"Bỏ qua làm trơn nền: {e}", flush=True)
        return img
