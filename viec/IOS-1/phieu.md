# IOS-1 — Khung App iPhone: Capacitor mang gói web main APP-KH, plugin TQDKhung, dựng + chạy trên iPhone ảo, so ảnh iPhone ↔ web

<!-- Chat App KH (phần iPhone) soạn 01.12.2026 17:30. **Opus**, KHÔNG chờ duyệt kế hoạch. Hạn 02.12 16:00. Kho mới — việc đầu tiên.
     Đọc: CLAUDE.md (cả kho), CHECKLIST_IOS.md, CHECKLIST_CODE.md, thiet_ke/HOP_DONG_CAU_NOI_IOS.md (v1, máy KHÔNG sửa), .github/workflows/mac.yml (chat viết, máy KHÔNG sửa).
     Kế hoạch chung: Doc https://claude.ai/artifact/JDRK41m2HnXvzxw4wb3kbu (mục "LỊCH CHỐT"). Việc sau: IOS-2 (hàm cầu nối trong khung + tự cập nhật), IOS-3 (ký + TestFlight). -->

## Mục tiêu
Có một App iPhone CHẠY ĐƯỢC trên iPhone ảo: mở lên thấy App web Tứ Quý Đường (bản `main` APP-KH ở một SHA ghi rõ) giống hệt trên web, mất mạng vẫn mở,
với nền móng cho các việc sau: plugin riêng `TQDKhung`, các plugin cầu nối v1 đã cài, câu xin quyền đúng, máy Mac GitHub dựng + chụp ảnh tự động.
Chưa ký App, chưa TestFlight, chưa tự cập nhật (IOS-2 / IOS-3).

## Nghiệm thu

### A. Gói web
- A1 `goi_web.json` (mới) ghi `{ "kho": "https://github.com/tuquyduong/APP-KH", "sha": "<SHA main APP-KH>", "vite_pos_api": "…", "vite_nd_api": "…" }`.
  `sha` = main APP-KH lúc làm (đọc bằng `git ls-remote`). `vite_*` = ĐÚNG giá trị App web đang dùng trên Cloudflare — tìm trong APP-KH (`.env.example`, `vite.config.mjs`,
  `src/api.js`, `src/noiDung/khoNoiDung.js`, `thiet_ke/`, `CLAUDE.md`); KHÔNG tìm được chắc chắn → `## Câu hỏi` (không đoán), làm tiếp phần khác với giá trị POS giả.
- A2 `ci/lay_goi_web.sh <thư_mục_ra> [--pos-gia <địa chỉ>]`: clone nông APP-KH đúng `sha`, `npm ci`, `npm run build` với `VITE_*` (hoặc địa chỉ POS giả khi thử), chép `dist/` →
  `www/`. Kiểm `dist/index.html` có thật; ghi `www/goi_web.txt` = sha. Không sửa gì của APP-KH. `www/`, `node_modules/` vào `.gitignore`.
- A3 Bài thử Linux: dựng được gói web từ `goi_web.json`; `www/` không chứa chữ `server.url`, không chứa khoá; kích thước gói ghi vào `trang_thai.md`.

### B. Khung Capacitor
- B1 Capacitor bản ỔN ĐỊNH mới nhất hỗ trợ Xcode 26 (ghi số bản + nguồn tài liệu đã đọc vào `ke_hoach.md`), cài ĐÚNG phiên bản (không `^`), có `package-lock.json`.
  Plugin: `@capacitor/app`, `@capacitor/local-notifications`, `@capacitor/app-launcher`, `@capacitor/geolocation` (đúng các plugin hợp đồng v1 dùng) + plugin riêng `TQDKhung`.
  KHÔNG cài plugin nào khác (thêm → `## Câu hỏi`).
