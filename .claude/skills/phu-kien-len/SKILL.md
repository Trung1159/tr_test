---
name: phu-kien-len
description: Quy trình và luật riêng của shop PHỤ KIỆN LEN Handmade (tool fb_autopost tự đăng Facebook). Dùng cho mọi việc với fb_autopost — lượt làm bài hằng ngày, duyệt ảnh/Reels/caption trước giờ đăng, sửa bài đã hẹn, caption chia sẻ nhóm, kho nền, lịch mẫu (product_plan.json), báo cáo hiệu quả — và khi một scheduled task nhắc làm mẫu theo lịch.
---

# PHỤ KIỆN LEN Handmade: cách làm việc

Shop nhỏ móc/đan tay túi, nón, túi bình nước. Page "PHỤ KIỆN LEN Handmade" (ID 868906756308717).
Người dùng nói tiếng Việt: luôn trả lời tiếng Việt, ngắn, rõ, không thuật ngữ kỹ thuật thừa.

## Luật cứng (không bao giờ vi phạm)

1. **Không bịa** trong caption, caption nhóm, chữ trên Reels: kích thước/vòng đầu, loại len (cotton, len sữa...),
   "gập gọn" (trừ nón len), "bỏ túi", "giữ ấm", "chống nắng/nước", "số lượng ít/có hạn/chỉ còn", độ bền, bảo hành, freeship,
   khuyến mãi, "bán chạy", thời gian đan. Chỉ nói điều thấy trong ảnh hoặc có trong thông tin shop.
   - Code tự chặn: `fb_autopost/fact_guard.py` (log "Chặn câu bịa: ..."). Vẫn phải đọc lại bằng mắt.
   - Ý đúng sự thật mà bị chặn → thêm vào `"shop_facts"` trong `config.json` (chung hoặc theo danh mục,
     vd `{"nón": ["Nón len gập gọn lại được"]}` — đã có, shop xác nhận 16/12) hoặc `info.txt` trong thư mục mẫu trên Drive. Chỉ thêm khi
     người dùng xác nhận.
2. **Thông tin shop hợp lệ** (config.json): "Hàng có sẵn, giao trong ngày nội thành TP.HCM. Đặt hàng: inbox Page
   hoặc nhắn Zalo 0393682903." và nhận làm theo yêu cầu ("nhắn tin hoặc gọi 0393682903"). Không số điện thoại khác.
   **Lời kêu gọi = nhắn tin Page hoặc Zalo** (kèm lý do có thật). KHÔNG xin comment từ khoá ("Comment HỒNG"), tag,
   share, thả tim, "gửi ngay cho cô bạn": Facebook giảm hiển thị bài xin tương tác (engagement bait), Page lặp lại bị
   giảm cả trang; người dùng thấy câu comment không hiệu quả (16/12). fact_guard tự thay câu đó bằng lời mời nhắn tin;
   chữ cuối video (video_cta) kiểu "Nhắn shop để đặt nón này". Bài nội dung: hỏi câu hỏi thật, không ra lệnh "comment".
