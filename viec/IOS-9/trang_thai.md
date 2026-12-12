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
   (`LocalNotificationsPlugin.swift:511`). Hợp đồng 2c (dòng 91) ghi "tệp không còn → chuông mặc định"; (câu "Apple ghi như vậy cho tin đẩy" — chưa kiểm, không có nguồn đã đọc; vòng sửa 1 K1), với nhắc cục bộ chưa thấy tài liệu
   rõ. iPhone ảo không có quyền nhắc nên không thử được → chủ quán thử trên TestFlight (xoá tiếng rồi để nhắc cũ tới giờ). Không chặn việc.
3. **Tiếng trong `Library/Sounds` nằm trong bản sao lưu iCloud / máy tính của khách** ("iOS sao lưu cả Library/ trừ Caches" — chưa kiểm, không có nguồn đã đọc; vòng sửa 1 K1. Vòng sửa 1 đã đặt isExcludedFromBackup cho mọi tệp tiếng — xem dưới). Câu micro chủ quán chốt ghi "chỉ lưu
   trên máy này, không gửi đi đâu". Sao lưu là của chính khách (Apple mã hoá), App không gửi gì — nhưng nếu chủ quán muốn đúng từng chữ thì khung đặt
   `isExcludedFromBackup` cho tệp tiếng (+2 dòng). Ngoài phiếu, chữ / quyền riêng tư → KHÔNG tự làm; chat quyết (việc sau). Không chặn.
4. **`getPending` của plugin không trả `sound`** (`LocalNotificationsHandler.swift:120-156` chỉ id, title, body, extra, schedule) → App web không đọc lại được tên
   chuông từ nhắc đã đặt; ca Mac D3 tìm tên âm thanh trong kho nhắc của iPhone ảo thay vào đó. Không ảnh hưởng App web hiện tại (chỉ đặt, không đọc lại).
5. **`resolveSound` của plugin tìm TRƯỚC trong gói web mang sẵn** (`LocalNotificationsPlugin.swift:493-509`: `<App>/public|www/<tên>` hoặc `<tên gốc>__<mã>.caf`).
   Gói web KHÔNG được có tệp tên `tqd_tieng_*` (không thì chuông lấy tệp trong gói, không phải tiếng khách ghi). App web hiện không có — ghi để App KH biết.
6. **A2 — Capacitor cho `.grant` mọi loại (cả camera) mọi nguồn** (`WebViewDelegationHandler.swift:50-58`). An toàn nhờ: Info.plist không có câu camera ("iOS chặn" — chưa kiểm bằng lệnh; vòng sửa 1 K1),
   và khung chỉ nạp trang của App (TQDRouter + link ngoài mở ra ngoài). Nếu sau này thêm `NSCameraUsageDescription` thì phải xét lại (thu_IOS9 A2 đỏ khi thêm).
7. **iPhone ảo không cho quyền nhắc** (`simctl privacy` không có mục thông báo; hộp hỏi quyền không bấm được) → ca V3 4 (3 nhắc có `sound`, getPending, tên âm thanh)
   chỉ chạy tới "treo đúng" — CHƯA KIỂM; cùng giới hạn IOS-2 ("schedule khi có quyền" CHƯA KIỂM). Chủ quán thử TestFlight.
8. **Máy Mac sát hạn giờ**: lượt `goi` IOS-9 chạy 39 ph 27 s và 40 ph 17 s (job `timeout-minutes: 45` trong `.github/workflows/mac.yml` — file cấm của máy).
   Thêm ca nữa vào phần `goi` có thể bị cắt giữa chừng → chat cân nhắc nâng hạn hoặc tách phần (việc sau).
9. **Cổng tĩnh — A7 / A6 do commit PHIEU** (`3ab6a0a` chép `thiet_ke/HOP_DONG_CAU_NOI_IOS.md` cùng phiếu — chat làm, đúng ý phiếu dòng 4-5): cổng `tinh` báo
   `✗ [A7] … đổi cả file ngoài viec/IOS-9/: thiet_ke/HOP_DONG_CAU_NOI_IOS.md` và `✗ [A6] file luật thiet_ke/HOP_DONG_CAU_NOI_IOS.md phải ghi ĐÚNG TÊN trong Phạm vi`.
   Máy KHÔNG sửa `thiet_ke/` (không commit nào của máy đụng tệp này) — chat xử lý khi gộp.

