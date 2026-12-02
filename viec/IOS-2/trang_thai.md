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

## /ra-soat vòng 2 — HEAD 931ee43 — KHÔNG ĐẠT (agent soát độc lập mới; chép phần kết luận)
Lỗi vòng 1: 1 chưa kín · 2 sửa quá tay · 3 đã sửa (chưa ca phân biệt) · 4 đã sửa · 5 còn 3 đột biến chỉ băm bắt · 6 đã sửa (soát viên chạy lại npm test, --day-du, cổng tĩnh: ĐẠT).
LỖI TÌM ĐƯỢC:
- L1 TQDKhung.swift (TQDChanWebView/…Lop) — cửa vẫn mở: `handleJSCall` nạp lớp theo chuỗi bất kỳ (CapacitorBridge.swift:499-507) → tên mã hoá Swift
  `_TtC9Capacitor16CAPWebViewPlugin` nạp được lớp thật, `loadPlugin` ghi đè `plugins["WebView"]`. Vá kín: chặn ở ĐIỂM CUỐI — ghi đè `router()`
  (CAPBridgeViewController.swift:107) bằng Router chỉ nhận `basePath` khung tự đặt (WebViewAssetHandler.swift:16-17). K4 + K1.
- L2 TQDGoi.swift:57 — bản App mới đưa gói ĐANG TỐT vào danh sách hỏng VĨNH VIỄN → khách chạy gốc cũ hơn bản web đang phát hành; phá cách quay về B5. Muốn "gốc mới thắng"
  mà không chặn oan cần số thứ tự trong goi.json → đổi định dạng → `## Câu hỏi`. K5.
- L3 — VS-tai-khong-chan-co, VS-het-gio-khi-o-nen, VS-co-khong-dat-lai vẫn chỉ băm bắt; trang_thai mâu thuẫn (D3 BAM vừa là bằng chứng vừa "không phân biệt"). K3.
- L4 thu_IOS2.js hằng MAC — cổng "bản Mac ĐẠT" xanh được bằng dán băm (không đối chiếu sha với tom_tat ĐẠT, không tính từ `git show <sha>`). K3.
- L5 trang_thai.md / bang_chung_do.txt — giờ ước lượng sai thứ tự so với `git log`. K1.
- L6 ke_hoach.md:139, :141 — hai quyết định cũ ngược code hiện tại. K1.
NGHI NGỜ: hết giờ ngay khi quay lại từ nền (App treo ở nền, khối quá hạn chạy lúc `.inactive`) · `timeoutInterval` là thời gian chờ giữa hai lần nhận, không phải tổng ·
B7 chỉ chứng minh bằng đọc code · base64 không chuẩn ký tự cuối · tqd_goi.json hỏng → mất danh sách hỏng · `hong` không giới hạn / có thể trùng.
NGHIỆM THU: 20/21 · thiếu B5 (cửa qua tên lớp mã hoá); B4 có bằng chứng nhưng hành vi bản App mới sai (L2).
ĐƠN GIẢN: Router danh sách cho phép thay 2 lớp chặn theo tên · `KeyValueStore…= ve` trong hetGio thừa · đột biến bản App mới nên chỉ bỏ phần thêm vào `hong`.
BÀI HỌC: KHOÁ — chặn plugin có sẵn ở điểm cuối + ca Mac dò tên mã hoá · cổng "bản Mac ĐẠT" tự đối chiếu sha ↔ tom_tat ĐẠT + `git show` · mỗi VS Swift có ca Mac hoặc ghi CHƯA KIỂM.
NGUYÊN TẮC — "danh sách hỏng" chỉ cho gói THẬT hỏng (thứ tự phiên bản cần dữ liệu đã ký) · giờ trong trang_thai lấy từ `git log` / nhật ký, không ước lượng.

## Vòng sửa 2/3 — commit lúc ~15:05 UTC (giờ máy; các giờ dưới lấy từ `git log` / nhật ký Mac)
| Lỗi vòng 2 | Sửa | Ca chạy thật (Mac lượt 4) / đột biến |
|---|---|---|
| L1 cửa đổi gói theo tên lớp mã hoá | chặn ở ĐIỂM CUỐI: `ManChinh.router()` → `TQDRouter` chỉ nhận `basePath` = `TQDKhung.thuMucChoPhep` (khung đặt từ `descriptor.appLocation` lúc mở và lúc quay về); bỏ 2 plugin chặn theo tên | D6b: gói CUA gọi `WebView.setServerBasePath` + `_TtC9Capacitor16CAPWebViewPlugin` trỏ `<gói>/assets` → màn tải lại VẪN gói CUA · VS-router-nhan-moi, VS-bo-router |
| L2 bản App mới kết tội gói tốt | `banMoi` / `ve_goc` → `TrangThai(hong: t0.hong)` (đúng chữ phiếu B4: xoá trạng thái + gói đã tải; danh sách hỏng chỉ gói THẬT hỏng) | D5b gốc ở lần mở đầu, thư mục gói rỗng; D5c lần mở sau theo goi.json tải lại THỬ 1 · ca Swift · VS-ban-moi-ket-toi-goi-tot · **Câu hỏi 1** |
| L3 3 đột biến chỉ băm bắt | thêm ca D9 (LON: tệp 50 MB cho `co` vài KB → nơi đặt gói thấy App NGẮT) cho VS-tai-khong-chan-co; D8 (App vào nền 15 s lúc đang thử) cho VS-het-gio-khi-o-nen; hết giờ đếm lại khi đã vào nền (cờ `daONen` từ `didEnterBackground` — sửa cả nghi ngờ "chạy ngay khi quay lại") | VS-co-khong-dat-lai: CHƯA KIỂM lúc chạy (cảnh nối lại khi tiến trình còn sống — iPhone ảo không tạo được bằng simctl), chỉ băm bắt |
| L4 cổng Mac xanh bằng dán băm | thu_IOS2: cần thêm `tom_tat.md` trong `viec/IOS-2/so_anh/` có `(<MAC.sha>,` + kết `· ĐẠT`, và băm từ `git show <MAC.sha>:<tệp>` = `MAC.bam` | (đỏ nếu chỉ dán băm) |
| L5 giờ sai thứ tự | thời điểm thật theo `git log`: lượt 1 đẩy 12:36 (Mac 12:37–12:55) · lượt 2 đẩy 13:24 (Mac ~13:25–13:49) · chốt băm lượt 2 13:56 · HEAD ĐÃ KIỂM c55c0ff 13:57 · lượt 3 đẩy 14:06 (Mac 14:11–14:37) · chốt lượt 3 + HEAD ĐÃ KIỂM c381ec7 14:39. Các "~giờ" ghi trước đó trong tệp này là ước lượng sai — tin các mốc ở đây. | — |
| L6 ke_hoach cũ | thêm mục "Cập nhật sau soát vòng 2" vào ke_hoach.md | — |
| Nghi ngờ: hạn 15 s là tổng | `layCoChan` thêm hạn TỔNG `gio` (kiểm mỗi 64 KB), `timeoutInterval` vẫn là chờ giữa hai lần nhận | — |
| Đơn giản | bỏ dòng `KeyValueStore…= ve` thừa trong hetGio (lần mở sau instanceDescriptor ghi lại) | — |
Giữ (lý do): tqd_goi.json hỏng → trạng thái rỗng (mất danh sách hỏng) — chỉ xảy ra khi tệp bị hỏng giữa lúc ghi, ghi đã `.atomic`; `hong` không giới hạn — mỗi phần tử 40 ký tự, chỉ tăng khi gói thật hỏng.

## Câu hỏi
1. (KHÔNG chặn — chủ quán / chat quyết ở IOS-3) **"Gói gốc mới luôn thắng" sau khi khách cập nhật App từ Store.** Phiếu B4: bản App mới → xoá trạng thái + gói đã tải.
   Khung làm đúng vậy ở lần mở đầu (Mac D5b). Nhưng từ lần mở sau, khung lại theo `goi.json` như mọi lần: nếu nơi đặt gói còn trỏ một sha KHÁC gói gốc (kể cả CŨ hơn
   gói gốc của bản App mới — vd bản App dựng sau lần phát hành web cuối), khách sẽ tải lại gói đó (Mac D5c). Khung không biết sha nào "mới hơn" vì `goi.json` không có số thứ tự.
   Phương án: **(a — đề xuất)** quy trình IOS-3: mỗi lần nộp bản App, ký lại `goi.json` trỏ đúng sha của gói gốc trong bản App đó (khung thấy trùng gói đang chạy → không tải);
   (b) thêm trường số thứ tự / thời điểm dựng vào `goi.json` (đổi định dạng bản 1 → 2, khung chỉ nhận số lớn hơn số của gói gốc) — thêm ~15 dòng Swift + Node + véc-tơ.
   Vòng sửa 1 đã thử "đưa gói cũ vào danh sách hỏng" — soát vòng 2 chỉ ra cách đó kết tội oan gói tốt, nên đã bỏ.

## Máy Mac — lượt 4/6
Lý do: vòng sửa 2 đổi Swift (Router khoá thư mục gói, bản App mới / công tắc giữ danh sách hỏng thật, hết giờ sau khi vào nền, hạn tải tổng) + thêm ca D6 (đổi gói từ JS),
D8 (vào nền khi đang thử), D9 (tệp quá `co`), D5c (theo goi.json sau bản App mới).

## Máy Mac lượt 4/6 — kết quả (Mac 14:52–15:15 UTC theo tom_tat) — HỎNG 1 ca (mã thoát 1, 1364 s) — `so_anh/luot4/`
- ĐẠT 31/32: IOS-1 hết · véc-tơ Swift 64/0 · C2 16 lời gọi · D 1a–2e, 8a, 8c, **9a (nơi đặt gói thấy "NGAT /index.html" — khung ngắt khi vượt `co`)**, 9b, 3 ×4, 4a–4b,
  **6a–6b (App web gọi `setServerBasePath` qua `WebView` và `_TtC9Capacitor16CAPWebViewPlugin` → nhật ký "chặn đổi thư mục gói từ ngoài khung" ×4, màn tải lại VẪN gói CUA)**,
  5a–5c (bản App mới: lần mở đầu gốc; lần sau theo goi.json tải lại THỬ 1 — gói tốt không bị kết tội), 7.
- HỎNG D8b: nhật ký `luot4/log_tu_cap_nhat.txt:21-22` — mở gói thử 15:08:19.0, hết giờ 15:08:29.6 (10,6 s) NGAY trong cửa sổ "ở nền" → App không hề vào nền:
  `simctl launch com.apple.Preferences` không đẩy App xuống nền (lỗi kịch bản thử). Sửa: ghi kết quả lệnh, thêm `simctl openurl` (Safari), chụp ảnh lúc "ở nền",
  khung ghi nhật ký "App vào nền khi đang thử" để chứng minh.

## Máy Mac — lượt 5/6
Lý do: chỉ sửa ca D8 (đưa App xuống nền chắc chắn + chẩn đoán) và một dòng nhật ký Swift; không đổi logic khung.

## Máy Mac lượt 5/6 — kết quả (Mac 15:2x–15:5x UTC) — HỎNG 1 ca D8b (1794 s) — `so_anh/luot5/`
- ĐẠT 31/32 như lượt 4. D8b vẫn hỏng — nhưng do KỊCH BẢN: nhật ký `luot5/log_tu_cap_nhat.txt:21-24` mở gói thử 15:43:46.0 → hết giờ 15:43:56.7 → App chỉ vào nền
  lúc 15:44:06.7 (20 s sau khi mở). Ảnh `luot5/d8_o_nen.png`: hộp hỏi quyền nhắc việc SÓT từ bước C che màn hình → "mở Cài đặt" không lấy được màn.
- Soát lại logic Swift cho ca này thấy lỗi thật: hẹn giờ chạy khi App CÒN ở nền thì xoá cờ `daONen` rồi hẹn lại → lần sau (vừa quay lại) kết tội ngay. Sửa: còn ở nền →
  hẹn lại, GIỮ cờ; đã quay lại + có cờ → xoá cờ, đếm đủ 10 giây.
- Kịch bản: C2 dời xuống CUỐI script (sau D); ca 8 đưa App xuống nền 3 s sau khi mở bằng Safari (`simctl openurl`), kiểm theo chuỗi gói báo về.

## Máy Mac — lượt 6/6 (lượt cuối phiếu cho)
Lý do: sửa logic hẹn giờ khi ở nền (trên) + kịch bản C/D8. Không đổi gì khác. Nếu lượt này còn hỏng: không đẩy thêm `[mac]`, ghi CHƯA KIỂM + Câu hỏi.

## Câu hỏi (CHẶN VIỆC) — 01.12 17:07 UTC
2. **Kết quả máy Mac lượt 6/6 (commit 1196b27, đẩy 15:55 UTC) KHÔNG về** nhánh `ket-qua-mac` sau 72 phút (`bash ci/doc_ket_qua_mac.sh` → "chưa có kết quả"; nhánh
   `ket-qua-mac` mới nhất là lượt 5 lúc 15:52). Job `dung` có giới hạn 45 phút và job `ghi` chạy cả khi hỏng → lượt này có lẽ đang KẸT HÀNG CHỜ máy Mac hoặc không được
   khởi chạy. Máy không xem được GitHub Actions (người gác chặn `gh`) và đã dùng hết 6/6 lượt `[mac]` của phiếu.
   Đang chờ gì: lượt 6 là lượt kiểm duy nhất của bản Swift cuối (sửa hẹn giờ khi App ở nền) + kịch bản C2-cuối / D8. Chưa có lượt ĐẠT trên bản này thì cổng
   "bản Mac ĐẠT" của thu_IOS1 / thu_IOS2 ĐỎ (đúng thiết kế) → `npm test` đỏ, không chốt được hằng MAC, không chạy được /ra-soat vòng 3.
   Phương án: **(a — đề xuất)** chủ quán mở GitHub → Actions → "May Mac" của commit 1196b27: đang chờ thì để chạy tiếp; bị huỷ / treo thì bấm "Re-run jobs" — rồi gõ
   `/lam-viec IOS-2 tiep` (máy đọc kết quả, chốt băm, soát vòng 3). (b) cho thêm 1 lượt `[mac]` (lượt 7) nếu lượt 6 hỏng thật vì lỗi khung.
   Lưu ý: commit này đẩy lên nhánh → `mac.yml` (`cancel-in-progress`) sẽ HUỶ lượt 6 nếu nó vẫn đang xếp hàng; huỷ thì "Re-run jobs" chạy lại được đúng commit 1196b27
   (mã Swift / script không đổi từ 1196b27 tới commit này — chỉ đổi viec/IOS-2/).

