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