## Câu hỏi
- (12.12 sáng) Không có câu hỏi chặn việc. — CẬP NHẬT vòng sửa 2: xem mục "## Câu hỏi (vòng sửa 2)" ở cuối tệp.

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

## Ra-soát vòng 1 (chat, 12.12 ~16:50)
=== BÁO CÁO SOÁT VÒNG 1 (chép nguyên) ===
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
- ci/mac_dung.sh:175-178 + phieu D3 — tệp đưa vào luuTieng trên Mac là m4a do afconvert tạo, KHÔNG phải tệp MediaRecorder của WebKit. Safari/WebKit MediaRecorder ghi MP4 phân mảnh (fMP4) với thời lượng moov = 0 → TQDKhung.swift:234 (`tep.length > 0`) có thể trả KHONG_HO_TRO cho tệp thật của khách → App web xoá tiếng + báo lỗi → cả tính năng hỏng. E3 (17 ms) đo trên tệp không đại diện. — K3. Sửa: trang thử dùng OscillatorNode → MediaStreamDestination → MediaRecorder trên iPhone ảo, lấy tệp đó gửi luuTieng (lượt Mac 4).
- trang_thai.md:154-155 (K4) + ke_hoach.md:60 — liệt kê "mọi chỗ kiểm số cầu nối" thiếu .github/workflows/goi.yml:26 KHUNG_CAU_NOI '2' và .github/scripts/phat_goi.sh:49-51; hợp đồng dòng 28 bắt nâng 3 khi gộp; không có Phát hiện nhắc chat → gói cau_noi 3 kẹt "chờ". — K4.
- ke_hoach.md:13 + trang_thai.md:107 — "iOS không cho App dùng camera (WebKit từ chối)" không file:dòng / lệnh; thu_IOS9.js:43 chỉ kiểm vắng NSCameraUsageDescription. Tương tự trang_thai.md:98 ("Apple ghi như vậy cho tin đẩy"), :100 ("iOS sao lưu cả Library/ trừ Caches"). — K1.
- TQDKhung.swift:218-219 — tệp tạm tmp/tqd_tieng_tam_* chỉ defer dọn; App bị tắt giữa chừng thì tệp ở lại (lúc mở chỉ dọn tqd_chia_se :355). — K4 nhỏ.
- thu_IOS9.js:66 — phép chặn độ dài base64 trước giải mã (TIENG_TOI_DA/3*4+8) không ghim ([^\n]* khớp mọi thứ); không ca nào thử tệp hợp lệ sát 2 MB được nhận (ca 44 chỉ thử từ chối). Công thức hiện đúng (2 796 208 ≥ 2 796 204). — K5 thiếu thử.
- ci/mac_dung.sh:191 — E3 chỉ in ms, > 5000 ms không đặt HONG=1. — nhỏ.
NGHI NGỜ:
- C1 (TQDKhung.swift:167): bỏ vế loi == nil làm rộng rủi ro có từ IOS-7 — iOS báo lỗi khi bảng đang đóng dần (presentingViewController chưa nil) rồi không báo lại → choTep kẹt, mọi luuTep sau trả LOI (:155) tới khi mở lại App. Chưa có căn cứ iOS làm vậy.
- Micro trong khung: chưa xác nhận capacitor://localhost là secure context có navigator.mediaDevices — kiểm rẻ trên iPhone ảo: isSecureContext + typeof MediaRecorder.
- Camera: WebViewDelegationHandler.swift:50-58 trả .grant mọi nguồn mọi loại — an toàn nhờ Info.plist không có câu camera + iframe YouTube (VideoYT.jsx:23) không allow="microphone".
- AVAudioFile ghi không bọc autoreleasepool, đóng nhờ giải phóng trước khi đổi chỗ — Mac cho thấy tệp đúng (afinfo 29,000000 s), rủi ro thấp.
NGHIỆM THU: 21/22 mục có bằng chứng · thiếu: D3 vế "getPending đủ 3 nhắc + đúng tên âm thanh" CHƯA KIỂM (trang_thai.md:78; iPhone ảo không cấp quyền nhắc) — phiếu chỉ cho CHƯA KIỂM với micro. Cổng tĩnh A7/A6 đỏ không phải lỗi thật (commit PHIEU 3ab6a0a của chat; bản chép trùng byte APP-KH main).
CHƯA SOÁT ĐƯỢC: Swift không dịch/chạy trên Linux; hộp micro thật, chuông phát thật, chuông khi tệp đã xoá; AudioToolbox đọc fMP4 thời lượng 0; Zalo thật; số dòng iphone.js theo fdbc97f (main nay c6051be, schedule dời 98 → 104).
BÀI HỌC: KHOÁ — ca Mac của mọi hàm nhận tệp từ App web phải dùng tệp do chính WebKit tạo trên iPhone ảo. NGUYÊN TẮC — K4 "số khung hỗ trợ" liệt kê cả goi.yml / phat_goi.sh (file chat), ghi Phát hiện để chat nâng KHUNG_CAU_NOI. NGUYÊN TẮC — mỗi giới hạn có một ca giá trị sát giới hạn vẫn được nhận.
=== HẾT BÁO CÁO ===

