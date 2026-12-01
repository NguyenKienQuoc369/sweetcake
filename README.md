# SWEET — Playful Editorial Pâtisserie (Since 2026)

> *"A little sweetness, a little happiness."*

Website thương mại điện tử và tùy chỉnh bánh ngọt tương tác của thương hiệu **SWEET**, được thiết kế theo định hướng **Playful Editorial Pâtisserie** (Playful 55% · Editorial 35% · Handmade 10%), sẵn sàng đẩy lên **GitHub** và vận hành trực tiếp trên **Vercel**.

---

## 1. Các tính năng cốt lõi đã hoàn thiện

- **Design System chuẩn hóa**: Bảng màu (`#F8F5EF` Cream, `#171717` Ink, `#E9B9C2` Pink, `#F2D66D` Butter, `#B9DCCB` Mint, `#684638` Chocolate), Typography (`Fraunces` + `DM Sans`), Logo Wordmark `SWEET` + Hoa cúc trắng nhụy vàng + `SINCE 2026`, hỗ trợ `prefers-reduced-motion`.
- **100% Hình ảnh thực tế của SWEET**: Toàn bộ ảnh sản phẩm đều được chuẩn hóa từ kho ảnh thật của dự án (`public/images/products` và 15 mẫu Bento thật tại `public/images/bento`), tuyệt đối không dùng ảnh stock hoặc ảnh AI giả lập.
- **5 Trải nghiệm đặt bánh chuyên biệt**:
  1. **Macaron Box — Hộp 6 cái (`54.000₫`)**: Hộp bánh 3D trực quan, kéo thả hoặc chạm chọn tối đa 3 vị, tự động chia `6` · `3/3` · `2/2/2`, hỗ trợ đổi vị, đảo thứ tự và làm lại từ đầu.
  2. **Macaron Mini — Hộp 150g (`90.000₫`)**: Trải nghiệm cân điện tử tương tác từ `0g` lên `150g` với hiệu ứng nhún cân & kim đo, tự động chia `150g` · `75g/75g` · `50g/50g/50g`, có nút `MIX AGAIN`.
  3. **Bento Cake (`80.000₫`)**: Chọn từ gallery 15 mẫu bánh thật của tiệm hoặc tải ảnh mẫu tham khảo từ thiết bị (nén ảnh tự động, xem trước, thay đổi/xóa ảnh) kèm dòng chữ trên bánh & ghi chú trang trí.
  4. **Cannelé (`15.000₫ / cái`)**: Chọn 1 hoặc tối đa 2 hương vị (`Truyền thống` / `Matcha`) và tính tiền theo số lượng.
  5. **Bánh Dứa (`12.000₫ / cái`)**: Quy trình mua hàng tiêu chuẩn rõ ràng, nhanh gọn.
- **Giỏ hàng thông minh**: Bảo toàn đầy đủ cấu trúc tùy chỉnh của từng món và khôi phục nguyên vẹn lựa chọn cũ khi khách nhấn **Chỉnh sửa lựa chọn** từ giỏ hàng.
- **Chính sách Đặt hàng & Thanh toán khi nhận bánh**:
  - Loại bỏ hoàn toàn cổng thanh toán online, QR, thẻ, ví điện tử.
  - Đơn mới tạo mang trạng thái `PROCESSING`, gửi email biên nhận và hiển thị thông báo chuẩn xác: *"Bạn chưa cần thanh toán ngay. SWEET sẽ liên hệ với bạn để xác nhận đơn hàng. Bạn thanh toán trực tiếp khi nhận bánh nhé!"*
  - Admin gọi điện xác nhận xong nhấn chuyển sang `CONFIRMED` -> hệ thống tự động gửi email thông báo đơn đã được xác nhận.
- **Kiểm tra vùng giao hàng bằng OpenStreetMap + OSRM (Miễn phí 100%)**:
  - Gợi ý địa chỉ tại Việt Nam qua **OpenStreetMap Nominatim + Photon** và hỗ trợ chạm ghim trực tiếp trên bản đồ **Leaflet**.
  - Tính khoảng cách đường bộ thực tế từ `58 Đ. Đồng Nai, Cư xá Bắc Hải, Hòa Hưng, Hồ Chí Minh 700000, Việt Nam` qua **OSRM** so với giới hạn mặc định `20 km` (Admin có thể thay đổi trực tiếp trên `/admin` mà không cần sửa code).
  - Không bao giờ tự ước lượng khoảng cách giả hoặc tự động duyệt giao hàng khi API lỗi.

---

## 2. Kiến trúc Database linh hoạt (Chờ chốt nền tảng)

Vì nền tảng database chính thức chưa chốt, toàn bộ truy xuất dữ liệu được tách qua tầng **`SweetRepository`** ([src/lib/db/repository.ts](src/lib/db/repository.ts)):

1. **Chế độ mặc định (`DB_ADAPTER=auto`)**: Tự động lưu JSON tại `.data/sweet-patisserie-store.json` khi chạy local và `/tmp` + bộ nhớ ấm khi preview trên Vercel — chạy ngay lập tức không cần cài đặt DB.
2. **Sẵn sàng kết nối Supabase (`DB_ADAPTER=supabase`)**: Đã tích hợp sẵn `SupabaseRestRepository` qua HTTPS (không cần driver native trên Vercel), chỉ cần chạy [db/schema.sql](db/schema.sql) và điền `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`.
3. **Sẵn sàng cho Neon / Vercel Postgres / Railway**: Đã chuẩn bị sẵn schema chuẩn PostgreSQL tại [db/schema.sql](db/schema.sql) và Prisma schema tại [prisma/schema.prisma](prisma/schema.prisma).

---

## 3. Chạy dự án ở máy Local

```bash
cp .env.example .env.local
npm install
npm run dev
```

Mở `http://localhost:3000` (Trang khách hàng) và `http://localhost:3000/admin` (Quản trị viên — mã mặc định local: `sweet2026`).

---

## 4. Hướng dẫn đẩy lên GitHub & Triển khai trên Vercel

1. Tạo repository mới trên GitHub và đẩy mã nguồn lên:
   ```bash
   git remote add origin https://github.com/<username>/<repo-name>.git
   git push -u origin main
   ```
2. Đăng nhập **Vercel** -> **Add New Project** -> Import repository từ GitHub.
3. Trong mục **Environment Variables** trên Vercel, cấu hình:
   - `GOOGLE_MAPS_SERVER_API_KEY`: API Key của Google Cloud đã bật **Places API (New)** và **Routes API** (giới hạn quyền chỉ cho 2 API này).
   - `ADMIN_PASSCODE`: Mật khẩu mạnh cho trang `/admin`.
   - `RESEND_API_KEY` & `EMAIL_FROM`: (Khuyên dùng) Để gửi email thật cho khách hàng khi đặt đơn (`PROCESSING`) và xác nhận đơn (`CONFIRMED`).
   - Khi chốt nền tảng Database (ví dụ Supabase): thêm `DB_ADAPTER=supabase`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.
4. Nhấn **Deploy**.
