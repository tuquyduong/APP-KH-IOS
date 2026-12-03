# IOS-3 — Bản nộp Apple: chặn hàng thử lọt vào bản nộp · khai quyền riêng tư · tự cập nhật bật bằng khoá thật · ảnh App Store · việc IOS-2 chuyển sang

<!-- Chat iPhone soạn 03.12.2026 07:10. **Opus**, KHÔNG chờ duyệt kế hoạch. Máy làm 03–05.12 (hạn tối T5 05.12; TestFlight 06.12, nộp T2 07.12).
     Đọc: CLAUDE.md (cả kho, nhất là §3, §4, §7, §8, §10), CHECKLIST_IOS.md, CHECKLIST_CODE.md, thiet_ke/HOP_DONG_CAU_NOI_IOS.md (v1, máy KHÔNG sửa),
     viec/IOS-2/trang_thai.md (mục "Chuyển sang IOS-3" 1–16, Bài học), viec/IOS-2/dinh_dang_goi.md (NGUỒN cơ chế — ke_hoach.md của IOS-2 chỉ là lịch sử).
     Quyết định chủ quán 03.12 06:58: (1) BẬT tự cập nhật ngay từ bản nộp đầu; (2) ảnh App Store máy chụp tự động, chủ quán xem và duyệt trước khi dùng.
     KHÔNG làm ở việc này (chat làm riêng): workflow ký App + TestFlight (`.github/**`, cần tài khoản Apple), nơi đặt gói thật (goi.tuquyduong.com), trang tạo khoá. -->

## Mục tiêu
App sẵn sàng để ký và gửi Apple: bản nộp không thể mang theo thứ dùng để thử (POS giả, trang thử, địa chỉ / khoá thử); tự cập nhật bật bằng địa chỉ + khoá công khai THẬT
(đặt lúc dựng bản nộp, kho vẫn để rỗng); khai quyền riêng tư đúng với code; có bộ ảnh App Store đúng cỡ Apple đòi; khép các việc IOS-2 chuyển sang.

## Nghiệm thu

### A. Việc IOS-2 chuyển sang (viec/IOS-2/trang_thai.md mục "Chuyển sang IOS-3")
- A1 Hạn tải TỔNG thật sự (lỗi 4): `TQDGoi.layCoChan` phủ cả lúc chờ đầu trả lời — cách gọn nhất (vd `URLSessionConfiguration.timeoutIntervalForResource` của phiên riêng, hoặc
  huỷ task bằng hẹn giờ), không tải nền quá `gio` giây cho mỗi lần gọi. Thêm ca Mac D11b: nơi đặt gói thử nhả chậm ĐẦU trả lời → khung bỏ đúng hạn, App vẫn chạy gói cũ.
- A2 Gỡ bộ nghe thông báo tích dần (TQDKhung.swift `capacitorDidLoad`): giữ token, gỡ trước khi thêm lại / khi màn bị huỷ. Không đổi hành vi D8.
- A3 Cổng "bản Mac ĐẠT" (lỗi 5): `cong_cu/thu_IOS1.js` + `thu_IOS2.js` + bài mới IOS-3 so byte `tom_tat.md` với bản trên nhánh `ket-qua-mac`
  (`ci/doc_ket_qua_mac.sh`); gộp nhiều lần chạy → đọc từng bản gốc, KHÔNG nhận tệp viết tay; bỏ cờ `/m` ở mẫu "· ĐẠT".
- A4 Ca D2b kiểm màn có nội dung sau khi quay về gói (cỡ ảnh như `chup` của IOS-1, có chờ màn vẽ xong). Ca Mac "tắt App khi đang thử gói" → lần mở sau gói đó vào danh sách hỏng,
  App chạy gói trước (đúng `dinh_dang_goi.md`).
- A5 Sửa các chú thích / tài liệu chữ cũ đã liệt kê (TQDGoi.swift:69, :94, :116; mac_dung.sh:255; may_goi_thu.js:19; ky_goi.js:3, :46; vec_thu_goi.json số mẫu; dinh_dang_goi.md
  ví dụ `"so"` → chỗ trống `<giờ Unix lúc ký>`; thêm "quay về gói cũ phải ký số mới lớn hơn cả số gói gốc"; "iOS tự đóng App ở nền lúc đang thử → gói vào danh sách hỏng").

