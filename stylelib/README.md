# TuNnD Style Library

Thư viện style dựng video (font, hiệu ứng chữ, chuyển cảnh, chuyển động máy, màu, SFX, nhạc, công thức edit)
dùng cho video Reels của Page. Bản này đã **lược bỏ toàn bộ phần của Lucas** (dán skin MacBook) và đổi chữ mẫu
sang sản phẩm len handmade của TuNnD.

```
stylelib/
├── style/              trang xem thư viện
│   ├── style.html      mở trong trình duyệt (cần thư mục style/clips/ từ Drive nằm cạnh để xem clip mẫu)
│   └── data.js         danh mục 1706 mục
└── remotion/           mã nguồn Remotion (dựng clip mẫu và video quảng cáo sản phẩm)
    ├── src/stylelab/   hiệu ứng (fx/more/extra.tsx), font (gfonts.ts, fonts.ts), danh mục items.json
    ├── src/promo/      10 kiểu video quảng cáo 30s + mau_tui_len.json (mẫu dữ liệu 1 sản phẩm)
    ├── stylelab/       gen_items.py (sinh items.json), render.mjs (dựng clip mẫu + data.js), fetch_mixkit.py
    └── promo/render.mjs  dựng video quảng cáo từ 1 file JSON
```

## Đã bỏ gì

| Bỏ | Lý do |
|---|---|
| `src/master/*` (IntroGlass, IntroPeel, JobClock, Timer, Signature, ProductCard…) và composition `Master` | Dây chuyền video "dán skin" riêng của Lucas, phụ thuộc bot Python của Lucas |
| 13 file JSON sản phẩm (Thule, Tomtoc, Inateck, Wiwu, balo, sleeve) | Sản phẩm của Lucas |
| `promo/gx_check.mjs`, `stylelab/prep_audio.py` | Công cụ kiểm tra/chuẩn bị âm thanh gắn với máy Mac và kho CapCut của Lucas |
| `node_modules/`, `public/` | Cài lại bằng `npm ci`; `public/` chứa ảnh/video sản phẩm Lucas |

Giữ lại `src/master/fonts.ts` (chuyển thành `src/stylelab/fonts.ts`) vì trang xem thử cần nó.
Mọi chữ "Lucas", "Lucas Skin", "dán skin MacBook"… trong danh mục và clip mẫu đổi thành TuNnD / túi len
(ví dụ "Lucas Skin" → "TuNnD Handmade", "Đẹp như chưa dán" → "Xinh từng mũi len"). Mã (id) của từng mục giữ nguyên
nên link tới clip mẫu không đổi.

> Clip mẫu `.mp4` đang có trên Drive được dựng từ trước nên **vẫn còn chữ và ảnh MacBook của Lucas** cho tới khi
> dựng lại (`node stylelab/render.mjs --force`, sau khi thay ảnh trong `public/stylelab/shots/` bằng ảnh len).

## Âm thanh

- Nhạc/SFX có mã `mk_…` lấy từ Mixkit (giấy phép miễn phí, dùng thương mại được) — tool đăng bài **chỉ dùng loại này**.
- Mục có mã số dài (nhạc `m_…`, SFX `x_…`, mô tả "thư viện CapCut") chỉ được phép dùng **bên trong CapCut**;
  đăng thẳng lên Facebook dễ bị báo bản quyền. Giữ trong danh mục để tham khảo, không dùng cho video tự động.

## Dựng thử (máy có Node 20+)

Cần chép thư mục `remotion/public/stylelab/` (audio, mixkit, shots, audio.json) từ Drive vào `stylelib/remotion/public/`.

```bash
cd stylelib/remotion
npm ci
npm run dev                                  # Remotion Studio
python3 stylelab/gen_items.py                # sinh lại src/stylelab/items.json sau khi sửa danh mục
node stylelab/render.mjs --data              # ghi lại ../style/data.js
```

Video quảng cáo 1 sản phẩm: chép `src/promo/mau_tui_len.json` thành `<tên>.json`, sửa chữ/giá, đặt ảnh
`1.jpg…5.jpg`, `bg.mp4`, `music.mp3` vào `public/promo/<tên>/`, rồi `node promo/render.mjs <tên>` (ra `out/promo/`).
Thêm `"style": "cabin"` (hoặc `cinema`, `impact`, `galaxy`, `bento`, `contour`, `editorial`, `kinetic`, `field`,
`showroom`) để đổi kiểu; mỗi kiểu cần thêm vài trường riêng, xem `type …Props` ở đầu file `.tsx` tương ứng.
