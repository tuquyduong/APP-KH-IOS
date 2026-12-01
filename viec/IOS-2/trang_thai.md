# IOS-2 — trạng thái

## Đối chiếu bản chụp (bước 1) — 01.12 12:05 (giờ máy)
- Nhánh: viec/IOS-2. Cây sạch. `git fetch origin viec/IOS-2` đạt.
- HEAD ba98ec6 · FETCH_HEAD ba98ec6 — bằng nhau, không kéo.
- `git log --oneline -3`:
  - ba98ec6 PHIEU: IOS-2
  - fc26504 SO VIEC: IOS-1 xong (gop 1ee98dd), mo IOS-2 (Opus) — chu quan duyet 01.12 19:14
  - 1ee98dd GOP: IOS-1 vao main (cong xanh, ra-soat vong 3 dat, mac luot 3 dat) — chu quan duyet 01.12 19:08
- Ghi chú giờ: đồng hồ máy chạy giờ UTC (01.12 ~12:05) — phiếu viết giờ Việt Nam (19:30 = 12:30 UTC). Các mục dưới ghi giờ máy (UTC).

## Máy Mac — lượt 1/6 — 01.12 ~13:40 UTC
Lý do: xong khối A + B (Swift) + C1 + D1 trên Linux (Node: thu_IOS2 26/27 — chỉ còn ca "bản Mac ĐẠT"; POS giả `/thu/*` thử bằng curl; gói web thật dựng
trên Linux: 40 tệp, mọi tên hợp luật, không CSP). Lượt này lần đầu dịch Swift mới + chạy véc-tơ Swift + C2 + D1. Giữ commit cục bộ trong lúc chờ (mac.yml huỷ lượt khi push).

## Giai đoạn A — 01.12 ~13:50 UTC
- Đã làm: pbxproj `TARGETED_DEVICE_FAMILY = 1` (2 cấu hình đích; cấu hình dự án không có khoá này); Info.plist chỉ `Portrait`, bỏ `~ipad`, `arm64`; AppIcon = chép
  NGUYÊN byte `viec/IOS-2/bieu_tuong_1024.png` (giữ tên tệp → Contents.json không đổi); màn khởi động không đụng. Bộ kiểm thêm K-IPHONE, K-ICON (đọc đầu PNG:
  1024×1024, kiểu màu 2 = RGB, không `tRNS`, trùng băm), K-GOI, K-TRANG-THU, cờ `--khong-thu`.
- Bài thử xanh: thu_IOS2 A1 ×5 (gồm "các khoá khác của Info.plist giữ nguyên như IOS-1" — băm phần còn lại), A2 ×2, A3 ×4. `npm test -- --khong-thu` 19/0.
- Còn: dịch + chạy trên Mac (lượt 1).

## Giai đoạn B (phần Linux) — 01.12 ~13:50 UTC
- Đã làm: `viec/IOS-2/dinh_dang_goi.md` (chuỗi ký dạng dòng, luật đường dẫn, 8 mã); `ci/ky_goi.js` (ký + `kiemGoi` bên Node); `TQDGoi.swift` (kiểm, trạng thái, tải
  nền, chỉ Foundation + CryptoKit); `TQDKhung.swift` (chọn gói qua khoá `serverBasePath` trong `instanceDescriptor()`, hẹn 10 giây, `goiSanSang`, chặn plugin WebView).
- Bài thử xanh (Linux): thu_IOS2 B0 ×2, B1 ×3 (51 véc-tơ, đủ 8 mã), B2 ×7. Swift: chờ Mac (véc-tơ + 12 ca trạng thái + kịch bản D1).

