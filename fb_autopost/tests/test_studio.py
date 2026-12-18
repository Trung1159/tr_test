import numpy as np
import pytest
from PIL import Image

pytest.importorskip("scipy")
import studio  # noqa: E402


def test_fill_yarn_holes_lap_soc_len_trang_giu_long_quai():
    """Sọc len trắng bị xoá nhầm (có vân) được lấp lại; lỗ phẳng như nền cũ (lòng quai) vẫn trong suốt."""
    rng = np.random.default_rng(0)
    img = np.full((120, 200, 3), 232.0) + rng.normal(0, 1.0, (120, 200, 3))          # vải nền phẳng
    img[20:100, 20:180] = [40, 110, 60] + rng.normal(0, 30, (80, 160, 3))            # thân túi len xanh
    img[50:60, 40:160] = 232 + rng.normal(0, 25, (10, 120, 3))                       # sọc len trắng (có vân)
    img[70:95, 40:80] = 232 + rng.normal(0, 1.0, (25, 40, 3))                        # lòng quai: thấy vải nền
    alpha = np.zeros((120, 200), np.uint8)
    alpha[20:100, 20:180] = 255
    alpha[50:60, 40:160] = 0
    alpha[70:95, 40:80] = 0
    rgb = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
    out = np.asarray(studio.fill_yarn_holes(rgb, Image.fromarray(alpha)))
    assert out[52:58, 50:150].min() == 255
    assert out[75:90, 45:75].max() == 0


def test_clear_loops_xoa_long_quai_dinh_khan_giu_non_trang():
    """Túi sẫm màu: lòng quai rembg nhận nhầm là hàng (thấy khăn) bị xoá. Nón trắng trên khăn trắng: giữ nguyên."""
    rng = np.random.default_rng(0)
    img = np.full((300, 300, 3), 230.0) + rng.normal(0, 6, (300, 300, 3))    # khăn kem
    img[110:295, 10:290] = [25, 30, 60]                                      # thân túi navy
    img[40:110, 100:112] = img[40:110, 188:200] = img[40:52, 100:200] = [25, 30, 60]  # quai
    alpha = np.zeros((300, 300), np.uint8)
    alpha[110:295, 10:290] = 255
    alpha[40:110, 100:200] = 255                                             # rembg lấy cả lòng quai
    rgb = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
    out = np.asarray(studio.clear_loops(rgb, Image.fromarray(alpha)))
    assert out[60:105, 118:182].max() == 0     # lòng quai: trong suốt
    assert out[120:290, 20:280].min() == 255   # thân túi giữ nguyên
    assert out[42:50, 110:190].min() == 255    # bản quai giữ nguyên
    white = np.full((200, 200, 3), 235.0) + rng.normal(0, 6, (200, 200, 3))
    hat = np.zeros((200, 200), np.uint8)
    hat[30:170, 30:170] = 255
    same = np.asarray(studio.clear_loops(Image.fromarray(np.clip(white, 0, 255).astype(np.uint8)), Image.fromarray(hat)))
    assert np.array_equal(same, hat)