3. **Không đụng điểm ảnh sản phẩm** (không đổi màu/làm méo nón, túi). Ảnh ghép nền: nón không mất mép, không dính
   nền cũ, không giống ảnh dán, không chìm vào nền cùng màu.
   Làm trơn nền khăn/nệm (`smooth.py`, từ 18/12, người dùng yêu cầu): ảnh gốc qua `to_postable` khi chỉnh ảnh bật
   (bài ảnh, Reels từ ảnh, ảnh dùng làm nền trơn/ghép nền) được thay nền khăn/nệm bằng chính nền đó làm mờ; vùng
   hàng (kể cả khoen, quai trắng, sọc len trắng rembg xoá nhầm) giữ y điểm ảnh gốc. Tách nền không chắc (vd nệm hoa
   văn lẫn vào quai) → giữ ảnh gốc. Video quay không được làm trơn. Tắt: `"smooth_background": false`.
   Từ 19/12: tách nền bằng 2 model (isnet + BiRefNet, lấy hợp) và chỉ làm trơn khi BiRefNet cho cùng kết quả trên
   ảnh lật ngang (ảnh cận cảnh len kín khung hay bị cả 2 model xoá nhầm từng mảng len → giữ ảnh gốc; từng xoá mất
   vành nón trắng). Mảng "nền" tách rời, khác màu nền chính (lòng túi tối ở góc ảnh) giữ nguyên. Bài ảnh ưu tiên
   ảnh đã làm trơn: ảnh còn nền khăn gốc xếp sau, tối đa 2 ảnh (người dùng: nền khăn gốc kém thẩm mỹ).
   Soát trước: tool `smooth_preview` (preview-output/smooth/, không đăng, không tốn lượt AI).
   Ảnh nền trơn (`nen-tron_*`, `studio.studio_image`) từ 25/12 cũng lấy vùng hàng bằng 2 model (`studio.cutout(robust=True)`); 2 model lệch nhau thì bỏ ảnh nền trơn. 1 model cũ từng xoá mất dải len xanh dưới đáy túi nắp lon 26/12 (AI soát vẫn cho qua) → khi duyệt luôn so ảnh nền trơn với ảnh gốc: đủ mảng len, quai, đáy chưa.
   Ảnh ghép nền (`scene.cutouts`) từ 30/12 cũng lấy vùng hàng bằng 2 model trước; 2 model lệch nhau mới dùng cách cũ (1 model + lấp lỗ + xoá lòng quai). Cách cũ từng xoá mất miếng da trắng ở 2 đầu quai túi đỏ nắp lon 30/12 (đầu quai như bị đứt) → khi duyệt ảnh ghép nhìn kỹ chỗ quai nối vào khoen.
   Từ 26/12: mảng khăn chỉ isnet coi là hàng (lòng quai, khe giữa quai và miệng túi) mà BiRefNet chắc chắn là nền trên cả ảnh thường lẫn ảnh lật thì làm trơn (`smooth.drop_one_model_bg`); sọc len bị thân túi bao kín vẫn giữ. Lỗi cũ: ảnh bìa và cảnh mở đầu Reels túi cam 27/12 dính mảng khăn trắng răng cưa trong lòng quai → khi duyệt nhìn kỹ lòng quai.
   Ảnh gốc có hàng chạm mép khung (>2% chiều dài cạnh, `studio.TOUCH_EDGE`) không dùng làm ảnh nền trơn (thử ảnh kế, tối đa 3) và không dùng làm ảnh ghép nền (ghép ra cụt đầu vành nón, dây đeo bị cắt ngang: lỗi bài 20/12, 22/12); không còn ảnh nào sạch thì bài đăng không có ảnh ghép.
4. **Nhạc trong video tự dựng chỉ dùng Mixkit** (file `mk_*`).
5. **Bí mật** chỉ nằm trong GitHub Actions secrets. Không commit khoá/token, không bảo người dùng dán bí mật vào
   chat. Email người dùng là riêng tư. Không ghi tên/mã model AI trong commit, PR, code.
6. Đổi lịch, xoá bài, đăng lại → hỏi người dùng trước, trừ khi họ đã đồng ý rõ cho đúng việc đó.

## Hạn mức miễn phí (giờ VN)

- Gemini `gemini-flash-latest`: 20 lượt/ngày, hồi lúc **15:00**. Hết thì tự dùng `flash-lite`, rồi Gemma
  (`free_ai.py`, cùng khoá, ~2 phút/lần), rồi Cloudflare. Log "đã hết lượt miễn phí hôm nay" là bình thường.
- Cloudflare Workers AI (vẽ nền FLUX, 4 bước): 10.000 neuron/ngày, hồi lúc **07:00**.
- Không chạy lượt thử (clip_test, scene_test, ai_test...) vào ngày có bài thật trừ khi cần.

## Lượt làm bài hằng ngày (checklist)

1. `git pull origin main`; xem `fb_autopost/product_plan.json` (mẫu nào ngày nào, `prep_after`) và `posted.json`.
2. Dispatch lượt thường, đợi xong (thường 20–40 phút), đọc log (lệnh ở cuối file).
   Dòng cần xem: "Lịch mẫu theo ngày", "Kho nền (...)", "Đã tạo ảnh ghép nền", "Dựng Reels từ video quay",
   "Đoạn ...", "Chặn câu bịa", "Tự chấm caption", giờ hẹn ảnh và Reels, model đã dùng.
3. Bản xem trước ở nhánh `preview-output`: `anh_*.jpg`, `reels.mp4`, `reels_doan_cat.jpg`, `caption.md`.
   Nhánh giờ GỘP file các lượt (giữ 3 ngày, `preview_branch.py`): xem `.preview_dates.json` để biết file nào của lượt nào.
   Xem ảnh ghép ở cỡ lớn; rút 4–6 khung Reels bằng ffmpeg để xem đoạn cắt và chữ (kiểu "sang mịn": chữ có chân, không lấp lánh).
