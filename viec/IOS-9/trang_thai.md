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

## Lượt Mac 1/4 (53665fc, `IOS-9 [mac] goi`) — 12.12 03:12 UTC (10:12 VN) — HỎNG 1 ca (V3 40b — lỗi của script chấm, không phải khung); còn lại ĐẠT (tổng 2331 s, job 39 ph 27 s / hạn 45)
- Bản chép `viec/IOS-9/so_anh/luot1/tom_tat.md` (trùng byte `ket_qua/viec/IOS-9/53665fc…/tom_tat.md`).
- Swift dịch được, chạy đúng: V2 40–49, 58 ĐẠT — tiếng ~3,9 giây → `tqd_tieng_d3a.caf` (giay 3.9); 40 giây → cắt còn **29.000000 giây** (afinfo); id sai / 2 MB + 1 → LOI;
  không phải âm thanh → KHONG_HO_TRO; tiếng thứ 11 → LOI; ghi đè khi đủ 10 → được; xoá 1 → 1; xoá {} → 9, còn `khac.caf tqd_tieng_x.aiff` (không xoá nhầm);
  không sót tệp tạm. V2 1 `cau_noi 3`. Mọi ca cũ (IOS-1, D 1a–12c, C1, V2 1–32, 30b) ĐẠT.
- ✗ V3 40b: afinfo của Xcode 26 in `Data format: 1 ch, 22050 Hz, Int16` (không có chữ `lpcm` như script chờ) — tệp ĐÚNG (caff, 1 kênh, 22 050 Hz, Int16, 3,92 giây; xem
  `afinfo_d3a.txt` trong kết quả). Sửa script chấm: nhận `1 ch, 22050 Hz, Int16` hoặc `'lpcm'`; thu_IOS9 thêm mẫu NGUYÊN dạng afinfo lượt 1 + mẫu 2 kênh 44 100 Hz phải ✗.
- **E3: luuTieng tệp 40 giây (đổi 29 giây) = 28 ms** trên iPhone ảo (< 5 000 ms; App hẹn 20 giây) — không cần Phát hiện.
- V3 4 (3 nhắc có sound): CHƯA KIỂM — iPhone ảo chưa có quyền nhắc ('prompt', hộp không bấm được); schedule treo đúng, getPending 0/3.
- Tiếp: lượt 2/4 `goi` với script chấm đã sửa (mac_dung.sh đổi → băm đổi, cần lượt mới).

## Lượt Mac 2/4 (b9d9f69, `IOS-9 [mac] goi`) — 12.12 03:55 UTC (10:55 VN) — ĐẠT trọn (104 dòng ✓, tổng 2377 s, job 40 ph 17 s / hạn 45)
- Bản chép `viec/IOS-9/so_anh/luot2/tom_tat.md` (trùng byte ket-qua-mac). V3 40b ✓ (caff 1 kênh 22 050 Hz Int16, 3,92 giây), 41b ✓ (40 giây → 29,0), 16 ✓, 17 ✓;
  V2 1 cau_noi 3, V2 40–49, 58–60 ✓; mọi ca cũ (IOS-1, D, C1, V2 1–32, 30b) ✓. **E3 = 17 ms** (lượt 1: 28 ms). V3 4: CHƯA KIỂM (không quyền nhắc).
- Tiếp: lượt 3/4 `nop` (bản nộp không ký + ảnh App Store — ảnh được phép hỏng, E1b) — đẩy ngay; trong lúc chờ cập nhật danh sách lượt Mac thu_IOS1/2/5 (chưa đẩy).

## Lượt Mac 3/4 (edf41c8, `IOS-9 [mac] nop`) — 12.12 04:37 UTC (11:37 VN) — ĐẠT trọn (tổng 1083 s, job 20 ph)
- Bản chép `viec/IOS-9/so_anh/luot3/tom_tat.md`. C3 bản nộp không ký + kiểm ĐẠT + 6 bản hỏng; 12 ảnh App Store ✓ (cả 1206 3_mon). Không cần lượt 4.
- Danh sách lượt Mac: thu_IOS1, thu_IOS2 = lượt 2 (b9d9f69); thu_IOS3 = lượt 2 + 3; thu_IOS4 A5 = lượt 3 (edf41c8); thu_IOS5 B-KHOA = băm tệp ở lượt 2.
  IOS-7 e78a89b / ddbd114 bỏ khỏi danh sách (tệp đổi → băm khác; giữ lại thì bài xanh trên gốc). Còn đỏ: thu_IOS3 E1b (ảnh trong kho chưa chép từ lượt này — phiếu D4 cho phép, việc ảnh sau).

