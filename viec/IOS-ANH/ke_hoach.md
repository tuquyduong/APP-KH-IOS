# IOS-ANH — kế hoạch (máy, 12.12.2026 ~22:10)

Làm thẳng, không chờ duyệt (phiếu: Opus). Thứ tự A1 → A5 → lượt Mac 1 → xem 12 ảnh → (sửa → lượt Mac 2).

## Cách làm + lý do (câu kỹ thuật trong Phạm vi — chọn ít dòng, an toàn)
- A1 `cong_cu/pos_gia.js --that <thư mục>`: đọc tệp lúc gọi (chat lấy lại dữ liệu → không sửa mã). Cửa `/api/kh/<cửa>` ↔ `api/<cửa>.json`; ảnh ↔ `tep/<đường dẫn>`;
  chặn `../` (đường dẫn phải nằm trong thư mục). Loại ảnh theo byte đầu (jpeg / png / webp). Cửa khác: như `--anh` cũ.
- A2 khách mẫu (chỉ khi `--that`): hạng = hạng `thu_bac` cao thứ hai sau khi bỏ mọi hạng tên có chữ "test" (dữ liệu hôm nay: "Vàng", id 6); 120 điểm, ví 250.000đ,
  2 voucher mẫu (giảm 10% · giảm 20.000đ đơn từ 100.000đ, hạn 31.01.2027), không đơn, `dong_y_phien_ban: 2` = `PHIEN_BAN_CHINH_SACH` App web cec6887
  (`src/chinhSach.js:6`) → không bật màn hỏi đồng ý. Giá món KHÔNG đụng: App web tự tính từ menu thật (`gia_hang` theo hạng).
- **Kiểu Menu Highlands** (hộp "Chọn nhóm món"): đọc App web cec6887 — `src/pages/Menu.jsx:52` `ndHien('menu.kieuHL')`, mặc định TẮT (`src/noiDung/nd/menu.js:66`),
  bật ở kho nội dung `/api/nd/ban-dang-chay` (chủ quán chọn ở /admin). Dữ liệu chat lấy KHÔNG có kho nội dung → POS giả `--that`: có tệp `nd/ban-dang-chay.json`
  thì trả nguyên tệp; chưa có thì chỉ bật `menu.kieuHL` (mọi chữ khác = mặc định App). Ghi ở Phát hiện.
- A3 `hat_giong.js --that`: giỏ `[]`, bỏ `kh_menu` đã nhớ, `kh_kehoach` 2 việc ngày hôm nay (ngày tính trong máy lúc mở App, giờ VN), không nhắc (không xin quyền).
  Thêm cách bấm hộ `css:<bộ chọn>` — nút chọn nhóm mang TÊN nhóm (đổi theo dữ liệu) nên bấm theo lớp `.hl-chon` chắc hơn bấm theo chữ.
- A4 `ci/mac_nop.sh`: có `viec/IOS-ANH/pos_that/api` → POS giả `--anh --that`, màn 2 `menu` + bấm `css:.hl-chon`, màn 3 từ `menu.js --that` (món đầu nhóm đầu
  có ảnh + mô tả → hôm nay "Trà hoàng cúc hạ hoả"), màn 6 `6_uu_dai` → `/uudai`. Không có thư mục → như cũ.
- A5 `cong_cu/thu_IOSANH.js` (13 ca) — đỏ 10/13 trên 138380f (`bang_chung_do.txt`). Bài cũ sửa tối thiểu: thu_IOS3 (tên màn 6 của mac_nop.sh), thu_IOS4 (dòng màn 2 có bấm nút).
