# IOS-9 — kế hoạch (gốc 3ab6a0a · mốc cổng 3ab6a0a^ = 6c70ca4) — không chờ duyệt (phiếu)

Đã đọc: phiếu A–E; CLAUDE.md §6, §8, §10; KHUON_LOI.md; CHECKLIST_IOS.md (Quyền: xin khi cần, câu nguyên văn; nhãn riêng tư); viec/IOS-7/trang_thai.md
(Phát hiện 7, Bài học); thiet_ke/HOP_DONG_CAU_NOI_IOS.md mục 2c (dòng 82-96, khối máy đọc 129-157); ios/App/App/TQDKhung.swift (cả tệp);
ci/mac_dung.sh (cả tệp); cong_cu/cham_trang_thu.js, trang_thu_cau_noi/thu.js, hop_dong_v2.js, vec_thu_goi.json, thu_IOS1–7, thu_KHUNG;
APP-KH main fdbc97f `src/iphone.js:63-99, 220-245` (chỉ đọc); node_modules Capacitor iOS 8.6.3 + LocalNotifications 8.3.1 (dòng ghi dưới).

## A — Micro
- A1 (+2 dòng Info.plist): `NSMicrophoneUsageDescription` = NGUYÊN VĂN câu phiếu A1, đặt ngay sau câu vị trí. Không InfoPlist.strings.
- A2 — **Capacitor ĐÃ CÓ, không viết thêm**: `node_modules/@capacitor/ios/Capacitor/Capacitor/WebViewDelegationHandler.swift:50-58`
  `requestMediaCapturePermissionFor … decisionHandler(.grant)`; `CAPBridgeViewController.swift:44` tạo handler, `:320` `aWebView.uiDelegate = delegationHandler`.
  → WebKit không hỏi hộp theo nguồn; iOS hỏi ĐÚNG một hộp (câu A1) lúc App web gọi getUserMedia lần đầu. Khung không xin micro lúc mở (không AVAudioSession).
  Camera: Capacitor cũng `.grant` cho camera, nhưng Info.plist KHÔNG có `NSCameraUsageDescription` → (CHƯA KIỂM — vòng sửa 1, K1: không có file:dòng / lệnh chứng minh WebKit từ chối camera khi thiếu câu; chỉ kiểm vắng khoá ở thu_IOS9 A2) — đúng ý
  "chỉ micro" mà không thêm dòng nào. Phương án B (khung tự viết uiDelegate chỉ cho `capacitor://localhost` + chỉ micro): +15 dòng, phải bọc lại delegate của
  Capacitor (nó còn lo alert / confirm / prompt / mở cửa sổ) — rủi ro hỏng các hộp đó; phiếu cho "CÓ thì không viết thêm" → chọn A.
- A3: không thêm `UIBackgroundModes`.

## B — Hàm khung v3 (TQDKhung.swift, +~85 dòng)
- B1 `luuTieng` — phương án A (chọn): AVAudioFile đọc (mọi định dạng AudioToolbox đọc được; mp4 của MediaRecorder WebKit được gợi ý đuôi .m4a theo "ftyp")
  → AVAudioConverter về Float32 mono 22 050 Hz → AVAudioFile ghi `.caf` Linear PCM 16-bit; CẮT bằng đếm khung (≤ 29 × 22 050) trước mỗi lần ghi.
  Ghi vào thư mục tạm `tmp/tqd_tieng_tam_<uuid>/ra.caf` → `moveItem` (chưa có) / `replaceItemAt` (ghi đè) vào `Library/Sounds/tqd_tieng_<id>.caf`; `defer` xoá thư mục tạm.
  Phương án B (AVAssetReader + AVAssetWriter): ~+40 dòng, nhiều đối tượng hơn, không lợi gì cho tệp ≤ 29 giây → bỏ.
  Kiểm: id đúng mẫu; chuỗi base64 ≤ 2 MB × 4/3 (+8) trước khi giải mã (không giải mã chuỗi khổng lồ); SAU giải mã 1…2 097 152 byte (E2: App đo trên chuỗi, khung đo sau
  giải mã — khớp); đã có 10 tệp `tqd_tieng_*.caf` CÓ THẬT (E6) mà id mới → LOI; ghi đè cùng id được. Không đọc được → KHONG_HO_TRO. Trả `{ am_thanh, giay }` (1 số lẻ).
- B2 `xoaTieng` — có khoá `id`: phải đúng mẫu (sai / không phải chuỗi → LOI, KHÔNG rơi về "xoá hết"); có id → xoá đúng một tệp; không khoá → mọi
  `tqd_tieng_*.caf` (lọc tiền tố + đuôi, không đụng tệp khác). Trả `{ da_xoa }`.
- Câu kỹ thuật tự chọn (ít dòng + an toàn): (1) cả hai hàm chạy trên MỘT hàng nối tiếp `hangTieng` — hai lời gọi cùng lúc không vượt 10, không xoá giữa lúc ghi;
  (2) cả hai đòi `trangCuaKhung()` như mọi hàm v2 (trang lạ không ghi được vào Library/Sounds); (3) 22 050 Hz mono 16-bit (phiếu: "là đủ") — 29 giây ≈ 1,3 MB.