- B2 `capacitor.config.json`: `appId` `com.tuquyduong.app`, `appName` "Tứ Quý Đường", `webDir` `www`; KHÔNG `server.url`, KHÔNG bật `CapacitorHttp` (bộ kiểm C1–C3).
- B3 `ios/` (dự án Xcode do `npx cap add ios` sinh, commit vào kho). Info.plist:
  `NSLocationWhenInUseUsageDescription` ĐÚNG NGUYÊN VĂN CLAUDE.md §8 (C4); KHÔNG khai vị trí nền (C5); `CFBundleDisplayName` "Tứ Quý Đường"; `ITSAppUsesNonExemptEncryption` false;
  iOS tối thiểu ghi rõ lý do chọn (đề xuất iOS 16).
- B4 Plugin `TQDKhung` (Swift, trong `ios/`): `thongTin()` → `{ cau_noi: <số khung hỗ trợ = 1>, phien_ban_app, ma_goi_web }` (đọc `goi_web.txt`); `goiSanSang()` → `{}` (IOS-1 chỉ ghi
  nhận lần gọi đầu; quay về gói trước là IOS-2). Tên hàm / khoá trả về ĐÚNG hợp đồng v1 hàm 1–2.
- B5 Lối tắt bấm giữ biểu tượng "Mã thành viên" khai sẵn trong Info.plist (`UIApplicationShortcutItems`, chữ "Mã thành viên"); bắn sự kiện `appUrlOpen` với
  `https://tuquyduong.com/mathanhvien` (hàm 7) — nếu cần code Swift thì đặt trong `TQDKhung`. Universal Link (Associated Domains) CHƯA bật (chờ App ID + tuquyduong.com) — ghi rõ.
- B6 Biểu tượng App: tạo từ logo quán ở APP-KH (`public/` — biểu tượng PWA lớn nhất); nền đặc, không trong suốt (Apple bắt). Màn khởi động: màu nền màn mở của App web, logo giữa.
- B7 Bộ kiểm `kiem_tra_truoc_khi_giao.js` (được sửa — có tên ở Phạm vi) thêm: K-PLUGIN mọi plugin trong khối `HOP_DONG_CAU_NOI_MAY_DOC` (`goi` / `nghe`, trừ `TQDKhung`) có
  trong `package.json` và KHÔNG có plugin Capacitor nào ngoài danh sách; K-TQD mọi hàm `TQDKhung.*` của hợp đồng v1 có trong mã Swift; K-BAN phiên bản ghim (không `^ ~`).
  Không nới / bỏ phép nào đang có.

### C. Máy Mac + so ảnh
- C1 `ci/mac_dung.sh <thư_mục_kết_quả>` (chạy trên `macos-15` của `.github/workflows/mac.yml`, KHÔNG bí mật, KHÔNG ký): `npm ci` → `ci/lay_goi_web.sh www --pos-gia …`
  (chạy POS giả ngay trên máy Mac — dùng POS giả có sẵn trong `cong_cu/` của APP-KH nếu dùng được, ghi cách) → `npx cap sync ios` → `xcodebuild` cho iPhone ảo (không ký) →
  bật iPhone ảo (iPhone 16 hoặc mới nhất có sẵn; ghi tên) → cài + mở App → chờ App vẽ xong → chụp `trang_chu_390.png` → tắt mạng iPhone ảo / dừng POS giả → mở lại App → chụp
  `mat_mang.png` (App vẫn hiện, không trắng màn). Ghi `tom_tat.md` (bước nào đạt / hỏng, thời gian, Xcode, iOS ảo). Thoát ≠ 0 khi bước nào hỏng.
- C2 Đẩy `[mac]` ở dòng đầu commit CHỈ khi C1 xong phần Linux thử được; đọc kết quả `git fetch origin ket-qua-mac` → `ket_qua/viec/IOS-1/<sha>/`. Tối đa 6 lượt `[mac]` cho việc này
  (mỗi lượt ~10–20 phút Mac); hết lượt mà chưa xanh → `## Câu hỏi` kèm log.
