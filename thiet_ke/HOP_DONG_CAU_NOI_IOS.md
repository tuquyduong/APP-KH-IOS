# Hợp đồng cầu nối App web ↔ khung App iPhone (KH-IOS)

PHIEN_BAN: 1
NGAY: 2026-12-01
CHU: App KH (kho `tuquyduong/APP-KH`, tệp `thiet_ke/HOP_DONG_CAU_NOI_IOS.md`). Kho iPhone `tuquyduong/APP-KH-IOS` làm theo, KHÔNG sửa tệp này — muốn đổi thì gửi thư.
BẢN CHÉP: tệp này ở kho APP-KH-IOS là BẢN CHÉP (chat chép bằng script). Lệch bản gốc ở APP-KH → bản gốc thắng.
NGUON: `claude/CAU_NOI_IOS_HAM_KHUNG_01122026.md` (bản 16:25: hàm 1–8 + 13, câu xin quyền vị trí chủ quán chốt 16:20) · `claude/TRA_LOI_APPKH_IOS_01122026.md` (mục 4, rủi ro 2, 6, 8)
· `claude/YEU_CAU_THU_AHAMOVE_GUI_APPKH_POS_01122026.md` (nút GPS, KH-MUA-3).

## 0. Nguyên tắc
1. **Một chỗ:** mọi lời gọi khung nằm trong `src/iphone.js` của App web (bộ kiểm K12). Tệp khác chỉ gọi HÀM của `iphone.js` (tên ở mục 2), không đụng `window.Capacitor`.
2. **Không gói `@capacitor/*` trong App web** (K6 giữ nguyên). Khung tiêm `window.Capacitor`; `iphone.js` đọc `window.Capacitor.Plugins.<Ten>` lúc gọi. Bản dựng web không đổi.
3. **Nhận diện:** `trongAppIphone()` = `window.Capacitor?.isNativePlatform?.() === true && window.Capacitor.getPlatform() === 'ios'`. Không dò user-agent.
4. **Ngoài khung** (Safari, Chrome, Zalo, máy tính): mọi hàm trả `{ bo_qua: true }` ngay, hàm "nghe" trả hàm gỡ rỗng — không ném lỗi, không đổi màn, không thêm phần tử.
   Màn web phải y hệt khi chưa có cầu nối (so ảnh).
5. **Trong khung, lỗi không làm vỡ màn:** mọi lời gọi là Promise; `iphone.js` bắt lỗi, trả `{ loi: '<MÃ>' }` với MÃ trong bảng mục 3. Không trả đối tượng lỗi thô của plugin.
6. **Quyền máy chỉ xin khi khách BẤM nút cần nó** (bật nhắc / lấy vị trí) — không xin lúc mở App.
7. **Không lưu, không gửi** dữ liệu khung đi đâu ngoài chỗ hợp đồng ghi (vị trí → chỉ thành Plus Code trong `dia_chi` báo phí, KH-MUA-3).

## 1. Phiên bản cầu nối và tự cập nhật gói web
- Ba số PHẢI bằng nhau (K12b so): `public/cau_noi.json` = `{ "cau_noi": 1 }` (dựng vào gói web) · hằng `CAU_NOI_PHIEN_BAN = 1` trong `src/iphone.js` · `PHIEN_BAN` của tệp này.
- Khung đọc `cau_noi.json` của gói tải về: số > số khung hỗ trợ → KHÔNG nhận gói, giữ gói đang chạy.
- **Tăng `PHIEN_BAN`** chỉ khi: (a) thêm / đổi / bỏ một hàm ở mục 2, VÀ (b) App iPhone hỗ trợ số mới ĐÃ LÊN STORE. Main App KH không được gọi hàm của bản cao hơn bản App đang
  trên Store (nếu không: khung từ chối gói → khách kẹt bản cũ, không nhận sửa lỗi web).
- Đổi CÁCH khung làm bên trong mà tên / tham số / trả về / mã lỗi giữ nguyên → không tăng số.

## 2. Các hàm — v1 (bản nộp Apple 07.12)
Cột "App web gọi" là hàm của `src/iphone.js`. Cột "Khung" là lời gọi plugin DUY NHẤT được phép bên trong hàm đó (khối máy đọc ở cuối liệt kê đúng các cặp này).

