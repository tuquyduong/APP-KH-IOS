# IOS-9 — trạng thái

## Bước 1 — đối chiếu bản chụp (12.12, ~10:00 VN)
- Làm trong clone riêng `/home/claude/w-ios9` (chat giao — bỏ bước 1.1 kiểm nhánh phiên; nhánh `viec/IOS-9`, cây sạch).
- `git fetch origin viec/IOS-9` → HEAD `3ab6a0a` · FETCH_HEAD `3ab6a0a` (bằng nhau — không kéo).
- `git log --oneline -3`:
```
3ab6a0a PHIEU: IOS-9 — ghi âm nhắc việc (micro, hàm 16/17, hàm 4 sound) + huỷ trong Zalo không mất tệp; chép hợp đồng cầu nối bản App KH (mục 2c v3)
6c70ca4 IOS-7: trang_thai — HEAD ĐÃ KIỂM 67be399
67be399 IOS-7: trang_thai — ra-soat vòng 3 ĐẠT chép nguyên, vòng sửa 3, báo cáo cuối 7 mục + bài học
```
- Có commit `PHIEU: IOS-9` (3ab6a0a) → mốc cổng `3ab6a0a^` = 6c70ca4.
- `npm test` trên gốc 3ab6a0a (sau khi tải nhánh `ket-qua-mac`): **25 đạt · 6 hỏng** — K-TQD (thiếu luuTieng, xoaTieng), thu_IOS2 C1 (26 cặp v1+v2),
  thu_IOS3 (ô ảnh N 3_mon + E1b — phiếu cho phép), thu_IOS5 (theo K-TQD), thu_IOS7 A4 (băm hợp đồng gốc f3d7435 — hợp đồng đã chép v3), thu_KHUNG (hợp đồng v1).
- App web đọc: `git clone --depth 1 https://github.com/tuquyduong/APP-KH` → `fdbc97f` (main).

## Phát hiện

1. **E4 — nhắc cục bộ khi App ĐANG MỞ: CÓ hiện banner + CÓ KÊU `sound`** (đọc mã, plugin `@capacitor/local-notifications` 8.3.1, Capacitor iOS 8.6.3):
   - Đường đi: `UNUserNotificationCenter` gọi `NotificationRouter.userNotificationCenter(_:willPresent:)` của Capacitor
     (`node_modules/@capacitor/ios/Capacitor/Capacitor/NotificationRouter.swift:35-46`) — nhắc không phải tin đẩy → `localNotificationHandler.willPresent`.
     Khung KHÔNG đặt delegate riêng (`ios/App/App/AppDelegate.swift:36-37`).
   - `LocalNotificationsHandler.willPresent` (`node_modules/@capacitor/local-notifications/ios/Sources/LocalNotificationsPlugin/LocalNotificationsHandler.swift:26-71`):
     chỉ tắt tiếng khi nhắc có `foreground: false` hoặc `silent: true` (dòng 31-43), hoặc khi `capacitor.config.json` có `plugins.LocalNotifications.presentationOptions`
     (dòng 45-64). App web KHÔNG gửi `foreground` / `silent` (APP-KH `src/iphone.js:71` — chỉ id, title, body, extra, sound) và `capacitor.config.json` của kho
     chỉ có `PushNotifications.presentationOptions` (không có mục LocalNotifications) → rơi vào dòng 66-71: **`[.badge, .sound, .banner, .list]`**.
   - Kết luận: App đang mở (ở trước mặt) → iPhone vẫn hiện banner VÀ phát `sound` của nhắc (tiếng ghi âm `tqd_tieng_<id>.caf` nếu có trong `Library/Sounds`).
     Nếu App web còn tự phát tiếng trong trang khi khung v3 → khách nghe **2 lần chồng nhau**. (Trừ khi máy để im lặng / Tập trung — luật chung của iOS.)
     Theo phiếu E4: khung KHÔNG đổi cách hiện; chat gửi thư App KH.
   - Kèm (E1/B3): `sound` đi thẳng App web → plugin (`src/iphone.js:71` đặt `sound: am_thanh` khi khớp mẫu `AM_THANH`; `:98` gọi `LocalNotifications.schedule`) —
     khung không chen. Plugin `makeNotificationContent` (`LocalNotificationsPlugin.swift:472-474`) → `resolveSound` (`:493-512`): tìm trước tệp trùng tên trong
     `<App>/public/` và `<App>/www/` của gói MANG SẴN (cả dạng `<tên>__<mã>.caf`), không thấy → `UNNotificationSound(named: "tqd_tieng_<id>.caf")` — iOS tìm tên
     này trong `Library/Sounds` của App. Gói web không có tệp `tqd_tieng_*` → đúng `Library/Sounds`. `on.second` nhận ở `getDateComponents` (`:596-598`).