4. Đọc caption bài ảnh, `caption_nhom.md`, chữ Reels theo luật 1–2.
5. Dispatch `check_schedule`: bài ảnh và Reels đúng giờ, ảnh xem được hết.
5b. **Viết lại caption bằng Claude** (người dùng giao từ 16/12): chính bạn viết caption bài ảnh, caption Reels, caption
   nhóm mới cho mẫu ngày tới (theo voice.md + luật trong `CAPTION_SYSTEM_PROMPT`/`build_prompt`, chỉ chi tiết thấy trong
   ảnh và thông tin trong config.json), kiểm `fact_guard.scan_text(text, allowed)` = [] (allowed = shop_info +
   custom_order + shop_facts + tên mẫu), ghi `caption_updates.json` → tool `update_captions`, log phải có [OK].
   Kiểu caption NGẮN (người dùng duyệt 23/12, mẫu: bài 24/12 túi xanh mint trong caption_updates.json): bài ảnh
   45-80 từ = dòng đầu gợi cảm xúc/dịp thật/người nhận quà + 1-2 câu tả 2-3 chi tiết thấy trong ảnh + đoạn chốt
   (giá, có sẵn, giao trong ngày, nhắn Page/Zalo 1 lần, 1 câu nhận làm theo yêu cầu) + 3 hashtag; Reels <150 ký tự
   trước hashtag; nhóm 40-70 từ giọng "mình". Không dòng emoji đầu dòng, không "Giá:" kiểu nhãn, không lặp ý.
6. Gửi người dùng duyệt: mẫu, giờ đăng, ảnh ghép + vài khung Reels (SendUserFile), và **luôn dán caption chia sẻ
   nhóm** (khối text + link bài ảnh + link Reels) để họ copy. `caption_nhom.md` có 3 bản cho mỗi mẫu (`kit.py`):
   bản 1 nhóm handmade + trang cá nhân (group_caption), bản 2 nhóm mua bán TP.HCM, bản 3 tin Marketplace (tiêu đề,
   giá, mô tả). Dán bản 1 như cũ, nhắc người dùng bản 2-3 có trong file (không đăng cùng 1 đoạn vào nhiều nhóm).
6b. **Bình luận khách** (người dùng 23/12 "gia tăng tỉ lệ chuyển đổi"): log `check_schedule` có mục "Bình luận đang
   chờ shop trả lời" (`engage.py`, nháp câu trả lời, mục "CẦN BẠN XEM"). Có bình luận thì báo người dùng ngay đầu báo cáo
   kèm câu gợi ý để họ trả lời tay (khách hỏi giá mà chờ lâu thường bỏ đi). Token hiện thiếu `pages_manage_engagement`
   và `pages_messaging` nên tool không tự trả lời được; khi người dùng đổi token (chuyen_doi.md mục 3), chạy tool
   `fb_access` kiểm tra rồi mới bật `engage.auto_reply`. Mẫu đã bán: thêm mã thư mục vào config `sold` (câu trả lời
   tự đổi sang "vừa bán, nhận làm lại") và bỏ mẫu khỏi bài bộ sưu tập chưa đăng.
7. **Chỉ tiêu tuần** (người dùng 23/12: "page đang xây, muốn luôn hoàn thành nhiệm vụ tuần"): cuối log `check_schedule`
   có khối "Chỉ tiêu tuần" (`weekly.py`; tuần Facebook = Chủ nhật → thứ Bảy; Facebook đếm bài ảnh + Reels + bài nội
   dung là "bài viết", Tin đếm riêng; công cụ đếm có thể hơn Facebook 1 bài). Báo 1 dòng trong báo cáo sáng: số bài
   tuần này / chỉ tiêu. Chỉ tiêu ở config `weekly_goals` (posts, stories, margin); Facebook đổi chỉ tiêu (người dùng
   gửi ảnh "Kế hoạch hằng tuần") thì sửa config. Thiếu bài: lượt chạy hằng ngày tự hẹn Reels đăng lại mẫu cũ 20:00
   (mẫu đã lên ≥7 ngày, có kịch bản trong `reel_scripts.json`, chưa từng đăng lại; tối đa 2/lượt) — chỉ khi
   `weekly_goals.auto_repost` = true (người dùng phải đồng ý rõ). Kho kịch bản đăng lại sắp hết thì viết thêm vào
   `reel_scripts.json` (hook, beats, cta, repost_caption; kiểm fact_guard). Nhiệm vụ người dùng tự làm: trả lời tin
   nhắn (tỷ lệ phản hồi), mở Thông tin chi tiết; quảng cáo tốn tiền, Page chưa có Instagram → không làm.
8. **Số liệu chuyển đổi**: `bao_cao.md` (tool `stats`, cũng chạy trong lượt hằng ngày) có cột "Reels: % video được
   xem" (thời gian xem TB / độ dài) và mục "Reels giữ chân người xem tốt nhất" (kèm giây mà nửa số người xem kỹ rời đi,
   `retention_stats`). Lưu ý: `post_video_retention_graph` chỉ tính lượt đã xem quá vài giây (đầu đường luôn 100%), không
   suy ra được tỉ lệ người lướt qua. Dưới 30%: câu/cảnh mở đầu chưa giữ được người lướt, đổi kiểu hook ở mẫu sau. Việc một lần của người dùng (tên người dùng Page
   cho link m.me, phần giới thiệu, nút Gửi tin nhắn, ghim bài lookbook, hộp thư tự động, bình luận thành tin nhắn):
   `fb_autopost/chuyen_doi.md`; hỏi lại khi nào họ làm xong, đừng nhắc mỗi ngày.

