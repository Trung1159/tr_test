"""Luật chặn câu bịa: câu chưa được shop xác nhận phải bị bắt, câu đúng sự thật thì để yên."""
import pytest

import fact_guard as fg

SHOP = ("Hàng có sẵn, giao trong ngày nội thành TP.HCM. Đặt hàng: inbox Page hoặc nhắn Zalo 0393682903.\n"
        "Nón len gập gọn lại được (gập lại, gấp gọn, gấp lại đều đúng) — shop xác nhận 16/12.")


@pytest.mark.parametrize("text", [
    "Nón dễ gập gọn mang theo khi đi chơi",
    "Vành nón che mát cả ngày",
    "Đội lên mát rượi",
    "Chất len mềm êm, sờ rất thích",
    "Nón nhẹ tênh",
    "Giữ ấm đầu ngày se lạnh",
    "Chỉ còn 2 chiếc thôi nhé",
    "Vòng đầu 56cm",
    "Bình luận để nhận giá",
    "Gọi 0912345678 để đặt",
])
def test_chan_cau_chua_xac_nhan(text):
    assert fg.scan_text(text, SHOP), text


@pytest.mark.parametrize("text", [
    "Nón gập gọn lại được khi không đội. Vành nón che nắng.",
    "Hàng có sẵn, giao trong ngày nội thành TP.HCM.",
    "Nhắn Page hoặc Zalo 0393682903 để đặt nhé.",
    "Móc tay từng vòng len, viền xanh lá nổi bật.",
])
def test_de_yen_cau_dung(text):
    assert fg.scan_text(text, SHOP) == []


def test_xin_tuong_tac_khong_bao_gio_duoc_phep():
    # kể cả khi thông tin shop có chữ "bình luận", lời xin bình luận vẫn bị chặn
    assert fg.scan_text("Bình luận chữ Nón để nhận giá", SHOP + " bình luận")
