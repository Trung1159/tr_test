# Tăng đơn hàng: việc cần làm một lần và thói quen mỗi ngày

Tình hình 23/12/2026 (bao_cao.md): Page có 1 người theo dõi, bài ảnh tới khoảng 1 người, Reels 4-7 lượt xem và
người xem rời đi sau 1-4 giây. Page mới thì bài trên Page gần như chỉ tới người đã theo dõi; người mua mới đến từ
Reels, nhóm, trang cá nhân và Marketplace. Thứ tự ưu tiên: (1) đưa bài tới nhiều người hơn, (2) khách quan tâm thì
nhắn được ngay và được trả lời trong vài phút, (3) đo xem bài nào kéo được khách để làm thêm kiểu đó.

## 1. Hồ sơ Page (làm 1 lần, khoảng 10 phút, trên điện thoại hoặc máy tính)

- **Tên người dùng (username)**: Page chưa có. Vào Page > Cài đặt > Tên người dùng, đặt kiểu `phukienlen.handmade`.
  Có tên này thì có link chat thẳng `m.me/phukienlen.handmade` để dán vào nhóm, Zalo, TikTok.
- **Phần giới thiệu** (đang trống). Dán:
  `Túi và nón len móc tay, có sẵn tại TP.HCM. Giao trong ngày nội thành. Nhắn Page hoặc Zalo 0393682903.`
- **Nút hành động** trên Page: chọn "Gửi tin nhắn".
- **Ảnh bìa**: dùng ảnh lookbook "Túi len nắp lon" (bài 27/12) để người ghé Page thấy ngay các màu và giá.
- **Ghim bài**: sau khi bài lookbook 27/12 lên, bấm ... > Ghim lên đầu trang. Người từ nhóm bấm vào Page sẽ thấy
  bảng màu và giá trước tiên. Facebook không cho tool ghim bài qua API nên việc này cần làm tay.

## 2. Hộp thư tự động (Meta Business Suite > Hộp thư > Tự động hoá)

Không cần tool, Facebook tự gửi. Khách nhận được câu trả lời ngay cả khi bạn đang bận.

**Trả lời nhanh** (gửi khi khách nhắn lần đầu):
```text
Chào bạn, shop đã nhận tin nhắn 🧶 Bạn gửi shop ảnh mẫu bạn thích (chụp màn hình bài đăng cũng được), shop báo giá và tình trạng hàng ngay nha. Cần gấp thì nhắn Zalo 0393682903.
```

**Câu hỏi thường gặp** (khách bấm là được trả lời):
| Câu hỏi | Câu trả lời |
|---|---|
| Mẫu này còn không shop? | Dạ bạn gửi shop ảnh mẫu bạn xem nhé, hàng trên Page là hàng có sẵn, shop kiểm tra và báo bạn ngay. |
| Giá bao nhiêu vậy shop? | Dạ giá ghi trong từng bài đăng, nón len 300K, túi len tuỳ mẫu. Bạn gửi ảnh mẫu để shop báo đúng giá nha. |
| Shop giao hàng thế nào? | Dạ shop giao trong ngày nội thành TP.HCM. Bạn gửi địa chỉ để shop báo phí và giờ giao nha. |
| Shop có làm theo màu riêng không? | Dạ có, shop nhận làm theo yêu cầu, màu và kiểu bạn chọn, thường xong trong khoảng 3-5 ngày. Bạn gửi ảnh hoặc kể ý tưởng, shop tư vấn nha. |
| Xem thêm mẫu ở đâu? | Dạ bạn xem bài ghim đầu trang Page có đủ các màu và giá, hoặc nhắn shop gửi bảng mẫu nha. |

**Tin nhắn vắng mặt** (ngoài giờ):
```text
Shop đang tạm nghỉ, sáng mai shop trả lời bạn sớm nhất nha. Bạn cứ để lại ảnh mẫu và địa chỉ giao hàng 🧶
```

**Bình luận thành tin nhắn** (comment to message, trên máy tính): từ khoá `giá, gia, bao nhiêu, bn, còn, ib, inbox, mua`.
Tin nhắn riêng gửi khách:
```text
Chào bạn, shop gửi thông tin mẫu bạn vừa hỏi nha: hàng có sẵn, giao trong ngày nội thành TP.HCM. Bạn nhắn tên mẫu hoặc gửi ảnh, shop báo giá và gửi thêm ảnh thật ngay.
```