Reels kiểu "sang mịn" (mặc định từ 22/12, người dùng chọn; config `reel_layout: luxe`, `reel_remotion/src/luxe/LuxeReel.tsx`),
học từ video sản phẩm handmade/thời trang viral: video dọc tràn 9:16, mỗi cảnh trôi rất chậm (đẩy vào/kéo ra),
cảnh sau hoà tan lên cảnh trước (9 khung), tiêu đề Playfair Display hiện từ mờ sang nét, ý ngắn Be Vietnam Pro mảnh
có vạch nhỏ, giá hiện giữa 2 vạch mảnh, cảnh kết là ảnh sản phẩm như tấm ảnh in viền kem + lời mời nhắn tin; nhạc nhẹ
(style `luxe` trong stylelab.py), tiếng giá êm. KHÔNG thêm lại sao lấp lánh, đốm sáng, chữ bật nảy, huy hiệu giá nổ,
nút nhịp đập (người dùng muốn "sang, xịn, mịn"). Chữ nằm trong vùng an toàn: ngang ≤760px giữa khung (tránh cột nút
TikTok), dọc trong vùng 4:5 (Facebook cắt 4:5 trong bảng tin). Không đổi màu sản phẩm (chỉ tối nhẹ ở mép, dải trên/dưới).
Cùng một file dùng cho Facebook và TikTok. Mẫu không có video: Reels từ ảnh cùng kiểu (ảnh đặt trọn, nền chính ảnh làm mờ).
**Bản riêng cho TikTok** (từ 29/12, người dùng: video TikTok kiểu sang mịn chưa hiệu quả, 16-190 lượt xem; video cận
mặt len được nhiều nhất, video câu hỏi "Thứ lấp lánh..." ít nhất): `tiktok.py` + composition `TikTokReel` (`reel_remotion/src/tiktok/`).
Lượt hằng ngày tự làm sau khi hẹn Reels (config `"tiktok_fast": true`), lưu cùng thư mục ngày trong Drive "Video":
- `<ngày> <tên> - TikTok nhanh.mp4`: 9-12 giây, cắt thẳng mỗi 0,5-1 giây đúng phách (nhạc Mixkit nhịp rõ, style `tiktok`
  trong stylelab.py), cú phóng nhẹ mỗi lần cắt, cận chi tiết xen cảnh toàn (`clipreel.plan_fast`: mỗi đoạn Gemini chọn chia
  1-3 khúc), video sáng đúng màu (không phủ tối), chữ kiểu app TikTok (câu mở đầu nền trắng ngay khung đầu = ảnh bìa, ý ngắn
  chữ trắng viền đen, cảnh cuối giá nền vàng + lời mời, ảnh nền trơn đặt trong khung bo góc bên dưới).
- `<ngày> <tên> - ảnh lướt N.jpg` (1080x1920, chế độ đăng ảnh TikTok): ảnh ghép + câu mở đầu, tới 4 ảnh chụp thật, ảnh giá.
  Chữ ảnh giữa chỉ khi ghi rõ cho đúng ảnh (`slide_texts` trong tiktok_plan.json); không có thì để trống (ý ngắn gán theo thứ
  tự từng lệch ảnh). Nhắc người dùng chọn nhạc đang thịnh hành trong app lúc đăng ảnh lướt.
- Làm lại / sửa chữ cho 1 mẫu: `tiktok_plan.json` `{"<folder_id>": {"hook", "beats", "slide_texts": {"IMG_x": "..."},
  "moments"}}` → tool `tiktok` (file trống: mẫu có Reels sắp lên gần nhất). Xem trước: preview-output/tiktok.mp4, tiktok_anh_NN.jpg.
  Các đoạn Gemini đã chọn cho Reels lưu ở posted.json `clip_moments` (bản TikTok không hỏi Gemini lại).
