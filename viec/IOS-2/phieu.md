# IOS-2 — Tự cập nhật gói web an toàn (ký số + quay về gói trước) · chỉ iPhone, màn dọc · biểu tượng 1024 · thử hàm cầu nối trên iPhone ảo

<!-- Chat iPhone soạn 01.12.2026 19:30. **Opus** (tự cập nhật là phần an toàn nhất của App), KHÔNG chờ duyệt kế hoạch. Hạn 02.12 16:00.
     Đọc: CLAUDE.md (cả kho, nhất là §3, §4, §10), CHECKLIST_IOS.md, CHECKLIST_CODE.md, thiet_ke/HOP_DONG_CAU_NOI_IOS.md (v1, máy KHÔNG sửa),
     viec/IOS-1/trang_thai.md (Phát hiện, Chưa kiểm, Bài học), .github/workflows/mac.yml (chat viết, máy KHÔNG sửa).
     Quyết định chủ quán: 01.12 18:38 chỉ iPhone + chỉ màn dọc + bỏ armv7; 01.12 19:30 cho phép KHOÁ THỬ tạo lúc chạy bài thử (mục B0).
     Việc sau: IOS-3 (ký + TestFlight + nơi đặt gói thật + Universal Link + chặn POS giả khi nộp). -->

## Mục tiêu
1. Khung tự cập nhật gói web đúng CLAUDE.md §3: chỉ nhận gói có chữ ký đúng, đủ tệp, đúng băm, `cau_noi` ≤ 1; dùng ở lần mở App sau; gói mới không gọi
   `goiSanSang()` trong 10 giây → tự quay về gói trước và không thử lại gói đó; có công tắc dừng cập nhật + quay về gói gốc. Bản trong kho để TRỐNG địa chỉ + khoá
   → tự cập nhật TẮT cho tới IOS-3 (khoá thật + nơi đặt gói do chat / chủ quán làm).
2. App chỉ chạy iPhone, chỉ màn dọc, bỏ `armv7`; biểu tượng mới từ logo 1024.
3. Ghi kết quả THẬT của các plugin hợp đồng v1 trên iPhone ảo (chuỗi lỗi, khoá trả về) để chat App KH viết `iphone.js` cho đúng.

## Nghiệm thu

### A. Chỉ iPhone, màn dọc, biểu tượng
- A1 `project.pbxproj`: `TARGETED_DEVICE_FAMILY = 1` ở MỌI cấu hình. Info.plist: `UISupportedInterfaceOrientations` chỉ `UIInterfaceOrientationPortrait`; bỏ hẳn
  `UISupportedInterfaceOrientations~ipad`; `UIRequiredDeviceCapabilities` = `arm64` (bỏ `armv7`). Không đổi khoá nào khác (câu vị trí §8, tên, mã App giữ nguyên).