### B. Tự cập nhật bằng địa chỉ + khoá THẬT (chủ quán chốt bật ngay)
- B1 Tệp MỚI `ci/goi_that.json` = `{ "dia_chi": "https://goi.tuquyduong.com/goi.json", "khoa_cong_khai": "" }`. `khoa_cong_khai` (base64 32 byte, khoá công khai
  Ed25519) do CHAT điền bằng commit riêng khi chủ quán tạo khoá — máy KHÔNG tạo / đoán / điền khoá thật. Không phải bí mật.
- B2 Info.plist trong kho GIỮ RỖNG `TQDGoiDiaChi` / `TQDGoiKhoa` (K-GOI giữ nguyên). Bản nộp: script dựng (C1) chép hai giá trị từ `ci/goi_that.json` vào Info.plist của BẢN DỰNG
  (không sửa tệp trong kho). Bản thử Mac vẫn dùng địa chỉ + khoá THỬ như IOS-2.
- B3 `khoa_cong_khai` rỗng hoặc sai dạng → dựng bản nộp DỪNG với câu dễ hiểu ("chưa có khoá công khai thật — chủ quán tạo khoá theo hướng dẫn chat iPhone").

### C. Dựng bản nộp + chặn hàng thử
- C1 `ci/dung_ban_nop.sh <thư_mục_ra>`: dựng gói web từ `goi_web.json` (sha main APP-KH ghi rõ — chat cập nhật sha trước lần dựng thật; `vite_pos_api` = `https://www.pos-tuquyduong.io.vn`,
  `vite_nd_api` KHÔNG đặt — máy điền đúng hai giá trị này vào `goi_web.json`, `ghi_chu` ghi nguồn: chủ quán chụp Cloudflare 02.12), KHÔNG có `POS_GIA`; `npx cap sync ios`;
  `xcodebuild archive` cấu hình Release, iPhone thật (generic/platform=iOS). Hai chế độ: `--khong-ky` (`CODE_SIGNING_ALLOWED=NO`, chạy trên máy Mac thử) và mặc định ký
  (đọc biến môi trường `ASC_KEY_PATH`, `ASC_KEY_ID`, `ASC_ISSUER_ID`, `TEAM_ID` — workflow chat viết sẽ đặt; máy KHÔNG đọc / in giá trị) với `-allowProvisioningUpdates` +
  `-authenticationKeyPath/-authenticationKeyID/-authenticationKeyIssuerID`. Số bản dựng (`CFBundleVersion`) lấy từ biến `SO_BAN_DUNG` (workflow đặt = số lần chạy), phiên bản
  hiển thị `CFBundleShortVersionString` = `1.0.0`.
- C2 `ci/kiem_ban_nop.sh <đường_dẫn .app hoặc .xcarchive>` — chạy SAU khi dựng, TRƯỚC khi tải lên; một điều sai → thoát ≠ 0 kèm câu dễ hiểu:
  không có `public/pos_gia.txt`, không có trang thử cầu nối, không chuỗi `localhost` / `127.0.0.1` / `8791` / `pos_gia` trong gói web; `goi_web.txt` = sha trong `goi_web.json`;
  gói web chứa `https://www.pos-tuquyduong.io.vn`; Info.plist: `TQDGoiDiaChi` = `dia_chi`, `TQDGoiKhoa` = `khoa_cong_khai` của `ci/goi_that.json` (khác rỗng);
  `CFBundleIdentifier` = `com.tuquyduong.app`; `CFBundleDisplayName` = "Tứ Quý Đường"; `NSLocationWhenInUseUsageDescription` đúng NGUYÊN VĂN CLAUDE.md §8; không khoá vị trí nền;
  `TARGETED_DEVICE_FAMILY` 1, chỉ màn dọc; có `PrivacyInfo.xcprivacy` (D); `goi_so.txt` là số nguyên.
- C3 Máy Mac chạy `dung_ban_nop.sh --khong-ky` với `ci/goi_that.json` tạm điền khoá THỬ lúc chạy (KHÔNG commit) → `kiem_ban_nop.sh` ĐẠT; và 3 ca đỏ: bản dựng có `pos_gia.txt`,
  khoá rỗng, câu vị trí sai một chữ → `kiem_ban_nop.sh` phải hỏng.

