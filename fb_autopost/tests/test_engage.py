"""Trả lời bình luận: đoán ý khách, câu trả lời chỉ dùng thông tin shop đã xác nhận, không trả lời trùng."""
import sys
from datetime import datetime, timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import engage  # noqa: E402

NOW = datetime(2026, 12, 23, 20, 0, tzinfo=engage.VN_TZ)


def test_doan_y_khach():
    cases = {"Giá bao nhiêu shop": "price", "gia bn": "price", "còn không ạ": "order", "Ib": "order",
             "mình lấy 1 cái": "order", "đẹp quá": "compliment", "ship tỉnh không": "ship",
             "đặt làm màu đỏ được không": "custom", "lừa đảo": "complaint", "xem https://x.com": "link",
             "size bao nhiêu": "detail", "Hôm nay mưa to": "other", "đựng vừa điện thoại không": "detail"}
    for text, want in cases.items():
        assert engage.classify(text) == want, text


def test_cau_tra_loi_khong_bia():
    banned = ("freeship", "miễn phí", "toàn quốc", "cod", "chắc chắn", "bán chạy", "size")
    for intent in ("price", "order", "ship", "custom", "compliment"):
        for private in (False, True):
            reply = engage.draft_reply(intent, "túi len vàng nắp lon", "600K", "c1", private=private) or ""
            assert not any(b in reply.lower() for b in banned), reply
            assert "—" not in reply
        msg = engage.draft_private(intent, "túi len vàng nắp lon", "600K") or ""
        assert not any(b in msg.lower() for b in banned), msg
    assert engage.draft_reply("detail", "túi", "600K", "c1") is None
    assert engage.draft_reply("complaint", "túi", "600K", "c1") is None
    assert "bán mất" in engage.draft_reply("price", "túi", "600K", "c1", sold=True)


def test_ten_mau_va_gia():
    assert engage.product_info("Túi len vàng nắp lon - 600K (DONE)") == ("túi len vàng nắp lon", "600K")
    assert engage.product_info("Nón đỏ phối viền đen - 300K") == ("nón đỏ phối viền đen", "300K")


def test_bo_qua_binh_luan_da_tra_loi(monkeypatch):
    monkeypatch.setenv("FB_PAGE_ID", "PAGE")
    state = {"posted": {"F1": {"name": "Túi len vàng nắp lon - 600K", "post_id": "PAGE_1",
                               "publish_at": (NOW - timedelta(days=1)).isoformat()}}}
    data = {"data": [
        {"id": "c1", "message": "giá sao shop", "created_time": "2026-12-23T10:00:00+0000", "from": {"id": "U1"}},
        {"id": "c2", "message": "còn không", "created_time": "2026-12-23T09:00:00+0000", "from": {"id": "U2"},
         "comments": {"data": [{"from": {"id": "PAGE"}}]}},
        {"id": "c3", "message": "Cảm ơn bạn", "created_time": "2026-12-23T08:00:00+0000", "from": {"id": "PAGE"}},
    ]}
    monkeypatch.setattr(engage, "_get", lambda path, **kw: data)
    found = engage.pending_comments(state, NOW)
    assert [c["comment_id"] for c in found] == ["c1"]
    assert found[0]["intent"] == "price" and found[0]["price"] == "600K"


def test_che_do_nhap_khong_gui(monkeypatch, capsys):
    monkeypatch.setenv("FB_PAGE_ID", "PAGE")
    monkeypatch.setattr(engage, "pending_comments", lambda state, sold=None: [
        {"kind": "bài ảnh", "name": "Túi len vàng nắp lon - 600K", "comment_id": "c1", "message": "giá?",
         "created": NOW, "who": "Lan", "intent": "price", "product": "túi len vàng nắp lon", "price": "600K",
         "private_ok": True, "sold": False}])
    sent = []
    monkeypatch.setattr(engage, "_post", lambda *a, **k: sent.append(a))
    engage.run_engage({"engage": {"auto_reply": False}}, {})
    assert not sent and "Gợi ý trả lời" in capsys.readouterr().out
    engage.run_engage({"engage": {"auto_reply": True}}, {}, send=False)
    assert not sent
    engage.run_engage({"engage": {"auto_reply": True}}, {})
    assert len(sent) == 2  # nhắn riêng + trả lời công khai


def test_fact_guard_chan_hen_gio_va_giao_tinh():
    import fact_guard
    allowed = ("Hàng có sẵn, giao trong ngày nội thành TP.HCM. Shop nhận làm theo yêu cầu, thường xong trong khoảng "
               "3-5 ngày.")
    assert fact_guard.scan_text("Làm xong trong 2 ngày", allowed)
    assert fact_guard.scan_text("Ship COD toàn quốc", allowed)
    assert fact_guard.scan_text("có gói quà", allowed)
    assert not fact_guard.scan_text("thường xong trong khoảng 3-5 ngày", allowed)
    assert not fact_guard.scan_text("Giao trong ngày nội thành TP.HCM", allowed)
