# Hợp đồng cầu nối App web ↔ khung App iPhone (KH-IOS)

PHIEN_BAN: 3
NGAY: 2026-12-25
CHU: App KH (kho `tuquyduong/APP-KH`, tệp `thiet_ke/HOP_DONG_CAU_NOI_IOS.md`). Kho iPhone `tuquyduong/APP-KH-IOS` làm theo, KHÔNG sửa tệp này — muốn đổi thì gửi thư.
NGUON: `claude/CAU_NOI_IOS_HAM_KHUNG_01122026.md` (bản 16:25: hàm 1–8 + 13, câu xin quyền vị trí chủ quán chốt 16:20) · `claude/TRA_LOI_APPKH_IOS_01122026.md` (mục 4, rủi ro 2, 6, 8)
· `claude/YEU_CAU_THU_AHAMOVE_GUI_APPKH_POS_01122026.md` (nút GPS, KH-MUA-3).
· v2: `claude/phieu_IOS-5.md` (bảng hàm 9a–14) · `claude/phieu_IOS-6.md` + `claude/TRA_LOI_IOS_GUI_APPKH_08122026.md` (hàm 12 đổi sang `TQDKhung.luuTep`, hàm 15) · `claude/YEU_CAU_IOS_GUI_APPKH_08122026b.md` (xin quyền đúng lúc).
· v3: `claude/YEU_CAU_IOS_GUI_APPKH_11122026.md` mục 1 (hàm 16, 17, hàm 4 mở rộng — ghi âm nhắc việc trong App iPhone, chủ quán chốt 11.12 15:47; phía iPhone: phiếu IOS-9).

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
- Ba số PHẢI bằng nhau (K12b so): `public/cau_noi.json` = `{ "cau_noi": 3 }` (dựng vào gói web) · hằng `CAU_NOI_PHIEN_BAN = 3` trong `src/iphone.js` · `PHIEN_BAN` của tệp này.
- Khung đọc `cau_noi.json` của gói tải về: số > số khung hỗ trợ → KHÔNG nhận gói, giữ gói đang chạy.
- **Tăng `PHIEN_BAN`** chỉ khi: (a) thêm / đổi / bỏ một hàm ở mục 2, VÀ (b) App iPhone hỗ trợ số mới ĐÃ LÊN STORE. Main App KH không được gọi hàm của bản cao hơn bản App đang
  trên Store (nếu không: khung từ chối gói → khách kẹt bản cũ, không nhận sửa lỗi web).