- C3 So ảnh: ảnh `trang_chu_390.png` (iPhone ảo) với ảnh App web cùng `sha`, cùng POS giả, WebKit (Playwright trên Linux nếu cài được; không thì Chromium — ghi rõ) cỡ 390 × 844.
  Khác chỉ ở thanh trạng thái / tai thỏ / thanh dưới. Lưu cặp ảnh + ảnh tô chỗ lệch vào `viec/IOS-1/so_anh/`. Lệch thật (vỡ khung, chữ tràn) → ghi `## Phát hiện` cho App KH
  (vd thiếu `env(safe-area-inset-*)` — việc KH-IOS-WEB-1), KHÔNG sửa App web.

### D. Kiểm
- D1 Bài MỚI `cong_cu/thu_IOS1.js`: B2, B3 (đọc tệp thật), B4 (tên hàm Swift + khoá trả về), B7, A3 phần tĩnh; chạy được trên Linux; ĐỎ trên gốc (kho mới chưa có khung).
- D2 Đột biến tay `viec/IOS-1/dot_bien_tay.js` ≥ 5, mỗi cái ĐỎ: thêm `server.url` · bật CapacitorHttp · sửa một chữ câu vị trí · thêm `NSLocationAlways…` · thêm plugin lạ vào
  package.json · đổi tên `goiSanSang`.
- D3 `npm test`, `--day-du` (dựng gói web thật trên Linux), cổng `tinh` + `chay` (`KHONG_TRINH_DUYET=1`) ĐẠT; `HEAD ĐÃ KIỂM` trước `/ra-soat`; báo cáo 7 mục.
- D4 Thử tay chủ quán: KHÔNG có ở việc này (chưa TestFlight). Ảnh iPhone ảo trong `viec/IOS-1/so_anh/` để chủ quán xem.
- D5 **Báo cáo giai đoạn** (CLAUDE.md §10): sau mỗi khối A, B, C, D → mục `## Giai đoạn <khối> — <giờ>` trong `trang_thai.md`, commit + push ngay. Báo cáo cuối có dòng
  "Ảnh hưởng tới POS / App KH: không" + danh sách lệnh đã chạy ra ngoài kho (chỉ được `git clone` / `git ls-remote` đọc APP-KH).
- D6 **Không tự ý** (CLAUDE.md §10): xong IOS-1 thì DỪNG — KHÔNG làm sang IOS-2 dù còn thời gian.

## Phạm vi
- viec/IOS-1/**
- goi_web.json
- capacitor.config.json
- package.json
- package-lock.json
- .gitignore
- ios/**
- ci/**
- cong_cu/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~250 dòng (script dựng ~120, Swift TQDKhung ~60, cấu hình ~40, bộ kiểm ~30) + mã Xcode sinh tự động (không tính) + ~250 dòng thử.
**Phương án đơn giản nhất đã xét:** dùng plugin chính thức của Capacitor cho mọi hàm có sẵn, chỉ viết riêng `TQDKhung`; máy Mac chạy MỘT script; không XCUITest ở việc này.

## Đổi cấu trúc DB
không

## Thư viện mới
Có — CHỈ: `@capacitor/core`, `@capacitor/cli`, `@capacitor/ios`, `@capacitor/app`, `@capacitor/local-notifications`, `@capacitor/app-launcher`, `@capacitor/geolocation`
(phiên bản ghim). Playwright WebKit chỉ dùng ở nháp / máy thử, không thêm vào `package.json` (khuôn App KH §5).

## Cấm
- KHÔNG sửa `thiet_ke/**`, `CLAUDE.md`, `CHECKLIST_*.md`, `tu_chay/**`, `.claude/**`, `.github/**`, `TIEN_DO_IOS.json`, `README.md`.
- KHÔNG commit / push / PR vào APP-KH hay POS. KHÔNG gọi POS thật trong thử. KHÔNG tạo / đọc / in khoá, chứng chỉ, bí mật.
- KHÔNG `server.url`, KHÔNG CapacitorHttp, KHÔNG vị trí nền, KHÔNG plugin ngoài danh sách.
- Chỉ push `git push -u origin viec/IOS-1`. Không đụng `main`, không merge, không tạo PR.