## Bài học (bước 11 — bản tạm, việc chưa xong)
| # | Sự cố | Ngăn | Việc / đề xuất |
|---|---|---|---|
| 1 | thu_IOS2 gọi bộ kiểm → bộ kiểm chạy lại mọi thu_* → đệ quy vô hạn (phải dừng tay) | KHOÁ (đã làm) | bộ kiểm có `--khong-thu`; thu_IOS2 chỉ gọi khi bộ kiểm biết cờ đó |
| 2 | `Task.detached(priority: .background)` bị iOS hãm gần như đứng → mất 1 lượt Mac | NGUYÊN TẮC (đề xuất, KHUON_LOI ngoài Phạm vi) | K9 "Việc nền mà khách đang chờ kết quả (tải gói) dùng `.utility`, không `.background`" — Đã gây: IOS-2 lượt 1 · Dấu hiệu: chỉ 1 yêu cầu rồi im · Chặn: ca Mac đo tải xong |
| 3 | Chặn cửa đổi gói theo TÊN plugin (danh sách cấm) — soát vòng 1 và 2 đều tìm ra đường vòng (tên lớp, tên mã hoá) | NGUYÊN TẮC (đề xuất) + KHOÁ (đã làm: ca D6 thử cả tên mã hoá) | K10 "Chặn ở ĐIỂM CUỐI bằng danh sách cho phép (Router nhận đúng thư mục khung đặt), không chặn theo tên lối vào" |
| 4 | "Danh sách hỏng" dùng để diễn đạt "cũ hơn" → kết tội oan gói tốt (vòng 1 sửa sai, vòng 2 bắt) | NGUYÊN TẮC (đề xuất) | thứ tự phiên bản cần dữ liệu ĐÃ KÝ (Câu hỏi 1), không suy từ lịch sử máy |
| 5 | Cổng "bản Mac ĐẠT" xanh được bằng dán băm (soát vòng 2) | KHOÁ (đã làm) | thu_IOS2 đối chiếu tom_tat ĐẠT của đúng sha + `git show <sha>` |
| 6 | Giờ trong trang_thai ước lượng, sai thứ tự | NGUYÊN TẮC (đề xuất) | giờ lấy từ `git log` / nhật ký Mac |
| 7 | Ca thử trên iPhone ảo dính trạng thái của ca trước (hộp hỏi quyền từ C che D) → 2 lượt Mac hỏng vì kịch bản | NGUYÊN TẮC (đề xuất) | bước bật hộp hệ thống chạy CUỐI; mỗi ca chụp ảnh lúc chuyển cảnh |
| 8 | Kết quả lượt Mac không về, máy không xem được Actions | KHOÁ (đề xuất cho chat, `.github/**` + người gác) | `doc_ket_qua_mac.sh` in trạng thái lượt chạy (cần API) hoặc mac.yml ghi "đang chạy" vào ket-qua-mac ngay khi bắt đầu |
| 9 | `process.env` trong bài thử bị người gác chặn khi chạy | BỎ | luật đã rõ trong skill (sửa bằng Edit, bỏ kế thừa môi trường) |

## Báo cáo 7 mục (TẠM — việc CHƯA xong, dừng ở Câu hỏi 2)
1. **VIỆC**: IOS-2 — tự cập nhật gói web an toàn (ký Ed25519 + quay về gói trước), chỉ iPhone / màn dọc / arm64, biểu tượng 1024, thử hàm cầu nối v1 trên iPhone ảo.
2. **ĐÃ SỬA**: ios/ (Info.plist, pbxproj, AppIcon, TQDGoi.swift mới, TQDKhung.swift) · ci/ky_goi.js (mới), ci/mac_dung.sh · cong_cu/ (thu_IOS2, vec_thu_goi.json,
   tao_vec_goi, tao_goi_thu, may_goi_thu, kiem_vec_swift/main.swift, trang_thu_cau_noi/, pos_gia `/thu/*`, thu_IOS1 hằng MAC) · kiem_tra_truoc_khi_giao.js
   (K-IPHONE, K-ICON, K-GOI, K-TRANG-THU, `--khong-thu`) · viec/IOS-2/ (kế hoạch, định dạng, đột biến, kết quả).
3. **BÀI THỬ**: thu_IOS2 27 ca (gốc 6/21 đỏ) · thu_IOS1 24 ca · 51 véc-tơ chung Node = Swift (Mac 64/0) · đột biến tay 31 · D 19→32 ca trên Mac (lượt 3 ĐẠT bản vòng sửa 1;
   lượt 4–5: 31/32, hỏng D8b do kịch bản) · npm test: ĐỎ ở 2 ca cổng Mac (chờ lượt 6).
4. **ĐÃ RÀ K4**: mọi lối đổi thư mục gói (WebView JS, tên lớp, tên mã hoá → một điểm cuối Router) · chặn cỡ ở cả goi.json + tệp · luật Swift ↔ Node (véc-tơ chung) ·
   đọc goi_web.txt (một chỗ) · ghi serverBasePath (chỉ instanceDescriptor).
5. **CHƯA KIỂM**: bản Swift cuối (1196b27) chưa có lượt Mac về · cảnh nối lại khi tiến trình còn sống (VS-co-khong-dat-lai) · iPhone thật / TestFlight: hộp hỏi quyền
   nhắc việc, `schedule` khi đã có quyền, chạm nhắc, lối tắt, Universal Link, tắt Định vị cả máy, hết giờ 15 s · mất mạng thật · B7 tiêu đề yêu cầu (chỉ đọc code) ·
   so ảnh WebKit 375/430 (không thuộc IOS-2).
6. **GIT**: nhánh viec/IOS-2; 6/6 lượt `[mac]` (684944c HỎNG, 6cc42ae ĐẠT, 00166a1 ĐẠT, 4d601b4 HỎNG 1 ca, 59e0376 HỎNG 1 ca, 1196b27 KHÔNG VỀ); không merge, không PR.
7. **BÀI HỌC**: mục "## Bài học" ở trên.

## Ảnh hưởng tới POS / App KH: không
Lệnh ra ngoài kho (chỉ ĐỌC): `bash ci/lay_goi_web.sh` ×3 trên Linux (git fetch --depth 1 APP-KH main ab97385 vào thư mục tạm + npm ci từ registry npm) + mỗi lượt Mac;
`git fetch origin ket-qua-mac` (kho này). Không commit / push / PR / issue ở APP-KH hay POS. Không gọi POS thật (chỉ POS giả localhost). Không dùng SĐT / dữ liệu khách.

## Phiên tiếp 02.12 — đối chiếu bản chụp
`git rev-parse --short HEAD FETCH_HEAD`: ca487b9 ca487b9 (bằng nhau). `git log --oneline -3`:
ca487b9 IOS-2: Cau hoi 2 (ket qua Mac luot 6 khong ve), bai hoc + bao cao tam — DUNG
1196b27 IOS-2 [mac] luot 6/6: het gio khi con o nen giu co; C2 chay cuoi; D8 dua App xuong nen bang Safari
59e0376 IOS-2 [mac] luot 5/6: ca D8 dua App xuong nen chac chan (openurl Safari) + nhat ky khung khi vao nen; ket qua luot 4

## Câu hỏi 2 — ĐÃ GỠ: kết quả Mac lượt 6/6 đã về
`bash ci/doc_ket_qua_mac.sh` → `tom_tat.md` "(1196b27, 02.12.2026 00:20 UTC)" · Tổng 1486 s · ĐẠT (mã thoát 0). Lưu `so_anh/luot6/`.
- ĐẠT mọi ca: IOS-1 · véc-tơ Swift 64/0 · D 1a–2e, 8a–8c, 9a–9b, 3 ×4, 4a–4b, 6a–6b, 5a–5c, 7 · C2 16 lời gọi (chạy cuối).
- D8b xanh: `luot6/log_tu_cap_nhat.txt:20-22` — mở gói thử 00:33:49.4 → hẹn giờ chạy lúc App ở nền 00:33:59.9 ("đếm lại 10 giây khi quay lại", giữ cờ) →
  chỉ kết tội 00:35:27.6 sau khi quay lại. Bản Swift cuối (sửa hẹn giờ khi ở nền) đã có lượt chạy thật.
- `git diff --stat 1196b27 ad82cd4` ngoài `viec/IOS-2/` chỉ có 2 hằng MAC → hằng MAC thu_IOS1 / thu_IOS2 chốt theo 1196b27 (thu_IOS2 tự đối chiếu `git show 1196b27` + tom_tat ĐẠT).
- `npm test` 22/0 · `npm test -- --day-du` 22/0 (thu_IOS1 27 ca, thu_IOS2 27 ca) · đột biến tay 31 bị bắt · 0 lọt. D3: 6/6 lượt `[mac]` (lượt 6 ĐẠT).

## /ra-soat vòng 3 — HEAD 2b457f3 — KHÔNG ĐẠT (agent soát độc lập mới; chép nguyên)
Soát vòng 3 nhánh viec/IOS-2, HEAD 2b457f3, so với ba98ec6^. Đã chạy: `npm test` cho 22 đạt · 0 hỏng; `node viec/IOS-2/dot_bien_tay.js` cho đối chứng xanh · 31 bị bắt · 0 lọt. Chưa chạy `--day-du`. `git diff --stat 1196b27 HEAD`: ngoài `viec/IOS-2/` chỉ đổi 2 hằng MAC (thu_IOS1.js, thu_IOS2.js).

**Lỗi vòng 2 đã sửa chưa**
- L1 đã kín: TQDKhung.swift:83-93 kèm :113. Mọi đường đổi gói đều qua WebViewAssetHandler.swift:16-17. Mac lượt 6 có ca D6b và nhật ký log_tu_cap_nhat.txt:62-63, :66-67.
- L2 đã sửa: TQDGoi.swift:58, ca Swift main.swift:26-29, Mac D5c.
- L3 mới sửa một phần (xem lỗi 3 bên dưới).
- L4 mới sửa ở thu_IOS2 và còn lỗ. thu_IOS1 chưa sửa (lỗi 1, 2).
- L5 mới sửa một phần: các tiêu đề "Giai đoạn" vẫn ghi giờ ước lượng sai thứ tự (trang_thai.md:16, 46, 83), chỉ có thêm lời ghi chú ở :198.
- L6 đã sửa: ke_hoach.md:79-83.

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_IOS2.js:113-117 — cổng "bản Mac ĐẠT" vẫn xanh được bằng marker suông. Nếu `MAC.sha` là một sha không có trong kho thì `coGit` = false (dòng 114), `bamSha` = null, và điều kiện `bamSha === null ||` cho qua. Khi đó chỉ cần dán băm hiện tại và tự viết một `so_anh/x/tom_tat.md` chứa "(<sha giả>," và "· ĐẠT" là xanh. Trong kho thật (có .git) phải bắt buộc `coGit`. Ngoài ra không có gì đối chiếu tom_tat.md với nhánh ket-qua-mac. — K3
2. cong_cu/thu_IOS1.js:77 — đường song song của L4 chưa xử lý. Cổng Mac của thu_IOS1 vẫn chỉ là `bamGop === MAC.bam`: không đối chiếu tom_tat, không `git show`. Dán băm là xanh. — K4
3. ci/mac_dung.sh:160 (`printf 'x' >> g_BAM/index.html`, chú thích "sai băm (và cỡ)") — ca D3 BAM đổi cả cỡ tệp. Vì vậy khung từ chối ở `toiDa: f.co` / `d.count == f.co` (TQDGoi.swift:109, :133) trước khi so băm. Đột biến VS-bo-kiem-bam (dot_bien_tay.js:21) không có ca hành vi nào bắt, cả trên Mac lẫn bộ véc-tơ (véc-tơ chỉ phủ goi.json). Nó chỉ bị băm gộp bắt. Phần "kiểm băm từng tệp" của B3 chưa có bằng chứng chạy thật. Cần một ca sai băm mà ĐÚNG cỡ. Ngoài ra VS-co-khong-dat-lai vẫn chỉ băm bắt (đã ghi CHƯA KIỂM). — K3
4. trang_thai.md:289 — đọc sai nhật ký. log_tu_cap_nhat.txt:21 là dòng của bộ nghe "vào nền" (TQDKhung.swift:120), không phải hẹn giờ chạy lúc App ở nền. Dòng này ở 00:33:59.97, tức 10,5 giây sau khi mở (dòng 20: 49.42), không phải "3 giây sau khi mở" như kịch bản định (mac_dung.sh:210-211). Nghĩa là App vào nền đúng ngay sát lúc hết 10 giây, nên D8b xanh là nhờ thứ tự trong khoảng dưới 1 giây, chưa chứng minh được kịch bản. Nhật ký cũng không có dòng "quay lại", nên câu "chỉ kết tội sau khi quay lại" chỉ suy ra được, không đọc được từ log. Kết tội lúc 00:35:27.6 (dòng 22), khoảng 88 giây sau, cũng không khớp thời gian của kịch bản (khoảng 15 + 5 + ≤25 giây). — K1
5. ke_hoach.md:32 — lý do chấp nhận rủi ro "khách tắt sớm thì chỉ lỡ một gói (bản ký sau có sha mới)" sai với code. `sha` là sha commit main APP-KH (ky_goi.js:53, lấy từ goi_web.txt), không đổi khi ký lại. Một gói tốt bị vào danh sách `hong` oan trên một máy (tắt App trong lúc thử: TQDGoi.swift:60; hoặc mất mạng nên chưa kịp goiSanSang) sẽ không bao giờ tải lại được trên máy đó, cho tới khi APP-KH có commit mới. B5 "quay về gói cũ bằng goi.json trỏ sha cũ" cũng hỏng với máy đó. — K1 + K5
6. TQDGoi.swift:109 — "hạn TỔNG" (trang_thai.md:200) chỉ được kiểm khi `du.count % 65536 == 0`. Máy phục vụ nhỏ giọt (mỗi byte cách < 60 giây) có thể giữ lượt tải gần như vô hạn trước lần kiểm đầu, nên câu "hạn tổng 15 s / 60 s" là không đúng. Gọn hơn: kiểm `Date() > han` ở mọi vòng. — K1 + K4
7. Nghiệm thu E3 thiếu: sau vòng sửa 2 (Swift đổi ở 4d601b4…1196b27) không có cổng `tinh` / `chay` và không có "HEAD ĐÃ KIỂM" mới. Dòng cuối cùng là c381ec7 (trang_thai.md:170), trước vòng sửa 2. Báo cáo 7 mục vẫn là "TẠM" (trang_thai.md:261, mục 5 vẫn ghi "1196b27 chưa có lượt Mac về"). bang_chung_do.txt:3, :20, :25, :29 vẫn ghi lượt 3 / 00166a1, chưa cập nhật sau vòng sửa 2. — K1, quy trình

NGHI NGỜ:
- TQDKhung.swift:134-135: trạng thái `.inactive` (kéo Trung tâm điều khiển, cuộc gọi đến, hộp hệ thống) được tính là "ở trước mặt". Gói chậm goiSanSang trong lúc đó sẽ bị kết tội.
- Sau `daONen`, thời gian chờ thực tế là 10–20 giây chứ không phải "đủ 10 giây". Chưa có ca nào ra quyết định.
- TQDRouter chặn router, nhưng CapacitorBridge.swift:181 vẫn đổi `config.appLocation` theo đường dẫn JS gửi. Sau một lần bị chặn, `getServerBasePath()` / `localURL(res:)` (CapacitorBridge.swift:749) trả thư mục sai. Không đổi nội dung đang phục vụ, nhưng trạng thái lệch.
- Chỗ Swift khác Node: byte UTF-8 hỏng trong trường thừa thì Node vẫn parse được (ky_goi.js:25 toString), Swift ra DINH_DANG; tương tự với BOM. Không có véc-tơ cho hai trường hợp này. Không ảnh hưởng an toàn (chữ ký vẫn phủ mọi trường dùng tới).
- Ca D8 lấy trang https://example.com từ Internet trên máy Mac (mac_dung.sh:211). Không phải POS, nhưng là một lệnh mạng ra ngoài.
- Chưa có số phiên bản đã ký, nên "gốc mới thắng" chỉ đúng ở lần mở đầu (Câu hỏi 1 còn mở, không chặn).

NGHIỆM THU: 17/21 mục có bằng chứng · mục thiếu hoặc chỉ có một phần:
- B3: phần kiểm băm từng tệp không có ca hành vi (lỗi 3).
- E1: bang_chung_do.txt cũ, trước vòng sửa 2.
- E3: không có cổng tĩnh/chạy, không HEAD ĐÃ KIỂM sau vòng sửa 2, báo cáo 7 mục còn TẠM.
- B7: chỉ có đọc code (TQDGoi.swift:104-105, 115) cùng may_goi.txt của lượt 3; lượt 6 không có may_goi.txt trong kho.
(Các mục còn lại có bằng chứng: A1 thu_IOS2.js:22-31 · A2 :35-36 · A3 npm test K-IPHONE/K-ICON/K-GOI/K-TRANG-THU · B0 :45 + K-GOI · B1 51 véc-tơ Node, Mac 64/0 ·
B2 :71-83 · B4 Mac D2a–2e, D5a–5c · B5 Mac D4a–b, D6b · B6 Mac D1c · C1 :92-93 · C2 ket_qua_cau_noi.json · D1, D2 luot6/tom_tat.md · D3 6/6 lượt · E2 31/0 ·
E4 các mục Giai đoạn A–E (giờ sai thứ tự) · E5 không thấy việc IOS-3.) Đường tiền: không đụng. P1: gói dựng khớp, hằng MAC = 1196b27.