## Vòng sửa 1 — 12.12 16:20 VN (máy)
- Chat CHẤP NHẬN bằng chữ là iPhone ảo không cấp được quyền nhắc → chuyển sang thử TestFlight CN 13.12. (D3 vế getPending 3 nhắc + tên âm thanh)
- Việc 1 (CHẶN — tệp thật của WebKit): `TQDKhung.swift` thêm `docAsset` (AVAssetReader + AVAssetReaderTrackOutput → LPCM Int16 mono 22 050 Hz, cắt ≤ 29 giây, ghi `ra`
  trong thư mục tạm) — `ghiTieng` gọi `doiSangCaf(vao, ra) ?? docAsset(vao, ra)` (AVAudioFile mở lỗi / 0 khung → dự phòng); NSLog khi dùng dự phòng. Trang thử lệnh
  `TRANG.ghiAm` (Web Audio dao động 440 Hz → MediaStreamAudioDestinationNode → `new MediaRecorder(stream)` ghi 5 giây → base64 → `TQDKhung.luuTieng`), in
  `isSecureContext`, `typeof MediaRecorder`, `isTypeSupported('audio/mp4')`, `typeof getUserMedia`, mime, cỡ, có 'moof'. Mac id 61: caf 4–6 giây (afinfo) bắt buộc.
- Việc 2: `capacitorDidLoad` dọn `tmp/tqd_tieng_tam_*` (ngay sau `xoaTepTam()`, trên hàng tiếng). Mac: tạo thư mục tạm sót → mở lại App → phải mất.
- Việc 3: sau khi đổi tên, `isExcludedFromBackup = true` (URLResourceValues); lỗi → xoá tệp, LOI. Mac: `xattr` 3 tệp tiếng có `com_apple_backup_excludeItem`.
- Việc 4: E3 ≥ 5000 ms → HONG=1 (tệp 40 giây và tệp MediaRecorder). Việc 5: thu_IOS9 ghim nguyên biểu thức chặn base64 + ca sát giới hạn (base64 của đúng 2 MB
  = 2 796 204 ký tự ≤ 2 796 208 được nhận; 2 MB + 1 bị chặn sau giải mã). Việc 6: K1 — ke_hoach.md:13, trang_thai.md:98, :100, :107 ghi rõ "chưa kiểm".
- Bài thử: thu_IOS9 37/37 (+6 ca, đỏ trên 45e96be — bằng chứng dưới), thu_IOS6 (id 61). Đột biến tay: 28 bị bắt · 0 lọt (+8: BV-bo-du-phong-fMP4,
  VS-du-phong-khong-cat-29-giay, BV-bo-co-khong-sao-luu, VS-co-sao-luu-hong-van-giu-tep, BV-khong-don-tep-tam-luc-mo, VS-gioi-han-base64-chat-qua,
  VS-mac-E3-khong-HONG, VS-mac-dung-tep-afconvert-thay-MediaRecorder).
- Máy Mac: một lượt "cả hai phần" (goi ~40 ph + nop ~20 ph) vượt hạn job 45 ph → lượt 4 = `[mac] goi` (ca cũ + ca mới), lượt 5 = `[mac] nop` (bản nộp + ảnh,
  để thu_IOS3/4 có lượt nop cùng băm tệp). Tổng 5 = mức chat cho (lời chat 12.12 ~16:50: "Máy Mac: chat cho phép tối đa 5 lượt tổng (đã dùng 3)"; phiếu D4 ghi 4).

