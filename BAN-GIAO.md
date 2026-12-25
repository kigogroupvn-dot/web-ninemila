# Bàn giao website Ninemila Việt Nam

Cập nhật: 25/12/2026. File này nằm trong kho GitHub `kigogroupvn-dot/web-ninemila` và có bản PDF ở `docs/ban-giao/ban-giao-web-ninemila.pdf`.

Đọc file này khi: mất tài khoản Claude, đổi người phụ trách, thuê lập trình viên mới, hoặc web gặp sự cố.

## 1. Website gồm những gì

| Thành phần | Ở đâu | Chủ sở hữu |
|---|---|---|
| Toàn bộ code, chữ, ảnh, lịch sử mọi lần sửa | Kho GitHub `kigogroupvn-dot/web-ninemila` | Công ty |
| Dựng lại web sau mỗi lần lưu | GitHub Actions (tab Actions của kho) | Công ty |
| Chạy web cho khách xem | GitHub Pages (miễn phí, không hết hạn) | Công ty |
| Tên miền ninemila.vn (hết hạn 25/12/2027) | Nhân Hòa (nhanhoa.com), DNS của Nhân Hòa | Công ty |
| Trang sửa nội dung | `<địa chỉ web>/admin` | Công ty |

- Website: https://ninemila.vn (link cũ kigogroupvn-dot.github.io/web-ninemila tự chuyển về)
- Trang sửa: https://ninemila.vn/admin
- Trang cài đặt mật khẩu sửa: https://ninemila.vn/admin/cai-dat
- Chi phí hằng tháng: 0đ. Chỉ trả tiền tên miền mỗi năm.

Web **không phụ thuộc vào Claude**. Claude chỉ là người dựng và sửa code. Mọi thứ nằm trong GitHub của công ty, web vẫn chạy bình thường dù không ai đụng vào.

## 2. Tài khoản bắt buộc phải giữ

Mất tài khoản GitHub mới là mất hết. Hãy cất các thông tin sau ở nơi sếp cũng truy cập được:

1. **Tài khoản GitHub `kigogroupvn-dot`**: email đăng nhập, mật khẩu, và **mã khôi phục 2 lớp (recovery codes)**. Tải mã khôi phục tại GitHub → Settings → Password and authentication → Recovery codes.
2. **Tài khoản Nhân Hòa** (nơi mua tên miền), nhớ **gia hạn trước 25/12/2027** và nộp **bản khai tên miền** có chữ ký số / dấu công ty. Quên gia hạn là mất tên miền.
3. **Mật khẩu chung để sửa web** (`/admin`).
4. **Chìa khóa GitHub dùng cho trang sửa** (tên "Sua web Ninemila" trong GitHub → Settings → Developer settings → Fine-grained tokens). Khi hết hạn hoặc lộ: xóa chìa khóa cũ, tạo chìa khóa mới rồi dán lại ở trang cài đặt.

## 3. Sửa nội dung hằng ngày (không cần Claude)

1. Mở `<địa chỉ web>/admin`, nhập mật khẩu chung. Mật khẩu không lưu trên máy, đóng tab là phải nhập lại.
2. **Sửa chữ:** bấm vào đoạn chữ, gõ lại, bấm ra ngoài.
3. **Đổi ảnh:** rê chuột lên ảnh, bấm nút cam **Đổi ảnh**, chọn ảnh, kéo/zoom cho chủ thể nằm trong viền cam, bấm **Dùng ảnh này**.
4. **Giá và link mua:** bấm **Giá & link sản phẩm** trên thanh công cụ. Sửa ở đây thì giá đổi đồng bộ ở mọi nơi.
5. **Xem trên điện thoại** để kiểm tra trước khi lưu.
6. Bấm **Lưu lên web**. Khoảng 1–2 phút sau mọi người thấy bản mới.

**Không sửa được trên web** (cố ý, để mọi trang đồng bộ): đề mục, menu, chân trang, nút bấm, nhãn nhỏ, tên sản phẩm. Muốn đổi những phần này cần người kỹ thuật (mục 5).

Kích thước ảnh chuẩn cho từng vị trí: xem `docs/quy-chuan-anh.png`.

## 4. Tên miền (đã gắn ngày 25/12/2026)

Đã làm xong. Ghi lại để kiểm tra khi có sự cố hoặc khi chuyển nhà đăng ký:

1. Tên miền `ninemila.vn` mua ở Nhân Hòa (trang quản lý → Tên miền → nút **DNS Record**).
2. Bản ghi DNS đang dùng:
   - 4 bản ghi **A** cho `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - 1 bản ghi **CNAME** cho `www`: `kigogroupvn-dot.github.io`
3. Kho GitHub → Settings → Pages → Custom domain = `ninemila.vn`, đã bật **Enforce HTTPS** (chứng chỉ miễn phí, tự gia hạn).
4. File `.github/workflows/xem-thu.yml`: `PUBLIC_ORIGIN: https://ninemila.vn` (không còn chế độ ẩn Google).
5. Google Search Console: đã xác minh bằng bản ghi **TXT** `google-site-verification=…` ở Nhân Hòa (**không được xóa**) và đã gửi `https://ninemila.vn/sitemap.xml` (25/12/2026). Đăng nhập search.google.com/search-console bằng tài khoản Google của công ty để xem từ khóa, lượt hiển thị.

