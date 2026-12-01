# IOS-2 — trạng thái

## Đối chiếu bản chụp (bước 1) — 01.12 12:05 (giờ máy)
- Nhánh: viec/IOS-2. Cây sạch. `git fetch origin viec/IOS-2` đạt.
- HEAD ba98ec6 · FETCH_HEAD ba98ec6 — bằng nhau, không kéo.
- `git log --oneline -3`:
  - ba98ec6 PHIEU: IOS-2
  - fc26504 SO VIEC: IOS-1 xong (gop 1ee98dd), mo IOS-2 (Opus) — chu quan duyet 01.12 19:14
  - 1ee98dd GOP: IOS-1 vao main (cong xanh, ra-soat vong 3 dat, mac luot 3 dat) — chu quan duyet 01.12 19:08
- Ghi chú giờ: đồng hồ máy chạy giờ UTC (01.12 ~12:05) — phiếu viết giờ Việt Nam (19:30 = 12:30 UTC). Các mục dưới ghi giờ máy (UTC).

## Máy Mac — lượt 1/6 — 01.12 ~13:40 UTC
Lý do: xong khối A + B (Swift) + C1 + D1 trên Linux (Node: thu_IOS2 26/27 — chỉ còn ca "bản Mac ĐẠT"; POS giả `/thu/*` thử bằng curl; gói web thật dựng
trên Linux: 40 tệp, mọi tên hợp luật, không CSP). Lượt này lần đầu dịch Swift mới + chạy véc-tơ Swift + C2 + D1. Giữ commit cục bộ trong lúc chờ (mac.yml huỷ lượt khi push).

## Giai đoạn A — 01.12 ~13:50 UTC
- Đã làm: pbxproj `TARGETED_DEVICE_FAMILY = 1` (2 cấu hình đích; cấu hình dự án không có khoá này); Info.plist chỉ `Portrait`, bỏ `~ipad`, `arm64`; AppIcon = chép
  NGUYÊN byte `viec/IOS-2/bieu_tuong_1024.png` (giữ tên tệp → Contents.json không đổi); màn khởi động không đụng. Bộ kiểm thêm K-IPHONE, K-ICON (đọc đầu PNG:
  1024×1024, kiểu màu 2 = RGB, không `tRNS`, trùng băm), K-GOI, K-TRANG-THU, cờ `--khong-thu`.
- Bài thử xanh: thu_IOS2 A1 ×5 (gồm "các khoá khác của Info.plist giữ nguyên như IOS-1" — băm phần còn lại), A2 ×2, A3 ×4. `npm test -- --khong-thu` 19/0.
- Còn: dịch + chạy trên Mac (lượt 1).

## Giai đoạn B (phần Linux) — 01.12 ~13:50 UTC
- Đã làm: `viec/IOS-2/dinh_dang_goi.md` (chuỗi ký dạng dòng, luật đường dẫn, 8 mã); `ci/ky_goi.js` (ký + `kiemGoi` bên Node); `TQDGoi.swift` (kiểm, trạng thái, tải
  nền, chỉ Foundation + CryptoKit); `TQDKhung.swift` (chọn gói qua khoá `serverBasePath` trong `instanceDescriptor()`, hẹn 10 giây, `goiSanSang`, chặn plugin WebView).
- Bài thử xanh (Linux): thu_IOS2 B0 ×2, B1 ×3 (51 véc-tơ, đủ 8 mã), B2 ×7. Swift: chờ Mac (véc-tơ + 12 ca trạng thái + kịch bản D1).

## Phát hiện
- (Capacitor, đã chặn trong Phạm vi) Plugin có sẵn `WebView` của Capacitor (`node_modules/@capacitor/ios/Capacitor/Capacitor/Plugins/WebView.swift:3-42`, luôn đăng ký ở
  `CapacitorBridge.swift:334`) cho JS gọi `setServerBasePath` / `persistServerBasePath` = cửa đổi gói từ App web. Khung đăng ký đè plugin RỖNG jsName "WebView"
  (`TQDKhung.swift` `TQDChanWebView`) — ngoài chữ phiếu nhưng cần cho B5. Chat xem có cần ghi vào hợp đồng (App web không dùng `WebView`).
- (App KH, chặn IOS-3) main APP-KH `ab97385` CHƯA có `public/cau_noi.json` (dựng `www/` trên Linux 01.12: 40 tệp, không có tệp này) — hợp đồng cầu nối §1 đòi.
  `ci/ky_goi.js` từ chối ký gói thiếu tệp này (không đoán số). Gói THỬ trên Mac tự thêm `cau_noi.json` (chỉ để thử).
- (IOS-3) Bản ký không có số thứ tự: ai chiếm được nơi đặt gói có thể đặt lại một `goi.json` ĐÃ KÝ cũ (chỉ hạ về gói đã ký thật / bật-tắt công tắc). Phiếu B5 chấp nhận
  cách "quay về = ký sha cũ"; IOS-3 cân nhắc thêm ngày hết hạn / số tăng dần nếu cần.
- (IOS-3) Gói tải về được ký theo `www/` — `www/pos_gia.txt` (POS giả) cũng sẽ được ký nếu dựng trơn; chốt chặn "có pos_gia.txt → không ký" thuộc IOS-3 (Phát hiện IOS-1).