- A2 Biểu tượng: dùng ĐÚNG tệp `viec/IOS-2/bieu_tuong_1024.png` (chủ quán đã xem: logo quán 80 % giữa nền kem #FBEFEA, RGB, không trong suốt) cho AppIcon 1024
  (Xcode 26 dùng một ảnh 1024). Không vẽ lại, không đổi màu. Màn khởi động giữ như IOS-1.
- A3 Bộ kiểm thêm K-IPHONE (A1 đọc tệp thật: family, hướng màn, arm64) và K-ICON (ảnh 1024×1024, không kênh trong suốt, trùng băm tệp trong `viec/IOS-2/`).

### B. Tự cập nhật gói web (Swift trong `ios/App/App/`, chỉ Foundation / UIKit / CryptoKit + Capacitor — KHÔNG thư viện mới)
- B0 **Khoá:** chữ ký Ed25519 (CryptoKit `Curve25519.Signing`). Khung đọc địa chỉ `goi.json` + khoá công khai từ Info.plist `TQDGoiDiaChi`, `TQDGoiKhoa`; trong kho hai khoá
  này là chuỗi RỖNG → khung không tải gì (bộ kiểm K-GOI chặn commit giá trị khác rỗng). **Khoá THỬ** (chủ quán cho phép 01.12): bài thử / máy Mac tạo cặp khoá Ed25519
  lúc chạy (Node `crypto.generateKeyPairSync`), chỉ trong bộ nhớ hoặc thư mục tạm NGOÀI kho, xoá khi xong; không in, không commit, không phải khoá thật. Khoá riêng thật: KHÔNG
  ở việc này (IOS-3, GitHub Secrets).
- B1 **Định dạng** — viết rõ trong `viec/IOS-2/dinh_dang_goi.md` (IOS-3 dùng lại): `goi.json` = `{ "dinh_dang": 1, "sha": "<40 ký tự, main APP-KH>", "cau_noi": 1,
  "dung": false, "tep": [{ "duong_dan", "bam_sha256", "co" }], "chu_ky": "<base64>" }`; chữ ký phủ ĐÚNG chuỗi byte quy định (mọi trường trừ `chu_ky`, thứ tự cố định —
  máy chọn cách đơn giản nhất, viết rõ, cả Swift và Node làm y hệt). Tệp gói tải từ cùng thư mục với `goi.json`, đường dẫn tương đối, cấm `..`, `/` đầu, `\`.
- B2 `ci/ky_goi.js <thư_mục_www> <thư_mục_ra>` (Node thuần): đọc khoá riêng từ biến môi trường (KHÔNG đọc tệp khoá, không in khoá), ghi `goi.json` + chép tệp. IOS-3 chạy nó
  trong workflow có bí mật. Thiếu biến → thoát ≠ 0, câu dễ hiểu.
- B3 **Tải (nền, không chặn màn):** chỉ khi đủ: có địa chỉ + khoá; địa chỉ `https:`; gói đang chạy đã `goiSanSang` (hoặc là gói gốc mang sẵn) — để App mở xong trước.
  `goi.json` ≤ 256 KB, hẹn giờ 15 s; kiểm chữ ký → `cau_noi` ≤ `TQDKhung.CAU_NOI` → `sha` khác gói đang chạy và KHÔNG nằm trong danh sách gói hỏng → tổng `co` ≤ 30 MB.
  Tải từng tệp vào thư mục tạm trong `Library/NoCloud/` (không sao lưu iCloud), kiểm `co` + băm từng tệp, có `index.html` → đổi tên thành thư mục `<sha>` (đổi một lần, không
  nửa vời) → ghi trạng thái "chờ dùng". Bất kỳ bước nào hỏng → xoá thư mục tạm, giữ nguyên gói đang chạy, KHÔNG thử lại ngay (lần mở App sau).
- B4 **Dùng ở lần mở App sau:** dùng cơ chế CÓ SẴN của Capacitor (`setServerBasePath` / khoá `serverBasePath` — đọc `node_modules/@capacitor/ios/.../CAPBridgeViewController.swift`
  quanh dòng 94 và 336, ghi file + dòng vào `ke_hoach.md`). Không `server.url`. Đổi gói → trạng thái "đang thử" + hẹn 10 giây: `goiSanSang()` tới → "tốt", xoá các gói cũ
  trừ gói tốt liền trước; hết 10 giây → quay về gói tốt trước (hoặc gói gốc), thêm `sha` vào danh sách gói hỏng, tải lại màn. App mới từ Store (đổi số phiên bản) → Capacitor tự
  bỏ `serverBasePath`; khung cũng xoá trạng thái + gói đã tải (gói gốc mới luôn thắng).
- B5 **Công tắc** (trong `goi.json` đã ký): `"dung": true` → không tải gói nào, quay về GÓI GỐC ở lần mở sau, xoá gói đã tải. Quay về một gói cũ hơn = ký một `goi.json` trỏ
  `sha` cũ (khác gói đang chạy → khung nhận). Không có cửa nào khác để đổi gói (không đường dẫn ẩn, không lệnh từ App web).
- B6 `thongTin().ma_goi_web` = `sha` của gói ĐANG CHẠY (gói tải hay gói gốc). `goiSanSang` gọi lần 2 → bỏ qua (giữ IOS-1). Tên hàm / khoá trả về đúng hợp đồng v1.
- B7 Không gửi gì về máy chủ ngoài GET `goi.json` + tệp gói; không kèm số máy, không định danh khách; nhật ký máy (`os_log`) không ghi dữ liệu khách.

### C. Thử hàm cầu nối v1 trên iPhone ảo (ghi kết quả thật cho chat App KH)
- C1 Trang thử riêng `cong_cu/trang_thu_cau_noi/` (HTML + JS thuần, KHÔNG vào gói web thật, không vào bản nộp — bộ kiểm chặn nó lọt vào `www/` của bản dựng thường):
  gọi ĐÚNG các lời gọi plugin của khối `HOP_DONG_CAU_NOI_MAY_DOC` (hàm 1–8, 13) và ghi kết quả (giá trị trả về hoặc lỗi thô: `message`, `code`) thành JSON.
- C2 Máy Mac (thêm vào `ci/mac_dung.sh`, một lượt dựng riêng với trang thử): vị trí — `simctl privacy … grant location` + `simctl location … set` một toạ độ ở Hà Nội →
  `getCurrentPosition` có toạ độ; `revoke` → lỗi thật; nhắc việc — `checkPermissions` (chưa hỏi) + `getPending`; `schedule` khi chưa có quyền → ghi lỗi thật;
  `appStateChange` — mở App khác rồi mở lại; `moNgoai` `https://zalo.me` + `tel:`. Kết quả → `viec/IOS-2/ket_qua_cau_noi.json` + bảng dễ đọc trong `trang_thai.md`.
  Thứ iPhone ảo không làm được (hộp hỏi quyền nhắc việc, lối tắt, Universal Link) → ghi `CHƯA KIỂM — thử tay TestFlight`.

### D. Máy Mac + thử tự cập nhật thật
- D1 `ci/mac_dung.sh` thêm một phần "tự cập nhật" (bản dựng THỬ, địa chỉ + khoá THỬ đưa vào lúc dựng trên Mac, KHÔNG commit — máy chọn cách, ghi lý do; bản trong kho luôn
  rỗng): POS giả (hoặc máy phục vụ tệp nhỏ trong `cong_cu/`) phục vụ `goi.json` + gói đã ký. Kịch bản, mỗi bước chụp ảnh / ghi nhật ký:
  1. Mở App (gói gốc) → App tải gói THỬ 1 (= gói gốc + một dấu nhỏ nhìn thấy, CÓ gọi `goiSanSang`) → đóng, mở lại → thấy dấu → vẫn giữ sau 15 giây.
  2. Gói THỬ 2 KHÔNG gọi `goiSanSang` → mở lại → trong ~10 giây quay về gói THỬ 1 → mở lại lần nữa: không tải lại gói 2.
  3. Gói sai chữ ký · thiếu một tệp · sai băm · `cau_noi: 2` → mỗi cái: không nhận, App vẫn chạy gói cũ.
  4. `"dung": true` → mở lại 2 lần → về gói gốc.
  Mỗi ca ghi đạt / hỏng vào `tom_tat.md`; ca nào hỏng → thoát ≠ 0.
- D2 Vẫn giữ toàn bộ bước IOS-1 (dựng, chụp Trang chủ 390, mất POS) — không bớt phép.
- D3 Tối đa **6 lượt `[mac]`**. Dò lỗi trên Linux trước (phần Node: ký / kiểm / định dạng; phần Swift: đọc kỹ, ca thử tĩnh). Mỗi lượt ghi lý do trong `trang_thai.md`.
  Lưu ý `mac.yml` huỷ lượt đang chạy khi push bất kỳ commit nào vào nhánh (Phát hiện IOS-1) → giữ commit cục bộ trong lúc chờ như IOS-1.

### E. Kiểm
- E1 Bài MỚI `cong_cu/thu_IOS2.js`: A1–A3, B0 (khoá rỗng trong kho), B1–B2 (Node: ký → kiểm đúng; sửa 1 byte / thiếu tệp / sai băm / `..` → bị từ chối — CÙNG quy tắc
  bên Swift, đối chiếu bằng một bộ véc-tơ thử chung `cong_cu/vec_thu_goi.json` mà Swift cũng phải qua trên Mac), C1 (trang thử không lọt `www/`). Đỏ trên gốc (main sau IOS-1).
- E2 Đột biến tay `viec/IOS-2/dot_bien_tay.js` ≥ 10, mỗi cái ĐỎ, có đối chứng xanh: bỏ kiểm chữ ký · nhận `http:` · bỏ kiểm băm · nhận `cau_noi` 2 · bỏ hẹn 10 giây ·
  thử lại gói hỏng · `dung` không quay về gói gốc · địa chỉ / khoá khác rỗng trong kho · đường dẫn `..` · `TARGETED_DEVICE_FAMILY` "1,2" · thêm xoay ngang · `armv7`.
- E3 `npm test`, `--day-du`, cổng `tinh` + `chay` ĐẠT; `HEAD ĐÃ KIỂM` trước `/ra-soat`; báo cáo 7 mục; dòng "Ảnh hưởng tới POS / App KH: không".
- E4 **Báo cáo giai đoạn** (CLAUDE.md §10) sau mỗi khối A, B, C, D, E → `## Giai đoạn <khối> — <giờ>`, commit + push (trừ lúc đang chờ lượt `[mac]`).
- E5 **Không tự ý**: xong IOS-2 thì DỪNG — không làm Universal Link, ký App, TestFlight, nơi đặt gói thật (IOS-3).

## Phạm vi
- viec/IOS-2/**
- ios/**
- ci/**
- cong_cu/**
- kiem_tra_truoc_khi_giao.js
- .gitignore

## Ngân sách
~350 dòng (Swift tự cập nhật ~180, `ky_goi.js` ~60, `mac_dung.sh` phần mới ~70, bộ kiểm ~40) + ~350 dòng thử.
**Phương án đơn giản nhất đã xét:** không zip (tải từng tệp theo danh sách đã ký — iOS không có sẵn giải nén, không thêm thư viện); dùng `serverBasePath` có sẵn của
Capacitor; Ed25519 của CryptoKit; một tệp `goi.json`; công tắc nằm trong chính tệp đã ký (không cần máy chủ riêng).

## Đổi cấu trúc DB
không

## Thư viện mới
không (Swift: Foundation, UIKit, CryptoKit — có sẵn trong iOS; Node: chỉ thư viện chuẩn)

## Cấm
- KHÔNG sửa `thiet_ke/**`, `CLAUDE.md`, `CHECKLIST_*.md`, `tu_chay/**`, `.claude/**`, `.github/**`, `TIEN_DO_IOS.json`, `README.md`, `package.json`, `package-lock.json`.
- KHÔNG đưa địa chỉ / khoá công khai THẬT vào kho; KHÔNG tạo / đọc / in khoá thật; khoá THỬ chỉ theo B0. KHÔNG dựng nơi đặt gói thật (Cloudflare…).
- KHÔNG `server.url`, KHÔNG CapacitorHttp, KHÔNG plugin / thư viện mới, KHÔNG Universal Link / Associated Domains, KHÔNG đổi câu chữ §8 / mã App.
- KHÔNG gọi POS thật, KHÔNG commit / push / PR vào APP-KH hay POS.
- Chỉ push `git push -u origin viec/IOS-2`. Không đụng `main`, không merge, không tạo PR.