## 5. Dành cho lập trình viên (khi cần đổi giao diện)

**Công nghệ:** Astro 5 (web tĩnh), Node.js 20. Không có máy chủ, không có cơ sở dữ liệu.

**Chạy trên máy:**

```
git clone https://github.com/kigogroupvn-dot/web-ninemila.git
cd web-ninemila
npm ci
npm run dev        (xem tại http://localhost:4330)
```

**Cấu trúc chính:**

| Thư mục / file | Nội dung |
|---|---|
| `src/pages/` | Các trang: trang chủ, sản phẩm, về Ninemila, review, tips, hợp tác, chính sách… |
| `src/components/` | Phần dùng chung: menu, chân trang, thẻ sản phẩm, video… |
| `src/layouts/Base.astro` | Khung chung mọi trang, bảng chọn nơi mua, dữ liệu SEO |
| `src/data/san-pham.json` | 12 sản phẩm: tên, mô tả, giá, link, nội dung trang chi tiết, `kenhMua: "lien-he"` = đặt qua Zalo/Fanpage |
| `src/data/tips.json` | Bài viết Tips |
| `src/data/video.json` | Video review |
| `src/data/site.json` | Hotline, Zalo, email, fanpage, thông tin công ty |
| `src/data/sua.json` | **Những chỗ team đã sửa trên `/admin`** (chữ, ảnh, giá, link) |
| `public/` | Ảnh, video, logo; `public/img/sua/` = ảnh team tải lên |
| `public/sua/` | Chế độ sửa (`sua.js`, `sua.css`), trang cài đặt, chìa khóa đã mã hóa `khoa.json` |
| `tools/sua_build.mjs` | Sau khi build: đánh dấu chữ/ảnh sửa được và áp `sua.json` |
| `tools/base_path.mjs` | Chỉ dùng cho link xem thử (thư mục con `/web-ninemila`) |

**Quy trình dựng web** (tự chạy mỗi khi đẩy code lên nhánh `main`): `npm ci` → `astro build` → `node tools/sua_build.mjs` → `node tools/base_path.mjs` → đưa lên GitHub Pages.

**Lưu ý quan trọng khi sửa code:**

- Chữ team sửa được lưu theo **mã của nội dung gốc**. Nếu sửa câu gốc trong code mà câu đó đang có bản sửa trong `sua.json`, bản sửa sẽ mất tác dụng. Trước khi sửa chữ gốc: chép nội dung từ `sua.json` vào code rồi xóa dòng đó trong `sua.json`.
- Khi build, `sua_build.mjs` in cảnh báo nếu có chỗ sửa rơi vào phần bị khóa.
- Thêm sản phẩm: thêm một mục vào `san-pham.json` và ảnh `public/img/san/<id>-1.webp`, `-2.webp`…
- Thêm bài Tips: thêm một mục vào `tips.json` và ảnh trong `public/img/`.

## 6. Xử lý sự cố

| Sự cố | Cách xử lý |
|---|---|
| Bấm Lưu báo "Sai mật khẩu" | Kiểm tra lại mật khẩu; người quản lý có thể đặt lại ở `/admin/cai-dat` (mục Đổi mật khẩu) |
| Bấm Lưu báo "Chìa khóa hết hạn" | Tạo chìa khóa GitHub mới (quyền Contents: Read and write, chỉ kho web-ninemila), dán ở `/admin/cai-dat` mục 1 |
| Lưu xong nhưng web không đổi | Vào kho GitHub → tab **Actions**: lần chạy mới nhất có dấu đỏ là lỗi dựng web, mở ra xem lỗi hoặc gửi cho lập trình viên |
| Sửa nhầm, muốn quay lại bản cũ | Kho GitHub → Commits → chọn lần sửa trước đó → Revert (hoặc nhờ lập trình viên) |
| Web không vào được sau khi gắn tên miền | Kiểm tra lại bản ghi DNS ở mục 4 và gia hạn tên miền |

## 7. Tiếp tục với Claude (tài khoản mới hoặc máy mới)

1. Cài Claude Code, mở thư mục chứa kho `web-ninemila` (hoặc `git clone` về máy).
2. Nói với Claude: *"Đọc file BAN-GIAO.md rồi tiếp tục làm web Ninemila"*.
3. Claude sẽ đọc code, dữ liệu và lịch sử thay đổi trong GitHub để làm tiếp như trước.