- Câu mở đầu TikTok: nói đúng điều thấy ngay (vd "Cận cảnh túi len đỏ xen nắp lon bạc"), không câu đố.
Bản 15-20 giây (người dùng 23/12 "reels và video tiktok hay hơn nữa, 15-20s, áp dụng phương thức viral"):
`remotion_reel.fit_luxe` đưa video về 15-20 giây (chèn cảnh cận phóng từ ảnh xen cảnh toàn, tới 4 đoạn video giữa),
`beats.py` dò phách nhạc và đặt điểm chuyển cảnh đúng phách (nhạc êm không rõ nhịp thì giữ độ dài cảnh), câu mở
đầu rõ trong 0,3 giây, mỗi ý ngắn hiện 1 lần trên vài cảnh, cuối video có đoạn nối 0,6 giây về đúng khung đầu (video
tự lặp liền mạch). Log in dòng "Reels sang mịn: nhịp nhạc .../phút ..., Reels dài ... giây". Chữ hook: câu hỏi
tò mò giọng người xem + ý 1 trả lời ngay (vd "Thứ lấp lánh trên túi này là gì?" → "Là nắp lon bạc"), hoặc chi tiết
lạ nhìn thấy ngay, hoặc gọi đúng kiểu người hợp. Dựng thử trên máy: `REMOTION_BROWSER_EXECUTABLE` phải là
chrome-headless-shell (`/opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell`);
Chrome đầy đủ cho ra khung hình lỗi lặp ô.
Intro dựng bằng code, không cần quay (người dùng 23/12 "phần quay video intro tôi quay xấu, bạn tự làm bằng code"):
config `reel_intro: "pop"` → cảnh mở đầu mọi Reels sang mịn (ảnh, video quay, bộ sưu tập) là sản phẩm tách nền
(`remotion_reel.pop_cutout`, vùng sản phẩm `smooth.product_mask`: hợp isnet + BiRefNet, kiểm ảnh lật ngang; 1 model isnet từng xoá mất sọc kem túi đỏ 25/12 làm túi như tách đôi) nổi lên trên nền chính ảnh đó làm mờ tối, bóng đổ mềm, câu hook ở trên
(`PopShot` trong LuxeReel.tsx; cách xuất hiện đổi theo variant: hạ xuống / nhô lên / lùi từ gần). Tách nền dính mép
ảnh, vật chiếm <12% hoặc >92% ảnh, lỗi rembg → tự dùng cảnh mở đầu thường (log "Bỏ cảnh nổi lên: ..."). Reels từ video
quay: chèn cảnh nổi lên 2,2 giây trước đoạn video đầu. Không dùng AI vẽ người cầm sản phẩm (AI vẽ lại sản phẩm, sai
màu, sai chi tiết, trái luật 3). Tắt: `reel_intro: "none"`.
Reels bộ sưu tập: cảnh mở đầu là các mẫu tách nền thay nhau đúng một chỗ theo phách nhạc (`swap`, tối đa 8 mẫu,
`remotion_reel.swap_interval`), rồi tới từng mẫu kèm tên/giá.
Bài giới thiệu lại mẫu cũ (content_plan `"spotlight": {"folder", "count", "lead"}`, `"only_if_free": true`, 11:30): ảnh
đầu = `lead` (mặc định ảnh đầu bài cũ) rồi các ảnh CHƯA đăng; ngày có mẫu mới (product_plan / đã đăng) thì tự bỏ, mẫu
trong config `sold` thì bỏ. Lịch 03-09/01 có 7 bài như vậy + 3 bài bộ sưu tập (vì mẫu theo lịch hết 02/01). Reels đăng
lại tự thêm (`run_week_fill`) tránh mẫu có bài giới thiệu lại trong ±2 ngày (`pair_reposts`); kho kịch bản
`reel_scripts.json` có 17 mẫu. Mục bộ sưu tập không ghi `image` thì tool tự chọn ảnh chụp trọn mẫu đẹp nhất (`best_image`: tách nền 6 ảnh đầu, bỏ ảnh dính mép, ưu tiên mẫu chiếm ~42% ảnh): trước ngày hẹn (lượt 31/12-01/01)
chạy `content_preview`, xem `<id>_anh_goc.jpg` và ghi ảnh đẹp hơn cho mẫu mới (xanh lá, hồng 550K, đỏ, đỏ cherry, navy...).
Mỗi mẫu một kiểu, chung khung (người dùng 23/12 "mỗi mẫu làm mỗi kiểu khác nhau nhưng vẫn giữ format chung"):
LuxeReel có 5 kiểu dựng `variant` (thêm 3 cổ điển EB Garamond nghiêng, cảnh sau từ mờ nhoè sang nét; 4 hiện đại mềm Fraunces + Manrope, cảnh sau trượt từ phải), chọn theo ngày đăng (`ngày % 5`, Reels đăng lại lệch 1 để khác Reels mẫu mới cùng
ngày): 0 tạp chí (Playfair, hoà tan, cảnh kết ảnh in viền kem), 1 thanh lịch (Cormorant nghiêng, cảnh sau trượt nhẹ lên,
cảnh kết tràn ảnh, chữ trên dải tối), 2 tối giản (chữ không chân in hoa giãn, cảnh sau thu từ gần về, cảnh kết nền kem
kiểu catalog). Ép kiểu cho 1 bài: `reel_fixes.json` thêm `"variant": 0|1|2`. Caption: kiểu hook xoay vòng
(`HOOK_STYLES`), góc mô tả phần 2 xoay vòng (`DETAIL_ANGLES`), AI được xem đoạn chốt 4 bài gần nhất để đổi cách nói.
Bài bộ sưu tập (content_plan.json): `"lookbook"` = ảnh trang lookbook nền kem tới 9 mẫu (LookbookCard.tsx, tên + giá
từng mẫu, chung giá thì ghi ở `footer`), kèm `photos` ảnh thật; `"reel"` = Reels bộ sưu tập 15-20 giây (cảnh mở đầu cận
ảnh `hero` + câu hỏi, mỗi cảnh một mẫu kèm `label`, cảnh giá nếu có `price`, cảnh kết ảnh `end`), hẹn lúc `time` như
bài nội dung, lưu bản TikTok trên Drive. Mục ảnh không ghi `image` thì lấy ảnh gốc đầu tiên của thư mục.
`content_preview` dựng trước 10 ngày tới (Reels thành `<id>.mp4`) kèm `<id>_anh_goc.jpg` để chọn ảnh đẹp hơn.
Mẫu đã bán: người dùng 23/12 "chưa có mẫu nào đã bán, bạn cứ tận dụng làm nội dung, khi nào có mẫu đã bán tôi sẽ cập nhật"; không cần hỏi lại mỗi lần, chỉ bỏ mẫu khỏi bài bộ sưu tập khi người dùng báo đã bán (marked_done chỉ là đã đăng, không phải đã bán).
Thử kiểu khác cho riêng một bài: `reel_fixes.json` thêm `"layout": "frame"` / `"luxe"`. Kiểu cũ: `reel_layout: frame` (`FrameReel.tsx`).
Gợi ý quay cho người dùng (ảnh hưởng nhiều nhất): quay dọc cạnh cửa sổ, nền vải trơn, mỗi cảnh 3–5 giây cầm máy chậm và
vững (xoay quanh túi, kéo khoá, nhấc quai, cận mũi len), 1–2 cảnh đeo trên vai/cầm tay, đoạn gói đơn giữ tiếng thật.
Giờ đăng (config `publish_times`): ảnh 11:30, Reels 20:00 (dự phòng 18:00), bài nội dung 17:00.
Tin (Story): workflow riêng `fb-story.yml` (`story.py`) chạy 15 phút/lần 11:03–22:48 VN, mỗi bài vừa lên (ảnh,
nội dung, Reels) có 1 tin (Reels → tin video, bài → ảnh đầu); ghi ở `stories.json`; đăng tay: dispatch workflow
`fb-story.yml` (input `hours`). API không hẹn giờ tin, không gắn link. Người gọi chính: Apps Script bản 3 (`caiLichTin`,
mỗi 10 phút trong 35 phút sau giờ đăng); dự phòng: scheduled task Claude 12:50/17:50/20:50; cron GitHub hay bị bỏ.