## Giai đoạn D — 12.12 ~12:05 VN
- D1 `cong_cu/thu_IOS9.js` MỚI 31 ca (đỏ trên gốc 21/31); bài cũ sửa: thu_KHUNG, thu_IOS1–7 (đều đỏ trên gốc — `bang_chung_do.txt`). D2 đột biến tay 20 bị bắt · 0 lọt.
  D3 ca Mac mới ĐẠT ở lượt 2 (b9d9f69). D4 3/4 lượt (1 goi HỎNG script chấm, 2 goi ĐẠT trọn, 3 nop ĐẠT trọn). D7 PrivacyInfo không đổi (thu_IOS9 D7).
- `npm test`: 31 đạt · 1 hỏng (chỉ thu_IOS3 E1b — phiếu cho phép). `--day-du`: như trên (chạy lại ở mục kiểm cuối).

## Phát hiện (tiếp)
2. **B3 — tệp chuông không còn → iOS dùng chuông gì: CHƯA KIỂM.** Khung không chen hàm 4 nên `sound: "tqd_tieng_<id>.caf"` đi thẳng `UNNotificationSound(named:)`
   (`LocalNotificationsPlugin.swift:511`). Hợp đồng 2c (dòng 91) ghi "tệp không còn → chuông mặc định"; Apple ghi như vậy cho tin đẩy, với nhắc cục bộ chưa thấy tài liệu
   rõ. iPhone ảo không có quyền nhắc nên không thử được → chủ quán thử trên TestFlight (xoá tiếng rồi để nhắc cũ tới giờ). Không chặn việc.
3. **Tiếng trong `Library/Sounds` nằm trong bản sao lưu iCloud / máy tính của khách** (iOS sao lưu cả `Library/` trừ `Caches`). Câu micro chủ quán chốt ghi "chỉ lưu
   trên máy này, không gửi đi đâu". Sao lưu là của chính khách (Apple mã hoá), App không gửi gì — nhưng nếu chủ quán muốn đúng từng chữ thì khung đặt
   `isExcludedFromBackup` cho tệp tiếng (+2 dòng). Ngoài phiếu, chữ / quyền riêng tư → KHÔNG tự làm; chat quyết (việc sau). Không chặn.
4. **`getPending` của plugin không trả `sound`** (`LocalNotificationsHandler.swift:120-156` chỉ id, title, body, extra, schedule) → App web không đọc lại được tên
   chuông từ nhắc đã đặt; ca Mac D3 tìm tên âm thanh trong kho nhắc của iPhone ảo thay vào đó. Không ảnh hưởng App web hiện tại (chỉ đặt, không đọc lại).
5. **`resolveSound` của plugin tìm TRƯỚC trong gói web mang sẵn** (`LocalNotificationsPlugin.swift:493-509`: `<App>/public|www/<tên>` hoặc `<tên gốc>__<mã>.caf`).
   Gói web KHÔNG được có tệp tên `tqd_tieng_*` (không thì chuông lấy tệp trong gói, không phải tiếng khách ghi). App web hiện không có — ghi để App KH biết.
6. **A2 — Capacitor cho `.grant` mọi loại (cả camera) mọi nguồn** (`WebViewDelegationHandler.swift:50-58`). An toàn nhờ: Info.plist không có câu camera (iOS chặn),
   và khung chỉ nạp trang của App (TQDRouter + link ngoài mở ra ngoài). Nếu sau này thêm `NSCameraUsageDescription` thì phải xét lại (thu_IOS9 A2 đỏ khi thêm).