## Phát hiện
- (Capacitor, đã chặn trong Phạm vi) Plugin có sẵn `WebView` của Capacitor (`node_modules/@capacitor/ios/Capacitor/Capacitor/Plugins/WebView.swift:3-42`, luôn đăng ký ở
  `CapacitorBridge.swift:334`) cho JS gọi `setServerBasePath` / `persistServerBasePath` = cửa đổi gói từ App web. Khung đăng ký đè plugin RỖNG jsName "WebView"
  (`TQDKhung.swift` `TQDChanWebView`) — ngoài chữ phiếu nhưng cần cho B5. Chat xem có cần ghi vào hợp đồng (App web không dùng `WebView`).
- (App KH, chặn IOS-3) main APP-KH `ab97385` CHƯA có `public/cau_noi.json` (dựng `www/` trên Linux 01.12: 40 tệp, không có tệp này) — hợp đồng cầu nối §1 đòi.
  `ci/ky_goi.js` từ chối ký gói thiếu tệp này (không đoán số). Gói THỬ trên Mac tự thêm `cau_noi.json` (chỉ để thử).
- (IOS-3) Bản ký không có số thứ tự: ai chiếm được nơi đặt gói có thể đặt lại một `goi.json` ĐÃ KÝ cũ (chỉ hạ về gói đã ký thật / bật-tắt công tắc). Phiếu B5 chấp nhận
  cách "quay về = ký sha cũ"; IOS-3 cân nhắc thêm ngày hết hạn / số tăng dần nếu cần.
- (IOS-3) Gói tải về được ký theo `www/` — `www/pos_gia.txt` (POS giả) cũng sẽ được ký nếu dựng trơn; chốt chặn "có pos_gia.txt → không ký" thuộc IOS-3 (Phát hiện IOS-1).

## Máy Mac lượt 1/6 — kết quả 01.12 ~13:00 UTC — HỎNG (mã thoát 1, 1076 s)
(Sửa giờ: lượt 1 đẩy lúc 12:36 UTC, không phải "~13:40" như ghi ở trên.) Tóm tắt: `so_anh/luot1_tom_tat.md`.
- ĐẠT: toàn bộ bước IOS-1 (dịch, Trang chủ 390, mất POS) · Swift dịch được (TQDGoi + TQDKhung) · **véc-tơ Swift 63 đạt · 0 hỏng** (51 véc-tơ chung = cùng mã với Node
  + 12 ca trạng thái) · C2 16 lời gọi có kết quả · D 1a, 4a, 4b (công tắc dung → về gốc), 5b (bản App mới → gốc).
- HỎNG: D 1b–3, 5a — App lấy `goi.json` (https THỬ chạy, chữ ký qua) nhưng chỉ tải tệp đầu `_headers` rồi đứng; nhiều lần mở không gọi tới `goi.json`; không dòng
  nhật ký TQDGoi nào. Nguyên nhân: tác vụ tải `Task.detached(priority: .background)` bị iOS hãm. Sửa: `.utility` + một dòng nhật ký "goi.json hợp lệ"; script chờ có
  điều kiện (tải xong `sw.js` — tệp cuối theo tên) thay `sleep` cố định.