## Sửa bài đã hẹn (chưa lên Page)

- Ảnh / caption bài ảnh / caption nhóm: ghi `fb_autopost/photo_fixes.json`
  `{"<folder_id>": {"drop_images": [...], "caption": "...", "group_caption": "..."}}` → tool `fix_photo_posts`
  (đăng bản mới, kiểm tra, xoá bản cũ).
- Reels: `fb_autopost/reel_fixes.json` `{"<folder_id>": {"hook", "beats", "cta", "moments", "post": false}}` →
  tool `fix_reels`; xem `preview-output/reels.mp4` rồi đặt `"post": true` và chạy lại để thay Reels.
  `"pop": "IMG_xxxx"` (Reels từ video quay) = ảnh riêng cho cảnh mở đầu nổi lên (ảnh cuối vẫn là ảnh đầu của `images`), `"pop": "none"` = bỏ
  cảnh nổi lên. Dùng khi ảnh bìa có khăn/giấy trắng trong lòng quai mà tách nền không bỏ được (túi nâu 03/01).
  Giữ nguyên `images` và `moments` như bản cũ thì thứ tự cảnh giữa không đổi, chữ `beats` dễ khớp cảnh.
  Mẫu không có video quay thì `fix_reels` dựng lại từ ảnh (kiểu story, cảnh mở đầu nổi lên làm lại bằng code mới).
- Sửa caption bài đã đăng: `caption_updates.json` → tool `update_captions`.

## Kho nền

- Nền AI: `fb_autopost/kho_nen/<bag|hat_flat|hat>/<mùa>/` + `index.json`; dùng nền ít dùng nhất, tránh 6 nền gần nhất.
- Nón của shop chụp từ trên xuống → loại `hat_flat` (nền flat-lay). Nền `hat/` (chụp ngang) chỉ dùng khi
  config `"hat_view": "front"`. Ảnh ghép AI không soát được thì không đăng.