### D. Khai quyền riêng tư — `ios/App/App/PrivacyInfo.xcprivacy` (Apple bắt buộc)
- D1 `NSPrivacyTracking` = false; `NSPrivacyTrackingDomains` rỗng.
- D2 `NSPrivacyCollectedDataTypes` — đúng bảng sau (khớp Chính sách riêng tư v1 + nhãn App Store), mỗi loại: `Linked` = true, `Tracking` = false, mục đích `AppFunctionality`:
  Name · PhoneNumber · PhysicalAddress · PreciseLocation (Plus Code ~vài chục mét gửi kèm địa chỉ giao) · PurchaseHistory · UserID · OtherUserContent (ghi chú món / ghi chú giao).
  KHÔNG khai Health / Fitness (dữ liệu sức khoẻ chỉ trên máy), không khai quảng cáo / phân tích.
- D3 `NSPrivacyAccessedAPITypes`: đọc code THẬT của khung (TQDGoi.swift, TQDKhung.swift) + Capacitor ghim (`KeyValueStore`, plugin đã dùng) để khai đúng API "required reason"
  (vd UserDefaults CA92.1, File timestamp…) mà CODE CỦA KHO NÀY gọi; plugin / Capacitor có tệp riêng của nó thì ghi lại tên tệp, không khai trùng. Ghi bảng "API → chỗ gọi → lý do"
  trong `ke_hoach.md`. Không chắc → `## Câu hỏi`.
- D4 Tệp được thêm vào target App (pbxproj, Resources) — bộ kiểm K-RIENGTU: tệp có, plist hợp lệ, đủ 7 loại D2 và không loại cấm.