## Phát hiện (tiếp — vòng sửa 1)
10. **Chat nâng `KHUNG_CAU_NOI` ở `.github/workflows/goi.yml:26` lên 3 khi gộp** (hiện `'2'`; `.github/scripts/phat_goi.sh:49-51` chặn gói `cau_noi` > số này →
    gói web `cau_noi: 3` sẽ "chờ"). Máy không sửa `.github/`. Hợp đồng dòng 28-30 ghi bước này. (K4 — ra-soát vòng 1 lỗi 2.)

## Lượt Mac 4/5 (605e741, `IOS-9 [mac] goi`) — 12.12 09:22 UTC (16:22 VN) — mọi ca MỚI ĐẠT; HỎNG 2 ca cũ D 1b / 1c (tải gói thử chậm hơn 40 giây — chập chờn); job 40 ph 24 s
- Bản chép `viec/IOS-9/so_anh/luot4/tom_tat.md`.
- **fMP4 (việc 1): ĐỌC ĐƯỢC.** MediaRecorder của WebKit trên iPhone ảo: `isSecureContext: true`, `MediaRecorder: function`, `isTypeSupported('audio/mp4'): true`,
  `getUserMedia: function`, AudioContext `running`, mime `audio/mp4; codecs=mp4a.40.2`, 31 222 byte, CÓ `moof` (mp4 phân mảnh) → `luuTieng` trả
  `{ am_thanh: "tqd_tieng_d3w.caf", giay: 5 }`; afinfo: caff, 1 kênh, 22 050 Hz, Int16, **4,990658 giây** (V3 61b ✓, V2 61 ✓). AVAudioFile đọc được thẳng —
  nhật ký khung: dự phòng AVAssetReader **0 lần** (dự phòng vẫn giữ, phòng bản iOS khác). E3 tệp thật: **22 ms** (tệp 40 giây: 44 ms).
- **iCloud (việc 3): ĐẠT** — 3 tệp tiếng (d3a, d3b, d3w) đều có xattr `com.apple.metadata:com_apple_backup_excludeItem`. Dọn tệp tạm lúc mở (việc 2): ĐẠT.
- ✗ D 1b / 1c (tự cập nhật — TQDGoi.swift, ci phần D KHÔNG đổi ở IOS-9): **[SỬA vòng sửa 2 — câu cũ "nơi đặt gói có nhận đủ tệp" SAI]** `may_goi.log` dòng 2-36 của lượt
  605e741: App tải goi.json + 34 tệp rồi DỪNG sau `/assets/index-Dnikqfrk.js`, KHÔNG tải cau_noi.json / index.html / sw.js; `log_tu_cap_nhat.txt` tiến trình 17754 có "goi.json hợp lệ" 09:35:52, không "tải xong" / "tệp gói hỏng". Xem Phát hiện 11.
- Tiếp: lượt 5/5 = `[mac] nop` (bản nộp + ảnh — để thu_IOS3/4 có lượt nop cùng băm tệp). Hết lượt lúc đó → xem mục "## Câu hỏi (vòng sửa 2)".