## Giai đoạn A — 12.12 10:20 VN (Linux xong; micro thật chờ TestFlight)
- A1 `Info.plist` thêm `NSMicrophoneUsageDescription` = NGUYÊN VĂN câu phiếu (ngay sau câu vị trí). A2 KHÔNG viết thêm: Capacitor 8.6.3 đã `.grant`
  (`node_modules/@capacitor/ios/Capacitor/Capacitor/WebViewDelegationHandler.swift:50-58`, uiDelegate ở `CAPBridgeViewController.swift:320`); không `NSCameraUsageDescription`
  → iOS không cho camera. A3 không `UIBackgroundModes`.
- Bài thử xanh: thu_IOS9 A1, A2 (4 ca), A3. Còn: hộp micro thật — CHƯA KIỂM được trên iPhone ảo (chủ quán thử TestFlight CN 13.12).

## Giai đoạn B — 12.12 10:20 VN (Linux xong, chờ lượt Mac 1)
- `TQDKhung.swift`: `luuTieng` (AVFoundation → caf Linear PCM 16-bit mono 22 050 Hz, cắt ≤ 29 giây, ≤ 10 tệp có thật, tệp tạm ở tmp/ rồi đổi tên vào
  `Library/Sounds/tqd_tieng_<id>.caf`, LOI / KHONG_HO_TRO), `xoaTieng` (một / hết `tqd_tieng_*.caf`, id sai → LOI), cả hai trên một hàng nối tiếp + chỉ trang của App;
  `CAU_NOI = 3`. B3 không chen (App web → plugin thẳng; mã plugin ghi ở Phát hiện 1). B5: thân 8 hàm cũ trùng băm bản gốc.
- Đổi theo: hop_dong_v2.js CAU_NOI 3; vec_thu_goi.json (3 nhận, 4 không); gói thử Mac CAUNOI ký cau_noi 4.
- Bài thử xanh: thu_IOS9 B1–B5 (16 ca), thu_KHUNG, thu_IOS5 B1, thu_IOS4 A2. Còn: chạy thật trên iPhone ảo (lượt Mac 1).

## Giai đoạn C — 12.12 10:20 VN
- C1: `if loai != nil && !xong && vc?.presentingViewController != nil { return }` (bỏ vế `loi == nil`), mọi nhánh khác giữ.
- Bài thử xanh: thu_IOS9 C1 (2 ca), thu_IOS7 A1 (3 vế), thu_IOS6 A2 (thân hàm báo mới). Hành vi huỷ trong Zalo thật: CHƯA KIỂM (iPhone ảo không có Zalo).

## Bảng chỗ vá → đột biến (tên NGUYÊN) — `node viec/IOS-9/dot_bien_tay.js`: 20 bị bắt · 0 lọt (đối chứng xanh: thu_IOS9 31/31, thu_IOS7 15/15)
| Chỗ vá | Đột biến |
|---|---|
| A1 câu micro | VS-bo-cau-micro |
| A2 chỉ micro / không tự grant / không xin lúc mở | VS-grant-ca-camera, VS-khung-tu-grant-media, VS-xin-micro-luc-mo |
| A3 không nền | VS-audio-nen |
| B1 cắt 29 giây | VS-khong-cat-29-giay, VS-mac-41b-khong-HONG, VS-cham-41-nhan-40-giay |
| B1 tệp tạm rồi đổi tên | VS-ghi-thang-khong-qua-tep-tam |
| B1 ≤ 10 tệp | VS-bo-gioi-han-10-tep |
| B1 ≤ 2 MB sau giải mã | VS-qua-2MB-sau-giai-ma |
| B1 chỉ trang của App | VS-luuTieng-trang-la |
| B1/B2 hàm có trong khung | BV-go-luuTieng |
| B2 không xoá tệp khác tiền tố / id sai không xoá hết | VS-xoaTieng-khong-id-xoa-ca-tep-khac, VS-id-khong-chuoi-xoa-het, VS-mac-xoa-khong-kiem-tep-khac |
| B3 khung không chen hàm 4 (đột biến phiếu "không kiểm tệp có trước khi gắn sound" — khung không gắn sound nên đổi thành "khung chen gắn sound không kiểm") | VS-khung-gan-sound-khong-kiem-tep |
| B4 cau_noi 3 | VS-cau-noi-van-2 |
| C1 bỏ vế loi == nil | VS-giu-ve-loi-nil |
| D7 PrivacyInfo không đổi | VS-privacy-them-loai |
