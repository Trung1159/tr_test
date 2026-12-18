# Tool tự động đăng bài lên Facebook Page

Mỗi ngày lúc **9:00 sáng (giờ VN)** tool sẽ tự:

1. Lấy **1 mẫu** chưa đăng từ thư mục Google Drive của bạn.
2. Gửi ảnh cho AI (**Google Gemini miễn phí**, hoặc Claude nếu bạn có khoá) để **viết caption bán hàng** hấp dẫn, có hook, CTA và hashtag.
3. **Đăng bài nhiều ảnh** lên Facebook Page.
4. **Tạo video Reels** dọc 9:16 (16–20 giây, 5–6 ảnh: ảnh của bài đăng cộng thêm ảnh khác của mẫu, bỏ ảnh mờ hoặc trùng góc) theo các kiểu của TuNnD Style Library, **xoay vòng mỗi ngày một kiểu**:
   `lux_gold` (vàng sang), `sale_pop` (sale nổi bật), `dreamy` (rò sáng), `magazine` (bìa tạp chí), `clean_white` (khung sáng),
   `polaroid` (ảnh lấy liền), `latte` (nền kem). Nhạc nền và SFX lấy từ các bài Mixkit trong thư viện (miễn phí, dùng thương mại được).
5. Ghi lại mẫu đã đăng vào `posted.json` để không bao giờ đăng trùng.

Tool chạy trên **GitHub Actions**, không cần bật máy.

## Việc hằng ngày của bạn: chỉ thêm ảnh vào Drive

Thư mục gốc chứa các **thư mục danh mục**. Trong mỗi danh mục:
- Mẫu có **nhiều ảnh** → tạo 1 thư mục con cho mẫu đó.
- Mẫu chỉ có **1 ảnh** → có thể thả ảnh thẳng vào danh mục (mỗi ảnh rời = 1 mẫu).

```
Ảnh bán hàng/                  <- thư mục gốc
├── Nón/
│   ├── non-do.jpg             <- 1 mẫu, 1 ảnh
│   └── Mẫu nón rộng vành/     <- 1 mẫu, nhiều ảnh
│       ├── 1.jpg
│       ├── 2.jpg
│       └── info.txt           <- (không bắt buộc) giá, size, chất liệu...
├── Túi xách/
│   ├── Mẫu 01/
│   └── Mẫu 02/
├── Túi đựng bình nước/
└── nhac-nen-1.mp3             <- (không bắt buộc) nhạc nền cho Reels
```

- Mỗi ngày tool **luân phiên danh mục** (hôm nay Nón, mai Túi xách, ...), ưu tiên danh mục đăng ít nhất.
  Trong một danh mục, mẫu được đăng theo thứ tự tên → nên đánh số 01, 02, ...
- Danh mục chưa có ảnh sẽ được bỏ qua.
- **Ghi giá vào tên thư mục mẫu**, ví dụ `Nón len xám - 159k` hoặc `Túi tote 250.000đ`: tool tự đọc giá và đưa vào caption.
- **AI tự lọc ảnh:** bạn cứ bỏ hết ảnh của mẫu vào (tối đa 20 ảnh được xem xét). AI chọn **4-6 ảnh đẹp nhất**
  (rõ nét, đủ sáng, không trùng góc), đặt ảnh thu hút nhất làm ảnh bìa, và dùng đúng các ảnh đó cho bài đăng và video Reels.
  Mẫu có ít hơn 4 ảnh thì đăng tất cả (log sẽ ghi chú). Ảnh đã đăng được ghi ở `images` trong `posted.json`.
- File `.txt` hoặc Google Docs trong thư mục mẫu là thông tin sản phẩm cho AI
  (ví dụ: `Giá 350k, size S-M-L, vải lụa`). Có thông tin này caption sẽ chốt đơn tốt hơn nhiều.
  Nên ghi **số liệu thật** vì AI không được bịa: kích thước, loại len, số nắp lon, số giờ móc, cảm hứng làm mẫu.
  Ví dụ: `Rộng 25cm, cao 20cm. Len cotton sữa. Khoảng 300 nắp lon, móc 3 ngày. Làm theo ý một khách thích màu cam.`
- Mỗi bài tối đa 10 ảnh. Ảnh nên có đuôi `.jpg`, `.png`, `.webp`.
- **Nhạc nền Reels:** đặt file `.mp3`/`.m4a` **trực tiếp trong thư mục gốc** (không phải trong thư mục mẫu).
  Mỗi ngày tool chọn ngẫu nhiên 1 bài. Không có nhạc thì video im lặng.
  Chỉ dùng nhạc miễn phí bản quyền (ví dụ YouTube Audio Library) để Facebook không tắt tiếng hay gỡ video.
- Video dài khoảng 3 giây mỗi ảnh (1 ảnh thì 6 giây).

## Cài đặt một lần

### 1. Chia sẻ thư mục Drive
Chuột phải thư mục gốc → **Chia sẻ** → *Quyền truy cập chung* → **Bất kỳ ai có đường liên kết** (Người xem).
Dán link thư mục vào `drive_folder` trong `fb_autopost/config.json`.