**Trả lời trong 5-10 phút**: đơn trên Facebook thường chốt ngay sau khi khách hỏi. Bật thông báo của ứng dụng
Meta Business Suite trên điện thoại.

## 3. Cho tool tự trả lời bình luận (cần token mới, làm khi rảnh)

Tool đã có `engage.py`: tìm bình luận khách chưa được trả lời, đoán ý (giá, còn hàng, giao hàng, đặt riêng, khen) và
soạn câu trả lời chỉ dùng thông tin shop đã xác nhận. Hiện token thiếu 2 quyền nên tool chỉ soạn nháp (in trong báo
cáo buổi sáng). Muốn tool tự trả lời và nhắn riêng cho khách:
1. Mở Graph API Explorer, chọn app đang dùng cho token cũ.
2. Thêm quyền: `pages_manage_engagement`, `pages_messaging` (giữ các quyền cũ: `pages_manage_posts`,
   `pages_read_engagement`, `pages_read_user_content`, `pages_show_list`, `read_insights`).
3. Tạo token người dùng, đổi sang token dài hạn (Access Token Debugger > Extend), rồi gọi `me/accounts` lấy token
   của Page. Token Page lấy từ token người dùng dài hạn là loại không hết hạn.
4. Dán token Page mới vào GitHub > Settings > Secrets > `FB_PAGE_ACCESS_TOKEN`. Không dán token vào chat.
5. Báo Claude chạy `fb_access` để kiểm tra, rồi bật `engage.auto_reply` trong config.json.

## 4. Mỗi ngày (khoảng 10 phút)

Mỗi mẫu có 3 bản chữ trong `caption_nhom.md` (đăng cùng một đoạn vào nhiều nhóm dễ bị Facebook coi là spam):
1. Sau giờ Reels lên Page: chia sẻ Reels lên trang cá nhân và 1-2 nhóm handmade (bản 1).
2. 1-2 nhóm mua bán TP.HCM (bản 2), đọc nội quy nhóm trước.
3. Marketplace: Bán > Mặt hàng, dùng tiêu đề, giá, mô tả bản 3, ảnh lấy từ bài trên Page, vị trí quận của bạn.
4. TikTok: đăng video và caption trong thư mục Video trên Drive của ngày đó. Tài khoản mới trên TikTok vẫn được đề
   xuất cho người chưa theo dõi, nên đăng đều mỗi ngày quan trọng hơn đăng nhiều một lúc.

**Bảng mẫu gửi khách**: mỗi tuần tool làm lại các trang ảnh có mọi mẫu đang bán kèm giá (túi riêng, nón riêng), lưu
trong Drive, thư mục Video/Bảng mẫu gửi khách. Khách hỏi "shop có mẫu nào" thì gửi luôn các ảnh này trong Messenger.

## 5. Đo và làm theo số liệu

`bao_cao.md` có thêm cột "% video được xem" cho từng Reels và mục "Reels giữ chân người xem tốt nhất" (kèm giây mà
một nửa số người xem kỹ đã rời đi). Dưới 30% nghĩa là người xem lướt đi sớm, câu mở đầu chưa giữ được người lướt. Reels đứng đầu nên đăng lại, hoặc nếu có ngân sách thì chạy thử
quảng cáo mục tiêu Tin nhắn (đưa khách vào Messenger), ngân sách nhỏ trong 3-5 ngày, chỉ TP.HCM, rồi xem số cuộc trò
chuyện và số đơn trước khi tăng tiền.

## 6. Nội dung bạn có thể góp thêm (không bắt buộc)

Intro Reels đã được tool dựng bằng code từ ảnh (sản phẩm tách nền nổi lên), không cần quay. Nếu sau này
muốn thử thêm thì có thể góp:

- Video có người: cầm túi, đeo lên vai, đội nón soi gương. Reels có người trong 3 giây đầu thường giữ chân tốt hơn.
- Video gói đơn, video móc len (cận tay và sợi len): kiểu hậu trường được xem nhiều với shop nhỏ.
- Ảnh hoặc tin nhắn khách khen (xin phép khách, che tên): làm bài "khách nói gì".
Bỏ vào thư mục của mẫu trên Drive, tool tự dùng video quay cho Reels.