- B3 — **nhánh hai của phiếu (khung không chen)**: APP-KH `src/iphone.js:71` đặt `sound: am_thanh` (khớp mẫu) rồi `:98` gọi thẳng `LocalNotifications.schedule`.
  Plugin 8.3.1: `LocalNotificationsPlugin.swift:472-474` `content.sound = resolveSound(sound)`; `:493-512` `resolveSound` tìm trong `<App>/public|www` của gói mang
  sẵn rồi `UNNotificationSound(named:)` → iOS tìm tên trong `Library/Sounds`; `:596-598` `on.second`. Tệp không có → iOS dùng chuông mặc định (hợp đồng 2c dòng 91;
  CHƯA KIỂM trên máy thật). Không viết lớp chen. Ca Mac D3: 3 nhắc có `sound`.
- B4 `CAU_NOI = 3` (một hằng: `thongTin` + `TQDGoi.tai(cauNoi:)` → nhận gói ≤ 3). Đổi theo: `cong_cu/hop_dong_v2.js` CAU_NOI 3, `vec_thu_goi.json` cau_noi_toi_da 3
  (cau-noi-3 OK, cau-noi-4 CAU_NOI), gói thử Mac CAUNOI ký cau_noi 4.
- B5 không đổi hàm 1–15: thu_IOS9 so băm thân từng hàm cũ với bản 6c70ca4.

## C — luuTep (1 dòng)
- C1 bỏ vế `loi == nil`: `if loai != nil && !xong && vc?.presentingViewController != nil { return }`. Nhánh trả giữ (bảng đã đóng + lỗi → LOI).

## D — Thử
- D1 `cong_cu/thu_IOS9.js` MỚI (đỏ trên gốc) — ánh xạ 1-1: A1, A2 (đọc mã Capacitor + khung không viết lại + không NSCamera), A3, B1 (hằng, Library/Sounds, tạm → đổi tên,
  cắt 29 giây, 10 tệp, mã lỗi), B2, B3/E1 (mã plugin), B4, B5 (băm thân hàm), C1, D3 (đoạn Mac + chạy thật đoạn chấm với afinfo giả + bộ chấm), D7, E4.
  Bài cũ sửa (đỏ trên gốc): thu_KHUNG (v1 → v2 + 2c), thu_IOS1 (CAU_NOI 3 + lượt Mac), thu_IOS2 (cặp 16/17 + khoá micro + lượt Mac), thu_IOS3 / thu_IOS4 (lượt Mac;
  thu_IOS4 cau_noi 4 > 3), thu_IOS5 (B1 CAU_NOI 3 + B-KHOA), thu_IOS6 (thân hàm báo C1, băm Info.plist, bộ chấm id mới), thu_IOS7 (3 vế, băm hợp đồng v3).
- D2 `viec/IOS-9/dot_bien_tay.js` ≥ 8: 8 của phiếu, trong đó "không kiểm tệp có trước khi gắn sound" → **khung chen vào hàm 4 gắn sound không kiểm** (khung không
  chen nên đột biến gốc không áp được; bài thử bắt mọi lần khung đụng UNNotificationSound / LocalNotifications) + vài đột biến thêm.
- D3 ca Mac mới trong `cau_noi_c` (id 40–49, 58–60): say → afconvert m4a ~5 giây; tệp 40 giây (sin 440 Hz, node viết WAV → afconvert m4a); afinfo; tệp tạm; 10 tệp
  (8 bản chép + 2 qua khung; tệp KHÁC tiền tố / đuôi để kiểm xoá); E3 in ms. Hàm 4: iPhone ảo KHÔNG bấm được hộp hỏi quyền nhắc (IOS-2 trở đi CHƯA KIỂM) →
  schedule có sound chạy SAU các hộp, treo là đúng; có quyền mới chấm getPending 3 + tên âm thanh trong kho nhắc của iPhone ảo; không quyền → dòng "CHƯA KIỂM".
  Micro thật: CHƯA KIỂM (chủ quán thử TestFlight CN 13.12).
- D4 tối đa 4 lượt: lượt 1 `goi` khi Linux xanh (trừ ô cổng Mac); lượt `nop` cuối. Lượt Mac đang chạy → không đẩy gì.
- D7 PrivacyInfo KHÔNG đổi: tiếng chỉ lưu trên máy (Library/Sounds), khung không gửi đi đâu → không "thu thập" theo định nghĩa Apple (dữ liệu rời máy).
  Chính sách riêng tư v3 Điều 4, 9 đã có (hợp đồng 2c dòng 92). thu_IOS9 D7 so byte.

## E — Trả lời App KH
- E1 = B3 (nhánh hai). E2 khớp (khung đo sau giải mã). E3 Mac in ms của tệp 40 giây (đổi 29 giây). E4 xem `trang_thai.md` Phát hiện 1: CÓ banner + CÓ kêu khi App mở
  (`LocalNotificationsHandler.swift:26-71`, mặc định `[.badge, .sound, .banner, .list]`). E5 = A2. E6 không thêm hàm; 10 tệp đếm theo tệp có thật.

## Đường song song (K4) đã rà
- Mọi chỗ đọc `CAU_NOI` / `cau_noi`: TQDKhung.swift (1 hằng), TQDGoi (tham số), ci/ky_goi.js (tham số), kiem_ban_nop.sh (đọc hằng Swift), vec, gói thử, bộ chấm id 1.
- Mọi chỗ ghim băm hợp đồng / hop_dong_v2 / Info.plist / Swift: thu_IOS5 KHOA_MAC, thu_IOS6 (Info.plist), thu_IOS7 A4, thu_IOS1/2/3/4 danh sách lượt Mac.
- Các luồng hợp lệ không bị chặn (K5): luuTep (chỉ bỏ một vế), hàm 1–15 giữ băm, gói cau_noi 1/2 vẫn nhận.
