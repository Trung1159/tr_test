import beats
import remotion_reel as rr


def _story(n):
    shots = [{"kind": "photo", "src": "job/1.jpg", "duration": 2.4}] + \
        [{"kind": "photo", "src": f"job/{i}.jpg", "duration": 1.9} for i in range(2, n + 1)]
    extras = [{"kind": "photo", "src": f"job/{i}.jpg", "duration": 1.6, "crop": rr.LUXE_CROPS[0]} for i in (1, 2, 3)]
    return shots, extras


def _length(shots, price, end):
    return rr.luxe_length([s["duration"] for s in shots], price, end)


def test_fit_luxe_reaches_15_to_20_seconds_without_music():
    for n in (2, 3, 4, 5, 6, 7):
        shots, extras = _story(n)
        out, price, end, note = rr.fit_luxe(shots, extras, None, 0.0)
        total = _length(out, price, end)
        assert total <= rr.LUXE_MAX, (n, total)
        if n >= 4:
            assert total >= rr.LUXE_MIN, (n, total)
        assert out[0]["src"] == "job/1.jpg" and "crop" not in out[0]  # cảnh mở đầu giữ nguyên
        assert "giây" in note


def test_fit_luxe_snaps_cuts_to_beats(monkeypatch):
    grid = [round(0.25 + 0.5 * k, 3) for k in range(80)]
    monkeypatch.setattr(beats, "analyse", lambda *a, **k: {"bpm": 120.0, "period": 0.5, "beats": grid, "clarity": 5.0})
    shots, extras = _story(6)
    out, price, end, note = rr.fit_luxe(shots, extras, b"mp3", 0.0)
    assert "đúng phách" in note
    t = 0.0
    for d in [s["duration"] for s in out] + [price]:
        t += d - rr.LUXE_XF
        cut = t + rr.LUXE_XF / 2
        assert min(abs(cut - b) for b in grid) <= 1 / rr.LUXE_FPS + 1e-6
    for s in out:  # số khung nguyên (Remotion làm tròn theo khung)
        assert abs(s["duration"] * rr.LUXE_FPS - round(s["duration"] * rr.LUXE_FPS)) < 1e-3


def test_fit_luxe_soft_music_keeps_plan(monkeypatch):
    monkeypatch.setattr(beats, "analyse", lambda *a, **k: {"bpm": 90.0, "period": 0.66, "beats": [1.0], "clarity": 1.3})
    shots, extras = _story(6)
    out, price, end, note = rr.fit_luxe(shots, extras, b"mp3", 0.0)
    assert "nhịp không rõ" in note


def test_khong_co_canh_gia_reels_bo_suu_tap():
    shots = [{"kind": "photo", "src": "hero", "duration": 2.4}] + [
        {"kind": "photo", "src": f"m{i}", "duration": 1.9} for i in range(6)]
    out, price_sec, end_sec, _note = rr.fit_luxe(shots, [], None, 0.0, price_sec=0.0)
    assert price_sec == 0.0
    total = rr.luxe_length([s["duration"] for s in out], price_sec, end_sec)
    assert rr.LUXE_MIN <= total <= rr.LUXE_MAX
    assert len(out) == len(shots)  # không chèn cảnh lạ vào giữa các mẫu
    frames = [round(s["duration"] * 30, 6) for s in out] + [round(end_sec * 30, 6)]
    assert all(abs(f - round(f)) < 1e-6 for f in frames)


def test_nhieu_mau_bo_suu_tap_rut_ve_20_giay():
    shots = [{"kind": "photo", "src": "hero", "duration": 2.4}] + [
        {"kind": "photo", "src": f"m{i}", "duration": 1.9} for i in range(11)]
    out, price_sec, end_sec, _ = rr.fit_luxe(shots, [], None, 0.0, price_sec=0.0)
    assert rr.luxe_length([s["duration"] for s in out], price_sec, end_sec) <= rr.LUXE_MAX
    assert min(s["duration"] for s in out[1:]) >= 1.3


def test_pop_cutout_bo_khi_tach_nen_khong_dat(tmp_path, monkeypatch):
    import io
    import numpy as np
    import smooth
    from PIL import Image
    buf = io.BytesIO()
    Image.new("RGB", (1000, 1000), "white").save(buf, "JPEG")
    data = buf.getvalue()
    monkeypatch.setattr(rr, "PROJECT", tmp_path)
    (tmp_path / "public" / "job").mkdir(parents=True)
    out = tmp_path / "public" / "job" / "pop.png"

    def region(box):
        def fake(img, info=None):
            m = np.zeros((img.height, img.width), dtype=bool)
            if box is None:
                if info is not None:
                    info["skip"] = "ảnh khó tách nền"
                return None
            x0, y0, x1, y1 = box
            m[y0:y1, x0:x1] = True
            return m
        return fake

    monkeypatch.setattr(smooth, "product_mask", region((200, 150, 800, 850)))
    assert rr.pop_cutout(data, out) == "job/pop.png" and out.exists()
    monkeypatch.setattr(smooth, "product_mask", region((0, 150, 800, 850)))
    assert rr.pop_cutout(data, out) is None  # dính mép trái
    monkeypatch.setattr(smooth, "product_mask", region((450, 450, 550, 550)))
    assert rr.pop_cutout(data, out) is None  # vật quá nhỏ (1%)
    monkeypatch.setattr(smooth, "product_mask", region(None))
    assert rr.pop_cutout(data, out) is None  # 2 model lệch nhau: không tin

def test_remotion_thu_lai_mot_lan(tmp_path, monkeypatch):
    import subprocess
    calls = []
    out = tmp_path / "out.jpg"
    job = tmp_path / "job"
    job.mkdir()

    class Res:
        def __init__(self, code):
            self.returncode, self.stderr, self.stdout = code, "Target closed", ""

    def fake_run(cmd, **kw):
        calls.append(cmd)
        if len(calls) == 2:
            out.write_bytes(b"ok")
            return Res(0)
        return Res(1)

    monkeypatch.setattr(subprocess, "run", fake_run)
    assert rr._remotion("still", "LookbookCard", {"a": 1}, out, job, timeout=5, jpeg_quality=93) == out
    assert len(calls) == 2 and "--jpeg-quality=93" in calls[0] and calls[0][-1].startswith("--")
    assert not job.exists()  # dọn thư mục job khi xong
    calls.clear()
    out.unlink()
    job.mkdir()
    monkeypatch.setattr(subprocess, "run", lambda cmd, **kw: (calls.append(cmd), Res(1))[1])
    try:
        rr._remotion("render", "LuxeReel", {}, out, job, timeout=5)
        raise AssertionError("phải báo lỗi")
    except RuntimeError as exc:
        assert "Target closed" in str(exc) and len(calls) == 2