## Giai đoạn C — 01.12 ~13:05 UTC (C2: kết quả THẬT trên iPhone ảo iPhone 16e · iOS 26.2 — `viec/IOS-2/ket_qua_cau_noi.json`)
| # | Lời gọi | Kết quả thật |
|---|---|---|
| 1 | `TQDKhung.thongTin()` | `{ cau_noi: 1, phien_ban_app: "1.0.0", ma_goi_web: "ab973852…" }` |
| 2, 3 | `TQDKhung.goiSanSang()` ×2 | `{}` cả hai lần (lần 2 bỏ qua bên trong) |
| 4 | `LocalNotifications.checkPermissions()` chưa hỏi | `{ display: "prompt" }` |
| 5 | `LocalNotifications.getPending()` | `{ notifications: [] }` |
| 6 | `LocalNotifications.schedule(...)` khi CHƯA có quyền | **KHÔNG trả lời** (treo > 20 s) — plugin TỰ bật hộp hỏi quyền của iOS (ảnh `so_anh/luot1_c_trang_thu.png`) |
| 7 | `LocalNotifications.cancel({ notifications: [{ id: 1 }] })` | `undefined` (không lỗi) |
| 8 | `Geolocation.checkPermissions()` chưa hỏi | `{ location: "prompt", coarseLocation: "prompt" }` |
| 9, 10 | sau `simctl privacy grant location`: `checkPermissions` / `requestPermissions({ permissions: ['location'] })` | `{ location: "granted", coarseLocation: "granted" }` (không hộp hỏi) |
| 11 | `Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000, maximumAge: 0 })` (vị trí Hà Nội 21.0285, 105.8542) | `{ coords: { latitude: 21.0285, longitude: 105.8542, accuracy: 5, … }, timestamp }` |
| 12 | `AppLauncher.openUrl({ url: "https://zalo.me" })` | `{ completed: true }` (mở Safari, App vào nền) |
| 13 | `AppLauncher.openUrl({ url: "tel:0900000000" })` | `{ completed: false }` (iPhone ảo không gọi được) |
| 14 | sau `revoke location`: `Geolocation.checkPermissions()` | `{ location: "denied", coarseLocation: "denied" }` |
| 15 | `Geolocation.getCurrentPosition(...)` khi bị từ chối | lỗi `message: "Location permission request was denied."`, `code: "OS-PLUG-GLOC-0003"` |
| 16 | `LocalNotifications.requestPermissions()` | treo (hộp hỏi đang mở, iPhone ảo không bấm) |
| nghe | `addListener` cho `localNotificationActionPerformed`, `appUrlOpen`, `appStateChange` | cả 3 đăng ký được; `appStateChange` → `{ isActive: false }` khi hộp hỏi quyền / Safari che |
- **CHƯA KIỂM — thử tay TestFlight:** bấm Cho phép / Từ chối hộp hỏi nhắc việc và kết quả `requestPermissions`; `schedule` khi ĐÃ có quyền; chạm nhắc
  (`localNotificationActionPerformed`); lối tắt "Mã thành viên" và Universal Link (`appUrlOpen` — iPhone ảo không có Associated Domains); `isActive: true` khi quay lại
  (lượt 1 chỉ ghi được sự kiện `false`); tắt Dịch vụ định vị cả máy (`KHONG_HO_TRO`); hết giờ 15 s (`HET_GIO`).

