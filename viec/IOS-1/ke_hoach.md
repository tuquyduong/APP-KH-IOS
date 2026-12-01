# IOS-1 — kế hoạch (bản 2, 01.12.2026 — sau trả lời Câu hỏi 1–3)

## Đã đọc
phieu.md (cả mục trả lời) · CLAUDE.md · KHUON_LOI.md · CHECKLIST_IOS.md · CHECKLIST_CODE.md · thiet_ke/HOP_DONG_CAU_NOI_IOS.md (khối máy đọc: 10 hàm,
plugin TQDKhung / LocalNotifications / AppLauncher / App / Geolocation) · .github/workflows/mac.yml (node 22, macos-15, Xcode 26*) · kiem_tra_truoc_khi_giao.js ·
.claude/tu_chay/nguoi_gac.js (xetChuong: `bash <tệp>` chỉ khi KHÔNG tham số) · ci/*.sh của chat · mã Capacitor 8 trong node_modules (CAPBridgeViewController,
CAPSceneDelegateProxy, CAPApplicationDelegateProxy, AppPlugin).

## Từng phần — phương án (A = chọn)
| Phần | A (chọn) | B | Lý do |
|---|---|---|---|
| A2 gói web | script của chat + mặc định khi chạy trơn (+4 dòng) | tệp bọc riêng | người gác chỉ cho `bash <tệp>` trơn; tệp bọc mới không có trong `tep_bash_them` |
| POS giả | `cong_cu/pos_gia.js` (~30 dòng, Node thuần): `/api/*` → 404 + CORS; `--phuc-vu www` | trả dữ liệu mẫu | APP-KH không có POS giả; 404 = App hiện chữ mặc định (như khi POS chưa mở CORS) — không bịa số (K3) |
| B1 | `bash ci/cai_capacitor.sh` (chat) | — | lockfile do npm sinh (K2) |
| B4 TQDKhung | 1 tệp `TQDKhung.swift` (plugin + lớp `ManChinh: CAPBridgeViewController` → `registerPluginInstance`) + 4 dòng pbxproj + SceneDelegate dùng `ManChinh()` | plugin npm cục bộ | ít tệp; không thêm gói |
| B5 lối tắt | Info.plist `UIApplicationShortcutItems` + `TQDKhung.moLoiTat` gọi `ApplicationDelegateProxy.shared.application(_:open:)` → AppPlugin bắn `appUrlOpen` (retainUntilConsumed); mở lạnh chờ `.capacitorViewDidAppear` (cùng cách SceneDelegateProxy của Capacitor) | tự gọi `notifyListeners` của App | dùng đường Capacitor sẵn có, không đụng plugin App |
| B6 | Pillow (có sẵn trên máy thử, không vào kho) phóng `bieu-tuong-512.png` → 1024 RGB; màn khởi động 2732² nền #FBEFEA + `logo-bieu-tuong.webp` 640 px | vẽ lại | APP-KH không có biểu tượng > 512 |
| B7 | thêm K-PLUGIN/K-TQD/K-BAN vào bộ kiểm, chỉ chạy khi có cấu hình Capacitor (như C1–C3) | bài thử riêng | phiếu ghi bộ kiểm |
| C1 | `ci/mac_dung.sh` một script; iPhone ảo ưu tiên **iPhone 16e** (390×844 điểm = cỡ so ảnh), rồi iPhone 16, rồi mới nhất | iPhone 16 (393×852) | khớp cỡ 390 phiếu đòi |
| C1 mất mạng | dừng POS giả rồi mở lại App (iPhone ảo dùng mạng máy Mac, không tắt riêng được) | tắt mạng cả máy Mac | tắt mạng máy Mac làm hỏng job |
| C3 | `cong_cu/so_anh.js`: Playwright có sẵn (WebKit nếu có, không thì Chromium), so ảnh bằng canvas trong trình duyệt | thêm pngjs/pixelmatch | không thêm thư viện |

## Phiên bản (B1) — nguồn đã đọc
- Chat chốt Capacitor 8 (trả lời Câu 3): core/cli/ios 8.6.3 · app 8.1.2 · local-notifications 8.3.1 · app-launcher 8.0.1 · geolocation 8.2.6.
- Nguồn: registry.npmjs.org `/@capacitor/*/latest` (01.12: bản 9 mới nhất, geolocation chỉ 8.2.6) + mã trong `node_modules/@capacitor/*`:
  `cli/dist/config.js:247` `ios.minVersion: '15.0'`, `ios/Capacitor.podspec:15` `deployment_target = '15.0'`, `ios/App/CapApp-SPM/Package.swift:7` `.iOS(.v15)`;
  `cli/dist/ios/doctor.js:37` kiểm Xcode bị ghi chú (không chặn). Xcode 26 do `mac.yml` chọn (Apple bắt từ 28.04.2026); dịch thật ở máy Mac là bằng chứng.
- **iOS tối thiểu 15.0** = mặc định mẫu Capacitor 8 (chat dặn theo mặc định). Lý do giữ: gói SPM của Capacitor + plugin khai `.v15`; nâng lên 16 không cần cho hàm v1 nào.
- `engines.node` ≥ 22 (CLI 8 cần Node 22; mac.yml node 22).

## Ca thử ↔ nghiệm thu
| Nghiệm thu | Bằng chứng |
|---|---|
| A1 | thu_IOS1 ca A1 |
| A2 | thu_IOS1 ca A2 ×2 (gitignore, script) |
| A3 | `thu_IOS1 --day-du` 3 ca (dựng thật, goi_web.txt = sha, không server.url/khoá) + kích thước trong trang_thai |
| B1 | thu_IOS1 ca B1 ×2, B7 ×2 + bộ kiểm K-BAN |
| B2 | thu_IOS1 ca B2 ×4 (gồm cấm config .ts/.js) + bộ kiểm C1–C3, C3b |
| B3 | thu_IOS1 ca B3 ×6 (gồm InfoPlist.strings, mã định danh pbxproj) + băm Info.plist / pbxproj + bộ kiểm C4, C5, C3b |
| B4 | thu_IOS1 ca B4 ×3 (ý chính) + băm gộp 26 tệp (mọi tệp ios/ theo dõi + cấu hình + gói + script dựng) = bản ĐẠT trên máy Mac + K-TQD; máy Mac chứng minh DỊCH + MỞ + VẼ — `thongTin` / `goiSanSang` lúc chạy CHƯA KIỂM (App web main chưa gọi) |
| B5 | thu_IOS1 ca B5 ×2 + B4/B5 (đăng ký + /mathanhvien) + băm tệp khung; bắn lối tắt lúc chạy CHƯA thử (không XCUITest ở việc này) |
| B6 | ảnh biểu tượng / màn khởi động (xem bằng mắt, trang_thai) + ảnh iPhone ảo |
| B7 | bộ kiểm K-PLUGIN ×2, K-TQD, K-BAN |
| C1 | máy Mac `tom_tat.md` + thu_IOS1 ca C1 + băm `ci/mac_dung.sh`, `ci/lay_goi_web.sh` = bản ĐẠT trên máy Mac |
| C2 | số lượt `[mac]` trong trang_thai (≤ 6) |
| C3 | `so_anh/` cặp ảnh + ảnh lệch + % lệch |
| D1 | thu_IOS1 đỏ trên gốc (bang_chung_do.txt) |
| D2 | `viec/IOS-1/dot_bien_tay.js`: đối chứng + 35 VS-… (12 ban đầu + 10 vòng sửa 1 + 13 vòng sửa 2) |
| D3 | npm test, --day-du, cổng tinh + chay |

## Đường song song cần canh
- Gói web nằm 2 chỗ: `www/` (nguồn) → `ios/App/App/public/` (cap sync, gitignore) — `goi_web.txt` phải đi theo (cap sync chép cả thư mục).
- Lối tắt: mở lạnh (scene willConnectTo `shortcutItem`) VÀ đang chạy (`windowScene(_:performActionFor:)`) — cả hai đều đi `moLoiTat`.
- Luồng hợp lệ không bị chặn: `lay_goi_web.sh` có tham số vẫn y như chat viết; chạy trơn khi đã có `vite_pos_api` → dựng bản thật (không POS giả).