ĐƠN GIẢN: TQDKhung.swift:119-121, 132-135 — thay cờ `daONen` + bộ nghe + hẹn lại mỗi 10 s bằng đếm 10 s từ lần `didBecomeActive` gần nhất (bỏ chỗ đua lúc vào nền) ·
TQDGoi.swift:63 `!t.hong.contains(s)` trùng kiểm ở tai() :124 (giữ được nếu ghi rõ là lớp phòng thủ thứ hai) · ke_hoach.md:14-17 vẫn tả cách "plugin rỗng đè WebView" đã bỏ.

CHƯA SOÁT ĐƯỢC: Không Swift / Mac ở đây (không chạy lại D8) · chưa chạy `--day-du` và `tu_chay/cong.js` · không xem GitHub Actions / không đối chiếu tom_tat lượt 6
với bản gốc trên ket-qua-mac · iPhone thật / TestFlight.

BÀI HỌC: KHOÁ — cổng "bản Mac ĐẠT": sha phải có trong kho + `git show` khớp, áp một hàm cho mọi thu_* có hằng MAC · KHOÁ — mỗi ca "sai X" trên Mac chỉ đổi đúng X;
mỗi đột biến Swift ghi tên ca Mac bắt nó hoặc CHƯA KIỂM · NGUYÊN TẮC — ca có yếu tố thời gian chỉ là bằng chứng khi nhật ký ghi đủ mốc chuyển cảnh và cách xa ngưỡng ·
NGUYÊN TẮC — khoá "danh sách hỏng" theo sha nguồn thì sha phải đổi được khi phát lại, không thì cần cách gỡ bằng dữ liệu đã ký · NGUYÊN TẮC — sau mỗi vòng sửa chạy lại
cổng, ghi HEAD ĐÃ KIỂM, làm lại bằng chứng đỏ trước khi /ra-soat.

## Vòng sửa 3/3 (vòng cuối được phép) — 02.12 ~01:10 UTC
| Lỗi vòng 3 | Việc | Bằng chứng |
|---|---|---|
| 1 cổng Mac thu_IOS2 lọt sha giả | SỬA (9c264d5): kho thật (.git) → sha PHẢI có trong kho + băm `git show` = MAC.bam | bang_chung_do.txt: bản ad82cd4 LỌT ca `deadbee` (27/0), bản 9c264d5 ĐỎ |
| 2 cổng Mac thu_IOS1 chỉ so băm | SỬA (9c264d5): cùng luật — tom_tat ĐẠT của sha + sha có trong kho + `git show` khớp (viết thẳng trong bài, lý do ở ke_hoach) | ca `deadbee` ĐỎ; gốc ba98ec6 vẫn 23/1 |
| 3 D3 BAM đổi cả cỡ → VS-bo-kiem-bam chỉ băm bắt | **CHƯA SỬA — cần lượt `[mac]`** (sửa `ci/mac_dung.sh:160` đổi 1 byte giữ nguyên cỡ) | CHƯA KIỂM: "kiểm băm từng tệp" của B3 chưa có ca chạy thật |
| 4 đọc sai nhật ký D8 | SỬA chữ (mục dưới) | — |
| 5 gói tốt vào `hong` oan là vĩnh viễn | **Câu hỏi 3** (nghiệp vụ + đổi định dạng + Swift) | ke_hoach.md mục "Cập nhật sau soát vòng 3" |
| 6 hạn tổng chỉ kiểm mỗi 64 KB | **CHƯA SỬA — cần lượt `[mac]`** (1 dòng Swift) | — |
| 7 E3 thiếu cổng / HEAD ĐÃ KIỂM / bang_chung_do cũ | SỬA: bang_chung_do.txt chạy lại trên gốc (02.12) + ca giả mạo; cổng chạy + HEAD ĐÃ KIỂM ở cuối tệp | dưới |
| L5 tiêu đề Giai đoạn giờ sai thứ tự | Giữ tiêu đề (lịch sử); mốc ĐÚNG là bảng "Vòng sửa 2/3" dòng L5 — tin bảng đó | — |
| Đơn giản: ke_hoach:14-17 cách cũ | SỬA: ke_hoach mục "Cập nhật sau soát vòng 3" đánh dấu cách cũ đã bỏ | — |
Không đổi tệp nào máy Mac đã chạy (băm gộp vẫn = 1196b27): sửa Swift / mac_dung.sh mà không có lượt Mac thì cổng "bản Mac ĐẠT" ĐỎ đúng thiết kế.

**Đính chính "Câu hỏi 2 — ĐÃ GỠ" (lỗi 4):** `luot6/log_tu_cap_nhat.txt:21` là dòng của bộ nghe VÀO NỀN (TQDKhung.swift:120), không phải hẹn giờ chạy lúc ở nền.
App vào nền lúc 00:33:59.97 = 10,5 s sau khi mở gói thử (dòng 20, 00:33:49.42), không phải ~3 s như kịch bản định → App vào nền SÁT ngưỡng 10 s; nhật ký không có dòng
"quay lại"; kết tội lúc 00:35:27.6 (~88 s sau). D8b xanh nhưng **chưa chứng minh chắc** ca "vào nền giữa lúc thử" — ghi CHƯA KIỂM chắc chắn; cần ca D8 có mốc cách xa ngưỡng
+ nhật ký "quay lại" (lượt `[mac]`).

## Câu hỏi (CHẶN VIỆC) — 02.12 ~01:15 UTC
3. **Đã hết 6/6 lượt máy Mac và hết 3/3 vòng sửa; còn 3 lỗi chỉ sửa được bằng đổi Swift / kịch bản Mac.** Không có lượt Mac thì không được đổi (cổng "bản Mac ĐẠT" sẽ đỏ).
   - (i) Hạn tải tổng chỉ kiểm mỗi 64 KB — máy phục vụ chậm cố ý giữ App tải lâu hơn hạn (lỗi 6, 1 dòng Swift).
   - (ii) Ca thử "sai băm" đổi luôn cỡ tệp → phần "kiểm băm từng tệp" chưa có ca chạy thật (lỗi 3, 1 dòng kịch bản).
   - (iii) Ca "App vào nền giữa lúc thử" chạy sát ngưỡng 10 giây → chưa chứng minh chắc (lỗi 4, kịch bản + 1 dòng nhật ký Swift "quay lại").
   - (iv) **Nghiệp vụ — lỗi 5:** khách tắt App (hoặc mất mạng) trong 10 giây đầu thử gói mới → gói đó bị coi là HỎNG VĨNH VIỄN trên máy khách, kể cả khi gói tốt; chủ quán ký
     lại cũng không gỡ được (sha là commit App web, ký lại không đổi). Máy đó kẹt ở gói cũ tới khi App web có bản mới; lệnh "quay về gói cũ" cũng không tới máy đó.
     Phương án: **(a — đề xuất)** thêm vào `goi.json` một SỐ ĐÃ KÝ tăng dần mỗi lần ký (định dạng 1 → 2): danh sách hỏng ghi theo (sha, số) → ký lại (số mới) thì máy được
     thử lại; khung chỉ nhận số lớn hơn số của gói gốc → giải luôn Câu hỏi 1 ("gốc mới thắng"). ~20 dòng Swift + Node + véc-tơ. (b) đếm số lần thử: chỉ coi hỏng khi tắt
     giữa chừng 2 lần liền (gói làm sập App sẽ làm khách sập 2 lần). (c) giữ nguyên, ghi rủi ro cho IOS-3.
   Xin chủ quán / chat: **cho thêm 1 lượt `[mac]` (lượt 7) + 1 vòng sửa** để làm (i)–(iii) và phương án đã chọn cho (iv) trong IOS-2 — hoặc chuyển cả bốn sang phiếu sau
   (IOS-2 dừng ở đây với các mục trên ghi CHƯA KIỂM). Máy đề xuất: (i)–(iii) làm trong IOS-2 (nhỏ, cùng một lượt Mac); (iv) theo phương án (a), làm cùng IOS-2 nếu chủ quán
   chọn (a), vì nó đổi định dạng gói đã ký trước khi App lên Store.

## Cổng — sau vòng sửa 3 — 02.12 ~01:20 UTC
HEAD 043be84, cây sạch: `npm test` 22/0 · `npm test -- --day-du` 22/0 · đột biến tay 31 bị bắt · 0 lọt · `node tu_chay/cong.js chay . ba98ec6^ HEAD viec/IOS-2`: ✓ CỔNG CHẠY ĐẠT
Việc DỪNG ở Câu hỏi 3 (chưa xong: lỗi vòng 3 số 3, 5, 6 và chứng minh D8 chờ quyết định). Báo cáo 7 mục ở trên vẫn là bản TẠM; sửa mục 5 CHƯA KIỂM: bản Swift 1196b27
ĐÃ có lượt Mac ĐẠT (lượt 6), nhưng thêm: kiểm băm từng tệp (B3) chưa có ca chạy thật · D8 chưa chứng minh chắc · hạn tải tổng chỉ kiểm mỗi 64 KB · gói tốt vào hong oan.

HEAD ĐÃ KIỂM: 043be84

## Phiên tiếp 02.12 (2) — đối chiếu bản chụp
`git rev-parse --short HEAD FETCH_HEAD`: 0aa3564 0aa3564 (bằng nhau). `git log --oneline -3`:
0aa3564 IOS-2: cong chay DAT sau vong sua 3, HEAD DA KIEM 043be84 — DUNG o Cau hoi 3
043be84 IOS-2: soat vong 3 KHONG DAT — chep bao cao, vong sua 3, bang chung do moi, Cau hoi 3 (chan: het luot Mac + vong sua)
9c264d5 IOS-2: cong ban Mac DAT — kho that bat buoc sha co trong kho + git show khop; thu_IOS1 cung luat (soat vong 3 loi 1, 2)

## Câu hỏi 3 — chủ quán trả lời 02.12
Thêm tối đa 2 lượt `[mac]` (7, 8 — lượt bị GitHub huỷ vì hết máy, không bước nào chạy, không tính) + 1 vòng sửa (vòng 4). Làm (i) hạn tải tổng mọi vòng đọc,
(ii) D3 BAM giữ cỡ, (iii) D8 vào nền xa ngưỡng + nhật ký "quay lại", (iv) phương án (a) số đã ký (dinh_dang 2, hỏng theo (sha, số), chỉ nhận số > gói đang chạy và gói gốc).
Gom vào MỘT lượt 7; lượt 8 chỉ khi 7 hỏng; 8 vẫn hỏng → dừng, Câu hỏi. Không làm IOS-3.

## Vòng sửa 4/4 — giai đoạn sửa (trước lượt Mac 7)
Kế hoạch: ke_hoach.md mục "Vòng sửa 4" (agent soát kế hoạch: nhận thêm D8 ≤ 5 s, D5 gốc số mới, `task.cancel()`, D3 chấm lý do loại, `goi_so.txt` phải là số ở bước cấu hình).
| Chỗ vá | Tệp | Ca bắt (Linux / Mac lượt 7) | Đột biến |
|---|---|---|---|
| (iv) `so` trong goi.json + chuỗi ký, dinh_dang 2 | ci/ky_goi.js, TQDGoi.swift `kiem`/`chuoiKy`, dinh_dang_goi.md | véc-tơ chung 60 ca (Node npm test; Swift Mac) | VS-node-so-khong-ky, VS-node-nhan-dinh-dang-1, VS-node-bo-kiem-so, VS-so-khong-ky-swift |
| (iv) `--so` bắt buộc | ci/ky_goi.js | thu_IOS2 B2 (thiếu / 0 / 1.5 → thoát ≠ 0; --so 42 → so 42) | VS-ky-goi-doan-so |
| (iv) mã gói (sha, số), `xet` CU/BO_QUA/MOI | TQDGoi.swift, TQDKhung.swift | ca Swift xet ×11 (Mac) · D3 CU · D10 (sha từng hỏng ký lại → chạy) · D5c (ký trước gốc mới → không nhận) · D1c ma_goi_web = sha | VS-nhan-so-bang, VS-bo-so-goc, VS-dung-khong-xet-so, VS-hong-theo-sha, VS-ma-goi-web-kem-so |
| (iv) số gói gốc | ci/lay_goi_web.sh `goi_so.txt`, TQDKhung `soGoc` | mac_dung bước "cau hinh sau cap sync" (goi_so.txt là số) · D5c | (băm) |
| (i) hạn tổng mọi byte + huỷ tải | TQDGoi.swift `layCoChan` | D11 (nơi đặt gói nhả 1 byte/s → NGAT /goi.json trong 25 s) · D9 | VS-han-tong-64KB, VS-tai-khong-chan-co |
| (ii) D3 BAM giữ cỡ | ci/mac_dung.sh | D3 BAM + "khung CÓ tải index.html" | VS-bo-kiem-bam (giờ có ca hành vi) |
| (iii) đếm 10 s liên tục (`lanHen`), nhật ký vào nền / quay lại | TQDKhung.swift | D8a vào nền ≤ 5 s · D8b ở nền ≥ 10 s + có "quay lại" · D8c kết tội ≥ 9,5 s sau quay lại (chấm từ nhật ký) | VS-het-gio-khi-o-nen, VS-bo-hen-10-giay |
Kiểm trên Linux: `npm test` 20/2 — chỉ 2 cổng "bản Mac ĐẠT" đỏ (đúng thiết kế, chờ lượt 7). Nơi đặt gói nhả chậm thử bằng bài nháp (đầu trả lời 26 ms, 3 byte / 4 s, NGAT khi
khách bỏ) · bộ chấm nhật ký D8 thử trên nhật ký mẫu (ra 2.5 · 17.7 · 27.8, lấy đúng dòng "quay lại" SAU "vào nền"). Đột biến tay chạy sau lượt 7 (đối chứng cần cổng Mac xanh).
Cổng tĩnh: chỉ `✗ [A19]` (HEAD ĐÃ KIỂM cũ — ghi sau lượt 7).

## Máy Mac — lượt 7/8
Lý do: vòng sửa 4 đổi Swift (số đã ký, mã gói, hạn tổng, đếm 10 giây) + kịch bản D (D3 BAM / CU, D5 gốc mới, D8 theo nhật ký, D10, D11) — gom (i)–(iv) một lượt.

## Phiên tiếp 02.12 (3) — đối chiếu bản chụp
`git rev-parse --short HEAD FETCH_HEAD`: de50d56 de50d56 (bằng nhau). `git log --oneline -3`:
de50d56 IOS-2 [mac] luot 7/8: vong sua 4 — so da ky (dinh_dang 2), han tong moi byte, D3 BAM giu co, D8 theo nhat ky, D10, D11
0b41bf0 IOS-2: dot bien tay vong sua 4
bdcffa6 IOS-2: mac_dung — so ky theo thu tu dung, D3 BAM giu co + CU, D8 cham theo nhat ky, D10, D11, D5 goc moi