| # | App web gọi (`iphone.js`) | Khung (`window.Capacitor.Plugins…`) | Tham số → trả về | Lỗi / ghi chú |
|---|---|---|---|---|
| 1 | `thongTinKhung()` | `TQDKhung.thongTin()` (plugin riêng của kho iPhone) | → `{ cau_noi: 1, phien_ban_app: "1.0.0", ma_goi_web: "<sha>" }` | App hiện "Phiên bản" ở Tài khoản, gửi kèm báo lỗi. Thiếu plugin → `{ loi: 'KHONG_CO_PLUGIN' }` |
| 2 | `baoGoiSanSang()` | `TQDKhung.goiSanSang()` | → `{}` | **An toàn tự cập nhật:** gọi ĐÚNG MỘT lần sau lần vẽ đầu thành công của App (không chờ màn mở `ManDau` tắt). Gói mới không gọi trong 10 giây → khung quay về gói trước. Gọi lần 2 → bỏ qua |
| 3a | `quyenNhacMay()` | `LocalNotifications.checkPermissions()` | → `{ quyen: 'cho_phep' \| 'tu_choi' \| 'chua_hoi' }` (từ `display`: granted / denied / prompt) | |
| 3b | `xinQuyenNhacMay()` | `LocalNotifications.requestPermissions()` | → như 3a | Chỉ gọi khi khách bật nhắc lần đầu; `tu_choi` → App hiện câu hướng dẫn mở Cài đặt, KHÔNG hỏi lại |
| 4 | `dongBoNhacMay(dsNhac)` — **MỘT hàm đồng bộ** | `LocalNotifications.getPending()` → `.cancel({ notifications: [{ id }] })` → `.schedule({ notifications: [...] })` | `dsNhac = [{ id, tieu_de, noi_dung, luc \| lap, duong_dan }]` → `{ da_dat: n }` | Xem 2.1. Huỷ HẾT nhắc của App rồi đặt lại — không vá từng cái. Chưa có quyền → `{ loi: 'TU_CHOI' }`, không xin quyền trong hàm này |
| 5 | `khiChamNhac(cb)` → trả hàm gỡ | `LocalNotifications.addListener('localNotificationActionPerformed', …)` (+ `.remove()` của handle) | `cb(duong_dan)` | `duong_dan` lấy từ `extra.duong_dan` của nhắc; chỉ gọi `cb` khi bắt đầu `/` và không `//` |
| 6 | `moNgoai(url)` | `AppLauncher.openUrl({ url })` | → `{ da_mo: bool }` | Cho `tel:`, `zalo.me` / `zalo://`, bản đồ, app ngân hàng (deeplink VietQR), `https` khác tuquyduong.com. Chỉ nhận `tel:` · `https:` · `zalo:` (khác → `{ loi: 'URL_LA' }`) |
| 7 | `khiMoTuLink(cb)` → trả hàm gỡ | `App.addListener('appUrlOpen', …)` | `cb(duong_dan)` | Universal Link `https://tuquyduong.com/...` + lối tắt bấm giữ biểu tượng ("Mã thành viên" → `https://tuquyduong.com/mathanhvien`). CHỈ host `tuquyduong.com`; `duong_dan` = pathname + search (bắt đầu `/`) |
| 8 | `khiQuayLaiApp(cb)` → trả hàm gỡ | `App.addListener('appStateChange', …)` | `cb(dangMo: bool)` từ `isActive` | App dùng chỗ làm mới khi quay lại đang có (như `visibilitychange` trên web) |
| 13 | `layViTri()` — chỉ khi khách bấm "Lấy địa chỉ giao hàng bằng vị trí của tôi" | `Geolocation.checkPermissions()` → (nếu `prompt` / `prompt-with-rationale`) `Geolocation.requestPermissions({ permissions: ['location'] })` → `Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000, maximumAge: 0 })` | → `{ lat, lng, sai_so_m }` (từ `coords.latitude`, `coords.longitude`, `coords.accuracy`, số) | Xem 2.2. Ngoài khung → `{ bo_qua: true }` → App web dùng `navigator.geolocation` như trên web (cùng tham số) |

### 2.1 `dongBoNhacMay(dsNhac)` — chi tiết
- `id`: số nguyên dương ỔN ĐỊNH tính từ khoá nhắc của App (cùng nhắc → cùng id mọi lần). `tieu_de`, `noi_dung`: chữ (từ danh mục nội dung App).
- `luc`: `"YYYY-MM-DDTHH:mm"` giờ của máy (nhắc một lần) → `schedule: { at: Date }`; `lap`: `{ gio, phut, thu? }` (`thu` 1–7, 1 = Chủ nhật) → `schedule: { on: { hour, minute, weekday? }, repeats: true }`.
  Mỗi nhắc có ĐÚNG MỘT trong hai. `duong_dan` (bắt đầu `/`) → `extra: { duong_dan }`.
