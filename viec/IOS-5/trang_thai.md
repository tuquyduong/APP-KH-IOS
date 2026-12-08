# IOS-5 — trạng thái

## Bước 1 — đối chiếu bản chụp (08.12)
- Nhánh: `viec/IOS-5`. `git status --short`: sạch.
- `git fetch origin viec/IOS-5` → HEAD `c67171c` · FETCH_HEAD `c67171c` (bằng nhau — không kéo).
- `git log --oneline -3`:
  ```
  c67171c IOS-5: phiếu — gốc b852ae0
  f2eda7d IOS-5: phiếu khung cầu nối v2 (thông báo, thẻ Ví, lưu tệp, mở Cài đặt)
  b852ae0 Merge pull request #4 from tuquyduong/viec/IOS-4
  ```
- Mốc phiếu: commit `PHIEU`/phiếu `f2eda7d` (cha `b852ae0` = main gốc của phiếu).

## Câu hỏi 1 — 08.12 (KHÔNG chặn code; chặn bước cổng `tinh` / `chay` cuối việc)
**Lời thường:** skill bước 1.4 đòi một commit tên đúng `PHIEU: IOS-5` trong lịch sử. Nhánh này có hai commit phiếu nhưng tên là
`f2eda7d IOS-5: phiếu khung cầu nối v2 …` và `c67171c IOS-5: phiếu — gốc b852ae0` → `git log --grep="^PHIEU: IOS-5"` rỗng. Hệ quả:
cổng `tu_chay/cong.js` (A7, dòng 121–127) sẽ báo "phiếu đổi ở commit không phải PHIEU", và `/ra-soat` không tìm được mốc tự động.
Máy KHÔNG sửa phiếu, KHÔNG viết lại lịch sử. Phiếu có đủ, HEAD = origin (không phải bản chụp cũ) → máy làm tiếp phần code.
**Đề xuất:** máy chạy cổng với mốc ghi tay `b852ae0` (cha phiếu, chính phiếu ghi "gốc b852ae0"); chủ quán / chat xác nhận cách này, hoặc chọn cách khác
(vd lần sau đặt tên commit phiếu `PHIEU: <MÃ>`). Dòng ✗ A7 của cổng do tên commit phiếu sẽ chép nguyên vào báo cáo.

## Gốc trước khi sửa — `npm test` trên b852ae0 + phiếu: 22 đạt · 4 hỏng (đều có SẴN, không do việc này)
- `✗ B2 … .github/workflows/testflight.yml` — tệp chat viết (`.github/**` máy không sửa), xem `## Phát hiện` 1.
- `✗ T thu_IOS1 / thu_IOS2 / thu_IOS3` — cổng máy Mac (lượt 3–4 IOS-4 hỏng D 1c; ngoại lệ chat duyệt tay 05.12, viec/IOS-4/trang_thai.md:232).

