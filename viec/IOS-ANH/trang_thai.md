# IOS-ANH — trạng thái

## Giai đoạn A (Linux) — 12.12 22:00
- POS giả `--that viec/IOS-ANH/pos_that` trả nguyên byte các cửa công khai + 63 ảnh thật; khách mẫu hạng "Vàng" (bỏ hạng "TEST"), 120 điểm, ví 250.000đ, 2 voucher.
- Máy mẫu: giỏ trống, Kế hoạch 2 việc hôm nay. mac_nop.sh: màn 2 Menu mở hộp "Chọn nhóm món", màn 3 "Trà hoàng cúc hạ hoả", màn 6 Ưu đãi.
- Bài mới `thu_IOSANH.js` 13/13 xanh (đỏ 10/13 trên 138380f — `bang_chung_do.txt`). `npm test`: 28 đạt · 5 hỏng — 4 bài đỏ sẵn (đối chiếu ket-qua-mac)
  + thu_IOS5 B-KHOA (băm pos_gia.js của lượt Mac IOS-9 — phiếu bắt sửa pos_gia.js; xem Phát hiện).
- Tiếp: lượt Mac 1 (nop).

## Xem trước trên Linux (Chromium 390×844, cùng gói web cec6887, cùng POS giả --that) — trước lượt Mac
- 6 màn mở đúng, không lỗi trang: Trang chủ (thẻ Hạng Vàng 120 điểm, Kế hoạch "2 việc hôm nay", banner Học sinh giỏi, Thể trạng, Món mới có ảnh thật),
  Menu mở hộp "Chọn nhóm món" (6 nhóm ảnh thật + Món mới / Thẻ thành viên / Nạp tiền / Tất cả), Trà hoàng cúc hạ hoả (ảnh + mô tả + giá hạng + topping),
  Kết quả thể trạng, Kế hoạch (2 việc hôm nay), Ưu đãi (thẻ VÀNG, 120 điểm, 2 voucher, 250.000đ).

## Lượt Mac 1/2 — 365ae98 (`IOS-ANH [mac] nop — lượt 1/2`) — ĐẠT (mã thoát 0, 24 phút 40 giây)
- 12 ảnh: nhánh `ket-qua-mac` → `ket_qua/viec/IOS-ANH/365ae9892dcaf2eeb157ba9965fcb7a1275eab4e/anh/1206x2622/` và `ket_qua/viec/IOS-ANH/365ae9892dcaf2eeb157ba9965fcb7a1275eab4e/anh/1320x2868/`
  (1_trang_chu · 2_menu · 3_mon · 4_trac_nghiem · 5_ke_hoach · 6_uu_dai). PNG RGB 8 bit, đúng cỡ, 0,75–2,1 MB. Thanh trạng thái 9:41 pin đầy.
- C3 bản nộp + 6 bản hỏng: ĐẠT. POS giả nhận đủ lời gọi (`pos_gia_anh.log`: menu, hang, quan, toi, diem, voucher, don, ban-dang-chay + 76 lần tải ảnh thật).
- Máy tự xem 12 ảnh (2 cỡ giống nhau về nội dung):
  1. Trang chủ — đủ khối: lời chào, thẻ Hạng Vàng 120 điểm, Kế hoạch "2 việc hôm nay", banner Học sinh giỏi, Thể trạng Khí uất, Món mới ảnh thật; KHÔNG còn dòng chính sách giữa màn.
  2. Menu — hộp "Chọn nhóm món" đang mở: 6 nhóm ảnh thật + Món mới · Thẻ thành viên · Nạp tiền · Tất cả; nút nhóm "Trà đông y dưỡng thể".
  3. Trang món — Trà hoàng cúc hạ hoả: ảnh thật, mô tả, giá theo hạng (giá của bạn Vàng 24.000đ), Nghe giới thiệu, Thêm topping. Có cột "TEST" (Phát hiện 1).
  4. Kết quả thể trạng — Khí uất kèm Thấp nhiệt, có câu "chỉ nên xem là định hướng".
  5. Kế hoạch và Nhắc việc — lịch âm dương, 6 tiện ích, Sắp tới: Uống trà hoa cúc · Đi bộ 30 phút (hôm nay).
  6. Ưu đãi — thẻ VÀNG −4%, 120 điểm, 2 voucher, 250.000đ số dư ví, Chương trình Học sinh giỏi, Ví voucher.
- Không màn trắng, không lỗi → KHÔNG dùng lượt Mac 2.