### E. Ảnh App Store (chủ quán: máy chụp, chủ quán duyệt)
- E1 Hai cỡ Apple đòi, màn dọc, PNG RGB không trong suốt: **1206×2622** (iPhone có Dynamic Island, cỡ vừa — iPhone 17 / 17 Pro ảo) và **1320×2868** (6,9" — iPhone 17 Pro Max ảo).
  Không có máy ảo đúng tên → máy cùng cỡ điểm; ghi tên máy đã dùng. Thanh trạng thái 9:41, pin đầy (như IOS-1).
- E2 Sáu màn, thứ tự: Trang chủ · Menu · Chi tiết một món (hoặc giỏ hàng) · Trắc nghiệm thể trạng (màn kết quả) · Kế hoạch / nhắc việc · Tài khoản (mã thành viên). Mỗi màn cả hai cỡ
  → `viec/IOS-3/anh_app_store/<cỡ>/<số>_<tên>.png` + `viec/IOS-3/anh_app_store/xem.html` (một trang xem cả 12 ảnh, tên màn dưới mỗi ảnh — chủ quán xem để duyệt).
- E3 Dữ liệu: POS giả thêm chế độ `--anh` trả menu / nội dung MẪU lấy từ `thiet_ke/app_kh_demo.html` của APP-KH (bản demo chủ quán đã duyệt: tên món, giá, mô tả, ảnh nếu có) theo
  ĐÚNG hợp đồng `/api/kh` + `/api/nd` (đọc APP-KH, chỉ đọc) — đủ để Menu, Trang chủ có món. Khách mẫu tên "Khách Tứ Quý", SĐT 0900 000 000 — KHÔNG dữ liệu khách thật,
  KHÔNG gọi POS thật. Ảnh không có chữ "thử", "POS giả", lỗi mạng, màn trắng (kiểm cỡ ảnh như A4).
- E4 Không chỉnh sửa ảnh (không khung, không chữ quảng cáo) — ảnh thật của App.

### F. Kiểm
- F1 Bài MỚI `cong_cu/thu_IOS3.js`: B1–B3 (goi_that.json đúng dạng, kho rỗng, rỗng → dựng dừng), C2 trên một thư mục `.app` giả dựng trong bài (đủ ca đạt + mỗi điều kiện một ca hỏng),
  D2/D4, A3 (tệp viết tay không qua cổng), A5 (không còn chuỗi cũ đã liệt kê). Đỏ trên gốc (main fe3105c).
- F2 Đột biến tay `viec/IOS-3/dot_bien_tay.js` ≥ 10, mỗi cái ĐỎ, có đối chứng xanh: bỏ kiểm `pos_gia.txt` · nhận khoá rỗng · câu vị trí khác · bỏ PreciseLocation · thêm Health ·
  Tracking true · cổng nhận tệp tom_tat viết tay · bỏ hạn tải tổng · không gỡ bộ nghe · Info.plist trong kho có địa chỉ thật.
- F3 `npm test`, `--day-du`, cổng `tinh` + `chay` ĐẠT; `HEAD ĐÃ KIỂM` trước `/ra-soat`; báo cáo 7 mục; dòng "Ảnh hưởng tới POS / App KH: không".
- F4 Máy Mac tối đa **4 lượt `[mac]`** (A1, A4, C3, E — gom nhiều khối một lượt). Dò trên Linux trước. Lượt bị GitHub huỷ vì thiếu máy (không bước nào chạy) → chat chạy lại, không trừ lượt.
- F5 **Luật dừng soát (chủ quán chốt 02.12, Câu hỏi 9 IOS-2):** tối đa 3 vòng sửa. Soát ĐẠT, hoặc KHÔNG ĐẠT mà CHỈ còn lỗi chữ hồ sơ → ghi lỗi chữ sang mục "Chuyển sang việc sau",
  báo cáo 7 mục bản cuối, push, DỪNG (không hỏi). Lỗi code / bài thử / an toàn → `## Câu hỏi`, DỪNG.
- F6 **Báo cáo giai đoạn** (CLAUDE.md §10) sau mỗi khối A–E. Ảnh E xong → ghi `## Giai đoạn E` kèm đường dẫn `xem.html`, push ngay (chủ quán duyệt ảnh song song).

## Phạm vi
- viec/IOS-3/**
- ios/**
- ci/**
- cong_cu/**
- goi_web.json
- kiem_tra_truoc_khi_giao.js
- .gitignore

## Bài thử cũ sửa
- cong_cu/thu_IOS1.js — A3: cổng "bản Mac ĐẠT" so với nhánh ket-qua-mac, bỏ cờ /m (chỉ chặt hơn)
- cong_cu/thu_IOS2.js — A3 như trên; A1/A4 thêm ca

## Ngân sách
~300 dòng code (Swift ~40, dung_ban_nop ~70, kiem_ban_nop ~80, POS giả --anh ~60, PrivacyInfo ~60, cổng ~20) + ~350 dòng thử.
**Phương án đơn giản nhất đã xét:** ký bằng khoá App Store Connect + ký tự động của Xcode (không chứng chỉ / hồ sơ cấp phép trong kho hay Secrets, không fastlane); giá trị thật chỉ
chèn vào BẢN DỰNG; kiểm bản nộp là một script đọc thẳng `.app`; ảnh chụp bằng `simctl` có sẵn.

## Đổi cấu trúc DB
không

## Thư viện mới
không (Swift: Foundation, UIKit, CryptoKit; Node: thư viện chuẩn; Mac: xcodebuild, simctl, plutil, sips có sẵn)

## Cấm
- KHÔNG sửa `thiet_ke/**`, `CLAUDE.md`, `CHECKLIST_*.md`, `tu_chay/**`, `.claude/**`, `.github/**`, `TIEN_DO_IOS.json`, `README.md`, `package.json`, `package-lock.json`.
- KHÔNG tạo / đọc / in / đoán khoá thật, khoá App Store Connect, Team ID; KHÔNG điền `khoa_cong_khai` thật (chat điền). Khoá THỬ chỉ như IOS-2 B0.
- KHÔNG đổi câu chữ §8, tên App, bundle ID; KHÔNG thêm quyền mới vào Info.plist; KHÔNG `server.url`, KHÔNG CapacitorHttp, KHÔNG plugin / thư viện mới.
- KHÔNG gọi POS thật, KHÔNG dùng SĐT / dữ liệu khách thật; KHÔNG commit / push / PR vào APP-KH hay POS.
- KHÔNG làm workflow ký / TestFlight, nơi đặt gói thật, Universal Link / Associated Domains (việc sau — cần Team ID).
- Chỉ push `git push -u origin viec/IOS-3`. Không đụng `main`, không merge, không tạo PR.
