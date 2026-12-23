"""Nền Reels kiểu khung: mẫu khác nhau phải ra nền khác nhau (lỗi cũ: mọi mẫu '...300K' cùng 1 nền)."""
import pytest

import autopost


@pytest.fixture(autouse=True)
def mua_noel(monkeypatch):
    # cố định mùa lễ để test không đổi kết quả theo ngày chạy
    monkeypatch.setattr(autopost.scene, "theme_for", lambda day: "noel")


def test_nen_reels_khac_nhau_giua_cac_mau(monkeypatch):
    monkeypatch.setattr(autopost, "load_state", lambda: {"posted": {}})
    labels = [f"Nón / Nón mẫu {i} - 300K" for i in range(8)]
    picks = set()
    for label in labels:
        assert autopost.reel_background(label) is not None
        picks.add(autopost.REEL_BG_USED)
    assert len(picks) >= 3, picks


def test_nen_reels_tranh_nen_vua_dung(monkeypatch):
    label = "Nón / Nón mẫu A - 300K"
    monkeypatch.setattr(autopost, "load_state", lambda: {"posted": {}})
    autopost.reel_background(label)
    first = autopost.REEL_BG_USED
    used = {"x": {"name": "Nón mẫu khác - 300K", "reel_bg": first, "reel_publish_at": "2026-12-01T20:00:00+07:00"}}
    monkeypatch.setattr(autopost, "load_state", lambda: {"posted": used})
    autopost.reel_background(label)
    assert autopost.REEL_BG_USED != first


def test_dang_reels_thu_lai_loi_tam_thoi(tmp_path, monkeypatch):
    import reel
    monkeypatch.setenv("FB_PAGE_ID", "P")
    monkeypatch.setenv("FB_PAGE_ACCESS_TOKEN", "T")
    monkeypatch.setattr(reel, "RETRY_WAITS", (0, 0, 0))
    monkeypatch.setattr(reel.time, "sleep", lambda s: None)
    video = tmp_path / "v.mp4"
    video.write_bytes(b"x" * 10)
    calls = {"start": 0, "upload": 0, "finish": 0}

    class Resp:
        def __init__(self, data):
            self.data = data

    def fake_post(url, data=None, headers=None, timeout=None, **kw):
        if url == "UPLOAD":
            calls["upload"] += 1
            return Resp({"error": {"code": 2, "is_transient": True}} if calls["upload"] == 1 else {"success": True})
        phase = (data or {}).get("upload_phase")
        calls[phase] += 1
        if phase == "start":
            return Resp({"video_id": "V1", "upload_url": "UPLOAD"})
        return Resp({"success": True})

    def check(resp):
        if "error" in resp.data:
            raise RuntimeError(f"Facebook API lỗi: {resp.data['error']}")
        return resp.data

    monkeypatch.setattr(reel.requests, "post", fake_post)
    vid = reel.post_reel(video, "mô tả", lambda p: p, check, cover=False)
    assert vid == "V1" and calls == {"start": 1, "upload": 2, "finish": 1}

    def bad(url, data=None, **kw):
        return Resp({"error": {"code": 100, "message": "Invalid parameter"}})
    monkeypatch.setattr(reel.requests, "post", bad)
    try:
        reel.post_reel(video, "x", lambda p: p, check, cover=False)
        raise AssertionError("lỗi thật phải báo ngay")
    except RuntimeError as exc:
        assert "Invalid parameter" in str(exc)
