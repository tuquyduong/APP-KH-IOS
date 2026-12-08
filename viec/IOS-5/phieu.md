# IOS-5 — Khung cầu nối v2: thông báo "đơn sẵn sàng" · thẻ hội viên vào Ví Apple · lưu tệp qua Chia sẻ · mở Cài đặt App

<!-- Chat iPhone soạn 08.12.2026 15:10. **Opus**, KHÔNG chờ duyệt kế hoạch. Mục tiêu: khung v2 sẵn để chat dựng TestFlight bản 9 sáng T5 10.12.
     Đọc: CLAUDE.md (§2, §3, §6, §7, §10), CHECKLIST_IOS.md, thiet_ke/HOP_DONG_CAU_NOI_IOS.md (mục 6 "Đã hẹn — v2"), viec/IOS-4/trang_thai.md, và thư App KH
     `YEU_CAU_APPKH_GUI_IOS_07122026b.md` (chép nguyên phần hàm ở mục "Hợp đồng v2" dưới — đó là bản chốt, hơn mục 6 của hợp đồng cũ).
     Quyết định chủ quán 07.12 21:50: đưa cả 3 (thông báo đơn sẵn sàng, thẻ Ví, lưu tệp) vào bản nộp ĐẦU. Thư viện được phép (danh sách đóng):
     `@capacitor/push-notifications`, `@capacitor/filesystem`, `@capacitor/share` — bản 8.x khớp `@capacitor/core` 8.6.3, ghim số chính xác như các gói hiện có.
     Mở Cài đặt: KHÔNG thêm thư viện — viết `TQDKhung.moCaiDat()` (UIApplication.openSettingsURLString).
     KHÔNG làm ở việc này (chat làm): `.github/**` (TestFlight, nâng KHUNG_CAU_NOI ở goi.yml), Chính sách bản 2, nhãn App Store, bật Push trên Apple Developer (chủ quán). -->

## Hợp đồng v2 (App web gọi trong `src/iphone.js`; lỗi trả `{ loi: '<MÃ>' }`)
| # | Khung | Trả về | Lỗi |
|---|---|---|---|
| 9a | `PushNotifications.checkPermissions()` | `{ receive }` (App đổi sang cho_phep / tu_choi / chua_hoi) | — không xin quyền |
| 9 | `checkPermissions` → `requestPermissions` → `register` → `registration` ≤ 10 s | `{ value: <token hex APNs> }` | `registrationError`; khung KHÔNG gọi POS |
| 10 | sự kiện `pushNotificationActionPerformed` | `notification.data` = `{ loai: "don_san_sang", ma_don }` | tin tới khi App đang mở → banner (`presentationOptions: ["alert","sound"]`) |
| 11 | `TQDKhung.themTheVi({ duong_dan, token })` | `{ da_them: bool }` | `KHONG_HO_TRO` · `HUY` · `LOI_TAI` (+ `ma` = `code` JSON của POS khi ≠ 200) |
| 12 | `Filesystem.writeFile({ directory: 'Cache', encoding: 'utf8' })` → `Share.share({ files: [uri] })` | (App web gói lại) | App web xoá tệp tạm sau |
| 14 | `TQDKhung.moCaiDat()` | `{ da_mo: bool }` | |

## Mục tiêu
Khung nhận gói web `cau_noi ≤ 2`, có đủ 4 cửa trên chạy được trong iPhone ảo, không đổi gì với gói web v1 đang chạy (App web v1 không gọi hàm mới → khung v2 chạy y như v1).

## Nghiệm thu

### A. Thư viện + cấu hình
- A1 Thêm 3 gói đúng danh sách (ghim số), `npx cap sync ios` cập nhật `ios/App/CapApp-SPM` (hoặc cách IOS-1 đang dùng); không thêm gói nào khác (bộ kiểm: danh sách `dependencies` ĐÚNG 10 gói).
- A2 `capacitor.config.json`: `plugins.PushNotifications.presentationOptions = ["alert","sound"]` (không `badge`). KHÔNG `server.url`, KHÔNG CapacitorHttp (bộ kiểm cũ giữ).
- A3 `App.entitlements`: thêm `aps-environment` = `production` (giữ `associated-domains`). Info.plist: KHÔNG thêm `UIBackgroundModes` (không cần tin im lặng).
- A4 `AppDelegate.swift`: chuyển `didRegisterForRemoteNotificationsWithDeviceToken` / `didFailToRegister…` cho Capacitor (`NotificationCenter.default.post(name: .capacitorDidRegisterForRemoteNotifications …)` theo
  tài liệu plugin 8.x). Thông báo nhắc việc cục bộ (local-notifications) vẫn hoạt động như cũ — ghi rõ trong ke_hoach.md plugin nào giữ `UNUserNotificationCenter.delegate` và vì sao hai plugin không đè nhau.
- A5 `PrivacyInfo.xcprivacy`: thêm `NSPrivacyCollectedDataTypeDeviceID` (Linked true, Tracking false, AppFunctionality) → tổng **10** loại; vẫn KHÔNG Health. K-RIENGTU sửa thành 10.

