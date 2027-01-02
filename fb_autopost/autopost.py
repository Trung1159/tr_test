"""Tự động đăng bài lên Facebook Page từ ảnh trong Google Drive.

Quy trình mỗi lần chạy:
  1. Liệt kê các thư mục con trong thư mục Drive gốc (mỗi thư mục con = 1 mẫu).
  2. Chọn mẫu đầu tiên chưa được đăng (theo thứ tự tên thư mục).
  3. Tải toàn bộ ảnh của mẫu đó (+ file .txt mô tả nếu có).
  4. Gửi ảnh cho AI (Gemini miễn phí hoặc Claude) để viết caption bán hàng (bài ảnh + Reels).
  5. Đăng bài nhiều ảnh lên Facebook Page.
  6. Ghép ảnh thành video Reels 9:16 và đăng lên Page.
  7. Ghi lại mẫu đã đăng vào posted.json để không đăng lại.
"""

import argparse
import base64
import hashlib
import shutil
import html
import io
import math
import json
import mimetypes
import os
import random
import re
import sys
import subprocess
import time
import unicodedata
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

import anthropic
import requests
from google.oauth2 import service_account
from googleapiclient.discovery import build
from googleapiclient.http import MediaIoBaseDownload
from PIL import Image, ImageOps, ImageStat
from pillow_heif import register_heif_opener

import clipreel
import enhance
import fact_guard
import free_ai
import gemini_quota
import kho_nen
import reel
import remotion_reel
import stylelab
import scene
import engage
import kit
import weekly
import smooth
import studio

# Ảnh chụp từ iPhone thường là HEIC: cho Pillow đọc được và nhận diện đúng đuôi file.
register_heif_opener()
mimetypes.add_type("image/heic", ".heic")
mimetypes.add_type("image/heif", ".heif")

DRIVE_SCOPES = ["https://www.googleapis.com/auth/drive.readonly"]
IMAGE_MIME_PREFIX = "image/"
TEXT_MIME_TYPES = {"text/plain", "application/vnd.google-apps.document"}
FOLDER_MIME = "application/vnd.google-apps.folder"

# Giới hạn số ảnh mỗi bài để bài đăng gọn và tránh lỗi khi tải lên.
MAX_IMAGES_PER_POST = 10
# AI xem tối đa ngần này ảnh của 1 mẫu rồi chọn ra MIN..MAX ảnh đẹp nhất để đăng.
MAX_CANDIDATE_IMAGES = 20
MIN_SELECTED_IMAGES = 4
MAX_SELECTED_IMAGES = 6
REEL_IMAGES = 6  # Reels dùng 5–6 ảnh (khoảng 16–20 giây), lấy thêm từ ảnh không đăng trong bài
# Độ sâu tối đa khi tìm thư mục mẫu bên trong thư mục danh mục.
MAX_FOLDER_DEPTH = 2
# Gemini miễn phí: thời gian chờ mỗi lần gọi, số vòng thử lại và thời gian nghỉ giữa các vòng.
GEMINI_TIMEOUT = 75        # caption thường xong trong 10-40 giây; lâu hơn là máy chủ đang nghẽn
GEMINI_ROUNDS = 2
GEMINI_RETRY_WAIT = 30
GEMINI_MAX_MODELS = 4
GEMINI_BEST_TRIES = 2
GEMINI_BEST_WAIT = 20
# Ảnh gửi cho AI được thu nhỏ để giảm chi phí và tránh vượt giới hạn kích thước.
AI_IMAGE_MAX_SIDE = 1568

STATE_FILE = Path(os.environ.get("STATE_FILE", Path(__file__).parent / "posted.json"))
CONFIG_FILE = Path(__file__).parent / "config.json"
GROUP_CAPTION_FILE = Path(__file__).parent / "caption_nhom.md"
OUTPUT_DIR = Path(__file__).parent / "output"

CAPTION_SYSTEM_PROMPT = """Bạn là copywriter bán hàng online hàng đầu Việt Nam, chuyên viết nội dung Facebook Page có tỷ lệ chuyển đổi cao.

Nhiệm vụ: nhìn ảnh sản phẩm (một mẫu, có thể nhiều góc chụp, mỗi ảnh có nhãn "Ảnh N"), chọn ra những ảnh đẹp nhất để đăng, và viết nội dung tiếng Việt cho cả bài đăng ảnh lẫn video Reels của mẫu đó.

selected_images - số thứ tự (N trong nhãn "Ảnh N") của các ảnh sẽ được đăng:
- Chọn từ 4 đến 6 ảnh đẹp nhất; nếu có ít hơn 4 ảnh thì chọn tất cả.
- Ưu tiên ảnh rõ nét, đủ sáng, sản phẩm nổi bật, bố cục đẹp; loại ảnh mờ, tối, lệch khung, hoặc trùng góc chụp với ảnh đã chọn.
- Chọn các ảnh bổ sung cho nhau (toàn cảnh, cận chi tiết, góc khác, khi đội/đeo thử...).
- Ảnh đầu tiên trong danh sách là ảnh bìa (hiển thị to nhất): chọn ảnh đẹp và thu hút nhất.
- Viết caption dựa trên các ảnh đã chọn.

Quy tắc chung cho mọi trường văn bản:
- Viết tiếng Việt CÓ DẤU đầy đủ, chuẩn chính tả (kể cả chữ trên video). Tuyệt đối không viết không dấu.
- Bài có thể được đăng vào bất kỳ ngày nào: không nhắc thời điểm cụ thể như "cuối tuần", "hôm nay", "sáng nay", "tối nay".
- Viết như người thật, tránh "văn AI" (theo skill copywriting/social, bộ marketingskills):
  + Không dùng kiểu đối lập dàn dựng: "Không chỉ là X mà còn là Y", "Không phải X, mà là Y". Nói thẳng điều muốn nói kèm lý do cụ thể.
  + Không liệt kê phủ định: "Không A, không B, chỉ có C".
  + Không tự hỏi tự đáp hay úp mở bằng dấu hai chấm: "Điểm đặc biệt? Chính là...", "Bí mật nằm ở: ...".
  + Không dùng cụm sáo: "nâng tầm phong cách", "điểm nhấn hoàn hảo", "không thể bỏ qua", "món đồ không thể thiếu", "hoàn hảo cho mọi dịp", "khiến bạn tỏa sáng", "chân ái", "đốn tim".
  + Không câu mồi tương tác rỗng ("Bạn thấy sao?", "Đồng ý không?"); chỉ hỏi khi thật sự muốn khách trả lời.
  + Không dùng dấu gạch ngang dài (—). Mỗi chi tiết phải cụ thể (màu, chất liệu, chi tiết thấy trong ảnh), không khen chung chung.
- Tâm lý mua hàng, dùng trung thực (theo skill marketing-psychology):
  + Chỉ 1 hành động chính trong lời kêu gọi: nhắn tin Page hoặc Zalo theo thông tin shop, kèm 1 lý do cụ thể có thật để nhắn (đặt mẫu có sẵn, hỏi đổi màu / đặt riêng nếu shop nhận làm theo yêu cầu, giao trong ngày nội thành nếu thông tin shop ghi).
  + TUYỆT ĐỐI KHÔNG xin tương tác: không "comment/bình luận + từ khoá", không "tag bạn bè", không "share/chia sẻ bài", không "gửi ngay cho cô bạn...", không "thả tim". Facebook giảm hiển thị bài xin tương tác (engagement bait), Page dùng lặp lại bị giảm cả trang; Page cũng không có trả lời tự động nên khách comment xong phải chờ. Câu như vậy sẽ bị tự động thay bằng lời mời nhắn tin.
  + Khi nhắc nhận làm theo yêu cầu, nhấn vào việc khách được tự chọn màu, kiểu: món đồ mình góp ý tạo ra thì mình quý hơn.
  + KHÔNG nói khan hiếm ("số lượng có hạn", "chỉ còn", "sắp hết", "duy nhất") trừ khi thông tin shop ghi rõ; không bịa đánh giá hay số khách đã mua.
- Chỉ khẳng định điều thấy trong ảnh hoặc có trong thông tin shop. KHÔNG tự thêm: gập gọn/bỏ túi, giữ ấm, chống nắng/nước, loại len cụ thể (cotton, len sữa...), kích thước/vòng đầu, độ bền/không phai/không xù, bảo hành, freeship, khuyến mãi, "bán chạy", thời gian đan. Bài có câu như vậy sẽ bị tự động xoá câu đó.

post_caption - caption bài đăng ảnh, NGẮN và tự nhiên như chủ shop tự viết (người dùng 23/12: caption cũ dài, nhiều dòng emoji lặp lại đoạn mô tả, đọc ra "văn AI"). Mục tiêu: dừng lướt, ra đơn. Đúng 4 phần, các phần cách nhau bằng một dòng trống (\n\n):
1. Dòng đầu (tối đa 14 từ, 1 emoji): người đọc chỉ thấy dòng này trước khi bấm "Xem thêm". Viết theo đúng KIỂU HOOK được giao trong phần thông tin mẫu, gắn với chính mẫu này (màu, chi tiết riêng, hợp làm quà cho ai), tự nghĩ câu mới; KHÔNG dùng lại hay chỉ đổi vài chữ các câu mở đầu đã dùng gần đây (được liệt kê bên dưới). Loại sản phẩm (túi len nắp lon, nón len bucket...) nên nằm trong khoảng 10 chữ đầu của bài (dòng đầu hoặc đầu phần 2) vì Facebook và TikTok tìm kiếm theo chữ trong bài.
2. 1-2 câu văn xuôi: chỉ 2-3 chi tiết đáng nhớ nhất THẤY trong ảnh (màu, cách móc, nắp lon, quai, khoá, đế...), có thể thêm 1 cảm giác nhìn thấy được (vd nắp lon bắt sáng) hoặc gợi phối đồ. Nếu thông tin shop có số liệu thật thì dùng 1 con số. KHÔNG viết danh sách gạch đầu dòng, KHÔNG mở đầu dòng bằng emoji, không lặp lại ý của dòng đầu.
3. 1 đoạn chốt 2-3 câu: giá + tình trạng (hàng có sẵn, giao trong ngày... đúng thông tin shop) + mời nhắn tin Page hoặc Zalo (đúng số trong thông tin shop, chỉ ghi số 1 lần) để đặt chính mẫu này. Nếu shop nhận làm theo yêu cầu: thêm 1 câu ngắn, mỗi bài diễn đạt khác (vd "Thích màu khác thì shop nhận làm theo yêu cầu."), không chép nguyên văn đoạn thông tin shop. Không xin comment/tag/share.
4. Dòng cuối: đúng 3 hashtag cụ thể: 1 thẻ loại sản phẩm chính (vd #tuinaplon, #nonbucketlen), #tuilenhandmade hoặc #nonlenhandmade, và #phukienlenhandmade hoặc 1 thẻ dịp dùng (vd #quanoel, #quatanghandmade). Không dùng thẻ chung chung như #handmade, #crochet, #fyp.
- Tổng 45-80 từ (khoảng 300-450 ký tự), cả bài 1-2 emoji. Giọng thân thiện, tự nhiên; xưng "shop", gọi khách là "bạn" hoặc "nàng". Câu dài ngắn xen nhau, không câu nào chỉ để khen chung chung.
- Giá, khuyến mãi, size... phải đúng như thông tin shop cung cấp (kể cả giá ghi trong tên thư mục).

reel_caption - mô tả cho video Reels:
- 1-2 câu (dưới 35 từ, phần trước hashtag dưới 150 ký tự vì TikTok chỉ hiện chừng ấy), giọng trẻ trung, mở đầu bằng hook hoặc câu hỏi, có 1-2 emoji, khác với post_caption và khác các Reels gần đây. Có tên loại sản phẩm (túi len nắp lon, nón len...) trong câu đầu để TikTok/Facebook tìm kiếm thấy.
- Khớp ý với chữ trên video (video_headline), nói tiếp điều video gợi ra.
- Reels được Facebook ưu tiên khi được lưu và gửi đi: nói rõ món này hợp làm quà cho ai / phối với gì để người xem TỰ muốn gửi, nhưng không ra lệnh "gửi cho bạn", "share", "tag".
- Có giá và lời mời nhắn tin Page hoặc Zalo để đặt (không xin comment); nếu shop có nhận làm theo yêu cầu thì nhắc rất ngắn ("nhận làm theo yêu cầu").
- 3-4 hashtag cuối (có #reels; TikTok cho tối đa 5).

video_headline - chữ hiển thị phía trên video, hiện ngay 0,3 giây đầu; người xem quyết định lướt hay xem trong 1-2 giây nên đây là phần quan trọng nhất của video (Reels 15-20 giây, dùng cho cả TikTok):
- 3-7 từ, chọn 1 trong 3 kiểu (ưu tiên kiểu 1 khi mẫu có chi tiết lạ như nắp lon):
  1. Câu hỏi gợi tò mò bằng giọng người xem, video trả lời ngay ở cảnh sau qua video_beats[0]. Ví dụ: "Thứ lấp lánh trên túi này là gì?" → beat 1 "Là nắp lon bạc"; "Nón này móc từ đâu ra?" → "Từ đỉnh nón, từng vòng".
  2. Nêu thẳng chi tiết lạ nhìn thấy ngay. Ví dụ: "Nắp lon bạc móc vào len", "Viền răng cưa nâu trên nón trắng".
  3. Gọi đúng kiểu người hợp với mẫu. Ví dụ: "Cho cô bạn mê màu pastel", "Ai thích đồ lấp lánh nhẹ nhàng".
- Loại sản phẩm (túi len, nón len...) phải có trong video_headline hoặc video_beats[0]. Không mở đầu bằng "Mình"/"Shop"; không nói hết mọi thứ, để hình ảnh làm phần còn lại.
- KHÔNG ghi giá (giá đã hiện riêng trên video). KHÔNG dùng emoji (font video không hiển thị được). Không dùng từ sáo ("độc lạ", "không đụng hàng", "siêu xinh").

video_beats - 3 dòng chữ rất ngắn, mỗi dòng hiện 1 lần trên vài cảnh liền nhau (mỗi dòng ~2-4 giây):
- Dòng 1 trả lời hoặc nối tiếp ngay video_headline (người xem ở lại để biết câu trả lời); dòng 2-3 mỗi dòng 1 chi tiết khác THẤY trong ảnh hoặc có trong thông tin shop (màu len, nắp lon, quai, đế, khoá, dịp dùng...).
- Mỗi dòng 2-6 từ, tối đa 28 ký tự. Không giá, không emoji, không lặp lại video_headline. Ví dụ: "Là nắp lon bạc", "Quai đeo chéo rảnh tay".
- Chỉ tả cái THẤY (màu, sọc, nắp lon, khoá, quai, chân đinh). KHÔNG nói độ bền ("chắc chắn", "bền"), chất liệu không có trong thông tin shop ("da", "da PU", "cotton"), khả năng giữ dáng ("đứng form", "giữ phom"): nhìn ảnh không biết được.

video_cta - chữ hiển thị phía dưới video:
- Tối đa 8 từ, mời nhắn tin để đặt (vd "Nhắn shop để đặt nón này", "Inbox Page để đặt mẫu này"). KHÔNG "comment/bình luận", KHÔNG emoji.

group_caption - lời dẫn khi chia sẻ bài vào các nhóm handmade trên Facebook:
- Giọng người làm đồ handmade kể chuyện, xưng "mình", gần gũi như đang chia sẻ với hội cùng sở thích; ít chất quảng cáo.
- Kể ngắn về sản phẩm: cảm hứng, quá trình làm, chất liệu, chi tiết mình thích (dựa trên ảnh và thông tin shop, không bịa).
- Không hô hào "mua ngay", không tạo áp lực khan hiếm, không xin comment/tag; kết bằng lời mời nhẹ nhàng (ai thích thì ghé Page hoặc inbox/Zalo mình).
- Nếu shop có nhận làm theo yêu cầu: nhắc nhẹ 1 câu kiểu "mình cũng nhận làm theo yêu cầu, ai thích mẫu/màu riêng thì cứ nhắn hoặc gọi mình nhé".
- Khác hẳn post_caption về câu chữ, và KHÔNG mở đầu giống các caption nhóm gần đây (vd tránh lặp "Chào cả nhà, mình vừa hoàn thành..."). 40-70 từ, 2 đoạn, emoji ít (1-2), tối đa 2 hashtag."""

CONTENT_SCHEMA = {
    "type": "object",
    "properties": {
        "post_caption": {"type": "string"},
        "reel_caption": {"type": "string"},
        "video_headline": {"type": "string"},
        "video_cta": {"type": "string"},
        "video_beats": {"type": "array", "items": {"type": "string"}},
        "group_caption": {"type": "string"},
        "selected_images": {"type": "array", "items": {"type": "integer"}},
    },
    "required": ["selected_images", "post_caption", "reel_caption", "video_headline", "video_cta", "video_beats",
                 "group_caption"],
    "additionalProperties": False,
}
GEMINI_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        key: {"type": "ARRAY", "items": {"type": "INTEGER" if spec["items"]["type"] == "integer" else "STRING"}}
        if spec["type"] == "array" else {"type": "STRING"}
        for key, spec in CONTENT_SCHEMA["properties"].items()
    },
    "required": CONTENT_SCHEMA["required"],
    "propertyOrdering": CONTENT_SCHEMA["required"],
}
def gemini_schema(schema: dict) -> dict:
    """Chuyển JSON schema (dạng dùng cho Claude) sang dạng schema của Gemini."""
    kinds = {"string": "STRING", "integer": "INTEGER", "number": "NUMBER", "boolean": "BOOLEAN"}
    out = {"type": "OBJECT", "properties": {}, "required": schema["required"],
           "propertyOrdering": schema["required"]}
    for key, spec in schema["properties"].items():
        if spec["type"] == "array":
            out["properties"][key] = {"type": "ARRAY", "items": {"type": kinds[spec["items"]["type"]]}}
        elif spec["type"] == "object":
            out["properties"][key] = gemini_schema(spec)
        else:
            out["properties"][key] = {"type": kinds[spec["type"]]}
    return out


# Vòng tự chấm điểm và sửa (theo skill post-scorer / reels-scripting, bộ social-media-skills).
REVIEW_MIN_SCORE = 42   # tổng /50: dưới mức này thì dùng bản AI đã sửa
REVIEW_FIELDS = ["post_caption", "reel_caption", "video_headline", "group_caption"]
REVIEW_SYSTEM_PROMPT = """Bạn là biên tập viên nội dung bán hàng trên Facebook, khó tính và trung thực.
Nhận bản nháp nội dung cho 1 mẫu phụ kiện len (caption bài ảnh, caption Reels, chữ đầu video, caption chia sẻ nhóm)
cùng thông tin mẫu, giọng thương hiệu và các câu mở đầu đã dùng gần đây.

Chấm post_caption theo 5 tiêu chí, mỗi tiêu chí 1-10, có lý do ngắn:
1. hook: dòng đầu có khiến người đang lướt dừng lại không? Cụ thể (màu, chi tiết, khung cảnh, con số có thật) hay chung chung? Có khác hẳn các câu mở đầu gần đây không?
2. value: người đọc có thấy rõ món này đẹp ở đâu, dùng vào dịp nào, hợp với ai không? Có cho người đọc 1 lý do cụ thể để lưu bài hoặc gửi cho một người bạn không (gửi/chia sẻ là tín hiệu giúp bài đến được người chưa theo dõi Page)?
3. structure: dễ đọc trên điện thoại (đoạn ngắn, dòng ý nổi bật), đi đúng khung bài được giao, lời kêu gọi rõ ràng.
4. voice: đúng giọng thương hiệu, đọc như người thật viết; trừ điểm nặng nếu có "văn AI": đối lập dàn dựng ("không chỉ... mà còn..."), tự hỏi tự đáp, cụm sáo ("nâng tầm phong cách", "điểm nhấn hoàn hảo"...), khen chung chung, lặp cách nói của các bài gần đây.
5. readiness: đủ giá, ý nhận làm theo yêu cầu, lời mời nhắn tin Page/Zalo, hashtag; không có thông tin bịa; trừ điểm nặng nếu xin comment/tag/share (Facebook giảm hiển thị).

Sau đó viết lại các trường để đạt điểm cao nhất có thể:
- Giữ đúng mọi thông tin thật (giá, chi tiết sản phẩm, số điện thoại, giao hàng, nhận làm theo yêu cầu). Tuyệt đối không thêm thông tin không có trong bản nháp hoặc thông tin mẫu.
- Giữ bố cục 7 phần của post_caption và các giới hạn độ dài của từng trường như bản nháp.
- video_headline: 4-7 từ, có loại sản phẩm, tạo tò mò hoặc bất ngờ trong 2 giây đầu, không giá, không emoji, không mở đầu bằng "Mình"/"Shop".
- reel_caption khớp ý với chữ trên video.
- Lời kêu gọi chỉ 1 hành động chính: nhắn tin Page hoặc Zalo. Không xin comment/tag/share.
- Nếu một trường đã tốt, giữ nguyên.
- Tiếng Việt có dấu đầy đủ."""
REVIEW_SCHEMA = {
    "type": "object",
    "properties": {
        "hook": {"type": "integer"}, "value": {"type": "integer"}, "structure": {"type": "integer"},
        "voice": {"type": "integer"}, "readiness": {"type": "integer"},
        "notes": {"type": "string"},
        **{k: {"type": "string"} for k in REVIEW_FIELDS},
    },
    "required": ["hook", "value", "structure", "voice", "readiness", "notes", *REVIEW_FIELDS],
    "additionalProperties": False,
}
VOICE_FILE = Path(__file__).parent / "voice.md"
PRICE_RE = re.compile(r"\d[\d.,]*\s*(?:k|K|nghìn|ngàn|đ|vnđ|VNĐ|vnd|VND|đồng)(?![\w])")


# ---------------------------------------------------------------------------
# Trạng thái đã đăng
# ---------------------------------------------------------------------------

def load_state() -> dict:
    if STATE_FILE.exists():
        return json.loads(STATE_FILE.read_text(encoding="utf-8"))
    return {"posted": {}}


VN_TZ = timezone(timedelta(hours=7))
MIN_SCHEDULE_LEAD = timedelta(minutes=15)  # Facebook cần hẹn giờ ít nhất 10 phút sau thời điểm gọi API


def entry_day(entry: dict):
    """Ngày (giờ VN) bài của mẫu này lên Page: ngày hẹn giờ nếu có, không thì ngày đăng."""
    when = entry.get("publish_at") or entry.get("posted_at")
    return datetime.fromisoformat(when).astimezone(VN_TZ).date() if when else None


def day_taken(state: dict, day) -> bool:
    """Ngày đã có bài ảnh mẫu. Ngày chỉ có Reels đăng lại của mẫu cũ vẫn tính là trống: mẫu mới đăng được,
    Reels của mẫu mới dời sang giờ phụ (reel_alt) để không trùng giờ với Reels đăng lại."""
    return any(entry_day(e) == day for e in state["posted"].values())


def posted_today(state: dict) -> bool:
    """Hôm nay (giờ Việt Nam) đã có bài (đã đăng hoặc đã hẹn giờ) chưa."""
    return day_taken(state, datetime.now(VN_TZ).date())


def slot_time(day, hhmm: str) -> datetime:
    h, m = (int(x) for x in hhmm.split(":"))
    return datetime(day.year, day.month, day.day, h, m, tzinfo=VN_TZ)


def next_publish_day(state: dict, times: dict, now: datetime | None = None, max_days: int = 1):
    """Ngày gần nhất còn trống để hẹn giờ: hôm nay nếu còn kịp giờ đăng bài ảnh, không thì ngày mai.

    Chỉ hẹn trước tối đa tới ngày mai, nên dù GitHub chạy lịch trễ bao nhiêu, chỉ cần mỗi ngày có
    1 lượt chạy là mỗi ngày có đúng 1 bài, đăng đúng giờ.
    """
    now = now or datetime.now(VN_TZ)
    today = now.astimezone(VN_TZ).date()
    for day in (today + timedelta(days=i) for i in range(max_days + 1)):
        if slot_time(day, times["photo"]) - now < MIN_SCHEDULE_LEAD:
            continue
        if not day_taken(state, day):
            return day
    return None


def in_post_window(config: dict) -> bool:
    """Lượt chạy theo lịch chỉ được đăng trong khung giờ cho phép (giờ Việt Nam).

    GitHub có thể chạy lịch trễ nhiều giờ; nếu không chặn, lượt 9:00 bị trễ tới tối
    sẽ đăng bài vào buổi tối (hoặc sang ngày khác) thay vì sáng hôm sau.
    """
    start, end = config.get("post_window", [9, 15])
    hour = datetime.now(timezone(timedelta(hours=7))).hour
    if start <= hour < end:
        return True
    print(f"Lượt chạy theo lịch bị GitHub chạy trễ ({hour}h giờ VN, ngoài khung {start}h–{end}h), "
          "bỏ qua để không đăng sai giờ.")
    return False


