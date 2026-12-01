# SWEET — Playful Editorial Pâtisserie (Since 2026)

> *"A little sweetness, a little happiness."*

Website giới thiệu thực đơn bánh ngọt thủ công và phối thử vị bánh tương tác của thương hiệu **SWEET** tại `58 Đ. Đồng Nai, Cư xá Bắc Hải, Hòa Hưng, Hồ Chí Minh`, sẵn sàng đẩy lên **GitHub** và vận hành trực tiếp trên **Vercel**.

---

## 1. Tuân thủ quy định pháp luật TMĐT (Nghị định 85/2021/NĐ-CP)

Theo **Khoản 9 Điều 1 Nghị định 85/2021/NĐ-CP** (sửa đổi Khoản 1 Điều 27 Nghị định 52/2013/NĐ-CP), nghĩa vụ thông báo website thương mại điện tử bán hàng với Bộ Công Thương **chỉ bắt buộc nếu website có chức năng đặt hàng trực tuyến**.

Để vận hành hợp pháp mà không phát sinh thủ tục thông báo Bộ Công Thương, website được thiết kế chuẩn mô hình **Giới thiệu sản phẩm & Liên hệ trực tiếp**:
- **Không** có giỏ hàng, thanh toán trực tuyến hay biểu mẫu tạo đơn / giao kết hợp đồng trên website.
- **Giữ trọn vẹn** hình ảnh bánh `.webp` thực tế tối ưu dung lượng, dấu chứng nhận **Best Seller** trên dòng Macaron, trang **404** riêng và toàn bộ **5 bộ phối vị / xem mẫu tương tác** để khách tính thử giá tham khảo tại tiệm, sao chép nhanh lựa chọn và liên hệ trực tiếp qua **Zalo (`zalo.me`)**, **Điện thoại (`tel:`)** hoặc ghé cửa hàng.
- Trang **Địa chỉ & Liên hệ (`/lien-he`)** tích hợp bản đồ tương tác miễn phí (OpenStreetMap + OSRM) giúp khách xem vị trí tiệm, mở Google Maps và đo thử quãng đường di chuyển tới cửa hàng.

---

## 2. Các tính năng cốt lõi

- **Design System chuẩn hóa**: Bảng màu (`#F8F5EF` Cream, `#171717` Ink, `#E9B9C2` Pink, `#F2D66D` Butter, `#B9DCCB` Mint, `#684638` Chocolate), Typography (`Fraunces` + `DM Sans`), Logo Wordmark `SWEET` + Hoa cúc trắng nhụy vàng + `SINCE 2026`, hiệu ứng cuộn mượt & tối ưu mobile.
- **100% Hình ảnh thực tế định dạng `.webp`**: Toàn bộ 23 ảnh sản phẩm và 15 mẫu Bento thật của tiệm đã được chuyển sang `.webp` sắc nét, giảm ~88% dung lượng tải trang.
- **5 Trải nghiệm xem & phối thử bánh chuyên biệt**:
  1. **Macaron Box — Hộp 6 cái (`54.000₫`)**: Khay hộp trực quan, chọn tối đa 3 vị chia đều `6` · `3/3` · `2/2/2`, gắn dấu **Best Seller**.
  2. **Macaron Mini — Hộp 150g (`90.000₫`)**: Cân điện tử tương tác từ `0g` lên `150g`, chia `150g` · `75g/75g` · `50g/50g/50g`, gắn dấu **Best Seller**.
  3. **Bento Cake (`80.000₫`)**: Xem 15 mẫu bánh thật của tiệm hoặc ướm thử ảnh mẫu & lời chúc trên bánh để nhắn Zalo cho tiệm.
  4. **Cannelé (`15.000₫ / cái`)**: Xem hương vị (`Truyền thống` / `Matcha`) và tính thử giá tham khảo theo số lượng.
  5. **Bánh Dứa (`12.000₫ / cái`)**: Xem thông tin bánh và liên hệ nhanh với cửa hàng.

---

## 3. Chạy dự án ở máy Local

```bash
cp .env.example .env.local
npm install
npm run dev
```

Mở `http://localhost:3000` (Trang chủ & Menu bánh) và `http://localhost:3000/lien-he` (Địa chỉ & Bản đồ tiệm).