## Ra-soát vòng 2 (chat, 12.12 ~17:20)
=== BÁO CÁO SOÁT VÒNG 2 (chép nguyên) ===
KHÔNG ĐẠT
Phần sửa mã đúng hướng, 6/6 lỗi vòng 1 đã xử lý. Không đạt vì: ở HEAD e171e4e không còn lượt Mac goi nào ĐẠT trọn, npm test đỏ 5 bài, báo cáo + HEAD ĐÃ KIỂM chưa cập nhật, một câu báo cáo sai nhật ký.
LỖI TÌM ĐƯỢC:
- viec/IOS-9/trang_thai.md:221-222 — "nơi đặt gói có nhận đủ tệp (may_goi.log)" SAI: ket_qua/…/605e741…/may_goi.log dòng 2-36 cho thấy lượt 1b App chỉ gọi goi.json + 34 tệp rồi dừng sau /assets/index-Dnikqfrk.js, không tải cau_noi.json, index.html, sw.js; log_tu_cap_nhat.txt khớp (pid 17754 "goi.json hợp lệ" 09:35:52, không "tải xong" / "tệp gói hỏng"). Giải thích "chập chờn máy Mac" dựa dữ kiện sai. — K1
- Lượt 605e741 HỎNG (ma_thoat 1; ✗ D 1b, ✗ D 1c) — lượt goi duy nhất chạy mã đã sửa → D3 "mọi ca cũ (D) giữ ĐẠT" chưa có bằng chứng cho mã hiện tại; đã dùng 5/5. — K3/nghiệm thu
- phieu.md:55 (D4 tối đa 4 lượt) + trang_thai.md:207-208 — đã đẩy 5 lượt; "Tổng 5 = mức chat cho" không dẫn nguồn; danh sách lượt Mac thu_IOS1–5 chưa cập nhật. — K1/D4
- npm test 27 đạt · 5 hỏng: thu_IOS1/2/3/4 (băm khác b9d9f69/edf41c8), thu_IOS5 B-KHOA (cong_cu/thu_IOS5.js:196 — TQDKhung.swift, thu.js, mac_dung.sh, cham_trang_thu.js khác lượt 2). D5 chỉ miễn thu_IOS3 E1b. — D5
- trang_thai.md:172 — HEAD ĐÃ KIỂM 5152bcb chưa cập nhật; báo cáo 7 mục (:136-170) còn số cũ (thu_IOS9 31/31 → 37; D2 20 → 28; "3 lượt (≤ 4)"). — D5/D6
- trang_thai.md:223 — "xem Câu hỏi 1" nhưng mục Câu hỏi (:117-118) ghi "Không có câu hỏi chặn việc"; hết lượt goi lẽ ra phải là Câu hỏi. — K4 nhỏ
NGHI NGỜ:
- TQDKhung.swift:264-285 docAsset chưa chạy lần nào (Mac: dự phòng 0 lần — AVAudioFile đọc thẳng được fMP4); CMBlockBufferCopyDataBytes n*2, n==0 → break chỉ kiểm mặt chữ; sau vòng lặp không xét doc.status == .failed → đọc hỏng giữa chừng trả tiếng cụt mà báo thành công. trang_thai.md:219 không ghi "chưa kiểm".
- TQDKhung.swift:227+231 — ghi đè cùng id: replaceItemAt lỗi thì catch xoá luôn tệp cũ ở dich (hợp LOI, nhưng là hành vi mới).
- Cờ iCloud khi ghi đè chưa kiểm trên Mac: dòng kiểm xattr (mac_dung.sh:200) trước ca 46 ghi đè d3a (:210); 3 tệp kiểm đều đi moveItem.
- D 1b treo: không do vòng sửa (TQDGoi.swift + phần D không đổi), App treo ở một lần tải giữa chừng > 40 giây; hạn mỗi lượt gọi 60 giây (TQDGoi.swift:159), App bị tắt trước khi hết hạn. IOS-5 1c từng "hỏng không rõ vì sao". Có thể lỗi thật lặp lại.
NGHIỆM THU: 18/22 · thiếu: D3 (D 1b/1c hỏng trên mã hiện tại), D4 (5 > 4, danh sách lượt chưa cập nhật), D5 (npm test 5 hỏng, HEAD ĐÃ KIỂM cũ), D6 (báo cáo 7 mục chưa cập nhật). Đạt: fMP4 (605e741 dùng MediaRecorder WebKit thật, isSecureContext true, audio/mp4 mp4a.40.2, 31 222 byte có moof, luuTieng → tqd_tieng_d3w.caf 5 s, afinfo caff 22 050 Hz Int16 4,990658 s, đường AVAudioFile); cờ iCloud (3 tệp có xattr); dọn tệp tạm (:393, hàng hangTieng nối tiếp); E3 ≥ 5000 ms → HONG; ca sát 2 MB ghim; K1 4 câu vòng 1 đã ghi chưa kiểm; vòng sửa 6/6; đột biến 28 bắt · 0 lọt.
CHƯA SOÁT ĐƯỢC: kết quả lượt 5 (e171e4e) chưa có; Swift không dịch trên Linux; đường docAsset khi chạy thật; micro thật, chuông thật, getPending (chuyển TestFlight).
BÀI HỌC: KHOÁ — trước khi gọi ca Mac hỏng là "chập chờn", đối chiếu may_goi.log với nhật ký khung theo tiến trình, ghi số tệp đã nhận. NGUYÊN TẮC — lượt Mac cuối của phiếu phải là goi ĐẠT trọn trên mã hiện tại hoặc có Câu hỏi xin thêm lượt; không dùng lượt cuối cho nop khi goi còn ✗. NGUYÊN TẮC — đường dự phòng chưa từng chạy phải ghi "chưa kiểm" hoặc có ca ép đi qua.
=== HẾT ===