## Phát hiện
1. **Hạng "TEST" hiện cho khách**: `hang.json` có hạng id 7 tên "TEST" (thẻ 2.000đ / tháng, đang bật). App web hiện cột giá "TEST" ở dòng giá hạng —
   Trang chủ (thẻ Món mới: "TEST 57.942") và Trang món ("TEST 24.975đ"). Có trong ảnh màn 1 và 3. Đề xuất: chủ quán tắt / xoá hạng TEST ở POS rồi chat lấy lại dữ liệu và chụp lại.
2. **Gói nạp "test 2k"** (trả 2.000đ vào 3.000đ) đang bật trong `goi-nap.json` → khách thấy ở Nạp tiền (không có trong 6 màn chụp).
3. **Tên quán ở `quan.json` là "TÚ QUÝ ĐƯỜNG"** (chữ "TÚ", không phải "TỨ") — hiện ở trang liên hệ / Về Tứ Quý Đường (không có trong 6 màn chụp).
4. Menu thật: chỉ 2 / 49 món có mô tả (Trà hoàng cúc hạ hoả, Hồng Tân Sinh) → màn 3 chọn món có mô tả đầu tiên của nhóm đầu ("Trà hoàng cúc hạ hoả", không phải món đứng đầu nhóm).
   Tên món có lỗi gõ: "Trà lạc thần Artiso (giảm mở máu)" (mỡ?), "Trà mai khôi hoa (giải uất, giảm căng thẳng," (thiếu ngoặc đóng).
5. **Kiểu Menu Highlands nằm ở kho nội dung**, không ở POS `/api/kh` (App web cec6887 `src/pages/Menu.jsx:52`, mặc định tắt `src/noiDung/nd/menu.js:66`).
   Dữ liệu chat lấy chưa có `/api/nd/ban-dang-chay` → POS giả `--that` chỉ bật `menu.kieuHL`; chữ / ảnh chủ quán đã sửa ở /admin (nếu có) KHÔNG có trong ảnh.
   Đề xuất: chat thêm `/api/nd/ban-dang-chay` vào `menu_that.yml` → lưu `viec/IOS-ANH/pos_that/nd/ban-dang-chay.json` — POS giả tự trả nguyên tệp, không phải sửa mã.
6. `npm test` đỏ thêm thu_IOS5 **B-KHOA** (băm `cong_cu/pos_gia.js` khoá theo lượt Mac 6 của IOS-9). Phiếu A1 bắt sửa `pos_gia.js` nên không tránh được; máy
   KHÔNG tự bỏ khoá của phiếu khác. Phần Ví (`/api/kh/the-vi`) không đổi. Chat quyết: cập nhật băm hoặc bỏ dòng pos_gia.js như IOS-6 đã làm.

## Báo cáo cuối — IOS-ANH
1. Đã làm: POS giả `--that` (nguyên byte cửa công khai + ảnh thật), khách mẫu khớp hạng thật, máy mẫu (giỏ trống, 2 việc hôm nay), 6 màn mới (Menu mở "Chọn nhóm món", Ưu đãi).
2. Tệp đổi: `cong_cu/pos_gia.js`, `cong_cu/anh_app_store/{menu,hat_giong}.js`, `ci/mac_nop.sh`, `cong_cu/thu_IOSANH.js` (mới), `cong_cu/thu_IOS3.js` / `thu_IOS4.js` (sửa nhỏ theo tên màn mới).
3. Bài thử: thu_IOSANH 13/13 xanh, đỏ 10/13 trên 138380f (`bang_chung_do.txt`). `npm test` 28 đạt · 5 hỏng (4 đỏ sẵn đối chiếu ket-qua-mac + thu_IOS5 B-KHOA — Phát hiện 6).
4. Lượt Mac: 1/2 dùng (365ae98 ĐẠT); lượt 2 không cần.
5. Ảnh: `ket-qua-mac` → `ket_qua/viec/IOS-ANH/365ae9892dcaf2eeb157ba9965fcb7a1275eab4e/anh/`.
6. Câu hỏi: không có câu chặn việc. Phát hiện: 6 mục ở trên (hạng TEST hiện cho khách, gói nạp "test 2k", tên quán "TÚ", kho nội dung chưa chụp, lỗi gõ tên món, băm IOS-9).
7. Chưa làm: không /ra-soat (phiếu: chat duyệt bằng mắt cùng chủ quán).

**Ảnh hưởng tới POS / App KH: không.** Lệnh ra ngoài kho này: `git clone --depth 1` + `git fetch` (chỉ đọc) APP-KH ở cec6887; `bash ci/lay_goi_web.sh` (fetch đọc APP-KH,
dựng gói web với POS giả localhost:8790 để xem trước trên Linux). Không gọi POS thật, không SĐT khách thật.