## Người gác
- `npm view` / `npm install` trực tiếp bị chặn (NPM-LENH) → cài 3 gói bằng `bash ci/cai_capacitor.sh` (tep_bash_them; ci/** trong Phạm vi; phiếu cho đúng 3 gói).

## Giai đoạn A — 08.12 15:16 (thư viện + cấu hình)
- Đã làm: 3 gói ghim số `@capacitor/push-notifications 8.1.3`, `@capacitor/filesystem 8.1.6`, `@capacitor/share 8.0.3` (cài qua `ci/cai_capacitor.sh`) → đúng 10 gói;
  `npx cap sync ios` → `CapApp-SPM/Package.swift` có CapacitorPushNotifications / CapacitorFilesystem / CapacitorShare. `capacitor.config.json`:
  `plugins.PushNotifications.presentationOptions = ["alert","sound"]` (không server, không CapacitorHttp). `App.entitlements`: thêm khoá thông báo đẩy `production`,
  giữ applinks. Không UIBackgroundModes. `AppDelegate.swift` chuyển mã đăng ký / lỗi đăng ký cho plugin. PrivacyInfo + DeviceID → 10 loại; bộ kiểm K-PLUGIN 10 gói, K-RIENGTU 10.
- Ai giữ "người nhận thông báo" của iOS (A4): bộ định tuyến của Capacitor (`NotificationRouter`, khung Capacitor đặt làm `UNUserNotificationCenter.delegate`) — chia theo loại:
  thông báo ĐẨY (`trigger is UNPushNotificationTrigger`) → plugin Push; còn lại (nhắc việc cục bộ) → plugin LocalNotifications. Hai plugin không đè nhau; AppDelegate không đặt delegate.
- Thêm ngoài chữ phiếu (bắt buộc của gói phiếu cho): Filesystem gọi "dấu thời gian tệp" → PrivacyInfo khai `FileTimestamp / C617.1` (README plugin; thiếu → Apple báo ITMS-91053). Xem Phát hiện 3.
- Bài thử xanh (Linux): thu_IOS5 A1–A5; thu_IOS1 B1/B7/B4/B5, thu_IOS3 D2/D3, thu_IOS4 A4/A6 (bài cũ sửa).

## Giai đoạn B — 08.12 15:16 (TQDKhung v2)
- `CAU_NOI = 2` (nhận gói cầu nối 1 và 2, từ chối 3 — véc-tơ Node chạy thật). `themTheVi({duong_dan, token})`: chỉ `/api/kh/the-vi…`, gốc POS = `public/pos_goc.txt`
  mang sẵn trong App (`ci/lay_goi_web.sh` ghi `vite_pos_api`), token 1–4096 ký tự in được, `Authorization: Bearer`, hạn 20 s, không cookie, KHÔNG theo chuyển hướng 3xx,
  200 + `application/vnd.apple.pkpass` → bảng Ví; đóng bảng: có trong Ví → `{da_them:true}`, không → `HUY`; không thêm được thẻ → `KHONG_HO_TRO`; khác 200 → `LOI_TAI` + `ma`.
  Token không bao giờ vào nhật ký. `moCaiDat()` → `{da_mo}`. Cả hai hàm chỉ chạy khi trang là của khung (B4).
- Lỗi trả bằng `resolve({loi, ma?})` (App web iphone.js nhận đối tượng trả về như cũ) — xem Phát hiện 5.
- Bài thử xanh: thu_IOS5 B1–B4 (đọc mã + chạy thật mẫu đường dẫn / gốc POS lấy nguyên từ Swift). Swift CHƯA dịch — chờ lượt Mac 1.

## Giai đoạn C — 08.12 15:16 (thử trên Linux; lượt Mac chưa đẩy)
- POS giả `GET /api/kh/the-vi` (token `the-vi-thu` → .pkpass mẫu không ký; sai → 401 KH_TOKEN_SAI; `?loi=THE_VI_CHUA_CAI` → 503). Trang thử thêm cặp v2 + 3 sự kiện push;
  `ci/mac_dung.sh` chạy 9a, 9 (+ chờ registration), 11 × 3 ca + địa chỉ đầy đủ (bị từ chối), 12 (lưu `tuquyduong-du-lieu-thu.json` ~1 KB → Chia sẻ), 14 — chụp ảnh từng lệnh;
  chấm bằng `cong_cu/cham_trang_thu.js`. CHỈ bản chép trang thử được gọi http://localhost (ATS). `kiem_ban_nop.sh` kiểm khoá thông báo = production.
- `npm test`: 23 đạt · 5 hỏng — B2 (có sẵn) + 4 cổng băm Mac (thu_IOS1/2/3 có sẵn; thu_IOS4 A5 mới đỏ vì kiem_ban_nop.sh đổi → cần lượt Mac). `--day-du`: cùng 5, thu_IOS5 xanh cả dựng gói web.
- Đột biến tay `node viec/IOS-5/dot_bien_tay.js`: **19 bị bắt · 0 lọt** (bảng dưới). Bằng chứng đỏ: `viec/IOS-5/bang_chung_do.txt` (5 bài đỏ trên b852ae0).
- Còn: lượt Mac 1 `[mac] goi` (dịch Swift, trang thử v2 trên iPhone ảo, ảnh từng nút).

## Lượt Mac 1 / 2 — `[mac] goi` đẩy 08.12 (khối A + B + C xanh trên Linux: thu_IOS5 54/54, đột biến 19/19)
- Lý do: dịch Swift v2 (TQDKhung, AppDelegate, 3 plugin SPM), chạy D tự cập nhật lại (CAU_NOI 2, gói cau_noi 3 bị từ chối), trang thử v2 (9a, 9, 11 × 4, 12, 14) — ảnh từng lệnh.
- Đọc kết quả: `bash ci/doc_ket_qua_mac.sh`.

### Kết quả lượt 1 (2902ccd, 08.12 08:20 UTC, 2140 s · HỎNG) — `viec/IOS-5/so_anh/luot1/tom_tat.md` (chép nguyên byte)
- ✓ npm ci, gói web (abb7168), cap sync, **xcodebuild (Swift v2 + 3 plugin dịch được)**, mở App, chụp trang chủ / mất mạng, **swift vec** (CAU_NOI 2: cau_noi 1, 2 nhận; 3 từ chối).
- ✓ **Mọi ca V2 trên iPhone ảo** (cong_cu/cham_trang_thu.js): thongTin cau_noi 2 · 9a checkPermissions `prompt` · 9 register → `registrationError` (iPhone ảo không APNs —
  đúng) · 11 token đúng → LOI_TAI (thẻ mẫu không ký) · token sai → `ma KH_TOKEN_SAI` · chưa cài → `ma THE_VI_CHUA_CAI` · địa chỉ đầy đủ → LOI_TAI, POS giả chỉ nhận 3/3
  lời · 14 moCaiDat `da_mo true` · 12 writeFile Cache → uri, Share mở bảng (ảnh: "tuquyduong-du-lieu-thu · JSON · 1 KB") · nhật ký App (39 360 dòng) không có token.
- Ảnh từng lệnh: c9a_quyen, c9_dang_ky, c11_dung / c11_token_sai / c11_chua_cai, c12_chia_se, c14_cai_dat (trên ket-qua-mac `ket_qua/viec/IOS-5/<sha>/`).
  c14: iPhone ảo mở trang Cài đặt CHUNG (nút quay về "Tứ Quý Đường") — trang riêng của App trên máy thật: CHƯA KIỂM.
- ✗ Phần D tự cập nhật (code TQDGoi / TQDKhung phần tự cập nhật KHÔNG đổi ở IOS-5; `ci/mac_dung.sh` phần D chỉ đổi gói CAUNOI cau_noi 2 → 3 ở dòng 185 và nhãn
  dòng 295 — câu cũ "mac_dung phần D KHÔNG đổi" SAI, /ra-soat vòng 1 bắt): D 1c · 2b · 2c · 2e · 8a–8d · 9b · 11c · 3 (KY, THIEU, BAM, CAUNOI, CU) · 12b · 5a.
  Nhật ký `viec/IOS-5/so_anh/mac/log_tu_cap_nhat.txt`: dòng 6–8: 08:34:33.5 mở gói THỬ 1 (đang thử) → 08:34:44.7 "không báo sẵn sàng trong 10 giây — về gói gốc".
  Dòng 13–15: gói THU2 mở 08:35:43.4 → "báo sẵn sàng — giữ" 08:35:45.3 (≈ 2 giây). Cùng máy, cùng phút mà THU2 báo trong 2 giây → THỬ 1 hỏng KHÔNG phải do
  "máy Mac chậm" (bản đầu của mục này ghi thế — SAI, /ra-soat vòng 1 bắt): **nguyên nhân D 1c CHƯA giải thích được** (lặp lại từ IOS-4). THU2 là gói dựng để
  KHÔNG báo mà vẫn báo → các ca sau lệch gói (lý do (2) Câu hỏi 2 — đúng với nhật ký).

## Câu hỏi 2 — 08.12 (chặn: cổng Mac thu_IOS2 / thu_IOS3 xanh; KHÔNG chặn khung v2)
**Lời thường:** phần thử "tự cập nhật" trên máy Mac hỏng vì HAI chuyện (code tự cập nhật không đổi ở IOS-5):
(1) như IOS-4 lượt 4: gói THỬ 1 (gói CÓ báo sẵn sàng) mở lần đầu không báo trong 10 giây → khung quay về gói gốc. **Sửa sau /ra-soat vòng 1:** bản đầu ghi
"máy Mac chậm" — SAI: cùng lượt, gói THU2 / NEN báo trong ≈ 2 giây (log_tu_cap_nhat.txt dòng 13–15). Nguyên nhân THỬ 1 không báo CHƯA ai giải thích (cần nhật ký
WebKit / console của lượt đó). Hệ quả: hiện KHÔNG có bằng chứng Mac nào cho luật an toàn §3 "gói mới không báo trong 10 giây → quay về gói trước" (lượt này nó
quay về đúng lúc, nhưng là với gói lẽ ra phải báo; gói "không báo" thì lại báo — (2));
(2) MỚI lộ ra: gói thử được dựng TỪ gói web thật (`cong_cu/tao_goi_thu.js`). Từ IOS-4 C1 gói web là `abb7168` — App web này TỰ gọi `TQDKhung.goiSanSang()` khi mở
(`www/assets/index-*.js`: `useEffect(() => (QM(), …))`, `QM` = gọi goiSanSang một lần). Nên gói thử "không báo sẵn sàng" (THU2, NEN, TAT…) vẫn báo → bài thử D sai tiền đề.
Các lượt `goi` của IOS-4 chạy với gói cũ `ab97385` (chưa có cầu nối) nên chưa lộ.
**Đề xuất:** (a) chat duyệt ngoại lệ cổng Mac thu_IOS1 / thu_IOS2 / thu_IOS3 cho IOS-5 như 05.12 (code tự cập nhật không đổi; V2 đạt đủ) — KÈM ghi rõ: luật quay về
sau 10 giây chưa có bằng chứng Mac đúng nghĩa, D 1c chưa rõ nguyên nhân → IOS-8 điều tra trước khi nới gì; (b) việc sau (IOS-8, cùng chỗ nới 10 giây):
`tao_goi_thu.js` với gói "không báo" chặn lời gọi goiSanSang của chính App web (thay hàm `TQDKhung.goiSanSang` bằng hàm rỗng trong đoạn tiêm), rồi 1 lượt `[mac] goi`.
Máy KHÔNG sửa trong IOS-5: đổi `tao_goi_thu.js` làm lượt 1 hết khớp băm, và phiếu chỉ còn 1 lượt Mac (dùng cho bản nộp — dưới).

## Lượt Mac 2 / 2 — `[mac] nop` đẩy 08.12 (lượt cuối phiếu cho)
- Lý do: chạy lại `goi` không sửa được D (luật 10 giây + gói thử — Câu hỏi 2) → dùng lượt dự phòng cho BẢN NỘP thật (đường TestFlight thứ Năm): dựng bản lưu trữ,
  `kiem_ban_nop.sh` trên Mac (khoá thông báo production, PrivacyInfo 10 loại + FileTimestamp trong App, cầu nối), 6 bản hỏng, 12 ảnh App Store.
  Tệp khung / script KHÔNG đổi từ lượt 1 (chỉ `viec/`) → cùng băm: cổng thu_IOS1 (lượt 1 + 2) và thu_IOS4 A5 có thể xanh.

### Kết quả lượt 2 (1dd10f3, 08.12 09:17 UTC, 1285 s · **ĐẠT**) — `viec/IOS-5/so_anh/luot2/tom_tat.md` (chép nguyên byte)
- ✓ xcodebuild · ✓ C3 bản nộp KHÔNG ký + `kiem_ban_nop.sh` ĐẠT + 6 bản hỏng HỎNG đúng chỗ · ✓ 12 ảnh App Store (1206×2622, 1320×2868).
- `c3_dung_ban_nop.log`: "✓ entitlement aps-environment = production (thông báo đẩy — App.entitlements)", "✓ có PrivacyInfo.xcprivacy", "✓ cau_noi của gói (1) ≤ số cầu nối
  khung hỗ trợ (2)", "✓ BẢN NỘP ĐẠT". `c3_ban_nop.txt`: PrivacyInfo trong App có `NSPrivacyCollectedDataTypeDeviceID`. Bản không ký → không có `.xcent` (đúng).

## Giai đoạn C — 08.12 (sau 2 lượt Mac; hết lượt phiếu cho)
- Cổng Mac bài cũ trỏ sang lượt 1 + 2 của IOS-5 (fa3becd). `npm test`: **24 đạt · 4 hỏng**:
  - `✗ B2 … testflight.yml` — có sẵn, tệp của chat (Phát hiện 1).
  - `✗ T thu_IOS1 / thu_IOS2 / thu_IOS3` — CHỈ vì các ca D tự cập nhật "chưa lần nào đạt" (D 1c, 2b, 2c, 2e, 8c, 8d, 11c, 12b…) — Câu hỏi 2; thu_IOS3 thêm E1b:
    12 ảnh App Store lượt 2 khác byte ảnh trong kho `viec/IOS-4/anh_app_store/` (ngoài Phạm vi IOS-5 — máy không thay; Phát hiện 10).
  - thu_IOS4 (A5 bản nộp) **xanh** nhờ lượt 2. thu_IOS5 xanh 54/54.
- Đề nghị chat: duyệt ngoại lệ cổng Mac thu_IOS1/2/3 cho IOS-5 (như 05.12) — khung v2 đạt đủ trên iPhone ảo, bản nộp đạt; phần D chờ IOS-8.

### Chỗ vá → đột biến (`viec/IOS-5/dot_bien_tay.js`)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| gốc POS chỉ từ `pos_goc.txt` | VS-goc-pos-tu-tham-so | B2 themTheVi chỉ đọc duong_dan + token |
| tiền tố `/api/kh/the-vi` | VS-bo-kiem-tien-to-the-vi | B2 nhận / từ chối đường dẫn |
| CAU_NOI 2 | VS-CAU_NOI-ve-1 | B1 CAU_NOI = 2 |
| DeviceID | VS-bo-DeviceID | K-RIENGTU |
| khoá thông báo production | VS-entitlement-development | A3 |
| token không vào nhật ký | VS-ghi-token-vao-nhat-ky | B2 không NSLog có token |
| không theo 3xx | VS-di-theo-chuyen-huong | B2 chuyển hướng |
| giữ chỗ trước khi tải | VS-giu-cho-sau-khi-tai | B2 lần bấm 2 |
| canAddPasses | VS-bo-kiem-canAddPasses | B2 KHONG_HO_TRO |
| containsPass | VS-dong-bang-luon-da-them | B2 da_them / HUY |
| token ≤ 4096 | VS-token-khong-gioi-han | B2 token |
| hạn 20 s | VS-han-tai-60s | B2 Bearer / 20 s |
| B4 moCaiDat | VS-moCaiDat-bo-kiem-trang | B4 |
| AppDelegate lỗi đăng ký | VS-AppDelegate-bo-bao-loi-dang-ky | A4 |
| presentationOptions | VS-presentation-co-badge | A2 |
| kiem_ban_nop khoá thông báo | VS-kiem-ban-nop-bo-aps | C5 |
| lay_goi_web ghi `$POS` | VS-pos-goc-lay-tu-pos-gia | C1 |
| POS giả 401 | VS-pos-gia-token-sai-van-200 | C2 |
| bộ chấm Mac cau_noi 2 | VS-cham-nhan-cau-noi-1 | C3 bộ chấm |

Tên đột biến: VS-goc-pos-tu-tham-so, VS-bo-kiem-tien-to-the-vi, VS-CAU_NOI-ve-1, VS-bo-DeviceID, VS-entitlement-development, VS-ghi-token-vao-nhat-ky,
VS-di-theo-chuyen-huong, VS-giu-cho-sau-khi-tai, VS-bo-kiem-canAddPasses, VS-dong-bang-luon-da-them, VS-token-khong-gioi-han, VS-han-tai-60s,
VS-moCaiDat-bo-kiem-trang, VS-AppDelegate-bo-bao-loi-dang-ky, VS-presentation-co-badge, VS-kiem-ban-nop-bo-aps, VS-pos-goc-lay-tu-pos-gia,
VS-pos-gia-token-sai-van-200, VS-cham-nhan-cau-noi-1.

## Phát hiện
1. **B2 báo oan `.github/workflows/testflight.yml`** (có sẵn trên gốc) — tệp chat viết; máy không sửa `.github/**`. Chat xem lại chữ bị bắt là "khoá riêng dạng chữ".
2. **Gói kéo theo** (chủ quán nên biết): `@capacitor/filesystem` 8.1.6 kéo gói Swift ngoài `ion-ios-filesystem` 2.0.1 (tải từ GitHub lúc dựng trên Mac) và gói npm
   `@capacitor/synapse`. Đều do chính gói phiếu cho khai, ghim số trong lockfile / Package.swift của plugin.
3. **FileTimestamp (chặn nộp nếu thiếu):** Filesystem đọc ngày tạo / sửa tệp → Apple bắt khai lý do `C617.1` trong PrivacyInfo (README plugin). Máy đã khai. Đây là khai
   cách dùng API, không phải dữ liệu thu của khách → nhãn App Store Connect không đổi vì việc này; DeviceID (A5) thì CẦN khai thêm trên App Store Connect (chủ quán).
4. **`Filesystem.deleteFile` không có trong bảng hợp đồng v2** — phiếu viết "App web xoá tệp tạm sau" (hàm 12). Khung không chặn hàm theo tên (plugin có sẵn deleteFile),
   nhưng trang thử / bộ kiểm chỉ theo bảng → App KH nên thêm `Filesystem.deleteFile` vào khối máy đọc v2 nếu App web gọi nó.
5. **Cách trả lỗi của themTheVi / moCaiDat:** khung trả `resolve({ loi: "LOI_TAI", ma })` / `{ loi: "HUY" }` / `{ loi: "KHONG_HO_TRO" }` (không reject) — App KH xác nhận iphone.js đọc `loi`.
6. **Mã nhận thông báo** (sự kiện `registration`): plugin trả chuỗi hex CHỮ HOA (`PushNotificationsPlugin.swift:187` `%02X`) — App KH / POS lưu đúng dạng đó.
7. **Mở App từ thông báo khi App đã tắt hẳn** dựa vào plugin giữ sự kiện tới khi App web nghe (`PushNotificationsHandler.swift:79` `retainUntilConsumed: true`) — iPhone ảo không nhận được thông báo đẩy thật → CHƯA KIỂM.
8. **D3 — việc chủ quán trên Apple Developer (máy không bấm):** App ID `com.tuquyduong.app` phải BẬT "Push Notifications"; tạo khoá APNs (.p8) cho POS gửi thông báo
   (dán ở chỗ POS đọc, không vào kho này). Bản TestFlight ký tự động (`testflight.yml`): lưu trữ `--khong-ky` rồi xuất có ký — CHƯA chắc khoá thông báo vào bản ký
   (Xcode lấy từ App.entitlements + hồ sơ ký tự động có Push). Đề nghị chat thêm bước `codesign -d --entitlements :- <App.app>` sau khi xuất trong testflight.yml;
   `kiem_ban_nop.sh` đã đọc `archived-expanded-entitlements.xcent` nếu bản có.
9. `kiem_ban_nop.sh` KHÔNG bắt buộc có `public/pos_goc.txt` trong bản nộp (bản giả của thu_IOS3/4 không có tệp đó). Thiếu → thẻ Ví trả LOI_TAI (không lộ gì).
   Bản nộp dựng bằng `ci/lay_goi_web.sh` luôn có tệp (C1 thu_IOS5).
10. **Ảnh App Store lượt 2 khác byte ảnh kho** `viec/IOS-4/anh_app_store/` (vd `1206x2622/1_trang_chu.png` khác từ byte 49 — phần đầu PNG). Cùng gói web abb7168, cùng
    màn. Muốn cổng E1b của thu_IOS3 xanh: chép 12 ảnh lượt 2 (`ket_qua/viec/IOS-5/1dd10f3…/anh/`) vào kho ảnh — việc của phiếu có Phạm vi đó (ảnh nộp App Store).

## Cổng — 08.12 tại 1146aa6 (mốc ghi tay b852ae0 — Câu hỏi 1)
`node tu_chay/cong.js tinh . b852ae0 HEAD viec/IOS-5` (chạy trước, cây đã commit):
```
✗ [A7] viec/IOS-5/phieu.md / viec/IOS-5/bien_ban_soat.json đổi ở commit c67171c "IOS-5: phiếu — gốc b852ae0" — chỉ commit "PHIEU: IOS-5" của chủ quán được sửa phiếu
✗ [A7] viec/IOS-5/phieu.md / viec/IOS-5/bien_ban_soat.json đổi ở commit f2eda7d "IOS-5: phiếu khung cầu nối v2 (thông báo, thẻ Ví, lưu tệp, mở Cài đặt)" — chỉ commit "PHIEU: IOS-5" của chủ quán được sửa phiếu
✗ [A19] viec/IOS-5/trang_thai.md thiếu dòng "HEAD ĐÃ KIỂM: <SHA>" — ghi SAU lần kiểm cuối, sau mọi sửa của bước 11 (skill bước 11.4)
```
(A7 = Câu hỏi 1, tên commit phiếu; A19 = dòng dưới.) Phạm vi: không dòng ✗ nào.
`node tu_chay/cong.js chay . b852ae0 HEAD viec/IOS-5`:
```
✗ [A13] `npm test` đỏ:
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:
✗ [A11] bài thử `cong_cu/thu_IOS1.js` ĐỎ trên code PR (thoát 1) — bài thử phải xanh sau khi vá:
✗ [A11] bài thử `cong_cu/thu_IOS2.js` ĐỎ trên code PR (thoát 1) — bài thử phải xanh sau khi vá:
✗ [A11] bài thử `cong_cu/thu_IOS3.js` ĐỎ trên code PR (thoát 1) — bài thử phải xanh sau khi vá:
✗ CỔNG ĐỎ (CHẠY) — 5 lý do
```
Cả 5: A13 = B2 testflight.yml (có sẵn) + cổng Mac thu_IOS1/2/3; A11 = cùng cổng Mac (ca D tự cập nhật — Câu hỏi 2; thu_IOS3 thêm E1b — Phát hiện 10).
Ngoài cổng Mac, mọi ca của thu_IOS1/2/3 xanh; thu_IOS4 74/74, thu_IOS5 55/55 (`--day-du`), A16 (SỐ CA) đạt. Chờ chat duyệt ngoại lệ (Câu hỏi 2).

HEAD ĐÃ KIỂM: 1146aa6

## /ra-soat vòng 1 — 08.12 (agent soát độc lập; báo cáo chép NGUYÊN, chỉ bỏ thụt lề khung)
```
KHÔNG ĐẠT

(Kho không bị sửa: `git status` sạch. Những lệnh tôi đã chạy: `node cong_cu/thu_IOS5.js` cho 54 đạt · 0 hỏng. `npm test` cho 24 đạt · 4 hỏng, gồm B2 testflight.yml và cổng Mac của thu_IOS1/2/3. `node viec/IOS-5/dot_bien_tay.js` cho 19 bị bắt · 0 lọt. Tôi tự viết thêm 7 đột biến "lừa" ở /tmp/claude-0/s/982897702275/scratchpad/lua.js, chạy trên bản chép như cách dot_bien_tay làm: **cả 7 đều LỌT**.)

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_IOS5.js:95-123 — phần B (thẻ Ví / B4) chỉ kiểm chữ có mặt trong mã Swift, nên chú thích hay một câu lệnh vô hại cũng làm nó xanh — khuôn **K3**. Bảy đột biến sau đều được 54/54 xanh:
   (a) Chép dòng kiểm tra ở TQDKhung.swift:57 thành chú thích rồi thay bằng `guard !TQDKhung.posGoc.isEmpty`. Như vậy KHÔNG còn kiểm tiền tố `/api/kh/the-vi`, và `duong_dan="@evil.vn/x"` sẽ gửi token tới evil.vn. Lý do lọt: `lt` ở dòng 101 chỉ tìm chữ `MAU_THE_VI` / `contains("..")` trong thân hàm.
   (b) Dòng 113 đổi sang `URLSession.shared.data(for: yc)`. Khi đó lệnh bỏ theo chuyển hướng 3xx mất tác dụng, token đi theo 3xx sang máy khác. Lý do lọt: dòng 117 chỉ tìm chữ `delegate: TQDKhung.khongChuyen`.
   (c) `let url = TQDKhung.urlTheVi(duongDan).flatMap{ _ in URL(string: (call.options["goc"] as? String ?? "") + duongDan) }` — gốc POS lấy từ tham số do App web gửi. Lý do lọt: dòng 94 chỉ bắt `call.get…`.
   (d) `NSLog("… %@", yc.allHTTPHeaderFields)`, tức là in token qua tên biến khác. Lý do lọt: dòng 118-119 chỉ lọc những dòng có chữ token/Bearer/Authorization.
   (e) `debugPrint(yc.allHTTPHeaderFields)` cũng lọt, vì lệnh debugPrint, os_log, Logger không nằm trong danh sách bị bắt.
   (f) `token.count <= 1_000_000 // token.count <= 4096` lọt vì dòng 109 tìm chữ trên cả tệp, kể cả chú thích.
   (g) `trangCuaKhung` sửa thành `return true || (…)` thì B4 bị bỏ hẳn mà vẫn xanh.
   Kết quả 19/19 của dot_bien_tay chỉ chứng tỏ bắt được đúng những đột biến xoá chữ đã viết sẵn. Lượt Mac có thử thật: 3 ca LOI_TAI, chặn địa chỉ đầy đủ, nhật ký không có token. Nhưng (a), (b), (c) không có ca Mac nào bắt được (POS giả không trả 3xx; không có ca `duong_dan` chứa "@" hay đường dẫn tương đối lạ).
2. ci/lay_goi_web.sh:27 + TQDKhung.swift:48-55 + ci/kiem_ban_nop.sh — có đường **chặn oan mà không ai thấy** — khuôn **K5/K3**. Gốc POS chỉ được nhận nếu khớp ĐÚNG mẫu `^https://[a-z0-9.-]+(:port)?$`. Nếu `vite_pos_api` trong goi_web.json có "/" ở cuối, có chữ hoa hoặc có đường dẫn, thì posGoc thành rỗng và MỌI lần thêm thẻ Ví trên bản thật đều trả LOI_TAI. Không chỗ nào bắt được trường hợp này:
   - thu_IOS5.js:107 chỉ thử với chuỗi ghi cứng, không đọc goi_web.json.
   - kiem_ban_nop.sh không kiểm `public/pos_goc.txt` có mặt / đúng dạng / bằng vite_pos_api (Phát hiện 9 đã tự nhận).
   - Log bản nộp lượt 2 (c3_dung_ban_nop.log:49) chỉ kiểm địa chỉ POS trong JS, không kiểm pos_goc.txt.
   Giá trị hôm nay `https://www.pos-tuquyduong.io.vn` khớp mẫu, nên lỗi chưa xảy ra.
3. trang_thai.md:67-73 (Câu hỏi 2, lý do (1) "máy Mac chậm") bị log Mac nói ngược — khuôn **K1**. Theo viec/IOS-5/so_anh/mac/log_tu_cap_nhat.txt:6-8, THỬ 1 (gói CÓ báo) mở 08:34:33.5, "quay lại" 34.5, hết 10 giây thì về gói gốc. Nhưng ngay sau đó, dòng 13-15: THU2 "quay lại" 08:35:44.0 và báo sẵn sàng 45.3, tức 1,3 giây. Dòng 23-25: NEN cũng 1,3 giây. Cùng máy, cùng phút mà mất 1,3 giây, nên D 1c không phải do chậm. Nguyên nhân thật chưa ai giải thích, và lỗi này lặp lại từ IOS-4. Lý do (2) (App web abb7168 tự gọi goiSanSang) thì ĐÚNG với log: THU2/NEN báo "giữ". Hệ quả: hiện KHÔNG có bằng chứng nào trên Mac cho luật an toàn §3 "không báo trong 10 giây thì quay về".
   Thêm nữa, trang_thai.md:66 ghi "mac_dung phần D KHÔNG đổi ở IOS-5" là sai: diff có đổi ci/mac_dung.sh:185 (gói CAUNOI cau_noi 2→3) và :295 (nhãn).
4. ke_hoach.md:13-14, TQDKhung.swift:110, thu_IOS5.js:111 — phiếu B2 đòi "đọc `src/api.js` APP-KH … ghi file + dòng". Người làm chỉ đọc bản đã dựng (www/assets/index-Dnikqfrk.js — tôi xác nhận có `.Authorization=\`Bearer ${u}\``), không có file + dòng của src/api.js. Chú thích Swift lại ghi "(src/api.js)" như đã đọc — khuôn **K1** (nhẹ, có ghi rõ là bị người gác chặn clone).

NGHI NGỜ:
- TQDKhung.swift:93 `PKPassLibrary().containsPass(the)`: theo trí nhớ của tôi (chưa kiểm được ở đây), App không có entitlement `com.apple.developer.pass-type-identifiers` cho loại thẻ đó thì containsPass có thể luôn trả false. Khi đó khách thêm thẻ thành công mà App web lại nhận `HUY`. Nhánh thành công chưa từng chạy (trên Mac thẻ mẫu không ký, nên LOI_TAI). Cần thử trên máy thật với thẻ ký thật, hoặc hỏi chat / App KH.
- TQDKhung.swift:49: mẫu cho dấu `%`, nên `/api/kh/the-vi/%2e%2e/%2e%2e/…` qua được kiểm `..`. Nếu POS giải mã rồi đi lên thư mục trên thì token tới một đường dẫn khác, nhưng vẫn CÙNG máy POS và cùng token App web vốn có, nên rủi ro thấp.
- TQDKhung.swift:69: kiểm thêm "token chỉ gồm ASCII in được, không dấu cách" — phiếu không đòi. Token khách hiện nay chắc là ASCII, nhưng đây là điều kiện chặn mới chưa ai xác nhận.
- kiem_ban_nop.sh (đoạn aps mới): nếu sau này bản lưu trữ được ký bằng chứng chỉ phát triển thì tệp `.xcent` mang `development` và bị chặn oan. Hiện testflight.yml lưu trữ `--khong-ky` (dòng 53) nên chưa xảy ra.
- MAU_THE_VI từ chối các ký tự `: , @ ; ! * ( )` và chữ không phải ASCII trong chuỗi truy vấn. App web v2 chưa có, chưa biết sẽ gọi dạng nào.

K2 (đường song song): grep `call.get|call.options|URLSession|NSLog|print(` trên ios/App/App/*.swift thấy 1 chỗ đọc tham số (TQDKhung:64), 2 chỗ tạo phiên mạng (TQDKhung:107, TQDGoi:119-122) và 18 dòng NSLog. Không dòng NSLog nào chứa token. Phiên của TQDGoi (tự cập nhật, v1) không mang token nên không cần chặn 3xx. Không thấy chỗ cùng khuôn nào bị bỏ sót trong mã thật; cái hở là ở bài thử (mục 1).

K3 (cổng A11): bang_chung_do.txt có thu_IOS5 trên gốc b852ae0: 11 đạt · 43 hỏng, nên ĐỎ thật; thu_IOS1-4 cũng đỏ đúng chỗ. Phần A, C2, C5, B1 (véc-tơ, mẫu chạy bằng JS), bộ chấm Mac và POS giả là chạy thật. Riêng phần B Swift chỉ kiểm chữ có mặt (mục 1).

K5 — các luồng hợp lệ đi qua điều kiện mới:
- `/api/kh/the-vi`, `?loi=…`, `/the-vi/abc`: nhận (đã chạy thật trên Mac).
- Gốc POS thật `https://www.pos-tuquyduong.io.vn`: nhận.
- POS giả `http://localhost:8790`: nhận. kiem_ban_nop.sh:43 chặn chữ localhost trong mọi tệp .txt của bản nộp, nên pos_goc.txt bản thử không lọt vào bản nộp.
- Token JWT / hex: nhận.
- trangCuaKhung với capacitor://localhost, kể cả gói tự cập nhật: nhận (log Mac, gói CUA).
- kiem_ban_nop với bản không ký: đạt (lượt 2).
- CAU_NOI 2 với gói cau_noi 1: nhận (Swift vec 87/87, c3 "cau_noi (1) ≤ 2").
Những chỗ có thể chặn oan đã ghi ở LỖI 2 và NGHI NGỜ.

Đường tiền (P3/P4): kho này không có máy chủ và không có trường tiền nào. Khung chỉ GET thẻ. Xác nhận không áp dụng.

P1: kho không có client/ (ls gốc: www/ là gói dựng từ APP-KH). Không áp dụng.

Swift: các commit sau 2902ccd không đổi ios/ hay ci/ (`git diff --stat 2902ccd HEAD` chỉ có cong_cu/thu_IOS1-4 và viec/). Lượt 2 (1dd10f3) cũng dịch lại được: xcodebuild ✓. App.entitlements và PrivacyInfo khớp phiếu A3/A5; thêm FileTimestamp C617.1 có giải thích ở ke_hoach.md:74-77. Không đụng tệp cấm: diff trống với .github, .claude, tu_chay, thiet_ke, CLAUDE.md, CHECKLIST_*, TIEN_DO_IOS.json. Có đúng 2 commit `[mac]`, đúng giới hạn phiếu. Mọi tệp đổi đều nằm trong Phạm vi.

ĐƠN GIẢN:
- kiem_tra_truoc_khi_giao.js:70: dòng "đúng 10 gói" lặp lại `la.length===0 && thieu.length===0` của 2 dòng trên. Chỉ cần `Object.keys(dep).length === 10`.
- thu_IOS5.js:89-123: khoảng 35 dòng soi chữ trong Swift nhưng vẫn bị lừa được. Gọn và chắc hơn là thêm 2-3 ca thật vào trang thử Mac, rồi bỏ bớt regex:
  - POS giả trả 302 sang cổng khác: phải ra LOI_TAI và cổng kia không nhận gì.
  - `duong_dan:"@127.0.0.1:8791/api/kh/the-vi"`.
  - `duong_dan:"/api/kh/the-vi/%2e%2e/x"`.
- ci/mac_dung.sh:185 `&&node` thiếu dấu cách (chạy vẫn đúng, chỉ dễ đọc nhầm).
- cong_cu/trang_thu_cau_noi/thu.js: cơ chế `$KQ:` là đồ tổng quát nhưng chỉ dùng cho một ca (writeFile → share). Chấp nhận được, không bắt buộc sửa.

NGHIỆM THU: 15/18 mục có bằng chứng · mục thiếu: D1, D2, B2 (một phần)
- A1 ✓ thu_IOS5:32-44, Mac xcodebuild ✓ (luot1/tom_tat.md:10).
- A2 ✓ thu_IOS5:48-49.
- A3 ✓ thu_IOS5:53-55.
- A4 ✓ thu_IOS5:59-64. Mac có sự kiện registrationError (tom_tat luot1:111) chứng tỏ đường báo lỗi đăng ký qua AppDelegate chạy. ke_hoach.md:6-10 giải thích NotificationRouter; tôi đã đối chiếu NotificationRouter.swift:12,40,52.
- A5 ✓ thu_IOS5:71-73; bản nộp Mac có DeviceID (luot2/tom_tat.md:21).
- B1 ✓ thu_IOS5:78-86, Swift vec 87/87, thongTin cau_noi 2 (luot1:22,109).
- B2 một phần: các nhánh LOI_TAI + ma, chặn địa chỉ đầy đủ, không có token trong nhật ký đã chạy thật (luot1:112-119). CHƯA có: file + dòng src/api.js (phiếu đòi); nhánh thẻ hợp lệ → bảng Ví → da_them/HUY; KHONG_HO_TRO; hạn 20 s; chặn 3xx — chỉ có kiểm chữ, và đã bị lừa được (LỖI 1).
- B3 ✓ luot1:116, ảnh c14. Trang Cài đặt riêng của App trên máy thật CHƯA KIỂM.
- B4 ✓ yếu: chỉ có kiểm chữ + VS-moCaiDat; bị lừa bằng (g); không có ca Mac.
- C1 ✓ (đỏ trên gốc 43 hỏng).
- C2 ✓ thu_IOS5:198-209 chạy thật.
- C3 ✓ luot1:109-121 + ảnh (tôi đã xem c12_chia_se.png: "tuquyduong-du-lieu-thu · JSON · 1 KB").
- C4 ✓ chạy lại được 19 bị bắt · 0 lọt.
- C5 ✓ 2 lượt; kiem_ban_nop có aps (luot2:13; c3_dung_ban_nop.log:66-67).
- D1 ✗ `npm test` 24/4; cổng chạy đỏ 5 lý do (trang_thai.md:157-162). Vẫn chờ ngoại lệ Câu hỏi 2, mà lý do (1) của câu hỏi này trái với log (LỖI 3).
- D2 ✗ Giai đoạn A, B, C đã ghi, nhưng chưa có báo cáo 7 mục + "Ảnh hưởng tới POS / App KH: không" (grep viec/IOS-5 không thấy).
- D3 ✓ Phát hiện 8 (trang_thai.md:138-141).
Về Câu hỏi 2: lý do (2) đúng và đủ để cổng D không còn dùng được. Lý do (1) sai, nên D 1c là lỗi CHƯA giải thích chứ không phải "chậm". Đề nghị chat chỉ duyệt ngoại lệ khi đã ghi rõ: luật quay về sau 10 giây hiện không có bằng chứng Mac nào, và D 1c cần điều tra ở IOS-8.

CHƯA SOÁT ĐƯỢC:
- Hành vi thật của PKPassLibrary.containsPass khi không có entitlement loại thẻ.
- Bảng Ví với thẻ ký thật; trang Cài đặt riêng của App trên máy thật; thông báo đẩy thật (máy ảo không có APNs).
- src/api.js của APP-KH (không clone được); cách App web v2 sẽ gọi themTheVi (iphone.js v2 chưa có).
- Bản TestFlight đã ký có mang aps-environment production không (testflight.yml do chat viết).
- Vì sao THỬ 1 không báo sẵn sàng trong 10 giây (cần log WebKit / console của lượt đó).

BÀI HỌC:
- KHOÁ (bài thử): bài kiểm mã Swift phải bỏ chú thích và chuỗi trước khi so mẫu, và phải kiểm biến được dùng đúng chỗ, không chỉ "có chữ". Với các chỗ an toàn (gốc POS, tiền tố, 3xx, token), ưu tiên ca chạy thật trên Mac: POS giả trả 302, duong_dan có "@" hoặc "%2e%2e". Thêm vào dot_bien_tay những đột biến "đổi cách viết" như (a)-(g), không chỉ xoá chữ.
- KHOÁ (bộ kiểm bản nộp): kiem_ban_nop.sh phải đòi `public/pos_goc.txt` có mặt, khớp MAU_GOC đọc từ Swift và bằng vite_pos_api. thu_IOS5 nên thử MAU_GOC với chính giá trị trong goi_web.json.
- NGUYÊN TẮC (KHUON_LOI.md): "Giải thích lỗi Mac phải đối chiếu mốc thời gian trong log của CÙNG lượt — nguyên nhân 'máy chậm' phải được log chứng minh (ca khác cùng lượt có nhanh không?)" — đầu vào cho K1.
- NGUYÊN TẮC: gói thử dựng từ App web thật phải chặn được hành vi tự có của App web (goiSanSang) trước khi coi đó là gói "không báo" — đề xuất cho tao_goi_thu.js ở IOS-8.
```

## Sửa vòng 1 — 08.12 (1 / 3 vòng)
- **LỖI 1 (bài thử phần B chỉ soi chữ — K3):** `cong_cu/thu_IOS5.js` phần B viết lại (030fb76, 33909bd): bỏ chú thích `//` `/* */` trước khi so (giữ chuỗi, có ca tự thử
  bộ bỏ chú thích); `urlTheVi` phải đúng NGUYÊN thân (guard + `return URL(string: TQDKhung.posGoc + duongDan)`); themTheVi chỉ `call.getString`, `url` từ
  `urlTheVi(duongDan)` và chỉ `url` đó vào `taiThe`; guard token cùng dòng guard tải; tải DUY NHẤT `phien.data(for:)` của phiên có `delegate: TQDKhung.khongChuyen`,
  cấm `URLSession.shared` / `.dataTask(` / `.download`; cấm `print / debugPrint / dump / os_log / Logger / CAPLog`, NSLog chỉ chuỗi cố định + giá trị trong danh sách
  cho phép (mã HTTP, tên gói); `trangCuaKhung` đúng nguyên thân. `viec/IOS-5/dot_bien_tay.js` thêm đúng 7 kiểu lừa (a)–(g) của người soát + 1 kiểu nữa
  (VS-lua-token-qua-bien-khac, VS-lua-guard-chi-con-chu-thich, VS-lua-url-tu-options, VS-lua-session-shared-bo-delegate, VS-lua-trang-luon-dung,
  VS-lua-4096-chi-chu-thich, VS-lua-debugPrint-header, VS-lua-noi-suy-token) → **28 bị bắt · 0 lọt** (b8b963b; chạy lại sau 9dea41f: 28 · 0).
  Ca CHẠY THẬT trên Mac (POS giả trả 302, `duong_dan` có "@", "%2e%2e") KHÔNG thêm: hết 2 lượt `[mac]` phiếu cho, và sửa trang thử / mac_dung làm lượt 1–2 hết khớp
  băm → CHƯA KIỂM, đề xuất cho phiếu có lượt Mac sau (Phát hiện 13).
- **LỖI 2 (gốc POS sai dạng → thẻ Ví chặn oan, không ai thấy — K5):** thu_IOS5 thêm ca "goi_web.json vite_pos_api khớp MAU_GOC của khung" (đọc chính giá trị
  `https://www.pos-tuquyduong.io.vn` + đột biến VS-goc-pos-that-sai-dang có "/" cuối → bị bắt). Phần `kiem_ban_nop.sh` (đòi `public/pos_goc.txt` trong bản nộp) KHÔNG
  làm: tệp nằm trong danh sách băm A5 của thu_IOS4 → làm lượt 2 hết khớp, hết lượt Mac → Phát hiện 12.
- **LỖI 3 (K1 — "máy Mac chậm"):** sửa mục Lượt Mac 1 và Câu hỏi 2 (lý do (1)) theo nhật ký: THU2 báo trong ≈ 2 giây → D 1c CHƯA giải thích; không có bằng chứng
  Mac đúng nghĩa cho luật 10 giây; câu "mac_dung phần D KHÔNG đổi" sửa thành đúng 2 chỗ đổi (dòng 185, 295).
- **LỖI 4 (K1 — src/api.js):** nhãn ca B2 trong thu_IOS5 và ke_hoach.md:13–14 ghi rõ: chỉ đọc hàm `J1` trong bản dựng `www/assets/index-Dnikqfrk.js`
  (`.Authorization=\`Bearer ${u}\``), `src/api.js` CHƯA đọc (người gác chặn clone). Chú thích `TQDKhung.swift:111` "(src/api.js)" không sửa (tệp băm) → Phát hiện 16.
- **ĐƠN GIẢN:** `kiem_tra_truoc_khi_giao.js:70` bỏ điều kiện lặp (9dea41f). `ci/mac_dung.sh:185` `&&node` thiếu dấu cách — không sửa (tệp băm), Phát hiện 17.
- Bằng chứng đỏ chạy lại trên b852ae0 cả 5 bài (463a757): thu_IOS5 13 đạt · 43 hỏng; SỐ CA thu_IOS5 = 56 (các bài khác không đổi số ca).

## Phát hiện (thêm sau /ra-soat vòng 1)
11. **containsPass có thể luôn trả "không có"** (`TQDKhung.swift:93`): theo người soát (chưa kiểm được ở đây — CHƯA KIỂM), App không có quyền
    `com.apple.developer.pass-type-identifiers` cho loại thẻ của POS thì `PKPassLibrary().containsPass` có thể trả false → khách thêm thẻ xong mà App web nhận `HUY`.
    Nhánh thành công chưa chạy lần nào (thẻ mẫu không ký). Cần thử trên máy thật với thẻ ký thật (TestFlight 9), hoặc App KH / chat quyết thêm quyền đó (khung không tự thêm).
12. **`kiem_ban_nop.sh` nên đòi `public/pos_goc.txt`** có mặt, khớp `MAU_GOC` (đọc từ Swift) và bằng `vite_pos_api` của goi_web.json — để gốc POS sai dạng không lọt vào bản
    nộp (thẻ Ví sẽ LOI_TAI mọi lần). Không làm ở IOS-5 (tệp băm của lượt Mac, hết lượt). Hôm nay giá trị đúng (thu_IOS5 kiểm goi_web.json).
13. **Ca Mac nên thêm** (phiếu có lượt Mac sau): POS giả trả 302 sang cổng khác → LOI_TAI và cổng kia không nhận gì; `duong_dan` "@127.0.0.1:8791/api/kh/the-vi" →
    từ chối; `/api/kh/the-vi/%2e%2e/x` → xem dưới.
14. **`%2e%2e` qua được kiểm ".."** (`TQDKhung.swift:49` mẫu cho `%`, dòng 57 chỉ chặn ".." chữ): token vẫn chỉ tới CÙNG máy POS, cùng token App web vốn gửi → rủi ro
    thấp; POS không nên giải mã `%2e%2e` thành đi lên thư mục.
15. **Điều kiện token thêm ngoài phiếu** (`TQDKhung.swift:69`): token chỉ gồm ký tự ASCII in được, không dấu cách. Token JWT / hex qua được; App KH xác nhận token khách
    không có ký tự khác. Mẫu đường dẫn `MAU_THE_VI` (dòng 49) cũng từ chối `: , @ ; ! * ( )` và chữ không ASCII trong chuỗi truy vấn — App web v2 chỉ dùng ký tự cho phép.
16. **Chú thích `TQDKhung.swift:111` ghi "(src/api.js)"** như đã đọc — CHƯA đọc src/api.js (chỉ đọc bản dựng). Sửa chú thích khi tệp được đổi ở phiếu sau.
17. `ci/mac_dung.sh:185` `&&node` thiếu dấu cách (chạy đúng, dễ đọc nhầm) — sửa khi tệp được đổi ở phiếu sau.
18. **`kiem_ban_nop.sh` chặn `.xcent` mang `development`** (dòng 97–99) — đúng ý cho bản nộp; nếu sau này kiểm một bản ký phát triển thì sẽ đỏ (hiện testflight.yml lưu
    trữ `--khong-ky`, không xảy ra).
19. **Gói thử "không báo" của `cong_cu/tao_goi_thu.js` phải chặn lời gọi goiSanSang của chính App web** — việc của IOS-8 (Câu hỏi 2 (b)).

## Cổng — 08.12 tại a103bb2 (sau vòng sửa 1; mốc ghi tay b852ae0 — Câu hỏi 1)
`npm test`: 24 đạt · 4 hỏng (thu_IOS5 56/56, thu_IOS4 71/71). `node kiem_tra_truoc_khi_giao.js --day-du`: 24 đạt · 4 hỏng (thu_IOS5 57/57, thu_IOS4 74/74).
4 hỏng = như trên: B2 testflight.yml (có sẵn, Phát hiện 1) + cổng Mac thu_IOS1/2/3 (ca D tự cập nhật chưa lần nào đạt — Câu hỏi 2; thu_IOS3 thêm E1b — Phát hiện 10).
Đột biến tay: 28 bị bắt · 0 lọt.
`node tu_chay/cong.js tinh . b852ae0 HEAD viec/IOS-5`:
```
✗ [A7] viec/IOS-5/phieu.md / viec/IOS-5/bien_ban_soat.json đổi ở commit c67171c "IOS-5: phiếu — gốc b852ae0" — chỉ commit "PHIEU: IOS-5" của chủ quán được sửa phiếu
✗ [A7] viec/IOS-5/phieu.md / viec/IOS-5/bien_ban_soat.json đổi ở commit f2eda7d "IOS-5: phiếu khung cầu nối v2 (thông báo, thẻ Ví, lưu tệp, mở Cài đặt)" — chỉ commit "PHIEU: IOS-5" của chủ quán được sửa phiếu
✗ [A19] "HEAD ĐÃ KIỂM: 1146aa6" cũ hơn commit 9dea41f đổi code — chạy lại bước kiểm rồi ghi lại dòng này
✗ CỔNG ĐỎ (TĨNH) — 3 lý do
```
(A7 = Câu hỏi 1; A19 = dòng cuối tệp này.) `node tu_chay/cong.js chay . b852ae0 HEAD viec/IOS-5`:
```
✗ [A13] `npm test` đỏ:
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:
✗ [A11] bài thử `cong_cu/thu_IOS1.js` ĐỎ trên code PR (thoát 1) — bài thử phải xanh sau khi vá:
✗ [A11] bài thử `cong_cu/thu_IOS2.js` ĐỎ trên code PR (thoát 1) — bài thử phải xanh sau khi vá:
✗ [A11] bài thử `cong_cu/thu_IOS3.js` ĐỎ trên code PR (thoát 1) — bài thử phải xanh sau khi vá:
✗ CỔNG ĐỎ (CHẠY) — 5 lý do
```
Cùng 5 lý do như tại 1146aa6 — đều là B2 testflight.yml + cổng Mac phần D (chờ chat, Câu hỏi 2). A16 (SỐ CA) đạt.

HEAD ĐÃ KIỂM: a103bb2