## Máy Mac lượt 7/8 — HỎNG (de50d56, 02.12 04:50 UTC, 1792 s, mã thoát 1) — lưu `so_anh/luot7/`
ĐẠT: IOS-1 · véc-tơ Swift 86/0 (số đã ký, dinh_dang 2) · D1d, 2a–2e, 8d, 9a–9b, 3 KY/THIEU/BAM/CAUNOI/CU, 3 CU không tải, 5a–5c (gốc mới thắng), 7 · C2 16 lời gọi.
HỎNG và nguyên nhân (đọc nhật ký, không đoán):
| Ca | Nguyên nhân | Bằng chứng | Loại |
|---|---|---|---|
| 1a, 1b, 1c | `simctl launch` ngay sau `simctl install` → "Application is unknown to FrontBoard" → lần mở 1a không xảy ra, ca 1 lệch một bước | luot7 log.txt:22-27 (bản Mac); log_tu_cap_nhat.txt:3-5 (lần mở đầu thật 05:03:36 = lần mở của 1c) | kịch bản |
| 11, 3 BAM "có tải", 4a, 4b, 6a, 6b, 10 | nơi đặt gói thử `may_goi_thu.js` SẬP: kịch bản đổi thư mục phục vụ (`phuc CHAM`) khi App còn đang tải gói LON lần 2 → `createReadStream` ENOENT không bắt → mọi lần sau "không tải được goi.json" | may_goi.log cuối trên nhánh ket-qua-mac `ket_qua/viec/IOS-2/de50d56…/` (*.log không vào kho) (ENOENT …/assets/index-CuUyvu9w.css); log_tu_cap_nhat.txt:31-70 | kịch bản + công cụ thử |
| 8a, 8b, 8c | **lỗi Swift thật**: App kiểu cảnh (UIScene — Info.plist:40) không nhận `UIApplication.didEnterBackgroundNotification` kịp: ảnh d8_o_nen.png (~5 s sau mở) Safari đã ở trước, nhưng nhật ký không có "vào nền" và khung KẾT TỘI gói NEN ở 10,7 s khi App còn ở nền | luot7/d8_o_nen.png; log_tu_cap_nhat.txt:19-22 | Swift |
(Ca 3 KY/THIEU/CAUNOI/CU "không nhận" xanh nhưng sau lúc nơi đặt gói đã sập → chưa là bằng chứng; chạy lại ở lượt 8.)

## Vòng sửa 4 (tiếp) — sửa sau lượt 7, trước lượt 8/8
| Chỗ vá | Tệp | Ca bắt | Đột biến |
|---|---|---|---|
| Nghe thông báo của CẢNH (`UIScene.willDeactivateNotification` / `didActivateNotification`) thay thông báo App | ios/App/App/TQDKhung.swift | Mac D8a–8c (lượt 8) | VS-nghe-thong-bao-app-cu |
| `hetGio`: App không `.active` → không kết tội, chờ didActivate đếm lại (lớp thứ hai) | ios/App/App/TQDKhung.swift | Mac D8b–8c (lượt 8) | VS-het-gio-bo-kiem-truoc-mat |
| Nơi đặt gói thử không sập khi tệp bị thay giữa chừng | cong_cu/may_goi_thu.js | bài nháp thu_may.js (ép mở tệp không có): bản de50d56 ĐỎ "máy còn sống: false" · bản mới XANH | (công cụ thử) |
| `mo` thử lại `simctl launch` ≤ 10 lần · chờ 12 s sau D9b | ci/mac_dung.sh | Mac D1a–1c, D11, D3, D4, D6, D10 (lượt 8) | (băm) |
Linux: `npm test` 20/2 — chỉ 2 cổng "bản Mac ĐẠT" đỏ (đúng thiết kế, chờ lượt 8). Đột biến tay chạy sau lượt 8.
Chưa chạy được `bash -n ci/mac_dung.sh` (người gác chặn `bash` ngoài `bash <tệp>`) — đã đọc lại hai chỗ sửa.

## Máy Mac — lượt 8/8 (lượt CUỐI chủ quán cho)
Lý do: lượt 7 hỏng vì 2 lỗi kịch bản (mở App ngay sau cài; nơi đặt gói thử sập) + 1 lỗi Swift (D8 không nhận thông báo vào nền của App kiểu cảnh). Đã sửa cả ba.
Lượt 8 vẫn hỏng → DỪNG, Câu hỏi (theo trả lời Câu hỏi 3).

## Máy Mac lượt 8/8 — HỎNG 2 ca (1b3310f, 02.12 05:41 UTC, mã thoát 1) — lưu `so_anh/luot8/`
ĐẠT mọi ca còn lại: IOS-1 · véc-tơ Swift 86/0 · D1a, 1d, 2a–2e · **D8a–8d** (nhật ký: vào nền 3,9 s · quay lại 21,3 s · kết tội 31,8 s = 10,5 s sau quay lại — lỗi Swift lượt 7 đã sửa
có bằng chứng chạy thật) · D9a–9b · **D11** (hạn tổng) · D3 KY/THIEU/**BAM có tải index.html rồi bị loại ở băm**/CAUNOI/CU · D4a–4b · D6a–6b · **D10** (sha từng hỏng ký lại số mới → chạy) ·
D5a–5c (gốc mới thắng) · D7 · C2 16 lời gọi.
HỎNG: D1b "tải gói THỬ 1 nền", D1c "mở lại → THỬ 1" (kéo theo từ 1b).
Nguyên nhân (đọc nhật ký): lần mở 1a lúc 05:56:33 (luot8/log_tu_cap_nhat.txt:3) → khung gọi goi.json → 05:56:55 "không tải được goi.json" (:4); nơi đặt gói
KHÔNG ghi lời gọi nào lúc đó (may_goi.log dòng 2 là lời gọi 05:59:04 — bản Mac trên nhánh ket-qua-mac) → yêu cầu không tới được tầng HTTP (nhiều khả năng bắt tay https lần
đầu với chứng chỉ THỬ vừa `add-root-cert`, iPhone ảo chưa tin kịp — chưa chứng minh). Khung làm ĐÚNG B3: hỏng → giữ gói đang chạy, không thử lại ngay; lần mở sau (05:59:02, :5-7)
tải + kiểm + nhận THỬ 1, các ca sau chạy trên đó. Lượt 6 ca này ĐẠT với cùng bước chuẩn bị → đây là chập chờn của môi trường thử ở lần mở đầu, không phải khung.

## Câu hỏi 4 (CHẶN VIỆC) — 02.12 06:17 UTC
Đã dùng hết 8/8 lượt máy Mac và vòng sửa 4. Lượt 8 chỉ hỏng D1b/D1c (lần mở ĐẦU sau khi cài, lời gọi https không tới nơi đặt gói; khung xử lý đúng).
Mọi ca khác ĐẠT, gồm cả 4 việc chủ quán giao ở Câu hỏi 3 (hạn tổng D11, sai băm giữ cỡ D3 BAM, vào nền xa ngưỡng D8, số đã ký D10/D5c).
Hệ quả: cổng "bản Mac ĐẠT" của thu_IOS1/thu_IOS2 vẫn ĐỎ (luật: chỉ chốt hằng MAC theo lượt có tom_tat "· ĐẠT") → `npm test` 20/2, chưa thể /ra-soat, chưa ghi HEAD ĐÃ KIỂM.
Xin chọn:
- **(a — đề xuất)** cho thêm 1 lượt `[mac]` (9): sửa kịch bản `ci/mac_dung.sh` — làm nóng https trước ca 1 (mở `https://localhost:8791/` bằng Safari như D8 rồi mới mở App),
  và nếu 1a không thấy lời gọi goi.json ở nơi đặt gói thì mở App lại một lần (ghi rõ trong tom_tat). Không đổi Swift. ĐẠT → chốt hằng MAC 1b3310f→ lượt 9, cổng, /ra-soat, báo cáo.
- (b) chấp nhận lượt 8 làm bản Mac của IOS-2 với 2 ca D1b/1c ghi "chập chờn môi trường lần mở đầu" → cần chủ quán/chat cho phép đổi luật cổng (thu_IOS1/thu_IOS2 chỉ nhận tom_tat
  "· ĐẠT") — máy KHÔNG tự nới (K8).
- (c) dừng IOS-2 tại đây, chuyển phần còn lại sang phiếu sau.
Máy DỪNG, không đẩy `[mac]`, không sửa thêm.

## Câu hỏi 4 — chủ quán trả lời 02.12: chọn (a)
Thêm đúng 1 lượt `[mac]` (lượt 9, cuối). Chỉ sửa `ci/mac_dung.sh`: làm nóng https trước D1; 1a không thấy lời gọi goi.json ở nơi đặt gói → mở lại App đúng 1 lần, ghi trong
tom_tat. Không đổi Swift, không đổi ca khác. Lượt 9 ĐẠT → chốt hằng MAC, npm test, cổng, /ra-soat, báo cáo 7 mục, DỪNG. Hỏng → Câu hỏi 5, DỪNG.

## Máy Mac — lượt 9 (cuối)
Đã sửa: `ci/mac_dung.sh` đầu ca D1 (+7 dòng): Safari mở `https://localhost:8791/` + chờ 8 s; sau 1a chờ ≤ 25 s lời gọi goi.json; không có → ghi "MỞ LẠI App 1 lần" + mở lại một lần;
có → ghi "không mở lại". Linux: `npm test` 20/2 (chỉ 2 cổng "bản Mac ĐẠT", chờ lượt 9).

## Máy Mac lượt 9 (cuối) — HỎNG 1 bước IOS-1 (0c57683, 02.12 07:34 UTC, 1475 s, mã thoát 1) — lưu `so_anh/luot9/`
- ĐẠT: véc-tơ Swift 86/0 · MỌI ca D (34 dòng ✓ D/C2, gồm 1a "nơi đặt gói đã nhận lời gọi goi.json — không mở lại", 1b, 1c, D8 vào nền 3,1 · quay lại 26,0 · kết tội 36,6,
  D11, D3 BAM, D10, D5c) · C2 16 lời gọi · IOS-1: dựng, cài, mở App, mất POS, `chup mat_mang` (2,27 MB, có nội dung).
- HỎNG: **IOS-1 `chup trang_chu_390`** — 4 lần chụp / 40 s đều màn TRẮNG 65 KB (luot9/trang_chu_390.png; ngưỡng 1 MB). Bước này không đổi từ lượt 8 (lượt 8 ĐẠT bước này
  với cùng Swift 0f55568; lượt 9 chỉ đổi `ci/mac_dung.sh` ở ca D1, chạy SAU bước này). Cùng App, cùng lượt, `mat_mang.png` sau đó có nội dung → nghi chập chờn lần mở đầu của
  iPhone ảo (đã gặp ở IOS-1 lượt 2: màn trắng 52 KB) — chưa chứng minh.

## Câu hỏi 5 (CHẶN VIỆC) — 02.12 08:12 UTC
Hết lượt `[mac]` (9/9). Lượt 9: mọi ca IOS-2 (D, C2, véc-tơ Swift) ĐẠT; chỉ hỏng bước chụp Trang chủ của IOS-1 (màn trắng lần mở đầu, bước không đổi, lượt 8 đạt).
Cổng "bản Mac ĐẠT" (thu_IOS1/thu_IOS2) chỉ nhận tom_tat "· ĐẠT" → `npm test` vẫn 20/2; máy không chốt hằng MAC, không /ra-soat, không báo cáo 7 mục bản cuối. Máy không sửa thêm.
Phương án (chủ quán / chat chọn):
- (a) thêm 1 lượt `[mac]` không đổi gì code (hoặc kèm: bước "mo App" chờ thêm tới khi Trang chủ vẽ xong trước khi chụp — đổi phần IOS-1 nên cần chủ quán cho phép).
- (b) chấp nhận lượt 9 làm bản Mac của IOS-2 (mọi ca IOS-2 ĐẠT; bước IOS-1 hỏng là chập chờn) → cần chat sửa luật cổng / cho phép chốt hằng theo lượt 9 — máy không tự nới (K8).
- (c) dừng IOS-2, chuyển phần còn lại sang phiếu sau.

## Câu hỏi 5 — chủ quán trả lời 02.12
Lượt 9 chỉ hỏng `chup trang_chu_390` ở lần mở đầu (WebContent không khởi động ~2 phút, iPhone ảo ì; Swift giống hệt lượt 8 đã đạt ca này). Không sửa gì.
Chat chạy lại lượt 9 trên GitHub đúng commit 0c57683 (không tính thêm lượt). Máy commit nhưng CHƯA push (push huỷ lượt chạy lại); chờ chủ quán báo xong rồi push + đọc lại
tom_tat của 0c57683: ĐẠT → chốt hằng MAC theo 0c57683, npm test, cổng, /ra-soat, báo cáo 7 mục, DỪNG. HỎNG → Câu hỏi 6, DỪNG.
Ghi chú: kết quả lượt 9 lần 1 đã ghi ở mục "Máy Mac lượt 9 (cuối)" + `so_anh/luot9/` (đã push baede9e và commit ảnh mat_mang TRƯỚC khi nhận trả lời này).

## Câu hỏi 6 — chủ quán trả lời 02.12: nhận 0c57683 bằng GỘP 2 lần chạy
Lần chạy lại (lần 2, 08:19 UTC) chỉ hỏng D8a (vào nền 5,6 s > ngưỡng dàn cảnh 5 s); lần 1 chỉ hỏng `chup trang_chu_390`. Đã làm:
(1) push b8989fd · (2) `so_anh/luot9b/tom_tat.md` = nguyên tom_tat lần 2 (bản Mac `ci/doc_ket_qua_mac.sh`, không sửa) · (3) `so_anh/luot9/tom_tat_gop.md` — gộp đọc từng dòng ✓/✗
của 2 tệp: 46 ca, 0 ca chưa lần nào đạt → dòng cuối "· ĐẠT" · (4) không sửa bộ kiểm / Swift / ci/ (`git diff --stat 0c57683 HEAD` = tệp dưới viec/IOS-2/ + 2 dòng hằng MAC của ý (5): cong_cu/thu_IOS1.js:66, cong_cu/thu_IOS2.js:102 — đính chính soát vòng 4 lỗi 6) ·
(5) chốt hằng MAC thu_IOS1/thu_IOS2 theo 0c57683 (băm = "băm hiện tại" cổng in, khớp vì code không đổi từ 0c57683).

## Câu hỏi 7 (CHẶN VIỆC) — 02.12
`npm test` 20/2: hai cổng báo "không có tom_tat.md ĐẠT của sha này" — cổng chỉ đọc tệp tên ĐÚNG `tom_tat.md` (thu_IOS2.js:116 `/tom_tat\.md$/`, thu_IOS1.js:80
`/so_anh\/.*tom_tat\.md$/`); tệp chủ quán chỉ định `tom_tat_gop.md` không khớp. Băm đã khớp (cổng không còn in "băm hiện tại").
Máy không sửa bộ kiểm (lệnh (4) + K8) và không tự đổi tên tệp khác lệnh. Phương án:
- **(a — đề xuất)** chép NGUYÊN nội dung tom_tat_gop.md sang `viec/IOS-2/so_anh/luot9_gop/tom_tat.md` (giữ cả tệp gộp) — không sửa bộ kiểm; cổng nhận vì dòng đầu có "(0c57683," và dòng cuối "· ĐẠT".
- (b) chat sửa mẫu tên trong cổng cho nhận cả `tom_tat_gop.md`.
Chọn xong → npm test, cổng, /ra-soat, báo cáo 7 mục, DỪNG.

## Phát hiện (chủ quán dặn — để IOS-3, KHÔNG làm trong IOS-2)
Kịch bản Mac nên bền hơn ở bước mở đầu: chờ màn vẽ xong trước khi chụp `trang_chu_390` (lượt 9 lần 1: WebContent lần mở đầu chậm ~2 phút) và nới dàn cảnh D8a
(lượt 9 lần 2: Safari đưa App xuống nền ở 5,6 s, ngưỡng 5 s).

## Câu hỏi 7 — chủ quán trả lời 02.12: chọn (a)
Chép NGUYÊN `so_anh/luot9/tom_tat_gop.md` → `so_anh/luot9_gop/tom_tat.md` (`cmp` giống hệt; giữ tệp gộp cũ), d3dbc2f. Không sửa bộ kiểm.