7. **iPhone ảo không cho quyền nhắc** (`simctl privacy` không có mục thông báo; hộp hỏi quyền không bấm được) → ca V3 4 (3 nhắc có `sound`, getPending, tên âm thanh)
   chỉ chạy tới "treo đúng" — CHƯA KIỂM; cùng giới hạn IOS-2 ("schedule khi có quyền" CHƯA KIỂM). Chủ quán thử TestFlight.
8. **Máy Mac sát hạn giờ**: lượt `goi` IOS-9 chạy 39 ph 27 s và 40 ph 17 s (job `timeout-minutes: 45` trong `.github/workflows/mac.yml` — file cấm của máy).
   Thêm ca nữa vào phần `goi` có thể bị cắt giữa chừng → chat cân nhắc nâng hạn hoặc tách phần (việc sau).
9. **Cổng tĩnh — A7 / A6 do commit PHIEU** (`3ab6a0a` chép `thiet_ke/HOP_DONG_CAU_NOI_IOS.md` cùng phiếu — chat làm, đúng ý phiếu dòng 4-5): cổng `tinh` báo
   `✗ [A7] … đổi cả file ngoài viec/IOS-9/: thiet_ke/HOP_DONG_CAU_NOI_IOS.md` và `✗ [A6] file luật thiet_ke/HOP_DONG_CAU_NOI_IOS.md phải ghi ĐÚNG TÊN trong Phạm vi`.
   Máy KHÔNG sửa `thiet_ke/` (không commit nào của máy đụng tệp này) — chat xử lý khi gộp.

## Câu hỏi
- Không có câu hỏi chặn việc.

## Kiểm cuối — 12.12 16:05–16:20 VN (phiên bị ngắt ~12:04 VN, làm nốt theo lời chat; HEAD 5152bcb, cây sạch, không thêm lượt Mac)
- `npm test` / `--day-du`: 31 đạt · 1 hỏng — chỉ thu_IOS3 E1b (12 ảnh trong kho chưa trùng byte ảnh lượt Mac — phiếu D4 cho phép, việc ảnh sau).
- `node tu_chay/cong.js tinh . 3ab6a0a^ HEAD viec/IOS-9`:
  ✗ [A7] commit 3ab6a0a "PHIEU: IOS-9 …" đổi cả file ngoài viec/IOS-9/: thiet_ke/HOP_DONG_CAU_NOI_IOS.md
  ✗ [A6] file luật `thiet_ke/HOP_DONG_CAU_NOI_IOS.md` phải ghi ĐÚNG TÊN trong Phạm vi (glob chung không mở được file luật)
  ✗ [A19] thiếu dòng "HEAD ĐÃ KIỂM" (ghi ở cuối tệp này)
  → A7 / A6 do commit PHIEU của chat chép hợp đồng (Phát hiện 9); máy không đụng thiet_ke/.
- `node tu_chay/cong.js chay . 3ab6a0a^ HEAD viec/IOS-9`:
  ✗ [A13] `npm test` đỏ:
  ✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:
  ✗ [A11] bài thử `cong_cu/thu_IOS3.js` ĐỎ trên code PR (thoát 1) — bài thử phải xanh sau khi vá:
  ✗ CỔNG ĐỎ (CHẠY) — 3 lý do
  → cả 3 cùng một gốc: thu_IOS3 E1b (ảnh) — phiếu D4/D5 cho phép (như IOS-7). Không có ✗ A11 "xanh trên gốc", A12, A16.

## 1. VIỆC
IOS-9 — ghi âm nhắc việc trong App iPhone (micro + tiếng ghi âm làm chuông nhắc) + bảng Chia sẻ huỷ trong Zalo không mất tệp.

