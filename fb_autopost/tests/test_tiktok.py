import io
from pathlib import Path

import numpy as np
from PIL import Image

import autopost
import clipreel
import remotion_reel
import tiktok


def jpg(color, size=(300, 400)):
    buf = io.BytesIO()
    Image.new("RGB", size, color).save(buf, "JPEG")
    return buf.getvalue()


IMAGES = [("ghep-nen_IMG_1.jpg", jpg("red")), ("IMG_1.jpg", jpg("navy")), ("nen-tron_IMG_1.jpg", jpg("white")),
          ("IMG_2.jpg", jpg("green")), ("IMG_3.jpg", jpg("teal"))]
CONFIG = {"shop_info": "Hàng có sẵn, giao trong ngày nội thành TP.HCM. Đặt hàng: inbox Page hoặc nhắn Zalo 0393682903.",
          "custom_order": "Nhận làm theo yêu cầu", "shop_facts": {}}


def test_chu_tiktok_bo_cau_bia_va_lay_gia_tu_ten():
    entry = {"name": "Túi len đỏ nắp lon - 600K (DONE)", "video_hook": "Túi len đỏ đính nắp lon bạc",
             "video_beats": ["Len đỏ móc tay", "Len cotton chắc chắn", "Đế nâu 4 chân đinh vàng"]}
    t = tiktok.texts_for(entry, CONFIG, {"slide_texts": {"IMG_2": "Len cotton bền đẹp", "IMG_3": "Đế 4 chân đinh"}})
    assert t["price"] == "600K"
    assert "Len cotton chắc chắn" not in t["beats"] and len(t["beats"]) == 2
    assert t["captions"] == {"IMG_3": "Đế 4 chân đinh"}
    assert t["contact"] == tiktok.CONTACT


def test_canh_tiktok_tu_anh_mo_dau_anh_ghep_ket_anh_nen_tron():
    shots = tiktok.plan_shots(IMAGES)
    assert shots[0]["data"] == IMAGES[0][1] and shots[0]["fit"] == "contain"
    assert shots[-1]["data"] == IMAGES[2][1] and shots[-1]["fit"] == "card"
    assert len(shots) <= tiktok.MAX_MIDDLES + 2
    assert all(s["data"] not in (IMAGES[0][1], IMAGES[2][1]) for s in shots[1:-1])


def test_canh_tiktok_tu_video_mo_dau_anh_tron_mau_va_chu_dung_canh():
    cut = clipreel.Cut(Path("v0.mp4"), 1.0, 0.8, "full", 0.9)
    shots = tiktok.plan_shots(IMAGES, cut, [cut] * 6, {"IMG_2": "Đế 4 chân đinh"}, ["Len đỏ", "Nắp lon bạc", "Đế"])
    kinds = [s["kind"] for s in shots]
    # khung đầu (ảnh bìa) là ảnh ghép thấy trọn mẫu, rồi 2 cảnh video, rồi xen ảnh chi tiết
    assert kinds[0] == "photo" and shots[0]["fit"] == "contain" and shots[0]["duration"] == tiktok.HOOK_S
    assert kinds[1:4] == ["video", "video", "photo"]
    assert len(shots) == tiktok.MAX_MIDDLES + 2 and shots[-1]["fit"] == "card"
    labelled = [s for s in shots if s.get("data") == IMAGES[3][1]]
    assert labelled and all(s["label"] == "Đế 4 chân đinh" for s in labelled)
    others = {s["label"] for s in shots[1:-1] if s.get("data") != IMAGES[3][1]}
    assert others <= {"Len đỏ", "Nắp lon bạc"}  # ý thứ 3 (chi tiết riêng) không rơi vào cảnh khác


def test_bo_anh_luot_du_kich_thuoc_va_co_anh_gia():
    texts = {"hook": "Cận cảnh túi len\nđỏ xen nắp lon", "price": "600K", "info": tiktok.INFO, "contact": tiktok.CONTACT}
    blobs = tiktok.slides(IMAGES, texts, {"IMG_2": "Đế nâu 4 chân đinh"})
    # ảnh ghép + 3 ảnh chụp thật + ảnh giá
    assert len(blobs) == 5
    assert all(Image.open(io.BytesIO(b)).size == (1080, 1920) for b in blobs)


def test_video_nhanh_khong_qua_12_giay_va_lam_tron_theo_khung():
    shots = [{"kind": "photo", "src": "p.jpg", "duration": 1.6}] + \
        [{"kind": "photo", "src": "p.jpg", "duration": 0.83} for _ in range(14)] + \
        [{"kind": "photo", "src": "p.jpg", "duration": 2.2}]
    out, note = remotion_reel.fit_fast(shots, None, 0.0)
    total = sum(s["duration"] for s in out)
    assert total <= remotion_reel.FAST_MAX_LEN + 1e-6
    assert out[0]["duration"] == 1.6 and out[-1]["duration"] == 2.2
    assert all(abs(s["duration"] * 30 - round(s["duration"] * 30)) < 0.01 for s in out)
    assert "giây" in note


def test_chon_doan_nhanh_xen_ke_can_va_toan():
    src = clipreel.Source(Path("v0.mp4"), 20.0)
    src.sharp = np.full(100, 50.0)
    src.motion = np.full(100, 1.0)
    src.bright = np.full(100, 120.0)
    src.moments = [{"start": 1, "end": 4.5, "kind": "full", "whole_in_frame": True, "quality": 9, "note": "a"},
                   {"start": 6, "end": 9, "kind": "detail", "whole_in_frame": False, "quality": 8, "note": "b"},
                   {"start": 11, "end": 14, "kind": "full", "whole_in_frame": True, "quality": 7, "note": "c"},
                   {"start": 15, "end": 18, "kind": "detail", "whole_in_frame": False, "quality": 7, "note": "d"}]
    hook, cuts = clipreel.plan_fast([src], count=6)
    assert hook.kind == "full" and hook.duration == clipreel.FAST_HOOK_S and 0.6 <= hook.start <= 4.5
    assert cuts and cuts[0].kind == "detail"
    spans = sorted([(hook.start, hook.start + hook.duration)] + [(c.start, c.start + c.duration) for c in cuts])
    assert all(a[1] <= b[0] for a, b in zip(spans, spans[1:]))  # không đoạn nào chồng lên nhau


def test_file_tiktok_rieng_di_cung_thu_muc_ngay_khong_bi_coi_la_video_cu():
    state = {"posted": {"f1": {"name": "Túi len đỏ nắp lon - 600K (DONE)", "reel_publish_at": "2099-01-02T20:00:00+07:00",
                               "tiktok_video": "https://drive.google.com/file/d/REEL/view"}}}
    files = [{"id": "REEL", "name": "2099-01-02 Túi len đỏ nắp lon - 600K.mp4", "folder": ""},
             {"id": "FAST", "name": "2099-01-02 Túi len đỏ nắp lon - 600K - TikTok nhanh.mp4", "folder": ""},
             {"id": "S1", "name": "2099-01-02 Túi len đỏ nắp lon - 600K - ảnh lướt 1.jpg", "folder": ""}]
    moves = {m["id"]: m for m in autopost.plan_video_folder(files, state)}
    want = "2099-01-02 Túi len đỏ nắp lon - 600K"
    assert moves["FAST"]["folder"] == want and "name" not in moves["FAST"]
    assert moves["S1"]["folder"] == want
    assert moves["REEL"]["folder"] == want