## Phát hiện (thêm, cho chat App KH — `iphone.js`)
- **Hàm 4 `dongBoNhacMay`:** `LocalNotifications.schedule` khi chưa có quyền KHÔNG trả lỗi mà tự hiện hộp hỏi quyền của iOS và treo tới khi khách bấm (C2 #6) — trái
  hợp đồng "Chưa có quyền → `{ loi: 'TU_CHOI' }`, không xin quyền trong hàm này". `iphone.js` phải gọi `checkPermissions()` trước, khác `granted` → trả `TU_CHOI`, không gọi `schedule`.
- **Hàm 13 `layViTri`:** lỗi từ chối thật là `code: "OS-PLUG-GLOC-0003"` (chuỗi `Location permission request was denied.`) → `iphone.js` đọc `code` để trả `TU_CHOI`.
- **Hàm 6 `moNgoai`:** `openUrl` trả `{ completed: bool }` (không phải `da_mo`) — `iphone.js` đổi tên khoá.

## Máy Mac — lượt 2/6 — 01.12 ~13:10 UTC
Lý do: sửa nguyên nhân D hỏng ở lượt 1 (mức ưu tiên tải nền) — đã đọc kỹ nhật ký nơi đặt gói + nhật ký App; không đổi gì khác trong khung.

## Máy Mac lượt 2/6 — kết quả 01.12 ~14:00 UTC — ĐẠT (mã thoát 0, 1454 s) — `so_anh/luot2/`
- IOS-1 giữ nguyên, đạt hết (D2): dựng, Trang chủ 390 (`luot2/trang_chu_390.png`), mất POS.
- Véc-tơ Swift 63 đạt · 0 hỏng (cùng 51 véc-tơ Node + 12 ca trạng thái). C2: 16 lời gọi, kết quả giống lượt 1 (bảng Giai đoạn C).
- Nhật ký khung `luot2/log_tu_cap_nhat.txt` (chỉ sha + mã, không dữ liệu khách — B7); nơi đặt gói `luot2/may_goi.txt` chỉ có GET.
- Ảnh D có hộp hỏi quyền nhắc việc: SÓT LẠI từ bước C #16 (ảnh Trang chủ phần IOS-1 chụp trước bước C không có hộp) — kết quả D đọc từ báo về + nhật ký, không từ ảnh.

## Giai đoạn D — 01.12 ~14:05 UTC (máy Mac lượt 2, `so_anh/luot2/tom_tat.md`)
| Ca D1 | Kết quả |
|---|---|
| 1a mở lần đầu → gói gốc | ✓ |
| 1b tải gói THỬ 1 nền | ✓ (nhật ký: hợp lệ → tải xong trong ~1 s) |
| 1c mở lại → THỬ 1, `ma_goi_web` = sha THỬ 1 (B6) | ✓ (`luot2/d1_thu1.png` có dải "GÓI THỬ THU1") |
| 1d sau 15 giây vẫn THỬ 1 | ✓ (`luot2/d1_sau_15s.png`) |
| 2a THỬ 2 (không gọi goiSanSang) chạy ở chế độ thử | ✓ (`luot2/d2_thu2.png`) |
| 2b ~10 giây → tự về THỬ 1 | ✓ (nhật ký: mở 13:44:31.9 → hết giờ 13:44:42.6 = 10,7 s) (`luot2/d2_ve_thu1.png`) |
| 2c, 2d mở lại → THỬ 1, KHÔNG tải lại THỬ 2 | ✓ |
| 3 sai chữ ký · thiếu tệp · sai băm · `cau_noi: 2` → không nhận, vẫn THỬ 1 | ✓ ×4 (nhật ký: CHU_KY · tệp hỏng · tệp hỏng · CAU_NOI) |
| 4a, 4b `dung: true` → mở lại 2 lần về gốc | ✓ ×2 (`luot2/d4_goc.png`) |
| 5a, 5b bản App mới (đổi CFBundleVersion) → gói gốc thắng gói đã tải (B4) | ✓ ×2 |
- D2: toàn bộ bước IOS-1 giữ nguyên, đạt. D3: 2/6 lượt `[mac]` (684944c HỎNG — mức ưu tiên tải; 6cc42ae ĐẠT).

## Giai đoạn E — 01.12 ~14:15 UTC
- `npm test` 22 đạt · 0 hỏng (thu_IOS1 24/0 · thu_IOS2 27/0 · thu_KHUNG 3/0) — hằng MAC hai bài chốt theo 6cc42ae.
- Đột biến tay `viec/IOS-2/dot_bien_tay.js`: đối chứng xanh · 25 bị bắt · 0 lọt. Tên: VS-bo-kiem-chu-ky, VS-nhan-http, VS-bo-kiem-bam, VS-nhan-cau-noi-2,
  VS-bo-hen-10-giay, VS-thu-lai-goi-hong, VS-dung-khong-ve-goc, VS-duong-dan-cham-cham-swift, VS-mo-cua-webview, VS-node-bo-chu-ky, VS-node-duong-dan-cham-cham,
  VS-node-nhan-cau-noi-2, VS-node-bo-kiem-co, VS-ky-goi-doan-cau-noi, VS-ky-goi-in-khoa-rieng, VS-dia-chi-khac-rong, VS-khoa-khac-rong, VS-family-1-2, VS-xoay-ngang,
  VS-armv7, VS-ipad-tro-lai, VS-doi-cau-vi-tri, VS-icon-khac, VS-trang-thu-lot-www, VS-trang-thu-ham-la.
  Đột biến Swift bị bắt bằng cổng băm "bản Mac ĐẠT" (mã native chứng minh bằng chạy thật trên Mac, rồi khoá bằng băm — cách IOS-1); đột biến Node bị bắt bằng véc-tơ.
- Bằng chứng đỏ: `bang_chung_do.txt` (thu_IOS2 6/21 trên gốc; thu_IOS1 23/1).

## Cổng — 01.12 ~14:25 UTC
`node tu_chay/cong.js chay . ba98ec6^ HEAD viec/IOS-2` (HEAD c55c0ff, cây sạch): ✓ CỔNG CHẠY ĐẠT

HEAD ĐÃ KIỂM: c55c0ff

## /ra-soat vòng 1 — 01.12 ~14:45 UTC — KHÔNG ĐẠT (báo cáo agent soát độc lập, chép phần kết luận)
LỖI TÌM ĐƯỢC:
1. TQDKhung.swift:82-87, :105 — chặn WebView chưa kín: `CapacitorBridge.swift:499-507` `handleJSCall` nạp lớp theo `NSClassFromString(call.pluginId)` khi chưa có plugin tên đó
   → `Capacitor.nativePromise('CAPWebViewPlugin','setServerBasePath',…)` nạp lại lớp thật, đổi được thư mục trong phiên. K4 + K1.
2. TQDGoi.swift:117 + :56 — "gói gốc mới luôn thắng" chỉ đúng lần mở đầu: `luot2/log_tu_cap_nhat.txt:53-55` ca D5b 3 giây sau đã tải lại gói 1111; ca 5b chỉ mở 1 lần. K5/K1.
3. TQDGoi.swift:128 — tệp gói tải TRỌN vào bộ nhớ rồi mới so `co` → nơi đặt gói bị chiếm có thể làm App tràn bộ nhớ mỗi lần mở. K4 (goi.json có chặn 256 KB, tệp thì không).
4. TQDGoi.swift:56 — công tắc `dung` xoá luôn danh sách hỏng → ký lại sha từng hỏng thì thử lại. K5/K4.
5. dot_bien_tay.js + thu_IOS2.js — 9 đột biến Swift chỉ bị bắt vì băm đổi; VS-nhan-http, VS-mo-cua-webview không có ca chạy thật trên Mac. K3.
6. trang_thai.md — E3 thiếu bằng chứng `--day-du` và cổng `tinh`. K1.
NGHI NGỜ: thoát App trong 10 giây → gói tốt vào danh sách hỏng (iOS treo App, hẹn giờ chạy khi quay lại) · cảnh nối lại khi tiến trình còn sống: `daSanSang` đã true
→ gói thử bị bỏ qua `goiSanSang` · gói web thật hiện KHÔNG gọi `goiSanSang` (nếu IOS-3 bật trước khi App web gọi → mọi gói tải về bị quay về) — chưa ghi Phát hiện ·
B7 chỉ chứng minh bằng đọc code · UTF-8 hỏng trong trường lạ: Node nhận, Swift từ chối (lệch hướng an toàn) · phát lại goi.json cũ (đã ghi Phát hiện).
NGHIỆM THU: 16/21 · thiếu: B3 (không ca chạy thật https-only / giới hạn), B4 (luôn thắng bị nhật ký bác; dọn gói cũ chưa có bằng chứng), B5 (cửa còn), C2 (`isActive: true`
khi quay lại chỉ ghi được `false`), E3 (`--day-du`, cổng `tinh`).
ĐƠN GIẢN: đọc goi_web.txt hai lần → một `static let` · `noCloud` tính lại mỗi lần → `static let` · một hàm tải có chặn cỡ dùng chung · trạng thái thử ở hai nơi · hai cổng băm chồng nhau.
BÀI HỌC: KHOÁ — mỗi VS Swift phải chỉ ra ca chạy thật trên Mac đỏ với nó; đè plugin có sẵn phải đè cả jsName lẫn tên lớp `@objc`. NGUYÊN TẮC — giới hạn cỡ áp TRONG lúc tải;
câu ✓ phải khớp nhật ký thô ("luôn" cần ca mở ≥ 2 lần).

## Vòng sửa 1/3 — 01.12 ~15:00 UTC
| Lỗi vòng 1 | Sửa | Ca chạy thật (Mac lượt 3) / đột biến |
|---|---|---|
| 1 cửa WebView theo tên lớp | đè thêm plugin rỗng jsName `CAPWebViewPlugin` (`TQDChanWebViewLop`) | D6: gói thử gọi `Capacitor.nativePromise('WebView' \| 'CAPWebViewPlugin','getServerBasePath')` phải TREO/LỖI · VS-mo-cua-webview, VS-mo-cua-webview-ten-lop |
| 2 bản App mới chỉ thắng 1 lần | `banMoi` → gói đã tải (tot/truoc/cho/thu) vào danh sách hỏng | D5c mở lần 2 vẫn gốc · ca Swift "bản App mới" · VS-ban-moi-tai-lai-goi-cu |
| 3 tải tệp không chặn cỡ | một hàm `layCoChan` (đọc từng byte, dừng khi vượt `co` / 256 KB) dùng cho goi.json + mọi tệp | D3 BAM (tệp dài hơn `co` 1 byte → dừng, bỏ gói) · VS-tai-khong-chan-co |
| 4 công tắc xoá danh sách hỏng | `ve_goc` → `TrangThai(hong: t0.hong)` | ca Swift "công tắc GIỮ danh sách hỏng" · VS-dung-xoa-hong |
| 5 đột biến Swift chỉ bắt bằng băm | thêm ca Mac: D2e (dọn gói cũ), D6 (cửa WebView), D7 (`http:` → không gọi tới), D5c | bảng dưới |
| 6 thiếu bằng chứng E3 | ghi lại: `npm test -- --day-du` 22/0 (thu_IOS1 27 ca có dựng gói thật) lúc 14:15; `node tu_chay/cong.js tinh . ba98ec6^ HEAD viec/IOS-2` → ✓ CỔNG TĨNH ĐẠT (sau HEAD ĐÃ KIỂM c55c0ff) | chạy lại sau vòng sửa |
| Nghi ngờ: thoát App trong 10 giây | hết giờ lúc App ở NỀN → hẹn lại 10 giây (`.inactive` — hộp hỏi quyền che — vẫn tính) | VS-het-gio-khi-o-nen (CHƯA có ca Mac: iPhone ảo đưa App về nền đúng lúc khó — CHƯA KIỂM) |
| Nghi ngờ: cảnh nối lại khi tiến trình sống | `instanceDescriptor` đặt lại `daSanSang`, `daTai` mỗi cầu nối | VS-co-khong-dat-lai (CHƯA có ca Mac) |
| Đơn giản | `shaGoc` đọc một lần; `noCloud` `static let`; một hàm tải có chặn | — |
| C2 `isActive: true` | `schedule` (#6, bật hộp hỏi quyền) dời xuống cuối để hộp không che bước mở Zalo / quay lại | C2 lượt 3 |
Giữ nguyên (lý do): hai cổng băm (thu_IOS1 là bài của IOS-1, gộp = sửa bài của việc khác); trạng thái thử ở 2 nơi (`dangThu` là cờ theo cầu nối, `thu` là trạng thái lưu — bỏ một thì phải đọc tệp mỗi lần).

Đột biến Swift ↔ ca chạy thật bắt nó: VS-bo-kiem-chu-ky → D3 KY + véc-tơ Swift · VS-nhan-http → D7 · VS-bo-kiem-bam → D3 BAM · VS-nhan-cau-noi-2 → D3 CAUNOI + véc-tơ ·
VS-bo-hen-10-giay → D2b · VS-thu-lai-goi-hong → D2d + ca Swift · VS-dung-khong-ve-goc → D4a · VS-duong-dan-cham-cham-swift → véc-tơ Swift (duong-dan-cham-cham) ·
VS-mo-cua-webview / -ten-lop → D6 · VS-ban-moi-tai-lai-goi-cu → D5c + ca Swift · VS-dung-xoa-hong → ca Swift · VS-tai-khong-chan-co → (D3 BAM vẫn từ chối nhờ so `co` sau tải — chỉ băm bắt) ·
VS-het-gio-khi-o-nen, VS-co-khong-dat-lai → chỉ băm bắt (CHƯA KIỂM lúc chạy).

## Phát hiện (thêm)
- (App KH, CHẶN IOS-3) Gói web main hiện tại (`www/` của ab97385) KHÔNG gọi `TQDKhung.goiSanSang` (grep `www/`: không có). Bật tự cập nhật (IOS-3) trước khi `iphone.js`
  gọi `baoGoiSanSang()` sau lần vẽ đầu → MỌI gói tải về bị quay về sau 10 giây và vào danh sách hỏng. Gói thử trên Mac tự chèn lời gọi (cong_cu/tao_goi_thu.js).

## Máy Mac — lượt 3/6 — 01.12 ~15:05 UTC
Lý do: vòng sửa 1 đổi Swift (chặn WebView theo tên lớp, bản App mới, tải có chặn cỡ, công tắc giữ danh sách hỏng, hẹn giờ ở nền) + thêm ca D2e, D5c, D6, D7.

## Máy Mac lượt 3/6 — kết quả 01.12 ~14:35 UTC — ĐẠT (mã thoát 0, 1413 s) — `so_anh/luot3/`
- IOS-1 (D2) đạt hết. Véc-tơ Swift **64 đạt · 0 hỏng** (51 véc-tơ chung + 13 ca trạng thái, gồm "bản App mới → gói cũ vào danh sách hỏng", "công tắc giữ danh sách hỏng").
- D **19/19**: 1a–1d, 2a–2e (2e: thư mục gói trên máy chỉ còn `1111…` sau khi gói hỏng THỬ 2 bị dọn), 3 ×4, 4a–4b, 5a–5c (5c: mở lần 2 sau bản App mới VẪN gốc),
  6 (dò cửa: `{"webview":"TREO","lop":"TREO"}` — cả `WebView` lẫn `CAPWebViewPlugin` đều chặn), 7 (`http:` → nơi đặt gói không nhận lời gọi nào, vẫn gốc).
- C2: 16 lời gọi (cùng kết quả bảng Giai đoạn C) + **`appStateChange` `{ isActive: false }` → `{ isActive: true }`** khi mở Zalo rồi quay lại (dời `schedule` xuống cuối có tác dụng).
  `ket_qua_cau_noi.json` = bản lượt 3. Ảnh hộp hỏi quyền nhắc việc do `schedule` khi chưa có quyền: `luot3/c_hoi_quyen_nhac.png`.
- Nhật ký khung `luot3/log_tu_cap_nhat.txt`: chỉ sha + mã lỗi; nơi đặt gói `luot3/may_goi.txt`: chỉ GET (B7).
- Sau lượt 3: hằng MAC của thu_IOS1 + thu_IOS2 chốt theo 00166a1; `npm test` 22/0; `npm test -- --day-du` 22/0 (thu_IOS1 27 ca); đột biến tay 31 bị bắt · 0 lọt
  (sửa chỗ đột biến VS-dung-khong-ve-goc theo mã mới). D3: 3/6 lượt `[mac]` (684944c HỎNG, 6cc42ae ĐẠT, 00166a1 ĐẠT).

## Cổng — sau vòng sửa 1 — 01.12 ~15:00 UTC
`node tu_chay/cong.js chay . ba98ec6^ HEAD viec/IOS-2` (HEAD c381ec7, cây sạch): ✓ CỔNG CHẠY ĐẠT

HEAD ĐÃ KIỂM: c381ec7