## 2. ĐÃ SỬA (đếm từng mục nghiệm thu)
- A1 câu micro NGUYÊN VĂN — `Info.plist`; thu_IOS9 A1 (2 ca).
- A2 một hộp micro — Capacitor 8.6.3 đã `.grant` (`WebViewDelegationHandler.swift:50-58`), khung không viết thêm, không câu camera; thu_IOS9 A2 (4 ca). Hộp thật: CHƯA KIỂM.
- A3 không audio nền — thu_IOS9 A3.
- B1 `luuTieng` (caf PCM 16-bit mono 22 050 Hz, ≤ 29 giây, ≤ 10 tệp, tạm rồi đổi tên, LOI / KHONG_HO_TRO) — thu_IOS9 B1 (9 ca); Mac lượt 2 V2 40–46, 58 + V3 40b, 41b, 16.
- B2 `xoaTieng` — thu_IOS9 B2; Mac V2 47–49 + V3 17.
- B3 hàm 4 có `sound` / `on.second` — plugin nhận thẳng (không chen), thu_IOS9 B3 (2 ca); Mac: schedule treo đúng, có quyền thì CHƯA KIỂM (Phát hiện 7).
- B4 `cau_noi: 3`, nhận gói ≤ 3 — thu_IOS9 B4, thu_IOS5 B1, Mac V2 1 + D 3 CAUNOI (cau_noi 4 bị loại) + Swift véc-tơ 88/88.
- B5 hàm 1–15 không đổi — thu_IOS9 B5 (băm thân 8 hàm = gốc).
- C1 bỏ vế `loi == nil` — thu_IOS9 C1, thu_IOS7 A1, thu_IOS6 A2; Mac V2 30/30b ĐẠT.
- D1 thu_IOS9 mới + bài cũ sửa (bang_chung_do.txt) · D2 20 bị bắt · 0 lọt · D3 ĐẠT lượt 2 · D4 3/4 lượt · D5 như "Kiểm cuối" · D6 các mục Giai đoạn · D7 PrivacyInfo không đổi.
- E1 = B3 · E2 khớp (khung đo sau giải mã) · E3 17–28 ms · E4 có banner + có kêu (Phát hiện 1) · E5 = A2 · E6 không thêm hàm, 10 tệp đếm theo tệp có thật.

## 3. BÀI THỬ
thu_IOS9 31/31 (mới) · thu_KHUNG 3 · thu_IOS1 25 · thu_IOS2 32 · thu_IOS3 72/73 (E1b) · thu_IOS4 71 · thu_IOS5 54 · thu_IOS6 49 · thu_IOS7 15; đều đỏ trên gốc 6c70ca4.
Mac: lượt 1 53665fc goi HỎNG (script chấm afinfo) · lượt 2 b9d9f69 goi ĐẠT trọn · lượt 3 edf41c8 nop ĐẠT trọn.

## 4. ĐÃ RÀ K4 (đường song song)
Mọi chỗ đọc CAU_NOI (Swift 1 hằng, TQDGoi, ky_goi, kiem_ban_nop, véc-tơ, gói thử, bộ chấm); mọi chỗ ghim băm hợp đồng / Info.plist / Swift / danh sách lượt Mac (thu_IOS1–7).

## 5. CHƯA KIỂM
Hộp hỏi micro thật + ghi âm trong WKWebView (A2/E5) · 3 nhắc có tiếng khi có quyền, tiếng phát thật lúc App đóng / mở (B3, E4) · tệp chuông bị xoá → chuông nào (Phát hiện 2) ·
huỷ trong Zalo thật (C1) — chủ quán thử TestFlight CN 13.12. iPhone ảo không cấp được quyền nhắc.

## 6. GIT
Nhánh viec/IOS-9, mốc 3ab6a0a^. Không merge, không PR, không đụng main / nhánh khác. 3 lượt `[mac]` (≤ 4).

## 7. BÀI HỌC
- KHOÁ (đã làm): mẫu afinfo NGUYÊN dạng Xcode 26 ("1 ch, 22050 Hz, Int16") nằm trong thu_IOS9 — script chấm Mac thử bằng đầu ra thật, không đoán dạng (lượt 1 mất vì đoán "lpcm").
- NGUYÊN TẮC (đề xuất, ngoài Phạm vi): phần `goi` máy Mac đã ~40/45 phút — việc sau thêm ca Mac phải xin chat nâng hạn / tách phần trước (Phát hiện 8).
- BỎ: phiên bị máy chủ ngắt giữa lúc chạy cổng (một lần).

## Ảnh hưởng tới POS / App KH: không
Lệnh ra ngoài kho này: chỉ `git clone --depth 1 https://github.com/tuquyduong/APP-KH /tmp/appkh-ios9` (đọc). Không gọi POS thật, không dữ liệu khách thật.

HEAD ĐÃ KIỂM: 5152bcb