## Vòng sửa 2 — 12.12 17:25 VN (máy)
- Chat cho phép thêm lượt 6 = `[mac] goi` (12.12 17:20).
- Việc 1: `docAsset` — sau vòng lặp `guard doc.status == .completed || daGhi >= toiDa else { return nil }` (đọc hỏng / dừng giữa chừng → KHONG_HO_TRO, không báo thành
  công với tiếng cụt). Đường `docAsset` **CHƯA KIỂM khi chạy thật**: lượt 4 nhật ký khung "dự phòng AVAssetReader 0 lần" (AVAudioFile đọc thẳng được fMP4 của WebKit);
  chỉ có ca đọc mã (thu_IOS9) + dịch được trên Mac.
- Việc 2: ca Mac kiểm lại xattr `com_apple_backup_excludeItem` NGAY sau ca 46 (ghi đè cùng id d3a — đường replaceItemAt).
- Việc 3: sửa câu sai trang_thai (D 1b/1c) theo may_goi.log + log_tu_cap_nhat.txt; Phát hiện 11 dưới. KHÔNG sửa TQDGoi.
- Bài thử: thu_IOS9 39/39 (+2 ca vòng sửa 2); đột biến tay 31 bị bắt · 0 lọt (+3: VS-du-phong-tieng-cut-bao-thanh-cong, VS-mac-icloud46-khong-HONG, BV-go-kiem-icloud46).
- Hành vi mới đã biết (ra-soát nghi ngờ 2): ghi đè cùng id mà replaceItemAt lỗi → catch xoá luôn tệp cũ, trả LOI (App web coi như lưu hỏng — tiếng cũ mất). Giữ: không để
  tệp lửng lơ thiếu cờ sao lưu; ghi để chat biết.

## Phát hiện (tiếp — vòng sửa 2)
11. **D 1b / 1c lượt 4 (605e741) — App ngừng tải gói thử giữa chừng**: `may_goi.log` dòng 2-36: goi.json + 34 tệp, dừng sau `/assets/index-Dnikqfrk.js`, không tải
    cau_noi.json / index.html / sw.js; `log_tu_cap_nhat.txt` tiến trình 17754: "goi.json hợp lệ" 09:35:52, không có "tải xong" / "tệp gói hỏng". `cho_tai` chờ 40 giây rồi
    `mo_cho` tắt App (hạn mỗi lượt gọi 60 giây — TQDGoi.swift:159, chưa hết). TQDGoi.swift + phần D không đổi ở IOS-9; lượt 1, 2 cùng mã tự cập nhật ĐẠT. Nguyên nhân
    CHƯA RÕ (có thể một lần tải treo > 40 giây — lỗi thật, như IOS-5 1c "hỏng không rõ vì sao"). Đề xuất: lặp lại thì chuyển IOS-8 (bài thử bền / nhật ký từng tệp).
    Không sửa TQDGoi trong việc này.

## Lượt Mac 5 (e171e4e, `IOS-9 [mac] nop`) — 12.12 10:05 UTC (17:05 VN) — ĐẠT trọn (tổng 1613 s)
- Bản chép `viec/IOS-9/so_anh/luot5/tom_tat.md`. C3 bản nộp không ký + kiểm ĐẠT + 6 bản hỏng; 12 ảnh ✓. Mã = vòng sửa 1 (trước mục 1 vòng sửa 2).

## Lượt Mac 6 — `[mac] goi` (đẩy 12.12 ~17:35 VN) — lý do chọn goi, không nop
- Lời chat 17:20: "lượt 6 = `[mac] nop` … và nop chạy đủ ca D". Mã thật `ci/mac_dung.sh:55` (phần `nop` bỏ mở App) và `:83` (`if [ "$PHAN" != nop ]` — phần IOS-2: D, C2 trang
  thử, V3) → lượt `nop` KHÔNG chạy ca D / V2 / V3. Chạy cả hai phần (không chữ goi/nop) ≈ 40 + 20 phút > hạn job 45 phút (`.github/workflows/mac.yml`). Thiếu nghiệm thu là
  D3 (D 1b/1c + mọi ca trên mã hiện tại) → lượt 6 = `goi`. Bản nộp + ảnh: lượt 5 (e171e4e) ĐẠT trên mã chỉ khác mục 1 vòng sửa 2 (một dòng guard trong `docAsset`) —
  thu_IOS3 / thu_IOS4 sẽ lệch băm với lượt 5: xem Câu hỏi (vòng sửa 2).

