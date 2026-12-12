# IOS-ANH — 12 ảnh App Store giống HỆT App đang dùng (dữ liệu công khai thật của quán)

<!-- Chat iPhone soạn 12.12.2026 22:05 theo chủ quán 21:50: "Phần thông tin phải ở cuối trang. Phần nhóm phải có hình thật. Menu hiển thị vẫn chưa phải bản đang dùng".
     **Opus**, không chờ duyệt kế hoạch. Nhánh viec/IOS-ANH. Hạn: lượt Mac chụp ảnh đẩy trước 23:30 VN.
     Nguyên nhân (chat đã kiểm): POS giả --anh chỉ trả /menu rút gọn (không nhom_ds, o_co_dinh, gia_hang, moi, nhan, quang-cao…) → App web rơi về lưới nhóm biểu tượng chung,
     Trang chủ thiếu khối Bán chạy / Món mới nên dòng "Về Tứ Quý Đường & chính sách" nổi lên giữa màn. App web cec6887 ĐÃ có hộp "Chọn nhóm món" ảnh thật — chỉ thiếu dữ liệu. -->

## Dữ liệu có sẵn (chat lấy bằng .github/workflows/menu_that.yml — máy KHÔNG sửa)
- `viec/IOS-ANH/pos_that/api/<cửa>.json` = NGUYÊN byte POS thật trả cho các cửa công khai không token (`muc_luc.json` → `cua`): menu, quan, gio-vang, chuong-trinh,
  quang-cao, giao/cai-dat, hang, goi-nap, gift-card, gio-hoat-dong, ma-san-sale. (thong-bao/chung 404 ở POS thật → POS giả trả như POS giả hiện nay.)
- `viec/IOS-ANH/pos_that/tep/<đường dẫn>` = mọi ảnh các cửa trên trỏ tới (63 ảnh, đúng đường dẫn tương đối `/api/pos/...`). Không có ảnh ngoài.
- Chat có thể lấy lại dữ liệu (vd sau khi chủ quán đổi hạng) — mã máy phải đọc thư mục lúc chạy, không ghim nội dung.

## Nghiệm thu
- A1 `cong_cu/pos_gia.js` thêm chế độ `--that <thư mục>`: mọi `GET /api/kh/<cửa>` có tệp trong `api/` → trả NGUYÊN byte tệp (`application/json`), mọi `GET` trùng đường dẫn
  một tệp trong `tep/` → trả ảnh đúng loại (jpeg / png / webp theo byte đầu). Không gọi mạng ngoài. Cửa khác giữ hành vi POS giả hiện có.
- A2 Cửa cần đăng nhập (đọc `src/api.js` App web cec6887 + `thiet_ke/HOP_DONG_API_KH.md` của APP-KH — chỉ đọc) cho khách mẫu khớp dữ liệu thật: hạng = một `id` có trong
  `hang.json` (chọn hạng có `thu_bac` cao thứ hai — vd "Vàng"; KHÔNG chọn hạng tên "TEST"), điểm 120, số dư ví 250.000đ, 2 voucher hợp lệ, không đơn dở, đã đồng ý chính sách
  bản hiện hành (không bật màn hỏi lại). Mọi giá vẫn do App web tự hiện từ dữ liệu POS (không bịa giá — K3).
- A3 `cong_cu/anh_app_store/hat_giong.js`: Kế hoạch có **2 việc hôm nay** (chữ trung tính, vd "Uống trà hoa cúc · 15:00", "Đi bộ 30 phút · 18:00"); giỏ hàng trống.
- A4 Màn chụp (`ci/mac_nop.sh` MAN): 1 Trang chủ đầu trang (đủ khối như bản thật) · 2 Menu đang mở hộp **"Chọn nhóm món"** (ảnh nhóm thật) · 3 Trang món đầu nhóm đầu có ảnh
  + mô tả · 4 Kết quả thể trạng · 5 Kế hoạch và Nhắc việc · 6 Ưu đãi (tab kiểu Highlands: thẻ hội viên + Điểm · Voucher · Số dư ví) thay Mã thành viên.
  Bấm hộ nút qua `hat_giong.js` như các màn hiện có; giữ đúng 2 cỡ 1206×2622 + 1320×2868, PNG RGB không alpha.
- A5 Bài thử Linux mới `cong_cu/thu_IOSANH.js` (đỏ trên gốc 72dc95e): `--that` trả đúng byte 3 cửa + 2 ảnh mẫu; cửa không có tệp → hành vi cũ; không `http(s)://` ra ngoài trong
  pos_gia; khách mẫu không dùng hạng tên "TEST"; MAN có 6 màn đúng tên. `npm test` không đỏ thêm bài nào khác ngoài các ô ảnh / băm lượt nop đã có.
- A6 Máy Mac: tối đa **2 lượt `[mac] nop`** (lời commit "IOS-ANH [mac] nop — …"). Ảnh hỏng → sửa trên Linux trước rồi mới lượt 2.
- A7 `viec/IOS-ANH/trang_thai.md`: ghi giai đoạn, kết quả lượt Mac, đường dẫn 12 ảnh ở ket-qua-mac, Phát hiện (nếu dữ liệu thật có gì lạ cho khách thấy — vd hạng tên "TEST"
  hiện ở dòng giá hạng). Báo cáo ngắn + "Ảnh hưởng tới POS / App KH: không". KHÔNG tự /ra-soat (chat duyệt bằng mắt cùng chủ quán).

## Phạm vi
- viec/IOS-ANH/trang_thai.md
- viec/IOS-ANH/ke_hoach.md
- cong_cu/**
- ci/**
- kiem_tra_truoc_khi_giao.js
