# IOS-9 — Ghi âm nhắc việc trong App iPhone (micro + tiếng ghi âm làm chuông nhắc) + bảng Chia sẻ huỷ trong Zalo không mất tệp

<!-- Chat iPhone soạn 11.12.2026 16:30 — chủ quán chốt 15:47 "1 làm, câu micro OK; 2 làm". **Opus**, KHÔNG chờ duyệt kế hoạch.
     Gốc: viec/IOS-7 6c70ca4 (= nội dung main sau khi gộp IOS-7 / PR #6). Đọc: CLAUDE.md (§6, §8, §10), viec/IOS-7/trang_thai.md (Phát hiện 7, Bài học), thiet_ke/HOP_DONG_CAU_NOI_IOS.md
     (mục 2c v3, chat chép NGUYÊN bản App KH main vào kho cùng commit PHIEU), App web APP-KH `src/tiengNhac.js` + `src/iphone.js` (chỉ đọc).
     Hạn (chat sửa 12.12 08:40): xong + ra-soát ĐẠT trước **16:00 T7 12.12** (chat gộp 17:00, App KH gộp phần web `cau_noi: 3` trước 20:00, bản nộp TestFlight tối T7). Không thêm thư viện / plugin.
     Nhớ Bài học IOS-6/7: KHÔNG đẩy commit khi lượt Mac đang chạy; KHÔNG viết chữ mở-ngoặc mac đóng-ngoặc trong lời commit trừ commit cố ý chạy Mac;
     ở chiều MỞ bảng không dùng presentedViewController làm dấu "bảng đang mở". -->

## Bối cảnh (đọc kỹ)
- App web đã có ghi âm nhắc việc (KH-NHAC-2, `src/tiengNhac.js`): ghi bằng MediaRecorder ≤ 25 giây, lưu IndexedDB trên máy, phát lặp 1–3 lần cách 30 giây. Phần web cho App iPhone
  (KH-IOS-GHIAM) ĐÃ gộp main APP-KH: chỉ gọi hàm 16 / 17 / `am_thanh` khi `thongTin().cau_noi >= 3` (`khungV3()` trong `src/iphone.js`).
- Trong App iPhone, nhắc việc là thông báo trên máy (hàm 4, LocalNotifications) → kêu cả khi App đóng. Muốn "nhắc bằng tiếng khách tự ghi" thì tiếng phải thành **âm thanh
  của thông báo**: tệp trong `Library/Sounds` của App, định dạng iOS nhận cho chuông (caf PCM / IMA4), < 30 giây.
- Chia việc (hợp đồng v3): **App web** ghi âm (MediaRecorder trong khung) → gửi tệp cho khung (hàm 16) → khung đổi sang caf, cất vào `Library/Sounds`, trả tên tệp →
  App web đặt nhắc (hàm 4) kèm `am_thanh` = tên tệp; lặp 1–3 lần = App web tự gửi 1–3 nhắc cách 30 giây. Xoá tiếng / Đăng xuất → hàm 17.

## Nghiệm thu

### A. Micro trong khung
- A1 `Info.plist` thêm `NSMicrophoneUsageDescription` = NGUYÊN VĂN câu chủ quán chốt 11.12:
  "Micro chỉ dùng khi bạn tự ghi âm lời nhắc. Tiếng ghi âm chỉ lưu trên máy này, không gửi đi đâu."
- A2 `getUserMedia({ audio: true })` trong khung chạy: iOS hỏi quyền micro ĐÚNG MỘT hộp (câu A1), không có thêm hộp của WebKit hỏi theo nguồn `capacitor://localhost`.
  Đọc mã Capacitor 8.6.3 (`node_modules/@capacitor/ios`, `WebViewDelegationHandler`) xem đã có `requestMediaCapturePermissionFor` trả `.grant` chưa — CÓ thì không viết thêm
  (ghi file + dòng vào ke_hoach); CHƯA thì khung trả `.grant` CHỈ cho nguồn `capacitor://localhost` và CHỈ loại micro (camera → `.deny`). Không xin micro lúc mở App.
- A3 Không bật ghi âm nền (`UIBackgroundModes` không thêm `audio`).

### B. Hàm khung mới (hợp đồng v3 — mục 2c `thiet_ke/HOP_DONG_CAU_NOI_IOS.md`)
- B1 `TQDKhung.luuTieng({ id, du_lieu })` — `id` khớp `^[A-Za-z0-9_-]{1,40}$`; `du_lieu` = base64 của tệp MediaRecorder (audio/mp4 hoặc audio/webm…), ≤ 2 MB sau giải mã.
  Đổi sang `.caf` Linear PCM 16-bit mono (22 050 Hz là đủ) bằng AVFoundation (AVAssetReader/AVAudioFile — không thư viện ngoài), CẮT còn ≤ 29 giây, ghi
  `Library/Sounds/tqd_tieng_<id>.caf` (ghi tệp tạm rồi đổi tên — không để tệp dở). Trả `{ am_thanh: "tqd_tieng_<id>.caf", giay: <số> }`.
  Sai `id` / thiếu / quá cỡ → `{ loi: "LOI" }`; không đọc được âm thanh → `{ loi: "KHONG_HO_TRO" }`. Tối đa 10 tệp `tqd_tieng_*` (thêm cái thứ 11 → `{ loi: "LOI" }`;
  ghi đè cùng `id` không tính là thêm).
- B2 `TQDKhung.xoaTieng({ id? })` — có `id` → xoá đúng tệp đó; không `id` → xoá MỌI `tqd_tieng_*.caf` (Đăng xuất / khách khác đăng nhập). Trả `{ da_xoa: n }`. Không đụng tệp khác.
- B3 Hàm 4 (`dongBoNhacMay`): mỗi nhắc nhận thêm `am_thanh?` (tên tệp B1). Khung đặt `sound: am_thanh` CHỈ khi tệp có thật trong `Library/Sounds`; không có → chuông mặc định
  (không lỗi). `luc` nhận thêm dạng có giây `"YYYY-MM-DDTHH:mm:ss"`; `lap` nhận thêm `giay?` (0–59) → `on: { hour, minute, second }`. Giới hạn ≤ 60 nhắc giữ nguyên.
  Nếu hàm 4 đi thẳng từ App web tới plugin LocalNotifications (khung không chen vào) thì B3 chỉ là: xác nhận plugin 8.3.1 nhận `sound` tên tệp trong `Library/Sounds` + `on.second`
  (đọc mã plugin, ghi file + dòng) và ca Mac D3 — KHÔNG viết lớp chen mới.
- B4 `thongTin()` trả `cau_noi: 3`. Khung nhận gói web `cau_noi` ≤ 3.
- B5 Không đổi hàm 1–15 nào khác (tên, tham số, trả về, mã lỗi).

### C. Bảng Chia sẻ — huỷ trong Zalo không mất tệp (IOS-7 Phát hiện 7)
- C1 Hàm báo của `luuTep`: bỏ vế `loi == nil` → điều kiện bỏ qua là `loai != nil && !xong && vc?.presentingViewController != nil` (bảng còn mở thì dù hoạt động báo lỗi
  vẫn chờ lần báo khi bảng đóng). Mọi nhánh khác giữ như IOS-7.

### D. Thử
- D1 Bài MỚI `cong_cu/thu_IOS9.js` (đỏ trên gốc): A1 câu NGUYÊN VĂN; A2 (đọc mã Capacitor hoặc khung); A3; B1–B5 (tên hàm, đường dẫn `Library/Sounds`, tiền tố `tqd_tieng_`,
  ≤ 29 giây, ≤ 10 tệp, đổi tên sau khi ghi, `sound` chỉ khi tệp có); C1. Sửa thu_IOS7 / hop_dong_v2 / bài nào ghim băm hợp đồng cho khớp v3 (vế `loi == nil` đã bỏ) — đỏ trên gốc.
- D2 Đột biến tay `viec/IOS-9/dot_bien_tay.js` ≥ 8: bỏ câu micro · grant cả camera · không cắt 29 giây · ghi thẳng không qua tệp tạm · không kiểm tệp có trước khi gắn `sound` ·
  xoaTieng không id xoá cả tệp khác tiền tố · bỏ giới hạn 10 tệp · giữ vế `loi == nil`.
- D3 Ca Mac MỚI trong `ci/mac_dung.sh` (iPhone ảo, trang thử gọi hàm như App web): tạo tệp âm thanh thật trên Mac (`say` → `afconvert` ra m4a ~5 giây) → base64 → `luuTieng` →
  tệp `.caf` có trong `Library/Sounds` của App trên iPhone ảo, `afinfo` đọc được, ≤ 29 giây (dấu dương tính); tệp 40 giây → cắt còn ≤ 29; `dongBoNhacMay` 3 nhắc cách 30 giây
  có `am_thanh` → `getPending` thấy đủ 3 + đúng tên âm thanh; `xoaTieng({})` → hết tệp `tqd_tieng_*`; mọi ca cũ (V2 1–32, D) giữ ĐẠT.
  Micro thật không thử được trên iPhone ảo → ghi CHƯA KIỂM, chủ quán thử trên TestFlight CN 13.12.
- D4 Máy Mac tối đa **4 lượt** (kho công khai — miễn phí): lượt `goi` tới khi D3 + ca cũ ĐẠT, lượt cuối `nop` (bản nộp không ký đạt). Cập nhật danh sách lượt Mac thu_IOS1–7.
  Ảnh App Store trong lượt nop được phép hỏng (E1b — việc ảnh sau).
- D5 `npm test`, `--day-du`, cổng `tinh` + `chay` ĐẠT trừ thu_IOS3 E1b / ô ảnh N. `HEAD ĐÃ KIỂM` trước `/ra-soat`; tối đa 3 vòng sửa.
- D6 Giai đoạn A, B, C, D ghi `trang_thai.md` + push (CLAUDE.md §10). Báo cáo 7 mục + "Ảnh hưởng tới POS / App KH: không".
- D7 `PrivacyInfo.xcprivacy`: KHÔNG thêm loại dữ liệu (tiếng chỉ trên máy, không thu) — ghi lý do trong ke_hoach.

### E. Bổ sung của chat 12.12 08:40 — trả lời câu hỏi App KH (`viec/KH-IOS-GHIAM/phieu.md` mục Câu hỏi ở APP-KH, chỉ đọc)
- E1 (câu 1) App web đặt `am_thanh` vào trường `sound` của `LocalNotifications.schedule` → đúng nhánh thứ hai của B3 (khung không chen). Xác nhận bằng đọc mã plugin.
- E2 (câu 2) App đo ≤ 2 MB trên chuỗi base64 (luôn nhỏ hơn tệp giải mã) → khung đo SAU giải mã ≤ 2 MB như B1; hai cách khớp, không đổi.
- E3 (câu 3) App hẹn 20 giây cho hàm 16. Ca Mac D3 IN thời gian `luuTieng` cho tệp ~29 giây; phải < 5 giây trên iPhone ảo. Quá → ghi `## Phát hiện`.
- E4 (câu 4 — kêu đôi khi App đang mở) Đọc mã plugin LocalNotifications 8.3.1 phía iOS (hàm `willPresent` / tuỳ chọn hiện khi App ở trước): ghi vào `ke_hoach.md` + `## Phát hiện`
  (file + dòng) xem nhắc cục bộ có hiện banner + KÊU `sound` khi App đang mở không. KHÔNG đổi cách hiện (chat chọn: App web thôi tự phát trong trang khi khung v3 — nếu plugin
  có kêu; chat gửi thư App KH theo kết quả máy ghi).
- E5 (câu 5 — micro trong WKWebView) = A2.
- E6 (câu 8 — danh sách tiếng) KHÔNG thêm hàm (v4, việc sau). Giới hạn 10 tệp đếm theo tệp có thật trong `Library/Sounds`.

## Phạm vi
- viec/IOS-9/**
- ios/**
- ci/**
- cong_cu/**
- kiem_tra_truoc_khi_giao.js
