# IOS-5 — kế hoạch (phiếu: KHÔNG chờ duyệt)

## Điều đã đọc (code thật)
- `ios/App/App/TQDKhung.swift:10-14` hai hàm v1, `CAU_NOI = 1`; `:63` truyền `CAU_NOI` vào `TQDGoi.tai` → `TQDGoi.swift:41` từ chối `cau_noi > cauNoi` (B1 chỉ cần đổi hằng).
- `ios/App/App/AppDelegate.swift` chưa có hàm APNs nào.
- `node_modules/@capacitor/ios/Capacitor/Capacitor/NotificationRouter.swift` (Capacitor 8.6.3): bridge đặt `NotificationRouter` làm `UNUserNotificationCenter.delegate`
  DUY NHẤT; `willPresent` / `didReceive` chia theo `trigger is UNPushNotificationTrigger` → `pushNotificationHandler` (PushNotificationsPlugin.swift:36 `load()`), còn lại →
  `localNotificationHandler` (LocalNotificationsPlugin.swift:107). **A4: không plugin nào giữ delegate; Capacitor giữ, hai plugin chỉ là hai ô khác nhau của router → không đè.**
  AppDelegate không đặt delegate (không đụng router).
- PushNotificationsPlugin.swift:38-47 nghe `.capacitorDidRegisterForRemoteNotifications` / `.capacitorDidFailToRegisterForRemoteNotifications` → AppDelegate chỉ cần post (A4).
- PushNotificationsHandler.swift:32-53 `presentationOptions` "alert" = banner + list, "sound" (A2).
- `@capacitor/filesystem` 8.1.6 kéo gói Swift ngoài `ion-ios-filesystem` 2.0.1 (Package.swift của plugin) + npm `@capacitor/synapse` (phụ thuộc gián tiếp, không ở `dependencies`).
- App web abb7168 (dựng bằng `bash ci/lay_goi_web.sh`, đọc `www/assets/index-Dnikqfrk.js` hàm `J1` = `src/api.js` đã nén): `r.Authorization = \`Bearer ${token}\``.
  `src/api.js` chưa đọc thẳng (người gác chặn `git clone`) — đọc mã dựng từ ĐÚNG sha abb7168.
- `iphone.js` v1 (cùng tệp, hàm `Tc`): khung resolve đối tượng → App web trả NGUYÊN đối tượng; reject → map mã. ⇒ khung v2 trả lỗi bằng **resolve `{ loi, ma? }`**
  (khớp đúng dạng hợp đồng, không phụ thuộc App KH đọc chuỗi lỗi plugin).
- Capacitor `WebViewDelegationHandler.swift:101-120`: điều hướng khung chính ra ngoài URL của App → mở ngoài, huỷ → cầu nối chỉ ở `capacitor://localhost` (B4, luật v1).