### B. Swift `TQDKhung`
- B1 `CAU_NOI = 2`; `thongTin` trả 2. Gói tải về `cau_noi` = 1 hoặc 2 → nhận; 3 → không nhận (bài thử vec cũ thêm ca).
- B2 `themTheVi({ duong_dan, token })`:
  - Chỉ nhận `duong_dan` là đường dẫn tương đối bắt đầu `/api/kh/the-vi`; ghép với GỐC POS ĐÃ DỰNG SẴN trong App: `ci/lay_goi_web.sh` ghi `public/pos_goc.txt` (= `vite_pos_api` của goi_web.json; POS giả khi thử).
    Gói web tải về KHÔNG đổi được gốc này (token khách không bao giờ gửi tới máy khác). Thiếu tệp / sai dạng → `LOI_TAI`.
  - `token` không rỗng, ≤ 4096 ký tự; gửi `Authorization: Bearer <token>` NHƯ App web gọi `/api/kh` (đọc `src/api.js` APP-KH để lấy đúng tên đầu thư — ghi file + dòng). Không in token ra log.
  - Hết giờ tải 20 s; 200 + `Content-Type` `application/vnd.apple.pkpass` → `PKPass(data:)` → `PKAddPassesViewController`; đóng bảng: thẻ đã có trong `PKPassLibrary` → `{ da_them: true }`, không → `HUY`.
  - `PKAddPassesViewController.canAddPasses()` false → `KHONG_HO_TRO`. Khác 200 → `LOI_TAI` + `ma` từ JSON `code` (không đọc được → `ma` rỗng). Tệp không phải pass → `LOI_TAI`.
- B3 `moCaiDat()` → mở `UIApplication.openSettingsURLString` → `{ da_mo }`.
- B4 Hàm mới gọi khi trang KHÔNG phải gói hợp lệ đang chạy (TQDRouter) → giữ luật v1 (bridge chỉ ở `capacitor://localhost`).

### C. Thử
- C1 Bài MỚI `cong_cu/thu_IOS5.js` (đỏ trên main b852ae0): danh sách gói đúng 10 + ghim số · presentationOptions · entitlement production · PrivacyInfo 10 loại có DeviceID · `CAU_NOI = 2` ·
  `themTheVi` chỉ nhận `/api/kh/the-vi…`, gốc lấy từ `pos_goc.txt` (không từ tham số) · không có `print(`/`NSLog(` chứa token · `ci/lay_goi_web.sh` ghi `pos_goc.txt`.
- C2 `pos_gia.js` thêm `GET /api/kh/the-vi`: token đúng → trả tệp `.pkpass` MẪU (tự tạo trong bài thử, không ký thật — iPhone ảo sẽ báo không phải pass hợp lệ, CHẤP NHẬN là `LOI_TAI`);
  token sai → 401 `{ code: "KH_TOKEN_SAI" }`; tham số `?loi=THE_VI_CHUA_CAI` → 503 với mã đó.
- C3 Trang thử cầu nối (`cong_cu/trang_thu_cau_noi`) thêm nút gọi 9a, 9 (iPhone ảo KHÔNG có APNs → chấp nhận `registrationError` / hết giờ là ĐÚNG), 11 (3 ca: đúng / token sai / chưa cài),
  12 (lưu tệp `tuquyduong-du-lieu-thu.json` 1 KB → bảng Chia sẻ hiện, chụp ảnh), 14.
- C4 Đột biến tay `viec/IOS-5/dot_bien_tay.js` ≥ 6: gốc POS lấy từ tham số · bỏ kiểm tiền tố `/api/kh/the-vi` · `CAU_NOI` về 1 · bỏ DeviceID · entitlement `development` · in token ra log.
- C5 Máy Mac tối đa **2 lượt `[mac]`**: lượt 1 dựng + chạy trang thử C3 trên iPhone ảo (ảnh từng nút + log); lượt 2 dự phòng. Bản dựng không ký vẫn qua `ci/kiem_ban_nop.sh`
  (cập nhật kiểm: entitlement `aps-environment` có mặt).

### D. Báo cáo
- D1 `npm test`, `--day-du`, cổng `tinh` + `chay` ĐẠT; `HEAD ĐÃ KIỂM` trước `/ra-soat`; tối đa 3 vòng sửa.
- D2 Giai đoạn A, B, C ghi `trang_thai.md` + push (CLAUDE.md §10). Báo cáo 7 mục + "Ảnh hưởng tới POS / App KH: không".
- D3 Ghi `## Phát hiện` nếu: bản dựng ký (TestFlight) cần chủ quán bật Push trên Apple Developer trước — máy KHÔNG bấm gì trên Apple.

## Phạm vi
- viec/IOS-5/**
- ios/**
- ci/**
- cong_cu/**
- package.json
- package-lock.json
- capacitor.config.json
- kiem_tra_truoc_khi_giao.js
