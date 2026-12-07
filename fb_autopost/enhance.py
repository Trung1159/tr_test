"""Chỉnh ảnh nhẹ, tự động cho ảnh chụp sản phẩm bằng điện thoại.

Mục tiêu là ảnh sáng, sạch, rõ hơn nhưng vẫn giữ đúng màu len thật để khách
không bị bất ngờ khi nhận hàng. Mọi bước đều có giới hạn để không chỉnh quá tay:

1. Cân bằng trắng: dựa vào vùng nền trắng/xám sáng nhất trong ảnh (khăn, giấy,
   tường...) để khử ám vàng/xanh. Không dùng màu trung bình cả ảnh vì sản phẩm
   một màu (vd túi cam) sẽ làm lệch màu.
2. Độ sáng: kéo giãn vùng tối/sáng và nâng sáng nhẹ nếu ảnh bị tối.
3. Tăng nhẹ độ tương phản, độ rực màu và độ nét.
"""

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

WB_STRENGTH = 0.8          # khử bao nhiêu phần ám màu (1 = khử hết)
WB_MAX_GAIN = 1.25         # mỗi kênh màu chỉnh tối đa ±25%
NEUTRAL_MAX_SAT = 0.22     # điểm ảnh coi là "trắng/xám" nếu độ bão hoà dưới mức này
LEVELS_HIGH_PCT = 99.5
LEVELS_MAX_GAIN = 1.15     # làm sáng vùng trắng tối đa 15%
LEVELS_MAX_BLACK = 0.03    # chỉ làm sâu vùng đen rất ít để không đậm màu len
TARGET_MEDIAN = 0.52       # độ sáng trung vị mong muốn (0-1)
MAX_GAMMA_LIFT = 0.75      # gamma nhỏ nhất (nhỏ hơn = sáng hơn)
CONTRAST = 1.03
SATURATION = 1.03
SHARPEN = dict(radius=2, percent=60, threshold=3)


def _white_balance(arr: np.ndarray) -> np.ndarray:
    lum = arr.mean(axis=2)
    mx, mn = arr.max(axis=2), arr.min(axis=2)
    sat = (mx - mn) / np.maximum(mx, 1e-6)
    bright = lum >= np.percentile(lum, 85)
    neutral = bright & (sat < NEUTRAL_MAX_SAT) & (mx < 0.995)
    if neutral.sum() < arr.shape[0] * arr.shape[1] * 0.005:
        return arr  # không có vùng nền trung tính đủ lớn: giữ nguyên màu
    means = arr[neutral].mean(axis=0)
    gains = means.mean() / np.maximum(means, 1e-6)
    gains = 1 + (gains - 1) * WB_STRENGTH
    gains = np.clip(gains, 1 / WB_MAX_GAIN, WB_MAX_GAIN)
    return np.clip(arr * gains, 0, 1)


def _levels(arr: np.ndarray) -> np.ndarray:
    lum = arr.mean(axis=2)
    low = min(float(np.percentile(lum, 0.1)), LEVELS_MAX_BLACK)
    high = float(np.percentile(lum, LEVELS_HIGH_PCT))
    gain = min(1 / max(high - low, 1e-6), LEVELS_MAX_GAIN)
    arr = np.clip((arr - low) * gain, 0, 1)

    median = float(np.median(arr.mean(axis=2)))
    if 0.02 < median < TARGET_MEDIAN:
        gamma = max(np.log(TARGET_MEDIAN) / np.log(median), MAX_GAMMA_LIFT)
        arr = arr ** gamma
    return arr


def enhance(img: Image.Image) -> Image.Image:
    """Trả về ảnh RGB đã chỉnh nhẹ."""
    arr = np.asarray(img.convert("RGB"), dtype=np.float32) / 255.0
    arr = _levels(_white_balance(arr))
    out = Image.fromarray((arr * 255 + 0.5).astype(np.uint8), "RGB")
    out = ImageEnhance.Contrast(out).enhance(CONTRAST)
    out = ImageEnhance.Color(out).enhance(SATURATION)
    return out.filter(ImageFilter.UnsharpMask(**SHARPEN))