## Kiểm sau lượt 9 gộp — HEAD 84cf5c7, cây sạch
`npm test` 22 đạt · 0 hỏng (thu_IOS1 24/0, thu_IOS2 31/0) · `npm test -- --day-du` 22/0 · đột biến tay 44 bị bắt · 0 lọt (đối chứng xanh 31/0) ·
bang_chung_do.txt chạy lại trên gốc ba98ec6 (thu_IOS2 6/25, thu_IOS1 23/1) + SỐ CA 31 / 24 ·
`node tu_chay/cong.js chay . ba98ec6^ HEAD viec/IOS-2`: ✓ CỔNG CHẠY ĐẠT
HEAD ĐÃ KIỂM: 84cf5c7

## /ra-soat vòng 4 — HEAD 696c5e2 — KHÔNG ĐẠT (agent soát độc lập mới; chép nguyên)
Đã chạy: npm test 22/0 (thu_IOS1 24, thu_IOS2 31) · `--day-du` 22/0 · đột biến tay đối chứng 31/0, 44 bị bắt · 0 lọt · cổng tinh + chay ĐẠT · cây sạch · không có client/.
Gộp lượt 9 đúng lời duyệt: `git diff --stat 0c57683 HEAD` = viec/IOS-2/ + 2 dòng hằng MAC (thu_IOS1.js:66, thu_IOS2.js:102); luot9 / luot9b tom_tat trùng byte bản gốc
ket-qua-mac (9c961ff, d53e065); 46 ca mỗi bên, chỉ khác chup trang_chu_390 (✗ lần 1) và D 8a (✗ lần 2); luot9_gop/tom_tat.md = tom_tat_gop.md.
Lỗi vòng 3: 1 kín (thu_IOS2.js:119-124) · 2 kín (thu_IOS1.js:80-87) · 3 kín (mac_dung.sh:171, :258) · 4 kín (mac_dung.sh:206-213) · 5 kín (TQDGoi.swift:48-60, D10) ·
6 chỉ kín phần thân (TQDGoi.swift:126 — lỗi 4 dưới) · 7 kín trừ báo cáo 7 mục bản cuối.

LỖI TÌM ĐƯỢC:
1. viec/IOS-2/dinh_dang_goi.md:13 — chỉ đòi "số TĂNG mỗi lần ký (vd giờ Unix)" nhưng code so với số gói gốc = giờ Unix lúc dựng (ci/lay_goi_web.sh:25, TQDGoi.swift:57): IOS-3 ký
   bộ đếm 1, 2, 3… → MỌI gói bị coi "CU", bỏ lặng lẽ. Phải ghi số > giờ Unix lúc dựng mọi bản App đang lưu hành; ci/ky_goi.js:46 cũng chỉ "vd". — K5 + K1
2. viec/IOS-2/dinh_dang_goi.md:55 — ghi thư mục `ionic_built_snapshots/<sha>`; code dùng `<sha>-<so>` (TQDGoi.swift:160; chính tệp dòng 49). — K1
3. viec/IOS-2/ke_hoach.md:104-106 — chữ cũ: :104 "willEnterForeground" (code: UIScene.willDeactivate/didActivate, TQDKhung.swift:124,128); :105 "≤ 7 s" (kịch bản ≤ 5 s,
   mac_dung.sh:211); :106 "NGAT trong 30 s" (chờ 25 s, mac_dung.sh:240). — K1
4. TQDGoi.swift:116-126 — "hạn TỔNG gio giây" chưa đúng hẳn: hạn chỉ kiểm khi có byte (byte cuối sát hạn rồi im → tới ~2×gio); chờ đầu trả lời (`phien.bytes(for:)`, :122) không có
   hạn tổng; D11 chỉ thử nhả chậm thân (may_goi_thu.js:21 flushHeaders). Gọn: `timeoutIntervalForResource`, hoặc tối thiểu sửa chú thích + trang_thai. — K1 + K4
5. cong_cu/thu_IOS2.js:118, thu_IOS1.js:82 — cổng "bản Mac ĐẠT" chỉ đòi tệp `tom_tat.md` có "(<sha>," + "· ĐẠT", không đối chiếu ket-qua-mac → tệp tự viết vẫn qua (luot9_gop
   là trường hợp đó, chủ quán duyệt lần này; lỗ còn cho lần sau); cờ /m làm `$` khớp cuối MỌI dòng, không phải "dòng cuối" như chú thích :114. — K3
6. viec/IOS-2/trang_thai.md:495 (Câu hỏi 6 ý (4)) — "chỉ có tệp dưới viec/IOS-2/" nhưng ý (5) đổi 2 hằng MAC trong cong_cu/. — K1
7. viec/IOS-2/bang_chung_do.txt:43 — "thu_IOS2 thêm ca số đã ký / D10 / D11 → 31 ca": thu_IOS2 không có ca D10/D11 (ca Mac); 4 ca thêm là B2 --so (thu_IOS2.js:72-76). — K1

NGHI NGỜ:
- D2b chỉ kiểm lời báo tên gói (mac_dung.sh:214-217); lần 2 (d53e065) ảnh d2_ve_thu1.png TRẮNG 51 918 byte (lần 1 2,15 MB); nhật ký khung quay về đúng 11,5 s → nhiều khả năng chụp sớm;
  chưa ca nào chứng minh màn thật sự hiện sau khi quay về; tom_tat_gop không nhắc.
- D6b lần 2 dòng "thử đổi gói:" rỗng (luot9b/tom_tat.md:80); ca ✓ nhờ CUA báo lần 2; tom_tat_gop không ghi chú.
- TQDKhung.swift:124-131 thêm bộ nghe mỗi lần màn tạo lại, không gỡ (vô hại nhờ [weak self] + dangThu, nhưng tích dần).
- Số gói gốc = giờ dựng, không gắn nội dung (lay_goi_web.sh:25): App ghim sha cũ hơn gói đã ký trước giờ dựng → gói mới hơn bị bỏ tới khi ký lại.
- Phát lại goi.json cũ sau công tắc dung (dinh_dang_goi.md:61) — đã ghi cho IOS-3.

K4: thông báo cảnh / trạng thái 3 chỗ (TQDKhung.swift:124, :128, :148) đều xử lý, không còn bộ nghe kiểu App cũ · hạn tải 1 hàm layCoChan, 2 chỗ gọi (:133, :153) cùng lỗ đầu
trả lời · số đã ký: chuỗi ký ky_goi.js:16 = TQDGoi.swift:24, kiểm :26 = :32, mọi chỗ dùng mã gói theo `<sha>-<so>` · cổng Mac 2 chỗ cùng lỗ (lỗi 5) · may_goi_thu.js 2 đường đọc
tệp (:20, :26) đều bắt lỗi.
K5: không thấy luồng kẹt "đang thử" (TQDKhung.swift:148, :128; sanSang không kiểm trạng thái; tắt giữa chừng → hỏng, gỡ được bằng ký lại số mới D10 ✓). Không loại oan: ký lại cùng sha
đang chạy → BO_QUA · quay về gói cũ số mới → MOI · dung → gốc · App mới → gốc thắng (D5c ✓). Loại oan: số ký < giờ Unix lúc dựng (lỗi 1).
Đường tiền: không đụng.

NGHIỆM THU: 20/21 mục có bằng chứng · mục thiếu: E3 (báo cáo 7 mục bản cuối — viết sau /ra-soat).
A1 thu_IOS2.js:22-31 + K-IPHONE · A2 :35-36 + K-ICON · A3 npm test K-IPHONE/K-ICON/K-GOI/K-TRANG-THU · B0 :45 + K-GOI · B1 60 véc-tơ Node (:52) + Swift 86/0 hai lần · B2 :71-88 ·
B3 D3 ×5, D7, D9, D11 · B4 D2a–2e, D5a–5c · B5 D4a–4b, D6b · B6 D1c, TQDKhung.swift:29 · B7 chỉ đọc code (TQDGoi.swift:119-120, 132) · C1 :97-98 + K-TRANG-THU · C2 16 lời gọi hai lần ·
D1, D2 luot9 / luot9b + gộp · D3 9 lượt + chạy lại, chủ quán duyệt · E1 bang_chung_do.txt:43-48 · E2 44/0 · E4 các mục Giai đoạn · E5 không thấy việc IOS-3.

ĐƠN GIẢN: TQDGoi.swift:118-126 dùng timeoutIntervalForResource · ke_hoach.md các mục "Cập nhật sau soát vòng 2/3/4" chồng lớp → một bảng "hiện hành" ·
tom_tat_gop.md và luot9_gop/tom_tat.md trùng — giữ một, ghi rõ làm tay.

CHƯA SOÁT ĐƯỢC: Swift / Mac (chỉ nhật ký + ảnh ket-qua-mac) · nhả chậm đầu trả lời · GitHub Actions ("success" dù tom_tat HỎNG) · iPhone thật / TestFlight · màn trắng D2b lần 2.

BÀI HỌC: KHOÁ — cổng "bản Mac ĐẠT" so byte tom_tat.md với `git show origin/ket-qua-mac:ket_qua/<nhánh>/<sha>/tom_tat.md`; gộp nhiều lần chạy thì cổng đọc từng bản gốc, không
nhận tệp viết tay; regex "dòng cuối" không dùng /m · NGUYÊN TẮC — số đã ký so với mốc của bản App thì tài liệu ghi mốc là ràng buộc, không "ví dụ" · NGUYÊN TẮC — "hạn tổng"
phủ cả chờ đầu trả lời; ca nhả chậm có biến thể đầu trả lời · NGUYÊN TẮC — ca Mac "về gói X" kiểm màn có nội dung (cỡ ảnh), không chỉ lời báo JS · NGUYÊN TẮC — mỗi vòng sửa
đổi cơ chế thì sửa luôn dòng kế hoạch / tài liệu tương ứng.
(Agent soát: ảnh hưởng POS / App KH: không; chỉ `npm test -- --day-du` tải APP-KH để đọc.)

## Câu hỏi 8 (CHẶN VIỆC) — 02.12
Soát vòng 4 KHÔNG ĐẠT; đã dùng hết vòng sửa chủ quán cho (vòng 4) — máy KHÔNG sửa thêm. Đề xuất chia:
- (a — đề xuất) cho 1 vòng sửa CHỈ CHỮ, không đổi tệp nào đã chạy trên Mac (băm gộp giữ nguyên, không cần `[mac]`): lỗi 1 (dinh_dang_goi.md: số đã ký PHẢI > giờ Unix lúc dựng
  mọi bản App đang lưu hành — đây là ràng buộc cho IOS-3), lỗi 2, 3, 6, 7 (sửa chữ hồ sơ), lỗi 4 phần chữ (ghi đúng giới hạn hạn tổng trong dinh_dang_goi.md + trang_thai; chú thích
  Swift KHÔNG sửa vì đổi băm), ghi chú D2b / D6b lần 2 vào tom_tat_gop… (chỉ thêm mục "Ghi chú", không đổi kết quả). Rồi /ra-soat vòng 5.
- Chuyển sang IOS-3 / phiếu HOC: lỗi 4 phần Swift (timeoutIntervalForResource + ca nhả chậm đầu trả lời — cần Mac) · lỗi 5 (cổng đối chiếu ket-qua-mac — sửa bộ kiểm) ·
  ca D2b kiểm màn có nội dung · gỡ bộ nghe thông báo.
- (b) nhận IOS-2 như hiện tại, mọi lỗi trên chuyển IOS-3.

## Bài học (bước 11 — bổ sung 02.12, sau soát vòng 4)
- KHOÁ (ngoài Phạm vi chỗ sửa bộ kiểm đã duyệt → đề xuất IOS-3 / HOC): cổng "bản Mac ĐẠT" (cong_cu/thu_IOS1.js:80-87, thu_IOS2.js:116-124) so byte tom_tat.md với
  `git show FETCH_HEAD:ket_qua/<nhánh>/<sha>/tom_tat.md` của nhánh ket-qua-mac; gộp nhiều lần chạy → đọc từng bản gốc; bỏ cờ /m ở mẫu "· ĐẠT". Ca đỏ: tom_tat tự viết (luot9_gop).
- KHOÁ (đề xuất, cần Mac): ca D11b nhả chậm ĐẦU trả lời; ca D2b kiểm cỡ ảnh màn sau khi quay về (như `chup` IOS-1).
- KHOÁ (đề xuất): kịch bản Mac `mo` thử lại launch — ĐÃ LÀM (0f55568, lượt 7 → 8); nơi đặt gói thử không sập khi tệp bị thay — ĐÃ LÀM (bài nháp thu_may.js đỏ/xanh).
- NGUYÊN TẮC (K-mới, đề xuất KHUON_LOI.md — tệp ngoài Phạm vi việc này): App iOS dùng UIScene → nghe thông báo của CẢNH (UIScene.willDeactivate/didActivate), không dựa
  UIApplication.didEnterBackground; hẹn giờ kết tội phải kiểm lại `applicationState` lúc chạy. Đã gây: lượt Mac 7 D8 (kết tội gói khi App đã ở nền 10,7 s).
- NGUYÊN TẮC: lỗi kịch bản thử (mở App ngay sau cài, máy phục vụ sập) che mất ca thật — đọc nhật ký khung trước khi đổ cho khung (lượt 7: 8/10 ca hỏng do kịch bản).
- NGUYÊN TẮC: số đã ký so với mốc của bản App (giờ dựng) → tài liệu định dạng ghi mốc là ràng buộc, không "ví dụ".
- NGUYÊN TẮC: mỗi vòng sửa đổi cơ chế thì sửa luôn dòng kế hoạch / tài liệu tương ứng (soát vòng 4: 5/7 lỗi là chữ cũ còn sót).
- BỎ: launch lần đầu bị "unknown to FrontBoard" — đã khoá bằng thử lại; không lặp ở lượt 8, 9.
Sự cố người gác (phiên này): B-DICHCHU (đích ghi là biến), B-CD-VITRI, GIT-KEO (fetch ket-qua-mac trực tiếp — dùng ci/doc_ket_qua_mac.sh), GIT-TUYCHON (-C), RM-NHAP,
SED-I, B-MANOI (script nháp nhắc *.pem), B-CHUONGTRINH (`bash -n`), GIT-LENH (reset), CC-LA (send_later), B-PHANTICH (nhiều lệnh script trong một dòng). Không lách.

