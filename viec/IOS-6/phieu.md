# IOS-6 — Bịt lỗ ghi tệp (bỏ Filesystem + Share, khung tự `luuTep`) · hàm 15 xin đánh giá · sửa bài thử Mac phần tự cập nhật

<!-- Chat iPhone soạn 08.12.2026 21:05 — chủ quán duyệt 20:55 ("Đồng ý IOS 6"). **Opus**, KHÔNG chờ duyệt kế hoạch. Nhánh `viec/IOS-6` mở TỪ `viec/IOS-5` (355d718) —
     gộp cả hai một lần sau khi IOS-6 xong. Mục tiêu: khung v2 hoàn chỉnh để chat dựng TestFlight bản 9 sáng T5 10.12.
     Đọc: CLAUDE.md (§2, §3, §6, §10), CHECKLIST_IOS.md, viec/IOS-5/trang_thai.md (Câu hỏi 2–4, Phát hiện 2–4, 8, 20, 23, 24; Bài học K9 / K10),
     thư `claude/YEU_CAU_APPKH_GUI_IOS_08122026.md` (hàm 15) và `claude/TRA_LOI_IOS_GUI_APPKH_08122026.md` (dạng hàm 12 / 15 chốt dưới).

     TRẢ LỜI CÂU HỎI IOS-5 (chat 08.12):
     - Câu hỏi 1: duyệt mốc ghi tay b852ae0 cho IOS-5. Phiếu này có commit đúng tên `PHIEU: IOS-6` → cổng dùng mốc tự động.
     - Câu hỏi 2: duyệt ngoại lệ cổng Mac thu_IOS1/2/3 cho IOS-5. IOS-6 SỬA tiền đề bài thử D (khối C) để có bằng chứng thật.
     - Câu hỏi 3: chọn phương án C' — BỎ plugin Filesystem + Share, khung tự làm một hàm `luuTep` (khối A). JS lại KHÔNG ghi được tệp nào. Phương án A (băm lại gói lúc mở) để IOS-8.
     - Câu hỏi 4: APP-KH main 52523188 `src/api.js:78` `if (token) tieuDe.Authorization = \`Bearer ${token}\`;` (dòng 103 cùng dạng cho vé). Ghi vào ke_hoach.md, không cần clone.
     - Câu hỏi 5: chat nhận soát vòng sửa 3 khi soát cuối IOS-6 (cùng diff từ b852ae0).
     - Phát hiện 1 + 8 (testflight.yml): chat sửa ở main, ngoài phiếu.
     Thư viện: KHÔNG thêm gói nào; danh sách gói còn ĐÚNG 8 (bỏ 2). StoreKit là khung có sẵn của iOS. -->

## Hợp đồng chốt (khung)
| # | App web gọi | Khung | Trả về | Lỗi |
|---|---|---|---|---|
| 12 | `luuTep(ten, noiDung)` | `TQDKhung.luuTep({ ten, noi_dung })` | `{ da_chia_se: true }` | `{ loi: 'HUY' }` khách đóng bảng không chọn · `{ loi: 'LOI' }` sai tên / quá cỡ / lỗi ghi / đang mở bảng khác |
| 15 | `xinDanhGiaApp()` | `TQDKhung.xinDanhGia()` | `{ ok: true }` (đã gọi API Apple; Apple tự quyết có hiện hộp) | `{ ok: false, ly_do: 'KHONG_CO_CANH' }` |
Mọi lỗi trả bằng `resolve`, không reject (như IOS-5).

## Nghiệm thu

### A. Bỏ 2 plugin, khung tự `luuTep`
- A1 Gỡ `@capacitor/filesystem`, `@capacitor/share` (package.json, lockfile, `ios/App/CapApp-SPM/Package.swift`, `cap sync`); kéo theo `ion-ios-filesystem`, `@capacitor/synapse` cũng mất
  (đọc lockfile / Package.resolved xác nhận). Bộ kiểm K-PLUGIN: ĐÚNG 8 gói, và CẤM 2 tên đã bỏ.
- A2 `TQDKhung.luuTep({ ten, noi_dung })`:
  - `ten` khớp `^[A-Za-z0-9_-][A-Za-z0-9._-]{0,79}\.json$` (không `/`, không `..` đầu); `noi_dung` là chuỗi, UTF-8 ≤ 2 MB. Sai → `LOI`.
  - Ghi vào `FileManager.default.temporaryDirectory/tqd_chia_se/<ten>` (thư mục KHÔNG phải `Library/NoCloud`; tạo mới mỗi lần, xoá tệp cũ trong đó trước).
  - Mở `UIActivityViewController` với URL tệp trên cảnh đang hiện (đặt `popoverPresentationController.sourceView` cho iPad); đang có màn khác che (`presentedViewController != nil`) → `LOI`.
  - `completionWithItemsHandler`: `completed` → `{ da_chia_se: true }`, không → `HUY`; LUÔN xoá tệp tạm khi bảng đóng. Chỉ một lần chia sẻ tại một thời điểm.