- Lần tăng 1 → 2 (10.12.2026): App CHƯA lên Store (chỉ TestFlight), nên điều (b) thay bằng: TestFlight bản 9 (khung v2) đã có + goi.yml đã nâng `KHUNG_CAU_NOI` lên 2 (mục 6).
- Đổi CÁCH khung làm bên trong mà tên / tham số / trả về / mã lỗi giữ nguyên → không tăng số.
- Lần tăng 2 → 3 (mục 2c): App CHƯA lên Store, nên như lần 1 → 2 — điều (b) thay bằng: chat iPhone đã gộp IOS-9 (khung v3) + goi.yml đã nâng `KHUNG_CAU_NOI` lên 3 và BÁO App KH.
  Tới lúc đó mục 2c nằm sẵn trong hợp đồng nhưng `PHIEN_BAN` (dòng đầu + `phien_ban` khối máy đọc), `public/cau_noi.json`, `CAU_NOI_PHIEN_BAN` VẪN là 2 (K12b đòi ba số bằng nhau);
  App web chỉ gọi hàm 2c khi khung báo `cau_noi >= 3`, nên gói web `cau_noi: 2` chạy đúng ở khung v2 lẫn v3. **Commit gộp:** đổi CẢ BỐN chỗ 2 → 3 trong một commit riêng.
  **ĐÃ TĂNG 12.12.2026 (KH-CAU-NOI-3):** chat iPhone báo 18:45 IOS-9 gộp (PR #7, c268436) + `KHUNG_CAU_NOI = 3` (0f124e9). Khung v2 (TestFlight 21, 22) tự từ chối gói 3 và giữ gói 2 — đúng thiết kế.
- Lần tăng 3 → 4 (mục 2d): như lần 2 → 3 — tăng bốn chỗ trong một commit riêng SAU KHI TestFlight khung v4 đã lên và goi.yml đã nâng `KHUNG_CAU_NOI` lên 4.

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
| 6 | `moNgoai(url)` | `AppLauncher.openUrl({ url })` | → `{ da_mo: bool }` | Cho `tel:`, `mailto:`, `zalo.me` / `zalo://`, bản đồ, app ngân hàng (deeplink VietQR), `https` khác tuquyduong.com. Chỉ nhận `tel:` · `mailto:` · `https:` · `zalo:` (khác → `{ loi: 'URL_LA' }`) |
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
  Chỉ "khi đang dùng App". Info.plist CÓ `NSLocationAlwaysAndWhenInUseUsageDescription`, CÙNG câu với `NSLocationWhenInUseUsageDescription` (chỉ vì plugin `@capacitor/geolocation` có tham chiếu API Always — ITMS-90683, chủ quán duyệt 04.12.2026); App KHÔNG BAO GIỜ xin quyền Always, không chạy vị trí nền, không khai `UIBackgroundModes` location. Hàm 13 `layViTri()` vẫn chỉ `requestPermissions` khi đang dùng. App web dùng CÙNG câu làm dòng nhắc dưới nút (danh mục /admin).
- Vị trí chỉ đổi thành Plus Code đầy đủ nối cuối `dia_chi` báo phí (KH-MUA-3); không lưu toạ độ, không gửi đi chỗ khác.

## 2b. Các hàm — v2 (khung bản 9, IOS-5 + IOS-6; App web chỉ gọi khi `thongTinKhung().cau_noi >= 2`)
Khung v2 trả lỗi của `TQDKhung.*` bằng `resolve({ loi, ma? })` (KHÔNG reject) — `iphone.js` đọc `loi`. Lỗi plugin chuẩn (PushNotifications) vẫn qua `goi()` như v1.

| # | App web gọi (`iphone.js`) | Khung | Tham số → trả về | Lỗi / ghi chú |
|---|---|---|---|---|
| 9a | `quyenThongBaoMay()` | `PushNotifications.checkPermissions()` | → `{ quyen: 'cho_phep' \| 'tu_choi' \| 'chua_hoi' }` (từ `receive`) | KHÔNG xin quyền |
| 9 | `dangKyThongBao()` — chỉ khi khách BẬT công tắc / tích ô ở hộp xin quyền | `PushNotifications.checkPermissions()` → (nếu chưa hỏi) `.requestPermissions()` → `.register()`; nghe `registration` / `registrationError` | → `{ token }` = mã APNs hex (CHỮ HOA, 64 ký tự — gửi nguyên cho `POST /thiet-bi { loai: "apns", token }`) | `TU_CHOI` · `HET_GIO` (không có `registration` trong 10 s) · `LOI` (`registrationError`). Khung KHÔNG gọi POS |
| 10 | `khiChamThongBao(cb)` → trả hàm gỡ; gắn SỚM lúc khởi động (`batDauKhung`) | `PushNotifications.addListener('pushNotificationActionPerformed', …)` | `cb(duong_dan)`: `notification.data.mo` (đường dẫn nội bộ) nếu có; `mo` theo danh sách hợp đồng POS v48 TẠM (`menu`, `mon:<mã>`…) hoặc `loai: "khuyen_mai"` → `/trangchu?mo=<mo>&tin=<id>` (App web tự đọc `data.id`, `data.mo` — KH-THONG-BAO; khung KHÔNG đổi, không tăng số); không thì `loai: "don_san_sang"` + `ma_don` → `/don/<ma_don>` | Tin tới khi App đang mở → khung hiện banner (`presentationOptions: alert, sound`) |
| 11 | `themTheVi(token)` — chỉ khi `/toi` `the_vi === true` | `TQDKhung.themTheVi({ duong_dan: "/api/kh/the-vi", token })` | → `{ da_them: bool }` | `KHONG_HO_TRO` · `HUY` · `LOI_TAI` (+ `ma` = `code` JSON của POS khi ≠ 200, vd `QUA_NHIEU_LAN`). Khung ghép gốc POS dựng sẵn (không nhận gốc từ App) |
| 12 | `luuTep(ten, noiDung)` (KH-IOS-WEB-3 "Lưu dữ liệu ra tệp") | `TQDKhung.luuTep({ ten, noi_dung })` | tệp tạm `.json` ≤ 2 MB → bảng Chia sẻ → xoá → `{ da_chia_se: true }` | `HUY` · `LOI`. App web KHÔNG gọi `Filesystem.*` / `Share.*` (IOS-6 bỏ hai gói). Nhập tệp giữ `<input type="file">` |
| 14 | `moCaiDatApp()` — sau `TU_CHOI` (thông báo / nhắc) | `TQDKhung.moCaiDat()` | → `{ da_mo: bool }` | |
| 15 | `xinDanhGiaApp()` — lúc khách vừa vui (đơn thứ 2 trở đi hoàn thành, đang ở Theo dõi đơn), ≤ 1 lần / 120 ngày / máy | `TQDKhung.xinDanhGia()` | → `{ ok: bool }` (Apple tự quyết hiện hộp; TestFlight không bao giờ hiện) | `{ ok: false, ly_do: "KHONG_CO_CANH" }`. Không thưởng, không hộp tự vẽ (App Review 5.6.1) |

## 2c. Các hàm — v3 (khung IOS-9: ghi âm nhắc việc trong App iPhone; App web chỉ gọi khi `thongTinKhung().cau_noi >= 3` — `khungV3()`)
Như v2: `TQDKhung.*` trả lỗi bằng `resolve({ loi })` (KHÔNG reject) — `iphone.js` đọc `loi`. Khung cũ (v1 / v2) hoặc ngoài khung → hàm 16 / 17 trả `{ bo_qua: true }`, KHÔNG gọi khung.

| # | App web gọi (`iphone.js`) | Khung | Tham số → trả về | Lỗi / ghi chú |
|---|---|---|---|---|
| 16 | `luuTiengNhac(id, blob)` — khi khách bấm "Lưu tiếng" (sau khi tiếng đã vào IndexedDB `kh_tieng_nhac`) | `TQDKhung.luuTieng({ id, du_lieu })` | `id` = id tiếng của `tiengNhac.js` (`^[A-Za-z0-9_-]{1,40}$`); `du_lieu` = base64 của blob MediaRecorder (chuỗi base64 ≤ 2 MB — `iphone.js` chặn trước khi gửi) → `{ am_thanh: "tqd_tieng_<id>.caf", giay }` | `LOI` (sai id / quá cỡ / quá 10 tiếng) · `KHONG_HO_TRO` (không đọc được âm thanh). `iphone.js` hẹn 20 giây → `HET_GIO`. `am_thanh` khác `tqd_tieng_<id>.caf` → `LOI`. Lỗi → App bỏ bản trong IndexedDB, báo khách (mục `tieng.loiMay`), việc giữ Chuông của App |
| 17 | `xoaTiengNhac(id?)` — khách xoá một tiếng (có `id`); Đăng xuất / khách khác đăng nhập / "Xoá toàn bộ dữ liệu Kế hoạch" (không `id` — cùng chỗ `tiengNhac.xoaKhoTieng` mà `luuMay.js` gọi) | `TQDKhung.xoaTieng({ id? })` | có `id` → xoá một; `{}` → xoá HẾT tiếng của App → `{ da_xoa: n }` | `LOI` |
| 4 (mở rộng) | `dongBoNhacMay(dsNhac)` | như 2.1 | mỗi nhắc thêm `am_thanh?` (tên từ hàm 16) → `sound: am_thanh` của `LocalNotifications.schedule`; `luc` nhận thêm `"YYYY-MM-DDTHH:mm:ss"` (→ `schedule.at` có giây); `lap` nhận thêm `giay?` (0–59 → `schedule.on.second`) | như 2.1. `am_thanh` sai dạng → bỏ `sound` (nhắc vẫn đặt); `giay` ngoài 0–59 → bỏ nhắc |

- **Khung:** đổi tiếng sang chuông thông báo (Library/Sounds, caf), cắt ≤ 29 giây (App web ghi ≤ 25 giây nên không cắt thực tế). Tệp chuông không còn (máy mới, đã xoá) → chuông mặc định, không lỗi.
  Khung KHÔNG giữ tên / nội dung việc; tiếng chỉ trên máy (Chính sách bản 3 Điều 4, 9 — không đổi chính sách).
- **App web (KH-IOS-GHIAM):** khối ghi âm trong App iPhone hiện khi `cau_noi >= 3` VÀ công tắc /admin `hien.ip.ghiAm` (mặc định BẬT; tắt → App iPhone ẩn ghi âm và nhắc bằng chuông thường, web không đổi).
  Việc có tiếng + quyền nhắc → `nhacMay.dsNhacMay(…, { tieng: true })` gửi `lan` nhắc (1–3) cách 30 giây: lần 1 `luc` như cũ (`…THH:mm`), lần 2 `…THH:mm:30`, lần 3 phút kế `…THH:(mm+1):00`;
  mỗi nhắc `am_thanh`; vẫn ≤ 60 nhắc tổng (cắt nhắc xa nhất). App gửi MỌI nhắc bằng `luc` (mục 2.1 — việc lặp đã trải thành từng lần), nên `lap.giay` là khả năng của hàm 4, App hiện chưa dùng.
  Ngoài khung / khung v1–v2: không gọi hàm 16 / 17, nhắc không `am_thanh`, không giây, không lặp — y hệt v2.
- **App web thôi phát tiếng trong trang (KH-IOS-NHO, chủ quán chọn 12.12 13:40 "chỉ iPhone kêu"):** khi App đang mở và tới mốc nhắc, dải nhắc vẫn hiện, nhưng App web KHÔNG tự phát tiếng nếu khung đã nhận đặt MỌI lần kêu của mốc đó bằng đúng tiếng đó (hàm 4 trả thành công — `iphone.nhacDaDatCoTieng`, `nhacMay.phatTrongTrang`). Không chắc (chưa có quyền, đồng bộ lỗi, mốc đã bị thay) → App vẫn phát (thà kêu đôi còn hơn câm). Khung KHÔNG đặt `LocalNotifications.presentationOptions` → nhắc cục bộ khi App mở vẫn kêu (chat iPhone xác nhận 12.12 18:45).

## 2d. Các hàm — v4 (khung FACEID-1: đăng nhập bằng Face ID / vân tay; App web chỉ gọi khi `cau_noi >= 4` VÀ hàm 1 trả `passkey: true` — `khungPasskey()`)
Vì sao cần khung: trang trong App chạy ở `capacitor://localhost`, iPhone không cho trang đó dùng khoá của `tuquyduong.com`; khung tự giữ khoá.
**Từ FACEID-3 (chủ quán 27.12 03:39):** gạt là quét ngay — khoá nằm trong chip bảo mật của iPhone (Secure Enclave), không qua hộp "Lưu mã khoá?" của Apple; tên hàm, tham số, dạng trả về, mã lỗi KHÔNG đổi.
Có câu xin quyền `NSFaceIDUsageDescription` (chủ quán duyệt chữ). Bản dựng 29 trở về trước dùng hộp của Apple (`AuthenticationServices`).

| # | App web gọi (`iphone.js`) | Khung | Tham số → trả về | Lỗi / ghi chú |
|---|---|---|---|---|
| 1 (mở rộng) | `thongTinKhung()` | `TQDKhung.thongTin()` | thêm `passkey: bool` — iPhone có chip bảo mật và đã đặt mã khoá màn hình (bản dựng ≤ 29: iOS 16+) | Khung cũ không có trường → coi là false (App ẩn hết nút) |
| 18 | `taoPasskey(tuyChon)` — khách gạt BẬT / bấm Bật ở bảng mời | `TQDKhung.taoPasskey({ tuy_chon })` | `tuy_chon` = nguyên `tuy_chon` của `POST /passkey/dang-ky/bat-dau` → `{ credential }` = `RegistrationResponseJSON` (gửi nguyên làm `tra_loi`) | `HUY` · `DA_CO` · `KHONG_HO_TRO` · `LOI` |
| 19 | `dungPasskey(tuyChon)` — khách bấm "Đăng nhập bằng Face ID / vân tay" | `TQDKhung.dungPasskey({ tuy_chon })` | `tuy_chon` của `POST /dang-nhap/passkey/bat-dau`, App web thêm `allowCredentials` = khoá máy đang nhớ (không có → khung dùng khoá mới nhất trên máy) → `{ assertion }` = `AuthenticationResponseJSON` | `HUY` · `KHONG_HO_TRO` · `LOI` |

- Khung chỉ nhận `rp.id` / `rpId` = `tuquyduong.com` (khác → `LOI`); một lúc MỘT hộp (đang mở mà gọi nữa → `LOI`). Trường nhị phân là base64url không đệm.
- Khung giữ khoá trong máy (≤ 5, không sao lưu, không iCloud; máy khác không dùng được), không ghi nhật ký nội dung khoá; không gọi POS. `DA_CO` = máy còn khoá mà khách đã đăng ký. Hàm 19 trả `KHONG_HO_TRO` khi máy không còn khoá được nêu → App web quên dấu máy, ẩn nút.

## 3. Mã lỗi chung (`{ loi: '<MÃ>' }`)
| Mã | Nghĩa |
|---|---|
| `KHONG_CO_PLUGIN` | Trong khung nhưng thiếu plugin / hàm (khung cũ hơn hợp đồng) |
| `TU_CHOI` | Khách từ chối / đã tắt quyền của App (nhắc việc, vị trí) |
| `HET_GIO` | Hết giờ chờ (vị trí: 15 s plugin, 16 s `iphone.js`) |
| `KHONG_HO_TRO` | Máy không làm được (tắt Dịch vụ định vị cả máy) |
| `URL_LA` | `moNgoai` nhận địa chỉ ngoài danh sách cho phép |
| `HUY` | Khách đóng bảng (Ví / Chia sẻ) không làm gì (v2) |
| `LOI_TAI` | Tải thẻ Ví hỏng (POS ≠ 200 → kèm `ma`, hoặc tệp không phải thẻ) (v2) |
| `DA_CO` | Máy đã có khoá của khách này (hàm 18, v4) → App web xác nhận bằng khoá sẵn có |
| `LOI` | Lỗi khác của khung |

## 4. Khung lo, App web KHÔNG gọi
- Màn khởi động, thanh trạng thái, tự tải + kiểm chữ ký gói web, quay về gói trước (hàm 2).
- **Không bật CapacitorHttp** (thư 16:25 mục 3.2): App web gọi `fetch` như trên web (giữ `AbortController` của báo giá). Nguồn trang trong khung là `capacitor://localhost`
  → POS thêm nguồn này vào CORS của `/api/kh` + `/api/nd` (cùng PR XOA-TK-1, gộp tối 06.12). Thiếu CORS thì nội dung `/api/nd` không tải → App hiện chữ mặc định.
- Vùng tai thỏ / thanh dưới: App web dùng `env(safe-area-inset-*)` ở CSS chung (KH-IOS-WEB-1).

## 5. App web tự lo khi `trongAppIphone()` (KH-IOS-WEB-1, không phải hàm khung)
- Không đăng ký `sw.js` (`src/dangKySW.js`); ẩn `/admin`; ẩn thẻ / hướng dẫn "Thêm vào Màn hình chính" (KH-CAI-1).
- Link ngoài (`tel:`, Zalo, bản đồ, ngân hàng) đi qua hàm 6 thay cho `<a href>` mở trong khung.

## 6. v2 đã chốt (mục 2b) — bảng hẹn cũ thay bằng bản chốt của IOS-5 / IOS-6
- Tăng `PHIEN_BAN` lên 2 cùng lúc khung v2 (TestFlight bản 9) — App chưa lên App Store nên không có khách dùng khung v1; chat iPhone nâng `KHUNG_CAU_NOI` của goi.yml lên 2 TRƯỚC khi gói web `cau_noi: 2` phát (BAN_GIAO_CHAT_IOS_10122026). Phòng khung cũ còn sót: App web vẫn chỉ gọi hàm v2 khi `thongTinKhung().cau_noi >= 2`.
- Hai công tắc "Đơn hàng" / "Ưu đãi & tin mới" (quyết định 08.12) dùng CHUNG một mã APNs hàm 9 — khung không phân biệt loại tin (TRA_LOI_IOS_GUI_POS_APPKH_10122026). Phần App làm khi POS gộp THONG-BAO-KM-1.

## 7. Thử (kho iPhone trên TestFlight; App KH bằng bài thử giả `window.Capacitor`)
- App KH: ca thuần cho từng hàm với `window.Capacitor` giả (trả đúng / ném lỗi / thiếu plugin / hết giờ) + ngoài khung `{ bo_qua: true }`; K12 / K12b; so ảnh web trước / sau y hệt.
- Kho iPhone: mỗi hàm 1–8, 13 trên máy thật; "Lấy vị trí" → một hộp hỏi đúng câu → lấy được (≤ 100 m) · từ chối → về ô chữ, không hỏi lại · tắt định vị máy → `KHONG_HO_TRO`;
  gói web mới không gọi hàm 2 → quay về gói trước; `cau_noi.json` = 2 → khung không nhận.

<!-- HOP_DONG_CAU_NOI_MAY_DOC -->
```json
{
  "phien_ban": 3,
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
    { "so": 13, "ten": "layViTri", "goi": [["Geolocation", "checkPermissions"], ["Geolocation", "requestPermissions"], ["Geolocation", "getCurrentPosition"]] },
    { "so": 9, "ten": "quyenThongBaoMay", "goi": [["PushNotifications", "checkPermissions"]] },
    { "so": 9, "ten": "dangKyThongBao", "goi": [["PushNotifications", "checkPermissions"], ["PushNotifications", "requestPermissions"], ["PushNotifications", "register"]], "nghe": [["PushNotifications", "registration"], ["PushNotifications", "registrationError"]] },
    { "so": 10, "ten": "khiChamThongBao", "nghe": [["PushNotifications", "pushNotificationActionPerformed"]] },
    { "so": 11, "ten": "themTheVi", "goi": [["TQDKhung", "themTheVi"]] },
    { "so": 12, "ten": "luuTep", "goi": [["TQDKhung", "luuTep"]] },
    { "so": 14, "ten": "moCaiDatApp", "goi": [["TQDKhung", "moCaiDat"]] },
    { "so": 15, "ten": "xinDanhGiaApp", "goi": [["TQDKhung", "xinDanhGia"]] },
    { "so": 16, "ten": "luuTiengNhac", "tu_ban": 3, "goi": [["TQDKhung", "luuTieng"]] },
    { "so": 17, "ten": "xoaTiengNhac", "tu_ban": 3, "goi": [["TQDKhung", "xoaTieng"]] },
    { "so": 18, "ten": "taoPasskey", "tu_ban": 4, "goi": [["TQDKhung", "taoPasskey"]] },
    { "so": 19, "ten": "dungPasskey", "tu_ban": 4, "goi": [["TQDKhung", "dungPasskey"]] }
  ],
  "ma_loi": ["KHONG_CO_PLUGIN", "TU_CHOI", "HET_GIO", "KHONG_HO_TRO", "URL_LA", "LOI", "HUY", "LOI_TAI", "DA_CO"]
}
```

## Nhật ký
- v1 · 01.12.2026 · chat App KH viết từ danh sách hàm khung của chat iPhone (bản 16:25): hàm 1–8 + 13 (vị trí, câu xin quyền chủ quán chốt 16:20); bỏ CapacitorHttp (CORS
  `capacitor://localhost` ở POS); 9–12 hẹn v2. Vào kho bằng commit script của chat khi mở KH-IOS-WEB-1 (cùng K12 / K12b).
- v1 (ghi chú, không đổi số) · 04.12.2026 · thư chat iPhone `YEU_CAU_IOS_GUI_APPKH_04122026b`: mục 2 hàm 13 — Info.plist có thêm khoá Always cùng câu (ITMS-90683); hành vi App không đổi, không đổi hàm / mã lỗi nên PHIEN_BAN giữ 1. Chính sách riêng tư v1 không đổi (Điều 2.3, Điều 9).
- v2 · 10.12.2026 · chat App KH (KH-TB-IOS) chép bản chốt của chat iPhone: hàm 9a, 9, 10, 11, 12 (`TQDKhung.luuTep` thay Filesystem + Share — IOS-6), 14 (`TQDKhung.moCaiDat`), 15 (`TQDKhung.xinDanhGia`); mã lỗi `HUY`, `LOI_TAI`. App web chỉ gọi hàm v2 khi khung báo `cau_noi >= 2`. Gộp main 10.12 19:20 (TestFlight bản dựng 21 — chat iPhone 10.12b).
- v3 (mục 2c) · 11.12.2026 · chat App KH (KH-IOS-GHIAM) chép đề xuất của chat iPhone (`YEU_CAU_IOS_GUI_APPKH_11122026` mục 1): hàm 16 `TQDKhung.luuTieng`, 17 `TQDKhung.xoaTieng`, hàm 4 thêm `am_thanh` (→ `sound`), `luc` có giây, `lap.giay`. Khối máy đọc có 16 / 17 (`"tu_ban": 3`) để K12b cho `iphone.js` gọi; App chỉ gọi khi khung báo `cau_noi >= 3`. `PHIEN_BAN` vẫn 2 tới khi chat iPhone báo đã gộp IOS-9 + `KHUNG_CAU_NOI = 3` → commit gộp đổi bốn chỗ 2 → 3 (mục 1).
- v3 · 12.12.2026 · KH-CAU-NOI-3: tăng số 2 → 3 (bốn chỗ) sau thư chat iPhone 18:45 (IOS-9 gộp, KHUNG_CAU_NOI = 3); mục 2c thêm dòng App web thôi phát tiếng trong trang (KH-IOS-NHO). Không đổi hàm / mã lỗi.
- v4 (mục 2d) · 25.12.2026 · chat Face ID (KH-FACEID-1, chủ quán duyệt 25.12 17:20): hàm 18 `TQDKhung.taoPasskey`, 19 `TQDKhung.dungPasskey`, hàm 1 thêm `passkey`, mã lỗi `DA_CO`. Khối máy đọc có 18 / 19 (`"tu_ban": 4`);
  App web chỉ gọi khi khung báo `cau_noi >= 4` và `passkey: true`. `PHIEN_BAN` vẫn 3 tới khi TestFlight khung v4 lên + `KHUNG_CAU_NOI = 4` → commit riêng đổi bốn chỗ 3 → 4 (mục 1) — tăng sớm thì bản dựng 28 thôi nhận gói tự cập nhật.