## Báo cáo 7 mục (02.12 — việc CHƯA xong: soát vòng 4 KHÔNG ĐẠT, dừng ở Câu hỏi 8)
1. **VIỆC**: IOS-2 — tự cập nhật gói web an toàn (ký Ed25519, số đã ký, quay về gói trước, công tắc dừng), chỉ iPhone / màn dọc / arm64, biểu tượng 1024, thử hàm cầu nối v1 trên iPhone ảo.
2. **ĐÃ SỬA**: ios/ (Info.plist, pbxproj, AppIcon, TQDGoi.swift, TQDKhung.swift) · ci/ky_goi.js, ci/mac_dung.sh, ci/lay_goi_web.sh (goi_so.txt) · cong_cu/ (thu_IOS2, thu_IOS1 hằng MAC,
   vec_thu_goi.json, tao_vec_goi, tao_goi_thu, may_goi_thu, pos_gia /thu/*, kiem_vec_swift, trang_thu_cau_noi/) · kiem_tra_truoc_khi_giao.js (K-IPHONE, K-ICON, K-GOI, K-TRANG-THU) ·
   viec/IOS-2/. Phiên này: TQDKhung.swift thông báo cảnh + không kết tội khi App không ở trước mặt; may_goi_thu.js không sập; mac_dung.sh mở App thử lại, làm nóng https D1.
3. **BÀI THỬ**: npm test 22/0 (thu_IOS2 31, thu_IOS1 24; gốc ba98ec6: 6/25 và 23/1) · `--day-du` 22/0 · véc-tơ chung Node 60 = Swift 86/0 · đột biến tay 44 bị bắt · 0 lọt ·
   Mac lượt 9 (0c57683) gộp 2 lần chạy — mọi ca IOS-1/IOS-2/C2 đạt ít nhất 1 lần (chủ quán duyệt) · cổng chạy ĐẠT.
4. **ĐÃ RÀ K4**: mọi lối đổi thư mục gói → một điểm Router · bộ nghe trạng thái App 3 chỗ (TQDKhung.swift:124, :128, :148) · hạn tải 1 hàm, 2 chỗ gọi · chuỗi ký Node = Swift (véc-tơ) ·
   cổng Mac 2 bài · may_goi_thu 2 đường đọc tệp.
5. **CHƯA KIỂM**: hạn tải khi máy chủ nhả chậm ĐẦU trả lời (soát vòng 4 lỗi 4) · màn có nội dung sau khi quay về gói (D2b chỉ kiểm lời báo) · cổng Mac chưa đối chiếu ket-qua-mac ·
   iPhone thật / TestFlight: hộp hỏi quyền nhắc việc, schedule khi có quyền, chạm nhắc, lối tắt, Universal Link, tắt Định vị cả máy, mất mạng thật · B7 chỉ đọc code ·
   so ảnh WebKit 375/430 (ngoài IOS-2).
6. **GIT**: nhánh viec/IOS-2; [mac] 9 lượt (6 + 2 thêm Câu hỏi 3 + 1 thêm Câu hỏi 4) + 1 lần chạy lại lượt 9 do chat; không merge, không PR.
7. **BÀI HỌC**: mục "## Bài học" ở trên (tạm + bổ sung 02.12).

## Ảnh hưởng tới POS / App KH: không
Lệnh ra ngoài kho (chỉ ĐỌC): `bash ci/lay_goi_web.sh` qua `npm test -- --day-du` (git fetch --depth 1 APP-KH main ab97385 vào thư mục tạm + npm ci từ registry npm);
`git fetch origin viec/IOS-2` và nhánh ket-qua-mac của KHO NÀY qua `ci/doc_ket_qua_mac.sh`. Không commit / push / PR / issue ở APP-KH hay POS. Không gọi POS thật. Không dùng SĐT / dữ liệu khách.

HEAD ĐÃ KIỂM: 696c5e2

## Câu hỏi 8 — chủ quán trả lời 02.12: chọn (a) — 1 vòng sửa CHỈ CHỮ (vòng 5), chỉ tệp viec/IOS-2/ (dinh_dang_goi.md, ke_hoach.md, trang_thai.md, bang_chung_do.txt)
Không sửa so_anh/**/tom_tat*.md, ios/, ci/, cong_cu/; không `[mac]`. Rồi npm test, cổng, /ra-soat vòng 5: ĐẠT → báo cáo 7 mục bản cuối, push, DỪNG; KHÔNG ĐẠT → Câu hỏi 9, DỪNG.

## Vòng sửa 5 (chỉ chữ) — soát vòng 4
| Lỗi | Sửa | Chỗ |
|---|---|---|
| 1 số đã ký | ghi RÀNG BUỘC: `so` PHẢI > giờ Unix lúc dựng MỌI bản App đang lưu hành, tăng mỗi lần ký; KHÔNG bộ đếm 1, 2, 3 (dẫn ci/lay_goi_web.sh:25, TQDGoi.swift:57) | dinh_dang_goi.md mục "Tệp" |
| 2 thư mục gói | `ionic_built_snapshots/<sha>-<so>` (= mã gói) | dinh_dang_goi.md mục "Khung làm gì" |
| 3 kế hoạch cũ | :104 thông báo CẢNH (TQDKhung.swift:124, :128) + kiểm `applicationState` (:148) · :105 "≤ 5 s" (mac_dung.sh:244) · :106 "trong 25 s" (mac_dung.sh:256-257) — số dòng mac_dung người soát dẫn (:211, :240) lệch, đã đọc lại | ke_hoach.md |
| 4 (phần chữ) | ghi đúng GIỚI HẠN hạn tải: hạn chỉ kiểm khi có byte thân; chờ đầu trả lời không có hạn tổng; ~2×gio; D11 chỉ nhả chậm thân. Chú thích Swift TQDGoi.swift:116 KHÔNG sửa (đổi băm) | dinh_dang_goi.md mục "Khung làm gì" |
| 6 | đính chính Câu hỏi 6 ý (4): + 2 dòng hằng MAC | trang_thai.md mục Câu hỏi 6 |
| 7 | 31 ca = thêm 4 ca B2 `--so` (thu_IOS2.js:72-76); D10/D11 là ca Mac | bang_chung_do.txt dòng "Chạy lại … lượt 9 gộp" |
Câu cũ "Cập nhật trong 15 s / hạn TỔNG" ở các mục lịch sử (Vòng sửa 4, Câu hỏi 3) giữ nguyên làm lịch sử — giới hạn đúng ghi ở dinh_dang_goi.md (tài liệu IOS-3 dùng).

## Ghi chú kết quả lượt 9 lần 2 (luot9b) — không đổi kết quả gộp (chủ quán dặn ghi ở đây, không sửa tom_tat)
- D2b lần 2: ca ✓ nhờ lời báo tên gói THỬ 1 (mac_dung.sh — ca chỉ kiểm lời báo JS), nhưng ảnh d2_ve_thu1.png lần 2 là màn TRẮNG ~52 KB (lần 1: 2,15 MB có nội dung); nhật ký khung
  quay về đúng 11,5 s → nhiều khả năng chụp trước khi vẽ. CHƯA chứng minh màn thật sự hiện sau khi quay về — chuyển IOS-3 (ca kiểm cỡ ảnh).
- D6b lần 2: dòng "thử đổi gói:" rỗng (luot9b/tom_tat.md:80) — lời báo `{cua}` không tới (nghi màn tải lại cắt mất); ca ✓ nhờ gói CUA báo lần 2 (N+2) = màn tải lại vẫn gói CUA.
  Lần 1 dòng này có đường dẫn thử đặt (…/8888…-1796197461/assets).

## Chuyển sang IOS-3 (chủ quán chốt 02.12 — KHÔNG làm trong IOS-2)
1. Soát vòng 4 lỗi 4 phần Swift: hạn tải tổng phủ cả chờ đầu trả lời (`URLSessionConfiguration.timeoutIntervalForResource`), sửa chú thích TQDGoi.swift:116, + ca Mac nhả chậm ĐẦU trả lời.
2. Soát vòng 4 lỗi 5: cổng "bản Mac ĐẠT" (cong_cu/thu_IOS1.js:80-87, thu_IOS2.js:116-124) so byte tom_tat.md với bản trên nhánh ket-qua-mac (gộp nhiều lần chạy → đọc từng
   bản gốc, không nhận tệp viết tay); bỏ cờ `/m` ở mẫu "· ĐẠT".
3. Ca D2b kiểm màn có nội dung sau khi quay về (cỡ ảnh như `chup` của IOS-1).
4. Gỡ bộ nghe thông báo tích dần (TQDKhung.swift:124-131 thêm bộ nghe mỗi lần màn tạo lại).
5. (đã có từ trước) Kịch bản Mac bền hơn ở bước mở đầu (chờ màn vẽ xong trước `chup trang_chu_390`; nới dàn cảnh D8a) · rủi ro phát lại goi.json cũ sau công tắc dung ·
   lời nhắc `ci/ky_goi.js:46` còn ghi số "vd" — đổi thành ràng buộc như dinh_dang_goi.md.

## Kiểm sau vòng sửa 5 — HEAD đã kiểm bên dưới, cây sạch
`npm test` 22 đạt · 0 hỏng · `node tu_chay/cong.js chay . ba98ec6^ HEAD viec/IOS-2`: ✓ CỔNG CHẠY ĐẠT · ảnh D2b đối chiếu bản Mac: lần 1 2 150 624 byte, lần 2 51 918 byte.
Vòng 5 chỉ đổi tệp viec/IOS-2/ → `--day-du` và đột biến tay không đổi đầu vào (lần chạy trước: 22/0, 44/0).
HEAD ĐÃ KIỂM: 9b49216

## /ra-soat vòng 5 — HEAD 0f69718 — KHÔNG ĐẠT (agent soát độc lập mới; chép nguyên)
KHÔNG ĐẠT (lỗi đều là chữ trong viec/IOS-2/, sửa được trong phạm vi vòng 5; code, bài thử và bản Mac không có lỗi mới)
Đã chạy: `npm test` 22/0 (thu_IOS1 24, thu_IOS2 31) · `npm test -- --day-du` 22/0 (thu_IOS1 27, thu_IOS2 31) · `node viec/IOS-2/dot_bien_tay.js` 44 bị bắt, 0 lọt ·
`node tu_chay/cong.js chay . ba98ec6^ HEAD viec/IOS-2` ✓ CỔNG CHẠY ĐẠT · cây sạch, kể cả sau `--day-du`.
- Phạm vi vòng 5 đúng lời chủ quán: `git diff --stat 696c5e2 HEAD` chỉ 4 tệp (bang_chung_do.txt, dinh_dang_goi.md, ke_hoach.md, trang_thai.md); không đụng ios/, ci/, cong_cu/,
  so_anh/**/tom_tat*.md. 0f69718 chỉ thêm 5 dòng trang_thai so với 9b49216.
- Lỗi vòng 4 đã sửa đúng với code: 1 dinh_dang_goi.md:14-17 khớp ci/lay_goi_web.sh:25, TQDGoi.swift:57 · 2 dinh_dang_goi.md:59 khớp TQDGoi.swift:160 · 3 ke_hoach.md:104-106 khớp
  TQDKhung.swift:124, :128, :148, mac_dung.sh:244, :256-257 (vòng 4 dẫn :211, :240 lệch; vòng 5 dẫn đúng) · 4 (chữ) dinh_dang_goi.md:60-63 khớp TQDGoi.swift:118-128 (han :121, kiểm
  chỉ trong vòng đọc thân :126; :133 15 s, :153 60 s) · 6 trang_thai.md:495 đúng (`git diff 0c57683 HEAD -- cong_cu` chỉ thu_IOS1.js:66, thu_IOS2.js:102) · 7 bang_chung_do.txt:43 đúng
  (thu_IOS2.js:72 + vòng :73-76 = 4 ca; diff từ 2b457f3 khớp).
- Ghi chú lượt 9 lần 2 đúng bản Mac: d2_ve_thu1.png 2 150 624 byte ở 9c961ff, 51 918 byte ở d53e065; nhật ký d53e065 08:41:00.977 → 08:41:12.491 = 11,5 s; luot9b/tom_tat.md:80 rỗng.

LỖI TÌM ĐƯỢC:
1. viec/IOS-2/dinh_dang_goi.md:8 — ví dụ mẫu `"so": 1764633600` (02.12.2025) NHỎ HƠN số gói gốc thật bản App IOS-2 (so_anh/luot9*/tom_tat.md: 1796197451, 1796200529…) — trái
   ràng buộc vòng 5 ở dòng 14; IOS-3 chép theo ví dụ → gói bị bỏ lặng lẽ (CU, TQDGoi.swift:57). — K4 (song song lỗi 1) + K1
2. viec/IOS-2/ke_hoach.md:99 — "(iv) số đã ký" vẫn "người ký đưa số tăng dần, vd giờ Unix" — đúng câu "vd" của lỗi 1; cùng bảng với :104-106 vừa sửa; chưa sửa, chưa ghi lịch sử,
   không có trong mục Chuyển IOS-3. — K4
3. viec/IOS-2/ke_hoach.md:102 (và :83) — "(i) hạn tổng: … `Date() > han` mỗi byte" vẫn như đã đủ, không kèm giới hạn; trang_thai.md:626 ("giữ nguyên làm lịch sử") chỉ nói mục
   trang_thai, không nói ke_hoach. Không nhất quán. — K4
4. trang_thai.md:634-641 (Chuyển sang IOS-3) — thiếu 4 chỗ cùng khuôn ở tệp vòng 5 không được sửa: TQDGoi.swift:94 chú thích `ionic_built_snapshots/<sha>` (lỗi 2 trong code) ·
   ci/mac_dung.sh:255 "khung ngắt theo hạn TỔNG 15 s" (lỗi 4) · cong_cu/may_goi_thu.js:19 "ngắt theo hạn TỔNG" (lỗi 4) · ci/ky_goi.js:3 "số đã ký tăng dần" không nêu ràng
   buộc (ky_goi.js:46 đã có ở mục 5). Mục 1 chỉ nêu TQDGoi.swift:116. — K4
5. viec/IOS-2/dinh_dang_goi.md:64 — tả chưa đủ đường gói vào danh sách hỏng: còn kết tội khi App bị TẮT lúc đang thử (TQDGoi.swift:75: `thu` ≠ nil lúc mở → `hong`) — khách vuốt
   tắt trong 10 s đầu thì gói tốt bị loại oan tới khi ký lại số mới; "vào nền" thực là `UIScene.willDeactivateNotification` (TQDKhung.swift:124): kéo Trung tâm điều khiển / hộp hỏi
   hệ thống cũng dừng đếm. — K1 (thiếu) + K5 (đã biết ở ke_hoach :88, chưa ghi ở tài liệu định dạng)

NGHI NGỜ:
- ke_hoach.md:31 và :75 vẫn ghi `ionic_built_snapshots/<sha>` / "thư mục `<sha>`" không dấu "đã thay" (:100 mới đúng `<mã>`) — lớp cũ chồng lớp, đọc lướt dễ hiểu sai.
- dinh_dang_goi.md:15 "khung bỏ (`CU`, không báo gì)": có NSLog ở TQDGoi.swift:145 — chỉ không báo cho khách; chữ hơi quá.
- K5 chưa có trong Chuyển IOS-3: số gói gốc = giờ dựng (lay_goi_web.sh:25) → MỖI lần dựng bản App mới thì mọi goi.json ký trước thành CU với bản đó, tới khi ký lại;
  dinh_dang_goi.md:16-17 chỉ nói ngầm ("ký SAU khi dựng"), không nói "phải ký lại sau mỗi lần dựng bản App". NGHI NGỜ vòng 4 ("số gói gốc không gắn nội dung") không được ghi chuyển.
- Ghi chú D2b lần 2 (trang_thai.md:629-630) dẫn số liệu chỉ có trên ket-qua-mac (d53e065), không dẫn tệp/dòng; so_anh/luot9b/ chỉ có tom_tat.md — đối chiếu thấy đúng, nhưng hồ sơ không tự chứng minh.
K3: thu_IOS2 trên gốc 6/25 (bang_chung_do.txt:44); thu_IOS1 gốc đỏ đúng 1 ca cổng Mac; đột biến 44/0; lỗ cổng Mac (thu_IOS2.js:118, thu_IOS1.js:82) đã ghi IOS-3 mục 2.
K4: 7 chỗ chưa xử lý — ke_hoach.md:99, :102 (+:83), :31/:75; TQDGoi.swift:94; mac_dung.sh:255; may_goi_thu.js:19; ky_goi.js:3; + dinh_dang_goi.md:8 tự mâu thuẫn.
"willEnterForeground" chỉ còn ở ke_hoach.md:104 trong câu "thay …" (đúng) và chú thích TQDKhung.swift:122 (đúng).
K5: vòng 5 không thêm luồng chặn oan; hetGio không kết tội khi không .active (TQDKhung.swift:148) rồi didActivate (:128) hẹn lại — không kẹt. Loại oan còn: tắt App khi đang thử
(TQDGoi.swift:75), số ký ≤ giờ dựng (đã ghi), gói ký trước khi dựng bản App mới.
Đường tiền: không đụng. P1: không có client/.
NGHIỆM THU: 20/21 mục có bằng chứng · mục thiếu: E3 (báo cáo 7 mục bản cuối — viết sau /ra-soat ĐẠT; mục duy nhất thiếu). A1 thu_IOS2.js + K-IPHONE · A2 K-ICON · A3 npm test ·
B0 K-GOI · B1 dinh_dang_goi.md + véc-tơ chung, Swift trên Mac · B2 thu_IOS2.js:68-88 · B3 D3 ×5, D9, D11 (mac_dung.sh:250-263) · B4 D2a–2e, D5 · B5 D4, D6 · B6 TQDKhung.swift:29 + D1c ·
B7 chỉ đọc code (TQDGoi.swift:119-120, :132) · C1 thu_IOS2.js:97-98 + K-TRANG-THU · C2 16 lời gọi hai lần · D1, D2 luot9 / luot9b / luot9_gop khớp byte ket-qua-mac 9c961ff, d53e065 ·
D3 9 lượt + 1 chạy lại, chủ quán duyệt (Câu hỏi 3–6) · E1 bang_chung_do.txt:43-48 · E2 44/0 · E4 các mục Giai đoạn · E5 không thấy việc IOS-3.
ĐƠN GIẢN: ke_hoach.md:77-111 bốn lớp chồng → một bảng "hiện hành" + khối lịch sử đánh dấu rõ · dinh_dang_goi.md:8 thay ví dụ bằng `"so": <giờ Unix lúc ký, > giờ dựng mọi bản App>`
hoặc số ≥ 1796200000 · tom_tat_gop.md và luot9_gop/tom_tat.md trùng (đã duyệt, để IOS-3).
CHƯA SOÁT ĐƯỢC: Swift / Mac · nhả chậm đầu trả lời · `git ls-tree` bị chặn (cỡ ảnh qua `git show --stat`) · iPhone thật / TestFlight · ảnh trắng D2b lần 2 chụp sớm hay hỏng thật.
BÀI HỌC: NGUYÊN TẮC — sửa ràng buộc thì soát luôn VÍ DỤ / mẫu cùng tệp (có thể KHOÁ: B1 thu_IOS2 đọc `so` trong json mẫu, đòi > mốc) · NGUYÊN TẮC — vòng "chỉ chữ" kèm grep
TOÀN kho các cụm vừa sửa ("vd giờ Unix", "hạn TỔNG", "snapshots/<sha>"), mỗi chỗ sửa hoặc ghi chuyển có file:dòng · NGUYÊN TẮC — kế hoạch nhiều vòng giữ MỘT bảng hiện hành,
lịch sử tách riêng · KHOÁ IOS-3 — ca "tắt App khi đang thử" + ghi luật vào tài liệu định dạng.
(Agent soát: ảnh hưởng POS / App KH: không; chỉ `npm test -- --day-du` fetch nông APP-KH để đọc.)

## Câu hỏi 9 (CHẶN VIỆC) — 02.12
Soát vòng 5 KHÔNG ĐẠT; vòng sửa chữ chủ quán cho đã dùng — máy KHÔNG sửa thêm. Lỗi còn đều là CHỮ trong viec/IOS-2/ (code, bài thử, bản Mac: không lỗi mới; nghiệm thu 20/21, chỉ thiếu E3
viết sau khi ĐẠT). Nguyên nhân gốc: vòng 5 sửa đúng từng dòng được chỉ mà không grep toàn kho các cụm cùng khuôn.
Đề xuất:
- **(a — đề xuất)** 1 vòng sửa CHỈ CHỮ nữa (vòng 6), vẫn chỉ 4 tệp viec/IOS-2/, LÀM TRƯỚC: grep toàn kho "vd giờ Unix|tăng dần|hạn TỔNG|snapshots/<sha>|thư mục `<sha>`|willEnterForeground"
  → mỗi chỗ trúng: sửa (nếu trong viec/IOS-2/) hoặc ghi vào mục Chuyển IOS-3 kèm file:dòng. Cụ thể: dinh_dang_goi.md:8 ví dụ số → mẫu `<giờ Unix lúc ký, > giờ dựng mọi bản App>`;
  :15 "không báo khách (chỉ NSLog)"; :64 thêm tắt App khi đang thử → hỏng + willDeactivate gồm Trung tâm điều khiển / hộp hỏi; thêm "PHẢI ký lại sau mỗi lần dựng bản App mới" ·
  ke_hoach.md:31, :75, :83, :99, :102 đánh dấu "đã thay — xem dinh_dang_goi.md" · Chuyển IOS-3 thêm TQDGoi.swift:94, mac_dung.sh:255, may_goi_thu.js:19, ky_goi.js:3, số gốc = giờ dựng,
  ca tắt App khi đang thử · ghi chú D2b dẫn rõ "nhánh ket-qua-mac d53e065". Rồi npm test, cổng, /ra-soat vòng 6.
- (b) nhận IOS-2 như hiện tại; chuyển toàn bộ các mục trên sang IOS-3.

## Câu hỏi 9 — chủ quán trả lời 02.12: chọn (a) — VÒNG SỬA CUỐI (vòng 6), chỉ chữ, chỉ 4 tệp viec/IOS-2/
Soát ĐẠT, hoặc KHÔNG ĐẠT mà chỉ còn lỗi chữ hồ sơ → ghi lỗi chữ sang "Chuyển sang IOS-3", báo cáo 7 mục bản cuối, commit + push, DỪNG (không Câu hỏi 10).
Chỉ khi soát thấy lỗi code / bài thử / an toàn → Câu hỏi 10, DỪNG.

## Vòng sửa 6 (chỉ chữ) — soát vòng 5
Làm TRƯỚC: grep toàn kho (trừ trang_thai.md) "vd giờ Unix|giờ Unix lúc ký|tăng dần|hạn TỔNG|hạn tổng|snapshots/<sha>|thư mục `<sha>`|`<sha>`|1764633600|willEnterForeground|didEnterBackground"
→ 22 dòng trúng. Xử lý từng chỗ:
| Chỗ | Việc |
|---|---|
| viec/IOS-2/dinh_dang_goi.md:8 ví dụ `"so": 1764633600` | SỬA → `1796300000` (> số gói gốc thật lượt 8–9: 1796190124 … 1796199555, so_anh/luot8/tom_tat.md:23, luot9b/tom_tat.md:23); ghi "chỉ ví dụ dạng số" (:17-18) |
| dinh_dang_goi.md:15 "không báo gì" | SỬA → "không báo khách — chỉ nhật ký máy TQDGoi.swift:145" |
| dinh_dang_goi.md (thêm) | "Mỗi lần dựng bản App mới PHẢI ký lại goi.json" (:19-20) · "Tắt App lúc đang thử gói → gói vào danh sách hỏng (TQDGoi.swift:75), gỡ = ký lại số mới" (:70-71) · "vào nền" = UIScene.willDeactivate (Trung tâm điều khiển / hộp hỏi cũng dừng đếm), không .active → không kết tội (:68-69) |
| dinh_dang_goi.md:59, :61, :63 | đúng (bản vòng 5) — giữ |
| viec/IOS-2/ke_hoach.md | thêm khung "Đọc trước" ở đầu (tệp là LỊCH SỬ; hiện hành = dinh_dang_goi.md + bảng Vòng sửa 4) + đánh dấu **(đã thay — xem dinh_dang_goi.md)** ở 10 chỗ: B4 thư mục `<sha>` · lý do "bản ký sau có sha mới" · bỏ qua theo `sha`/`hong` · "App vào nền vẫn đếm" · thư mục `<sha>` có sẵn · rủi ro "không có số thứ tự" · B6 `ma = dangChay ?? goc` · "Tải: … hạn tổng" · (iv) "vd giờ Unix" (kèm ràng buộc) · (i) `Date() > han` mỗi byte (kèm giới hạn). :89 ("SAI … 64 KB") và :104 ("thay … willEnterForeground") đã là câu lịch sử / đính chính — giữ |
| viec/IOS-2/dot_bien_tay.js:30 `didEnterBackground` | đúng (tên đột biến chủ ý thay lại cách cũ) — giữ (tệp ngoài 4 tệp được sửa) |
| ios/App/App/TQDKhung.swift:122 `didEnterBackground` | đúng (chú thích nói vì sao bỏ) — giữ |
| ci/ky_goi.js:3, :46 · ios/App/App/TQDGoi.swift:94, :116 · ci/mac_dung.sh:255 · cong_cu/may_goi_thu.js:19 | ngoài viec/IOS-2/ → "Chuyển sang IOS-3" (dưới) |
| cong_cu/vec_thu_goi.json:6, :56, :57 `1764633600` | véc-tơ thử của `kiem` (không so với số gói gốc — `xet` thử riêng ở kiem_vec_swift) → không sai; ghi IOS-3 nên đổi sang số > giờ dựng để khỏi bị chép làm mẫu |
| viec/IOS-2/phieu.md:37 "thư mục `<sha>`" | phiếu của chủ quán (máy KHÔNG sửa) — ghi IOS-3 / phiếu sau dùng `<sha>-<so>` |

## Chuyển sang IOS-3 — bổ sung (vòng 6; nối tiếp danh sách mục "Chuyển sang IOS-3" ở trên)
6. Chú thích / lời nhắc ngoài viec/IOS-2/ còn chữ cũ (đổi băm bản Mac → làm cùng lượt Mac IOS-3):
   - ios/App/App/TQDGoi.swift:94 `ionic_built_snapshots/<sha>` → `<sha>-<so>`; TQDGoi.swift:116 "hạn TỔNG" (mục 1).
   - ci/mac_dung.sh:255 và cong_cu/may_goi_thu.js:19 "ngắt theo hạn TỔNG" → "hạn tổng phần thân".
   - ci/ky_goi.js:3 "số đã ký tăng dần" và :46 "vd giờ Unix" → ghi RÀNG BUỘC như dinh_dang_goi.md:14-20.
   - cong_cu/vec_thu_goi.json:6, :56, :57 số mẫu 1764633600 → số > giờ dựng.
   - viec/IOS-2/phieu.md:37 "thư mục `<sha>`" (phiếu chủ quán) — phiếu IOS-3 dùng `<sha>-<so>`.
7. Số gói gốc = giờ dựng, không gắn nội dung (ci/lay_goi_web.sh:25) → mỗi lần dựng bản App mới phải ký lại goi.json (đã ghi tài liệu); IOS-3 cân nhắc quy trình ký sau dựng.
8. Ca Mac "tắt App khi đang thử" (TQDGoi.swift:75) + cân nhắc đếm số lần thử (gói tốt bị khách vuốt tắt trong 10 s đầu → hỏng tới khi ký lại).
9. Hồ sơ: ke_hoach nhiều lớp → một bảng hiện hành; tom_tat_gop.md và luot9_gop/tom_tat.md trùng (giữ một khi đổi cổng — mục 2).
10. Ghi chú D2b lần 2 (trên): số liệu ảnh 51 918 byte và nhật ký 08:41:00.977 → 08:41:12.491 lấy từ nhánh ket-qua-mac `ket_qua/viec/IOS-2/0c57683…/` bản d53e065
    (kho này chỉ lưu luot9b/tom_tat.md) — IOS-3 lưu kèm ảnh / nhật ký của ca dẫn chứng.

## Kiểm sau vòng sửa 6 — cây sạch
`npm test` 22 đạt · 0 hỏng · `node tu_chay/cong.js chay . ba98ec6^ HEAD viec/IOS-2`: ✓ CỔNG CHẠY ĐẠT. Vòng 6 chỉ đổi 3 tệp viec/IOS-2/ (dinh_dang_goi.md, ke_hoach.md, trang_thai.md).
HEAD ĐÃ KIỂM: babf1d9

## /ra-soat vòng 6 — HEAD e95e8d1 — KHÔNG ĐẠT, mọi lỗi [CHỮ HỒ SƠ] (agent soát độc lập mới; chép nguyên)
KHÔNG ĐẠT. Mọi lỗi tìm được đều là [CHỮ HỒ SƠ]. Không thấy lỗi [CODE], [BÀI THỬ] hay [AN TOÀN] mới. Theo lời chủ quán ở trang_thai.md:709-711, bước sau là ghi các lỗi chữ vào
"Chuyển sang IOS-3", viết báo cáo 7 mục bản cuối, commit, push rồi DỪNG. Không cần Câu hỏi 10.
Đã chạy (cây vẫn sạch): `npm test` 22/0 (thu_IOS1 24, thu_IOS2 31, thu_KHUNG 3) · `npm test -- --day-du` 22/0 (thu_IOS1 27) · `node viec/IOS-2/dot_bien_tay.js` 44 bị bắt · 0 lọt ·
`cong.js chay` ✓ CỔNG CHẠY ĐẠT · `cong.js tinh` ✓ CỔNG TĨNH ĐẠT.
(1) Phạm vi vòng 6 đúng: `git diff --stat 6952e3b HEAD` chỉ 3 tệp (dinh_dang_goi.md, ke_hoach.md, trang_thai.md); không đụng ios/, ci/, cong_cu/, so_anh/**/tom_tat*.md, không lượt Mac;
e95e8d1 so với babf1d9 chỉ thêm 4 dòng trang_thai.md.
(2) Lỗi vòng 5: 1 dinh_dang_goi.md:8 `1796300000` > 1796190124 (luot8/tom_tat.md:23) và 1796199555 (luot9b/tom_tat.md:23) · 2 ke_hoach.md:102 gắn dấu + ràng buộc · 3 ke_hoach.md:105, :86
gắn dấu + giới hạn · 4 mục IOS-3 số 6 dẫn đúng TQDGoi.swift:94, :116, mac_dung.sh:255, may_goi_thu.js:19, ky_goi.js:3, :46, vec_thu_goi.json:6/:56/:57, phieu.md:37 · 5 dinh_dang_goi.md:68-71
khớp TQDKhung.swift:124, :128, :148, TQDGoi.swift:75 · NGHI NGỜ vòng 5: ke_hoach.md:34, :78 gắn dấu; "không báo khách" dẫn TQDGoi.swift:145; ký lại sau dựng (dinh_dang_goi.md:19-20 + mục 7)
khớp lay_goi_web.sh:25; D2b dẫn ket-qua-mac (mục 10) · số dòng mục 1–5 đúng (thu_IOS1.js:80-87, thu_IOS2.js:116-124, TQDKhung.swift:124-131, mac_dung.sh:244, :256-257).

LỖI TÌM ĐƯỢC:
1. viec/IOS-2/ke_hoach.md:3-4 cùng :86, :105, :45 — K1 — [CHỮ HỒ SƠ]: lời dặn đầu tệp nói mọi dòng có dấu "(đã thay…)" là "cách cũ, không còn đúng với code", nhưng :105
   (`Date() > han` mỗi byte) và :86 (một hàm layCoChan cho goi.json và mọi tệp) vẫn là code hiện hành (TQDGoi.swift:118-128, :126, :133, :153) — chỉ phần "hạn tổng phủ hết" sai;
   :45 "bỏ qua khi `sha` = gói đang chạy" vẫn đúng (TQDGoi.swift:59), chỉ hong/cho nay theo mã gói. Người đọc IOS-3 có thể tưởng phép kiểm hạn từng byte đã bị bỏ.
2. viec/IOS-2/ke_hoach.md — K4 (cơ chế cũ không gắn dấu) — [CHỮ HỒ SƠ]: lời dặn :3-4 ngầm nói dòng không dấu là còn đúng, nhưng sai với code: :28 chuỗi ký không có `so=`
   (TQDGoi.swift:24, ky_goi.js:16) · :33 "tệp `data(for:)` hẹn 60 s" (mọi tệp qua layCoChan/`bytes(for:)`, TQDGoi.swift:153) · :17-20 và :32 "plugin rỗng đè WebView" (TQDRouter,
   TQDKhung.swift:86-96; có nói ở :94-95 nhưng dòng gốc không dấu) · :65 và :75 "bản App mới: XOÁ trạng thái… rỗng = gốc" (giữ danh sách hỏng, TQDGoi.swift:73; :83 có sửa nhưng
   không dấu) · :90-91 "KÝ LẠI KHÔNG đổi sha… không bao giờ tải lại" hết đúng từ khi có mã gói `<sha>-<so>` (TQDGoi.swift:48, :59), kèm số dòng cũ ky_goi.js:53 (nay :55), TQDGoi.swift:60
   (nay :59), :92 TQDGoi.swift:109 (nay :126) · :44 thứ tự kiểm không có `so`. Bảng vòng 6 (trang_thai.md:722) khai "10 chỗ" không nhắc các dòng này; IOS-3 mục 9 chỉ nói chung.
3. ios/App/App/TQDGoi.swift:69 — K4 (cùng khuôn sha/mã gói với :94) — [CHỮ HỒ SƠ] (chú thích code): "coGoi(sha) = thư mục gói còn…" nhưng coGoi nhận MÃ GÓI (:103-104 `laMaGoi`);
   không có trong IOS-3 mục 6 — grep vòng 6 không bắt cụm `coGoi(sha)`.
4. viec/IOS-2/trang_thai.md:722 và :721 — K1 (số dòng lệch) — [CHỮ HỒ SƠ]: :722 dẫn ke_hoach ":89", ":104" — ở HEAD là :92, :107 (vòng 6 thêm 3 dòng đầu tệp); :721
   "dinh_dang_goi.md:59, :61, :63 đúng" — ở HEAD :59 là dòng `dung: true`; thư mục gói :62, hạn tải :63-66.
5. viec/IOS-2/dinh_dang_goi.md:75 — K1 (thiếu) — [CHỮ HỒ SƠ]: "Về một gói cũ hơn: … số lớn hơn gói đang chạy → khung nhận" thiếu: số còn phải > số gói GỐC (TQDGoi.swift:57);
   sha cũ trùng sha gói đang chạy → BO_QUA (:59). Ràng buộc đúng có ở :14-16, :60 → lỗi nhỏ.
6. viec/IOS-2/dinh_dang_goi.md:70 và IOS-3 mục 8 — K5 (đã biết) — [CHỮ HỒ SƠ]: "Tắt App lúc đang thử" chưa kể iOS tự đóng App đang ở nền trong lúc thử → `thu` còn → lần mở
   sau gói vào danh sách hỏng (TQDGoi.swift:75) dù khách không làm gì. Hành vi đã chấp nhận, chuyển IOS-3; chỉ chữ chưa đủ.
NGHI NGỜ:
- dinh_dang_goi.md:8 `1796300000` = 03.12.2026 12:13 UTC — bản App dựng sau giờ đó có số gốc lớn hơn ví dụ; :17-18 ghi "chỉ là ví dụ" nhưng nên đổi sang chỗ trống `<giờ Unix lúc ký>`.
- dinh_dang_goi.md:61 — thiếu điều kiện tệp cùng máy chủ + https (TQDGoi.swift:152); vô hại vì luật đường dẫn đã chặn.
- TQDGoi.swift:5 "NSLog chỉ ghi mã lỗi + sha" — nay còn mã gói và số (:136, :145); không có dữ liệu khách.
- Node / Swift có thể lệch khi chữ ký base64 có bit thừa ở ký tự cuối, hoặc JSON trùng khoá (Node dễ dãi, Swift chưa rõ); không khai thác được nếu không có khoá riêng.
- Kiểm sau vòng 6 (trang_thai.md:742-744) chỉ ghi npm test + cổng chạy; E3 đòi cả `--day-du` và cổng tĩnh — người soát chạy lại, cả hai ĐẠT, hồ sơ chưa ghi.
K3: vòng 6 không đổi bài thử; đột biến 44/0; lỗ cổng Mac (thu_IOS1.js:82, thu_IOS2.js:118, /m) ở IOS-3 mục 2; chưa có KHOÁ bắt ví dụ `so`.
K4: grep "vd giờ Unix | tăng dần | hạn TỔNG | hạn tổng | snapshots/<sha> | thư mục `<sha>` | 1764633600 | willEnterForeground | didEnterBackground | data(for:)": mọi chỗ ngoài viec/IOS-2/
có trong mục 6, trừ TQDGoi.swift:69 (lỗi 3); dot_bien_tay.js:30, TQDKhung.swift:122 dùng tên cũ chủ ý; ke_hoach.md:33 `data(for:)` không dấu (lỗi 2).
K5: không luồng chặn mới; hetGio không kết tội khi không trước mặt (TQDKhung.swift:148), didActivate hẹn lại (:128); chặn oan đã chuyển: tắt App khi thử (:75), gói ký trước lần dựng App mới (mục 7).
Đường tiền: không đụng. P1: không có client/; www/ trong .gitignore.
NGHIỆM THU: 20/21 mục có bằng chứng · mục thiếu: E3 — báo cáo 7 mục bản cuối viết sau /ra-soat (mục duy nhất thiếu; phần chạy máy của E3 — npm test, --day-du, cổng tĩnh + chạy, HEAD ĐÃ KIỂM — đã đạt).
A1–A3 K-IPHONE, K-ICON, thu_IOS2 · B0 K-GOI · B1 dinh_dang_goi.md + véc-tơ chung · B2 thu_IOS2 ca --so · B3–B7 ca Mac lượt 9 gộp (D3, D9, D11, D2a–e, D4–D6, D8, D10) + đọc code
TQDGoi.swift:118-166, TQDKhung.swift:29 · C1 thu_IOS2 + K-TRANG-THU · C2 bản Mac · D1, D2 so_anh/luot9_gop · D3 9 lượt + 1 chạy lại, chủ quán duyệt · E1 bang_chung_do.txt · E2 44/0 ·
E4 các mục Giai đoạn · E5 không thấy việc IOS-3.
CHƯA SOÁT ĐƯỢC: Swift (JSONDecoder, Data(base64Encoded:) ca biên) · ca nhả chậm đầu trả lời · thứ tự thông báo cảnh lúc mở lạnh trên iPhone thật / TestFlight · không mở ket-qua-mac lần này.
BÀI HỌC: NGUYÊN TẮC — dấu "đã thay" đúng phạm vi: cơ chế còn trong code mà chỉ một nhận xét sai thì ghi "(đính chính: …)" · NGUYÊN TẮC — dòng đặt LỊCH SỬ lên đầu tệp đổi nghĩa mọi dòng
không dấu: soát hết hoặc dời cả tệp thành lịch sử + bảng hiện hành riêng · NGUYÊN TẮC — grep cùng khuôn theo KHÁI NIỆM (sha ↔ mã gói, hạn ↔ timeout), không chỉ cụm chữ người soát trích ·
NGUYÊN TẮC — sửa tệp lệch số dòng thì cập nhật số dòng tự dẫn trong cùng vòng · KHOÁ (IOS-3) — bài thử đọc `"so"` mẫu trong dinh_dang_goi.md, đòi chỗ trống hoặc > số gói gốc mới nhất.
(Agent soát: ảnh hưởng POS / App KH: không; chỉ `npm test -- --day-du` đọc bản nông APP-KH.)

## Chuyển sang IOS-3 — bổ sung sau soát vòng 6 (lỗi [CHỮ HỒ SƠ] còn lại; chủ quán chốt: không sửa thêm trong IOS-2)
11. viec/IOS-2/ke_hoach.md — tài liệu LỊCH SỬ, KHÔNG dùng làm nguồn cơ chế: lời dặn :3-4 chưa đúng phạm vi (:86, :105, :45 vẫn là code hiện hành, chỉ một nhận xét sai) và các dòng
    sai mà không dấu: :17-20, :28, :32, :33, :44, :65, :75, :90-92 (soát vòng 6 lỗi 1, 2). Nguồn hiện hành DUY NHẤT cho IOS-3 = dinh_dang_goi.md + code. IOS-3: một bảng hiện hành.
12. ios/App/App/TQDGoi.swift:69 chú thích "coGoi(sha)" → "coGoi(mã gói)" (lỗi 3; đổi băm → cùng lượt Mac IOS-3, chung mục 6).
13. Số dòng dẫn lệch trong bảng "Vòng sửa 6" (trang_thai.md:721-722): ke_hoach ":89", ":104" nay là :92, :107; dinh_dang_goi ":59, :61, :63" nay là thư mục gói :62, hạn tải :63-66 (lỗi 4).
14. dinh_dang_goi.md:75 "Về một gói cũ hơn": thêm điều kiện số > số gói GỐC (TQDGoi.swift:57) và sha trùng gói đang chạy → BO_QUA (:59) (lỗi 5).
15. dinh_dang_goi.md:70: thêm "iOS tự đóng App ở nền lúc đang thử → gói vào danh sách hỏng" (TQDGoi.swift:75) — cùng mục 8 (lỗi 6).
16. NGHI NGỜ vòng 6: ví dụ `"so"` dinh_dang_goi.md:8 → chỗ trống `<giờ Unix lúc ký>` (+ KHOÁ bài thử) · dinh_dang_goi.md:61 thêm "tệp cùng máy chủ + https" (TQDGoi.swift:152) ·
    TQDGoi.swift:5 chú thích NSLog (mã gói + số) · véc-tơ Node/Swift cho base64 bit thừa và JSON trùng khoá.

## Kiểm cuối (bổ sung theo NGHI NGỜ vòng 6) — HEAD babf1d9 → e95e8d1 chỉ đổi trang_thai.md
Người soát vòng 6 chạy ở e95e8d1: `npm test` 22/0 · `npm test -- --day-du` 22/0 · đột biến tay 44/0 · `cong.js tinh` ✓ CỔNG TĨNH ĐẠT · `cong.js chay` ✓ CỔNG CHẠY ĐẠT.

## Báo cáo 7 mục — BẢN CUỐI (02.12) — IOS-2 dừng theo lệnh chủ quán (Câu hỏi 9: soát vòng 6 chỉ còn lỗi chữ hồ sơ → chuyển IOS-3)
1. **VIỆC**: IOS-2 — tự cập nhật gói web an toàn (Ed25519 + số đã ký, quay về gói trước, công tắc dừng), chỉ iPhone / màn dọc / arm64, biểu tượng 1024, thử hàm cầu nối v1 trên iPhone ảo.
2. **ĐÃ SỬA**: ios/App/App/ (Info.plist, project.pbxproj, AppIcon, TQDGoi.swift mới, TQDKhung.swift) · ci/ (ky_goi.js mới, mac_dung.sh, lay_goi_web.sh goi_so.txt) ·
   cong_cu/ (thu_IOS2 mới, thu_IOS1 hằng MAC, vec_thu_goi.json, tao_vec_goi, tao_goi_thu, may_goi_thu, pos_gia /thu/*, kiem_vec_swift/main.swift, trang_thu_cau_noi/) ·
   kiem_tra_truoc_khi_giao.js (K-IPHONE, K-ICON, K-GOI, K-TRANG-THU) · viec/IOS-2/ (kế hoạch, định dạng gói, đột biến tay, bằng chứng đỏ, kết quả Mac so_anh/).
3. **BÀI THỬ**: `npm test` 22 đạt · 0 hỏng (thu_IOS2 31 ca — gốc ba98ec6 6/25; thu_IOS1 24 — gốc 23/1) · `--day-du` 22/0 · véc-tơ chung Node 60 ca = Swift 86/0 (Mac) ·
   đột biến tay 44 bị bắt · 0 lọt · máy Mac lượt 9 (0c57683) gộp 2 lần chạy (chủ quán duyệt): 46 ca, mọi ca đạt ≥ 1 lần · cổng tĩnh + chạy ĐẠT.
4. **ĐÃ RÀ K4**: mọi lối đổi thư mục gói → TQDRouter · bộ nghe trạng thái App 3 chỗ (TQDKhung.swift:124, :128, :148) · hạn tải 1 hàm, 2 chỗ gọi · chuỗi ký Node = Swift ·
   cổng Mac 2 bài · may_goi_thu 2 đường đọc tệp · grep chữ cùng khuôn toàn kho (vòng 6) — chỗ ngoài viec/IOS-2/ ghi IOS-3 mục 6, 12.
5. **CHƯA KIỂM**: hạn tải khi máy chủ nhả chậm ĐẦU trả lời · màn có nội dung sau khi quay về gói (D2b chỉ kiểm lời báo) · tắt App / iOS đóng App khi đang thử (chỉ đọc code) ·
   cổng Mac chưa đối chiếu ket-qua-mac · iPhone thật / TestFlight: hộp hỏi quyền nhắc việc, schedule khi có quyền, chạm nhắc, lối tắt, Universal Link, tắt Định vị cả máy,
   mất mạng thật, thứ tự thông báo cảnh lúc mở lạnh · B7 chỉ đọc code · so ảnh WebKit 375/430 (ngoài IOS-2). Tất cả → "Chuyển sang IOS-3" mục 1–16.
6. **GIT**: nhánh viec/IOS-2; `[mac]` 9 lượt (6 phiếu + 2 Câu hỏi 3 + 1 Câu hỏi 4) + 1 lần chạy lại lượt 9 do chat; vòng sửa 1–3 + 4 (Câu hỏi 3) + 5 chữ (Câu hỏi 8) + 6 chữ (Câu hỏi 9);
   không merge, không PR.
7. **BÀI HỌC**: các mục "## Bài học" (tạm + bổ sung 02.12) + dòng BÀI HỌC của soát vòng 4, 5, 6. Đề xuất ngoài Phạm vi (KHOÁ cổng Mac so ket-qua-mac, K-mới UIScene, NGUYÊN TẮC
   grep theo khái niệm / ví dụ phải theo ràng buộc / một bảng hiện hành) — chat soát duyệt, gom vào IOS-3 hoặc phiếu HOC.

**Nghiệm thu — đếm từng mục (21):**
- A1 thu_IOS2.js:22-31 + K-IPHONE ✓ · A2 thu_IOS2.js:35-36 + K-ICON ✓ · A3 npm test K-IPHONE / K-ICON / K-GOI / K-TRANG-THU ✓
- B0 thu_IOS2.js:45 + K-GOI ✓ · B1 dinh_dang_goi.md + 60 véc-tơ Node + Swift 86/0 ✓ · B2 thu_IOS2.js:68-88 (gồm --so) ✓ · B3 Mac D3 ×5 (BAM giữ cỡ), D7, D9, D11 ✓ ·
  B4 Mac D2a–2e, D5a–5c, D10 ✓ · B5 Mac D4a–4b, D6b ✓ · B6 TQDKhung.swift:29 + Mac D1c ✓ · B7 chỉ đọc code TQDGoi.swift:119-120, :132 (CHƯA KIỂM chạy thật — ghi rõ)
- C1 thu_IOS2.js:97-98 + K-TRANG-THU ✓ · C2 ket_qua_cau_noi.json 16 lời gọi (cả 2 lần lượt 9) ✓
- D1, D2 so_anh/luot9, luot9b, luot9_gop (chủ quán duyệt gộp) ✓ · D3 9 lượt + 1 chạy lại, chủ quán duyệt (Câu hỏi 3–6) ✓
- E1 bang_chung_do.txt:43-48 ✓ · E2 44/0 ✓ · E3 npm test, --day-du, cổng tĩnh + chạy, HEAD ĐÃ KIỂM, báo cáo này; /ra-soat vòng 6 KHÔNG ĐẠT chỉ lỗi chữ — chủ quán cho dừng ✓ ·
  E4 các mục Giai đoạn ✓ · E5 không làm việc IOS-3 ✓

## Ảnh hưởng tới POS / App KH: không
Lệnh ra ngoài kho (chỉ ĐỌC): `npm test -- --day-du` / `bash ci/lay_goi_web.sh` (git fetch --depth 1 APP-KH main ab97385 vào thư mục tạm + npm ci từ registry npm); `git fetch origin
viec/IOS-2` và nhánh ket-qua-mac của KHO NÀY (ci/doc_ket_qua_mac.sh). Không commit / push / PR / issue ở APP-KH hay POS. Không gọi POS thật. Không dùng SĐT / dữ liệu khách.

Kiểm cuối ở e9d8e50 (cây sạch): `npm test` 22/0 · `node tu_chay/cong.js chay . ba98ec6^ HEAD viec/IOS-2`: ✓ CỔNG CHẠY ĐẠT. IOS-2 DỪNG — không merge, không PR, không làm việc IOS-3.
HEAD ĐÃ KIỂM: e9d8e50
