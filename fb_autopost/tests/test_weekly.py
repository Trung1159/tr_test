from datetime import date, datetime, timedelta, timezone

import weekly

VN = timezone(timedelta(hours=7))
TIMES = {"photo": "11:30", "reel": "20:00", "reel_alt": "18:00"}


def _state():
    return {
        "posted": {
            "a": {"name": "Túi A", "post_id": "p1", "publish_at": "2026-12-22T11:30:00+07:00",
                  "reel_id": "r1", "reel_publish_at": "2026-12-22T18:00:00+07:00"},
            "b": {"name": "Túi B", "post_id": "p2", "publish_at": "2026-12-23T11:30:00+07:00",
                  "reel_id": "r2", "reel_publish_at": "2026-12-23T20:00:00+07:00"},
            "old": {"name": "Túi cũ", "post_id": "p0", "publish_at": "2026-12-12T11:30:00+07:00"},
        },
        "reel_remakes": {"old": {"mode": "repost", "reel_id": "rr", "publish_at": "2026-12-22T20:00:00+07:00"}},
        "content_posts": {"2026-12-24-x": {"post_id": "c1", "publish_at": "2026-12-24T17:00:00+07:00"}},
    }


def test_week_of_starts_sunday():
    assert weekly.week_of(date(2026, 12, 23)) == (date(2026, 12, 20), date(2026, 12, 26))
    assert weekly.week_of(date(2026, 12, 20)) == (date(2026, 12, 20), date(2026, 12, 26))
    assert weekly.week_of(date(2026, 12, 26)) == (date(2026, 12, 20), date(2026, 12, 26))


def test_items_count_made_scheduled_and_planned():
    now = datetime(2026, 12, 23, 15, 0, tzinfo=VN)
    plan = [{"date": "2026-12-23", "name": "Túi B"}, {"date": "2026-12-25", "name": "Túi C"},
            {"date": "2026-12-27", "name": "Tuần sau"}]
    content = [{"id": "2026-12-24-x", "date": "2026-12-24"}, {"id": "2026-12-26-y", "date": "2026-12-26"}]
    items = weekly.week_items(_state(), plan, content, now, TIMES)
    states = [r[3] for r in items]
    # đã lên: ảnh A, Reels A, Reels đăng lại, ảnh B; đã hẹn: Reels B 20:00, bài nội dung 24/12;
    # sắp làm: ngày 25 (ảnh + Reels), bài nội dung 26/12. Ngày 23 đã làm, ngày 27 thuộc tuần sau, bài 12/12 tuần trước.
    assert states.count("đã lên") == 4
    assert states.count("đã hẹn") == 2
    assert states.count("sắp làm") == 3
    s = weekly.summary(items, {}, now, {"posts": 10, "margin": 2})
    assert s["total"] == 9 and s["short"] == 3


def test_free_repost_days_skip_busy_reel_slots():
    now = datetime(2026, 12, 23, 9, 0, tzinfo=VN)
    plan = [{"date": "2026-12-25", "name": "Túi C"}]
    items = weekly.week_items(_state(), plan, [], now, TIMES)
    # 23/12: Reels B đã hẹn đúng 20:00 -> bận. 25/12: Reels mẫu mới chưa làm, sẽ tự dời 18:00 -> trống.
    assert weekly.free_repost_days(items, now, TIMES) == [date(2026, 12, 24), date(2026, 12, 25), date(2026, 12, 26)]
    late = datetime(2026, 12, 26, 18, 0, tzinfo=VN)  # còn chưa tới 3 tiếng trước 20:00
    assert weekly.free_repost_days(weekly.week_items(_state(), [], [], late, TIMES), late, TIMES) == []


def test_stories_and_report():
    now = datetime(2026, 12, 23, 15, 0, tzinfo=VN)
    stories = {"x": {"at": "2026-12-21T11:36:00+07:00"}, "y": {"at": "2026-12-19T11:36:00+07:00"}}
    items = weekly.week_items(_state(), [], [], now, TIMES)
    text = weekly.report(items, stories, now, {"posts": 16, "stories": 8, "margin": 2})
    assert "20/12–26/12" in text and "THIẾU" in text and "T4 23/12" in text
    assert weekly.stories_posted(stories, now) == 1


def test_giu_chan_reels():
    import autopost
    graph = {"0": 1, "1": 1, "2": 1, "3": 1, "4": 0.8571, "5": 0.7143, "6": 0.5714, "7": 0.4286, "8": 0.3333,
             "9": 0.2381, "10": 0.2381, "11": 0.2381, "12": 0.2381}
    out = autopost.retention_stats(graph, 11.5, 4161)
    assert out["watch_ratio"] == 0.36 and out["length"] == 11.5
    assert 6.5 <= out["drop50"] <= 7.0
    assert autopost.retention_stats(None, None, None) == {}


