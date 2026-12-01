# IOS-1 — kế hoạch (bản 1, 01.12.2026 — đang chặn ở ## Câu hỏi của trang_thai.md)

## Đã đọc
phieu.md · CLAUDE.md · KHUON_LOI.md · CHECKLIST_IOS.md · CHECKLIST_CODE.md · thiet_ke/HOP_DONG_CAU_NOI_IOS.md (khối máy đọc: 10 hàm, plugin
TQDKhung / LocalNotifications / AppLauncher / App / Geolocation) · .github/workflows/mac.yml (node 22, macos-15, Xcode 26*) ·
kiem_tra_truoc_khi_giao.js (B1 B2 H1 C1–C5 + chạy cong_cu/thu_*.js) · .claude/tu_chay/nguoi_gac.js dòng 60–75, 115–121, 690–760.

## Từng phần — phương án
| Phần | A (chọn) | B | Lý do |
|---|---|---|---|
| A2 lấy gói web | 1 script bash `ci/lay_goi_web.sh` (~50 dòng): clone nông + `git checkout <sha>`, `npm ci`, `VITE_*=… npm run build`, kiểm `dist/index.html`, chép → `www/`, ghi `goi_web.txt` | script node | bash đủ, Mac + Linux cùng chạy |
| B1 cài Capacitor | `npm install --save-exact` đúng 7 gói phiếu → package.json + lockfile | viết tay package.json | lockfile phải do npm sinh (K2) |
| B3 ios/ | `npx cap add ios` sinh, sửa Info.plist bằng tay | viết tay dự án Xcode | phiếu bắt `cap add ios` |
| B4 TQDKhung | 1 tệp Swift `ios/App/App/TQDKhung.swift` (plugin + lớp `ManChinh: CAPBridgeViewController` gọi `registerPluginInstance`) + đổi lớp trong Main.storyboard | plugin npm cục bộ | ít tệp nhất; không thêm gói |
| B5 lối tắt | Info.plist `UIApplicationShortcutItems` + Swift trong TQDKhung bắn `appUrlOpen` qua `ApplicationDelegateProxy` | — | hàm 7 hợp đồng |
| B7 bộ kiểm | thêm K-PLUGIN / K-TQD / K-BAN vào kiem_tra_truoc_khi_giao.js, chỉ chạy khi có capacitor.config (như C1–C3) | bài thử riêng | phiếu ghi bộ kiểm |
| C1 Mac | 1 script `ci/mac_dung.sh`; POS giả của APP-KH nếu có | XCUITest | phiếu: không XCUITest |

## Phiên bản Capacitor (B1) — đọc registry.npmjs.org/<gói>/latest ngày 01.12.2026
core 9.0.0 · cli 9.0.0 (engines node >=24.0.0) · ios 9.0.0 · app 9.0.2 · local-notifications 9.0.0 · app-launcher 9.0.2 · geolocation 8.2.6 (peer core >=8).
Tài liệu capacitorjs.com KHÔNG tải được (mạng phiên không cho host này) → chưa xác nhận được Xcode 26 / iOS tối thiểu → ## Câu hỏi 3.

## Ca thử ↔ nghiệm thu
cong_cu/thu_IOS1.js (23 ca, đỏ trên gốc — bang_chung_do.txt): A1, A2 tĩnh, B1, B2 (3 ca), B3 (4 ca), B4 (5 ca), B5 (3 ca), B7 (2 ca), C1 tĩnh.
A3 dựng thật + C1/C3 chạy thật: `--day-du` + máy Mac — chưa làm được (chặn).
D2 đột biến tay (6 cái theo phiếu) — viết khi có khung (đột biến phải chạy trên tệp thật).

## Soát kế hoạch bằng agent phụ
Chưa làm — việc dừng ở bước chặn trước khi có code để soát.