## Lượt Mac 6 (362318e, `IOS-9 [mac] goi`) — 12.12 10:34 UTC (17:34 VN) — ĐẠT trọn (109 dòng ✓, tổng 2432 s, job 41 ph 12 s)
- Bản chép `viec/IOS-9/so_anh/luot6/tom_tat.md`. D 1a–12c ĐẠT (cả D 1b / 1c); V2 1–32, 40–49, 58–61 ĐẠT; V3 40b, 41b, 61b (MediaRecorder WebKit: mp4 phân mảnh có `moof`,
  30 429 byte → caf **4,969342 giây**), 16, 17, icloud (3 tệp), **icloud46 (ghi đè cùng id vẫn có cờ)**, tam ĐẠT. E3: 55 ms (40 giây) / 40 ms (MediaRecorder).
  Dự phòng AVAssetReader: 0 lần (CHƯA KIỂM khi chạy thật). V3 4: CHƯA KIỂM (chuyển TestFlight — chat chấp nhận).
- Danh sách lượt Mac: thu_IOS1, thu_IOS2 = lượt 6; thu_IOS5 B-KHOA = băm tệp ở lượt 6; thu_IOS3 = lượt 6 + lượt 5 (nop); thu_IOS4 A5 = lượt 5.

## Câu hỏi (vòng sửa 2)
1. **Bản nộp + ảnh trên mã cuối**: lượt nop cuối là lượt 5 (e171e4e, ĐẠT trọn) — mã khác mã cuối ở `TQDKhung.swift` (một dòng `guard doc.status …` trong `docAsset`)
   và `ci/mac_dung.sh` (dòng kiểm icloud46). Vì vậy thu_IOS3 (ô 26 tệp trùng lượt Mac) và thu_IOS4 A5 ĐỎ do lệch băm với lượt 5. Phần `nop` không chạy ca D
   (`ci/mac_dung.sh:55, :83`), và chạy cả hai phần một lượt vượt hạn job 45 phút → không gộp được vào lượt 6. Chat chọn: (a) cho lượt 7 = `[mac] nop` trên mã cuối
   (~20 phút) rồi máy cập nhật thu_IOS3 / thu_IOS4; hoặc (b) chấp nhận lượt 5 (bản nộp dựng được trên mã chỉ khác một dòng guard + dòng kiểm Mac; lượt 6 đã dịch + chạy
   mã cuối). Máy KHÔNG tự đẩy lượt 7.

## Báo cáo 7 mục — CẬP NHẬT sau vòng sửa 1 + 2 (thay số cũ ở mục báo cáo phía trên)
1. VIỆC: IOS-9 — ghi âm nhắc việc trong App iPhone + bảng Chia sẻ huỷ trong Zalo không mất tệp; vòng sửa 1 (6/6 lỗi soát vòng 1) + vòng sửa 2.
2. ĐÃ SỬA: như mục 2 phía trên, thêm: B1 đọc tệp THẬT của MediaRecorder WebKit (mp4 phân mảnh) — Mac lượt 4 + 6 ĐẠT (≈ 5 giây); dự phòng AVAssetReader (không báo thành
   công khi đọc hỏng — CHƯA KIỂM khi chạy thật); tiếng không vào sao lưu (isExcludedFromBackup, cả khi ghi đè — Mac xattr); dọn tệp tạm lúc mở App; E3 ≥ 5000 ms → hỏng;
   ca sát 2 MB. D3 ĐẠT trên mã cuối (lượt 6); vế getPending 3 nhắc: chat chấp nhận chuyển TestFlight. D4: 6 lượt (phiếu 4; chat cho 5 lúc 16:50, 6 lúc 17:20).
   D5: `npm test` 30 đạt · 2 hỏng — thu_IOS3 (E1b ảnh + lệch băm lượt nop 5) và thu_IOS4 A5 (lệch băm lượt nop 5) — xem Câu hỏi (vòng sửa 2) 1.