def test_dang_lai_tranh_ngay_gioi_thieu_lai():
    import autopost
    from datetime import date
    days = [date(2027, 1, 3), date(2027, 1, 4)]
    cands = [("CAM", {}, {}), ("HONG", {}, {}), ("XANH", {}, {})]
    spot = {"CAM": [date(2027, 1, 4)]}
    todo = autopost.pair_reposts(days, cands, spot)
    assert [(d.day, c[0]) for d, c in todo] == [(3, "HONG"), (4, "XANH")]


def test_nhac_vua_dung_de_cuoi():
    import autopost
    state = {"posted": {"a": {"reel_publish_at": "2026-12-24T18:00:00+07:00", "reel_music": "mk_288"}},
             "reel_remakes": {"b": {"publish_at": "2026-12-24T20:00:00+07:00", "music": "mk_443"}},
             "content_posts": {}}
    assert autopost.recent_music(state)[:2] == ["mk_443", "mk_288"]
    order = autopost.fresh_music_order(["mk_288", "mk_443", "mk_1000", "mk_528"], state)
    assert set(order[-2:]) == {"mk_288", "mk_443"} and len(order) == 4


def test_chan_dang_trung_khi_so_khong_luu(monkeypatch):
    import autopost
    from datetime import datetime
    monkeypatch.setenv("FB_PAGE_ID", "PAGE")
    when = datetime(2026, 12, 25, 11, 30, tzinfo=autopost.VN_TZ)
    ts = int(when.timestamp())
    state = {"posted": {"A": {"post_id": "PAGE_111"}}, "content_posts": {}, "reel_remakes": {}}
    monkeypatch.setattr(autopost, "fb_get", lambda *a, **k: {"data": [{"id": "PAGE_999", "scheduled_publish_time": ts}]})
    assert autopost.unknown_scheduled_at(state, when) == "PAGE_999"
    monkeypatch.setattr(autopost, "fb_get", lambda *a, **k: {"data": [{"id": "PAGE_111", "scheduled_publish_time": ts}]})
    assert autopost.unknown_scheduled_at(state, when) is None  # bài đã ghi sổ
    monkeypatch.setattr(autopost, "fb_get", lambda *a, **k: {"data": [{"id": "X", "scheduled_publish_time": ts + 60}]})
    assert autopost.unknown_scheduled_at(state, when) is None  # khác giờ

    def boom(*a, **k):
        raise RuntimeError("mạng lỗi")
    monkeypatch.setattr(autopost, "fb_get", boom)
    assert autopost.unknown_scheduled_at(state, when) is None  # không đọc được thì không chặn


def test_kich_ban_dang_lai_qua_fact_guard():
    import autopost
    cfg = {"shop_info": "Hàng có sẵn, giao trong ngày nội thành TP.HCM.", "custom_order": ""}
    entry = {"name": "Túi len cam nắp lon - 600K",
             "reel_caption": "Xinh vầy nè 🍊 Comment \"CAM\" để đặt nha! #reels"}
    out = autopost.safe_script(cfg, entry, {"hook": "Đoán xem\ntúi này làm từ gì?",
                                            "beats": ["Len cam", "Đáy cứng giữ phom"], "cta": "Nhắn shop"})
    assert out["beats"] == ["Len cam"]  # bỏ ý "giữ phom"
    assert "comment" not in out["repost_caption"].lower() and "600K" in out["repost_caption"]
    assert out["hook"] == "Đoán xem\ntúi này làm từ gì?"


def test_kho_kich_ban_dang_lai_sach():
    import json
    import autopost
    import fact_guard
    from pathlib import Path
    root = Path(autopost.__file__).parent
    scripts = json.loads((root / "reel_scripts.json").read_text(encoding="utf-8"))["reels"]
    state = autopost.load_state()
    cfg = autopost.load_config()
    for fid, sc in scripts.items():
        name = state["posted"].get(fid, {}).get("name", "")
        allowed = "\n".join([cfg["shop_info"], cfg["custom_order"], name, autopost.shop_facts(name)])
        text = " ".join([sc.get("hook", ""), *sc.get("beats", []), sc.get("cta", ""), sc.get("repost_caption", "")])
        assert not fact_guard.scan_text(text, allowed), (name, fact_guard.scan_text(text, allowed))
        assert sc.get("repost_caption"), name  # thiếu thì sẽ lấy caption Reels cũ (có bài còn xin comment)
