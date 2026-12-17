import numpy as np
import pytest
from PIL import Image

pytest.importorskip("scipy")
import smooth  # noqa: E402


def _anh_khan(rng):
    """Ảnh giả: khăn trắng có vân, túi xanh có sọc trắng (rembg xoá nhầm) và quai tạo lòng quai thấy khăn."""
    img = 225 + rng.normal(0, 14, (400, 400, 3))                      # khăn: vân rõ
    img[200:360, 80:320] = [40, 110, 60] + rng.normal(0, 25, (160, 240, 3))  # thân túi
    img[60:200, 120:140] = [40, 110, 60]                               # quai trái
    img[60:200, 260:280] = [40, 110, 60]                               # quai phải
    img[60:80, 120:280] = [40, 110, 60]                                # quai trên
    img[270:282, 80:320] = 230 + rng.normal(0, 14, (12, 240, 3))       # sọc len trắng
    raw = np.zeros((400, 400), np.float32)
    raw[200:360, 80:320] = 1
    raw[60:200, 120:140] = raw[60:200, 260:280] = raw[60:80, 120:280] = 1
    raw[271:281, 90:310] = 0                                           # rembg xoá nhầm sọc trắng
    raw[195:205, 320:330] = 0.3                                        # khoen kim loại: rembg chỉ chấm 0.3
    img[195:205, 320:330] = [200, 170, 90]
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)), raw


def test_lam_tron_nen_giu_nguyen_hang(monkeypatch):
    img, raw = _anh_khan(np.random.default_rng(0))
    monkeypatch.setattr(smooth, "_raw_mask", lambda _: raw)
    out = np.asarray(smooth.smooth_background(img), dtype=np.float32)
    src = np.asarray(img, dtype=np.float32)
    assert np.array_equal(out[200:360, 80:320], src[200:360, 80:320])   # thân túi + sọc trắng y nguyên
    assert np.array_equal(out[195:205, 320:330], src[195:205, 320:330])  # khoen giữ nguyên
    assert out[5:40, 5:395].std() < src[5:40, 5:395].std() / 3          # nền khăn hết vân
    assert out[100:190, 160:240].std() < src[100:190, 160:240].std() / 3  # lòng quai cũng trơn


def test_tach_nen_khong_chac_thi_giu_anh_goc(monkeypatch):
    img, raw = _anh_khan(np.random.default_rng(1))
    raw[20:180, 300:390] = 0.2  # mảng hoa văn nệm bị chấm "có thể là hàng", dính sát quai
    raw[180:200, 300:320] = 0.2
    monkeypatch.setattr(smooth, "_raw_mask", lambda _: raw)
    assert np.array_equal(np.asarray(smooth.smooth_background(img)), np.asarray(img))


def test_loi_thi_giu_anh(monkeypatch):
    img, _ = _anh_khan(np.random.default_rng(2))
    monkeypatch.setattr(smooth, "_raw_mask", lambda _: 1 / 0)
    assert smooth.maybe_smooth(img) is img
    monkeypatch.setattr(smooth, "ENABLED", False)
    assert smooth.maybe_smooth(img) is img