3. BÀI THỬ: thu_IOS9 39/39 (đỏ trên gốc 10/39, trên e171e4e 37/39); thu_KHUNG 3; thu_IOS1 25; thu_IOS2 32; thu_IOS3 71/73; thu_IOS4 70/71; thu_IOS5 54; thu_IOS6 49;
   thu_IOS7 15. Đột biến tay 31 bị bắt · 0 lọt. Mac: 1 goi HỎNG (chấm afinfo) · 2 goi ĐẠT · 3 nop ĐẠT · 4 goi HỎNG D 1b/1c (Phát hiện 11) · 5 nop ĐẠT · 6 goi ĐẠT trọn.
4. ĐÃ RÀ K4: như trên + `.github/workflows/goi.yml:26` KHUNG_CAU_NOI và `.github/scripts/phat_goi.sh:49-51` (file chat — Phát hiện 10).
5. CHƯA KIỂM: hộp micro thật; 3 nhắc có tiếng khi có quyền + tiếng phát thật (App đóng / mở); chuông khi tệp đã xoá; huỷ trong Zalo thật; đường dự phòng `docAsset`
   khi chạy thật; nguyên nhân D 1b/1c lượt 4 (Phát hiện 11); bản nộp trên mã cuối (Câu hỏi 1).
6. GIT: nhánh viec/IOS-9, mốc 3ab6a0a^; không merge / PR / main. 6 lượt `[mac]`.
7. BÀI HỌC: KHOÁ — ca Mac của hàm nhận tệp từ App web dùng tệp do CHÍNH WebKit tạo (trang thử TRANG.ghiAm); mẫu afinfo Xcode 26 trong thu_IOS9. NGUYÊN TẮC — trước khi
   gọi ca Mac hỏng là "chập chờn", đối chiếu may_goi.log với nhật ký khung theo tiến trình (lỗi vòng 2); đường dự phòng chưa chạy ghi "chưa kiểm"; mỗi giới hạn có ca
   sát giới hạn vẫn nhận; lượt Mac cuối là goi ĐẠT trọn trên mã cuối hoặc có Câu hỏi. Đề xuất ngoài Phạm vi: tách phần goi / nop hoặc nâng hạn job (sát 41/45 phút).

## Ảnh hưởng tới POS / App KH: không
Lệnh ra ngoài kho: chỉ `git clone --depth 1 https://github.com/tuquyduong/APP-KH /tmp/appkh-ios9` (đọc). Không gọi POS thật, không dữ liệu khách thật.

## Kiểm cuối vòng sửa 2 — 12.12 18:20 VN (HEAD 97926dd, cây sạch)
- `npm test`: 30 đạt · 2 hỏng (thu_IOS3: lệch băm lượt nop 5 + E1b; thu_IOS4 A5: lệch băm lượt nop 5) — Câu hỏi (vòng sửa 2) 1.
- `node tu_chay/cong.js tinh . 3ab6a0a^ HEAD viec/IOS-9`:
  ✗ [A7] commit 3ab6a0a "PHIEU: IOS-9 …" đổi cả file ngoài viec/IOS-9/: thiet_ke/HOP_DONG_CAU_NOI_IOS.md
  ✗ [A6] file luật `thiet_ke/HOP_DONG_CAU_NOI_IOS.md` phải ghi ĐÚNG TÊN trong Phạm vi (glob chung không mở được file luật)
  ✗ [A19] "HEAD ĐÃ KIỂM: 5152bcb" cũ hơn commit 97926dd đổi code (sửa bằng dòng cuối tệp này)
- `node tu_chay/cong.js chay . 3ab6a0a^ HEAD viec/IOS-9`:
  ✗ [A13] `npm test` đỏ:
  ✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:
  ✗ [A11] bài thử `cong_cu/thu_IOS3.js` ĐỎ trên code PR (thoát 1) — bài thử phải xanh sau khi vá:
  ✗ [A11] bài thử `cong_cu/thu_IOS4.js` ĐỎ trên code PR (thoát 1) — bài thử phải xanh sau khi vá:
  ✗ CỔNG ĐỎ (CHẠY) — 4 lý do
  → cả 4 từ thu_IOS3 / thu_IOS4 (lệch băm với lượt nop 5 + E1b ảnh). Không có ✗ A11 "xanh trên gốc", A12, A16.

HEAD ĐÃ KIỂM: 97926dd