- Ảnh ghép nền là ảnh bìa (`"scene_first": true`, người dùng chọn 15/12). Dựng lại đúng ảnh ghép đã duyệt:
  photo_fixes.json `"scene_bg": "ai:<file trong kho>"` (không hỏi AI lại), `"images"` để đổi thứ tự ảnh.
- Làm lại ảnh ghép/ảnh nền trơn của bài đang hẹn: photo_fixes.json `"regenerate": true, "post": false` → xem
  preview-output/anh_*.jpg → đặt `"post": true` chạy lại.
- Nền chụp thật (ưu tiên hơn): thư mục Drive "Kho nền" (1dt__HXQe3CSOUaWWGw_R4P63qPSAi5Q_); tên có "noel"/"tết"
  là nền theo mùa.
- Mỗi lượt thường vẽ thêm tối đa 3 nền đến khi đủ 8/loại; tool `fill_backgrounds` vẽ nhiều hơn (FILL_BUDGET)
  và lưu ảnh tổng hợp `preview-output/kho_nen.jpg` để duyệt. Nền có cốc/hộp quà ở giữa khung → xoá file.
- Nền lẫn món hàng khác (nón cói, túi, giỏ) kể cả ở góc ảnh → xoá file (`git rm`). Từ 16/12 bước soát ảnh
  ghép có `other_product`: gặp là bỏ cả nền, thử nền khác. Vẫn phải tự xem ảnh bìa trước giờ đăng.

## Drive

Thư mục gốc 1elgckYJg6xup25YIJuWxya3yE6Qwjdnq; mẫu đặt tên "Tên - Giá" (vd "Nón đỏ phối viền đen - 300K").
Nón 1dBGK_yrXfaoSIhscAbH9bP9g_BAMjKwt, Túi xách 1A0ZDKBf7OvP9U6JoeHCJPmlh3Y-NkxW1,
Video 1bzQtOAjwRf0mPJucRNyvtvkS5VLuYMK_ (bot ghi video TikTok vào đây; Apps Script bản 2 chia thư mục con
"<ngày Reels> <tên mẫu>", "... - đăng lại", "Đã qua", "Ảnh và video thử"; mỗi lượt chạy tự sắp xếp, tool
`tidy_videos` chạy tay; video bị thay → "Ảnh và video thử/Bản cũ"). Dựng lại Reels đăng lại đang hẹn:
`repost_fixes.json` + tool `fix_reposts`. Container không tải được file Drive:
mọi việc cần ảnh/video gốc phải chạy trong GitHub Actions.

## Lệnh

```bash
R=repos/trung1159/tr_test
# chạy lượt thường / một tool
gh api $R/actions/workflows/fb-daily-post.yml/dispatches -X POST -f ref=main -f "inputs[tool]=none"
gh api "$R/actions/workflows/fb-daily-post.yml/runs?per_page=1" --jq '.workflow_runs[0] | "\(.id) \(.status)"'
# log (chỉ có sau khi chạy xong)
j=$(gh api $R/actions/runs/$RUN/jobs --jq '.jobs[0].id'); gh api $R/actions/jobs/$j/logs | sed 's/^[^ ]* //'
# bản xem trước
git fetch origin preview-output && git show FETCH_HEAD:caption.md
```

Tool: none, check_schedule, stats, tiktok (bản TikTok nhịp nhanh + ảnh lướt), fix_photo_posts, fix_reels, update_captions, fill_backgrounds, ai_test,
clip_test, scene_test, studio_test, remotion_test, schedule_all, remake_reels, repost_today, shift_reposts,
content_schedule, content_preview, refresh_content, publish_overdue, save_videos, schedule_test,
tidy_videos, fix_reposts, resave_tiktok, set_covers (ảnh bìa cho Reels đang hẹn; Reels mới tự có ảnh bìa),
scene_set (việc riêng: bộ ảnh ghép nền Noel/Tết/thường ngày mọi mẫu theo scene_set.json, duyệt rồi đưa lên Drive "Kho nền/Ảnh nền").
week_check (in chỉ tiêu tuần: bài đã lên/đã hẹn/sắp làm từng ngày, Tin; không đăng gì).
catalog (bảng mẫu gửi khách: trang lookbook tối đa 6 mẫu/trang, chia đều mọi mẫu đang bán kèm giá, túi riêng nón riêng, lưu Drive Video/Bảng mẫu gửi khách; lượt hằng ngày tự làm lại mỗi 7 ngày; ảnh đại diện chọn tay ở config `lead_images`), engage (bình luận khách chưa trả lời: nháp, hoặc tự trả lời nếu `engage.auto_reply`), fb_access (quyền token, tên
người dùng Page, đọc/trả lời bình luận, nhắn riêng; chỉ đọc).
Chỉ `gh api` (REST) dùng được; `gh pr`/GraphQL bị chặn.