def save_state(state: dict) -> None:
    STATE_FILE.write_text(json.dumps(state, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


# ---------------------------------------------------------------------------
# Cấu hình
# ---------------------------------------------------------------------------

def load_config() -> dict:
    """Đọc config.json; biến môi trường cùng tên (viết hoa) được ưu tiên hơn."""
    config = json.loads(CONFIG_FILE.read_text(encoding="utf-8")) if CONFIG_FILE.exists() else {}
    for key in ("drive_folder", "shop_info"):
        env = os.environ.get(key.upper(), "").strip()
        if env:
            config[key] = env
    # Page ID không phải bí mật nên có thể để trong config.json thay cho secret FB_PAGE_ID.
    if config.get("fb_page_id") and not os.environ.get("FB_PAGE_ID", "").strip():
        os.environ["FB_PAGE_ID"] = str(config["fb_page_id"]).strip()
    return config


def folder_id_from(value: str) -> str:
    """Nhận link thư mục Drive hoặc ID, trả về ID."""
    match = re.search(r"/folders/([\w-]+)", value) or re.search(r"[?&]id=([\w-]+)", value)
    return match.group(1) if match else value.strip()


def check_setup(config: dict, dry_run: bool) -> None:
    missing = []
    if not config.get("drive_folder"):
        missing.append("drive_folder trong fb_autopost/config.json (link thư mục Drive)")
    if not (os.environ.get("GEMINI_API_KEY") or os.environ.get("ANTHROPIC_API_KEY")):
        missing.append("secret GEMINI_API_KEY (miễn phí) hoặc ANTHROPIC_API_KEY")
    if not dry_run:
        for name in ("FB_PAGE_ID", "FB_PAGE_ACCESS_TOKEN"):
            if not os.environ.get(name):
                missing.append(f"secret {name}")
    if missing:
        raise SystemExit("Thiếu cài đặt:\n  - " + "\n  - ".join(missing))


# ---------------------------------------------------------------------------
# Google Drive
#
# Mặc định đọc thư mục được chia sẻ "Bất kỳ ai có đường liên kết" mà không cần
# tài khoản Google Cloud. Nếu có GOOGLE_SERVICE_ACCOUNT_JSON/FILE thì dùng Drive API.
# ---------------------------------------------------------------------------

class PublicDrive:
    LIST_URL = "https://drive.google.com/embeddedfolderview?id={id}"
    DOWNLOAD_URLS = (
        "https://drive.usercontent.google.com/download?id={id}&export=download&confirm=t",
        "https://drive.google.com/uc?export=download&id={id}",
    )
    ENTRY_RE = re.compile(
        r'<a href="(?P<href>[^"]+)"[^>]*>.*?<div class="flip-entry-title">(?P<name>.*?)</div>',
        re.S,
    )

    def list_children(self, folder_id: str) -> list[dict]:
        resp = requests.get(self.LIST_URL.format(id=folder_id), timeout=60)
        if resp.status_code != 200:
            raise RuntimeError(
                f"Không đọc được thư mục Drive {folder_id} (HTTP {resp.status_code}). "
                "Hãy chia sẻ thư mục ở chế độ 'Bất kỳ ai có đường liên kết đều có thể xem'."
            )
        files = []
        for m in self.ENTRY_RE.finditer(resp.text):
            href, name = html.unescape(m.group("href")), html.unescape(m.group("name")).strip()
            if folder := re.search(r"/folders/([\w-]+)", href):
                files.append({"id": folder.group(1), "name": name, "mimeType": FOLDER_MIME})
            elif doc := re.search(r"/document/d/([\w-]+)", href):
                files.append({"id": doc.group(1), "name": name,
                              "mimeType": "application/vnd.google-apps.document"})
            elif f := re.search(r"/file/d/([\w-]+)", href):
                mime = mimetypes.guess_type(name)[0] or "application/octet-stream"
                files.append({"id": f.group(1), "name": name, "mimeType": mime})
        return sorted(files, key=lambda f: f["name"])

    def download(self, file: dict) -> bytes:
        if file["mimeType"] == "application/vnd.google-apps.document":
            urls = [f"https://docs.google.com/document/d/{file['id']}/export?format=txt"]
        else:
            urls = [u.format(id=file["id"]) for u in self.DOWNLOAD_URLS]
        for url in urls:
            resp = requests.get(url, timeout=120)
            content_type = resp.headers.get("Content-Type", "")
            if resp.status_code == 200 and "text/html" not in content_type:
                return resp.content
        raise RuntimeError(f"Không tải được file '{file['name']}' từ Drive.")


class ApiDrive:
    def __init__(self):
        self.service = drive_service()

    def list_children(self, folder_id: str) -> list[dict]:
        return list_children(self.service, folder_id)

    def download(self, file: dict) -> bytes:
        return download_file(self.service, file)


def pick_music(drive, root_folder_id: str) -> bytes | None:
    """Chọn ngẫu nhiên 1 file nhạc đặt trực tiếp trong thư mục gốc (nếu có)."""
    tracks = [f for f in drive.list_children(root_folder_id) if f["mimeType"].startswith("audio/")]
    if not tracks:
        return None
    track = random.choice(tracks)
    print(f"Nhạc nền: {track['name']}")
    return drive.download(track)


MIXKIT_URLS = {
    "music": "https://assets.mixkit.co/music/{n}/{n}.mp3",
    "sfx": "https://assets.mixkit.co/active_storage/sfx/{n}/{n}-preview.mp3",
}
# Bản sao âm thanh của thư viện trên Drive (dự phòng khi không tải được từ Mixkit).
LIBRARY_AUDIO_DIRS = {
    "music": [(("style", "clips", "music"), "{id}.mp4"), (("remotion", "public", "stylelab", "audio"), "{id}.mp3")],
    "sfx": [(("remotion", "public", "stylelab", "audio"), "{id}.mp3")],
}


def norm_name(name: str) -> str:
    """'clips (1)', 'style ' -> 'clips', 'style' (Drive thêm số khi tải trùng tên)."""
    return re.sub(r"\s*\(\d+\)$", "", name.strip().lower())


class LibraryAudio:
    """Nhạc nền / SFX Mixkit của TuNnD Style Library: tải từ Mixkit, dự phòng bản trên Drive."""

    def __init__(self, drive, root_folder_id: str | None):
        self.drive, self.root, self.cache = drive, root_folder_id, {}

    def _children(self, folder_id: str) -> list[dict]:
        if folder_id not in self.cache:
            try:
                self.cache[folder_id] = self.drive.list_children(folder_id)
            except Exception as exc:
                print(f"Không đọc được thư mục âm thanh trên Drive: {exc}")
                self.cache[folder_id] = []
        return self.cache[folder_id]

    def _drive_file(self, path: tuple, filename: str) -> bytes | None:
        if not (self.drive and self.root):
            return None
        folder = self.root
        for part in path:
            match = next((f for f in self._children(folder)
                          if f["mimeType"] == FOLDER_MIME and norm_name(f["name"]) == part), None)
            if not match:
                return None
            folder = match["id"]
        file = next((f for f in self._children(folder) if f["name"].strip() == filename), None)
        return self.drive.download(file) if file else None

    def get(self, sound_id: str, kind: str) -> tuple[bytes, float] | None:
        """(dữ liệu, giây bắt đầu) hoặc None."""
        url = MIXKIT_URLS[kind].format(n=sound_id.removeprefix("mk_"))
        try:
            resp = requests.get(url, timeout=60, headers={"User-Agent": "Mozilla/5.0"})
            if resp.status_code == 200 and len(resp.content) > 5000 and b"<html" not in resp.content[:500].lower():
                start = 0.0
                if kind == "music":
                    length = stylelab.audio_duration(resp.content)
                    start = float(stylelab.MUSIC_FROM.get(sound_id, 0))
                    if length and start + stylelab.MAX_SECONDS > length:
                        start = max(0.0, length - stylelab.MAX_SECONDS - 1)
                return resp.content, start
        except requests.RequestException:
            pass
        for path, pattern in LIBRARY_AUDIO_DIRS[kind]:
            data = self._drive_file(path, pattern.format(id=sound_id))
            if data:
                return data, 0.0  # bản trên Drive đã cắt sẵn đoạn hay nhất
        return None


def choose_reel_style(config: dict, state: dict) -> str:
    """Kiểu Reels: cố định nếu config chỉ định, mặc định xoay vòng qua các kiểu của thư viện."""
    setting = os.environ.get("REEL_STYLE") or config.get("reel_style", "rotate")
    if setting in stylelab.STYLES:
        return setting
    order = [s for s in config.get("reel_styles", stylelab.ROTATION) if s in stylelab.STYLES] or stylelab.ROTATION
    if setting == "auto":
        return auto_reel_style(order, state)
    return order[len(state["posted"]) % len(order)]


AUTO_MIN_SAMPLES = 2   # mỗi kiểu cần ít nhất 2 Reels có số liệu trước khi so sánh
AUTO_KEEP = 4          # sau đó chỉ xoay vòng giữa 4 kiểu hiệu quả nhất


def reel_score(entry: dict) -> float | None:
    """Điểm 1 Reels: lượt xem nếu Facebook cho đọc, không thì tổng tương tác (x20 cho cùng thang)."""
    st = entry.get("stats", {}).get("reel") or {}
    if st.get("plays") is not None:
        return float(st["plays"])
    eng = [st.get(k) for k in ("reactions", "comments", "shares")]
    if any(v is not None for v in eng):
        return 20.0 * sum(v or 0 for v in eng)
    return None


def auto_reel_style(order: list[str], state: dict) -> str:
    """Thử đều mọi kiểu trước; khi đủ số liệu thì chỉ dùng các kiểu được xem nhiều nhất."""
    entries = sorted(state["posted"].values(), key=lambda e: e.get("publish_at") or e.get("posted_at") or "")
    samples: dict[str, list[float]] = {s: [] for s in order}
    used = {s: 0 for s in order}
    for e in entries:
        style = e.get("reel_style")
        if style in samples:
            used[style] = sum(1 for x in entries if x.get("reel_style") == style)
            if (score := reel_score(e)) is not None:
                samples[style].append(score)
    last_use = {s: max((i for i, e in enumerate(entries) if e.get("reel_style") == s), default=-1) for s in order}
    lacking = [s for s in order if len(samples[s]) < AUTO_MIN_SAMPLES]
    if lacking:
        # ưu tiên kiểu dùng ít nhất, rồi kiểu lâu chưa dùng
        return min(lacking, key=lambda s: (used[s], last_use[s], order.index(s)))
    ranked = sorted(order, key=lambda s: -sum(samples[s]) / len(samples[s]))
    best = ranked[:AUTO_KEEP]
    return min(best, key=lambda s: last_use[s])


REEL_BG_USED: str | None = None  # nền Reels kiểu khung vừa chọn (ghi vào posted.json "reel_bg" khi đăng Reels)


def reel_background(label: str) -> bytes | None:
    """Ảnh nền mùa lễ cho Reels kiểu khung: lấy 1 nền trong kho nền đúng loại sản phẩm và dịp hiện tại,
    tránh nền của 4 Reels gần nhất (mẫu khác), cố định theo tên mẫu để bản xem trước và bản đăng giống nhau.
    Không có thì None (nền màu)."""
    global REEL_BG_USED
    REEL_BG_USED = None
    try:
        items = kho_nen.load()["items"]
        subject = scene.subject_for(label.split("/")[0].strip())
        theme = scene.theme_for(datetime.now(VN_TZ).date())
        pool = [e for e in items if e["subject"] == subject and e["theme"] == theme] or \
            [e for e in items if e["theme"] == theme] or items
        if not pool:
            return None
        name = label.split("/")[-1].strip()
        others = sorted((e for e in load_state()["posted"].values() if e.get("reel_bg") and e.get("name") != name),
                        key=lambda e: e.get("reel_publish_at") or "", reverse=True)
        recent = {e["reel_bg"] for e in others[:4]}
        pool = sorted([e for e in pool if e["file"] not in recent] or pool, key=lambda e: e["file"])
        # Băm cả tên mẫu (trước đây lấy số dư của chuỗi byte nên chỉ phụ thuộc ký tự cuối: mọi mẫu "... - 300K"
        # đều ra cùng 1 nền)
        pick = pool[int(hashlib.md5(label.encode("utf-8")).hexdigest(), 16) % len(pool)]
        print(f"Nền Reels kiểu khung: {pick['file']}")
        REEL_BG_USED = pick["file"]
        return (kho_nen.DIR / pick["file"]).read_bytes()
    except Exception as exc:
        print(f"Không lấy được nền Reels ({exc}), dùng nền màu.")
        return None


RECENT_MUSIC = 6  # không dùng lại bản nhạc của 6 Reels gần nhất (đỡ trùng nhạc giữa các ngày liền nhau)


def recent_music(state: dict | None = None, n: int = RECENT_MUSIC) -> list[str]:
    """Mã nhạc Mixkit của n Reels gần nhất (Reels mẫu mới, Reels đăng lại, Reels bộ sưu tập)."""
    try:
        state = state or load_state()
    except Exception:
        return []
    used = [(e.get("reel_publish_at") or e.get("publish_at") or "", e.get("reel_music"))
            for e in state.get("posted", {}).values()]
    used += [(r.get("publish_at") or "", r.get("music")) for r in (state.get("reel_remakes") or {}).values()]
    used += [(c.get("publish_at") or "", c.get("music")) for c in (state.get("content_posts") or {}).values()]
    return [m for _, m in sorted((u for u in used if u[1]), reverse=True)[:n]]


def fresh_music_order(pool: list[str], state: dict | None = None) -> list[str]:
    """Thứ tự thử nhạc: ngẫu nhiên, bản chưa dùng gần đây trước, bản vừa dùng để cuối."""
    order = random.sample(pool, len(pool))
    recent = set(recent_music(state))
    return [s for s in order if s not in recent] + [s for s in order if s in recent]


REEL_VARIANTS = 5  # số kiểu dựng Reels sang mịn (LuxeReel.tsx: tạp chí, thanh lịch, tối giản, cổ điển, hiện đại mềm)


def reel_variant(content: dict) -> int:
    """Kiểu dựng Reels: theo ngày đăng (content["_variant"]), không có thì theo ngày hôm nay."""
    return int(content.get("_variant", date.today().toordinal() % REEL_VARIANTS)) % REEL_VARIANTS


def make_reel(drive, root_folder_id, images: list[bytes], content: dict, label: str, style: str,
              config: dict, out_path: Path, videos: list[dict] | None = None) -> Path:
    price_match = PRICE_RE.search(label.split("/")[-1])
    price = re.sub(r"\s+", "", price_match.group(0)).upper() if price_match else None
    headline = content["video_headline"]
    if price:  # giá đã hiện riêng trên video
        headline = re.sub(r"\s{2,}", " ", PRICE_RE.sub("", headline)).strip(" -–·|,:") or headline
    layout = config.get("reel_layout", "classic")
    # Kiểu sang mịn: nhạc nhẹ và tiếng giá êm riêng (khung hình do layout "luxe" quyết định)
    cfg = stylelab.STYLES["luxe" if layout == "luxe" and style == "story" else style]
    library = LibraryAudio(drive, root_folder_id)
    music, start = None, 0.0
    for sound_id in fresh_music_order(cfg["music"]):
        got = library.get(sound_id, "music")
        if got:
            music, start = got
            content["_music"] = sound_id
            print(f"Nhạc nền thư viện: {sound_id} ({cfg['label'].split(' (')[0]})")
            break
    if music is None and drive:
        music = pick_music(drive, root_folder_id)
    sfx = {}
    for sound_id in set(cfg.get("sfx", {}).values()):
        got = library.get(sound_id, "sfx")
        if got:
            sfx[sound_id] = got[0]
    print(f"Kiểu Reels: {style} – {cfg['label']}" + (f", SFX: {', '.join(sorted(sfx))}" if sfx else ""))
    brand = config.get("reel_brand", "Phụ kiện len · Handmade")
    subline = config.get("reel_subline", "Hàng có sẵn · Giao trong ngày TP.HCM")
    background = reel_background(label) if layout == "frame" else None
    if videos and drive and config.get("video_reels", True) and clipreel.available():
        try:
            return make_clip_reel(drive, videos, images, content, label, price, headline, brand, config, out_path,
                                  music, start, sfx.get(cfg.get("sfx", {}).get("price")), background)
        except Exception as exc:  # video lỗi: vẫn có Reels dựng từ ảnh
            print(f"Dựng Reels từ video quay lỗi ({exc}), dựng từ ảnh như cũ.")
    if style == "story":
        try:
            return remotion_reel.render_story(
                images, content.get("video_hook") or headline, content.get("video_beats") or [], price,
                config.get("reel_note", "Hàng có sẵn\nGiao trong ngày TP.HCM"), content["video_cta"],
                config.get("reel_contact", "Inbox Page · Zalo 0393682903"), brand, out_path,
                music=music, music_start=start, price_sfx=sfx.get(cfg.get("sfx", {}).get("price")),
                text_style=config.get("reel_text_style", "sticker"), layout=layout, background=background,
                variant=reel_variant(content), intro=content.get("_intro") or config.get("reel_intro", "pop"),
            )
        except Exception as exc:  # Remotion lỗi: dựng bằng kiểu cũ để vẫn có Reels
            print(f"Dựng Reels kiểu story lỗi ({exc}), dùng kiểu lux_gold.")
            style = "lux_gold"
            content["_actual_style"] = style
    elif style in stylelab.REMOTION_STYLES:
        try:
            return remotion_reel.render(
                images, headline, content["video_cta"], price, brand, subline, out_path,
                music=music, music_start=start, price_sfx=sfx.get(cfg.get("sfx", {}).get("price")),
            )
        except Exception as exc:  # Remotion lỗi: dựng bằng kiểu cũ để vẫn có Reels
            print(f"Dựng Reels bằng Remotion lỗi ({exc}), dùng kiểu lux_gold.")
            style = "lux_gold"
            content["_actual_style"] = style
    try:
        return stylelab.build(
            images, style, headline, content["video_cta"], out_path, music, price,
            brand=brand, subline=subline, music_start=start, sfx=sfx,
        )
    except Exception as exc:  # không để lỗi dựng video kiểu mới làm hỏng bài đăng
        print(f"Dựng kiểu {style} lỗi ({exc}), dùng kiểu video cơ bản.")
        return reel.build_reel(images, content["video_headline"], content["video_cta"], out_path, music)


CLIP_WORK = OUTPUT_DIR / "clips"


def make_clip_reel(drive, videos: list[dict], images: list[bytes], content: dict, label: str, price: str | None,
                   headline: str, brand: str, config: dict, out_path: Path, music, music_start: float,
                   price_sfx, background: bytes | None = None) -> Path:
    """Reels từ video quay thật (chọn đoạn đẹp nhất) xen ảnh chi tiết. Lưu ảnh các đoạn đã chọn để duyệt."""
    data = [(f["name"], drive.download(f)) for f in videos[:2]]
    print(f"Dựng Reels từ video quay: {', '.join(n for n, _ in data)}", flush=True)
    hook_cut, middles, price_cut, log = clipreel.prepare(data, label.split("/")[-1].strip(), CLIP_WORK,
                                                         known=content.get("_clip_moments"))
    preview = OUTPUT_DIR / "preview"
    preview.mkdir(parents=True, exist_ok=True)
    try:
        clipreel.contact_sheet([("mo dau", hook_cut)] + [(f"giua {i + 1}", c) for i, c in enumerate(middles)]
                               + [("gia", price_cut)], preview / "reels_doan_cat.jpg")
        (preview / "reels_doan_cat.json").write_text(json.dumps(log, ensure_ascii=False, indent=1), encoding="utf-8")
    except Exception as exc:
        print(f"Không lưu được ảnh xem trước các đoạn cắt: {exc}")
    photos = images[1:3] if len(images) >= 3 else images[:2]
    path = remotion_reel.render_clips(
        hook_cut, middles, price_cut, photos, images[0], clipreel.wrap_hook(content.get("video_hook") or headline),
        content.get("video_beats") or [], price, config.get("reel_note", "Hàng có sẵn\nGiao trong ngày TP.HCM"),
        content["video_cta"], config.get("reel_contact", "Inbox Page · Zalo 0393682903"), brand, out_path,
        music=music, music_start=music_start, price_sfx=price_sfx,
        text_style=config.get("reel_text_style", "sticker"), layout=config.get("reel_layout", "classic"),
        background=background, variant=reel_variant(content),
        intro=content.get("_intro") or config.get("reel_intro", "pop"), pop_photo=content.get("_pop_photo"),
    )
    content["_actual_style"] = "clips"
    content["_clip_found"] = {item["file"]: item["moments"] for item in log if item.get("moments")}
    shutil.rmtree(CLIP_WORK, ignore_errors=True)
    return path


def make_drive():
    if os.environ.get("GOOGLE_SERVICE_ACCOUNT_JSON") or os.environ.get("GOOGLE_SERVICE_ACCOUNT_FILE"):
        return ApiDrive()
    return PublicDrive()


def drive_service():
    raw = os.environ.get("GOOGLE_SERVICE_ACCOUNT_JSON")
    if raw:
        info = json.loads(raw)
        creds = service_account.Credentials.from_service_account_info(info, scopes=DRIVE_SCOPES)
    else:
        path = os.environ.get("GOOGLE_SERVICE_ACCOUNT_FILE", "service_account.json")
        creds = service_account.Credentials.from_service_account_file(path, scopes=DRIVE_SCOPES)
    return build("drive", "v3", credentials=creds, cache_discovery=False)


def list_children(service, folder_id: str) -> list[dict]:
    files, page_token = [], None
    while True:
        resp = service.files().list(
            q=f"'{folder_id}' in parents and trashed = false",
            fields="nextPageToken, files(id, name, mimeType, createdTime)",
            orderBy="name",
            pageSize=1000,
            pageToken=page_token,
            supportsAllDrives=True,
            includeItemsFromAllDrives=True,
        ).execute()
        files.extend(resp.get("files", []))
        page_token = resp.get("nextPageToken")
        if not page_token:
            return files


def download_file(service, file: dict) -> bytes:
    if file["mimeType"] == "application/vnd.google-apps.document":
        request = service.files().export_media(fileId=file["id"], mimeType="text/plain")
    else:
        request = service.files().get_media(fileId=file["id"], supportsAllDrives=True)
    buf = io.BytesIO()
    downloader = MediaIoBaseDownload(buf, request)
    done = False
    while not done:
        _, done = downloader.next_chunk()
    return buf.getvalue()


# Thư mục không phải sản phẩm (thư viện style, mã nguồn dựng video...) để chung trong Drive.
SKIP_FOLDERS = {"style", "remotion", "node_modules", "public", "src", "stylelab", "promo", "clips",
                "video", "videos", "video fb", "video tiktok", "kho nền", "kho nen"}


def is_skipped(name: str, extra=()) -> bool:
    n = name.strip().lower()
    n = re.sub(r"\s*\(\d+\)$", "", n)  # "style (1)" do Drive đổi tên khi tải trùng
    return n.startswith((".", "_", "@")) or n in SKIP_FOLDERS or n in {e.lower() for e in extra}


DONE_RE = re.compile(r"\(\s*done\s*\)", re.I)


def is_done(name: str) -> bool:
    """Mẫu đã đăng được đánh dấu "(DONE)" trong tên thư mục/ảnh."""
    return bool(DONE_RE.search(name))


def mark_done(item: dict) -> bool:
    """Thêm "(DONE)" vào tên thư mục mẫu trên Drive qua Apps Script (apps_script/DanhDauDone.gs)."""
    url, token = os.environ.get("DRIVE_RENAME_URL"), os.environ.get("DRIVE_RENAME_TOKEN")
    if not (url and token):
        print('Chưa cài DRIVE_RENAME_URL/DRIVE_RENAME_TOKEN nên chưa thêm "(DONE)" vào tên thư mục '
              "(mẫu vẫn được ghi trong posted.json nên không bị đăng lại).")
        return False
    try:
        data = requests.post(url, json={"token": token, "id": item["id"]}, timeout=90).json()
    except (requests.RequestException, ValueError) as exc:
        print(f"Không gọi được Apps Script đổi tên: {exc}")
        return False
    if data.get("ok"):
        print(f"Đã đổi tên trên Drive: {data.get('name')}")
        return True
    print(f"Apps Script không đổi tên được '{item.get('name')}': {data.get('error')}")
    return False


VIDEO_PAST_FOLDER = "Đã qua"  # thư mục con trong "Video" chứa các ngày đã qua
VIDEO_TEST_FOLDER = "Ảnh và video thử"  # ảnh ghép nền, ảnh nền trơn, video dựng thử
VIDEO_OLD_FOLDER = VIDEO_TEST_FOLDER + "/Bản cũ"  # video đã được thay bằng bản dựng lại


def save_to_video_folder(name: str, data: bytes, mime: str, overwrite: bool = False,
                         folder: str | None = None, replace: bool = False) -> str | None:
    """Lưu 1 file vào thư mục "Video" trên Drive (trong thư mục sản phẩm) qua Apps Script; trả link.

    overwrite=True: file chữ đã có cùng tên thì ghi đè nội dung (cần bản Apps Script mới).
    folder: thư mục con trong "Video" ("A/B"), chưa có thì tạo (Apps Script bản 2; bản cũ lưu thẳng vào "Video")."""
    url, token = os.environ.get("DRIVE_RENAME_URL"), os.environ.get("DRIVE_RENAME_TOKEN")
    if not (url and token):
        return None
    payload = {"token": token, "upload": {"name": name, "mime": mime,
                                          "data": base64.b64encode(data).decode("ascii"),
                                          "overwrite": overwrite}}
    if folder:
        payload["upload"]["folder"] = folder
    if replace:  # Apps Script bản 2: file cùng tên (kể cả video) chuyển vào "Ảnh và video thử/Bản cũ" rồi lưu mới
        payload["upload"]["replace"] = True
    try:
        res = requests.post(url, json=payload, timeout=300).json()
    except (requests.RequestException, ValueError) as exc:
        print(f"Không lưu được '{name}' vào Drive: {exc}")
        return None
    if not res.get("ok"):
        print(f"Không lưu được '{name}' vào Drive: {res.get('error')} "
              "(nếu lỗi là thiếu chức năng, hãy cập nhật code Apps Script DanhDauDone.gs)")
        return None
    if overwrite and res.get("existed"):
        print(f"Không ghi đè được '{name}': Apps Script là bản cũ, hãy dán code DanhDauDone.gs mới "
              "và triển khai phiên bản mới.")
        return None
    if replace and res.get("existed"):  # Apps Script bản 1 giữ file cũ: lưu bản sửa với tên riêng
        stem, dot, ext = name.rpartition(".")
        return save_to_video_folder(f"{stem} (bản sửa).{ext}", data, mime, folder=folder)
    return res.get("url")


def reel_day(entry: dict):
    """Ngày (giờ VN) Reels của mẫu lên Page (= ngày đăng TikTok); không có giờ Reels thì lấy ngày bài ảnh."""
    when = entry.get("reel_publish_at")
    return datetime.fromisoformat(when).astimezone(VN_TZ).date() if when else entry_day(entry)


def tiktok_name(name: str) -> str:
    """Tên mẫu dùng trong tên file/thư mục Drive (bỏ "(DONE)", bỏ ký tự Drive không nhận)."""
    return re.sub(r'[\\/:*?"<>|]', "-", re.sub(r"\s*\(DONE\)", "", name or "reel")).strip()


def tiktok_base_name(entry: dict) -> str:
    day = reel_day(entry) or datetime.now(VN_TZ).date()
    return f"{day:%Y-%m-%d} " + tiktok_name(entry.get("name", "reel"))


def tiktok_folder(day, name: str, repost: bool = False) -> str:
    """Thư mục con trong "Video" cho video + caption TikTok của 1 ngày: "2026-12-17 Nón hồng ... - 300K".
    Ngày đã qua nằm trong "Đã qua/"; Reels đăng lại thêm đuôi " - đăng lại"."""
    base = f"{day:%Y-%m-%d} {tiktok_name(name)}" + (" - đăng lại" if repost else "")
    return f"{VIDEO_PAST_FOLDER}/{base}" if day < datetime.now(VN_TZ).date() else base


def entry_tiktok_folder(entry: dict) -> str:
    return tiktok_folder(reel_day(entry) or datetime.now(VN_TZ).date(), entry.get("name", "reel"))


def tiktok_caption_text(entry: dict, caption: str) -> str:
    """Caption TikTok = caption Reels (bỏ #reels) + thẻ TikTok; thẻ sản phẩm theo danh mục (nón → #nonlen)."""
    kind = f"{entry.get('category', '')} {entry.get('name', '')}".lower()
    product_tag = "#nonlen" if ("nón" in kind or "mũ" in kind) else "#tuilen"
    have = set(caption.lower().split())
    tags = " ".join(t for t in ("#tiktok", "#xuhuong", "#handmade", product_tag) if t not in have)
    return f"{caption.replace('#reels', '').strip()} {tags}\n"


def save_tiktok_caption(entry: dict, caption: str, overwrite: bool = False) -> bool:
    text = tiktok_caption_text(entry, caption)
    ok = bool(save_to_video_folder(tiktok_base_name(entry) + " - caption.txt", text.encode("utf-8"),
                                   "text/plain", overwrite, folder=entry_tiktok_folder(entry)))
    if ok:
        entry["tiktok_caption"] = text
    return ok


def save_reel_for_tiktok(entry: dict, video_path: Path, caption: str) -> None:
    """Lưu video Reels + caption vào Drive để tự đăng TikTok."""
    link = save_to_video_folder(tiktok_base_name(entry) + ".mp4", video_path.read_bytes(), "video/mp4",
                                folder=entry_tiktok_folder(entry))
    if link:
        save_tiktok_caption(entry, caption)
        entry["tiktok_video"] = link
        print(f"Đã lưu video cho TikTok vào Drive: {link}")


def apps_script(payload: dict, timeout: int = 120) -> dict:
    """Gọi web app Apps Script (DRIVE_RENAME_URL) với mã bí mật; trả JSON hoặc {"ok": False, "error": ...}."""
    url, token = os.environ.get("DRIVE_RENAME_URL"), os.environ.get("DRIVE_RENAME_TOKEN")
    if not (url and token):
        return {"ok": False, "error": "chưa có DRIVE_RENAME_URL / DRIVE_RENAME_TOKEN"}
    try:
        return requests.post(url, json={"token": token, **payload}, timeout=timeout).json()
    except (requests.RequestException, ValueError) as exc:
        return {"ok": False, "error": str(exc)}


def github_token_status(ping: dict) -> tuple[bool, str]:
    """Token GitHub trong Apps Script (dùng để gọi đăng Tin và lượt làm bài dự phòng): còn dùng được không, hạn tới đâu.
    ping: kết quả apps_script({"ping": True}) của Apps Script bản 4 trở lên."""
    info = ping.get("github_token")
    if not isinstance(info, dict):
        return True, ""
    if not info.get("ok"):
        return False, (f"Token GitHub trong Apps Script KHÔNG dùng được ({info.get('error') or 'HTTP ' + str(info.get('code'))}): "
                       "Apps Script không gọi được đăng Tin và lượt làm bài dự phòng. Tạo token mới (bước 5–6 trong "
                       "DanhDauDone.gs) rồi thay GITHUB_TOKEN trong Thuộc tính tập lệnh.")
    m = re.match(r"(\d{4}-\d{2}-\d{2})", str(info.get("expires") or ""))
    if not m:
        return True, "Token GitHub trong Apps Script dùng được (không có hạn)."
    end = datetime.fromisoformat(m.group(1)).date()
    days = (end - datetime.now(VN_TZ).date()).days
    if days < TOKEN_WARN_DAYS:
        return False, (f"Token GitHub trong Apps Script {'ĐÃ HẾT HẠN' if days < 0 else f'còn {days} ngày'} "
                       f"(hết hạn {end:%d/%m/%Y}): tạo token mới (bước 5–6 trong DanhDauDone.gs) rồi thay GITHUB_TOKEN "
                       "trong Thuộc tính tập lệnh, nếu không Tin và lượt dự phòng sẽ ngừng.")
    return True, f"Token GitHub trong Apps Script dùng được đến {end:%d/%m/%Y}."


# Bản riêng cho TikTok (tiktok.py): " - TikTok nhanh.mp4", " - ảnh lướt N.jpg" đi cùng thư mục ngày của mẫu
TIKTOK_FILE_RE = re.compile(r"^(\d{4}-\d{2}-\d{2}) (.+?)( - bản mới)?((?: \(bản sửa\))?"
                            r"(?: - caption\.txt| - TikTok nhanh\.mp4| - ảnh lướt \d+\.jpg|\.mp4))$")


def plan_video_folder(files: list[dict], state: dict) -> list[dict]:
    """Kế hoạch sắp xếp thư mục "Video": [{id, folder, name?}] cho các file đang sai chỗ/sai tên.

    - Video + caption TikTok → "<ngày Reels> <tên mẫu>" (ngày đã qua → "Đã qua/..."); Reels đăng lại
      ("bản mới" của mẫu có reel_remakes mode "repost") → thư mục ngày đăng lại, tên file đổi sang ngày đó.
    - Ảnh ghép nền / ảnh nền trơn / video "THỬ ..." → "Ảnh và video thử".
    - File khác (không phải tool tạo) để nguyên."""
    by_name = {tiktok_name(e.get("name", "")): (fid, e) for fid, e in state["posted"].items()}
    remakes = state.get("reel_remakes", {})
    listed = {f["id"] for f in files}

    def drive_id(link):
        m = re.search(r"/d/([\w-]+)", link or "")
        return m.group(1) if m else None

    moves = []
    for f in files:
        name, folder = f["name"], f.get("folder", "")
        want_name, want_folder = name, None
        m = TIKTOK_FILE_RE.match(name)
        if m and m.group(2) in by_name:
            fid, entry = by_name[m.group(2)]
            newer, ext = bool(m.group(3)), m.group(4)
            rm = remakes.get(fid) if newer else None
            if rm and rm.get("publish_at"):
                day = datetime.fromisoformat(rm["publish_at"]).astimezone(VN_TZ).date()
                repost = rm.get("mode") == "repost"
            else:
                day, repost = reel_day(entry), False
            if not day:
                continue
            want_name = f"{day:%Y-%m-%d} {m.group(2)}" + (" - bản mới" if newer else "") + ext
            want_folder = tiktok_folder(day, entry.get("name", ""), repost)
            if ext.endswith(".mp4") and "TikTok nhanh" not in ext:  # video đã được thay → "Bản cũ" (không xoá)
                any_rm = remakes.get(fid) or {}
                if repost:
                    current = drive_id(any_rm.get("drive"))
                elif any_rm.get("mode") == "replace" and any_rm.get("drive"):
                    current = drive_id(any_rm["drive"])
                else:
                    current = drive_id(entry.get("tiktok_video"))
                if current and current in listed and f["id"] != current:
                    want_folder, want_name = VIDEO_OLD_FOLDER, "(cũ) " + want_name
        elif name.startswith("THỬ ") or " - ảnh nền trơn" in name or " - ảnh ghép nền" in name:
            want_folder = VIDEO_TEST_FOLDER
        if want_folder is None or (want_folder == folder and want_name == name):
            continue
        move = {"id": f["id"], "folder": want_folder}
        if want_name != name:
            move["name"] = want_name
        moves.append(move)
    return moves


def run_tidy_videos(quiet: bool = False) -> int:
    """Sắp xếp thư mục "Video" trên Drive: mỗi ngày đăng TikTok 1 thư mục con (video + caption), ngày đã qua
    chuyển vào "Đã qua", ảnh/video thử vào "Ảnh và video thử". Cần Apps Script DanhDauDone.gs bản 2."""
    ping = apps_script({"ping": True}, timeout=90)
    if not ping.get("ok"):
        print(f"Không gọi được Apps Script: {ping.get('error')}")
        return 0 if quiet else 1
    if (ping.get("version") or 1) < 2:
        print("Apps Script là bản cũ: dán code fb_autopost/apps_script/DanhDauDone.gs mới và triển khai phiên bản "
              "mới để chia thư mục Video theo ngày.")
        return 0 if quiet else 1
    listing = apps_script({"video_list": True})
    if not listing.get("ok"):
        print(f"Không đọc được thư mục Video: {listing.get('error')}")
        return 0 if quiet else 1
    moves = plan_video_folder(listing.get("files", []), load_state())
    if not moves and quiet:
        return 0
    done = apps_script({"video_moves": {"files": moves, "remove_empty": True}}, timeout=300)
    if not done.get("ok"):
        print(f"Sắp xếp thư mục Video lỗi: {done.get('error')}")
        return 0 if quiet else 1
    for err in done.get("errors") or []:
        print(f"[LỖI] {err}")
    print(f"Thư mục Video: đã sắp xếp {done.get('moved', 0)}/{len(moves)} file, "
          f"bỏ {done.get('removed', 0)} thư mục trống.")
    return 1 if done.get("errors") and not quiet else 0


def run_save_videos() -> int:
    """Lưu bù video Reels đã đăng (lấy từ artifact "reel-video" của GitHub Actions) vào Drive."""
    import tempfile
    import zipfile
    repo, gh_token = os.environ.get("GITHUB_REPOSITORY"), os.environ.get("GITHUB_TOKEN")
    if not (repo and gh_token):
        print("Cần GITHUB_REPOSITORY và GITHUB_TOKEN (chạy trong GitHub Actions).")
        return 1
    headers = {"Authorization": f"Bearer {gh_token}", "Accept": "application/vnd.github+json"}
    resp = requests.get(f"https://api.github.com/repos/{repo}/actions/artifacts",
                        params={"name": "reel-video", "per_page": 100}, headers=headers, timeout=60)
    resp.raise_for_status()
    artifacts = [a for a in resp.json().get("artifacts", []) if not a.get("expired")]
    state, saved, missing = load_state(), 0, []
    for entry in state["posted"].values():
        if not entry.get("reel_id") or entry.get("tiktok_video"):
            continue
        posted = datetime.fromisoformat(entry["posted_at"])
        match = [a for a in artifacts if timedelta(0) <= datetime.fromisoformat(
            a["created_at"].replace("Z", "+00:00")) - posted <= timedelta(minutes=15)]
        if not match:
            missing.append(entry.get("name"))
            continue
        with tempfile.TemporaryDirectory() as tmp:
            data = requests.get(match[0]["archive_download_url"], headers=headers, timeout=300)
            data.raise_for_status()
            zip_path = Path(tmp) / "a.zip"
            zip_path.write_bytes(data.content)
            with zipfile.ZipFile(zip_path) as zf:
                videos = [n for n in zf.namelist() if n.endswith(".mp4") and "/" not in n]
                if not videos:
                    missing.append(entry.get("name"))
                    continue
                video = Path(tmp) / "reel.mp4"
                video.write_bytes(zf.read(max(videos, key=lambda n: zf.getinfo(n).file_size)))
            save_reel_for_tiktok(entry, video, entry.get("reel_caption", ""))
            saved += bool(entry.get("tiktok_video"))
    save_state(state)
    print(f"Đã lưu bù {saved} video." + (f" Không còn video (quá 7 ngày) cho: {', '.join(missing)}" if missing else ""))
    return 0


def run_resave_tiktok() -> int:
    """Lưu lại video TikTok trên Drive bằng đúng video Reels đang có trên Facebook (đã đăng hoặc đang hẹn giờ),
    cho các mẫu trong RESAVE_FOLDERS (id thư mục, cách nhau dấu phẩy); để trống thì lấy các mẫu trong reel_fixes.json
    ("post": true) có Reels chưa tới giờ lên. Bản trên Drive chuyển vào "Ảnh và video thử/Bản cũ"."""
    state, failed = load_state(), 0
    ids = [i for i in (os.environ.get("RESAVE_FOLDERS") or "").replace(" ", "").split(",") if i]
    if not ids and REEL_FIXES_FILE.exists():
        now = datetime.now(VN_TZ)
        ids = [fid for fid, fix in json.loads(REEL_FIXES_FILE.read_text(encoding="utf-8")).items()
               if fix.get("post") and (state["posted"].get(fid) or {}).get("reel_publish_at")
               and datetime.fromisoformat(state["posted"][fid]["reel_publish_at"]) > now]
    print(f"Lưu lại video TikTok cho {len(ids)} mẫu.")
    for folder_id in ids:
        entry = state["posted"].get(folder_id)
        name = (entry or {}).get("name", folder_id)
        try:
            if not entry or not entry.get("reel_id"):
                raise RuntimeError("không có Reels trong posted.json")
            source = fb_get(entry["reel_id"], fields="source").get("source")
            if not source:
                raise RuntimeError("Facebook chưa trả link video (Reels còn đang xử lý?)")
            video = requests.get(source, timeout=300)
            video.raise_for_status()
            stem = tiktok_base_name(entry) + " - bản mới"  # tên file fix_reels/remake dùng
            link = save_to_video_folder(stem + ".mp4", video.content, "video/mp4",
                                        folder=entry_tiktok_folder(entry), replace=True)
            if not link:
                raise RuntimeError("không lưu được lên Drive")
            entry["tiktok_video"] = link
            print(f"[OK]  {name}: đã lưu lại video TikTok ({len(video.content) // 1024} KB): {link}")
        except Exception as exc:
            failed += 1
            print(f"[LỖI] {name}: {exc}")
    save_state(state)
    return 1 if failed else 0


def run_set_covers() -> int:
    """Đặt ảnh bìa (khung có câu mở đầu, như Reels mới) cho các Reels đang hẹn giờ của mẫu trong COVER_FOLDERS
    (id thư mục, cách nhau dấu phẩy; để trống = mọi Reels chưa tới giờ lên). Không đổi giờ đăng, caption hay video.
    Ảnh bìa lưu vào output/preview/bia_<ngày>.jpg để xem lại."""
    state, failed = load_state(), 0
    token = os.environ["FB_PAGE_ACCESS_TOKEN"]
    now = datetime.now(VN_TZ)
    ids = [i for i in (os.environ.get("COVER_FOLDERS") or "").replace(" ", "").split(",") if i] or \
        [fid for fid, e in state["posted"].items()
         if e.get("reel_id") and e.get("reel_publish_at") and datetime.fromisoformat(e["reel_publish_at"]) > now]
    print(f"Đặt ảnh bìa cho {len(ids)} Reels đang hẹn giờ.")
    preview = OUTPUT_DIR / "preview"
    preview.mkdir(parents=True, exist_ok=True)
    for folder_id in ids:
        entry = state["posted"].get(folder_id) or {}
        name = entry.get("name", folder_id)
        try:
            if not entry.get("reel_id"):
                raise RuntimeError("không có Reels trong posted.json")
            source = fb_get(entry["reel_id"], fields="source").get("source")
            if not source:
                raise RuntimeError("Facebook chưa trả link video (Reels còn đang xử lý?)")
            video = requests.get(source, timeout=300)
            video.raise_for_status()
            path = OUTPUT_DIR / f"bia_{entry['reel_id']}.mp4"
            path.write_bytes(video.content)
            jpg = reel.cover_from_video(path)
            if not jpg:
                raise RuntimeError("không rút được khung ảnh bìa")
            day = (entry.get("reel_publish_at") or "")[:10]
            (preview / f"bia_{day}.jpg").write_bytes(jpg)
            if not reel.set_cover(entry["reel_id"], jpg, graph_url, token):
                raise RuntimeError("Facebook không nhận ảnh bìa")
            print(f"[OK]  {name}: đã đặt ảnh bìa cho Reels {entry['reel_id']} (lên lúc "
                  f"{datetime.fromisoformat(entry['reel_publish_at']):%H:%M %d/%m})")
        except Exception as exc:
            failed += 1
            print(f"[LỖI] {name}: {exc}")
    return 1 if failed else 0


def run_remotion_test(config: dict) -> int:
    """Dựng thử Reels kiểu Remotion cho mẫu đăng gần nhất và lưu vào thư mục Video trên Drive để xem."""
    state = load_state()
    folder_id, entry = max(state["posted"].items(), key=lambda kv: kv[1].get("publish_at") or kv[1]["posted_at"])
    drive = make_drive()
    wanted = entry.get("images") or []
    files = [f for f in drive.list_children(folder_id) if f["mimeType"].startswith(IMAGE_MIME_PREFIX)]
    files.sort(key=lambda f: wanted.index(f["name"]) if f["name"] in wanted else 99)
    images = [to_postable(f["name"], drive.download(f), f["mimeType"])[1] for f in files[:6]]
    name = re.sub(r"\s*\(DONE\)", "", entry["name"])
    content = {"video_headline": entry.get("video_headline") or default_headline(name),
               "video_cta": entry.get("video_cta") or "Nhắn shop để đặt hàng"}
    OUTPUT_DIR.mkdir(exist_ok=True)
    out = OUTPUT_DIR / "remotion_test.mp4"
    root = folder_id_from(config["drive_folder"])
    path = make_reel(drive, root, images, content, f"{entry.get('category', '')} / {name}", "kinetic", config, out)
    if content.get("_actual_style"):
        print("Remotion lỗi, video thử là kiểu cũ.")
        return 1
    link = save_to_video_folder(f"THỬ Remotion - {name}.mp4", path.read_bytes(), "video/mp4",
                                folder=VIDEO_TEST_FOLDER)
    print(f"Video thử Remotion: {link or path}")
    return 0


def mark_done_backlog(state: dict) -> None:
    """Đánh dấu (DONE) cho các mẫu đã đăng trước đó mà chưa đổi tên được."""
    if not os.environ.get("DRIVE_RENAME_URL"):
        return
    changed = False
    for folder_id, entry in state["posted"].items():
        if entry.get("post_id") and not entry.get("marked_done"):
            if mark_done({"id": folder_id, "name": entry.get("name", "")}):
                entry["marked_done"] = True
                changed = True
    if changed:
        save_state(state)


def find_products(drive, folder: dict, category: str, posted: dict, depth: int = 0):
    """Duyệt 1 thư mục danh mục và trả về các mẫu trong đó.

    - Ảnh để rời trực tiếp trong danh mục: mỗi ảnh là 1 mẫu.
    - Thư mục con (có thể lồng tiếp) chứa ảnh: cả thư mục là 1 mẫu nhiều ảnh.
    Mẫu đã đăng chỉ được trả về với posted=True (không tải nội dung) để tính
    lượt luân phiên danh mục.
    """
    if depth > 0 and (folder["id"] in posted or is_done(folder["name"])):
        yield {"folder": folder, "category": category, "posted": True}
        return
    children = [f for f in drive.list_children(folder["id"])
                if f["mimeType"] != FOLDER_MIME or not is_skipped(f["name"])]
    images = [f for f in children if f["mimeType"].startswith(IMAGE_MIME_PREFIX)]

    if depth > 0 and images:
        notes = [f for f in children if f["mimeType"] in TEXT_MIME_TYPES]
        yield {"folder": folder, "category": category, "posted": False,
               "images": images[:MAX_CANDIDATE_IMAGES], "notes": notes, "videos": unique_videos(children)}
        return

    for child in children:
        if child["mimeType"] == FOLDER_MIME:
            if depth < MAX_FOLDER_DEPTH:
                yield from find_products(drive, child, category, posted, depth + 1)
        elif child["mimeType"].startswith(IMAGE_MIME_PREFIX):
            # Chỉ xảy ra ở cấp danh mục (depth 0).
            single = {"id": child["id"], "name": Path(child["name"]).stem, "mimeType": child["mimeType"]}
            if child["id"] in posted or is_done(child["name"]):
                yield {"folder": single, "category": category, "posted": True}
            else:
                yield {"folder": single, "category": category, "posted": False,
                       "images": [child], "notes": []}


def unique_videos(children: list[dict]) -> list[dict]:
    """Video quay của mẫu (.MOV, .MP4), bỏ file trùng tên (tải lên 2 lần)."""
    seen, out = set(), []
    for f in children:
        if f["mimeType"].startswith("video/") and f["name"].lower() not in seen:
            seen.add(f["name"].lower())
            out.append(f)
    return out


def pick_next_product(drive, root_folder_id: str, state: dict, skip=()) -> dict | None:
    """Chọn mẫu tiếp theo theo hàng đợi cố định (state["queue"]).

    Mẫu đã có trong hàng đợi giữ nguyên thứ tự; mẫu mới thêm vào Drive luôn xếp vào CUỐI hàng,
    không bao giờ chen lên trước. Khi xếp các mẫu mới, luân phiên danh mục (Nón, Túi xách...):
    danh mục nào có ít mẫu (đã đăng + đang chờ) nhất được xếp trước, hoà thì theo tên.
    """
    posted = state["posted"]
    categories: dict[str, dict] = {}
    done_ids: set[str] = set()
    for item in drive.list_children(root_folder_id):
        if item["mimeType"] != FOLDER_MIME:
            continue
        if is_skipped(item["name"], skip):
            print(f"Bỏ qua thư mục không phải sản phẩm: {item['name']}")
            continue
        bucket = categories.setdefault(item["name"], {"posted": 0, "pending": []})
        for product in find_products(drive, item, item["name"], posted):
            if product["posted"]:
                bucket["posted"] += 1
                done_ids.add(product["folder"]["id"])
            else:
                bucket["pending"].append(product)

    if not categories:
        raise RuntimeError(
            "Không thấy thư mục danh mục nào trong thư mục Drive gốc. Kiểm tra link trong config.json "
            "và chế độ chia sẻ 'Bất kỳ ai có đường liên kết'."
        )
    for name, c in categories.items():
        print(f"Danh mục '{name}': {len(c['pending'])} mẫu chưa đăng, {c['posted']} mẫu đã đăng")

    pending = {p["folder"]["id"]: p for c in categories.values() for p in c["pending"]}
    # Bỏ khỏi hàng đợi mẫu đã đăng/đã (DONE). Mẫu tạm không thấy trên Drive vẫn giữ chỗ.
    queue = [q for q in state.get("queue", []) if q["id"] not in posted and q["id"] not in done_ids]
    queued = {q["id"] for q in queue}
    for q in queue:  # tên thư mục (giá) có thể vừa được sửa trên Drive
        if q["id"] in pending:
            q["name"] = pending[q["id"]]["folder"]["name"]

    # Xếp mẫu mới vào cuối hàng, luân phiên danh mục.
    count = {name: c["posted"] for name, c in categories.items()}
    for q in queue:
        count[q["category"]] = count.get(q["category"], 0) + 1
    new = {name: [p for p in c["pending"] if p["folder"]["id"] not in queued]
           for name, c in categories.items()}
    while any(new.values()):
        name = min((count.get(n, 0), n) for n, items in new.items() if items)[1]
        product = new[name].pop(0)
        queue.append({"id": product["folder"]["id"], "name": product["folder"]["name"], "category": name})
        count[name] = count.get(name, 0) + 1
        print(f"Thêm mẫu mới vào cuối lịch: {name} / {product['folder']['name']}")
    state["queue"] = queue

    print("Lịch đăng: " + (" → ".join(q["name"] for q in queue) if queue else "(trống)"))
    for q in queue:
        if q["id"] in pending:
            return pending[q["id"]]
        print(f"Không thấy mẫu '{q['name']}' trên Drive lần này, giữ chỗ trong lịch và bỏ qua.")
    return None


# ---------------------------------------------------------------------------
# Claude: viết caption
# ---------------------------------------------------------------------------

# Facebook chỉ nhận chắc chắn JPEG/PNG; ảnh định dạng khác (HEIC, WebP...) được đổi sang JPEG.
FB_IMAGE_MIMES = ("image/jpeg", "image/png")
FB_IMAGE_MAX_SIDE = 2048


def to_postable(name: str, data: bytes, mime: str, retouch: bool = False) -> tuple[str, bytes, str]:
    """Chuẩn bị ảnh để đăng: xoay đúng chiều, tối đa 2048px, chỉnh nhẹ + làm trơn nền khăn/nệm nếu retouch=True.

    Ảnh không phải JPEG/PNG (HEIC, WebP...) luôn được đổi sang JPEG vì Facebook không nhận.
    """
    if mime in FB_IMAGE_MIMES and not retouch:
        return name, data, mime
    img = ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert("RGB")
    img.thumbnail((FB_IMAGE_MAX_SIDE, FB_IMAGE_MAX_SIDE), Image.LANCZOS)
    if retouch:
        info: dict = {}
        img = smooth.maybe_smooth(enhance.enhance(img), info)
        if info.get("skip"):
            ROUGH_BG.add(f"{Path(name).stem}.jpg")
            print(f"Giữ nền gốc {name}: {info['skip']}", flush=True)
    out = io.BytesIO()
    img.save(out, format="JPEG", quality=92)
    return f"{Path(name).stem}.jpg", out.getvalue(), "image/jpeg"


ROUGH_BG: set[str] = set()  # ảnh đã chỉnh nhưng còn nền khăn gốc (tách nền không đáng tin nên không làm trơn)
MAX_ROUGH_IMAGES = 2        # bài ảnh: tối đa 2 ảnh còn nền khăn gốc, và không làm ảnh đầu


def prefer_smooth(selected: list[int], names: list[str]) -> list[int]:
    """Ảnh AI chọn, ưu tiên ảnh đã làm trơn nền (người dùng: nền khăn gốc kém thẩm mỹ).

    Ảnh còn nền khăn gốc (thường là ảnh cận cảnh) xếp sau, tối đa MAX_ROUGH_IMAGES; chỗ trống bù bằng ảnh
    đã làm trơn chưa được chọn (theo thứ tự gốc). Không đủ ảnh trơn thì vẫn giữ ảnh cũ cho đủ số ảnh."""
    rough = {i for i, n in enumerate(names) if n in ROUGH_BG}
    smooth_pick = [i for i in selected if i not in rough]
    rough_pick = [i for i in selected if i in rough]
    spare = [i for i in range(len(names)) if i not in rough and i not in selected]
    while len(rough_pick) > MAX_ROUGH_IMAGES and spare:
        rough_pick.pop()
        smooth_pick.append(spare.pop(0))
    return smooth_pick + rough_pick


def shrink_image(data: bytes) -> str:
    """Thu nhỏ ảnh thành JPEG và trả về chuỗi base64 để gửi cho AI."""
    img = ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert("RGB")
    img.thumbnail((AI_IMAGE_MAX_SIDE, AI_IMAGE_MAX_SIDE))
    out = io.BytesIO()
    img.save(out, format="JPEG", quality=85)
    return base64.standard_b64encode(out.getvalue()).decode("utf-8")


# Góc mở đầu (theo skill hook-generator) ghép với khung bài (theo skill post-formatter), xoay vòng mỗi bài.
HOOK_STYLES = [
    "khung cảnh sử dụng: vẽ ra một khoảnh khắc cụ thể khi đeo/dùng món này | khung AIDA: chú ý → thích thú → muốn có → hành động",
    "điểm khác biệt: nêu chi tiết làm nên nét riêng của mẫu (chất liệu lạ, cách đan, phối màu...) | khung AIDA",
    "quà tặng: gợi ý món này làm quà cho ai (bạn thân, người yêu, mẹ, chị em...) | khung BAB: trước (băn khoăn chọn quà) → sau (món quà ưng ý) → cầu nối (mẫu này)",
    "câu hỏi phối đồ: hỏi về một bộ trang phục đang thiếu điểm nhấn | khung PAS: vấn đề → làm rõ cảm giác thiếu → giải pháp là mẫu này",
    "cảm xúc màu sắc: mở đầu bằng cảm giác mà màu chủ đạo của mẫu mang lại | khung AIDA",
    "câu chuyện handmade: một câu ngắn về việc đan tay (chỉ nói điều có thật, không bịa thời gian/số liệu) | khung kể chuyện: câu chuyện → điều đặc biệt → mời bạn sở hữu",
    "con số có thật: mở đầu bằng 1 con số đúng sự thật (giá, giao trong ngày, 1 mẫu có sẵn...) | khung AIDA",
    # 3 kiểu dưới thêm sau khi tham khảo nội dung len handmade tương tác cao (TikTok, Reels, Facebook, 12/2026)
    "POV: mở bằng \"POV:\" đặt người đọc vào 1 khoảnh khắc cụ thể với món này (vd được hỏi mua túi ở đâu, "
    "mở hộp quà) | khung kể chuyện: khoảnh khắc → chi tiết làm nên khoảnh khắc đó → mời sở hữu",
    "gửi cho bạn: gọi đúng 1 kiểu người hợp với mẫu (cô bạn mê màu này, người hay mang nhiều đồ lặt vặt...) để người "
    "đọc muốn gửi bài cho người đó | khung AIDA",
    "từ nguyên liệu đến thành phẩm: mở bằng chất liệu hoặc công đoạn thấy được (sợi len, nắp lon tái chế, từng hàng "
    "mũi móc); chỉ nêu số liệu (số nắp lon, số giờ đan...) khi có trong thông tin shop | khung kể chuyện",
]


def recent_openers(state: dict, n: int = 8) -> tuple[list[str], list[str]]:
    """Câu mở đầu của các bài ảnh và Reels gần đây, để AI tránh lặp lại."""
    entries = sorted(state["posted"].values(), key=lambda e: e.get("publish_at") or e.get("posted_at") or "")[-n:]
    hooks = [re.split(r"(?<=[.!?])\s", e["caption"].strip().split("\n")[0])[0][:140]
             for e in entries if e.get("caption")]
    reels = [re.split(r"(?<=[.!?])\s", e["reel_caption"].strip())[0] for e in entries if e.get("reel_caption")]
    groups = [re.split(r"(?<=[.!?])\s", e["group_caption"].strip())[0][:90] for e in entries if e.get("group_caption")]
    return hooks, reels + [f"(caption nhóm) {g}" for g in groups]


DETAIL_ANGLES = [
    "chi tiết nhìn gần: mũi móc, đường viền, khoá, quai (đúng những gì thấy trong ảnh)",
    "lúc mang ra ngoài: hợp đi đâu, phối với kiểu đồ nào (chỉ từ màu và dáng thấy trong ảnh)",
    "màu sắc: tông màu, cách các màu len đứng cạnh nhau, ra nắng hay trong nhà trông thế nào",
    "món quà: hợp tặng ai, dịp gì, người nhận thấy gì đầu tiên khi mở ra",
]


def recent_closings(state: dict, n: int = 4) -> list[str]:
    """Đoạn chốt (giá, giao hàng, cách đặt) của các bài ảnh gần đây, để AI đổi cách nói, không chép khuôn."""
    entries = sorted(state["posted"].values(), key=lambda e: e.get("publish_at") or e.get("posted_at") or "")[-n:]
    out = []
    for e in entries:
        parts = [x.strip() for x in (e.get("caption") or "").split("\n\n") if x.strip() and not x.strip().startswith("#")]
        if len(parts) >= 2:
            out.append(re.sub(r"\s+", " ", parts[-1])[:200])
    return out


def build_prompt(product_name: str, notes: str, shop_info: str, image_count: int, custom_order: str = "",
                 hook_style: str = "", recent_hooks=(), recent_reels=(), recent_ends=(), angle: str = "") -> str:
    context = [f"Danh mục / tên thư mục mẫu: {product_name}"]
    if VOICE_FILE.exists():
        context.append("GIỌNG THƯƠNG HIỆU (bắt buộc tuân theo):\n" + VOICE_FILE.read_text(encoding="utf-8").strip())
    if price := PRICE_RE.search(product_name.split("/")[-1]):
        context.append(f"Giá bán (ghi trong tên thư mục): {price.group(0).strip()}")
    if notes:
        context.append(f"Thông tin mẫu do shop cung cấp:\n{notes}")
    if shop_info:
        context.append(f"Thông tin chung của shop (nêu như một điểm mạnh khi bán và dùng cho lời kêu gọi hành động):\n{shop_info}")
    if custom_order:
        context.append("Shop có nhận làm theo yêu cầu (BẮT BUỘC nhắc trong post_caption và group_caption, chỉ 1 câu "
                       "ngắn bằng lời của bạn, không chép nguyên văn):\n" + custom_order)
    if hook_style:
        context.append(f"KIỂU HOOK và KHUNG BÀI cho post_caption của bài này (khung bài định hướng phần hook, phần mô "
                       f"tả; vẫn giữ bố cục 4 phần ngắn): {hook_style}.")
    if recent_hooks:
        context.append("Câu mở đầu các bài gần đây (KHÔNG lặp lại, không bắt chước cấu trúc):\n"
                       + "\n".join(f"- {h}" for h in recent_hooks))
    if recent_reels:
        context.append("Câu mở đầu các Reels gần đây (không lặp lại):\n" + "\n".join(f"- {h}" for h in recent_reels))
    if angle:
        context.append(f"GÓC MÔ TẢ cho phần 2 của post_caption bài này (đổi góc theo từng bài để người theo dõi Page "
                       f"không thấy bài nào cũng giống nhau): {angle}.")
    if recent_ends:
        context.append("Đoạn chốt của các bài ảnh gần đây. Giữ đủ thông tin (giá, có sẵn, giao trong ngày, Page/Zalo, "
                       "nhận làm theo yêu cầu) nhưng đổi thứ tự ý và cách nói, KHÔNG chép lại khuôn câu này:\n"
                       + "\n".join(f"- {h}" for h in recent_ends))
    context.append(f"Có {image_count} ảnh (Ảnh 1 đến Ảnh {image_count}). "
                   "Hãy chọn ảnh và viết nội dung cho bài đăng ảnh và video Reels của mẫu này.")
    return "\n\n".join(context)


def write_content(product_name: str, images: list[bytes], notes: str, shop_info: str,
                  custom_order: str = "", state: dict | None = None) -> dict:
    """Trả về dict gồm các caption và "selected": chỉ số (từ 0) của ảnh được chọn để đăng.

    Dùng Claude nếu có ANTHROPIC_API_KEY (lỗi / hết tiền thì chuyển sang Gemini), không thì Gemini.
    """
    hooks, reels = recent_openers(state) if state else ([], [])
    style = HOOK_STYLES[len(state["posted"]) % len(HOOK_STYLES)] if state else ""
    # Góc mô tả xoay vòng lệch nhịp với kiểu hook để 2 bài liền nhau ít khi giống khuôn
    angle = DETAIL_ANGLES[len(state["posted"]) % len(DETAIL_ANGLES)] if state else ""
    facts = shop_facts(product_name)
    if facts:
        notes = "\n".join(filter(None, [notes, "Điều shop xác nhận về sản phẩm (được phép nói):\n" + facts]))
    prompt = build_prompt(product_name, notes, shop_info, len(images), custom_order, style, hooks, reels,
                          recent_closings(state) if state else (), angle)
    encoded = [shrink_image(b) for b in images]
    text = ""
    if os.environ.get("ANTHROPIC_API_KEY"):
        try:
            text = write_with_claude(product_name, encoded, prompt)
        except CLAUDE_ERRORS as exc:
            print(f"Claude không viết được caption ({str(exc)[:200]}); chuyển sang Gemini.", flush=True)
    if not text:
        text = write_with_ai(product_name, encoded, prompt)

    data = json.loads(text)
    review = review_content(product_name, prompt, data)
    result = {k: str(v).strip() for k, v in data.items() if k not in ("selected_images", "video_beats")}
    beats = data.get("video_beats") if isinstance(data.get("video_beats"), list) else []
    result["video_beats"] = [restore_diacritics(str(b).strip(), product_name) for b in beats
                             if str(b).strip() and not lacks_diacritics(str(b))][:3]
    if not result.get("post_caption"):
        raise RuntimeError("AI trả về caption rỗng.")
    result["selected"] = select_images(data.get("selected_images"), len(images))
    # Chữ trên video: sửa từ thiếu dấu theo tên mẫu; nếu vẫn toàn không dấu thì dùng chữ mặc định.
    for key in ("video_headline", "video_cta"):
        result[key] = restore_diacritics(result.get(key, ""), product_name)
    for key in ("post_caption", "group_caption"):
        result[key] = split_paragraphs(result[key])
    if lacks_diacritics(result.get("video_headline", "")):
        result["video_headline"] = default_headline(product_name)
    if lacks_diacritics(result.get("video_cta", "")):
        result["video_cta"] = "Nhắn shop để đặt ngay"
    if custom_order:
        ensure_custom_order(result, custom_order)
    guard = guard_claims(product_name, prompt, result, "\n".join([product_name, notes, shop_info, custom_order]))
    if guard:
        result["fact_guard"] = guard
    if review:
        result["review"] = review
    return result


def shop_facts(product_name: str) -> str:
    """Các câu shop xác nhận là đúng ("shop_facts" trong config.json): danh sách chung, hoặc
    {"nón": [...], "túi": [...]} theo danh mục (so khớp không phân biệt hoa thường trong tên mẫu)."""
    facts = load_config().get("shop_facts") or []
    if isinstance(facts, dict):
        name = product_name.lower()
        facts = [f for key, items in facts.items() if key == "*" or key.lower() in name for f in items]
    return "\n".join(f"- {f}" for f in facts if str(f).strip())


FIX_FIELDS = ["post_caption", "reel_caption", "group_caption", "video_headline", "video_cta"]
FIX_SCHEMA = {
    "type": "object",
    "properties": {**{k: {"type": "string"} for k in FIX_FIELDS},
                   "video_beats": {"type": "array", "items": {"type": "string"}}},
    "required": [*FIX_FIELDS, "video_beats"],
    "additionalProperties": False,
}
FIX_SYSTEM_PROMPT = ("Bạn là biên tập viên của một shop đồ len handmade. Nhiệm vụ: sửa đúng những câu bị chỉ ra vì "
                     "nói điều shop không cung cấp, giữ nguyên mọi phần còn lại (bố cục, giọng, giá, emoji, hashtag). "
                     "Trả về JSON đúng khuôn.")


def ask_ai_json(product_name: str, prompt: str, system: str, schema: dict) -> dict:
    """Hỏi AI (không ảnh) và nhận JSON: Claude nếu có khoá, không thì Gemini rồi dự phòng miễn phí."""
    if os.environ.get("ANTHROPIC_API_KEY"):
        try:
            return json.loads(write_with_claude(product_name, [], prompt, system, schema))
        except CLAUDE_ERRORS as exc:
            print(f"Claude không trả lời ({str(exc)[:200]}); chuyển sang Gemini.", flush=True)
    if os.environ.get("GEMINI_API_KEY"):
        try:
            return json.loads(write_with_gemini(product_name, [], prompt, system, schema))
        except RuntimeError as exc:
            print(f"Gemini không trả lời ({exc}); chuyển sang dự phòng miễn phí.")
    return json.loads(free_ai.write_free([], prompt, system, schema, label="bản sửa"))


def text_cta(shop_info: str) -> str:
    """Lời mời nhắn tin chuẩn (thay cho câu xin comment): số Zalo lấy từ thông tin shop."""
    phone = fact_guard.PHONE_RE.search(shop_info or "")
    return f"Nhắn tin Page hoặc Zalo {phone.group(0)} để đặt mẫu này nhé." if phone else \
        "Nhắn tin Page để đặt mẫu này nhé."


def guard_claims(product_name: str, prompt: str, result: dict, allowed: str) -> list[dict]:
    """Tìm câu bịa (khan hiếm, gập gọn, giữ ấm, chất liệu, kích thước...) không có trong thông tin shop.

    Có thì nhờ AI sửa đúng các câu đó 1 lần; câu nào vẫn còn thì xoá câu / thay chữ Reels mặc định.
    Trả về danh sách vấn đề đã gặp (rỗng nếu bài sạch)."""
    allowed = "\n".join([allowed, shop_facts(product_name)])
    issues = fact_guard.scan(result, allowed)
    if not issues:
        return []
    print("Chặn câu bịa: " + fact_guard.describe(issues))
    draft = {k: result.get(k, "") for k in FIX_FIELDS} | {"video_beats": result.get("video_beats", [])}
    ask = (prompt + "\n\nBẢN ĐÃ VIẾT:\n" + json.dumps(draft, ensure_ascii=False, indent=2)
           + "\n\nCÁC CỤM PHẢI BỎ (shop không cung cấp thông tin này, không được nói):\n"
           + "\n".join(f"- {i['field']}: \"{i['phrase']}\" ({i['label']})" for i in issues)
           + "\n\nViết lại đúng những câu chứa các cụm trên cho tự nhiên mà không còn ý đó (không thay bằng ý bịa "
             "khác); các câu khác giữ nguyên từng chữ. Câu xin comment/tag/share thì thay bằng 1 lời mời nhắn tin "
             f"Page hoặc Zalo để đặt (\"{text_cta(allowed)}\" hoặc cách nói tương tự); video_cta thì như "
             "\"Nhắn shop để đặt ngay\".")
    try:
        fixed = ask_ai_json(product_name, ask, FIX_SYSTEM_PROMPT, FIX_SCHEMA)
        price = PRICE_RE.search(product_name.split("/")[-1])
        for k in FIX_FIELDS:
            new = str(fixed.get(k) or "").strip()
            if not new or lacks_diacritics(new) or (k == "post_caption" and price and price.group(0).strip() not in new):
                continue
            result[k] = split_paragraphs(new) if k in ("post_caption", "group_caption") else new
        beats = [str(b).strip() for b in fixed.get("video_beats") or [] if str(b).strip()]
        if beats and not any(lacks_diacritics(b) for b in beats):
            result["video_beats"] = beats[:3]
    except Exception as exc:
        print(f"AI không sửa được câu bịa ({exc}); tự xoá các câu đó.")
    left = fact_guard.clean(result, allowed, default_headline(product_name), text_cta=text_cta(allowed))
    print("Đã xoá câu bịa còn sót: " + fact_guard.describe(left) if left else "Đã sửa hết câu bịa.")
    return issues


def review_content(product_name: str, prompt: str, data: dict) -> dict | None:
    """Cho AI tự chấm bản nháp (5 tiêu chí, /50) và sửa; dùng bản sửa nếu điểm thấp. Lỗi thì giữ bản nháp."""
    draft = {k: data.get(k, "") for k in REVIEW_FIELDS}
    ask = (prompt + "\n\nBẢN NHÁP CẦN CHẤM VÀ SỬA:\n" + json.dumps(draft, ensure_ascii=False, indent=2))
    try:
        res = ask_ai_json(product_name, ask, REVIEW_SYSTEM_PROMPT, REVIEW_SCHEMA)
    except Exception as exc:
        print(f"Bỏ qua bước tự chấm caption: {exc}")
        return None
    keys = ["hook", "value", "structure", "voice", "readiness"]
    scores = {k: max(1, min(10, int(res.get(k) or 0))) for k in keys}
    total = sum(scores.values())
    print(f"Tự chấm caption: {total}/50 {scores} - {res.get('notes', '')}")
    used = False
    if total < REVIEW_MIN_SCORE:
        price = PRICE_RE.search(product_name.split("/")[-1])
        for k in REVIEW_FIELDS:
            new = str(res.get(k) or "").strip()
            if not new or (k == "post_caption" and price and price.group(0).strip() not in new):
                continue  # bản sửa làm mất giá: giữ bản nháp
            if k == "video_headline" and (len(new.split()) > 8 or lacks_diacritics(new)):
                continue
            data[k] = new
            used = True
        print("Dùng bản caption AI đã sửa." if used else "Bản sửa không đạt kiểm tra, giữ bản nháp.")
    return {"score": total, **scores, "revised": used, "notes": str(res.get("notes", ""))[:300]}


CUSTOM_ORDER_RE = re.compile(r"(làm|đan|móc|nhận)[^.!?\n]{0,40}theo\s+(yêu\s+cầu|nhu\s+cầu|mẫu|ý|sở\s+thích)"
                             r"|theo\s+yêu\s+cầu|đặt\s+riêng|làm\s+riêng|custom"
                             r"|đổi\s+(sang\s+)?màu[^.!?\n]{0,30}(nhắn|gọi|inbox|zalo)", re.IGNORECASE)


def _insert_before_hashtags(text: str, paragraph: str) -> str:
    parts = text.rstrip().split("\n\n")
    if len(parts) > 1 and parts[-1].lstrip().startswith("#"):
        return "\n\n".join(parts[:-1] + [paragraph, parts[-1]])
    return text.rstrip() + "\n\n" + paragraph


def ensure_custom_order(result: dict, custom_order: str) -> None:
    """Chắc chắn caption có nhắc việc nhận làm theo yêu cầu (AI đôi khi bỏ sót)."""
    if not CUSTOM_ORDER_RE.search(result.get("post_caption", "")):
        result["post_caption"] = _insert_before_hashtags(  # caption ngắn: 1 câu, không chép cả đoạn thông tin shop
            result["post_caption"], "Shop cũng nhận làm theo yêu cầu, màu và kiểu tuỳ bạn chọn.")
    if result.get("group_caption") and not CUSTOM_ORDER_RE.search(result["group_caption"]):
        phone = re.search(r"0\d{9}", custom_order)
        line = ("Mình cũng nhận làm theo yêu cầu, ai thích màu hay kiểu riêng thì cứ nhắn"
                f"{' hoặc gọi ' + phone.group(0) if phone else ' hoặc gọi'} cho mình nhé.")
        result["group_caption"] = _insert_before_hashtags(result["group_caption"], line)


def strip_accents(text: str) -> str:
    text = text.replace("đ", "d").replace("Đ", "D")
    return "".join(c for c in unicodedata.normalize("NFD", text) if unicodedata.category(c) != "Mn")


# Từ hay gặp trong chữ trên video khi AI lỡ viết không dấu (bổ sung cho từ lấy từ tên mẫu).
COMMON_WORDS = ("túi xách len nón mũ bình nước đan móc tay đặt hàng ngay nhắn giá rẻ xinh đẹp "
                "màu vàng cam đỏ hồng xanh trắng đen nâu kem tím rực rỡ độc lạ mẫu mới có sẵn "
                "giao trong ngày phụ kiện nhỏ xinh xắn hoặc liền mua quà tặng siêu cực dễ thương "
                "đeo chéo độc quyền đáng yêu chảnh nàng ơi rinh về sở hữu số lượng")


def restore_diacritics(text: str, product_name: str) -> str:
    """Thay các từ không dấu bằng dạng có dấu nếu khớp một từ trong tên mẫu hoặc danh sách từ quen."""
    forms: dict[str, set[str]] = {}
    for word in (COMMON_WORDS + " " + re.sub(r"[^\w\s]", " ", product_name)).split():
        forms.setdefault(strip_accents(word).lower(), set()).add(word.lower())
    # Chỉ sửa từ có đúng 1 dạng có dấu; từ mơ hồ (vd "ngay"/"ngày") thì giữ nguyên.
    known = {bare: next(iter(f)) for bare, f in forms.items() if len(f) == 1 and bare not in f}

    def fix(match: re.Match) -> str:
        word = match.group(0)
        if word != strip_accents(word) or word.lower() not in known:
            return word
        accented = known[word.lower()]
        if word.isupper() and len(word) > 1:
            return accented.upper()
        return accented[0].upper() + accented[1:] if word[0].isupper() else accented

    return re.sub(r"\w+", fix, text)


def _starts_with_emoji(line: str) -> bool:
    line = line.strip()
    return bool(line) and not line[0].isalnum() and line[0] not in "#\"'“(-–•*"


def space_bullets(text: str) -> str:
    """Khối dòng gạch đầu dòng bằng emoji luôn cách đoạn văn phía trên/dưới 1 dòng trống."""
    out: list[str] = []
    for line in text.split("\n"):
        if line.strip() and out and out[-1].strip() and _starts_with_emoji(line) != _starts_with_emoji(out[-1]):
            out.append("")
        out.append(line)
    return "\n".join(out)


def split_paragraphs(text: str) -> str:
    """Caption dài viết liền một khối thì tách thành đoạn ngắn (2 câu/đoạn), hashtag xuống dòng riêng."""
    if "\n" in text:
        return space_bullets(text)
    if len(text.split()) < 40:
        return text
    tags = re.search(r"(\s#\w+)+\s*$", text)
    body, tail = (text[:tags.start()], tags.group(0).strip()) if tags else (text, "")
    sentences = re.split(r"(?<=[.!?])\s+", body.strip())
    paragraphs = [" ".join(sentences[i:i + 2]) for i in range(0, len(sentences), 2)]
    return "\n\n".join(paragraphs + ([tail] if tail else []))


def lacks_diacritics(text: str) -> bool:
    """Câu tiếng Việt từ 3 từ trở lên mà không có ký tự nào ngoài ASCII thì gần như chắc là viết không dấu."""
    return len(text.split()) >= 3 and not re.search(r"[^\x00-\x7f]", text)


def default_headline(product_name: str) -> str:
    """Tên mẫu (do shop đặt, có dấu) kèm giá, tối đa 8 từ."""
    name = product_name.split("/")[-1].strip()
    price = PRICE_RE.search(name)
    title = re.sub(r"[\s\-–]+$", "", PRICE_RE.sub("", name)).strip()
    words = title.split()[:8 - (1 if price else 0)]
    return " ".join(words + ([price.group(0).strip()] if price else []))


def _image_stats(data: bytes) -> tuple[int, float]:
    """(dHash 64 bit để nhận ảnh trùng góc, độ nét = phương sai Laplacian trên ảnh thu nhỏ)."""
    import io
    import numpy as np
    img = ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert("L")
    small = np.asarray(img.resize((9, 8), Image.BILINEAR), dtype=np.int16)
    bits = (small[:, 1:] > small[:, :-1]).flatten()
    dhash = int("".join("1" if b else "0" for b in bits), 2)
    g = np.asarray(img.resize((480, int(480 * img.height / max(img.width, 1)) or 1)), dtype=np.float32)
    lap = g[1:-1, 1:-1] * 4 - g[:-2, 1:-1] - g[2:, 1:-1] - g[1:-1, :-2] - g[1:-1, 2:]
    return dhash, float(lap.var())


def reel_images(all_images: list, selected: list[int], limit: int = REEL_IMAGES) -> list:
    """Chọn ảnh cho Reels: ảnh AI chọn cho bài đăng trước, rồi bổ sung ảnh còn lại của mẫu.

    Ảnh bổ sung bị bỏ nếu trùng góc với ảnh đã chọn (dHash gần giống) hoặc mờ hẳn so với các ảnh khác.
    """
    stats = {}
    for i, (_, data, _) in enumerate(all_images):
        try:
            stats[i] = _image_stats(data)
        except Exception:
            stats[i] = (None, 0.0)
    sharp = sorted(v for _, v in stats.values() if v > 0)
    blur_limit = sharp[len(sharp) // 2] * 0.35 if sharp else 0
    picked = list(selected[:limit])
    for i in range(len(all_images)):
        if len(picked) >= limit:
            break
        if i in picked:
            continue
        h, v = stats[i]
        if v < blur_limit:
            continue
        if h is not None and any(stats[j][0] is not None and bin(h ^ stats[j][0]).count("1") <= 8
                                 for j in picked):
            continue
        picked.append(i)
    return [all_images[i] for i in picked]


def select_images(chosen, count: int) -> list[int]:
    """Chuẩn hoá danh sách ảnh AI chọn (số từ 1) thành chỉ số từ 0.

    Bỏ số không hợp lệ/trùng, giới hạn tối đa MAX_SELECTED_IMAGES, và bổ sung
    ảnh theo thứ tự gốc nếu AI chọn ít hơn MIN_SELECTED_IMAGES.
    """
    picked: list[int] = []
    for value in chosen if isinstance(chosen, list) else []:
        try:
            index = int(value) - 1
        except (TypeError, ValueError):
            continue
        if 0 <= index < count and index not in picked:
            picked.append(index)
    picked = picked[:MAX_SELECTED_IMAGES]
    for index in range(count):
        if len(picked) >= min(MIN_SELECTED_IMAGES, count):
            break
        if index not in picked:
            picked.append(index)
    return picked


CLAUDE_MODEL = os.environ.get("CLAUDE_MODEL") or "claude-opus-5-5"
CLAUDE_ERRORS = (anthropic.APIStatusError, anthropic.APIConnectionError, RuntimeError)


def write_with_claude(product_name: str, images_b64: list[str], prompt: str,
                      system: str = "", schema: dict | None = None) -> str:
    """Viết bằng Claude (cần secret ANTHROPIC_API_KEY, tính phí theo lượt dùng; model đổi được bằng CLAUDE_MODEL)."""
    client = anthropic.Anthropic()
    content = []
    for number, data in enumerate(images_b64, start=1):
        content.append({"type": "text", "text": f"Ảnh {number}:"})
        content.append({"type": "image", "source": {"type": "base64", "media_type": "image/jpeg", "data": data}})
    content.append({"type": "text", "text": prompt})

    # fallbacks "default": lỡ model từ chối (bộ lọc an toàn báo nhầm) thì Anthropic tự chạy lại bằng model dự phòng.
    response = client.beta.messages.create(
        model=CLAUDE_MODEL,
        max_tokens=16000,
        system=system or CAPTION_SYSTEM_PROMPT,
        output_config={"effort": "high", "format": {"type": "json_schema", "schema": schema or CONTENT_SCHEMA}},
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
        messages=[{"role": "user", "content": content}],
    )
    if response.stop_reason == "refusal":
        raise RuntimeError(f"Claude từ chối viết caption cho mẫu '{product_name}'.")
    if response.stop_reason == "max_tokens":
        raise RuntimeError("Claude viết quá dài, bị cắt giữa chừng.")
    usage = response.usage
    print(f"Claude ({response.model}) viết: {usage.input_tokens} token vào, {usage.output_tokens} token ra.", flush=True)
    return next((b.text for b in response.content if b.type == "text"), "")


def write_with_ai(product_name: str, images_b64: list[str], prompt: str) -> str:
    """Caption: Gemini trước (viết hay nhất); hết lượt / quá tải / lỗi thì dự phòng miễn phí Gemma → Cloudflare."""
    if os.environ.get("GEMINI_API_KEY"):
        try:
            return write_with_gemini(product_name, images_b64, prompt)
        except RuntimeError as exc:
            print(f"Gemini không viết được caption ({exc}); chuyển sang dự phòng miễn phí.")
    return free_ai.write_free(images_b64, prompt, CAPTION_SYSTEM_PROMPT, CONTENT_SCHEMA)


def gemini_models() -> list[str]:
    """Danh sách model Gemini sẽ thử, theo thứ tự ưu tiên.

    "gemini-flash-latest" luôn trỏ tới bản Flash mới nhất. Model dự phòng lấy từ
    danh sách Google trả về cho khoá này, vì các bản cũ bị ngừng theo thời gian.
    """
    preferred = [os.environ.get("GEMINI_MODEL", "gemini-flash-latest"), "gemini-flash-lite-latest"]
    try:
        resp = requests.get(
            "https://generativelanguage.googleapis.com/v1beta/models",
            headers={"x-goog-api-key": os.environ["GEMINI_API_KEY"]},
            params={"pageSize": 1000},
            timeout=30,
        )
        available = [
            m["name"].removeprefix("models/") for m in resp.json().get("models", [])
            if "generateContent" in m.get("supportedGenerationMethods", [])
        ]
    except (requests.exceptions.RequestException, ValueError):
        available = []
    others = sorted(
        (name for name in available
         if "flash" in name and not re.search(r"tts|image|live|audio|embed|thinking|exp", name)),
        reverse=True,
    )
    if available:
        preferred = [name for name in preferred if name in available] or preferred
    models = [m for m in dict.fromkeys(preferred + others) if m not in gemini_quota.DAY_OUT]
    return models[:GEMINI_MAX_MODELS]


def write_with_gemini(product_name: str, images_b64: list[str], prompt: str,
                      system: str = "", schema: dict | None = None) -> str:
    parts = []
    for number, data in enumerate(images_b64, start=1):
        parts.append({"text": f"Ảnh {number}:"})
        parts.append({"inline_data": {"mime_type": "image/jpeg", "data": data}})
    parts.append({"text": prompt})
    body = {
        "system_instruction": {"parts": [{"text": system or CAPTION_SYSTEM_PROMPT}]},
        "contents": [{"role": "user", "parts": parts}],
        "generationConfig": {
            "responseMimeType": "application/json",
            "responseSchema": gemini_schema(schema) if schema else GEMINI_SCHEMA,
        },
    }
    models = gemini_models()
    last_error = "không rõ"

    def call(model: str) -> str | None:
        """Gọi 1 model; trả về văn bản, hoặc None nếu lỗi tạm thời / model không tồn tại."""
        nonlocal last_error
        try:
            resp = requests.post(
                f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                headers={"x-goog-api-key": os.environ["GEMINI_API_KEY"]},
                json=body,
                timeout=GEMINI_TIMEOUT,
            )
        except requests.exceptions.RequestException as exc:
            last_error = f"{model}: {type(exc).__name__}"
            print(f"Gemini '{model}' không phản hồi ({type(exc).__name__}).")
            gemini_quota.note_busy(model)
            return None
        if resp.status_code == 404:
            print(f"Gemini không có model '{model}', bỏ qua.")
            models.remove(model)
            return None
        data = resp.json()
        if resp.status_code == 429 or resp.status_code >= 500:
            last_error = f"{model}: HTTP {resp.status_code} {data.get('error', {}).get('message', '')}"
            if gemini_quota.mark(model, resp.status_code, resp.text):
                models.remove(model)  # hết lượt ngày: thử lại vô ích, bỏ model này cho cả lượt chạy
            else:
                print(f"Gemini '{model}' tạm thời lỗi ({last_error}).")
                gemini_quota.note_busy(model)
            return None
        if resp.status_code >= 400:
            raise RuntimeError(f"Gemini API lỗi: {data.get('error', data)}")
        candidates = data.get("candidates") or []
        if not candidates or not candidates[0].get("content", {}).get("parts"):
            reason = data.get("promptFeedback", {}).get("blockReason") or (
                candidates[0].get("finishReason") if candidates else "không rõ")
            raise RuntimeError(f"Gemini không viết được caption cho mẫu '{product_name}' ({reason}).")
        print(f"Caption do Gemini '{model}' viết.")
        return "".join(p.get("text", "") for p in candidates[0]["content"]["parts"])

    # Model tốt nhất viết hay hơn hẳn: thử nó thêm vài lần trước khi chuyển sang model nhẹ hơn.
    best = models[0] if models else None
    for attempt in range(GEMINI_BEST_TRIES):
        if not models or models[0] != best or gemini_quota.busy(best):
            break  # model tốt nhất không có / hết lượt ngày / đang quá tải: sang các model khác luôn
        if attempt:
            print(f"Chờ {GEMINI_BEST_WAIT} giây rồi thử lại '{best}'...")
            time.sleep(GEMINI_BEST_WAIT)
        if (text := call(best)) is not None:
            return text

    # Gói miễn phí đôi khi chậm hoặc quá tải: thử lần lượt các model, lặp lại vài vòng.
    for attempt in range(GEMINI_ROUNDS):
        if attempt:
            print(f"Thử lại Gemini sau {GEMINI_RETRY_WAIT} giây...")
            time.sleep(GEMINI_RETRY_WAIT)
        for model in gemini_quota.usable(list(models)):
            if (text := call(model)) is not None:
                return text
        if not models:
            if gemini_quota.DAY_OUT:
                raise RuntimeError(f"Các model Gemini đã hết lượt miễn phí hôm nay ({last_error}).")
            raise RuntimeError("Không tìm thấy model Gemini khả dụng; hãy đặt biến GEMINI_MODEL.")
    raise RuntimeError(f"Gemini không phản hồi sau {GEMINI_ROUNDS} lượt thử (lỗi cuối: {last_error}).")


# ---------------------------------------------------------------------------
# Facebook Graph API
# ---------------------------------------------------------------------------

def graph_url(path: str) -> str:
    version = os.environ.get("FB_GRAPH_VERSION", "v23.0")
    return f"https://graph.facebook.com/{version}/{path}"


def check_fb(resp: requests.Response) -> dict:
    data = resp.json()
    if resp.status_code >= 400 or "error" in data:
        raise RuntimeError(f"Facebook API lỗi: {data.get('error', data)}")
    return data


def post_to_facebook(caption: str, images: list[tuple[str, bytes, str]],
                     publish_at: datetime | None = None) -> str:
    """Đăng bài nhiều ảnh; có publish_at thì nhờ Facebook hẹn giờ đăng."""
    page_id = os.environ["FB_PAGE_ID"]
    token = os.environ["FB_PAGE_ACCESS_TOKEN"]

    def upload_all() -> list[str]:
        # Tải từng ảnh lên ở trạng thái chưa xuất bản (bài hẹn giờ cần ảnh "temporary").
        ids = []
        for name, data, mime in images:
            form = {"published": "false", "access_token": token}
            if publish_at:
                form["temporary"] = "true"
            for attempt in range(4):  # Facebook hay trả lỗi tạm thời (is_transient / code 1, 2): đợi rồi thử lại
                resp = requests.post(graph_url(f"{page_id}/photos"), data=form,
                                     files={"source": (name, data, mime)}, timeout=120)
                try:
                    ids.append(check_fb(resp)["id"])
                    break
                except RuntimeError as exc:
                    transient = "is_transient': True" in str(exc) or "'code': 2" in str(exc) or "'code': 1," in str(exc)
                    if not transient or attempt == 3:
                        raise
                    print(f"Tải ảnh {name} lỗi tạm thời, thử lại sau {20 * (attempt + 1)}s...", flush=True)
                    time.sleep(20 * (attempt + 1))
        return ids

    def already_created() -> str | None:
        # Lỗi tạm thời đôi khi vẫn tạo được bài: tìm bài cùng caption vừa tạo để không đăng trùng
        try:
            where = f"{page_id}/scheduled_posts" if publish_at else f"{page_id}/feed"
            for p in fb_get(where, fields="id,message,created_time", limit=10).get("data", []):
                if (p.get("message") or "").strip() == caption.strip():
                    return p["id"]
        except Exception as exc:
            print(f"Không kiểm tra được bài trùng: {exc}", flush=True)
        return None

    for round_ in range(3):
        media_ids = upload_all()
        payload = {"message": caption, "access_token": token}
        if publish_at:
            payload["published"] = "false"
            payload["scheduled_publish_time"] = str(int(publish_at.timestamp()))
        for i, media_id in enumerate(media_ids):
            payload[f"attached_media[{i}]"] = json.dumps({"media_fbid": media_id})
        resp = requests.post(graph_url(f"{page_id}/feed"), data=payload, timeout=120)
        try:
            return check_fb(resp)["id"]
        except RuntimeError as exc:
            # Lỗi tạm thời, hoặc ảnh đã tải hỏng sau lỗi tạm thời: tải lại toàn bộ ảnh rồi tạo bài lại
            retry = "is_transient': True" in str(exc) or "valid media id" in str(exc)
            if not retry or round_ == 2:
                raise
            time.sleep(30 * (round_ + 1))
            found = already_created()
            if found:
                print(f"Bài đã được tạo dù Facebook báo lỗi: {found}", flush=True)
                return found
            print(f"Tạo bài lỗi ({str(exc)[:120]}), tải lại ảnh và thử lại...", flush=True)
    raise RuntimeError("không tạo được bài")


# ---------------------------------------------------------------------------
# Số liệu hiệu quả và báo cáo
# ---------------------------------------------------------------------------

REPORT_FILE = Path(__file__).parent / "bao_cao.md"
STATS_DAYS = 21                       # lấy số liệu các bài trong 21 ngày gần nhất
STATS_EVERY = timedelta(hours=20)     # mỗi ngày cập nhật 1 lần
STATS_MIN_AGE = timedelta(hours=6)    # bài mới lên chưa đủ số liệu
REEL_METRICS = {"blue_reels_play_count": "plays", "post_impressions_unique": "reach",
                "post_video_avg_time_watched": "avg_watch_ms", "fb_reels_replay_count": "replays"}


def fb_get(path: str, **params) -> dict:
    params["access_token"] = os.environ["FB_PAGE_ACCESS_TOKEN"]
    return check_fb(requests.get(graph_url(path), params=params, timeout=60))


TOKEN_WARN_DAYS = 21


def token_expiry() -> tuple[datetime | None, str]:
    """Ngày token Facebook hết dùng được (sớm nhất của hạn token và hạn quyền đọc dữ liệu), kèm tên loại hạn.
    (None, "") nếu token không có hạn hoặc không đọc được."""
    token = os.environ.get("FB_PAGE_ACCESS_TOKEN", "")
    if not token:
        return None, ""
    try:
        d = requests.get(graph_url("debug_token"), params={"input_token": token, "access_token": token},
                         timeout=30).json().get("data", {})
    except Exception:
        return None, ""
    found = [(datetime.fromtimestamp(int(d[k]), VN_TZ), name)
             for k, name in (("expires_at", "token"), ("data_access_expires_at", "quyền đọc dữ liệu"))
             if str(d.get(k) or "0").isdigit() and int(d.get(k) or 0) > 0]
    return min(found) if found else (None, "")


def token_warning() -> str:
    """Câu cảnh báo khi token Facebook còn dưới TOKEN_WARN_DAYS ngày (rỗng nếu còn lâu / không có hạn)."""
    when, kind = token_expiry()
    if not when:
        return ""
    days = (when - datetime.now(VN_TZ)).days
    if days >= TOKEN_WARN_DAYS:
        return ""
    return (f"!!! Token Facebook ({kind}) {'ĐÃ HẾT HẠN' if days < 0 else f'còn {days} ngày'} "
            f"(hết lúc {when:%d/%m/%Y}): cần gia hạn token và cập nhật secret FB_PAGE_ACCESS_TOKEN, "
            "nếu không tool sẽ không đăng được bài.")


def _image_visible(src: str, save_to: Path | None = None) -> bool:
    """Ảnh trên Facebook có xem được không (ảnh bị xoá thì tải lỗi hoặc ra 1 màu xám).
    save_to: lưu lại ảnh tải được (để xem đúng ảnh trong bài đã hẹn)."""
    for attempt in range(2):  # tải lỗi lẻ tẻ thì thử lại 1 lần
        try:
            resp = requests.get(src, timeout=60)
            resp.raise_for_status()
            img = Image.open(io.BytesIO(resp.content)).convert("L")
            if save_to:
                save_to.parent.mkdir(parents=True, exist_ok=True)
                save_to.write_bytes(resp.content)
            return img.width > 20 and ImageStat.Stat(img).stddev[0] > 4
        except Exception:
            time.sleep(3)
    return False


def _fb_status(obj_id: str, kind: str, save_prefix: str = "") -> str:
    """Trạng thái thật trên Facebook của 1 bài ảnh hoặc Reels (chỉ đọc)."""
    fields = "is_published,scheduled_publish_time" if kind != "reel" else "status,published,scheduled_publish_time"
    photos = ""
    if kind != "reel":
        try:
            att = fb_get(obj_id, fields="attachments{type,media,subattachments.limit(20){type,media}}").get(
                "attachments")
            items = [a for x in (att or {}).get("data", []) for a in ((x.get("subattachments") or {}).get("data")
                                                                       or [x])]
            srcs = [a["media"]["image"]["src"] for a in items if (a.get("media") or {}).get("image", {}).get("src")]
            good = sum(1 for i, src in enumerate(srcs, start=1)
                       if _image_visible(src, OUTPUT_DIR / "preview" / f"{save_prefix}_{i:02d}.jpg" if save_prefix
                                         else None))
            photos = f", ảnh xem được {good}/{len(srcs)}" + (" !!! CÓ ẢNH HỎNG" if good < len(srcs) else "")
            if not srcs:
                photos += f" (attachments: {json.dumps(att, ensure_ascii=False)[:300]})"
        except Exception as exc:
            photos = f", không đọc được ảnh đính kèm ({str(exc)[:80]})"
    try:
        info = fb_get(obj_id, fields=fields)
    except Exception as exc:
        return f"KHÔNG THẤY trên Facebook ({str(exc)[:120]})"
    published = info.get("is_published", info.get("published"))
    when = info.get("scheduled_publish_time")
    if isinstance(when, (int, float)) or (isinstance(when, str) and when.isdigit()):
        when = datetime.fromtimestamp(int(when), VN_TZ).strftime("%H:%M %d/%m")
    elif when:
        when = datetime.fromisoformat(str(when).replace("+0000", "+00:00")).astimezone(VN_TZ).strftime("%H:%M %d/%m")
    phase = (info.get("status") or {}).get("video_status")
    extra = f", video {phase}" if phase and phase != "ready" else ""
    extra += photos
    if published:
        try:  # giờ lên thật, link và trạng thái hiển thị (bài ẩn khỏi trang thì người xem không thấy)
            more = fb_get(obj_id, fields="created_time,permalink_url,is_hidden" if kind != "reel"
                          else "created_time,permalink_url")
            made = more.get("created_time")
            if made:
                made = datetime.fromisoformat(made.replace("+0000", "+00:00")).astimezone(VN_TZ).strftime("%H:%M %d/%m")
                # Reels: created_time là giờ tải video lên (Reels hẹn giờ vẫn lên đúng giờ hẹn), không phải giờ lên Page
                extra += f", tải lên lúc {made}" if kind == "reel" else f", lên lúc {made}"
            if more.get("is_hidden"):
                extra += " !!! BÀI ĐANG BỊ ẨN khỏi trang"
            if more.get("permalink_url"):
                extra += f"\n           {more['permalink_url']}"
        except Exception as exc:
            extra += f" (không đọc được giờ lên: {str(exc)[:80]})"
        return f"ĐÃ ĐĂNG{extra}"
    if when:
        late = info.get("scheduled_publish_time")
        late = int(late) < time.time() - 600 if str(late).isdigit() else False
        return f"{'!!! QUÁ GIỜ MÀ CHƯA LÊN, ' if late else ''}đã hẹn giờ {when}{extra}"
    return f"chưa đăng, không có giờ hẹn{extra}"


def run_check_schedule(days: int = 7) -> int:
    """Đối chiếu lịch đăng hôm nay và vài ngày tới với trạng thái thật trên Facebook. Không thay đổi gì."""
    state = load_state()
    today = datetime.now(VN_TZ).date()
    rows = []  # (giờ đăng, loại, tên, id)
    for entry in state["posted"].values():
        name = re.sub(r"\s*\(DONE\)", "", entry["name"])
        if entry.get("post_id"):
            rows.append((entry.get("publish_at") or entry.get("posted_at"), "Bài ảnh", name, entry["post_id"]))
        if entry.get("reel_id"):
            rows.append((entry.get("reel_publish_at") or entry.get("publish_at") or entry.get("posted_at"),
                         "Reels", name, entry["reel_id"]))
    for folder_id, item in (state.get("reel_remakes") or {}).items():
        if item.get("mode") == "repost" and item.get("reel_id"):
            name = re.sub(r"\s*\(DONE\)", "", state["posted"].get(folder_id, {}).get("name", folder_id))
            rows.append((item.get("publish_at"), "Reels đăng lại", name, item["reel_id"]))
    for key, item in (state.get("content_posts") or {}).items():
        if item.get("post_id"):
            kind = "Reels bộ sưu tập" if item.get("kind") == "reel" else f"Bài nội dung ({item.get('pillar', '')})"
            rows.append((item.get("publish_at"), kind, key, item["post_id"]))
    shown = 0
    for day_offset in range(-3, days):
        day = today + timedelta(days=day_offset)
        todays = sorted((r for r in rows if r[0] and datetime.fromisoformat(r[0]).astimezone(VN_TZ).date() == day),
                        key=lambda r: r[0])
        label = {0: "HÔM NAY", 1: "Ngày mai"}.get(day_offset, "(đã qua)" if day_offset < 0 else "")
        print(f"\n== {day.strftime('%d/%m/%Y')} {label}".rstrip(), flush=True)
        if not todays:
            print("   (không có bài nào)")
        for when, kind, name, obj_id in todays:
            hhmm = datetime.fromisoformat(when).astimezone(VN_TZ).strftime("%H:%M")
            # Bài ảnh hôm nay/ngày mai: lưu ảnh đúng như trên Facebook vào preview-output (da_hen_<ngày>_<giờ>_*.jpg)
            save = f"da_hen_{day:%d%m}_{hhmm.replace(':', '')}" if kind == "Bài ảnh" and day_offset in (0, 1) else ""
            status = _fb_status(obj_id, "reel" if kind.startswith("Reels") else "post", save)
            print(f"   {hhmm}  {kind}: {name} -> {status}", flush=True)
            shown += 1
    try:
        sched = fb_get(f"{os.environ['FB_PAGE_ID']}/scheduled_posts", fields="id,scheduled_publish_time,message",
                       limit=100)
        known = {r[3] for r in rows}
        # Reels hẹn giờ hiện trong danh sách này bằng mã bài trên bảng tin (khác mã video công cụ lưu):
        # nhận ra chúng qua caption Reels để chỉ báo những bài lạ thật sự.
        norm = lambda t: re.sub(r"\s+", " ", t or "").strip()[:60]
        reel_texts = {norm(e.get("reel_caption")) for e in state["posted"].values() if e.get("reel_caption")}
        reel_texts |= {norm(r.get("caption")) for r in (state.get("reel_remakes") or {}).values() if r.get("caption")}
        reel_texts |= {norm(c.get("caption")) for c in (state.get("content_posts") or {}).values()
                       if c.get("kind") == "reel" and c.get("caption")}
        reel_texts.discard("")
        data = sched.get("data", [])
        reels = [p for p in data if p.get("id") not in known and norm(p.get("message")) in reel_texts]
        extra = [p for p in data if p.get("id") not in known and p not in reels]
        print(f"\nFacebook đang giữ {len(data)} bài hẹn giờ ({len(reels)} trong số đó là Reels)"
              + (f", !!! {len(extra)} bài KHÔNG có trong sổ của công cụ:" if extra else ", không có bài lạ."))
        for p in extra:
            when = p.get("scheduled_publish_time")
            when = datetime.fromtimestamp(int(when), VN_TZ).strftime("%H:%M %d/%m") if str(when).isdigit() else when
            print(f"   {when}  {p.get('id')}  {(p.get('message') or '').splitlines()[0][:70] if p.get('message') else ''}")
    except Exception as exc:
        print(f"\n(Không đọc được danh sách bài hẹn giờ của Page: {str(exc)[:120]})")
    when, kind = token_expiry()
    if warn := token_warning():
        print("\n" + warn)
    elif when:
        print(f"\nToken Facebook ({kind}) dùng được đến {when:%d/%m/%Y}.")
    ping = apps_script({"ping": True}, timeout=90)
    if ping.get("ok"):
        tok_ok, tok_msg = github_token_status(ping)
        if tok_msg:
            print(("" if tok_ok else "!!! ") + tok_msg)
        calls = [f"{label} {ping[key]}" for key, label in (("last_story_call", "gọi Tin"),
                                                            ("last_daily_call", "gọi lượt dự phòng")) if ping.get(key)]
        if calls:
            print("Apps Script lần gần nhất: " + ", ".join(calls) + " (204 là gọi được).")
    print()
    try:  # bình luận khách đang chờ: chỉ soạn nháp ở đây (gửi thật do lượt chạy hằng ngày / lượt tương tác)
        engage.run_engage(load_config(), state, send=False)
    except Exception as exc:
        print(f"(Không đọc được bình luận: {str(exc)[:120]})")
    try:
        items, stories, goals = week_status(load_config(), state)
        print("\n" + weekly.report(items, stories, datetime.now(VN_TZ), goals))
    except Exception as exc:
        print(f"\n(Không tính được chỉ tiêu tuần: {exc})")
    print(f"\nĐã kiểm tra {shown} bài trong {days} ngày tới.")
    return 0


def recreate_post_now(config: dict, folder_id: str, entry: dict) -> str:
    """Đăng lại ngay bài ảnh của 1 mẫu (cùng caption đang có trên Facebook, cùng bộ ảnh), xác nhận đã lên,
    rồi xoá bản hẹn giờ hỏng. Trả ID bài mới."""
    old_id = entry["post_id"]
    try:
        caption = fb_get(old_id, fields="message").get("message") or entry["caption"]
    except Exception:
        caption = entry["caption"]
    drive = make_drive()
    retouch = config.get("retouch_photos", True)
    files = [f for f in drive.list_children(folder_id) if f["mimeType"].startswith(IMAGE_MIME_PREFIX)]
    wanted = [Path(n).stem.lower() for n in entry.get("images") or []]
    files = sorted((f for f in files if Path(f["name"]).stem.lower() in wanted),
                   key=lambda f: wanted.index(Path(f["name"]).stem.lower())) or files[:6]
    images = [to_postable(f["name"], drive.download(f), f["mimeType"], retouch) for f in files]
    new_id = post_to_facebook(caption, images)
    time.sleep(5)
    if not fb_get(new_id, fields="is_published").get("is_published"):
        raise RuntimeError(f"bài mới {new_id} chưa lên")
    deleted = delete_fb_object(old_id)
    entry.update(post_id=new_id, failed_post_id=old_id, failed_post_deleted=deleted,
                 posted_at=datetime.now(VN_TZ).isoformat(timespec="minutes"))
    return new_id


def run_repost_today(config: dict) -> int:
    """Đăng lại bài ảnh mẫu của hôm nay bằng ảnh mới tải lên (khi bài đã lên mà ảnh bị xám), xoá bài hỏng."""
    state = load_state()
    today = datetime.now(VN_TZ).date()
    found = [(fid, e) for fid, e in state["posted"].items() if e.get("post_id") and entry_day(e) == today]
    if not found:
        print("Hôm nay không có bài ảnh mẫu nào.")
        return 1
    for folder_id, entry in found:
        name = re.sub(r"\s*\(DONE\)", "", entry["name"])
        if entry.get("failed_post_id") and not entry.get("failed_post_deleted"):
            # Đã đăng lại rồi, chỉ còn bài hỏng chưa xoá được: xoá tiếp, không đăng thêm
            entry["failed_post_deleted"] = delete_fb_object(entry["failed_post_id"]) or _fb_gone(entry["failed_post_id"])
            save_state(state)
            print(f"{name}: xoá bài hỏng {entry['failed_post_id']}: {entry['failed_post_deleted']}; "
                  f"bài đang dùng {entry['post_id']}: {_fb_status(entry['post_id'], 'post')}", flush=True)
            continue
        new_id = recreate_post_now(config, folder_id, entry)
        save_state(state)
        print(f"{name}: đã đăng lại https://www.facebook.com/{new_id} ; bài cũ {entry['failed_post_id']} "
              f"đã xoá: {entry['failed_post_deleted']}", flush=True)
        print(f"   Kiểm tra bài mới: {_fb_status(new_id, 'post')}", flush=True)
    return 0


def _fb_gone(obj_id: str) -> bool:
    """Bài không còn lên Page được: đã bị xoá (kể cả xoá tay), hoặc còn đó nhưng chưa đăng và đã bị gỡ giờ hẹn
    (xoá bài hẹn giờ trong Meta Business Suite đôi khi chỉ gỡ lịch, bài nằm lại dạng nháp)."""
    try:
        info = fb_get(obj_id, fields="is_published,scheduled_publish_time")
        return not info.get("is_published") and not info.get("scheduled_publish_time")
    except Exception as exc:
        return "does not exist" in str(exc) or "'code': 100" in str(exc)


def refresh_flagged_content(state: dict) -> int:
    """Bài nội dung đánh dấu cần làm lại: xoá bản hẹn giờ cũ (hoặc nhận ra đã bị xoá tay) để hẹn lại bằng ảnh mới.
    Trả số bài còn chưa xoá được."""
    left = 0
    for key, item in list((state.get("content_posts") or {}).items()):
        if not item.get("refresh"):
            continue
        if datetime.fromisoformat(item["publish_at"]) <= datetime.now(VN_TZ):
            item.pop("refresh")  # đã tới giờ đăng, không làm lại nữa
            continue
        if delete_fb_object(item["post_id"]) or _fb_gone(item["post_id"]):
            print(f"{key}: đã bỏ bản hẹn giờ cũ, sẽ hẹn lại bằng ảnh mới.", flush=True)
            del state["content_posts"][key]
        else:
            print(f"{key}: chưa xoá được bản hẹn giờ cũ {item['post_id']} (hẹn {item['publish_at'][:16]}).",
                  flush=True)
            left += 1
    save_state(state)
    return left


def run_refresh_content(config: dict) -> int:
    """Làm lại các bài nội dung đang hẹn giờ (ảnh đính kèm sẽ bị Facebook xoá trước giờ đăng): xoá bản cũ, hẹn lại.
    Bài trong 2 ngày tới hẹn lại ngay bằng ảnh mới, bài xa hơn để lượt chạy hằng ngày hẹn khi tới gần.
    Bài Facebook chưa cho xoá được đánh dấu, mỗi lượt chạy hằng ngày thử xoá lại."""
    state = load_state()
    now = datetime.now(VN_TZ)
    for item in (state.get("content_posts") or {}).values():  # Reels không bị mất ảnh, không cần làm lại
        if item.get("post_id") and item.get("kind") != "reel" and datetime.fromisoformat(item["publish_at"]) > now:
            item["refresh"] = True
    left = refresh_flagged_content(state)
    print(f"Còn {left} bài chưa xoá được bản hẹn giờ cũ. Hẹn lại các bài trong 2 ngày tới:", flush=True)
    run_content_schedule(config)
    return 0


def run_publish_overdue(config: dict, grace_min: int = 30, lookback_days: int = 3) -> int:
    """Bài ảnh / bài nội dung đã quá giờ hẹn mà Facebook chưa cho lên: chuyển sang đã đăng ngay.

    Chỉ đổi trạng thái của chính bài đã hẹn (không tạo bài mới nên không bị trùng)."""
    state = load_state()
    now = datetime.now(VN_TZ)
    posts = [(e.get("publish_at"), re.sub(r"\s*\(DONE\)", "", e["name"]), e["post_id"], fid)
             for fid, e in state["posted"].items() if e.get("post_id") and e.get("publish_at")]
    posts += [(c.get("publish_at"), k, c["post_id"], None) for k, c in (state.get("content_posts") or {}).items()
              if c.get("post_id") and c.get("publish_at") and c.get("kind") != "reel"]
    token = os.environ["FB_PAGE_ACCESS_TOKEN"]
    fixed = failed = 0
    for when, name, post_id, folder_id in sorted(posts, key=lambda r: r[0]):
        at = datetime.fromisoformat(when).astimezone(VN_TZ)
        if not (now - timedelta(days=lookback_days) <= at <= now - timedelta(minutes=grace_min)):
            continue
        try:
            if fb_get(post_id, fields="is_published").get("is_published"):
                continue
            print(f"{name} (hẹn {at:%H:%M %d/%m}) quá giờ chưa lên, cho lên ngay...", flush=True)
            try:
                check_fb(requests.post(graph_url(post_id), data={"is_published": "true", "access_token": token},
                                       timeout=60))
            except Exception as exc:
                if not folder_id:
                    raise
                # Facebook không đăng được bản hẹn giờ (thường do ảnh đính kèm đã hết hạn): đăng lại bài mới
                print(f"   Facebook không đăng được bản hẹn giờ ({exc}). Đăng lại bài mới cùng caption và ảnh...",
                      flush=True)
                new_id = recreate_post_now(config, folder_id, state["posted"][folder_id])
                save_state(state)
                print(f"   -> ĐÃ LÊN PAGE (bài mới): https://www.facebook.com/{new_id}; bản hỏng đã xoá: "
                      f"{state['posted'][folder_id]['failed_post_deleted']}", flush=True)
                fixed += 1
                continue
            time.sleep(5)
            if fb_get(post_id, fields="is_published").get("is_published"):
                print(f"   -> ĐÃ LÊN PAGE: https://www.facebook.com/{post_id}", flush=True)
                fixed += 1
            else:
                print("   -> Facebook nhận lệnh nhưng bài vẫn chưa lên.", flush=True)
                failed += 1
        except Exception as exc:
            print(f"   -> Lỗi khi cho {name} lên: {exc}", flush=True)
            failed += 1
    print(f"Bài quá giờ: đã cho lên {fixed}, lỗi {failed}.")
    return 1 if failed else 0


CAPTION_UPDATES_FILE = Path(__file__).parent / "caption_updates.json"


def run_update_captions() -> int:
    """Sửa caption các bài đã đăng/đã hẹn giờ theo caption_updates.json ({id thư mục mẫu: {caption, reel_caption}})."""
    if not CAPTION_UPDATES_FILE.exists():
        print("Không có caption_updates.json.")
        return 0
    updates = json.loads(CAPTION_UPDATES_FILE.read_text(encoding="utf-8"))
    state, failed = load_state(), 0
    token = os.environ["FB_PAGE_ACCESS_TOKEN"]
    # Apps Script bản 2: sắp xếp thư mục Video trước (đúng tên file theo ngày) rồi mới ghi đè caption đăng lại
    video_v2 = any(u.get("repost_caption") for u in updates.values()) and \
        (apps_script({"ping": True}, timeout=90).get("version") or 1) >= 2
    if video_v2:
        run_tidy_videos(quiet=True)
    for folder_id, new in updates.items():
        entry = state["posted"].get(folder_id)
        if not entry:
            print(f"Bỏ qua {folder_id}: không có trong posted.json")
            continue
        name = entry.get("name")
        if (new.get("group_caption") or "").strip():  # chỉ dùng để chia sẻ nhóm thủ công, không có trên Facebook
            entry["group_caption"] = new["group_caption"].strip()
        jobs = [("caption", entry.get("post_id"), "message"), ("reel_caption", entry.get("reel_id"), "description")]
        remake = (state.get("reel_remakes") or {}).get(folder_id) or {}
        if (new.get("repost_caption") or "").strip() and remake.get("reel_id"):  # Reels đăng lại / bản thay
            text = new["repost_caption"].strip()
            if remake.get("caption") != text:
                try:
                    check_fb(requests.post(graph_url(remake["reel_id"]), data={"description": text,
                                                                               "access_token": token}, timeout=60))
                    if fb_get(remake["reel_id"], fields="description").get("description", "").strip() != text:
                        raise RuntimeError("Facebook chưa nhận nội dung mới")
                    remake["caption"] = text
                    print(f"[OK]  {name}: đã sửa caption Reels đăng lại ({remake.get('publish_at', '')[:10]})")
                except Exception as exc:
                    failed += 1
                    print(f"[LỖI] {name}: repost_caption: {exc}")
            # File caption TikTok của Reels đăng lại (cần Apps Script bản 2 để ghi đúng thư mục ngày đăng lại)
            if video_v2 and remake.get("mode") == "repost" and remake.get("caption") == text \
                    and remake.get("tiktok_caption") != text:
                day = datetime.fromisoformat(remake["publish_at"]).astimezone(VN_TZ).date()
                if save_to_video_folder(f"{day:%Y-%m-%d} {tiktok_name(name)} - bản mới - caption.txt",
                                        tiktok_caption_text(entry, text).encode("utf-8"), "text/plain",
                                        overwrite=True, folder=tiktok_folder(day, name, repost=True)):
                    remake["tiktok_caption"] = text
                    print(f"[OK]  {name}: đã cập nhật file caption TikTok của Reels đăng lại")
        for key, obj_id, field in jobs:
            text = (new.get(key) or "").strip()
            if not text or not obj_id or entry.get(key) == text:
                continue
            try:
                check_fb(requests.post(graph_url(obj_id), data={field: text, "access_token": token}, timeout=60))
                got = fb_get(obj_id, fields=field).get(field, "")
                if got.strip() != text:
                    raise RuntimeError("Facebook chưa nhận nội dung mới")
                entry[key] = text
                print(f"[OK]  {name}: đã sửa {'caption bài ảnh' if key == 'caption' else 'caption Reels'}")
            except Exception as exc:
                failed += 1
                print(f"[LỖI] {name}: {key}: {exc}")
        # File caption TikTok trên Drive theo caption Reels mới
        if entry.get("tiktok_video") and entry.get("reel_caption") and \
                entry.get("tiktok_caption") != tiktok_caption_text(entry, entry["reel_caption"]):
            if save_tiktok_caption(entry, entry["reel_caption"], overwrite=True):
                print(f"[OK]  {name}: đã cập nhật file caption TikTok trên Drive")
            else:
                failed += 1
                print(f"[LỖI] {name}: chưa cập nhật được file caption TikTok trên Drive")
    save_state(state)
    write_group_caption_file(state)
    return 1 if failed else 0


PHOTO_FIXES_FILE = Path(__file__).parent / "photo_fixes.json"


def run_fix_photo_posts(config: dict) -> int:
    """Làm lại bài ảnh CÒN ĐANG HẸN GIỜ theo photo_fixes.json:
    {id thư mục mẫu: {"drop_images": [tên ảnh bỏ ra], "images": [thứ tự ảnh mới], "caption": "...",
                      "group_caption": "...", "regenerate": true, "scene_bg": "ai:<nền trong kho>", "post": true}}.

    Tạo bài mới cùng giờ hẹn (ảnh gốc từ Drive, bỏ các ảnh trong drop_images), kiểm tra bài mới đã hẹn,
    rồi mới xoá bài cũ, để lúc nào trên Page cũng có đúng 1 bài.
    Ảnh nền trơn (nen-tron_*) và ảnh ghép nền (ghep-nen_*) được làm lại từ ảnh gốc bằng code hiện tại;
    "regenerate": true để làm lại dù ảnh và caption không đổi. "post": false chỉ lưu ảnh xem trước
    (preview-output/anh_*.jpg), chưa thay bài. "scene_bg": dựng lại đúng ảnh ghép đã duyệt trên nền đó
    (không hỏi AI lại, ảnh nền trơn cũng không soát lại).
    """
    if not PHOTO_FIXES_FILE.exists():
        print("Không có photo_fixes.json.")
        return 0
    fixes = json.loads(PHOTO_FIXES_FILE.read_text(encoding="utf-8"))
    state, failed = load_state(), 0
    token = os.environ["FB_PAGE_ACCESS_TOKEN"]
    drive = None
    now = datetime.now(VN_TZ)
    for folder_id, fix in fixes.items():
        entry = state["posted"].get(folder_id)
        name = (entry or {}).get("name", folder_id)
        if not entry or not entry.get("post_id") or not entry.get("publish_at"):
            print(f"Bỏ qua {name}: không có bài ảnh hẹn giờ trong posted.json")
            continue
        drop = set(fix.get("drop_images") or [])
        names = [n for n in (fix.get("images") or entry.get("images", [])) if n not in drop]
        caption = (fix.get("caption") or entry["caption"]).strip()
        if fix.get("group_caption"):
            entry["group_caption"] = fix["group_caption"].strip()
        if names == entry.get("images") and caption == entry.get("caption") and not fix.get("regenerate"):
            print(f"[OK]  {name}: bài ảnh đã đúng, không cần làm lại")
            continue
        when = datetime.fromisoformat(entry["publish_at"])
        try:
            if when < now + MIN_SCHEDULE_LEAD:
                raise RuntimeError(f"đã quá sát giờ đăng {when:%H:%M %d/%m}, không làm lại được")
            if fb_get(entry["post_id"], fields="is_published").get("is_published"):
                raise RuntimeError("bài đã lên Page, không làm lại (chỉ sửa caption bằng update_captions)")
            drive = drive or make_drive()
            images = rebuild_post_images(drive, folder_id, entry, names, when, config, fix.get("scene_bg"))
            if not images:
                raise RuntimeError("không còn ảnh nào để đăng")
            names = [n for n, _, _ in images]
            if fix.get("post") is False:
                preview = OUTPUT_DIR / "preview"
                preview.mkdir(parents=True, exist_ok=True)
                for i, (n, data, _m) in enumerate(images, start=1):
                    (preview / f"anh_{i:02d}_{Path(n).stem}.jpg").write_bytes(data)
                print(f"[OK]  {name}: đã lưu {len(images)} ảnh xem trước ({', '.join(names)}), chưa thay bài")
                continue
            new_id = post_to_facebook(caption, images, when)
            got = fb_get(new_id, fields="is_published,scheduled_publish_time")
            if got.get("is_published"):
                raise RuntimeError(f"bài mới {new_id} lên ngay thay vì hẹn giờ, kiểm tra lại")
            old_id = entry["post_id"]
            entry.update(post_id=new_id, images=names, caption=caption)
            try:
                check_fb(requests.delete(graph_url(old_id), params={"access_token": token}, timeout=60))
                print(f"[OK]  {name}: đã xoá bài hẹn cũ {old_id}")
            except Exception as exc:
                failed += 1
                print(f"[LỖI] {name}: bài mới đã hẹn nhưng chưa xoá được bài cũ {old_id} ({exc}), cần xoá tay")
            print(f"[OK]  {name}: bài ảnh mới hẹn lúc {when:%H:%M %d/%m} với {len(names)} ảnh: "
                  f"https://www.facebook.com/{new_id}")
        except Exception as exc:
            failed += 1
            print(f"[LỖI] {name}: {exc}")
    save_state(state)
    write_group_caption_file(state)
    return 1 if failed else 0


def rebuild_post_images(drive, folder_id: str, entry: dict, names: list[str], when: datetime,
                        config: dict, scene_bg: str | None = None) -> list[tuple[str, bytes, str]]:
    """Ảnh cho bài làm lại: ảnh gốc tải từ Drive; nen-tron_* / ghep-nen_* làm lại từ ảnh gốc tương ứng.
    Ảnh làm lại không đạt thì bỏ (in lý do), các ảnh khác vẫn đăng."""
    retouch = config.get("retouch_photos", True)
    # Tên trong posted.json là tên sau khi đổi sang JPEG (IMG_1.HEIC → IMG_1.jpg): so theo phần tên
    files = {Path(f["name"]).stem: f for f in drive.list_children(folder_id)
             if f["mimeType"].startswith(IMAGE_MIME_PREFIX)}
    made = ("nen-tron_", "ghep-nen_")
    base_of = lambda n: Path(n).stem.split("_", 1)[1] if Path(n).stem.startswith(made) else Path(n).stem
    missing = sorted({base_of(n) for n in names} - set(files))
    if missing:
        raise RuntimeError(f"không tìm thấy ảnh trên Drive: {missing}")
    cache: dict[str, tuple[str, bytes, str]] = {}

    def original(stem: str):
        if stem not in cache:
            f = files[stem]
            cache[stem] = to_postable(f["name"], drive.download(f), f["mimeType"], retouch)
        return cache[stem]

    subject = scene.subject_for(entry.get("category", ""))
    out = []
    for n in names:
        stem = Path(n).stem
        if stem.startswith("nen-tron_"):  # đã có người duyệt (scene_bg) thì không hỏi AI soát lại
            img = make_studio_photo(original(base_of(n)), None if scene_bg else subject)
        elif stem.startswith("ghep-nen_"):
            extra = [original(Path(m).stem)[1] for m in names if not Path(m).stem.startswith(made)
                     and Path(m).stem != base_of(n)]
            img = make_scene_photo(original(base_of(n)), when.astimezone(VN_TZ).date(), extra=extra,
                                   subject=subject, drive=drive, root_id=folder_id_from(config["drive_folder"]),
                                   product=re.sub(r"\s*\(DONE\)", "", entry.get("name", "")), bg_key=scene_bg)
        else:
            img = original(stem)
        if img is None:
            print(f"Bỏ ảnh {n}: làm lại không đạt")
            continue
        out.append(img)
    return out


def _total(data: dict, edge: str):
    return (data.get(edge) or {}).get("summary", {}).get("total_count")


def _try(st: dict, fn, err_key: str = "error") -> None:
    try:
        fn()
    except Exception as exc:
        st.setdefault(err_key, str(exc)[:300])


def fetch_post_stats(post_id: str) -> dict:
    """Từng trường lấy riêng: token thiếu quyền nào thì chỉ mất số liệu đó."""
    st: dict = {}

    def basic():
        d = fb_get(post_id, fields="reactions.summary(total_count).limit(0),shares")
        st.update(reactions=_total(d, "reactions"), shares=(d.get("shares") or {}).get("count", 0))

    def comments():  # cần quyền pages_read_user_content
        st["comments"] = _total(fb_get(post_id, fields="comments.summary(total_count).limit(0)"), "comments")

    def reach():  # cần quyền read_insights; Facebook đã đổi tên chỉ số nên thử lần lượt
        for metric in ("post_total_media_view_unique", "post_impressions_unique"):
            try:
                d = fb_get(f"{post_id}/insights", metric=metric)
            except RuntimeError as exc:
                if "valid insights metric" in str(exc):
                    continue
                raise
            if d.get("data"):
                st["reach"] = d["data"][0]["values"][0]["value"]
                return

    _try(st, basic)
    _try(st, comments, "comments_error")
    _try(st, reach, "insights_error")
    return st


def fetch_reel_stats(video_id: str) -> dict:
    st: dict = {}

    def likes():
        st["reactions"] = _total(fb_get(video_id, fields="likes.summary(true).limit(0)"), "likes")

    def comments():
        st["comments"] = _total(fb_get(video_id, fields="comments.summary(true).limit(0)"), "comments")

    def insights():  # cần quyền read_insights
        graph = None
        for item in fb_get(f"{video_id}/video_insights").get("data", []):
            value = (item.get("values") or [{}])[0].get("value")
            if item.get("name") in REEL_METRICS and isinstance(value, (int, float)):
                st[REEL_METRICS[item["name"]]] = value
            elif item.get("name") == "post_video_retention_graph" and isinstance(value, dict):
                graph = value
        length = fb_get(video_id, fields="length").get("length")
        st.update(retention_stats(graph, length, st.get("avg_watch_ms")))

    _try(st, likes)
    _try(st, comments, "comments_error")
    _try(st, insights, "insights_error")
    return st


def retention_stats(graph: dict | None, length: float | None, avg_ms: float | None) -> dict:
    """Mức giữ chân người xem của 1 Reels.
    - watch_ratio: thời gian xem trung bình / độ dài video (0.36 = trung bình xem 36% video; có xem lại thì > 1).
    - drop50: giây mà một nửa số người xem kỹ đã rời đi. post_video_retention_graph {"0": 1, "1": 1, ...} mỗi mốc
      1 giây, nhưng Facebook chỉ tính những lượt đã xem quá vài giây (đầu đường luôn là 100%), nên không dùng để suy
      ra tỉ lệ người lướt qua; đo phần giữa video người xem bỏ đi ở đâu."""
    out: dict = {}
    if length:
        out["length"] = round(float(length), 1)
        if avg_ms:
            out["watch_ratio"] = round(min(avg_ms / 1000 / float(length), 3.0), 2)
    if graph and length:
        points = sorted((int(k), float(v)) for k, v in graph.items() if str(k).isdigit())
        if len(points) >= 2:
            step = float(length) / (len(points) - 1)
            below = next((i for i, v in points if v < 0.5), None)
            out["drop50"] = round(below * step, 1) if below is not None else round(float(length), 1)
    return out


def refresh_stats(state: dict) -> None:
    now = datetime.now(VN_TZ)
    for entry in state["posted"].values():
        day = entry_day(entry)
        when = entry.get("publish_at") or entry.get("posted_at")
        if not when or not entry.get("post_id") or now - datetime.fromisoformat(when) < STATS_MIN_AGE:
            continue
        if (now.date() - day).days > STATS_DAYS:
            continue
        stats = {"photo": fetch_post_stats(entry["post_id"]), "updated": now.isoformat(timespec="minutes")}
        if entry.get("reel_id"):
            stats["reel"] = fetch_reel_stats(entry["reel_id"])
        entry["stats"] = stats
    record_followers(state, now)
    state["stats_updated"] = now.isoformat(timespec="minutes")
    write_report(state)


def record_followers(state: dict, now: datetime) -> None:
    """Lưu số người theo dõi Page mỗi ngày (giữ 90 ngày) để biết Page có lớn lên thật không."""
    try:
        d = fb_get(os.environ["FB_PAGE_ID"], fields="followers_count,fan_count")
    except Exception as exc:
        print(f"Không đọc được số người theo dõi Page: {exc}")
        return
    count = d.get("followers_count", d.get("fan_count"))
    if not isinstance(count, int):
        return
    hist = state.setdefault("followers", {})
    hist[now.date().isoformat()] = count
    for day in sorted(hist)[:-90]:
        del hist[day]


def followers_lines(state: dict, today) -> list[str]:
    hist = state.get("followers") or {}
    if not hist:
        return []
    days = sorted(hist)
    now_n = hist[days[-1]]

    def change(n_days: int) -> str:
        past = [d for d in days if d <= (today - timedelta(days=n_days)).isoformat()]
        if not past:
            return "chưa đủ số liệu"
        diff = now_n - hist[past[-1]]
        return f"{diff:+d}".replace("+0", "0")

    first = days[0]
    return ["## Người theo dõi Page", "",
            f"- Hiện có: **{_fmt(now_n)}** người theo dõi (ngày {datetime.fromisoformat(days[-1]):%d/%m}).",
            f"- So với 7 ngày trước: {change(7)}; so với 30 ngày trước: {change(30)}.",
            f"- Từ lúc bắt đầu ghi ({datetime.fromisoformat(first):%d/%m}): {now_n - hist[first]:+d}.".replace("+0", "0"),
            "- Bài ảnh chủ yếu tới người đã theo dõi Page; người mới biết Page chủ yếu qua Reels và chia sẻ nhóm.",
            ""]


def refresh_stats_if_due(state: dict) -> None:
    """Cập nhật số liệu mỗi ngày 1 lần; lỗi ở đây không được làm hỏng việc đăng bài."""
    if not os.environ.get("FB_PAGE_ACCESS_TOKEN"):
        return
    last = state.get("stats_updated")
    if last and datetime.now(VN_TZ) - datetime.fromisoformat(last) < STATS_EVERY:
        return
    try:
        refresh_stats(state)
        save_state(state)
        print("Đã cập nhật số liệu hiệu quả (bao_cao.md).")
    except Exception as exc:
        print(f"Không cập nhật được số liệu hiệu quả: {exc}")


def _fmt(v) -> str:
    return "–" if v is None else f"{v:,}".replace(",", ".") if isinstance(v, int) else f"{v:.0f}"


def _pct(v) -> str:
    return "–" if v is None else f"{v * 100:.0f}%"


def _sec(ms) -> str:
    return "–" if ms is None else f"{ms / 1000:.1f} giây"


def write_report(state: dict) -> None:
    now = datetime.now(VN_TZ)
    rows, by_style, missing, reels_rank = [], {}, set(), []
    entries = sorted(state["posted"].values(), key=lambda e: e.get("publish_at") or e.get("posted_at") or "",
                     reverse=True)
    for e in entries:
        day = entry_day(e)
        if not day or (now.date() - day).days > 14:
            continue
        ph = (e.get("stats") or {}).get("photo") or {}
        rl = (e.get("stats") or {}).get("reel") or {}
        for st in (ph, rl):
            for key in ("insights_error", "comments_error"):
                if st.get(key):
                    missing.add(key)
        name = re.sub(r"\s*\(DONE\)", "", e.get("name", ""))
        rows.append(f"| {day:%d/%m} | {name} | {e.get('reel_style', '–')} | {_fmt(ph.get('reach'))} | "
                    f"{_fmt(ph.get('reactions'))} / {_fmt(ph.get('comments'))} / {_fmt(ph.get('shares'))} | "
                    f"{_fmt(rl.get('plays'))} | {_sec(rl.get('avg_watch_ms'))} | {_pct(rl.get('watch_ratio'))} | "
                    f"{_fmt(rl.get('reactions'))} / {_fmt(rl.get('comments'))} |")
        if (rl.get("plays") or 0) >= 5 and rl.get("watch_ratio") is not None:
            reels_rank.append((rl["watch_ratio"], rl.get("plays") or 0, rl.get("drop50"), day, name))
        if e.get("reel_style") and (score := reel_score(e)) is not None:
            by_style.setdefault(e["reel_style"], []).append((score, rl))
    lines = ["# Báo cáo hiệu quả bài đăng", "", f"Cập nhật: {now:%H:%M %d/%m/%Y} (giờ VN). "
             "Số liệu lấy từ Facebook, bài mới lên dưới 6 tiếng chưa tính.", "",
             "## 14 ngày gần nhất", "",
             "| Ngày | Mẫu | Kiểu Reels | Ảnh: tiếp cận | Ảnh: cảm xúc / bình luận / chia sẻ | Reels: lượt xem "
             "| Reels: xem TB | Reels: % video được xem | Reels: cảm xúc / bình luận |",
             "|---|---|---|---|---|---|---|---|---|", *rows, ""]
    if reels_rank:  # Reels giữ chân tốt nhất: đáng đăng lại, hoặc chạy thử quảng cáo tin nhắn nếu có ngân sách
        best = sorted(reels_rank, reverse=True)[:3]
        lines += ["## Reels giữ chân người xem tốt nhất (14 ngày, từ 5 lượt xem)", "",
                  *[f"- {d:%d/%m} {n}: trung bình xem {_pct(r)} video, {p} lượt xem"
                    + (f", người xem kỹ rời đi một nửa ở giây {x:g}" if x is not None else "") for r, p, x, d, n in best],
                  "", "Xem dưới 30% video: người xem lướt đi sớm, cần câu và cảnh mở đầu mạnh hơn. Reels đứng đầu là "
                  "ứng viên tốt để đăng lại hoặc chạy thử quảng cáo tin nhắn với ngân sách nhỏ.", ""]
    lines[4:4] = followers_lines(state, now.date())
    if warn := token_warning():
        lines[4:4] = [f"> {warn}", ""]
    if by_style:
        lines += ["## Theo kiểu Reels", "", "| Kiểu | Số Reels | Lượt xem TB | Cảm xúc + bình luận TB |", "|---|---|---|---|"]
        avg = lambda xs: sum(xs) / len(xs) if xs else None
        ranked = sorted(by_style.items(), key=lambda kv: -avg([s for s, _ in kv[1]]))
        for style, items in ranked:
            plays = [r["plays"] for _, r in items if r.get("plays") is not None]
            eng = [(r.get("reactions") or 0) + (r.get("comments") or 0) for _, r in items]
            lines.append(f"| {style} | {len(items)} | {_fmt(avg(plays))} | {_fmt(avg(eng))} |")
        lines += ["", f"Khi mỗi kiểu có đủ {AUTO_MIN_SAMPLES} Reels có số liệu, công cụ chỉ xoay vòng "
                  f"{AUTO_KEEP} kiểu đứng đầu bảng này.", ""]
    if "insights_error" in missing:
        lines += ["> Chưa đọc được số tiếp cận / lượt xem: token Facebook thiếu quyền `read_insights`.", ""]
    if "comments_error" in missing:
        lines += ["> Chưa đọc được số bình luận: token Facebook thiếu quyền `pages_read_user_content`.", ""]
    REPORT_FILE.write_text("\n".join(lines), encoding="utf-8")
    if summary := os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(summary, "a", encoding="utf-8") as fh:
            fh.write("\n".join(lines) + "\n")


def run_schedule_test() -> int:
    """Thử hẹn giờ 1 bài ảnh và 1 Reels (7 ngày sau) rồi xoá ngay, để chắc Facebook nhận hẹn giờ."""
    from PIL import ImageDraw
    token = os.environ["FB_PAGE_ACCESS_TOKEN"]
    when = datetime.now(VN_TZ) + timedelta(days=7)
    ok = True

    def delete(obj_id: str, kind: str) -> None:
        for attempt in range(6):
            resp = requests.delete(graph_url(obj_id), params={"access_token": token}, timeout=60)
            try:
                check_fb(resp)
                print(f"Đã xoá {kind} thử {obj_id}.")
                return
            except Exception as exc:
                print(f"Xoá {kind} {obj_id} lỗi (lần {attempt + 1}): {exc}")
                time.sleep(30)
        print(f"!!! CHƯA XOÁ ĐƯỢC {kind} thử {obj_id}, cần xoá tay trong Meta Business Suite.")

    img = Image.new("RGB", (1080, 1080), (240, 230, 220))
    ImageDraw.Draw(img).text((60, 60), "TEST hen gio - se xoa", fill=(0, 0, 0))
    buf = io.BytesIO()
    img.save(buf, "JPEG")
    try:
        pid = post_to_facebook("Bài thử hẹn giờ (sẽ xoá ngay)", [("test.jpg", buf.getvalue(), "image/jpeg")], when)
        info = fb_get(pid, fields="is_published,scheduled_publish_time")
        print(f"Hẹn giờ bài ảnh OK: {pid} {info}")
        if info.get("is_published"):
            ok = False
            print("!!! Bài ảnh thử lại ĐÃ ĐĂNG công khai, xoá ngay.")
        delete(pid, "bài ảnh")
    except Exception as exc:
        ok = False
        print(f"Hẹn giờ bài ảnh LỖI: {exc}")

    OUTPUT_DIR.mkdir(exist_ok=True)
    video = OUTPUT_DIR / "schedule_test.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=0xEEDDCC:s=1080x1920:d=4:r=30",
                    "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", "4", "-c:v", "libx264",
                    "-pix_fmt", "yuv420p", "-c:a", "aac", str(video)], check=True)
    try:
        bia = Image.new("RGB", (1080, 1920), (200, 60, 60))
        ImageDraw.Draw(bia).text((60, 60), "TEST anh bia", fill=(255, 255, 255))
        buf = io.BytesIO()
        bia.save(buf, "JPEG")
        vid = reel.post_reel(video, "Reels thử hẹn giờ (sẽ xoá ngay)", graph_url, check_fb, when, cover=buf.getvalue())
        time.sleep(20)
        info = fb_get(vid, fields="status,published,scheduled_publish_time")
        print(f"Hẹn giờ Reels OK: {vid} {info}")
        try:
            thumbs = fb_get(f"{vid}/thumbnails", fields="is_preferred,width,height,uri").get("data", [])
            pref = [t for t in thumbs if t.get("is_preferred")]
            same = False
            if pref:  # ảnh bìa thử màu đỏ, nền video màu be: đỏ nghĩa là Facebook dùng đúng ảnh tool gửi
                r, g, b = Image.open(io.BytesIO(requests.get(pref[0]["uri"], timeout=60).content)).convert("RGB") \
                    .resize((1, 1)).getpixel((0, 0))
                same = r > 150 and g < 120
            print(f"Ảnh bìa Reels: {len(thumbs)} ảnh, ảnh được chọn "
                  + ((f"{pref[0].get('width')}x{pref[0].get('height')}: "
                      + ("ĐÚNG ảnh tool gửi" if same else "KHÔNG phải ảnh tool gửi")) if pref else "KHÔNG CÓ"))
        except Exception as exc:
            print(f"Không đọc được ảnh bìa Reels: {exc}")
        if info.get("published"):
            ok = False
            print("!!! Reels thử lại ĐÃ ĐĂNG công khai, xoá ngay.")
        delete(vid, "Reels")
    except Exception as exc:
        ok = False
        print(f"Hẹn giờ Reels LỖI: {exc}")
    print("KẾT QUẢ: hẹn giờ dùng được." if ok else "KẾT QUẢ: hẹn giờ CHƯA dùng được, xem lỗi ở trên.")
    return 0 if ok else 1


# ---------------------------------------------------------------------------
# Caption chia sẻ vào nhóm (đăng thủ công)
# ---------------------------------------------------------------------------

def write_group_caption_file(state: dict) -> None:
    """Ghi caption nhóm của các bài từ hôm nay trở đi (theo ngày lên Page) vào caption_nhom.md."""
    today = datetime.now(VN_TZ).date()
    entries = sorted((e for e in state["posted"].values() if e.get("group_caption") and e.get("post_id")),
                     key=lambda e: entry_day(e) or today)
    upcoming = [e for e in entries if (entry_day(e) or today) >= today] or entries[-1:]
    at = lambda t: f" (lên Page lúc {datetime.fromisoformat(t).astimezone(VN_TZ):%H:%M})" if t else ""
    lines = ["# Caption chia sẻ vào nhóm", "",
             "Cách dùng: đúng ngày của mẫu, sau giờ lên Page, mở link bài ảnh → Chia sẻ → Chia sẻ lên nhóm → "
             "dán caption. Mỗi ngày chỉ nên chia sẻ vào 2-3 nhóm và đọc kỹ nội quy đăng bán của nhóm.",
             "Mỗi nơi dùng một bản khác nhau (cùng một đoạn chữ đăng vào nhiều nhóm dễ bị Facebook coi là spam): "
             "bản 1 cho nhóm handmade và trang cá nhân, bản 2 cho nhóm mua bán khu vực, bản 3 đăng Marketplace.", ""]
    for e in upcoming:
        name = re.sub(r"\s*\(DONE\)", "", e.get("name", ""))
        label = name if e.get("category") in (None, name) else f"{e['category']} / {name}"
        lines += [f"## {entry_day(e) or today:%d/%m/%Y}: {label}", "",
                  f"- Bài ảnh trên Page{at(e.get('publish_at'))}: https://www.facebook.com/{e['post_id']}"]
        if e.get("reel_id"):
            lines.append(f"- Reels{at(e.get('reel_publish_at'))}: https://www.facebook.com/reel/{e['reel_id']}")
        lines += ["", *kit.kit_markdown(e)]
    GROUP_CAPTION_FILE.write_text("\n".join(lines), encoding="utf-8")


# ---------------------------------------------------------------------------
# Kiểm tra cài đặt (không đăng gì)
# ---------------------------------------------------------------------------

def run_queue_preview(config: dict) -> int:
    """Xem trước lịch đăng: mỗi mẫu chờ đăng 1 ảnh ghép (ảnh nhỏ của mọi ảnh), báo mẫu trùng ảnh nhau."""
    import hashlib
    state = load_state()
    drive = make_drive()
    if pick_next_product(drive, folder_id_from(config["drive_folder"]), state,
                         config.get("skip_folders", [])) is None:
        print("Không có mẫu nào chờ đăng.")
        return 0
    # lấy lại danh sách mẫu (pick_next_product chỉ trả mẫu đầu), theo đúng thứ tự lịch
    pending = {}
    for item in drive.list_children(folder_id_from(config["drive_folder"])):
        if item["mimeType"] == FOLDER_MIME and not is_skipped(item["name"], config.get("skip_folders", [])):
            for product in find_products(drive, item, item["name"], state["posted"]):
                if not product["posted"]:
                    pending[product["folder"]["id"]] = product
    out_dir = OUTPUT_DIR / "preview"
    out_dir.mkdir(parents=True, exist_ok=True)
    seen: dict[str, str] = {}
    lines = ["# Lịch đăng sắp tới", ""]
    vn = timezone(timedelta(hours=7))
    day = datetime.now(vn).date()
    taken = [d for d in (entry_day(e) for e in state["posted"].values()) if d]
    if taken and max(taken) >= day:
        day = max(taken) + timedelta(days=1)
    for n, q in enumerate(state["queue"]):
        product = pending.get(q["id"])
        if not product:
            continue
        thumbs, hashes = [], []
        for f in product["images"]:
            data = drive.download(f)
            hashes.append(hashlib.md5(data).hexdigest())
            try:
                img = ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert("RGB")
                img.thumbnail((360, 360))
                thumbs.append(img)
            except Exception as exc:
                print(f"  Không mở được ảnh {f['name']}: {exc}")
        key = "|".join(sorted(hashes))
        dup = seen.get(key)
        seen.setdefault(key, q["name"])
        cols = min(len(thumbs), 5) or 1
        rows = math.ceil(len(thumbs) / cols) if thumbs else 1
        sheet = Image.new("RGB", (cols * 370 + 10, rows * 370 + 10), "white")
        for i, t in enumerate(thumbs):
            sheet.paste(t, (10 + (i % cols) * 370, 10 + (i // cols) * 370))
        fname = f"lich_{n + 1:02d}.jpg"
        sheet.save(out_dir / fname, quality=80)
        date = (day + timedelta(days=n)).strftime("%d/%m")
        warn = f" — ⚠️ ẢNH GIỐNG HỆT mẫu '{dup}'" if dup else ""
        print(f"{date}: {q['category']} / {q['name']} ({len(product['images'])} ảnh){warn}")
        lines.append(f"- {date}: **{q['category']} / {q['name']}** ({len(product['images'])} ảnh){warn} → `{fname}`")
    (out_dir / "lich_dang.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    return 0


def run_smooth_preview(config: dict, count: int = 6) -> int:
    """Soát trước làm trơn nền: mọi ảnh của các mẫu sắp đăng, trái = ảnh gốc đã chỉnh, phải = đã làm trơn.
    Ảnh bị giữ nền gốc ghi lý do; mọi ảnh gốc lưu ở smooth/NN_k_goc.jpg để xem lại / chỉnh code."""
    from PIL import ImageDraw
    from datetime import date as _date
    state = load_state()
    drive = make_drive()
    out_dir = OUTPUT_DIR / "preview" / "smooth"
    out_dir.mkdir(parents=True, exist_ok=True)
    lines, kept_total, total = [], 0, 0
    # Các mẫu theo lịch (product_plan.json) từ ngày chưa hẹn bài đầu tiên
    start = datetime.now(VN_TZ).date()
    taken = [d for d in (entry_day(e) for e in state["posted"].values()) if d]
    if taken and max(taken) >= start:
        start = max(taken) + timedelta(days=1)
    days = sorted((d for d in load_plan().get("days", []) if _date.fromisoformat(d["date"]) >= start),
                  key=lambda d: d["date"])[:count]
    order = [d["folder"] for d in days]
    for n, (fid, day) in enumerate(zip(order, days)):
        name = re.sub(r"\s*\(DONE\)", "", day.get("name") or fid).strip()
        images = [f for f in drive.list_children(fid) if f["mimeType"].startswith(IMAGE_MIME_PREFIX)]
        lines.append(f"{n + 1:02d} {day['date']} {name} ({fid})")
        pairs = []
        for k, f in enumerate(images[:MAX_CANDIDATE_IMAGES]):
            img = ImageOps.exif_transpose(Image.open(io.BytesIO(drive.download(f)))).convert("RGB")
            img.thumbnail((FB_IMAGE_MAX_SIDE, FB_IMAGE_MAX_SIDE), Image.LANCZOS)
            img = enhance.enhance(img)
            info: dict = {}
            try:
                done = smooth.smooth_background(img, info=info)
            except Exception as exc:  # noqa: BLE001
                done, info["skip"] = img, f"lỗi {exc}"
            total += 1
            note = f"giữ nền gốc: {info['skip']}" if info.get("skip") else "đã làm trơn"
            kept_total += 1 if info.get("skip") else 0
            keep = img.copy()  # ảnh gốc đã chỉnh, để soát / chỉnh code tách nền
            keep.thumbnail((1600, 1600), Image.LANCZOS)
            keep.save(out_dir / f"{n + 1:02d}_{k}_goc.jpg", quality=90)
            lines.append(f"  {k}: {f['name']} — {note}")
            pair = Image.new("RGB", (660, 400), "white")
            for x, im in ((0, img), (330, done)):
                t = im.copy()
                t.thumbnail((320, 360))
                pair.paste(t, (x + (320 - t.width) // 2, 0))
            ImageDraw.Draw(pair).text((8, 368), f"{k}: {note}", fill="red" if info.get("skip") else "black",
                                      font_size=20)
            pairs.append(pair)
        if not pairs:
            continue
        sheet = Image.new("RGB", (2 * 670, 410 * ((len(pairs) + 1) // 2)), "white")
        for i, pr in enumerate(pairs):
            sheet.paste(pr, ((i % 2) * 670, (i // 2) * 410))
        sheet.save(out_dir / f"{n + 1:02d}.jpg", quality=80)
        print(f"[OK]  {name}: {len(pairs)} ảnh → smooth/{n + 1:02d}.jpg", flush=True)
    lines.append(f"Tổng: {total} ảnh, giữ nền gốc {kept_total}.")
    (out_dir / "ds.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines))
    return 0


def run_checks(config: dict) -> int:
    failures = 0

    def report(ok: bool, message: str) -> None:
        nonlocal failures
        failures += 0 if ok else 1
        print(f"{'[OK]  ' if ok else '[LỖI]'} {message}")

    # Google Drive
    try:
        pick_next_product(make_drive(), folder_id_from(config.get("drive_folder", "")), load_state())
        report(True, "Đọc được thư mục Drive")
    except Exception as exc:
        report(False, f"Drive: {exc}")

    # Đánh dấu (DONE) trên Drive
    if os.environ.get("DRIVE_RENAME_URL") and os.environ.get("DRIVE_RENAME_TOKEN"):
        try:
            data = requests.post(os.environ["DRIVE_RENAME_URL"],
                                 json={"token": os.environ["DRIVE_RENAME_TOKEN"], "ping": True}, timeout=90).json()
            report(bool(data.get("ok")), "Apps Script đánh dấu (DONE)" + ("" if data.get("ok") else f": {data.get('error')}"))
            if data.get("ok") and "story_trigger" in data:
                report(bool(data["story_trigger"]), "Apps Script gọi đăng Tin đúng giờ" + ("" if data["story_trigger"]
                       else ": chưa cài (làm bước 5–7 trong DanhDauDone.gs)"))
            if data.get("ok"):
                tok_ok, tok_msg = github_token_status(data)
                if tok_msg:
                    report(tok_ok, tok_msg)
                if (data.get("version") or 1) < 4:
                    print("[--]  Apps Script dưới bản 4: dán DanhDauDone.gs mới và triển khai phiên bản mới để có lượt "
                          "làm bài dự phòng 06:30 / 22:00 và báo hạn token GitHub")
                for key, label in (("last_story_call", "gọi đăng Tin"), ("last_daily_call", "gọi lượt làm bài dự phòng")):
                    if data.get(key):
                        print(f"       Lần {label} gần nhất: {data[key]} (204 là gọi được)")
            if data.get("ok") and "video_folder" not in data:
                print("[--]  Apps Script là bản cũ: dán code DanhDauDone.gs mới và triển khai phiên bản mới "
                      "để lưu video vào thư mục 'Video'")
            elif data.get("ok"):
                if (data.get("version") or 1) < 2:
                    print("[--]  Apps Script bản 1: dán DanhDauDone.gs mới (bản 2) để chia thư mục Video theo ngày")
                report(bool(data["video_folder"]), "Thư mục Drive 'Video' lưu video TikTok"
                       + ("" if data["video_folder"] else ": không tìm thấy"))
        except (requests.RequestException, ValueError) as exc:
            report(False, f"Apps Script đánh dấu (DONE): {exc}")
    else:
        print('[--]  Chưa cài Apps Script đánh dấu (DONE) (không bắt buộc, xem apps_script/DanhDauDone.gs)')

    # AI viết caption
    if os.environ.get("ANTHROPIC_API_KEY"):
        try:
            anthropic.Anthropic().models.retrieve(CLAUDE_MODEL)
            report(True, f"Khoá Claude hợp lệ (viết caption bằng {CLAUDE_MODEL}, Gemini dự phòng)")
        except Exception as exc:
            report(False, f"Khoá Claude: {exc}")
    elif os.environ.get("GEMINI_API_KEY"):
        resp = requests.get(
            "https://generativelanguage.googleapis.com/v1beta/models",
            headers={"x-goog-api-key": os.environ["GEMINI_API_KEY"]},
            timeout=60,
        )
        if resp.status_code == 200:
            names = [m.get("name", "").removeprefix("models/") for m in resp.json().get("models", [])]
            flash = [n for n in names if "flash" in n]
            report(True, f"Khoá Gemini hợp lệ ({len(names)} model, ví dụ: {', '.join(flash[:3])})")
        else:
            report(False, f"Khoá Gemini: HTTP {resp.status_code} {resp.json().get('error', {}).get('message', '')}")
    else:
        report(False, "Chưa có GEMINI_API_KEY hoặc ANTHROPIC_API_KEY")

    # Facebook
    raw = clean_fb_token()
    token = os.environ.get("FB_PAGE_ACCESS_TOKEN", "")
    page_id = os.environ.get("FB_PAGE_ID", "")
    if not token:
        report(False, "Chưa có secret FB_PAGE_ACCESS_TOKEN")
        return 1
    me = requests.get(graph_url("me"), params={"fields": "id,name", "access_token": token}, timeout=60).json()
    if "error" in me:
        report(False, f"Token Facebook không dùng được: {me['error'].get('message')} "
                      f"(token đã dán: {describe_token(raw)})")
        return 1
    same_page = me.get("id") == page_id
    report(same_page,
           f"Token thuộc '{me.get('name')}' (ID {me.get('id')})"
           + ("" if same_page else f" - không khớp fb_page_id {page_id} trong config.json. Nếu đây là Page của bạn, "
              f"đổi fb_page_id thành {me.get('id')}; nếu là tên tài khoản cá nhân, hãy lấy token của Page"))

    debug = requests.get(graph_url("debug_token"),
                         params={"input_token": token, "access_token": token}, timeout=60).json().get("data", {})
    if debug:
        expires = debug.get("expires_at", 0)
        when = "không hết hạn" if not expires else datetime.fromtimestamp(expires, timezone.utc).strftime("%d/%m/%Y %H:%M UTC")
        scopes = debug.get("scopes", [])
        print(f"       Loại token: {debug.get('type')}, hết hạn: {when}")
        report("pages_manage_posts" in scopes, f"Quyền: {', '.join(scopes) or 'không rõ'}"
               + ("" if "pages_manage_posts" in scopes else " - thiếu pages_manage_posts nên không đăng bài được"))
        if expires:
            print("       Token có hạn dùng: hãy gia hạn (Extend Access Token) để tool không ngừng đăng sau khi token hết hạn.")
    return 1 if failures else 0


# ---------------------------------------------------------------------------
# Demo: chạy với 1 thư mục ảnh trên máy, không cần Drive, không đăng gì
# ---------------------------------------------------------------------------

def write_caption_md(path: Path, content: dict, header: str = "") -> None:
    path.write_text(
        header + "# Caption bài đăng ảnh\n\n" + content["post_caption"]
        + "\n\n# Caption Reels\n\n" + content["reel_caption"]
        + f"\n\n# Chữ trên video\n\n- Trên: {content['video_headline']}\n- Dưới: {content['video_cta']}\n"
        + "\n# Caption chia sẻ vào nhóm\n\n" + content["group_caption"] + "\n"
        + ("\n# Câu bịa đã chặn (đã sửa/xoá)\n\n" + "\n".join(f"- {i['field']}: \"{i['phrase']}\" ({i['label']})"
                                                         for i in content["fact_guard"]) + "\n"
           if content.get("fact_guard") else ""),
        encoding="utf-8",
    )


def run_demo(config: dict, demo_dir: Path) -> int:
    if not (os.environ.get("GEMINI_API_KEY") or os.environ.get("ANTHROPIC_API_KEY")):
        raise SystemExit("Thiếu GEMINI_API_KEY hoặc ANTHROPIC_API_KEY.")
    files = sorted(p for p in demo_dir.iterdir() if p.is_file())
    retouch = config.get("retouch_photos", True)
    images = [to_postable(p.name, p.read_bytes(), mimetypes.guess_type(p.name)[0], retouch)[1] for p in files
              if (mimetypes.guess_type(p.name)[0] or "").startswith(IMAGE_MIME_PREFIX)][:MAX_CANDIDATE_IMAGES]
    if not images:
        raise SystemExit(f"Không có ảnh trong {demo_dir}.")
    notes = "\n".join(p.read_text(encoding="utf-8").strip() for p in files if p.suffix == ".txt"
                      and p.name != "CREDITS.txt").strip()
    label = f"{demo_dir.parent.name} / {demo_dir.name}"
    print(f"Demo mẫu: {label} ({len(images)} ảnh)")

    content = write_content(label, images, notes, config.get("shop_info", "").strip(),
                            config.get("custom_order", "").strip())
    print(f"AI chọn ảnh: {', '.join(str(i + 1) for i in content['selected'])}")
    reel_imgs = reel_images([(str(i), d, "") for i, d in enumerate(images)], content["selected"])
    images = [images[i] for i in content["selected"]]
    out_dir = OUTPUT_DIR / "demo"
    out_dir.mkdir(parents=True, exist_ok=True)
    write_caption_md(out_dir / "caption.md", content)
    style = choose_reel_style(config, {"posted": {}})
    make_reel(None, None, [d for _, d, _ in reel_imgs], content, label, style, config, out_dir / f"reel_{style}.mp4")
    print((out_dir / "caption.md").read_text(encoding="utf-8"))
    print(f"Đã lưu kết quả demo vào {out_dir}")
    return 0


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def clean_fb_token() -> str:
    """Bỏ khoảng trắng, xuống dòng, dấu nháy lỡ dán kèm token (vd copy cả "access_token": "EAA...")."""
    raw = os.environ.get("FB_PAGE_ACCESS_TOKEN", "")
    found = re.search(r"EAA[A-Za-z0-9]+", raw)
    token = found.group(0) if found else raw.strip().strip('"\'').strip()
    if token:
        os.environ["FB_PAGE_ACCESS_TOKEN"] = token
    return raw


def describe_token(raw: str) -> str:
    """Mô tả hình dạng token (không lộ nội dung) để biết dán sai chỗ nào."""
    notes = [f"dài {len(raw)} ký tự"]
    if not raw.strip().startswith("EAA"):
        notes.append(f"không bắt đầu bằng EAA (bắt đầu bằng {raw.strip()[:3]!r})" if raw.strip() else "rỗng")
    if any(c in raw for c in " \n\r\t"):
        notes.append("có khoảng trắng/xuống dòng")
    if any(c in raw for c in "\"'{}:,"):
        notes.append("có dấu nháy hoặc ký tự JSON (có thể đã copy cả dòng \"access_token\": ...)")
    if raw.count("EAA") > 1:
        notes.append("có hơn 1 token dán liền nhau")
    return ", ".join(notes)


def main() -> int:
    parser = argparse.ArgumentParser(description="Tự động đăng 1 mẫu lên Facebook Page.")
    parser.add_argument("--dry-run", action="store_true",
                        help="Chỉ viết caption và tạo video, không đăng lên Facebook, không lưu trạng thái.")
    parser.add_argument("--queue-preview", action="store_true",
                        help="Xem trước lịch đăng (ảnh ghép từng mẫu), không đăng gì.")
    parser.add_argument("--schedule-test", action="store_true",
                        help="Thử hẹn giờ 1 bài ảnh + 1 Reels rồi xoá ngay.")
    parser.add_argument("--content-preview", action="store_true",
                        help="Dựng trước ảnh các bài nội dung 7 ngày tới (không đăng), lưu vào output/preview.")
    parser.add_argument("--repost-today", action="store_true",
                        help="Đăng lại bài ảnh mẫu hôm nay bằng ảnh mới (khi ảnh bị xám), xoá bài hỏng.")
    parser.add_argument("--refresh-content", action="store_true",
                        help="Xoá bài nội dung đang hẹn giờ xa và hẹn lại (chỉ hẹn trước 2 ngày).")
    parser.add_argument("--publish-overdue", action="store_true",
                        help="Cho lên ngay các bài đã quá giờ hẹn 30 phút mà Facebook chưa đăng.")
    parser.add_argument("--fill-backgrounds", action="store_true",
                        help="Vẽ thêm nền cất vào kho nền (kho_nen/) và lưu ảnh tổng hợp để duyệt.")
    parser.add_argument("--fix-reels", action="store_true",
                        help="Dựng lại Reels còn đang hẹn giờ với chữ mới theo reel_fixes.json.")
    parser.add_argument("--fix-photo-posts", action="store_true",
                        help="Làm lại bài ảnh còn đang hẹn giờ theo photo_fixes.json (bỏ ảnh lỗi, sửa caption).")
    parser.add_argument("--ai-test", action="store_true",
                        help="Thử viết caption bằng các model dự phòng miễn phí (Gemma, Cloudflare), không đăng gì.")
    parser.add_argument("--clip-test", action="store_true",
                        help="Dựng thử Reels từ video quay cho mẫu tiếp theo trong lịch, không đăng")
    parser.add_argument("--shift-reposts", action="store_true",
                        help="Dời Reels đăng lại trùng ngày trong lịch mẫu ra sau ngày cuối của lịch")
    parser.add_argument("--week-check", action="store_true",
                        help="In chỉ tiêu tuần của Facebook (bài viết, Tin) đã lên/đã hẹn/sắp làm. Không đăng gì.")
    parser.add_argument("--tiktok", action="store_true",
                        help="Bản TikTok (video nhịp nhanh + ảnh lướt) cho mẫu trong tiktok_plan.json / Reels sắp lên")
    parser.add_argument("--catalog", action="store_true",
                        help="Bảng mẫu gửi khách: trang ảnh mọi mẫu đang bán kèm giá, lưu Drive")
    parser.add_argument("--engage", action="store_true",
                        help="Bình luận khách chưa trả lời: soạn câu trả lời (tự gửi nếu bật engage.auto_reply)")
    parser.add_argument("--fb-access", action="store_true",
                        help="Kiểm tra quyền token Facebook và việc tương tác làm được (chỉ đọc)")
    parser.add_argument("--check-schedule", action="store_true",
                        help="Đối chiếu lịch đăng 7 ngày tới với trạng thái thật trên Facebook (chỉ đọc).")
    parser.add_argument("--stats", action="store_true",
                        help="Cập nhật số liệu hiệu quả và bao_cao.md ngay.")
    parser.add_argument("--fix-reposts", action="store_true",
                        help="Dựng lại Reels đăng lại đang hẹn giờ theo repost_fixes.json.")
    parser.add_argument("--resave-tiktok", action="store_true",
                        help="Lưu lại video TikTok trên Drive từ Reels trên Facebook (RESAVE_FOLDERS).")
    parser.add_argument("--smooth-preview", action="store_true",
                        help="Soát làm trơn nền cho ảnh của các mẫu sắp đăng (không đăng, không tốn lượt AI).")
    parser.add_argument("--scene-set", action="store_true",
                        help="Việc riêng: bộ ảnh ghép nền Noel/Tết/thường ngày cho mọi mẫu (scene_set.json).")
    parser.add_argument("--set-covers", action="store_true",
                        help="Đặt ảnh bìa (khung có câu mở đầu) cho Reels đang hẹn giờ (COVER_FOLDERS).")
    parser.add_argument("--tidy-videos", action="store_true",
                        help="Sắp xếp thư mục Video trên Drive theo ngày đăng TikTok.")
    parser.add_argument("--save-videos", action="store_true",
                        help="Lưu bù video Reels đã đăng vào thư mục 'Video' trên Drive.")
    parser.add_argument("--schedule-all", action="store_true",
                        help="Làm và hẹn giờ trước tất cả mẫu đang chờ trên Drive (mỗi ngày 1 mẫu).")
    parser.add_argument("--update-captions", action="store_true",
                        help="Sửa caption các bài đã hẹn/đã đăng theo caption_updates.json.")
    parser.add_argument("--scene-test", action="store_true",
                        help="Tạo ảnh ghép túi vào nền AI cho các mẫu đã có, lưu vào Drive để duyệt.")
    parser.add_argument("--studio-test", action="store_true",
                        help="Tạo ảnh nền trơn (rembg) cho các mẫu đã có, lưu vào Drive để xem.")
    parser.add_argument("--remake-reels", action="store_true",
                        help="Dựng lại Reels các mẫu đã có bằng mẫu story (reel_scripts.json) và hẹn giờ.")
    parser.add_argument("--content-schedule", action="store_true",
                        help="Hẹn giờ các bài không bán hàng trong content_plan.json (2 ngày tới).")
    parser.add_argument("--remotion-test", action="store_true",
                        help="Dựng thử Reels kiểu Remotion cho mẫu gần nhất, lưu vào thư mục Video trên Drive.")
    parser.add_argument("--check", action="store_true",
                        help="Chỉ kiểm tra Drive, khoá AI và token Facebook, không đăng gì.")
    parser.add_argument("--demo", type=Path, metavar="THU_MUC",
                        help="Chạy thử với ảnh trong 1 thư mục trên máy (không cần Drive, không đăng gì).")
    args = parser.parse_args()
    clean_fb_token()

    config = load_config()
    scene.HAT_VIEW = config.get("hat_view", "flat")
    smooth.ENABLED = bool(config.get("smooth_background", True))
    if os.environ.get("FB_PAGE_ACCESS_TOKEN") and (warn := token_warning()):
        print(warn, flush=True)  # cảnh báo sớm trong mọi lượt chạy, kể cả lượt tự động
    if args.check:
        return run_checks(config)
    if args.queue_preview:
        return run_queue_preview(config)
    if args.schedule_test:
        return run_schedule_test()
    if args.save_videos:
        return run_save_videos()
    if args.tidy_videos:
        return run_tidy_videos()
    if args.resave_tiktok:
        return run_resave_tiktok()
    if args.set_covers:
        return run_set_covers()
    if args.scene_set:
        return run_scene_set(load_config())
    if args.smooth_preview:
        return run_smooth_preview(load_config())
    if args.update_captions:
        return run_update_captions()
    if args.remotion_test:
        return run_remotion_test(config)
    if args.studio_test:
        return run_studio_test(config)
    if args.scene_test:
        return run_scene_test(config)
    if args.content_preview:
        return run_content_preview(config, int(os.environ.get("CONTENT_PREVIEW_DAYS", "10")))
    if args.fill_backgrounds:
        return run_fill_backgrounds(config)
    if args.fix_reels:
        return run_fix_reels(config)
    if args.fix_reposts:
        return run_fix_reposts(config)
    if args.fix_photo_posts:
        return run_fix_photo_posts(config)
    if args.ai_test:
        return run_ai_test(config)
    if args.clip_test:
        return run_clip_test(config)
    if args.shift_reposts:
        return run_shift_reposts(config)
    if args.repost_today:
        return run_repost_today(config)
    if args.refresh_content:
        return run_refresh_content(config)
    if args.publish_overdue:
        return run_publish_overdue(config)
    if args.tiktok:
        import tiktok
        return tiktok.run_tool(load_config())
    if args.catalog:
        return run_catalog(load_config())
    if args.engage:
        return engage.run_engage(load_config(), load_state())
    if args.fb_access:
        # Reels nhiều lượt xem nhất: in kèm dữ liệu gốc đường giữ chân người xem để đối chiếu cách đọc
        reels = [(((e.get("stats") or {}).get("reel") or {}).get("plays") or 0, e.get("reel_id"))
                 for e in load_state()["posted"].values() if e.get("reel_id")]
        if reels and not os.environ.get("RETENTION_SAMPLE"):
            os.environ["RETENTION_SAMPLE"] = str(max(reels)[1])
        return engage.run_fb_access()
    if args.check_schedule:
        return run_check_schedule()
    if args.week_check:
        return run_week_check(load_config())
    if args.stats:
        state = load_state()
        refresh_stats(state)
        save_state(state)
        for e in state["posted"].values():
            if e.get("stats"):
                print(e.get("name"), json.dumps(e["stats"], ensure_ascii=False))
        return 0
    if args.demo:
        return run_demo(config, args.demo)
    check_setup(config, args.dry_run)
    if args.content_schedule:
        return run_content_schedule(config)
    if args.remake_reels:
        return run_remake_reels(config)
    if args.schedule_all:
        return run_schedule_all(config)
    code = post_next(config, args.dry_run)
    if not args.dry_run and not config.get("paused") and os.environ.get("SCHEDULED_RUN") == "1":
        try:  # mỗi lượt chạy tự động: làm lại bài nội dung còn bản hẹn giờ cũ, hẹn thêm bài lọt vào khung 2 ngày
            refresh_flagged_content(load_state())
            run_content_schedule(config)
        except Exception as exc:
            print(f"Lịch nội dung lỗi (bỏ qua): {exc}")
        try:  # chỉ tiêu tuần của Facebook: thiếu bài thì thêm Reels đăng lại mẫu cũ (weekly_goals.auto_repost)
            run_week_fill(config)
        except Exception as exc:
            print(f"Chỉ tiêu tuần lỗi (bỏ qua): {exc}")
        try:  # bảng mẫu gửi khách: làm lại mỗi tuần (lượt chạy đầu tiên từ Chủ nhật)
            last = load_state().get("catalog_updated")
            if not last or (datetime.now(VN_TZ).date() - date.fromisoformat(last)).days >= 7:
                run_catalog(config)
        except Exception as exc:
            print(f"Bảng mẫu lỗi (bỏ qua): {exc}")
        try:  # bình luận khách chưa trả lời: tự trả lời nếu bật engage.auto_reply, không thì chỉ soạn nháp
            engage.run_engage(config, load_state())
        except Exception as exc:
            print(f"Trả lời bình luận lỗi (bỏ qua): {exc}")
    if not args.dry_run:
        try:  # video + caption TikTok mỗi ngày 1 thư mục, ngày đã qua vào "Đã qua"
            run_tidy_videos(quiet=True)
        except Exception as exc:
            print(f"Sắp xếp thư mục Video lỗi (bỏ qua): {exc}")
    if not args.dry_run and config.get("background_library", True) and scene.cloudflare_ready():
        try:  # sau khi đăng: vẽ thêm vài nền cất vào kho cho các mẫu sắp tới
            kho_nen.fill(kho_nen.wanted(load_plan().get("days", []), datetime.now(VN_TZ).date()))
        except Exception as exc:
            print(f"Kho nền lỗi (bỏ qua): {exc}")
    return code


# ---------------------------------------------------------------------------
# Lịch bài không bán hàng (content_plan.json): mẹo phối đồ, giữ túi bền, hậu trường, bình chọn...
# ---------------------------------------------------------------------------

CONTENT_PLAN_FILE = Path(__file__).parent / "content_plan.json"
CONTENT_HORIZON = timedelta(days=2)  # ảnh đính kèm bài hẹn giờ bị Facebook xoá sau ~5 ngày (bài 14/12 lên toàn ảnh xám)


def first_image(files: list[dict]) -> str:
    """Tên ảnh gốc đầu tiên (theo tên file) trong thư mục mẫu, bỏ qua ảnh công cụ tự làm (nen-tron_, ghep-nen_)."""
    names = sorted(f["name"] for f in files if f["mimeType"].startswith(IMAGE_MIME_PREFIX)
                   and not f["name"].startswith(("nen-tron_", "ghep-nen_")))
    if not names:
        raise RuntimeError("thư mục mẫu không có ảnh")
    return names[0]


def content_refs(item: dict) -> list[dict]:
    """Các ảnh mẫu (folder, image, label) của bài bộ sưu tập: collage, lookbook hoặc Reels."""
    spec = item.get("collage") or item.get("lookbook") or item.get("reel") or {}
    return spec.get("items", [])


def drop_sold(item: dict, sold: set) -> dict:
    """Bản sao bài bộ sưu tập đã bỏ các mẫu đã bán (config "sold") khỏi lookbook / Reels / collage."""
    if not sold:
        return item
    item = json.loads(json.dumps(item))
    for key in ("collage", "lookbook", "reel"):
        if item.get(key):
            item[key]["items"] = [r for r in item[key].get("items", []) if r.get("folder") not in sold]
    return item


def spotlight_refs(item: dict, files: list[dict], state: dict) -> list[dict]:
    """Ảnh cho bài giới thiệu lại 1 mẫu cũ (mục "spotlight"): ảnh đầu = "lead" (mặc định ảnh đầu của bài cũ),
    sau đó là các ảnh gốc CHƯA đăng ở bài cũ (theo tên file), đủ "count" ảnh; thiếu thì lấy lại ảnh đã đăng."""
    spec = item["spotlight"]
    posted = (state.get("posted") or {}).get(spec["folder"], {})
    used = [re.sub(r"^(ghep-nen|nen-tron)_", "", Path(n).stem).lower() for n in posted.get("images") or []]
    names = sorted(Path(f["name"]).stem for f in files if f["mimeType"].startswith(IMAGE_MIME_PREFIX)
                   and not f["name"].startswith(("nen-tron_", "ghep-nen_")))
    lead = spec.get("lead") or (used[0] if used else (names[0] if names else None))
    order = [lead] + [n for n in names if n.lower() not in used and n.lower() != str(lead).lower()] \
        + [n for n in names if n.lower() in used and n.lower() != str(lead).lower()]
    return [{"folder": spec["folder"], "image": n} for n in order[:int(spec.get("count", 4))] if n]


def content_images(item: dict, photo, brand: str) -> list[tuple[str, bytes, str]]:
    """Ảnh của 1 bài nội dung: ảnh thẻ (card), ảnh bộ sưu tập 2x2 (collage) hoặc trang lookbook tới 9 mẫu
    (lookbook) đứng đầu, rồi các ảnh thật."""
    images = []
    OUTPUT_DIR.mkdir(exist_ok=True)
    if book := item.get("lookbook"):
        cells = book["items"][:9]
        out = remotion_reel.render_lookbook(
            [photo(c)[1] for c in cells], [c["label"] for c in cells], [c.get("price") for c in cells],
            book.get("kicker", "Bộ sưu tập"), book["title"], book.get("subtitle", ""), book.get("footer", ""), brand,
            OUTPUT_DIR / f"lookbook_{item['id']}.jpg",
            style=book.get("style", date.fromisoformat(item["date"]).toordinal() if item.get("date") else 0))
        images.append((out.name, out.read_bytes(), "image/jpeg"))
    elif card := item.get("card"):
        bg = photo(item["bg"])[1]
        out = remotion_reel.render_card(bg, card["tag"], card["title"], card.get("lines", []),
                                        card.get("accent", "#c0622a"), brand, OUTPUT_DIR / f"card_{item['id']}.jpg")
        images.append((out.name, out.read_bytes(), "image/jpeg"))
    elif collage := item.get("collage"):
        cells = collage["items"][:4]
        out = remotion_reel.render_collection(
            [photo(c)[1] for c in cells], [c["label"] for c in cells], [c.get("swatch", "#c0622a") for c in cells],
            collage["tag"], collage["title"], collage.get("footer", ""), collage.get("accent", "#c0622a"), brand,
            OUTPUT_DIR / f"collage_{item['id']}.jpg")
        images.append((out.name, out.read_bytes(), "image/jpeg"))
    return images + [photo(ref) for ref in item.get("photos", []) + item.get("_spotlight_refs", [])]


def content_reel(item: dict, photo, config: dict, out_path: Path) -> Path:
    """Video Reels bộ sưu tập của 1 bài nội dung (mục "reel" trong content_plan.json), kiểu sang mịn 15-20 giây.
    Nhạc: thư viện Mixkit kiểu luxe; kiểu dựng xoay vòng theo ngày đăng như Reels mẫu mới."""
    spec = item["reel"]
    random.seed(item["id"])  # bản xem trước và bản đăng cùng nhạc
    music, start = None, 0.0
    library = LibraryAudio(None, None)
    for sound_id in fresh_music_order(stylelab.STYLES["luxe"]["music"]):
        if got := library.get(sound_id, "music"):
            music, start = got
            item["_music"] = sound_id
            print(f"Nhạc nền thư viện: {sound_id}", flush=True)
            break
    cells = spec["items"]
    day = date.fromisoformat(item["date"])
    return remotion_reel.render_collection_reel(
        photo(spec.get("hero") or cells[0])[1], [photo(c)[1] for c in cells], [c["label"] for c in cells],
        spec["hook"], spec.get("cta", "Nhắn shop chọn mẫu bạn thích"),
        spec.get("contact", config.get("reel_contact", "Inbox Page · Zalo 0393682903")),
        config.get("reel_brand", "Phụ kiện len · Handmade"), out_path,
        end_photo=photo(spec["end"])[1] if spec.get("end") else None, price=spec.get("price"),
        note=spec.get("note", "Hàng có sẵn\nGiao trong ngày TP.HCM"), music=music, music_start=start,
        variant=spec.get("variant", day.toordinal() % REEL_VARIANTS))


# ---------------------------------------------------------------------------
# Chọn ảnh đẹp tự động, bảng mẫu gửi khách
# ---------------------------------------------------------------------------

BEST_IMAGE_TRIES = 6  # thử tách nền tối đa 6 ảnh gốc đầu tiên của thư mục


def best_image(files: list[dict], fetch, tries: int = BEST_IMAGE_TRIES) -> str:
    """Tên ảnh gốc chụp trọn sản phẩm đẹp nhất trong thư mục mẫu (dùng khi bài không ghi `image`): tách nền
    (rembg) từng ảnh, bỏ ảnh sản phẩm dính mép khung, chấm điểm theo phần sản phẩm chiếm ảnh (gần 42% là vừa
    đẹp: không quá xa, không cận chi tiết). Không ảnh nào đạt thì lấy ảnh đầu tiên như cũ."""
    names = sorted((f for f in files if f["mimeType"].startswith(IMAGE_MIME_PREFIX)
                    and not f["name"].startswith(("nen-tron_", "ghep-nen_"))), key=lambda f: f["name"])
    if not names:
        raise RuntimeError("thư mục mẫu không có ảnh")
    best, score = names[0]["name"], -1.0
    try:
        import studio
        for f in names[:tries]:
            data = fetch(f)
            src = ImageOps.exif_transpose(Image.open(io.BytesIO(data)))
            cut = studio.cutout(data)
            if cut.info.get("touches"):
                continue
            k = min(1600 / max(src.size), 1)
            area = cut.width * cut.height / (src.width * k * src.height * k)
            s = 1 - abs(area - 0.42)
            if 0.15 <= area <= 0.85 and s > score:
                best, score = f["name"], s
    except Exception as exc:  # thiếu rembg / lỗi: giữ ảnh đầu như cũ
        print(f"Không chọn được ảnh đẹp tự động ({exc}), dùng ảnh đầu thư mục.")
    print(f"Ảnh tự chọn: {best}" + (f" (điểm {score:.2f})" if score >= 0 else ""), flush=True)
    return best


def catalog_items(state: dict, sold: set, today) -> list[dict]:
    """Mẫu đang bán (đã lên Page, chưa báo bán) cho bảng mẫu: túi trước, nón sau, cũ trước mới sau."""
    out = []
    for folder, e in (state.get("posted") or {}).items():
        day = entry_day(e)
        if folder in sold or not e.get("post_id") or not day or day > today:
            continue
        price = PRICE_RE.search(e.get("name", "").split(" - ")[-1])
        if not price:
            continue
        lead = re.sub(r"^(ghep-nen|nen-tron)_", "", Path((e.get("images") or [""])[0]).stem) or None
        hat = bool(re.search(r"nón|mũ", f"{e.get('category', '')} {e.get('name', '')}", re.I))
        out.append({"folder": folder, "image": lead, "label": remotion_reel.short_label(e["name"]),
                    "price": re.sub(r"\s+", "", price.group(0)).upper(), "hat": hat, "day": day})
    return sorted(out, key=lambda r: (r["hat"], r["day"]))


CATALOG_FOLDER = "Bảng mẫu gửi khách"
CATALOG_PER_PAGE = 6  # 3x2 ô cao, ảnh rõ (9 mẫu/trang làm ô dẹt, cắt mất sản phẩm)


def split_pages(items: list, per_page: int) -> list[list]:
    """Chia đều: 11 mẫu, tối đa 6/trang → 6 + 5 (không để trang cuối chỉ có 1-2 mẫu)."""
    if not items:
        return []
    n = -(-len(items) // per_page)
    size = -(-len(items) // n)
    return [items[i:i + size] for i in range(0, len(items), size)]


def run_catalog(config: dict) -> int:
    """Bảng mẫu gửi khách: các trang ảnh kiểu lookbook (tối đa 6 mẫu/trang) mọi mẫu đang bán kèm giá, lưu vào Drive
    (thư mục Video/Bảng mẫu gửi khách) và preview-output. Khách hỏi "shop có mẫu nào" thì gửi các ảnh này."""
    state = load_state()
    today = datetime.now(VN_TZ).date()
    items = catalog_items(state, set(config.get("sold") or []), today)
    if not items:
        print("Bảng mẫu: chưa có mẫu nào.")
        return 0
    drive, folders = make_drive(), {}
    retouch = bool(config.get("retouch_photos"))
    preview = OUTPUT_DIR / "preview"
    preview.mkdir(parents=True, exist_ok=True)
    leads = config.get("lead_images") or {}  # ảnh đại diện chọn tay cho mẫu (đẹp hơn ảnh đầu bài cũ)
    for it in items:
        it["image"] = leads.get(it["folder"], it["image"])
    groups = [[it for it in items if not it["hat"]], [it for it in items if it["hat"]]]  # túi riêng, nón riêng
    pages = [p for g in groups for p in split_pages(g, CATALOG_PER_PAGE)]
    failed = 0
    for n, page in enumerate(pages, 1):
        try:
            imgs = []
            for it in page:
                folders.setdefault(it["folder"], drive.list_children(it["folder"]))
                want = (it["image"] or Path(first_image(folders[it["folder"]])).stem).lower()
                f = next(f for f in folders[it["folder"]] if Path(f["name"]).stem.lower() == want
                         and f["mimeType"].startswith(IMAGE_MIME_PREFIX))
                imgs.append(to_postable(f["name"], drive.download(f), f["mimeType"], retouch)[1])
            hats = [it["hat"] for it in page]
            kind = "Nón len" if all(hats) else "Túi len" if not any(hats) else "Túi và nón len"
            out = remotion_reel.render_lookbook(
                imgs, [it["label"] for it in page], [it["price"] for it in page], "Bảng mẫu", f"{kind} đang có",
                f"Cập nhật {today:%d/%m/%Y}" + (f" · trang {n}/{len(pages)}" if len(pages) > 1 else ""),
                "Hàng có sẵn · Giao trong ngày TP.HCM · Zalo 0393682903",
                config.get("reel_brand", "Phụ kiện len · Handmade"), preview / f"bang_mau_{n}.jpg", style=n)
            link = save_to_video_folder(f"Bảng mẫu trang {n}.jpg", out.read_bytes(), "image/jpeg",
                                        folder=CATALOG_FOLDER, replace=True)
            print(f"Bảng mẫu trang {n}/{len(pages)}: {len(page)} mẫu" + (f", Drive: {link}" if link else ""),
                  flush=True)
        except Exception as exc:
            failed += 1
            print(f"Lỗi bảng mẫu trang {n}: {exc}", flush=True)
    state = load_state()
    state["catalog_updated"] = today.isoformat()
    save_state(state)
    return 1 if failed else 0


def run_content_preview(config: dict, days: int = 7) -> int:
    """Dựng trước ảnh các bài nội dung sắp tới chưa hẹn (không đăng gì), kèm bảng ảnh gốc để chọn ảnh,
    lưu vào output/preview để xem trên nhánh preview-output."""
    plan = json.loads(CONTENT_PLAN_FILE.read_text(encoding="utf-8"))
    state = load_state()
    done = state.get("content_posts", {})
    today = datetime.now(VN_TZ).date()
    brand = config.get("reel_brand", "Phụ kiện len · Handmade")
    retouch = bool(config.get("retouch_photos"))
    drive, folders = make_drive(), {}
    preview = OUTPUT_DIR / "preview"
    preview.mkdir(parents=True, exist_ok=True)

    cache: dict = {}
    picked: dict = {}

    def auto_pick(folder_id: str) -> str:
        """Ảnh đẹp nhất của thư mục mẫu khi bài không ghi tên ảnh (chọn 1 lần mỗi lượt chạy)."""
        if folder_id not in picked:
            picked[folder_id] = best_image(folders[folder_id], drive.download)
        return picked[folder_id]

    def photo(ref: dict) -> tuple[str, bytes, str]:
        # Cùng 1 ảnh dùng nhiều lần (lookbook, ảnh kèm, Reels): tải và làm trơn nền 1 lần
        key = (ref["folder"], Path(ref.get("image") or "").stem.lower())
        if key not in cache:
            cache[key] = _photo(ref)
        return cache[key]

    def _photo(ref: dict) -> tuple[str, bytes, str]:
        if ref["folder"] not in folders:
            folders[ref["folder"]] = drive.list_children(ref["folder"])
        want = Path(ref.get("image") or auto_pick(ref["folder"])).stem.lower()
        for f in folders[ref["folder"]]:
            if Path(f["name"]).stem.lower() == want and f["mimeType"].startswith(IMAGE_MIME_PREFIX):
                return to_postable(f["name"], drive.download(f), f["mimeType"], retouch)
        raise RuntimeError(f"Không thấy ảnh {want} trong thư mục {ref['folder']}")

    def contact_sheet(item: dict) -> None:
        try:
            _contact_sheet(drive, folders, item, preview / f"{item['id']}_anh_goc.jpg")
        except Exception as exc:
            print(f"Không làm được bảng ảnh gốc cho {item['id']}: {exc}")

    for item in plan.get("posts", []):
        day = datetime.strptime(item["date"], "%Y-%m-%d").date()
        if item["id"] in done or not (today <= day <= today + timedelta(days=days)):
            continue
        if item.get("reel"):
            try:
                out = content_reel(item, photo, config, preview / f"{item['id']}.mp4")
                print(f"Đã dựng Reels bộ sưu tập {item['id']} ({day:%d/%m}): {out.name}", flush=True)
            except Exception as exc:
                print(f"Lỗi dựng Reels {item['id']}: {exc}")
            contact_sheet(item)
            continue
        try:
            if item.get("spotlight"):
                fid = item["spotlight"]["folder"]
                folders.setdefault(fid, drive.list_children(fid))
                item["_spotlight_refs"] = spotlight_refs(item, folders[fid], state)
            images = content_images(item, photo, brand)
        except Exception as exc:
            print(f"Lỗi dựng bài {item['id']}: {exc}")
            continue
        for i, (_n, data, _m) in enumerate(images, 1):
            (preview / f"{item['id']}_{i}.jpg").write_bytes(data)
        print(f"Đã dựng {len(images)} ảnh cho bài {item['id']} ({day:%d/%m}).", flush=True)
        contact_sheet(item)
    return 0


def _contact_sheet(drive, folders: dict, item: dict, out: Path) -> None:
    """Bảng toàn bộ ảnh gốc của các mẫu trong bài bộ sưu tập (để chọn ảnh đẹp nhất), mỗi mẫu 1 lần."""
    from PIL import ImageDraw
    refs = list({r["folder"]: r for r in content_refs(item)}.values())
    thumbs = []
    for ref in refs:
        folders.setdefault(ref["folder"], drive.list_children(ref["folder"]))
        for f in folders[ref["folder"]]:
            if f["mimeType"].startswith(IMAGE_MIME_PREFIX):
                img = Image.open(io.BytesIO(to_postable(f["name"], drive.download(f), f["mimeType"])[1]))
                img.thumbnail((300, 300))
                tile = Image.new("RGB", (300, 330), "white")
                tile.paste(img, ((300 - img.width) // 2, (300 - img.height) // 2))
                ImageDraw.Draw(tile).text((8, 308), f"{ref['label']}: {Path(f['name']).stem}", fill="black")
                thumbs.append(tile)
    if not thumbs:
        return
    cols = 5
    sheet = Image.new("RGB", (300 * cols, 330 * ((len(thumbs) + cols - 1) // cols)), "white")
    for i, tile in enumerate(thumbs):
        sheet.paste(tile, ((i % cols) * 300, (i // cols) * 330))
    sheet.save(out, quality=85)


def run_content_schedule(config: dict) -> int:
    """Hẹn giờ trên Facebook các bài trong content_plan.json chưa hẹn (trong 2 ngày tới)."""
    if not CONTENT_PLAN_FILE.exists():
        return 0
    plan = json.loads(CONTENT_PLAN_FILE.read_text(encoding="utf-8"))
    state = load_state()
    done = state.setdefault("content_posts", {})
    now = datetime.now(VN_TZ)
    brand = config.get("reel_brand", "Phụ kiện len · Handmade")
    retouch = bool(config.get("retouch_photos"))
    drive, folders, count, failed = None, {}, 0, 0

    cache: dict = {}
    picked: dict = {}

    def auto_pick(folder_id: str) -> str:
        """Ảnh đẹp nhất của thư mục mẫu khi bài không ghi tên ảnh (chọn 1 lần mỗi lượt chạy)."""
        if folder_id not in picked:
            picked[folder_id] = best_image(folders[folder_id], drive.download)
        return picked[folder_id]

    def photo(ref: dict) -> tuple[str, bytes, str]:
        # Cùng 1 ảnh dùng nhiều lần (lookbook, ảnh kèm, Reels): tải và làm trơn nền 1 lần
        key = (ref["folder"], Path(ref.get("image") or "").stem.lower())
        if key not in cache:
            cache[key] = _photo(ref)
        return cache[key]

    def _photo(ref: dict) -> tuple[str, bytes, str]:
        if ref["folder"] not in folders:
            folders[ref["folder"]] = drive.list_children(ref["folder"])
        # khớp theo tên gốc, bỏ đuôi (.HEIC, .JPG, .jpg...); không ghi tên ảnh thì tự chọn ảnh chụp trọn mẫu đẹp nhất
        want = Path(ref.get("image") or auto_pick(ref["folder"])).stem.lower()
        for f in folders[ref["folder"]]:
            if Path(f["name"]).stem.lower() == want and f["mimeType"].startswith(IMAGE_MIME_PREFIX):
                return to_postable(f["name"], drive.download(f), f["mimeType"], retouch)
        raise RuntimeError(f"Không thấy ảnh {want} trong thư mục {ref['folder']}")

    plan_dates = {d["date"] for d in load_plan().get("days", [])} | \
        {str(entry_day(e)) for e in state.get("posted", {}).values() if entry_day(e)}
    sold = set(config.get("sold") or [])
    for item in plan.get("posts", []):
        if item["id"] in done:
            continue
        if item.get("only_if_free") and item["date"] in plan_dates:
            print(f"Bỏ bài {item['id']}: ngày {item['date']} đã có mẫu mới.")
            done[item["id"]] = {"skipped": "có mẫu mới"}
            save_state(state)
            continue
        if item.get("spotlight") and item["spotlight"]["folder"] in sold:
            print(f"Bỏ bài {item['id']}: mẫu đã bán.")
            done[item["id"]] = {"skipped": "mẫu đã bán"}
            save_state(state)
            continue
        item = drop_sold(item, sold)
        at = datetime.strptime(f"{item['date']} {item.get('time', '17:00')}", "%Y-%m-%d %H:%M").replace(tzinfo=VN_TZ)
        if at < now + MIN_SCHEDULE_LEAD:
            print(f"Bỏ qua bài {item['id']}: đã quá giờ đăng.")
            done[item["id"]] = {"skipped": "quá giờ", "publish_at": at.isoformat()}
            save_state(state)
            continue
        if at > now + CONTENT_HORIZON:
            continue
        try:
            drive = drive or make_drive()
            card = item.get("card") or item.get("collage") or item.get("lookbook")
            if item.get("spotlight"):
                fid = item["spotlight"]["folder"]
                folders.setdefault(fid, drive.list_children(fid))
                item["_spotlight_refs"] = spotlight_refs(item, folders[fid], state)
            if item.get("reel"):  # Reels bộ sưu tập: dựng video, hẹn lên Page, lưu bản TikTok trên Drive
                OUTPUT_DIR.mkdir(exist_ok=True)
                video = content_reel(item, photo, config, OUTPUT_DIR / f"content_{item['id']}.mp4")
                post_id = reel.post_reel(video, item["caption"], graph_url, check_fb, at)
            else:
                images = content_images(item, photo, brand)
                post_id = post_to_facebook(item["caption"], images, at)
        except Exception as exc:  # 1 bài lỗi không chặn các bài khác
            failed += 1
            print(f"Lỗi khi hẹn bài {item['id']}: {exc}")
            continue
        done[item["id"]] = {"post_id": post_id, "publish_at": at.isoformat(), "pillar": item.get("pillar"),
                            **({"name": state["posted"].get(item["spotlight"]["folder"], {}).get("name", "")}
                               if item.get("spotlight") else {}),
                            **({"kind": "reel", "caption": item["caption"], "music": item.get("_music")}
                               if item.get("reel") else {})}
        save_state(state)
        count += 1
        title = card["title"] if card else item.get("reel", {}).get("hook", item["id"]).replace("\n", " ")
        print(f"Đã hẹn bài '{title}' lúc {at:%H:%M %d/%m}: {post_id}")
        if item.get("reel"):
            name = item.get("reel", {}).get("name") or item["id"]
            folder = tiktok_folder(at.date(), name)
            tags = item.get("tiktok_tags", "#tiktok #xuhuong #handmade #tuilen")
            save_to_video_folder(f"{at:%Y-%m-%d} {tiktok_name(name)} - caption.txt",
                                 f"{item['caption'].replace('#reels', '').strip()} {tags}\n".encode("utf-8"),
                                 "text/plain", overwrite=True, folder=folder)
            link = save_to_video_folder(f"{at:%Y-%m-%d} {tiktok_name(name)}.mp4", video.read_bytes(), "video/mp4",
                                        folder=folder)
            if link:
                done[item["id"]]["drive"] = link
                save_state(state)
                print(f"Đã lưu video TikTok trên Drive: {link}")
    print(f"Lịch nội dung: hẹn thêm {count} bài, lỗi {failed}.")
    return 1 if failed else 0


# ---------------------------------------------------------------------------
# Làm lại Reels bằng mẫu "story" (reel_scripts.json)
# ---------------------------------------------------------------------------

REEL_SCRIPTS_FILE = Path(__file__).parent / "reel_scripts.json"
REMAKE_LEAD = timedelta(minutes=40)  # Reels hẹn giờ còn ít hơn 40 phút thì coi như đã lên, không thay


def remake_repost_days(state: dict) -> set:
    return {datetime.fromisoformat(r["publish_at"]).astimezone(VN_TZ).date()
            for r in state.get("reel_remakes", {}).values() if r.get("mode") == "repost" and r.get("publish_at")}


def safe_script(config: dict, entry: dict, script: dict) -> dict:
    """Bản kịch bản Reels đăng lại đã qua fact_guard (dùng cho lượt tự động, không có người duyệt trước):
    câu mở đầu bịa → câu mặc định theo tên mẫu; ý ngắn bịa → bỏ; lời kêu gọi bịa → "Nhắn shop để đặt ngay";
    caption đăng lại thiếu hoặc có câu bịa / xin comment → caption mẫu an toàn (tên, giá, giao hàng, Page/Zalo)."""
    name = re.sub(r"\s*\(DONE\)", "", entry.get("name", ""))
    allowed = "\n".join([config.get("shop_info", ""), config.get("custom_order", ""), name, shop_facts(name)])
    out = dict(script)
    if fact_guard.scan_text(out.get("hook", ""), allowed) or not out.get("hook"):
        out["hook"] = default_headline(name)
    out["beats"] = [b for b in out.get("beats", []) if not fact_guard.scan_text(b, allowed)]
    if out.get("cta") and fact_guard.scan_text(out["cta"], allowed):
        out["cta"] = "Nhắn shop để đặt ngay"
    cap = out.get("repost_caption") or entry.get("reel_caption", "")
    if not cap or fact_guard.scan_text(cap, allowed):
        base, _, tail = name.rpartition(" - ")
        price = PRICE_RE.search(tail) if base else None
        tag = "#nonlen" if re.search(r"nón|mũ", name, re.I) else "#tuilen"
        cap = (f"{base or name} có sẵn{f' {price.group(0).strip()}' if price else ''}, giao trong ngày nội thành "
               f"TP.HCM. Nhắn Page hoặc Zalo 0393682903.\n{tag} #handmade #reels")
        print(f"Caption Reels đăng lại {name}: dùng caption mẫu an toàn (bản trong kịch bản thiếu hoặc có câu chặn).",
              flush=True)
    out["repost_caption"] = cap
    return out


def story_reel_video(drive, root, config: dict, folder_id: str, entry: dict, script: dict, day=None) -> Path:
    """Dựng Reels kiểu story (theo reel_layout trong config) cho 1 mẫu đã đăng, chữ lấy từ reel_scripts.json.
    day: ngày Reels lên Page (chọn kiểu dựng khác Reels mẫu mới cùng ngày)."""
    name = re.sub(r"\s*\(DONE\)", "", entry["name"])
    retouch = config.get("retouch_photos", True)
    files = [f for f in drive.list_children(folder_id) if f["mimeType"].startswith(IMAGE_MIME_PREFIX)]
    files.sort(key=lambda f: f["name"])
    wanted = [Path(n).stem.lower() for n in entry.get("images") or []]
    all_images = [to_postable(f["name"], drive.download(f), f["mimeType"], retouch) for f in files]
    selected = [i for w in wanted for i, f in enumerate(files) if Path(f["name"]).stem.lower() == w]
    imgs = reel_images(all_images, selected or [0])
    content = {"video_headline": script["hook"], "video_hook": script["hook"],
               "video_beats": script.get("beats", []),
               "video_cta": script.get("cta") or entry.get("video_cta") or "Inbox Page để đặt"}
    if day:
        content["_variant"] = (day.toordinal() + 1) % REEL_VARIANTS
    OUTPUT_DIR.mkdir(exist_ok=True)
    path = make_reel(drive, root, [d for _, d, _ in imgs], content, f"{entry.get('category', '')} / {name}",
                     "story", config, OUTPUT_DIR / f"story_{folder_id}.mp4")
    if content.get("_actual_style"):
        raise RuntimeError("Remotion lỗi, không dùng bản dựng kiểu cũ")
    script["_music"] = content.get("_music")  # schedule_repost ghi lại để Reels sau không trùng nhạc
    return path


def schedule_repost(state: dict, config: dict, folder_id: str, entry: dict, script: dict, path: Path, day) -> str:
    """Hẹn video vừa dựng thành 1 Reels đăng lại (mẫu cũ) vào giờ Reels chính của ngày `day`, lưu bản TikTok."""
    times = config.get("publish_times") or {"reel": "20:00"}
    name = re.sub(r"\s*\(DONE\)", "", entry["name"])
    at = slot_time(day, times["reel"])
    caption = script.get("repost_caption") or entry.get("reel_caption", "")
    new_id = reel.post_reel(path, caption, graph_url, check_fb, at)
    remakes = state.setdefault("reel_remakes", {})
    earlier = {"earlier": remakes[folder_id]} if folder_id in remakes else {}  # giữ dấu bản thay Reels cũ
    remakes[folder_id] = {"mode": "repost", "reel_id": new_id, "publish_at": at.isoformat(), "caption": caption,
                          "intro": config.get("reel_intro", "pop"),
                          **({"music": script["_music"]} if script.get("_music") else {}), **earlier}
    print(f"Hẹn Reels đăng lại cho {name} lúc {at:%H:%M %d/%m}: {new_id}", flush=True)
    label = f"{day:%Y-%m-%d} " + tiktok_name(name)
    video_dir = tiktok_folder(day, name, repost=True)
    save_to_video_folder(label + " - bản mới - caption.txt", tiktok_caption_text(entry, caption).encode("utf-8"),
                         "text/plain", overwrite=True, folder=video_dir)
    save_state(state)
    link = save_to_video_folder(label + " - bản mới.mp4", path.read_bytes(), "video/mp4", folder=video_dir)
    if link:
        remakes[folder_id]["drive"] = link
        save_state(state)
    return new_id


# ---------------------------------------------------------------------------
# Chỉ tiêu tuần của Facebook (weekly.py): đếm bài trong tuần, thiếu thì thêm Reels đăng lại mẫu cũ
# ---------------------------------------------------------------------------

REPOST_MIN_AGE = timedelta(days=7)  # mẫu lên Page chưa đủ 7 ngày thì chưa đăng lại


def week_status(config: dict, state: dict | None = None, now: datetime | None = None):
    """(các bài trong tuần, Tin đã đăng, chỉ tiêu) cho tuần hiện tại (Chủ nhật → thứ Bảy, giờ VN)."""
    state = state or load_state()
    now = now or datetime.now(VN_TZ)
    plan_days = load_plan().get("days", [])
    content = json.loads(CONTENT_PLAN_FILE.read_text(encoding="utf-8")).get("posts", []) \
        if CONTENT_PLAN_FILE.exists() else []
    stories_file = Path(__file__).parent / "stories.json"
    stories = json.loads(stories_file.read_text(encoding="utf-8")) if stories_file.exists() else {}
    times = config.get("publish_times") or {}
    return weekly.week_items(state, plan_days, content, now, times), stories, config.get("weekly_goals") or {}


def run_week_check(config: dict) -> int:
    items, stories, goals = week_status(config)
    print(weekly.report(items, stories, datetime.now(VN_TZ), goals), flush=True)
    return 0


def repost_candidates(state: dict, now: datetime) -> list[tuple[str, dict, dict]]:
    """Mẫu đã lên Page đủ lâu, có kịch bản trong reel_scripts.json và chưa từng có Reels đăng lại; cũ nhất trước."""
    scripts = json.loads(REEL_SCRIPTS_FILE.read_text(encoding="utf-8")).get("reels", {})
    remakes = state.get("reel_remakes") or {}
    out = []
    for folder_id, entry in state["posted"].items():
        day = entry_day(entry)
        if (folder_id in scripts and not remakes.get(folder_id, {}).get("mode") == "repost" and entry.get("post_id")
                and day and day <= now.date() - REPOST_MIN_AGE):
            out.append((folder_id, entry, scripts[folder_id]))
    return sorted(out, key=lambda c: entry_day(c[1]))


def spotlight_days() -> dict[str, list]:
    """Mã thư mục mẫu → các ngày có bài giới thiệu lại (content_plan.json, mục "spotlight")."""
    plan = json.loads(CONTENT_PLAN_FILE.read_text(encoding="utf-8")) if CONTENT_PLAN_FILE.exists() else {}
    out: dict[str, list] = {}
    for item in plan.get("posts", []):
        if item.get("spotlight"):
            out.setdefault(item["spotlight"]["folder"], []).append(date.fromisoformat(item["date"]))
    return out


def pair_reposts(days: list, candidates: list, spot: dict, gap: int = 2) -> list:
    """Ghép ngày trống với mẫu đăng lại; tránh mẫu có bài giới thiệu lại trong vòng `gap` ngày (đỡ lặp mẫu)."""
    todo, used = [], set()
    for day in days:
        pick = next((c for c in candidates if c[0] not in used
                     and all(abs((day - d).days) > gap for d in spot.get(c[0], []))), None)
        if pick:
            used.add(pick[0])
            todo.append((day, pick))
    return todo


def run_week_fill(config: dict, limit: int = 2) -> int:
    """Lượt chạy hằng ngày: in chỉ tiêu tuần; tuần thiếu bài (tính cả phần dư phòng) thì hẹn thêm tối đa `limit`
    Reels đăng lại mẫu cũ vào các ngày còn trống giờ Reels chính. Chỉ làm khi weekly_goals.auto_repost bật."""
    now = datetime.now(VN_TZ)
    state = load_state()
    items, stories, goals = week_status(config, state, now)
    print(weekly.report(items, stories, now, goals), flush=True)
    short = weekly.summary(items, stories, now, goals)["short"]
    if not short:
        return 0
    if not goals.get("auto_repost"):
        print(f"Tuần còn thiếu {short} bài so với chỉ tiêu + dư phòng (tự thêm Reels đăng lại đang tắt).")
        return 0
    days = weekly.free_repost_days(items, now, config.get("publish_times") or {})
    sold = set(config.get("sold") or [])
    candidates = [c for c in repost_candidates(state, now) if c[0] not in sold]
    todo = pair_reposts(days, candidates, spotlight_days())[:min(short, limit)]
    if not todo:
        print(f"Tuần còn thiếu {short} bài nhưng không còn "
              + ("ngày trống giờ Reels." if not days else "mẫu nào có kịch bản đăng lại (reel_scripts.json)."))
        return 0
    drive = make_drive()
    root = folder_id_from(config["drive_folder"])
    failed = 0
    for day, (folder_id, entry, script) in todo:
        try:
            script = safe_script(config, entry, script)
            path = story_reel_video(drive, root, config, folder_id, entry, script, day)
            schedule_repost(state, config, folder_id, entry, script, path, day)
        except Exception as exc:
            failed += 1
            print(f"Lỗi khi thêm Reels đăng lại {entry.get('name')}: {exc}", flush=True)
    return 1 if failed else 0


def delete_fb_object(obj_id: str) -> bool:
    for attempt in range(4):  # lỗi tạm thời của Facebook: đợi rồi thử lại
        try:
            resp = requests.delete(graph_url(obj_id), params={"access_token": os.environ["FB_PAGE_ACCESS_TOKEN"]},
                                   timeout=60)
            return bool(check_fb(resp).get("success", True))
        except Exception as exc:
            if "is_transient': True" in str(exc) and attempt < 3:
                print(f"Xoá {obj_id} lỗi tạm thời, thử lại sau {20 * (attempt + 1)}s...", flush=True)
                time.sleep(20 * (attempt + 1))
                continue
            print(f"Không xoá được {obj_id}: {exc}")
            return False
    return False


def _fb_time(value) -> int | None:
    """Giờ Facebook trả về (số giây hoặc chuỗi '2026-12-21T13:00:00+0000') → số giây."""
    text = str(value or "")
    if text.isdigit():
        return int(text)
    try:
        return int(datetime.strptime(text, "%Y-%m-%dT%H:%M:%S%z").timestamp())
    except ValueError:
        return None


def run_shift_reposts(config: dict) -> int:
    """Dời các Reels đăng lại (mẫu cũ) đang hẹn vào các ngày trong product_plan.json ra sau ngày cuối của lịch,
    để tối các ngày đó chỉ có Reels của mẫu đăng hôm đó. Thử đổi giờ trực tiếp trên Facebook; không được thì
    đăng lại bản lưu trên Drive vào ngày mới rồi xoá bản cũ."""
    from datetime import date
    state = load_state()
    remakes = state.get("reel_remakes", {})
    plan_days = {date.fromisoformat(d["date"]) for d in load_plan().get("days", [])}
    if not plan_days:
        print("Chưa có lịch mẫu (product_plan.json), không có gì để dời.")
        return 0
    times = config.get("publish_times") or {"reel": "20:00"}
    now = datetime.now(VN_TZ)
    day_of = lambda r: datetime.fromisoformat(r["publish_at"]).astimezone(VN_TZ).date()  # noqa: E731
    moving = sorted(((fid, r) for fid, r in remakes.items()
                     if r.get("mode") == "repost" and r.get("publish_at") and day_of(r) in plan_days
                     and datetime.fromisoformat(r["publish_at"]) > now + REMAKE_LEAD),
                    key=lambda kv: kv[1]["publish_at"])
    if not moving:
        print("Không có Reels đăng lại nào trùng ngày trong lịch mẫu.")
        return 0
    occupied = remake_repost_days(state) - {day_of(r) for _, r in moving}
    day = max(plan_days) + timedelta(days=1)
    drive, token, failed = None, os.environ["FB_PAGE_ACCESS_TOKEN"], 0
    for fid, r in moving:
        while day in occupied:
            day += timedelta(days=1)
        new_at = slot_time(day, times["reel"])
        old_id, old_day = r["reel_id"], day_of(r)
        moved = False
        try:  # 1) đổi giờ hẹn ngay trên Facebook
            check_fb(requests.post(graph_url(old_id), data={"scheduled_publish_time": int(new_at.timestamp()),
                                                            "access_token": token}, timeout=60))
            got = check_fb(requests.get(graph_url(old_id), params={"fields": "scheduled_publish_time",
                                                                   "access_token": token}, timeout=60))
            moved = _fb_time(got.get("scheduled_publish_time")) == int(new_at.timestamp())
        except Exception as exc:
            print(f"Không đổi giờ trực tiếp được Reels {old_id}: {exc}")
        if not moved:  # 2) đăng lại bản lưu trên Drive vào ngày mới rồi xoá bản cũ
            try:
                file_id = re.search(r"/file/d/([\w-]+)", r.get("drive", "")).group(1)
                drive = drive or make_drive()
                OUTPUT_DIR.mkdir(exist_ok=True)
                path = OUTPUT_DIR / f"repost_{fid}.mp4"
                path.write_bytes(drive.download({"id": file_id, "name": path.name, "mimeType": "video/mp4"}))
                new_id = reel.post_reel(path, r.get("caption", ""), graph_url, check_fb, new_at)
            except Exception as exc:
                failed += 1
                print(f"Không dời được Reels đăng lại {old_id} ({old_day:%d/%m}): {exc}")
                continue
            deleted = delete_fb_object(old_id)
            r.update(reel_id=new_id, old_reel_id=old_id, old_deleted=deleted)
            print(f"Đã đăng lại bản lưu vào {new_at:%H:%M %d/%m}: {new_id}"
                  + ("" if deleted else f" (CHƯA xoá được bản cũ {old_id}, hãy xoá tay)"))
        else:
            print(f"Đã đổi giờ Reels {old_id}: {old_day:%d/%m} → {new_at:%H:%M %d/%m}")
        r["publish_at"] = new_at.isoformat()
        r["moved_from"] = old_day.isoformat()
        occupied.add(day)
        save_state(state)
    print(f"Dời Reels đăng lại: xong {len(moving) - failed}, lỗi {failed}.")
    return 1 if failed else 0


def run_ai_test(config: dict) -> int:
    """Viết thử caption cho mẫu tiếp theo trong lịch bằng từng model dự phòng (Gemma, Cloudflare), không đăng gì."""
    state = load_state()
    items = plan_pending(state)
    if not items:
        print("Không có mẫu trong lịch để thử.")
        return 1
    item = items[0]
    drive = make_drive()
    product = product_from_folder(drive, item)
    label = f"{item.get('category', '')} / {item['name']}"
    images = [drive.download(f) for f in product["images"][:MAX_CANDIDATE_IMAGES]]
    notes = "\n".join(drive.download(f).decode("utf-8", errors="ignore").strip() for f in product["notes"]).strip()
    hooks, reels = recent_openers(state)
    style = HOOK_STYLES[len(state["posted"]) % len(HOOK_STYLES)]
    prompt = build_prompt(label, notes, config.get("shop_info", "").strip(), len(images),
                          config.get("custom_order", "").strip(), style, hooks, reels)
    encoded = [shrink_image(b) for b in images]
    preview = OUTPUT_DIR / "preview"
    preview.mkdir(parents=True, exist_ok=True)
    report, ok = [f"# Thử model dự phòng – {label}\n"], 0
    for name, fn in (("Gemma", free_ai.write_gemma), ("Cloudflare", free_ai.write_cloudflare)):
        started = time.time()
        try:
            text = fn(encoded, prompt, CAPTION_SYSTEM_PROMPT, CONTENT_SCHEMA)
        except Exception as exc:  # noqa: BLE001 - chỉ là lượt thử, ghi lỗi lại
            text = None
            print(f"{name} lỗi: {exc}")
        took = time.time() - started
        if not text:
            report.append(f"## {name}: KHÔNG viết được ({took:.0f} giây)\n")
            continue
        ok += 1
        data = json.loads(text)
        report.append(f"## {name} ({took:.0f} giây)\n")
        for key in ("video_headline", "video_cta", "video_beats", "selected_images", "post_caption", "reel_caption"):
            report.append(f"**{key}**:\n{data.get(key)}\n")
    try:
        verdict = free_ai.ask_image_json(images[0], scene.SUBJECTS["hat"]["check"] or scene.CHECK_PROMPT,
                                         {"type": "OBJECT", "properties": {k: {"type": "BOOLEAN"} for k in (
                                             "center_empty", "has_bag", "has_text", "top_down")},
                                          "required": ["center_empty", "has_bag", "has_text", "top_down"]})
        report.append(f"## Gemma kiểm tra ảnh (ảnh sản phẩm 1, chỉ để thử đường gọi)\n{verdict}\n")
    except Exception as exc:  # noqa: BLE001
        report.append(f"## Gemma kiểm tra ảnh: lỗi {exc}\n")
    (preview / "ai_test.md").write_text("\n".join(report), encoding="utf-8")
    print("\n".join(report))
    return 0 if ok == 2 else 1


def run_clip_test(config: dict) -> int:
    """Dựng thử Reels từ video quay cho mẫu tiếp theo trong lịch (hoặc CLIP_FOLDER), không đăng gì."""
    state = load_state()
    plan = load_plan()
    folder = os.environ.get("CLIP_FOLDER")
    items = [d for d in plan.get("days", []) if d["folder"] == folder] if folder else plan_pending(state, plan)
    if not items:
        print("Không có mẫu để dựng thử.")
        return 1
    item = items[0]
    drive = make_drive()
    product = product_from_folder(drive, item)
    if not product["videos"]:
        print(f"{item['name']}: thư mục không có video quay.")
        return 1
    label = f"{item.get('category', '')} / {item['name']}"
    retouch = config.get("retouch_photos", True)
    all_images = [to_postable(f["name"], drive.download(f), f["mimeType"], retouch) for f in product["images"]]
    notes = "\n".join(drive.download(f).decode("utf-8", errors="ignore").strip() for f in product["notes"]).strip()
    content = write_content(label, [d for _, d, _ in all_images], notes, config.get("shop_info", "").strip(),
                            config.get("custom_order", "").strip(), state)
    reel_imgs = reel_images(all_images, content["selected"])
    preview = OUTPUT_DIR / "preview"
    preview.mkdir(parents=True, exist_ok=True)
    path = make_reel(drive, folder_id_from(config["drive_folder"]), [d for _, d, _ in reel_imgs], content, label,
                     "story", config, preview / "reels_thu.mp4", videos=product["videos"])
    write_caption_md(preview / "caption.md", content, f"Mẫu: {label} (dựng thử, chưa đăng)\n\n")
    print(f"Reels dựng thử: {path} (kiểu {content.get('_actual_style', 'story')})")
    return 0 if content.get("_actual_style") == "clips" else 1


def run_remake_reels(config: dict) -> int:
    """Dựng lại Reels của các mẫu đã có bằng mẫu "story".

    - Reels còn đang hẹn giờ: đăng bản mới vào đúng giờ cũ rồi xoá bản cũ (chưa ai xem nên không mất gì).
    - Reels đã lên Page: giữ bản cũ, hẹn bản mới thành 1 Reels mới vào 20:00 các ngày trống tiếp theo.
    """
    scripts = json.loads(REEL_SCRIPTS_FILE.read_text(encoding="utf-8")).get("reels", {})
    times = config.get("publish_times") or {"reel": "20:00"}
    state = load_state()
    remakes = state.setdefault("reel_remakes", {})
    now = datetime.now(VN_TZ)
    drive = make_drive()
    root = folder_id_from(config["drive_folder"])
    entries = sorted(state["posted"].items(), key=lambda kv: entry_day(kv[1]) or now.date())
    # Reels đang hẹn giờ làm trước vì có hạn giờ; Reels đăng lại làm sau
    pending = [kv for kv in entries if slot_time(entry_day(kv[1]), times["reel"]) > now + REMAKE_LEAD]
    entries = pending + [kv for kv in entries if kv not in pending]
    done, failed = 0, 0
    for folder_id, entry in entries:
        if remakes.get(folder_id, {}).get("reel_id"):
            continue
        script = scripts.get(folder_id)
        if not script:
            print(f"Chưa có kịch bản trong reel_scripts.json cho {entry['name']}, bỏ qua.")
            continue
        name = re.sub(r"\s*\(DONE\)", "", entry["name"])
        try:
            script = safe_script(config, entry, script)
            path = story_reel_video(drive, root, config, folder_id, entry, script)
            reel_at = slot_time(entry_day(entry), times["reel"])
            if reel_at > now + REMAKE_LEAD:
                new_id = reel.post_reel(path, entry.get("reel_caption") or script.get("repost_caption", ""),
                                        graph_url, check_fb, reel_at)
                old_id = entry.get("reel_id")
                deleted = delete_fb_object(old_id) if old_id else False
                remakes[folder_id] = {"mode": "replace", "reel_id": new_id, "old_reel_id": old_id,
                                      "old_deleted": deleted, "publish_at": reel_at.isoformat()}
                entry.update(reel_id=new_id, reel_style="story", video_hook=script["hook"],
                             video_beats=script.get("beats", []))
                print(f"Thay Reels {name} ({reel_at:%H:%M %d/%m}): {new_id}"
                      + ("" if deleted else f" (CHƯA xoá được bản cũ {old_id}, hãy xoá tay)"))
                save_state(state)
                link = save_to_video_folder(tiktok_base_name(entry) + " - bản mới.mp4", path.read_bytes(),
                                            "video/mp4", folder=entry_tiktok_folder(entry))
                if link:
                    remakes[folder_id]["drive"] = link
                    save_state(state)
            else:
                taken = remake_repost_days(state)
                day = max(now.date(), max(entry_day(e) for e in state["posted"].values())) + timedelta(days=1)
                while day in taken:
                    day += timedelta(days=1)
                schedule_repost(state, config, folder_id, entry, script, path, day)
            done += 1
        except Exception as exc:
            failed += 1
            print(f"Lỗi khi làm lại Reels {name}: {exc}")
    print(f"Làm lại Reels: xong {done}, lỗi {failed}.")
    return 1 if failed else 0


REPOST_FIXES_FILE = Path(__file__).parent / "repost_fixes.json"


def run_fix_reposts(config: dict) -> int:
    """Dựng lại Reels ĐĂNG LẠI còn đang hẹn giờ (state["reel_remakes"], mode "repost") theo repost_fixes.json:
    {id thư mục mẫu: {"cta": "...", "hook": "...", "beats": [...], "post": false}} (bỏ trống thì lấy reel_scripts.json).

    Dựng lại kiểu "story" từ ảnh như lần làm Reels đăng lại; "post": false chỉ lưu bản xem trước
    (preview-output/reels_dang_lai_<ngày>.mp4); "post": true hẹn bản mới đúng giờ cũ, rồi mới xoá bản cũ."""
    if not REPOST_FIXES_FILE.exists():
        print("Không có repost_fixes.json.")
        return 0
    fixes = json.loads(REPOST_FIXES_FILE.read_text(encoding="utf-8"))
    scripts = json.loads(REEL_SCRIPTS_FILE.read_text(encoding="utf-8")).get("reels", {})
    state, failed = load_state(), 0
    remakes = state.get("reel_remakes", {})
    now = datetime.now(VN_TZ)
    drive = make_drive()
    root = folder_id_from(config["drive_folder"])
    retouch = config.get("retouch_photos", True)
    preview = OUTPUT_DIR / "preview"
    preview.mkdir(parents=True, exist_ok=True)
    for folder_id, fix in fixes.items():
        entry, remake = state["posted"].get(folder_id), remakes.get(folder_id) or {}
        name = re.sub(r"\s*\(DONE\)", "", (entry or {}).get("name", folder_id))
        try:
            if not entry or remake.get("mode") != "repost" or not remake.get("reel_id"):
                raise RuntimeError("không có Reels đăng lại trong posted.json")
            script = scripts.get(folder_id) or {}
            hook = (fix.get("hook") or script.get("hook") or entry.get("video_headline") or "").strip()
            beats = fix.get("beats") or script.get("beats") or []
            cta = (fix.get("cta") or script.get("cta") or "Nhắn shop để đặt ngay").strip()
            when = datetime.fromisoformat(remake["publish_at"]).astimezone(VN_TZ)
            intro = config.get("reel_intro", "pop")
            if (fix.get("post") and remake.get("cta") == cta and remake.get("hook", hook) == hook
                    and remake.get("intro", "none") == intro):
                print(f"[OK]  {name}: Reels đăng lại {when:%d/%m} đã là bản mới, không cần làm lại")
                continue
            if when < now + REMAKE_LEAD:
                raise RuntimeError(f"đã quá sát giờ đăng {when:%H:%M %d/%m}, không thay được")
            if fb_get(remake["reel_id"], fields="published").get("published"):
                raise RuntimeError("Reels đăng lại đã lên Page, không thay")
            # "images" / "drop_images": chọn ảnh riêng cho Reels, bỏ hẳn ảnh lỗi (kể cả ảnh bổ sung tự thêm)
            drop = {Path(n).stem.lower() for n in fix.get("drop_images") or []}
            files = sorted((f for f in drive.list_children(folder_id) if f["mimeType"].startswith(IMAGE_MIME_PREFIX)
                            and Path(f["name"]).stem.lower() not in drop), key=lambda f: f["name"])
            wanted = [Path(n).stem.lower() for n in fix.get("images") or entry.get("images") or []]
            all_images = [to_postable(f["name"], drive.download(f), f["mimeType"], retouch) for f in files]
            selected = [i for w in wanted for i, f in enumerate(files) if Path(f["name"]).stem.lower() == w]
            imgs = reel_images(all_images, selected or [0])
            content = {"video_headline": hook, "video_hook": hook, "video_beats": beats, "video_cta": cta,
                       "_variant": (when.date().toordinal() + 1) % REEL_VARIANTS}  # khác kiểu Reels mẫu mới cùng ngày
            random.seed(folder_id)  # bản xem trước và bản đăng chọn cùng bản nhạc
            path = make_reel(drive, root, [d for _, d, _ in imgs], content, f"{entry.get('category', '')} / {name}",
                             "story", config, OUTPUT_DIR / f"repost_{folder_id}.mp4")
            if content.get("_actual_style"):
                raise RuntimeError("Remotion lỗi, không dùng bản dựng kiểu cũ")
            shutil.copyfile(path, preview / f"reels_dang_lai_{when:%Y-%m-%d}.mp4")
            if not fix.get("post"):
                print(f"[OK]  {name}: đã dựng bản xem trước Reels đăng lại {when:%d/%m} "
                      f"(preview-output/reels_dang_lai_{when:%Y-%m-%d}.mp4), chưa thay")
                continue
            new_id = reel.post_reel(path, remake.get("caption") or script.get("repost_caption", ""),
                                    graph_url, check_fb, when)
            old_id = remake["reel_id"]
            remake.update(reel_id=new_id, cta=cta, hook=hook, old_reel_id=old_id, intro=intro,
                          **({"music": content["_music"]} if content.get("_music") else {}))
            save_state(state)
            deleted = delete_fb_object(old_id)
            remake["old_deleted"] = deleted
            print(f"[OK]  {name}: Reels đăng lại mới hẹn lúc {when:%H:%M %d/%m}: https://www.facebook.com/reel/{new_id}"
                  + ("" if deleted else f" ([LỖI] chưa xoá được bản cũ {old_id}, cần xoá tay)"))
            failed += 0 if deleted else 1
            label = f"{when:%Y-%m-%d} {tiktok_name(name)} - bản mới"
            link = save_to_video_folder(label + ".mp4", path.read_bytes(), "video/mp4",
                                        folder=tiktok_folder(when.date(), name, repost=True), replace=True)
            if link:
                remake["drive"] = link
                print(f"[OK]  {name}: đã lưu video TikTok bản sửa trên Drive: {link}")
            save_state(state)
        except Exception as exc:
            failed += 1
            print(f"[LỖI] {name}: {exc}")
    save_state(state)
    return 1 if failed else 0


REEL_FIXES_FILE = Path(__file__).parent / "reel_fixes.json"


def run_fix_reels(config: dict) -> int:
    """Dựng lại Reels CÒN ĐANG HẸN GIỜ với chữ mới theo reel_fixes.json (từ video quay; mẫu không có
    video thì dựng từ ảnh như lượt làm bài):
    {id thư mục mẫu: {"hook": "dòng 1\\ndòng 2", "beats": [...], "cta": "...", "moments": {tên video: [...]},
                      "images": [...], "drop_images": [...], "post": false}}.

    "moments" (lấy từ reels_doan_cat.json lần trước) giữ đúng các đoạn cắt cũ. "post": false thì chỉ dựng
    bản xem trước (nhánh preview-output); "post": true thì hẹn bản mới đúng giờ cũ rồi xoá bản cũ.
    """
    if not REEL_FIXES_FILE.exists():
        print("Không có reel_fixes.json.")
        return 0
    fixes = json.loads(REEL_FIXES_FILE.read_text(encoding="utf-8"))
    state, failed = load_state(), 0
    now = datetime.now(VN_TZ)
    drive = make_drive()
    root = folder_id_from(config["drive_folder"])
    retouch = config.get("retouch_photos", True)
    preview = OUTPUT_DIR / "preview"
    preview.mkdir(parents=True, exist_ok=True)
    for folder_id, fix in fixes.items():
        entry = state["posted"].get(folder_id)
        name = re.sub(r"\s*\(DONE\)", "", (entry or {}).get("name", folder_id))
        try:
            if not entry or not entry.get("reel_id") or not entry.get("reel_publish_at"):
                raise RuntimeError("không có Reels hẹn giờ trong posted.json")
            when = datetime.fromisoformat(entry["reel_publish_at"])
            hook, beats = fix["hook"].strip(), [b.strip() for b in fix.get("beats", []) if b.strip()]
            same_cta = not fix.get("cta") or entry.get("video_cta") == fix["cta"]
            # Đổi kiểu khung (vd "luxe") cũng là bản mới dù chữ giữ nguyên
            same_layout = not fix.get("layout") or entry.get("reel_layout") == fix["layout"]
            # Reels làm trước khi có intro dựng bằng code (reel_intro) cũng là bản cần làm lại
            same_intro = entry.get("reel_intro", "none") == config.get("reel_intro", "pop")
            if (fix.get("post") and entry.get("video_hook") == hook and entry.get("video_beats") == beats and same_cta
                    and same_layout and same_intro):
                print(f"[OK]  {name}: Reels đã là bản mới, không cần làm lại")
                continue
            if when < now + REMAKE_LEAD:
                raise RuntimeError(f"đã quá sát giờ đăng Reels {when:%H:%M %d/%m}, không thay được")
            if fb_get(entry["reel_id"], fields="published").get("published"):
                raise RuntimeError("Reels đã lên Page, không thay")
            product = product_from_folder(drive, {"folder": folder_id, "name": name,
                                                  "category": entry.get("category", "")})
            videos = product["videos"]  # không có video quay: dựng lại từ ảnh (kiểu story) như lượt làm bài
            # "images" / "drop_images": chọn ảnh riêng cho Reels, bỏ hẳn ảnh lỗi (kể cả ảnh bổ sung tự thêm)
            drop = {Path(n).stem.lower() for n in fix.get("drop_images") or []}
            files = sorted((f for f in drive.list_children(folder_id) if f["mimeType"].startswith(IMAGE_MIME_PREFIX)
                            and Path(f["name"]).stem.lower() not in drop), key=lambda f: f["name"])
            wanted = [Path(n).stem.lower() for n in fix.get("images") or entry.get("images") or []]
            all_images = [to_postable(f["name"], drive.download(f), f["mimeType"], retouch) for f in files]
            selected = [i for w in wanted for i, f in enumerate(files) if Path(f["name"]).stem.lower() == w]
            imgs = reel_images(all_images, selected or [0])
            content = {"video_headline": hook, "video_hook": hook, "video_beats": beats,
                       "video_cta": fix.get("cta") or entry.get("video_cta") or "Inbox Page để đặt",
                       "_clip_moments": fix.get("moments"),
                       "_variant": fix.get("variant", (entry_day(entry) or date.today()).toordinal() % REEL_VARIANTS)}
            # "pop": ảnh riêng cho cảnh mở đầu nổi lên (tên ảnh) hoặc "none" để bỏ cảnh đó, vd ảnh bìa dính khăn
            # trắng trong lòng quai mà ảnh cuối vẫn nên là ảnh chụp trọn mặt trước
            if str(fix.get("pop", "")).lower() == "none":
                content["_intro"] = "none"
            elif fix.get("pop"):
                pick = [d for f, (_, d, _m) in zip(files, all_images)
                        if Path(f["name"]).stem.lower() == Path(fix["pop"]).stem.lower()]
                if pick:
                    content["_pop_photo"] = pick[0]
                else:
                    print(f"Không thấy ảnh {fix['pop']} cho cảnh mở đầu, dùng ảnh đầu như cũ")
            random.seed(folder_id)  # bản xem trước và bản đăng chọn cùng bản nhạc
            label = f"{entry.get('category', '')} / {name}"
            # "layout" trong reel_fixes.json: thử kiểu khung khác (vd "luxe") cho riêng bản này
            run_config = {**config, "reel_layout": fix["layout"]} if fix.get("layout") else config
            path = make_reel(drive, root, [d for _, d, _ in imgs], content, label, "story", run_config,
                             OUTPUT_DIR / f"fix_{folder_id}.mp4", videos=videos)
            if videos and content.get("_actual_style") != "clips":
                raise RuntimeError("không dựng được từ video quay, giữ Reels cũ")
            shutil.copyfile(path, preview / ("reels.mp4" if len(fixes) == 1 else f"reels_{tiktok_base_name(entry)[:10]}.mp4"))
            if not fix.get("post"):
                print(f"[OK]  {name}: đã dựng bản xem trước (preview-output/reels.mp4), chưa thay Reels")
                continue
            new_id = reel.post_reel(path, entry.get("reel_caption", ""), graph_url, check_fb, when)
            old_id = entry["reel_id"]
            entry.update(reel_id=new_id, video_headline=hook, video_hook=hook, video_beats=beats,
                         video_cta=content["video_cta"], reel_layout=run_config.get("reel_layout", "classic"),
                         reel_intro=config.get("reel_intro", "pop"), **({"reel_music": content["_music"]}
                                                                        if content.get("_music") else {}))
            if REEL_BG_USED:
                entry["reel_bg"] = REEL_BG_USED
            save_state(state)
            deleted = delete_fb_object(old_id)
            print(f"[OK]  {name}: Reels mới hẹn lúc {when:%H:%M %d/%m}: https://www.facebook.com/reel/{new_id}"
                  + ("" if deleted else f" ([LỖI] chưa xoá được bản cũ {old_id}, cần xoá tay)"))
            failed += 0 if deleted else 1
            link = save_to_video_folder(tiktok_base_name(entry) + " - bản mới.mp4", path.read_bytes(), "video/mp4",
                                        folder=entry_tiktok_folder(entry), replace=True)
            if link:
                entry["tiktok_video"] = link
                print(f"[OK]  {name}: đã lưu video TikTok bản mới trên Drive: {link}")
        except Exception as exc:
            failed += 1
            print(f"[LỖI] {name}: {exc}")
    save_state(state)
    write_group_caption_file(state)  # link Reels trong caption nhóm phải trỏ tới Reels mới
    return 1 if failed else 0


def run_fill_backgrounds(config: dict) -> int:
    """Vẽ thêm nền cất vào kho (nhiều hơn lượt thường) và lưu ảnh tổng hợp kho nền để duyệt."""
    budget = int(os.environ.get("FILL_BUDGET") or 8)
    made = kho_nen.fill(kho_nen.wanted(load_plan().get("days", []), datetime.now(VN_TZ).date()), budget=budget)
    preview = OUTPUT_DIR / "preview"
    preview.mkdir(parents=True, exist_ok=True)
    kho_nen.contact_sheet(preview / "kho_nen.jpg")
    return 0 if made or kho_nen.load()["items"] else 1


def make_studio_photo(image: tuple[str, bytes, str] | list[tuple[str, bytes, str]],
                      subject: str | None = None) -> tuple[str, bytes, str] | None:
    """Ảnh nền trơn (studio.py, rembg) từ 1 ảnh sản phẩm; lỗi thì bỏ qua, bài vẫn đăng bình thường.

    Cho danh sách ảnh thì dùng ảnh đầu tiên tách nền được (ảnh bị khung cắt mép thì thử ảnh sau).
    Có `subject` thì nhờ AI soát ảnh tách nền (mất mép sản phẩm, dính nền cũ): lỗi thì không đăng ảnh này.
    """
    out = None
    for name, data, _ in (image if isinstance(image, list) else [image]):
        try:
            out = studio.studio_image(data)
            break
        except Exception as exc:
            print(f"Không tạo được ảnh nền trơn từ {name}: {exc}")
    if out is None:
        return None
    if subject:
        try:
            verdict = scene.check_composite(out, subject)
        except Exception as exc:  # không soát được thì vẫn dùng như trước, người duyệt xem bằng mắt
            print(f"Không soát được ảnh nền trơn ({exc}), vẫn dùng.")
        else:
            if verdict.get("cut_edge") or verdict.get("leftover_background"):
                print(f"Bỏ ảnh nền trơn từ {name}: tách nền chưa đạt ({verdict}).")
                return None
    print(f"Đã tạo ảnh nền trơn từ {name}")
    return f"nen-tron_{Path(name).stem}.jpg", out, "image/jpeg"


def run_studio_test(config: dict) -> int:
    """Tạo ảnh nền trơn cho các mẫu đã có, lưu vào thư mục Video trên Drive và ảnh ghép xem trước."""
    state = load_state()
    drive = make_drive()
    preview = OUTPUT_DIR / "preview"
    preview.mkdir(parents=True, exist_ok=True)
    thumbs, failed = [], 0
    for folder_id, entry in sorted(state["posted"].items(), key=lambda kv: entry_day(kv[1]) or datetime.now(VN_TZ).date()):
        name = re.sub(r"\s*\(DONE\)", "", entry["name"])
        files = [f for f in drive.list_children(folder_id) if f["mimeType"].startswith(IMAGE_MIME_PREFIX)]
        wanted = [Path(n).stem.lower() for n in entry.get("images") or []]
        files.sort(key=lambda f: wanted.index(Path(f["name"]).stem.lower())
                   if Path(f["name"]).stem.lower() in wanted else 99)
        if not files:
            continue
        photo = to_postable(files[0]["name"], drive.download(files[0]), files[0]["mimeType"])
        got = make_studio_photo(photo)
        if not got:
            failed += 1
            continue
        link = save_to_video_folder(f"{name} - ảnh nền trơn.jpg", got[1], "image/jpeg", folder=VIDEO_TEST_FOLDER)
        print(f"Ảnh nền trơn {name}: {link or '(chưa lưu được lên Drive)'}")
        pair = Image.new("RGB", (640, 400), "white")
        before = ImageOps.exif_transpose(Image.open(io.BytesIO(photo[1]))).convert("RGB")
        before.thumbnail((320, 400))
        after = Image.open(io.BytesIO(got[1]))
        after.thumbnail((320, 400))
        pair.paste(before, ((320 - before.width) // 2, (400 - before.height) // 2))
        pair.paste(after, (320 + (320 - after.width) // 2, (400 - after.height) // 2))
        thumbs.append(pair)
    if thumbs:
        sheet = Image.new("RGB", (1280, 400 * ((len(thumbs) + 1) // 2)), "white")
        for i, t in enumerate(thumbs):
            sheet.paste(t, ((i % 2) * 640, (i // 2) * 400))
        sheet.save(preview / "anh_nen_tron.jpg", quality=80)
    print(f"Ảnh nền trơn: xong {len(thumbs)}, lỗi {failed}.")
    return 1 if failed and not thumbs else 0


def make_scene_photo(image: tuple[str, bytes, str], day, seed: int = 0,
                     extra: list[bytes] | None = None, subject: str = "bag", drive=None,
                     root_id: str | None = None, product: str = "",
                     bg_key: str | None = None) -> tuple[str, bytes, str] | None:
    """Ảnh ghép sản phẩm thật vào nền (kho nền trước, thiếu thì AI vẽ mới); lỗi thì bỏ qua, bài vẫn đăng.
    bg_key: dựng lại đúng ảnh ghép người dùng đã duyệt trên nền này (không vẽ nền mới, không hỏi AI)."""
    name, data, _ = image
    theme = scene.theme_for(day)

    def keep(background: bytes, label: str) -> str | None:
        # Nền vẽ mới lúc đăng: cất vào kho nếu đã kiểm tra đạt hẳn, để các bài sau dùng lại
        return None if "chưa" in label else kho_nen.add(background, subject, theme, label)

    info: dict = {}
    try:
        if bg_key:
            out, label = scene.scene_image([data] + (extra or []), theme, seed=seed, subject=subject,
                                           backgrounds=[kho_nen.get(bg_key)], info=info, trusted=True)
        else:
            backgrounds = kho_nen.candidates(drive, root_id, subject, theme)
            out, label = scene.scene_image([data] + (extra or []), theme, seed=seed, subject=subject,
                                           backgrounds=backgrounds, keep=keep, info=info)
    except Exception as exc:
        print(f"Không tạo được ảnh ghép nền từ {name}: {exc}")
        return None
    kho_nen.mark_used(info.get("key"), product or name)
    print(f"Đã tạo ảnh ghép nền từ {name} (nền {label})")
    return f"ghep-nen_{Path(name).stem}.jpg", out, "image/jpeg"


SCENE_APPROVED_FILE = Path(__file__).with_name("scene_approved.json")


def run_scene_test(config: dict) -> int:
    """Tạo ảnh ghép nền (Noel, Tết, thường ngày) cho các mẫu đã có, lưu vào Drive và ảnh ghép xem trước."""
    from datetime import date
    state = load_state()
    drive = make_drive()
    preview = OUTPUT_DIR / "preview"
    preview.mkdir(parents=True, exist_ok=True)
    days = [date(2026, 12, 20), date(2027, 1, 10), date(2027, 3, 10)]  # Noel, Tết, thường ngày
    thumbs, failed = [], 0
    items = sorted(state["posted"].items(), key=lambda kv: entry_day(kv[1]) or datetime.now(VN_TZ).date())
    approved = json.loads(SCENE_APPROVED_FILE.read_text(encoding="utf-8")) if SCENE_APPROVED_FILE.exists() else {}
    for i, (folder_id, entry) in enumerate(items):
        name = re.sub(r"\s*\(DONE\)", "", entry["name"])
        if folder_id in approved:
            print(f"{name}: ảnh ghép đã chốt, bỏ qua ({approved[folder_id].get('drive', '')})", flush=True)
            continue
        files = [f for f in drive.list_children(folder_id) if f["mimeType"].startswith(IMAGE_MIME_PREFIX)]
        wanted = [Path(n).stem.lower() for n in entry.get("images") or []]
        files.sort(key=lambda f: wanted.index(Path(f["name"]).stem.lower())
                   if Path(f["name"]).stem.lower() in wanted else 99)
        if not files:
            continue
        photos = [to_postable(f["name"], drive.download(f), f["mimeType"]) for f in files[:4]]
        photo = photos[0]
        day = days[i % len(days)]
        try:
            out, label = scene.scene_image([p[1] for p in photos], scene.theme_for(day), seed=i)
            got = (photo[0], out, "image/jpeg")
            print(f"Đã tạo ảnh ghép nền {name} (nền {label})", flush=True)
        except scene.QuotaError as exc:
            print(f"Dừng thử: nguồn tạo nền hết hạn mức hoặc sai khoá ({exc})", flush=True)
            failed += len(items) - i
            break
        except Exception as exc:
            print(f"Không tạo được ảnh ghép nền {name}: {exc}", flush=True)
            failed += 1
            continue
        stamp = datetime.now(VN_TZ).strftime("%d-%m %Hh%M")
        link = save_to_video_folder(f"{name} - ảnh ghép nền {scene.theme_for(day)} ({stamp}).jpg", got[1],
                                    "image/jpeg", folder=VIDEO_TEST_FOLDER)
        print(f"Ảnh ghép nền {name}: {link or '(chưa lưu được lên Drive)'}")
        pair = Image.new("RGB", (640, 400), "white")
        before = ImageOps.exif_transpose(Image.open(io.BytesIO(photo[1]))).convert("RGB")
        before.thumbnail((320, 400))
        after = Image.open(io.BytesIO(got[1]))
        after.thumbnail((320, 400))
        pair.paste(before, ((320 - before.width) // 2, (400 - before.height) // 2))
        pair.paste(after, (320 + (320 - after.width) // 2, (400 - after.height) // 2))
        thumbs.append(pair)
        after.save(preview / f"ghep_{i + 1}.jpg", quality=85)
    if thumbs:
        sheet = Image.new("RGB", (1280, 400 * ((len(thumbs) + 1) // 2)), "white")
        for i, t in enumerate(thumbs):
            sheet.paste(t, ((i % 2) * 640, (i // 2) * 400))
        sheet.save(preview / "anh_ghep_nen.jpg", quality=82)
    print(f"Ảnh ghép nền: xong {len(thumbs)}, lỗi {failed}.")
    return 1 if failed and not thumbs else 0


SCENE_SET_FILE = Path(__file__).with_name("scene_set.json")
SCENE_SET_THEMES = {"noel": "Noel", "tet": "Tết", "everyday": "thường ngày"}


def _fb_first_photo(post_id: str) -> bytes:
    """Ảnh đầu tiên (cỡ lớn nhất) của 1 bài ảnh trên Facebook."""
    att = fb_get(post_id, fields="attachments{target,media,subattachments.limit(20){target,media}}").get("attachments")
    items = [a for x in (att or {}).get("data", []) for a in ((x.get("subattachments") or {}).get("data") or [x])]
    if not items:
        raise RuntimeError("bài không có ảnh")
    first = items[0]
    src = (first.get("media") or {}).get("image", {}).get("src")
    pid = (first.get("target") or {}).get("id")
    if pid:
        try:
            imgs = fb_get(pid, fields="images").get("images") or []
            if imgs:
                src = max(imgs, key=lambda i: i.get("width", 0))["source"]
        except Exception as exc:
            print(f"  Không lấy được ảnh cỡ lớn ({str(exc)[:80]}), dùng ảnh nhỏ hơn.")
    resp = requests.get(src, timeout=120)
    resp.raise_for_status()
    return resp.content


def run_scene_set(config: dict) -> int:
    """Việc riêng (không thuộc quy trình đăng bài): bộ ảnh ghép nền Noel / Tết / thường ngày cho mọi mẫu trên Drive.

    Theo scene_set.json: "existing" = ảnh ghép đã có và ổn (drive:<id file> hoặc fb:<id bài ảnh>) thì lấy lại,
    không tạo mới; "redo" = làm lại 1 ảnh với seed / ảnh gốc / nền khác; "only" = chỉ làm các ảnh này.
    Kết quả ở output/preview/scene_set/ (ds.json, ảnh từng mẫu, ảnh gốc từng mẫu) để duyệt rồi mới đưa lên Drive.
    Không đổi posted.json, không đánh dấu nền trong kho nền, không hỏi Gemini (người duyệt bằng mắt)."""
    cfg = json.loads(SCENE_SET_FILE.read_text(encoding="utf-8")) if SCENE_SET_FILE.exists() else {}
    themes = cfg.get("themes") or list(SCENE_SET_THEMES)
    existing, redo, only = cfg.get("existing", {}), cfg.get("redo", {}), set(cfg.get("only") or [])
    pick, photos_only = cfg.get("photo", {}), bool(cfg.get("photos_only"))
    # Không tốn lượt Gemini: nền mới không cho AI kiểm tra (người duyệt từng ảnh), ảnh ghép dùng trusted=True
    scene.check_background = lambda data, subject="bag": {"center_empty": True, "top_down": True}
    # FLUX hay vẽ đúng món bị cấm trong câu "No hat, no bag..." (vd thêm nón rơm ở góc): bỏ các chữ đó khi vẽ nền
    clean = re.sub(r"No hat, no cap, no sun hat, no headwear, |No bag, no handbag, no purse, |no bag, no handbag, "
                   r"no purse, ", "", scene.PROMPT)
    scene.PROMPT = clean
    for sub in ("hat", "hat_flat"):
        scene.SUBJECTS[sub]["prompt"] = clean
    scene.HAT_VIEW = config.get("hat_view", "flat")
    # rembg hay xoá nhầm phần len trắng chụp trên vải trắng (vd sọc trắng của túi): lấp lại các lỗ có vân len
    import functools
    import studio
    raw_cutout = studio.cutout
    studio.cutout = functools.partial(raw_cutout, fill_holes=True)
    state, drive = load_state(), make_drive()
    root = folder_id_from(config["drive_folder"])
    out_dir = OUTPUT_DIR / "preview" / "scene_set"
    out_dir.mkdir(parents=True, exist_ok=True)
    products = []
    check_cuts = bool(cfg.get("check_cuts"))

    cut_checked: set[str] = set()

    def save_cut_check(pi: int, k: int, photo: bytes) -> None:
        # Ảnh soát tách nền: trái = rembg, phải = đã lấp lỗ len; nền hồng tươi để lộ rõ chỗ thủng / sót nền cũ.
        # Mỗi lượt ghi lại (không giữ file của lượt trước: code tách nền có thể đã đổi)
        check = out_dir / f"{pi + 1:02d}_tach_nen_{k}.jpg"
        if check.name in cut_checked:
            return
        cut_checked.add(check.name)
        pair = [raw_cutout(photo), studio.cutout(photo)]
        sheet = Image.new("RGB", (sum(c.width for c in pair) + 20, max(c.height for c in pair)), (255, 0, 200))
        sheet.paste(pair[0], (0, 0), pair[0])
        sheet.paste(pair[1], (pair[0].width + 20, 0), pair[1])
        sheet.thumbnail((1600, 1600))
        sheet.save(check, quality=88)

    def walk(folder: dict, category: str, depth: int):
        # Như find_products nhưng lấy cả mẫu đã đăng "(DONE)" (cần ảnh gốc của mọi mẫu)
        children = drive.list_children(folder["id"])
        images = [f for f in children if f["mimeType"].startswith(IMAGE_MIME_PREFIX)]
        if depth > 0 and images:
            products.append({"folder": folder, "category": category, "images": images[:MAX_CANDIDATE_IMAGES]})
            return
        for child in children:
            if child["mimeType"] == FOLDER_MIME and not is_skipped(child["name"]) and depth < MAX_FOLDER_DEPTH:
                walk(child, category, depth + 1)

    for cat in drive.list_children(root):
        if cat["mimeType"] == FOLDER_MIME and not is_skipped(cat["name"], config.get("skip_folders", [])) \
                and cat["name"].strip().lower() not in kho_nen.DRIVE_FOLDER_NAMES | {"video"}:
            walk(cat, cat["name"], 0)
    print(f"Bộ ảnh ghép nền: {len(products)} mẫu x {len(themes)} dịp.")
    idx = kho_nen.load()
    listing, failed = [], 0
    quota_out = False  # người dùng: "nếu hết hạn mức làm ảnh thì hãy dừng lại"
    for pi, prod in enumerate(products):
        if quota_out:
            break
        fid = prod["folder"]["id"]
        name = re.sub(r"\s*\(DONE\)", "", prod["folder"]["name"]).strip()
        subject = scene.subject_for(prod["category"])
        entry = state["posted"].get(fid) or {}
        files = list(prod["images"])
        chosen = [re.sub(r"^(ghep-nen|nen-tron)_", "", Path(n).stem).lower() for n in entry.get("images") or []]
        files.sort(key=lambda f: chosen.index(Path(f["name"]).stem.lower())
                   if Path(f["name"]).stem.lower() in chosen else 99)
        photos: list[bytes] | None = None

        def load_photos() -> list[bytes]:
            # Mọi ảnh gốc của mẫu, kèm 1 ảnh tổng hợp đánh số (0, 1, 2...) để chọn ảnh đẹp nhất làm ảnh ghép
            from PIL import ImageDraw
            got = [to_postable(f["name"], drive.download(f), f["mimeType"])[1]
                   for f in files[:20 if photos_only else 8]]
            cols = min(len(got), 4)
            sheet = Image.new("RGB", (cols * 330 + 10, ((len(got) + cols - 1) // cols) * 340 + 10), "white")
            for k, ph in enumerate(got):
                t = ImageOps.exif_transpose(Image.open(io.BytesIO(ph))).convert("RGB")
                t.thumbnail((320, 320))
                x, y = 10 + (k % cols) * 330, 10 + (k // cols) * 340
                sheet.paste(t, (x, y))
                ImageDraw.Draw(sheet).rectangle((x, y, x + 44, y + 40), fill="black")
                ImageDraw.Draw(sheet).text((x + 14, y + 8), str(k), fill="white", font_size=26)
            sheet.save(out_dir / f"{pi + 1:02d}_anh_goc.jpg", quality=82)
            (out_dir / f"{pi + 1:02d}_anh_goc.txt").write_text(
                f"{name} ({fid})\n" + "\n".join(f"{k}: {f['name']}" for k, f in enumerate(files[:len(got)])), encoding="utf-8")
            return got

        if photos_only:
            load_photos()
            print(f"[OK]  {name}: ảnh gốc → {pi + 1:02d}_anh_goc.jpg", flush=True)
            continue
        if check_cuts:  # soát tách nền ảnh gốc đã chọn của mọi mẫu (không tốn lượt vẽ nền)
            photos = load_photos()
            k = int(pick.get(fid, 0)) % len(photos)
            save_cut_check(pi, k, photos[k])
            src = ImageOps.exif_transpose(Image.open(io.BytesIO(photos[k]))).convert("RGB")
            src.thumbnail((1600, 1600), Image.LANCZOS)  # cùng cỡ studio.cutout dùng, để soát/chỉnh tách nền
            src.save(out_dir / f"{pi + 1:02d}_goc_{k}.jpg", quality=95)
            print(f"[OK]  {name}: tách nền ảnh gốc {k + 1} → {pi + 1:02d}_tach_nen_{k}.jpg", flush=True)
        for theme in themes:
            if quota_out:
                break
            key = f"{fid}:{theme}"
            if only and key not in only:
                continue
            opt = redo.get(key, {})
            src = existing.get(key)
            variants = 1 if src and key not in redo else max(1, int(opt.get("variants", 1)))
            for v in range(variants):  # redo "variants": n → n phương án (seed, seed+1, ...) để chọn ảnh đẹp nhất
                fname = f"{pi + 1:02d}_{theme}" + (f"_v{v}" if variants > 1 else "") + ".jpg"
                row = {"file": fname, "folder": fid, "name": name, "category": prod["category"], "theme": theme}
                try:
                    if src and key not in redo:
                        kind, _, ref = src.partition(":")
                        data = drive.download({"id": ref, "name": name, "mimeType": "image/jpeg"}) \
                            if kind == "drive" else _fb_first_photo(ref)
                        row["source"] = f"có sẵn ({src})"
                    else:
                        if photos is None:
                            photos = load_photos()
                        k = int(opt.get("photo", pick.get(fid, 0))) % len(photos)
                        order = photos[k:] + photos[:k]
                        save_cut_check(pi, k, order[0])
                        seed = int(opt.get("seed", 0)) + v
                        bg = opt.get("bg")
                        pool = sorted((e for e in idx["items"] if e["subject"] == subject and e["theme"] == theme),
                                      key=lambda e: e["file"])
                        if bg and bg.startswith("ai:"):
                            backgrounds = [kho_nen.get(bg)]
                        elif pool and bg != "new":
                            e = pool[(pi + seed) % len(pool)]
                            backgrounds = [((kho_nen.DIR / e["file"]).read_bytes(), f"kho nền: {e['label']}",
                                            f"ai:{e['file']}")]
                        else:  # kho chưa có nền loại này: mỗi ảnh 1 nền vẽ mới (Cloudflare), không cất vào kho
                            data_bg, label_bg = scene.make_background(theme, random.Random(pi * 7919 + seed),
                                                                      subject=subject)
                            backgrounds = [(data_bg, label_bg, "")]
                        data, label = scene.scene_image(order, theme, seed=pi + seed, subject=subject,
                                                        backgrounds=backgrounds, trusted=True)
                        row["source"] = f"tạo mới (ảnh gốc {k + 1}, {label})"
                    (out_dir / fname).write_bytes(data)
                    listing.append(row)
                    print(f"[OK]  {name} / {SCENE_SET_THEMES.get(theme, theme)}: {row['source']} → {fname}",
                          flush=True)
                except scene.QuotaError as exc:
                    failed += 1
                    print(f"[LỖI] {name} / {theme}: hết hạn mức vẽ nền ({str(exc)[:120]}). Dừng cả lượt.", flush=True)
                    quota_out = True
                    break
                except Exception as exc:
                    failed += 1
                    print(f"[LỖI] {name} / {theme}: {str(exc)[:200]}", flush=True)
    (out_dir / "ds.json").write_text(json.dumps(listing, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Bộ ảnh ghép nền: xong {len(listing)}, lỗi {failed}.")
    return 1 if failed and not listing else 0


SCHEDULE_ALL_DAYS = 2  # ảnh của bài hẹn giờ bị Facebook xoá sau ~5 ngày, nên chỉ hẹn trước tối đa 2 ngày


def run_schedule_all(config: dict) -> int:
    """Làm và hẹn giờ trước tất cả mẫu đang chờ, mỗi ngày 1 mẫu, nối tiếp các ngày đã có bài."""
    if not config.get("publish_times"):
        print('Cần "publish_times" trong config.json để hẹn giờ.')
        return 1
    count = 0
    while True:
        code = post_next(config, False, max_days=SCHEDULE_ALL_DAYS)
        if code == NOTHING_TO_POST:
            break
        if code != 0:
            print(f"Dừng sau {count} mẫu vì lỗi ở mẫu tiếp theo.")
            return code
        count += 1
    print(f"Đã lên lịch thêm {count} mẫu.")
    return 0


NOTHING_TO_POST = 10  # mã trả về nội bộ: không còn mẫu / không còn ngày trống

# ---------------------------------------------------------------------------
# Lịch mẫu theo ngày (product_plan.json): mẫu nào đăng ngày nào do người dùng chọn.
# Mỗi mẫu chỉ được làm (ảnh nền AI, Reels, caption) từ 07:05 sáng hôm trước ngày đăng, khi hạn mức
# Cloudflare vừa được đặt lại, để không làm trước nhiều mẫu cùng lúc. Mẫu chưa tới lượt thì để yên.
# Trong lúc lịch còn mẫu chưa đăng, hàng đợi thường tạm dừng.
# ---------------------------------------------------------------------------

PRODUCT_PLAN_FILE = Path(__file__).with_name("product_plan.json")
PLAN_PREP_AT = "07:05"


def load_plan() -> dict:
    if not PRODUCT_PLAN_FILE.exists():
        return {}
    return json.loads(PRODUCT_PLAN_FILE.read_text(encoding="utf-8"))


def plan_pending(state: dict, plan: dict | None = None) -> list[dict]:
    plan = load_plan() if plan is None else plan
    return sorted((d for d in plan.get("days", []) if d["folder"] not in state["posted"]), key=lambda d: d["date"])


def plan_due(state: dict, times: dict, now: datetime) -> tuple[dict | None, str]:
    """Mẫu trong lịch cần làm ngay bây giờ (đăng hôm nay hoặc ngày mai), hoặc (None, lý do)."""
    from datetime import date
    plan = load_plan()
    start_after = datetime.fromisoformat(plan["start_after"]) if plan.get("start_after") else None
    for item in plan_pending(state, plan):
        day = date.fromisoformat(item["date"])
        if slot_time(day, times["photo"]) < now + MIN_SCHEDULE_LEAD:
            print(f"!!! Lịch mẫu: đã lỡ giờ đăng {item['name']} ngày {day:%d/%m}, cần xếp lại ngày cho mẫu này.")
            continue
        opens = slot_time(day - timedelta(days=1), PLAN_PREP_AT)
        if start_after and start_after > opens:
            opens = start_after
        if item.get("prep_after"):  # giờ làm riêng cho mẫu này, vd. chờ Gemini hồi lượt miễn phí lúc 15:00
            opens = max(opens, datetime.fromisoformat(item["prep_after"]))
        if now < opens:
            return None, f"mẫu tiếp theo là {item['name']} (đăng {day:%d/%m}), làm từ {opens:%H:%M %d/%m}"
        return item, ""
    return None, "các mẫu trong lịch đã xong hoặc đã lỡ"


def product_from_folder(drive, item: dict) -> dict:
    """Mẫu trong lịch → dữ liệu mẫu như pick_next_product trả về."""
    children = drive.list_children(item["folder"])
    images = [f for f in children if f["mimeType"].startswith(IMAGE_MIME_PREFIX)]
    if not images:
        raise RuntimeError(f"Thư mục {item['name']} không có ảnh")
    return {"folder": {"id": item["folder"], "name": item["name"]}, "category": item.get("category", ""),
            "posted": False, "images": images[:MAX_CANDIDATE_IMAGES],
            "notes": [f for f in children if f["mimeType"] in TEXT_MIME_TYPES], "videos": unique_videos(children)}


def known_post_ids(state: dict) -> set[str]:
    """Mọi mã bài / Reels công cụ đã ghi sổ (để nhận ra bài hẹn giờ lạ trên Facebook)."""
    ids = set()
    for e in (state.get("posted") or {}).values():
        ids |= {str(e.get(k)) for k in ("post_id", "reel_id") if e.get(k)}
    for r in (state.get("reel_remakes") or {}).values():
        ids |= {str(r.get(k)) for k in ("reel_id", "old_reel_id") if r.get(k)}
    for c in (state.get("content_posts") or {}).values():
        if c.get("post_id"):
            ids.add(str(c["post_id"]))
    return ids


def unknown_scheduled_at(state: dict, when: datetime) -> str | None:
    """Mã bài hẹn giờ trên Facebook đúng giờ `when` mà sổ không có (None nếu không có / không đọc được)."""
    try:
        data = fb_get(f"{os.environ['FB_PAGE_ID']}/scheduled_posts", fields="id,scheduled_publish_time",
                      limit=100).get("data", [])
    except Exception as exc:  # không đọc được thì không chặn (giữ như trước)
        print(f"Không kiểm tra được bài hẹn giờ trên Facebook: {str(exc)[:120]}", flush=True)
        return None
    known = known_post_ids(state)
    for p in data:
        at = _fb_time(p.get("scheduled_publish_time"))
        if at == int(when.timestamp()) and str(p.get("id")) not in known \
                and not any(str(p.get("id")).endswith("_" + k) or k.endswith("_" + str(p.get("id"))) for k in known):
            return str(p.get("id"))
    return None


def post_next(config: dict, dry_run: bool, max_days: int = 1) -> int:
    """Làm 1 mẫu tiếp theo trong hàng đợi: đăng ngay hoặc hẹn giờ vào ngày trống gần nhất."""
    root_folder_id = folder_id_from(config["drive_folder"])
    state = load_state()
    if config.get("paused") and not dry_run:
        print('Tool đang tạm dừng ("paused": true trong config.json), không đăng bài.')
        return 0
    if not dry_run:
        refresh_stats_if_due(state)
    times = config.get("publish_times")  # vd {"photo": "11:30", "reel": "20:00"}: nhờ Facebook hẹn giờ
    publish_day, plan_item = None, None
    if times and not dry_run and plan_pending(state):
        from datetime import date
        plan_item, why = plan_due(state, times, datetime.now(VN_TZ))
        if plan_item is None:
            print(f"Lịch mẫu theo ngày: {why}. Lượt chạy này không làm mẫu nào.")
            return NOTHING_TO_POST if max_days > 1 else 0
        publish_day = date.fromisoformat(plan_item["date"])
        print(f"Lịch mẫu theo ngày: làm {plan_item['name']} cho ngày {publish_day:%d/%m}: "
              f"ảnh {times['photo']}, Reels {times['reel']}.")
        if (clash := unknown_scheduled_at(state, slot_time(publish_day, times["photo"]))):
            # Lượt trước đã hẹn bài mà sổ (posted.json) không lưu lên được: đăng nữa sẽ trùng bài
            print(f"!!! Facebook đã có bài hẹn {times['photo']} {publish_day:%d/%m} (mã {clash}) mà sổ không ghi. "
                  f"Không làm {plan_item['name']} để tránh đăng trùng: xem bài đó trên Page rồi ghi lại sổ.")
            return 1
    elif times and not dry_run:
        publish_day = next_publish_day(state, times, max_days=max_days)
        if publish_day is None:
            print("Đã hẹn giờ bài cho hôm nay và ngày mai rồi, lượt chạy này bỏ qua.")
            return NOTHING_TO_POST if max_days > 1 else 0
        print(f"Hẹn giờ bài cho ngày {publish_day:%d/%m}: ảnh {times['photo']}, Reels {times['reel']}.")
    elif os.environ.get("SCHEDULED_RUN") == "1":
        if not in_post_window(config):
            return 0
        if posted_today(state):
            print("Hôm nay đã đăng bài rồi, lượt chạy dự phòng này bỏ qua.")
            return 0
    drive = make_drive()
    if not dry_run:
        mark_done_backlog(state)

    if plan_item:
        product = product_from_folder(drive, plan_item)
    else:
        product = pick_next_product(drive, root_folder_id, state, config.get("skip_folders", []))
    if not dry_run:
        save_state(state)
    if product is None:
        print("Không còn mẫu nào chưa đăng. Hãy thêm thư mục mẫu mới vào Drive.")
        return NOTHING_TO_POST if max_days > 1 else 0

    folder = product["folder"]
    label = folder["name"] if product["category"] == folder["name"] else f"{product['category']} / {folder['name']}"
    print(f"Mẫu được chọn: {label} ({len(product['images'])} ảnh)")

    retouch = config.get("retouch_photos", True)
    images = [to_postable(f["name"], drive.download(f), f["mimeType"], retouch) for f in product["images"]]
    notes = "\n".join(drive.download(f).decode("utf-8", errors="ignore").strip()
                      for f in product["notes"]).strip()

    content = write_content(label, [data for _, data, _ in images], notes,
                            config.get("shop_info", "").strip(), config.get("custom_order", "").strip(),
                            state)
    all_images = images
    if retouch:
        content["selected"] = prefer_smooth(content["selected"], [n for n, _, _ in all_images])
    images = [images[i] for i in content["selected"]]
    reel_imgs = reel_images(all_images, content["selected"])
    if config.get("studio_photo", True) and images:
        studio_img = make_studio_photo(images[:3], scene.subject_for(product["category"]))
        if studio_img:  # ảnh nền trơn đặt thứ 2: ảnh thật vẫn đứng đầu bài
            images.insert(1, studio_img)
    want_scene = plan_item.get("scene", False) if plan_item else config.get("scene_photo", False)
    if want_scene and images and not dry_run:
        scene_img = make_scene_photo(images[0], publish_day or datetime.now(VN_TZ).date(),
                                     extra=[d for n, d, _m in images[1:] if not n.startswith("nen-tron_")],
                                     subject=scene.subject_for(product["category"]), drive=drive,
                                     root_id=root_folder_id, product=folder["name"])
        if scene_img:  # ảnh ghép nền làm ảnh bìa (to nhất khi lướt), tắt bằng "scene_first": false
            images.insert(0 if config.get("scene_first", True) else 1, scene_img)
    print(f"AI chọn {len(images)} ảnh để đăng: {', '.join(name for name, _, _ in images)}")
    if len(images) < MIN_SELECTED_IMAGES:
        print(f"Lưu ý: mẫu này chỉ có {len(images)} ảnh, ít hơn {MIN_SELECTED_IMAGES} ảnh nên bài có thể kém cân đối.")
    print("----- CAPTION BÀI ĐĂNG -----")
    print(content["post_caption"])
    print("----- REELS -----")
    print(f"Chữ trên video: {content['video_headline']} | {content['video_cta']}")
    print(content["reel_caption"])
    print("----- CAPTION NHÓM -----")
    print(content["group_caption"])
    print("-----------------")

    video_path, reel_style, extra_videos = None, None, []
    if config.get("reel", True):
        OUTPUT_DIR.mkdir(exist_ok=True)
        if dry_run and os.environ.get("REEL_STYLE") == "all":
            styles = list(stylelab.ROTATION)  # bản xem trước: dựng thử tất cả các kiểu
        else:
            styles = [choose_reel_style(config, state)]
        for style in styles:
            print(f"Ảnh dùng cho Reels ({len(reel_imgs)}): {', '.join(name for name, _, _ in reel_imgs)}")
            if publish_day:  # kiểu dựng Reels xoay vòng theo ngày đăng: 2 ngày liền nhau không trùng kiểu
                content["_variant"] = publish_day.toordinal() % REEL_VARIANTS
            path = make_reel(drive, root_folder_id, [data for _, data, _ in reel_imgs], content, label, style,
                             config, OUTPUT_DIR / f"reel_{folder['id']}_{style}.mp4", videos=product.get("videos"))
            print(f"Đã tạo video Reels: {path}")
            extra_videos.append((content.pop("_actual_style", style), path))
        reel_style, video_path = extra_videos[0]

    if dry_run:
        # Lưu bản xem trước (ảnh AI chọn, caption, video) để duyệt trước khi bật đăng thật.
        preview = OUTPUT_DIR / "preview"
        preview.mkdir(parents=True, exist_ok=True)
        for i, (name, data, _) in enumerate(images, 1):
            (preview / f"{i:02d}_{name}").write_bytes(data)
        write_caption_md(preview / "caption.md", content,
                         f"Mẫu: {label}\n\nẢnh AI chọn (theo thứ tự đăng): "
                         f"{', '.join(name for name, _, _ in images)}\n\n")
        for style, path in extra_videos:
            path.replace(preview / f"reel_{style}.mp4")
        print(f"Dry run: không đăng lên Facebook. Bản xem trước lưu ở {preview}")
        return 0

    if plan_item:
        preview = OUTPUT_DIR / "preview"
        preview.mkdir(parents=True, exist_ok=True)
        for i, (name, data, _) in enumerate(images, 1):
            small = ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert("RGB")
            small.thumbnail((1400, 1400))
            small.save(preview / f"anh_{i:02d}_{Path(name).stem}.jpg", quality=86)
        write_caption_md(preview / "caption.md", content, f"Mẫu: {label} (đăng {publish_day:%d/%m})\n\n")
        if video_path:
            shutil.copyfile(video_path, preview / "reels.mp4")
    photo_at = slot_time(publish_day, times["photo"]) if publish_day else None
    reel_at = slot_time(publish_day, times["reel"]) if publish_day else None
    if publish_day and publish_day in remake_repost_days(state):
        reel_at = slot_time(publish_day, times.get("reel_alt", "18:00"))
        print(f"Ngày {publish_day:%d/%m} đã có Reels đăng lại lúc {times['reel']}, Reels mẫu mới hẹn {reel_at:%H:%M}.")
    post_id = post_to_facebook(content["post_caption"], images, photo_at)
    if photo_at:
        print(f"Đã hẹn giờ bài ảnh lúc {photo_at:%H:%M %d/%m}: https://www.facebook.com/{post_id}")
    else:
        print(f"Đã đăng bài ảnh: https://www.facebook.com/{post_id}")

    entry = {
        "name": folder["name"],
        "category": product["category"],
        "post_id": post_id,
        "posted_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "caption": content["post_caption"],
        "group_caption": content["group_caption"],
        "images": [name for name, _, _ in images],
    }
    if reel_style:
        entry["reel_style"] = reel_style
        if config.get("reel_layout") == "luxe":
            entry["reel_intro"] = config.get("reel_intro", "pop")
    if content.get("review"):
        entry["caption_review"] = content["review"]
    if content.get("fact_guard"):
        entry["fact_guard"] = content["fact_guard"]
    entry["video_headline"], entry["video_cta"] = content["video_headline"], content["video_cta"]
    if content.get("_music"):
        entry["reel_music"] = content["_music"]
    if content.get("video_beats"):
        entry["video_beats"] = content["video_beats"]
    if photo_at:
        entry["publish_at"] = photo_at.isoformat()
    # Lưu ngay sau khi đăng bài ảnh để lỗi Reels không làm bài ảnh bị đăng lại hôm sau.
    state["posted"][folder["id"]] = entry
    save_state(state)
    write_group_caption_file(state)
    if mark_done(folder):
        entry["marked_done"] = True
        save_state(state)

    if video_path:
        try:
            reel_id = reel.post_reel(video_path, content["reel_caption"], graph_url, check_fb, reel_at)
        except Exception as exc:
            entry["reel_error"] = str(exc)
            save_state(state)
            print(f"Đăng Reels thất bại: {exc}")
            return 1
        entry["reel_id"] = reel_id
        entry["reel_caption"] = content["reel_caption"]
        if REEL_BG_USED:
            entry["reel_bg"] = REEL_BG_USED
        if content.get("_clip_found"):
            entry["clip_moments"] = content["_clip_found"]
        if reel_at:
            entry["reel_publish_at"] = reel_at.isoformat()  # trước khi lưu Drive: tên thư mục theo ngày Reels
        try:
            save_reel_for_tiktok(entry, video_path, content["reel_caption"])
        except Exception as exc:  # lưu Drive lỗi không được làm hỏng lượt đăng
            print(f"Không lưu được video vào Drive: {exc}")
        if config.get("tiktok_fast", True):
            try:  # bản riêng cho TikTok: video nhịp nhanh + ảnh lướt (người dùng 29/12)
                import tiktok
                save_state(state)
                tiktok.make_for_post(drive, root_folder_id, entry, [(n, d) for n, d, _ in images],
                                     product.get("videos") or [], config, entry.get("clip_moments"), state)
            except Exception as exc:
                print(f"Không làm được bản TikTok: {exc}")
        save_state(state)
        write_group_caption_file(state)
        if reel_at:
            print(f"Đã hẹn giờ Reels lúc {reel_at:%H:%M %d/%m}: https://www.facebook.com/reel/{reel_id}")
        else:
            print(f"Đã đăng Reels: https://www.facebook.com/reel/{reel_id}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