### 2. Thông tin shop
Điền `shop_info` trong `fb_autopost/config.json`, ví dụ:
`Inbox page hoặc gọi/Zalo 09xx.xxx.xxx. Ship COD toàn quốc, kiểm tra hàng trước khi nhận.`

### 3. Khoá bí mật trên GitHub (miễn phí)
Repo → *Settings → Secrets and variables → Actions → New repository secret*:

| Tên | Lấy ở đâu |
|---|---|
| `GEMINI_API_KEY` | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) → đăng nhập Google → *Create API key*. **Miễn phí**, không cần thẻ |
| `FB_PAGE_ACCESS_TOKEN` | Xem bên dưới |

> **Lưu ý gói miễn phí Gemini:** giới hạn số lượt gọi mỗi ngày (1 bài/ngày dư sức) và Google có thể dùng
> ảnh/thông tin bạn gửi để cải thiện sản phẩm của họ. Giới hạn này do Google quyết định và có thể thay đổi
> (12/2026: gemini-flash-latest chỉ 20 lượt/ngày, hồi lúc 15:00 giờ VN).
>
> **Dự phòng miễn phí khi Gemini hết lượt / quá tải** (tự động, không cần khoá mới):
> Gemini Flash → Gemini Flash-Lite → **Gemma** (model mở của Google, cùng `GEMINI_API_KEY`, hạn mức riêng)
> → **Cloudflare Workers AI** (Llama 4 Scout / Gemma 3 / Mistral Small, cùng khoá Cloudflare dùng cho ảnh nền,
> mỗi lần viết vài trăm trong 10.000 neurons/ngày). Kiểm tra ảnh nền cũng chuyển sang Gemma khi Gemini hết lượt.
> Model hết lượt trong ngày được bỏ qua ngay, không chờ thử lại. Thử các model dự phòng: tool `ai_test` (không đăng gì).
>
> **Muốn dùng Claude sau này** (caption tốt hơn, khoảng 50đ/bài với Claude Haiku 5.5): thêm secret `ANTHROPIC_API_KEY`
> tạo ở [console.anthropic.com](https://console.anthropic.com/settings/keys). Có khoá này tool tự chuyển sang Claude,
> không cần sửa gì thêm.

Page ID được ghi ở `fb_page_id` trong `config.json`. Lưu ý: số trong link `facebook.com/profile.php?id=...` có thể khác Page ID mà Graph API dùng; chạy workflow với tuỳ chọn `check_only` để xem Page ID đúng của token.

**Lấy Page access token:**
1. Vào [developers.facebook.com/apps](https://developers.facebook.com/apps) → *Tạo ứng dụng* → loại *Doanh nghiệp / Business*.
2. Mở [Graph API Explorer](https://developers.facebook.com/tools/explorer/), chọn app vừa tạo, thêm quyền
   `pages_show_list`, `pages_read_engagement`, `pages_manage_posts` → *Generate Access Token* → đăng nhập và chọn Page.
3. Ở ô *User or Page*, chọn Page của bạn → copy token.
4. Để token **không hết hạn**: dán token vào [Access Token Debugger](https://developers.facebook.com/tools/debug/accesstoken/)
   → *Extend Access Token* → quay lại Graph API Explorer với token dài hạn đó, chọn lại Page ở ô *User or Page* → copy token Page.

### 4. Chạy thử
Tab *Actions → Facebook daily post → Run workflow*, tích **dry_run** → xem caption trong log mà không đăng.
Video Reels được lưu ở mục *Artifacts → reel-video* của lần chạy đó (tải về xem trước, lưu 7 ngày).
Nếu thiếu cài đặt nào, log sẽ ghi rõ thiếu gì.

## Chia sẻ vào nhóm handmade (thủ công)

Facebook không cho app tự đăng vào nhóm, nên tool chuẩn bị sẵn để bạn chia sẻ nhanh:
mỗi ngày sau khi đăng bài, tool viết thêm một **caption riêng cho nhóm** (giọng người làm handmade kể chuyện,
ít quảng cáo) và ghi cùng link bài vào [`caption_nhom.md`](caption_nhom.md).

1. Lưu link file này trên điện thoại: https://github.com/Trung1159/tr_test/blob/main/fb_autopost/caption_nhom.md
2. Mỗi ngày mở file → bấm link bài ảnh → **Chia sẻ → Chia sẻ lên nhóm** → dán caption.
3. Nên tham gia nhóm bằng Page (nếu nhóm cho phép), mỗi ngày chỉ chia sẻ 2-3 nhóm và đọc kỹ nội quy đăng bán.

Cần sửa caption bài đã hẹn giờ: ghi vào `caption_updates.json` rồi chạy workflow với ô *tool* = `update_captions`.

Caption nhóm của các ngày trước nằm ở `group_caption` trong `posted.json`.

## Video cho TikTok (tự đăng)

Mỗi lần đăng Reels, tool lưu luôn video vào thư mục Drive **Phụ kiện Lens → Video** (tool không coi thư mục này
là danh mục sản phẩm), tên file dạng
`2026-12-09 Túi len xanh phối trắng - 550K.mp4`, kèm file `... - caption.txt` (caption ngắn + hashtag TikTok,
thẻ sản phẩm theo danh mục: nón `#nonlen`, túi `#tuilen`) để copy khi đăng.

Thư mục Video được chia gọn (Apps Script bản 2, từ 16/12/2026):

```
Video/
  2026-12-17 Nón hồng phối viền nâu - 300K/        ← video + caption của ngày đăng TikTok (ngày Reels lên Page)
  2026-12-21 Túi len cam ... - 600K - đăng lại/    ← Reels đăng lại (file "bản mới", tên theo ngày đăng lại)
  Đã qua/                                          ← các ngày trước hôm nay (tự chuyển vào mỗi lượt chạy)
  Ảnh và video thử/                                ← ảnh ghép nền, ảnh nền trơn, video "THỬ ..."
```

Mỗi lượt chạy tự động sắp xếp lại (chuyển ngày đã qua vào "Đã qua", sửa tên file đăng lại khi lịch dời, bỏ thư
mục trống); chạy tay: tool = `tidy_videos`. Apps Script bản cũ vẫn lưu được video (thẳng vào "Video"), chỉ chưa
chia thư mục. Việc lưu đi qua Apps Script `apps_script/DanhDauDone.gs`. Khi code này có bản mới,
dán đè toàn bộ code → Lưu → **Triển khai → Quản lý triển khai** → bấm bút chì → *Phiên bản mới* →
**Triển khai** (URL giữ nguyên). Chạy *check_only* để kiểm tra: dòng "Thư mục Drive 'Video'" phải là [OK].
Muốn làm và hẹn giờ trước các mẫu đang chờ (mỗi ngày 1 mẫu, nối tiếp các ngày đã có bài): chạy workflow
với ô *tool* = `schedule_all`. Chỉ hẹn trước tối đa 2 ngày, vì Facebook xoá ảnh đính kèm của bài hẹn giờ sau
khoảng 5 ngày (bài lên toàn ảnh xám); các mẫu sau đó do lượt chạy hằng ngày làm tiếp.

Gặp bài ảnh lên mà ảnh bị xám: *tool* = `repost_today` (đăng lại bài mẫu hôm nay bằng ảnh mới, xoá bài hỏng).
Kiểm tra lịch đăng và ảnh có xem được không: *tool* = `check_schedule` (chỉ đọc). `caption_nhom.md` khi đó ghi caption nhóm của từng ngày.
Lưu bù video của các ngày trước (trong vòng 7 ngày): chạy workflow với ô *tool* = `save_videos`.

## Tin (Story) trên Page (tự đăng, từ 16/12/2026)

Mỗi bài lên Page (bài ảnh 11:30, bài nội dung 17:00, Reels 20:00) có 1 tin ngay sau khi lên: Reels → tin video
(chính video Reels), bài ảnh / bài nội dung → tin ảnh (ảnh đầu tiên của bài, cỡ gốc). API của Facebook không hẹn
giờ được tin, nên workflow riêng `.github/workflows/fb-story.yml` (`story.py`, chỉ cần `requests`) chạy 15 phút
1 lần từ 11:03 tới 22:48 giờ VN, tìm bài đã lên trong `"story": {"lookback_hours": 6}` giờ gần nhất mà chưa có tin.
Lịch của GitHub hay bị bỏ lượt, nên Apps Script (`apps_script/DanhDauDone.gs` bản 3, bước 5–7 ở đầu file:
token GitHub chỉ có quyền Actions của repo này, lưu ở Thuộc tính tập lệnh `GITHUB_TOKEN`, rồi chạy hàm `caiLichTin`)
cứ 10 phút xem giờ và gọi workflow trong 35 phút sau mỗi giờ đăng. Dự phòng thêm: scheduled task của Claude
chạy 12:50, 17:50, 20:50 gọi workflow một lần nữa. Workflow tự bỏ qua bài đã có tin nên gọi nhiều lần không trùng.
Tin đã đăng ghi ở `stories.json` (theo id bài, không đăng trùng; bài lỗi 3 lần thì bỏ). Tin tự hết sau 24 giờ;
tin video tối đa 60 giây, không gắn được link/nhãn dán qua API. Đăng ngay: chạy workflow *Facebook story* bằng
tay (ô *hours* = số giờ nhìn lại). Tắt: `"story": {"enabled": false}`.

## Tuỳ chỉnh

- Đổi giờ đăng: sửa dòng `cron` trong `.github/workflows/fb-daily-post.yml` (giờ UTC, VN = UTC+7). Ví dụ 20:00 tối VN là `"0 13 * * *"`.
- Muốn đăng lại một mẫu: xoá mục của nó trong `posted.json`.
- Nhận làm theo yêu cầu: câu trong `"custom_order"` (config.json) luôn được nhắc trong caption bài đăng và caption chia sẻ nhóm (Reels nhắc ngắn; dòng chữ nhỏ trên video đặt bằng `"reel_subline"`); xoá dòng này nếu tạm ngưng nhận đơn riêng.
- Lịch đăng cố định: thứ tự mẫu chờ đăng lưu ở `"queue"` trong `posted.json`. Mẫu đã có lịch giữ nguyên chỗ; mẫu mới thêm vào Drive luôn xếp vào **cuối** lịch (luân phiên danh mục giữa các mẫu mới), không chen lên trước. Log mỗi lượt chạy in ra dòng "Lịch đăng: …".
- Giờ đăng: `"publish_times": {"photo": "11:30", "reel": "20:00"}` (giờ VN). Công cụ nhờ Facebook hẹn giờ nên bài lên đúng phút dù GitHub chạy trễ; mỗi lượt chạy hẹn bài cho ngày gần nhất còn trống (hôm nay nếu còn trước giờ đăng ảnh ít nhất 15 phút, không thì ngày mai). Xoá `publish_times` để quay lại kiểu đăng ngay trong khung `post_window`. Ngày đã có Reels đăng lại của mẫu cũ (từ `remake_reels`) vẫn nhận mẫu mới; Reels của mẫu mới khi đó hẹn ở giờ phụ `"reel_alt"` (mặc định 18:00).
- Báo cáo hiệu quả: `bao_cao.md` cập nhật mỗi ngày (cảm xúc, bình luận, chia sẻ, tiếp cận, lượt xem Reels). Token cần thêm quyền `pages_read_user_content` và `read_insights` để có đủ số liệu.
- `"reel_style": "auto"`: dùng đều các kiểu tới khi mỗi kiểu có 2 Reels có số liệu, sau đó chỉ xoay vòng 4 kiểu được xem nhiều nhất.
- Tạm dừng đăng bài: đặt `"paused": true` trong `config.json` (chạy thử dry_run vẫn được); đặt lại `false` để đăng tiếp.
- Chỉnh ảnh tự động: tool tự cân bằng trắng theo nền, làm sáng nhẹ, tăng nét trước khi đăng (ảnh gốc trên Drive giữ nguyên). Muốn đăng ảnh gốc thì đặt `"retouch_photos": false`. Ảnh HEIC từ iPhone được tự đổi sang JPEG.
- Làm trơn nền khăn/nệm (`smooth.py`): khi chỉnh ảnh bật, nền khăn/nệm quanh sản phẩm được thay bằng chính nền đó làm mờ (mất vân vải, nếp nhăn, giữ màu và hướng sáng), có bóng mềm dưới sản phẩm. Điểm ảnh sản phẩm giữ nguyên; ảnh tách nền không chắc (nệm hoa văn rối lẫn vào quai...) giữ nguyên ảnh gốc. Video quay không được làm trơn. Tắt riêng bước này: `"smooth_background": false`. Tách nền dùng 2 model (isnet + BiRefNet lite, cache ở `~/.u2net`), chỉ làm trơn khi BiRefNet cho cùng kết quả trên ảnh lật ngang; bài ảnh ưu tiên ảnh đã làm trơn (ảnh còn nền gốc tối đa 2, xếp sau). Soát trước ảnh các mẫu sắp đăng: tool `smooth_preview`.
- **Đánh dấu mẫu đã đăng:** sau khi đăng, tool thêm "(DONE)" vào tên thư mục mẫu trên Drive (cần cài Apps Script
  `apps_script/DanhDauDone.gs` một lần, hướng dẫn ở đầu file). Mẫu có "(DONE)" trong tên luôn được bỏ qua, kể cả khi
  bạn tự đổi tên bằng tay. Mẫu đã đăng cũng được ghi trong `posted.json` nên không bao giờ bị đăng lại.
- Tắt Reels: đặt `"reel": false` trong `config.json`.
- Chọn kiểu Reels: `"reel_style": "rotate"` (mặc định, xoay vòng) hoặc tên một kiểu, vd `"reel_style": "polaroid"`.
  Muốn xoay vòng chỉ vài kiểu: thêm `"reel_styles": ["lux_gold", "polaroid", "latte"]`.
  Chạy thử (dry run) với ô *reel_style* = `all` để dựng thử mọi kiểu với cùng một mẫu.
- Nếu đăng Reels lỗi, bài ảnh vẫn được tính là đã đăng; lỗi được ghi ở `reel_error` trong `posted.json` và lần chạy được đánh dấu đỏ.
- Chỉnh giọng văn caption: `CAPTION_SYSTEM_PROMPT` trong `autopost.py`.
- Viết caption bằng Claude: thêm secret `ANTHROPIC_API_KEY` (khoá API tạo ở console.anthropic.com, trả tiền theo lượt dùng,
  không dùng chung gói claude.ai). Có khoá thì Claude viết caption, chấm và sửa caption; Claude lỗi hoặc hết tiền thì tự
  chuyển về Gemini. Model mặc định là bản Opus mới nhất (`CLAUDE_MODEL` để đổi). Xoá secret là quay về Gemini.
- Không muốn chia sẻ Drive công khai: tạo service account Google Cloud, chia sẻ thư mục cho email service account,
  rồi thêm secret `GOOGLE_SERVICE_ACCOUNT_JSON` (nội dung file JSON). Tool sẽ tự dùng cách này khi có secret.

## Cách AI viết caption (áp dụng bộ skill social-media-skills và marketingskills)

Bộ skill [social-media-skills](https://github.com/charlie947/social-media-skills) (MIT) được cài ở `.claude/skills/`
và áp dụng vào tool như sau:
- **Giọng thương hiệu** (`voice-builder`): [`voice.md`](voice.md) mô tả shop, khách hàng, giọng văn, điều không bao giờ viết.
  Sửa file này là đổi giọng mọi caption từ lần chạy sau.
- **Góc mở đầu + khung bài** (`hook-generator`, `post-formatter`): mỗi bài được giao 1 trong 8 cặp góc hook
  (khung cảnh, điểm khác biệt, quà tặng, phối đồ, cảm xúc màu, chuyện đan tay, con số thật, đảo ngược quan niệm)
  với khung AIDA / PAS / BAB, xoay vòng; AI được xem các câu mở đầu gần đây để không lặp.
- **Tự chấm và sửa** (`post-scorer`, bước QA của `reels-scripting`): sau bản nháp, AI chấm 5 tiêu chí
  (hook, giá trị, bố cục, giọng, sẵn sàng đăng; tổng /50). Dưới 42 điểm thì dùng bản AI tự sửa (vẫn giữ đúng giá
  và thông tin thật). Điểm lưu ở `caption_review` trong `posted.json`.
- **Chữ đầu video Reels** (`reels-scripting`): phải gây tò mò trong 2 giây đầu, caption Reels khớp với chữ trên video.

Bộ [marketingskills](https://github.com/coreyhaines31/marketingskills) (MIT) cũng được cài ở `.claude/skills/`; phần áp dụng vào tool:
- **Không "văn AI"** (`copywriting`, `social`, `copy-editing`): cấm kiểu "không chỉ... mà còn...", tự hỏi tự đáp,
  liệt kê phủ định, cụm sáo ("nâng tầm phong cách", "điểm nhấn hoàn hảo"...), câu mồi tương tác rỗng, gạch ngang dài.
  Bước tự chấm trừ điểm nặng khi gặp các lỗi này.
- **Tâm lý mua hàng trung thực** (`marketing-psychology`): 1 hành động chính trong lời kêu gọi (comment từ khoá);
  nhấn việc khách tự chọn màu/kiểu khi nhắc làm theo yêu cầu; không nói khan hiếm, không bịa đánh giá.
- **Reels** (`social`, phần short-form video): mời lưu/gửi video cho bạn bè khi hợp (quà tặng, phối đồ),
  vì Facebook ưu tiên Reels được lưu và chia sẻ.

### Tự chặn câu bịa (fact_guard.py)

Sau khi AI viết xong, [`fact_guard.py`](fact_guard.py) quét caption bài ảnh, caption Reels, caption nhóm và chữ trên
Reels tìm các khẳng định shop chưa từng cung cấp: khan hiếm ("số lượng có hạn", "chỉ còn"), "gập gọn/bỏ túi",
"giữ ấm", "chống nắng/nước", loại len cụ thể, kích thước/vòng đầu, độ bền, bảo hành/freeship/khuyến mãi,
"bán chạy", thời gian đan, số điện thoại lạ. Gặp thì AI sửa đúng các câu đó 1 lần; còn sót thì tool tự xoá vế/câu
đó (chữ trên Reels thay bằng tên mẫu). Log ghi "Chặn câu bịa: ...", kết quả lưu ở `fact_guard` trong `posted.json`.

Cũng chặn câu **xin tương tác** (comment từ khoá, tag, share, thả tim, "gửi ngay cho cô bạn"): Facebook giảm hiển
thị bài kiểu này (engagement bait) và Page dùng lặp lại bị giảm cả trang. Câu đó được thay bằng lời mời nhắn tin
Page / Zalo; chữ cuối video thay bằng "Nhắn shop để đặt ngay". Sửa caption Reels đăng lại đã hẹn: `caption_updates.json`
`{"<id thư mục>": {"repost_caption": "..."}}` + tool `update_captions`.

Một ý là **đúng sự thật** nhưng bị chặn (vd nón gập lại được thật) → ghi vào `config.json`:

```json
"shop_facts": {"nón": ["Nón len mềm, gập lại được"], "*": ["Câu đúng cho mọi sản phẩm"]}
```

hoặc ghi vào `info.txt` trong thư mục mẫu trên Drive. AI được phép nói các ý này và bộ chặn bỏ qua chúng.

## Reels dựng bằng Remotion (kiểu "kinetic")

Thư mục [`reel_remotion/`](reel_remotion/) là dự án [Remotion](https://www.remotion.dev) (React) dựng Reels kiểu mới:
chữ mở đầu hiện từng từ bằng hiệu ứng lò xo trong 1 giây đầu, ảnh trong khung bo góc trên nền mờ với zoom chậm,
chuyển cảnh trượt/quét, nhãn giá bật ra, cảnh kết có nút lời kêu gọi nhấp nháy. Kiểu này nằm trong vòng xoay
(`reel_style: auto`); nếu Remotion lỗi, tool tự dựng bằng kiểu `lux_gold` để vẫn có Reels.
Dựng thử với mẫu gần nhất: chạy workflow với ô *tool* = `remotion_test` (video thử lưu vào thư mục Video trên Drive).
Skill Remotion chính thức được cài ở `.claude/skills/remotion-*`. Giấy phép Remotion: miễn phí cho cá nhân và
công ty tối đa 3 người.

## Chạy trên máy tính (không bắt buộc)

```bash
cd fb_autopost
pip install -r requirements.txt -c constraints.txt   # cần cài thêm ffmpeg
export GEMINI_API_KEY=... FB_PAGE_ACCESS_TOKEN=...
python autopost.py --dry-run   # xem thử caption
python autopost.py             # đăng thật
```

## Lịch bài không bán hàng (content_plan.json)

Ngoài bài bán hàng (11:30) và Reels (20:00), Page có thêm bài **không bán hàng** lúc 17:00 thứ 3, 5, 7:
mẹo phối đồ, cách giữ túi len bền, hậu trường đồ đan tay, bình chọn màu, gợi ý quà Noel/Tết.
Lập theo skill `content-strategy` và `social` (marketingskills / social-media-skills): xen kẽ các trụ nội dung
để Page có thêm người theo dõi, không chỉ đăng bán.

- Mỗi bài có 1 **ảnh thẻ** 1080x1350 dựng bằng Remotion (`reel_remotion/src/card/TipCard.tsx`): ảnh sản phẩm
  thật làm nền, chữ mẹo phía trên, kèm thêm ảnh sản phẩm nếu bài cần.
- Tool tự hẹn giờ trên Facebook các bài trong **2 ngày tới**. Mỗi lượt chạy tự động sẽ hẹn thêm bài vừa lọt
  vào khung 2 ngày. Không hẹn xa hơn: Facebook xoá ảnh đính kèm của bài hẹn giờ sau khoảng 5 ngày, bài lên sẽ
  toàn ảnh xám (đã gặp ở bài 14/12). Bài đã hẹn được ghi trong `posted.json` (mục `content_posts`), không hẹn lại.
- Hẹn ngay: Actions → chạy workflow với tool = `content_schedule`.
- Muốn thêm hoặc sửa bài chưa hẹn: sửa `content_plan.json`. Bài đã hẹn thì sửa trong Meta Business Suite
  → Nội dung → Đã lên lịch.

## Reels kiểu "story" (mặc định từ 12/2026)

Mẫu Reels mới dựng bằng Remotion (`reel_remotion/src/story/`), áp dụng skill `video`, `ad-creative`
(thông số video dọc, vùng an toàn) và `reels-scripting`:

- Câu mở đầu hiện **ngay khung hình đầu tiên** trên ảnh đẹp nhất (trước đây là màn chữ 2,8 giây,
  người xem bỏ đi ở khoảng giây thứ 3).
- Cảnh cắt nhanh 0,9 giây, mỗi cảnh có 1 ý ngắn (video_beats); ảnh đặt trọn khung, không cắt mất túi.
- Giá bật ra, rồi cảnh kêu gọi (comment từ khoá, Inbox Page, Zalo). Tổng khoảng 10-11 giây.
- Chữ trắng viền đen, đặt trong vùng an toàn 720x1200 giữa khung để không bị nút của Facebook/TikTok che.

`config.json` → `"reel_style": "story"` (đổi lại `"auto"` nếu muốn xoay vòng các kiểu cũ).
AI viết thêm `video_beats` (3 ý ngắn) cho mỗi mẫu mới.

**Làm lại Reels các mẫu đã có:** Actions → tool = `remake_reels`. Kịch bản chữ nằm trong `reel_scripts.json`.
Reels còn đang hẹn giờ được thay bằng bản mới vào đúng giờ cũ. Reels đã lên Page thì giữ nguyên, và bản mới
được hẹn thành Reels mới lúc 20:00 các ngày trống tiếp theo. Video mới được lưu vào thư mục Video với đuôi "bản mới".

## Ảnh nền trơn (tách nền bằng rembg)

Mỗi bài ảnh có thêm 1 ảnh **nền trơn**: tool tách nền ảnh đầu tiên bằng [rembg](https://github.com/danielgatis/rembg)
(model `isnet-general-use`), rồi đặt túi lên nền màu nhạt cùng tông với túi, có bóng đổ mềm, khung 4:5 (`studio.py`).
Chiếc túi là ảnh thật được cắt ra, không vẽ lại bằng AI, nên màu len và chi tiết đúng như hàng thật.

- Ảnh nền trơn đứng thứ 2 trong bài, ảnh thật vẫn đứng đầu.
- Tách nền lỗi (vật thể quá nhỏ, hoặc không tách được) thì bỏ qua, bài vẫn đăng bình thường.
- Tắt: `"studio_photo": false` trong `config.json`.
- Thử trên các mẫu đã có: Actions → tool = `studio_test`. Ảnh được lưu vào thư mục Video trên Drive
  (đuôi "ảnh nền trơn"), kèm ảnh ghép trước/sau ở nhánh `preview-output`.

## Ảnh ghép nền AI (đang chờ duyệt, mặc định tắt)

`scene.py` đặt chiếc túi thật (tách nền bằng rembg) lên một khung cảnh flat-lay do AI tạo:
mặt bàn gỗ, vải linen, khăn len... kèm đồ trang trí theo mùa (Noel 1-26/12, Tết 27/12-15/2, ngày thường).

Để ảnh chân thật:
- Túi giữ nguyên ảnh thật, AI chỉ tạo nền trống. Nền chụp từ trên xuống, khớp góc chụp của shop.
- Đồ trang trí chỉ nằm ở mép ảnh, xa túi, để khách không đoán sai kích thước túi.
- Gemini tự kiểm tra lại nền (giữa ảnh trống, không có túi hay chữ); nền chưa đạt thì tạo lại.
- Bóng đổ theo hướng sáng của nền, hạt ảnh phủ đều cả bức.

Thử: Actions → tool = `scene_test` (lưu vào thư mục Video trên Drive với đuôi "ảnh ghép nền", kèm ảnh trước/sau ở nhánh
`preview-output`). Duyệt xong thì bật `"scene_photo": true` trong `config.json`: bài ảnh mới có ảnh ghép ở vị trí thứ 2.
Nguồn tạo nền (theo thứ tự ưu tiên):
1. **Cloudflare Workers AI** (FLUX.1 schnell 4 bước, miễn phí 10.000 neuron/ngày, khoảng 170 nền, đặt lại lúc 7:00 sáng giờ VN;
   mỗi bài đăng chỉ tốn 1–3 nền, còn một lần `scene_test` tốn tới ~24 nền): secret
   `CLOUDFLARE_ACCOUNT_ID` và `CLOUDFLARE_API_TOKEN` (token tạo từ trang Workers AI → Use REST API).
2. Gemini tạo ảnh: cần khoá ở project Google có bật thanh toán, lưu vào secret `GEMINI_IMAGE_API_KEY`
   (gói Gemini miễn phí không có hạn mức tạo ảnh). Đổi model bằng biến `GEMINI_IMAGE_MODEL` nếu cần.

### Nón chụp từ trên xuống (`"hat_view": "flat"`)

Ảnh nón của shop chụp nón nằm trên mặt vải, nhìn từ trên xuống. Nón vì vậy được ghép lên nền flat-lay (nhìn từ trên
xuống, giống túi), không dùng nền chụp ngang tầm mắt (trông như ảnh dán). Nếu sau này chụp nón đặt đứng, nhìn ngang,
đổi `"hat_view": "front"` trong config.json. Ảnh ghép mà AI không soát được (Google quá tải) thì không đăng.

Ảnh ghép nền là **ảnh bìa** của bài (ảnh đầu tiên, to nhất khi lướt), ảnh thật đứng thứ 2. Muốn ảnh thật làm bìa
như trước thì đặt `"scene_first": false` trong config.json.

### Kho nền (dùng lại nền, không phụ thuộc hạn mức lúc đăng)

Mỗi bài ghép nền lấy nền theo thứ tự:
1. **Ảnh nền chụp thật** trong thư mục **"Kho nền"** trên Drive (thư mục gốc sản phẩm): mặt bàn, tấm vải, góc kệ...
   chụp trống, không có sản phẩm. Tên file có "noel" / "giáng sinh" thì chỉ dùng dịp Noel, có "tết" thì chỉ dùng dịp
   Tết, còn lại dùng mọi dịp.
2. **Nền AI có sẵn** trong `kho_nen/<nón|túi>/<dịp>/` (đã kiểm tra giữa trống, không có sản phẩm/chữ).
   Mỗi lượt đăng thường vẽ thêm tối đa 3 nền cho các mẫu sắp tới, mục tiêu 8 nền mỗi loại (FLUX 4 bước ≈ 58 neurons/lần).
   Nền vẽ mới lúc đăng bài cũng được cất vào kho.
3. Kho không có nền ghép đạt thì mới vẽ nền mới như trước.

Nền ít dùng nhất được chọn trước, không lặp lại nền của 6 bài gần nhất. Nền AI xấu: xoá file trong `kho_nen/`
là xong. Vẽ nhiều nền một lần và xem ảnh tổng hợp: tool `fill_backgrounds` (ảnh `kho_nen.jpg` ở nhánh `preview-output`).
Tắt vẽ thêm nền sau mỗi lượt đăng: `"background_library": false` trong config.json.

Việc kiểm tra nền dùng `GEMINI_API_KEY` miễn phí như phần viết caption. Ảnh sau khi ghép cũng được soát lại
(túi bị cắt mép, dính nền cũ, chụp nghiêng lệch với nền): ảnh gốc nào không đạt thì thử ảnh gốc khác trên cùng nền;
không ảnh nào đạt thì bỏ qua ảnh ghép, bài vẫn đăng bình thường.

Ảnh ghép đã duyệt ghi trong `scene_approved.json` (theo ID thư mục mẫu): `scene_test` bỏ qua các mẫu này.
Muốn làm lại mẫu nào thì xoá mục của mẫu đó.

## Lịch mẫu theo ngày (product_plan.json)

Dùng khi bạn muốn chọn mẫu nào lên ngày nào (vd 6 mẫu nón từ 15/12 đến 20/12).

- Mỗi mẫu chỉ được làm (ảnh nền AI, Reels, caption) **từ 07:05 sáng hôm trước ngày đăng**, ngay sau khi
  hạn mức Cloudflare được đặt lại (07:00). Không làm trước nhiều ngày, nhiều mẫu cùng lúc.
- Mẫu chưa tới lượt thì để yên. Trong lúc lịch còn mẫu chưa đăng, hàng đợi thường tạm dừng.
- `"scene": true`: bài ảnh có thêm ảnh ghép nền AI (nón dùng nền chụp ngang mặt bàn, túi dùng nền flat-lay).
- Đổi thứ tự: đổi `date` của các mẫu. Lỡ ngày (không lượt chạy nào kịp) thì log báo `!!! Lịch mẫu: đã lỡ giờ`.
- Ảnh bài đăng, Reels và caption của mẫu vừa hẹn được đẩy lên nhánh `preview-output` để duyệt.

`shift_reposts`: dời các Reels đăng lại (mẫu cũ) đang hẹn vào các ngày trong lịch ra sau ngày cuối của lịch, để
mỗi tối chỉ có Reels của mẫu đăng hôm đó.

## Reels kiểu khung (mặc định từ 17/12/2026, `"reel_layout": "frame"`)

Video quay (hoặc ảnh) nằm trong khung bo góc viền kem, đặt trên nền mùa lễ lấy từ kho nền (cùng loại sản phẩm,
dịp Noel/Tết/thường ngày, làm mờ). Chữ dùng Be Vietnam Pro (font thiết kế cho tiếng Việt): câu mở đầu trên nhãn kem
ở đầu khung (giữ suốt video, dòng cuối có vệt bút dạ vàng), từng ý trong viên thuốc ở đáy khung, giá trong huy hiệu
răng cưa ở góc khung, cảnh cuối có tên shop và nút "Nhắn shop..." đập nhịp. Hiệu ứng: khung bay vào rồi bồng bềnh,
vệt sáng lướt qua mỗi lần cắt cảnh, chữ bật từng từ, sao lấp lánh quanh khung, đốm sáng trôi trên nền.
Code: `reel_remotion/src/frame/FrameReel.tsx` (composition `FrameReel`). Quay về kiểu cũ (video tràn màn hình):
`"reel_layout": "classic"`.

## Reels từ video quay (clipreel.py)

Thư mục mẫu có video (.MOV, .MP4) thì Reels được dựng từ video thật, xen ảnh chi tiết:

1. Video về khung dọc 1080x1920, 30 hình/giây. Video HDR của iPhone được chuyển về màu thường.
2. Chấm độ nét, độ rung, độ sáng từng khúc 0,2 giây; Gemini xem bản video nhỏ và chỉ ra đoạn đẹp nhất.
3. Mở đầu bằng đoạn đẹp nhất kèm câu hook → 2-3 đoạn 1,8 giây xen 2 ảnh chi tiết, mỗi cảnh 1 ý ngắn →
   giá bật ra trên đoạn video sản phẩm rõ → lời kêu gọi. Tắt tiếng gốc, dùng nhạc nền thư viện.
4. Ảnh các đoạn đã chọn lưu ở `reels_doan_cat.jpg` (nhánh `preview-output`).

Kiểu chữ trên Reels (`"reel_text_style"` trong config.json, áp dụng cho Reels từ video và kiểu story):
- Lấy từ thư viện style (`stylelib`, mục font/text): `keo` (mặc định: Cherry Bomb One "kẹo dẻo", chữ trắng viền
  màu sản phẩm, dòng 2 vàng, nhãn vàng), `kawaii` (Gluten + Nunito, dòng 2 hồng, nhãn hồng), `lenxu` (Fuzzy Bubbles
  nét xù như sợi len, tông kem/hồng phấn), `viral` (Vina Sans in hoa vàng viền đen kiểu TikTok + chữ HANDMADE Bungee Shade).
- Kiểu cũ: `sticker` (Grandstander + Baloo 2), `handwritten` (Pacifico, viết tay), `magazine` (Playfair Display + Lexend),
  `bold` (Sigmar + Paytone One).
Font ở `reel_remotion/public/fonts/` (Google Fonts, OFL), đều có đủ dấu tiếng Việt.

Dựng thử không đăng: tool `clip_test` (mẫu tiếp theo trong lịch). Video lỗi thì Reels tự dựng từ ảnh như cũ.
Tắt hẳn: `"video_reels": false` trong config.json.