- **iOS giữ tối đa 64 nhắc chờ:** App gửi ≤ 60 nhắc GẦN NHẤT; lần mở App sau đồng bộ lại (đặt tiếp).
- Gọi khi: mở App (trong khung, đã có quyền), khách thêm / sửa / xoá / tắt nhắc, và **`dongBoNhacMay([])` khi Đăng xuất hoặc khách khác đăng nhập** (cùng chỗ quy tắc `luuMay.js`
  xoá dữ liệu máy) — máy không được báo "uống thuốc" của người trước.
- Huỷ chỉ nhắc do App đặt (khung chỉ có nhắc của App) — `getPending()` rồi `cancel` hết, rồi `schedule`.

### 2.2 `layViTri()` — chi tiết + mã lỗi
- Quyền: `checkPermissions().location` = `granted` → lấy luôn; `prompt*` → `requestPermissions` MỘT lần; sau đó khác `granted` → `{ loi: 'TU_CHOI' }`; `denied` từ đầu → `{ loi: 'TU_CHOI' }`
  NGAY, KHÔNG hỏi lại (iOS không cho hỏi lại; App hiện câu "Bạn chưa cho phép truy cập vị trí…" + có thể nút mở Cài đặt qua hàm 6 với `app-settings:` — CHƯA có trong v1, để v2).
- `getCurrentPosition` lỗi: hết 15 giây → `{ loi: 'HET_GIO' }`; Dịch vụ định vị cả máy đang tắt → `{ loi: 'KHONG_HO_TRO' }`; lỗi khác → `{ loi: 'LOI' }`.
  Cách nhận ra từng lỗi (chuỗi / mã của plugin) do `iphone.js` tự đọc; kho iPhone ghi lại chuỗi lỗi THẬT trên TestFlight gửi App KH — đổi cách đọc không đổi hợp đồng.
  `iphone.js` có hẹn giờ riêng 16 giây: plugin không trả lời → `{ loi: 'HET_GIO' }` (nút không treo).
- Kết quả `sai_so_m` > 100 → App coi là "chưa lấy được vị trí chính xác" (luật KH-MUA-3, không phải lỗi cầu nối).
- **Câu xin quyền (Info.plist `NSLocationWhenInUseUsageDescription`) — chủ quán chốt 01.12 16:20, NGUYÊN VĂN:**
  "Vị trí chỉ dùng để giao hàng — hãy bấm khi bạn đang ở nơi nhận hàng. Định vị chính xác giúp đơn được giao đúng nơi, đúng phí."
  Chỉ "khi đang dùng App" — KHÔNG khai vị trí nền (`NSLocationAlwaysAndWhenInUseUsageDescription`). App web dùng CÙNG câu làm dòng nhắc dưới nút (danh mục /admin).
- Vị trí chỉ đổi thành Plus Code đầy đủ nối cuối `dia_chi` báo phí (KH-MUA-3); không lưu toạ độ, không gửi đi chỗ khác.

## 3. Mã lỗi chung (`{ loi: '<MÃ>' }`)
| Mã | Nghĩa |
|---|---|
| `KHONG_CO_PLUGIN` | Trong khung nhưng thiếu plugin / hàm (khung cũ hơn hợp đồng) |
| `TU_CHOI` | Khách từ chối / đã tắt quyền của App (nhắc việc, vị trí) |
| `HET_GIO` | Hết giờ chờ (vị trí: 15 s plugin, 16 s `iphone.js`) |
| `KHONG_HO_TRO` | Máy không làm được (tắt Dịch vụ định vị cả máy) |
| `URL_LA` | `moNgoai` nhận địa chỉ ngoài danh sách cho phép |
| `LOI` | Lỗi khác của khung |

## 4. Khung lo, App web KHÔNG gọi
- Màn khởi động, thanh trạng thái, tự tải + kiểm chữ ký gói web, quay về gói trước (hàm 2).
- **Không bật CapacitorHttp** (thư 16:25 mục 3.2): App web gọi `fetch` như trên web (giữ `AbortController` của báo giá). Nguồn trang trong khung là `capacitor://localhost`
  → POS thêm nguồn này vào CORS của `/api/kh` + `/api/nd` (cùng PR XOA-TK-1, gộp tối 06.12). Thiếu CORS thì nội dung `/api/nd` không tải → App hiện chữ mặc định.
- Vùng tai thỏ / thanh dưới: App web dùng `env(safe-area-inset-*)` ở CSS chung (KH-IOS-WEB-1).

## 5. App web tự lo khi `trongAppIphone()` (KH-IOS-WEB-1, không phải hàm khung)
- Không đăng ký `sw.js` (`src/dangKySW.js`); ẩn `/admin`; ẩn thẻ / hướng dẫn "Thêm vào Màn hình chính" (KH-CAI-1).
- Link ngoài (`tel:`, Zalo, bản đồ, ngân hàng) đi qua hàm 6 thay cho `<a href>` mở trong khung.