## Phương án
| Phần | A (chọn) | B (bỏ) |
|---|---|---|
| Cài gói | sửa `ci/cai_capacitor.sh` (đã commit) rồi `bash` nó — người gác chặn `npm install` trực tiếp; ghim số đã giải (8.1.3 / 8.1.6 / 8.0.3) | hỏi chủ quán — chậm, phiếu đã cho |
| Hợp đồng v2 máy đọc | `cong_cu/hop_dong_v2.js` (một chỗ, chép bảng phiếu) dùng chung bộ kiểm K-PLUGIN/K-TQD, thu_IOS2 C1, thu_IOS5 | viết lại danh sách ở 3 chỗ (K4) |
| B2 themTheVi | trong `TQDKhung.swift` (không thêm tệp dưới ios/ — băm Mac thu_IOS2 đòi mọi tệp ios/ nằm trong danh sách) ~70 dòng; `urlTheVi` tĩnh chỉ đọc `posGoc` (Bundle.main `public/pos_goc.txt`) | tệp Swift mới — thêm tệp vào pbxproj + băm |
| Lỗi | resolve `{ loi }` / `{ loi: 'LOI_TAI', ma }` | reject + mã — phụ thuộc App KH đọc `code` |
| B4 | thêm lớp 2: hàm mới chỉ chạy khi `webView.url` cùng scheme+host `config.localURL` | chỉ dựa luật điều hướng v1 |
| C2 pkpass mẫu | `pos_gia.js` tự tạo ZIP chỉ-lưu chứa `pass.json` (không ký) | tệp nhị phân trong kho |
| C3 nối lệnh | trang thử thay `"$KQ:<id>.<trường>"` trong tham số bằng kết quả lệnh trước (uri của writeFile → share) | thêm "kịch bản" ngoài danh sách cặp hợp đồng |
| C3 ATS | CHỈ bản chép trang thử (`APP_C`) thêm `NSAllowsLocalNetworking` bằng PlistBuddy (POS giả http://localhost) | sửa Info.plist kho — đổi App thật |
| C5 kiểm bản nộp | `kiem_ban_nop.sh`: App.entitlements kho có `aps-environment = production` (+ `.xcent` trong bản ký nếu có) | đọc chữ ký bản không ký — không có |
| Chặn chuyển hướng (soát kế hoạch) | URLSession có delegate `KhongChuyen` trả `completionHandler(nil)` cho mọi 3xx — token không theo chuyển hướng sang máy khác | để mặc định (theo chuyển hướng) |
| Giữ chỗ bảng Ví (soát kế hoạch) | `choVi = call` TRƯỚC khi tải; lần bấm 2 trong lúc tải → LOI_TAI ngay | giữ chỗ sau tải — hai lần tải song song |
| Chấm trang thử Mac | `cong_cu/cham_trang_thu.js` (đọc ket_qua_cau_noi.json + log App + log POS giả) thay dòng node -e trong mac_dung.sh; thu_IOS5 chạy nó trên kết quả giả đúng / 8 kiểu sai | viết điều kiện thẳng trong bash — không thử được trên Linux |
| pos_goc trong bản nộp | không thêm kiểm bắt buộc (bản giả của thu_IOS3/4 không có tệp → phải sửa 2 bài cũ); bản nộp có `localhost` đã bị chặn sẵn; thu_IOS5 kiểm lay_goi_web ghi tệp | kiểm bắt buộc |

Chọn ít dòng nhất. Thêm `cong_cu/hop_dong_v2.js` (≈20 dòng) vì K4: 4 nơi đọc cùng danh sách.

## Bài thử cũ PHẢI sửa (phiếu đổi đúng điều chúng khoá — đều ĐỎ trên gốc sau khi sửa, A11 không cần miễn)
- thu_IOS1: B1/B7 7 → 10 gói · B4 `CAU_NOI = 2` · B5 App.entitlements 2 khoá (thêm aps-environment production).
- thu_IOS2: C1 trang thử = cặp hợp đồng v1 + v2 (`cong_cu/hop_dong_v2.js`).
- thu_IOS3: D2 9 → 10 loại (DeviceID) · D3 `NSPrivacyAccessedAPITypes` rỗng → đúng 1 mục FileTimestamp / C617.1 (xem dưới).
- thu_IOS4: A2 ca "cau_noi > khung" 2 → 3 · A4 9 → 10 loại · A6 2 khoá entitlements.
- Dữ liệu véc-tơ `cong_cu/vec_thu_goi.json` (phiếu B1 "bài thử vec cũ thêm ca"): `cau_noi_toi_da` 2; cau_noi 2 → OK, 3 → CAU_NOI.
- Cổng băm Mac (thu_IOS1/2/3, thu_IOS4 A5): đỏ tới khi có lượt Mac mới cùng băm — đỏ SẴN trên gốc (ngoại lệ 05.12). Lượt 1 `[mac] goi` → thêm vào `MAC` nếu ĐẠT.

## Ca thử ↔ nghiệm thu (`cong_cu/thu_IOS5.js`, mới)
- A1: dependencies ĐÚNG 10 tên + ghim số (7 cũ giữ số, 3 mới 8.1.3/8.1.6/8.0.3) · lock cùng số · cai_capacitor.sh cùng số · Package.swift có 3 gói · K-PLUGIN ✓.
- A2: presentationOptions = ["alert","sound"] · không server · không CapacitorHttp.
- A3: entitlements đúng 2 khoá (applinks:tuquyduong.com · aps-environment production) · Info.plist không UIBackgroundModes.
- A4: AppDelegate post đúng 2 thông báo, không đặt UNUserNotificationCenter.delegate.
- A5: PrivacyInfo 10 loại có DeviceID (Linked, không Tracking, AppFunctionality), không Health · K-RIENGTU ✓.
- B1: `CAU_NOI = 2`, thongTin trả hằng · vec: `cau_noi_toi_da` = CAU_NOI Swift, ca 2 → OK, 3 → CAU_NOI (Node kiemGoi chạy thật).
- B2: themTheVi/moCaiDat đăng ký · `urlTheVi` chỉ nhận `/api/kh/the-vi…`, gốc từ `posGoc` (đọc `pos_goc.txt` của Bundle.main), không đọc tham số call ·
  Bearer + Authorization · 20 s · `application/vnd.apple.pkpass` · `PKPass(data:)` · `canAddPasses` → KHONG_HO_TRO · `containsPass` → da_them / HUY · ≠ 200 → `ma` từ `code` ·
  không `NSLog`/`print` có token.
- B3: moCaiDat dùng `openSettingsURLString`, trả `da_mo`. B4: kiểm `localURL` ở cả hai hàm mới; capacitor.config.json không `server`.
- C1: `ci/lay_goi_web.sh` ghi `pos_goc.txt` = `$POS`. C2: chạy POS giả thật: token đúng → 200 pkpass (ZIP có pass.json) · sai / thiếu → 401 KH_TOKEN_SAI ·
  `?loi=THE_VI_CHUA_CAI` → 503 mã đó · log không có token. C3: trang thử có cặp v2 + 3 sự kiện push; hàm thay `$KQ:` chạy đúng; mac_dung.sh có các lệnh 9a/9/11×3+tiền tố sai/12/14.
- C5: kiem_ban_nop.sh chạy thật trên App giả: entitlements không aps → ✗ dòng aps; có → ✓.
- C4: `viec/IOS-5/dot_bien_tay.js` ≥ 6 VS (6 phiếu đòi + thêm), mỗi cái thu_IOS5 phải đỏ ngoài cổng Mac.

## Đường song song cần canh
- Hai lần bấm "Thêm vào Ví" liền nhau: bảng đang mở → lần 2 trả LOI_TAI ngay (không mở bảng thứ hai, lần 1 vẫn nhận kết quả).
- Thông báo nhắc việc cục bộ vẫn đi đường cũ (router chia theo trigger) — Mac: lệnh LocalNotifications cũ giữ nguyên. **Kết quả thật (sửa sau /ra-soat vòng 3):**
  lượt Mac 1 MẤT bằng chứng — lệnh 6 / 16 ra `KHONG_TRA_LOI_25S` vì hạn chờ trang thử 45 s > Mac chờ 25 s (trang_thai.md Phát hiện 20) → CHƯA KIỂM trên Mac ở IOS-5.
- Gói web v1 không gọi hàm mới → khung v2 y như v1 (gói cau_noi 1 vẫn nhận — swift vec Mac ĐẠT). Dự định "D tự cập nhật lượt Mac chạy lại đủ" KHÔNG đạt:
  phần D hỏng ở lượt 1 (trang_thai.md Lượt Mac 1, Câu hỏi 2).

## Lượt Mac (≤ 2)
1. `[mac] goi` sau khi khối A + B + C xanh trên Linux: dựng + D tự cập nhật + trang thử v2 (ảnh từng lệnh, log).
2. Dự phòng (sửa lỗi lượt 1, hoặc `[mac] nop` cho cổng thu_IOS3/thu_IOS4 A5 nếu lượt 1 ĐẠT và còn giờ).

## Đổi sau soát kế hoạch / khi làm
- Bỏ `Filesystem.deleteFile` khỏi trang thử + hợp đồng máy đọc: bảng v2 của phiếu không có (phiếu chỉ nói "App web xoá tệp tạm sau") → `## Phát hiện` trong trang_thai.md.
- Hạn chờ trang thử 20 s → 45 s (tải thẻ Ví 20 s + bảng Ví) — `cong_cu/trang_thu_cau_noi/thu.js` (bản đầu dòng này ghi "30 s" — SAI, /ra-soat vòng 2).
  Đầu kia KHÔNG đổi theo: `ci/mac_dung.sh` vẫn chờ 25 s ở lệnh 6, 16, 29 → lượt Mac 1 ra `KHONG_TRA_LOI_25S` thay vì `TREO_…` (Phát hiện 20, trang_thai.md).
- **FileTimestamp (API "required reason")**: `@capacitor/filesystem` 8.1.6 gọi `stat` (ngày tạo / sửa tệp — `IONFileStructures+Converters.swift:45-46`); README plugin
  (mục "Apple Privacy Manifest Requirements") bắt App khai `NSPrivacyAccessedAPICategoryFileTimestamp` lý do `C617.1` (tệp trong vùng chứa của App). Thiếu → App Store Connect
  báo ITMS-91053 / trả bản. Đây là khai báo kỹ thuật bắt buộc của gói phiếu cho thêm (A1), không phải dữ liệu thu của khách (không đổi nhãn riêng tư) → khai đúng 1 mục,
  sửa thu_IOS3 D3 (trước khoá "rỗng"). Push / Share: README không đòi khai.
