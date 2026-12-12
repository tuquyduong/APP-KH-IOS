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