Lượt tự động: GitHub chỉ chạy được khoảng 1/6 lượt hẹn giờ, nên Apps Script (bản 4) gọi thêm fb-daily-post với
`inputs[auto]=true` lúc 06:30 và 22:00 (chạy như lượt hẹn giờ: hẹn bài nội dung, cập nhật sổ; 22:00 làm mẫu ngày mai
nếu buổi sáng chưa làm). Mẫu ngày D chỉ được làm từ 07:05 ngày D−1, nên lượt 06:30 không đụng việc buổi sáng.
Buổi sáng nếu lượt `none` báo mẫu đã làm rồi thì đọc log lượt tự động trước đó (bản xem trước vẫn ở preview-output).

## Git

Làm trên nhánh `claude/facebook-auto-post-tool-rx0tab`, đưa vào main qua PR:

```bash
git fetch -q origin main && git stash -q -u && git checkout -q -B claude/facebook-auto-post-tool-rx0tab origin/main && git stash pop -q
git add <file> && git commit -m "..."   # kèm dòng Co-Authored-By / Claude-Session theo hướng dẫn phiên
git push -q -f origin claude/facebook-auto-post-tool-rx0tab
n=$(gh api repos/trung1159/tr_test/pulls -X POST -f title="..." -f head=claude/facebook-auto-post-tool-rx0tab -f base=main -f body="..." --jq .number)
# đợi CI "Kiểm tra code" (ci.yml: cú pháp, pytest fb_autopost/tests, tsc) xanh rồi mới merge; đỏ thì sửa, không merge
sha=$(git rev-parse HEAD); for i in $(seq 60); do s=$(gh api repos/trung1159/tr_test/commits/$sha/check-runs \
  --jq '[.check_runs[]|select(.name=="check")][0]|"\(.status) \(.conclusion)"'); [ "${s%% *}" = completed ] && break; sleep 10; done; echo "CI: $s"
gh api repos/trung1159/tr_test/pulls/$n/merge -X PUT --jq .merged   # chỉ khi CI: completed success; 405 thì đợi vài giây thử lại
git pull -q origin main && git push -q origin claude/facebook-auto-post-tool-rx0tab
```

Bot tự commit `posted.json`, `caption_nhom.md`, `bao_cao.md`, `kho_nen/` vào main sau mỗi lượt: luôn `git pull`
trước khi sửa các file đó.

## Bài học đã gặp

- **Ứng dụng Meta phải ở chế độ đã đăng (Live)**: ứng dụng "PHỤ KIỆN LENS HANDMADE" (mã 1929867298424416) ở chế độ
  phát triển tới 30/12 nên mọi bài đăng qua API chỉ quản trị viên thấy (bài ảnh tiếp cận đúng 1 người, người theo dõi
  vào Page không thấy bài). Người dùng bấm "Đăng" trong developers.facebook.com ngày 30/12, bài cũ hiện lại hết. Tool
  `fb_access` in dòng "Mở bài không đăng nhập: ... thấy nội dung bài: CÓ/KHÔNG"; KHÔNG → kiểm tra chế độ ứng dụng
  trước. Link chính sách quyền riêng tư của ứng dụng là `fb_autopost/chinh_sach_rieng_tu.md` trên GitHub: không xoá,
  không đổi tên file này.

- GitHub đôi khi trả 500 khi dispatch (`unexpected end of JSON input`): đợi 20–90 giây rồi thử lại, xem bằng `gh api -i`.
- Mỗi lượt chạy giới hạn 90 phút (bước tạo bài 60 phút; schedule_all/remake_reels/save_videos dài hơn).
- Model Google quá tải 2 lần trong 1 lượt thì bị bỏ qua cho các bước sau (`gemini_quota.BUSY`).
- check_schedule: in giờ lên thật + link bài đã đăng, lưu ảnh bài hẹn hôm nay/mai (`da_hen_*`), nhận ra Reels trong
  danh sách hẹn giờ (chỉ báo "!!! bài KHÔNG có trong sổ" khi lạ thật), in hạn token Facebook; còn dưới 21 ngày thì
  mọi lượt chạy và bao_cao.md đều cảnh báo.

- Tên ảnh trong posted.json là `.jpg` còn Drive giữ HEIC gốc: so khớp theo tên không đuôi.
- Thay Reels phải ghi lại `caption_nhom.md` (link Reels cũ sẽ chết).
- Ảnh tách nền (rembg) có thể mất vành nón: luôn xem ảnh ghép cỡ lớn trước khi duyệt.
- Báo cáo `bao_cao.md`: bài ảnh gần như chỉ tới người đã theo dõi Page; xem mục "Người theo dõi Page" để biết
  Page có lớn lên không. Reels xem TB 1–7 giây → 1–2 giây đầu quyết định.