- A3 PrivacyInfo: bỏ `NSPrivacyAccessedAPICategoryFileTimestamp` / `C617.1` NẾU không còn mã nào của App / plugin còn lại dùng API ngày tệp (đọc mã, ghi file + dòng vào ke_hoach.md);
  vẫn còn → giữ, ghi lý do. DeviceID giữ (tổng 10 loại dữ liệu không đổi).
- A4 Bài thử: không còn tệp / chuỗi `FilesystemPlugin`, `SharePlugin` trong `ios/` và `node_modules` không có 2 gói sau `npm ci`; trang thử bỏ nút Filesystem / Share cũ, thêm nút 12 mới.

### B. Hàm 15 `xinDanhGia`
- B1 Trên luồng chính: lấy `UIWindowScene` đang `foregroundActive` → iOS 16+ `AppStore.requestReview(in:)`, iOS 15 `SKStoreReviewController.requestReview(in:)` (mục tiêu dựng 15.0).
  Không có cảnh → `{ ok: false, ly_do: 'KHONG_CO_CANH' }`. Không tự đặt lịch, không hộp tự vẽ, không lưu gì.
- B2 Không thêm quyền / Info.plist / PrivacyInfo. iPhone ảo: chỉ kiểm `{ ok: true }` (hộp có hiện hay không do Apple — không chấm).

### C. Bài thử Mac phần tự cập nhật (Câu hỏi 2, Phát hiện 20, 23)
- C1 `cong_cu/tao_goi_thu.js`: gói "KHÔNG báo sẵn sàng" (THU2, NEN, TAT… — liệt kê đủ) phải chặn lời gọi `goiSanSang` của CHÍNH App web (đoạn tiêm đặt `TQDKhung.goiSanSang` thành hàm rỗng
  trước khi App web chạy) → bài thử D đúng tiền đề. Gói "CÓ báo" giữ nguyên.
- C2 THỬ 1 không báo trong 10 giây (D 1c, lặp từ IOS-4): thêm nhật ký có mốc giờ (khung: lúc nạp trang gói thử, lúc nhận `goiSanSang`; trang: console của gói thử) để lượt Mac
  sau giải thích được. KHÔNG đổi 10 giây, KHÔNG đổi luật quay về (IOS-8 mới bàn).
- C3 Hạn chờ trang thử và `ci/mac_dung.sh` đọc chung MỘT hằng (≥ 50 s); bộ chấm chấm MỌI id (gồm 6, 16, 29).
- C4 Chụp ảnh từng lệnh: trang thử chỉ hiện kết quả lệnh vừa chạy (hoặc cuộn tới) trước khi chụp; bộ chấm đòi ảnh các lệnh khác băm nhau.
- C5 B-KHOA: băm mới các tệp khoá ghi từ lượt Mac ĐẠT của IOS-6 (Phát hiện 24).

### D. Thử + báo cáo
- D1 Bài MỚI `cong_cu/thu_IOS6.js` (đỏ trên 355d718): A1–A4, B1–B2, C1, C3, C4; sửa thu_IOS5 cho khớp (bỏ ca Filesystem / Share, giữ phần khác).
- D2 Đột biến tay `viec/IOS-6/dot_bien_tay.js` ≥ 8: còn gói filesystem · tên tệp cho `/` · tên cho `..` · bỏ giới hạn 2 MB · không xoá tệp tạm · ghi vào NoCloud · gói "không báo" vẫn gọi
  goiSanSang · hạn chờ hai đầu lệch · xinDanhGia trả ok khi không có cảnh.
- D3 Máy Mac tối đa **3 lượt `[mac]`**: lượt 1 `goi` (dịch Swift, mọi ca v2 + 12 mới + 15, phần D tự cập nhật với gói thử đã sửa — mục tiêu D XANH; còn hỏng thì nhật ký C2 phải chỉ ra vì sao);
  lượt 2 `nop` (bản nộp không ký đạt, 8 gói); lượt 3 dự phòng. Lượt bị GitHub huỷ vì thiếu máy → không trừ.
- D4 `npm test`, `--day-du`, cổng `tinh` + `chay` ĐẠT — được phép còn ĐỎ: B2 testflight.yml (chat sửa ở main; nếu main đã sửa thì rebase KHÔNG được — ghi Phát hiện), và thu_IOS3 E1b ảnh
  App Store (ảnh chụp lại ở việc sau). Mọi ✗ khác phải hết. `HEAD ĐÃ KIỂM` trước `/ra-soat`; tối đa 3 vòng sửa.
- D5 Giai đoạn A, B, C ghi `trang_thai.md` + push (CLAUDE.md §10). Báo cáo 7 mục + "Ảnh hưởng tới POS / App KH: không".

## Phạm vi
- viec/IOS-6/**
- ios/**
- ci/**
- cong_cu/**
- package.json
- package-lock.json
- capacitor.config.json
- kiem_tra_truoc_khi_giao.js