## 6. Đã hẹn — v2 (KHÔNG gọi ở v1; tăng `PHIEN_BAN` lên 2 khi POS gộp THONG-BAO-1 / WALLET-1 VÀ App iPhone hỗ trợ đã lên Store)
| # | App web gọi | Khung | Ghi chú |
|---|---|---|---|
| 9 | `dangKyThongBao()` | `PushNotifications.requestPermissions()` + `.register()`; nghe `registration` | App gửi `POST /api/kh/thiet-bi { loai: "apns", token }` (hợp đồng POS chốt) |
| 10 | `khiChamThongBao(cb)` | `PushNotifications.addListener('pushNotificationActionPerformed', …)` | payload `{ loai: "don_san_sang", ma_don }` → Theo dõi đơn |
| 11 | `themTheVi()` | `TQDKhung.themTheVi({ duong_dan: "/api/kh/the-vi" })` | → `{ da_them }`; lỗi `KHONG_HO_TRO` · `HUY` · `LOI_TAI` |
| 12 | `luuTep(ten, noiDung)` (KH-IOS-WEB-3) | `Share` + `Filesystem` | nhập tệp dùng `<input type="file">` |
| — | mở Cài đặt của App (sau `TU_CHOI`) | `NativeSettings` hoặc `TQDKhung.moCaiDat()` | kho iPhone chọn khi viết v2 |

## 7. Thử (kho iPhone trên TestFlight; App KH bằng bài thử giả `window.Capacitor`)
- App KH: ca thuần cho từng hàm với `window.Capacitor` giả (trả đúng / ném lỗi / thiếu plugin / hết giờ) + ngoài khung `{ bo_qua: true }`; K12 / K12b; so ảnh web trước / sau y hệt.
- Kho iPhone: mỗi hàm 1–8, 13 trên máy thật; "Lấy vị trí" → một hộp hỏi đúng câu → lấy được (≤ 100 m) · từ chối → về ô chữ, không hỏi lại · tắt định vị máy → `KHONG_HO_TRO`;
  gói web mới không gọi hàm 2 → quay về gói trước; `cau_noi.json` = 2 → khung không nhận.

<!-- HOP_DONG_CAU_NOI_MAY_DOC -->
```json
{
  "phien_ban": 1,
  "nhan_dien": ["isNativePlatform", "getPlatform"],
  "ham": [
    { "so": 1, "ten": "thongTinKhung", "goi": [["TQDKhung", "thongTin"]] },
    { "so": 2, "ten": "baoGoiSanSang", "goi": [["TQDKhung", "goiSanSang"]] },
    { "so": 3, "ten": "quyenNhacMay", "goi": [["LocalNotifications", "checkPermissions"]] },
    { "so": 3, "ten": "xinQuyenNhacMay", "goi": [["LocalNotifications", "requestPermissions"]] },
    { "so": 4, "ten": "dongBoNhacMay", "goi": [["LocalNotifications", "getPending"], ["LocalNotifications", "cancel"], ["LocalNotifications", "schedule"]] },
    { "so": 5, "ten": "khiChamNhac", "nghe": [["LocalNotifications", "localNotificationActionPerformed"]] },
    { "so": 6, "ten": "moNgoai", "goi": [["AppLauncher", "openUrl"]] },
    { "so": 7, "ten": "khiMoTuLink", "nghe": [["App", "appUrlOpen"]] },
    { "so": 8, "ten": "khiQuayLaiApp", "nghe": [["App", "appStateChange"]] },
    { "so": 13, "ten": "layViTri", "goi": [["Geolocation", "checkPermissions"], ["Geolocation", "requestPermissions"], ["Geolocation", "getCurrentPosition"]] }
  ],
  "ma_loi": ["KHONG_CO_PLUGIN", "TU_CHOI", "HET_GIO", "KHONG_HO_TRO", "URL_LA", "LOI"],
  "da_hen_v2": ["dangKyThongBao", "khiChamThongBao", "themTheVi", "luuTep"]
}
```

## Nhật ký
- v1 · 01.12.2026 · chat App KH viết từ danh sách hàm khung của chat iPhone (bản 16:25): hàm 1–8 + 13 (vị trí, câu xin quyền chủ quán chốt 16:20); bỏ CapacitorHttp (CORS
  `capacitor://localhost` ở POS); 9–12 hẹn v2. Vào kho bằng commit script của chat khi mở KH-IOS-WEB-1 (cùng K12 / K12b).
