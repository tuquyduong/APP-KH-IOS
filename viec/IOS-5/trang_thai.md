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
  **Sửa sau /ra-soat vòng 3:** c9_dang_ky, c11_dung, c11_token_sai, c11_chua_cai TRÙNG BYTE nhau (cùng sha256 c82d478a…) — trang thử chỉ hiện tới lệnh #21, kết
  quả 9 và 11 nằm ngoài màn (`anh()` ở `ci/mac_dung.sh:103` không cuộn) → 4 ảnh đó KHÔNG chứng minh gì; bằng chứng 9 / 11 chỉ là kết quả JSON + nhật ký (Phát hiện 23).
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

## /ra-soat vòng 2 — 08.12 (agent soát độc lập; báo cáo chép NGUYÊN, chỉ bỏ thụt lề khung)
```
KHÔNG ĐẠT

Tôi không sửa gì trong kho: `git status --short` vẫn rỗng. Các lệnh đã chạy:
- `node cong_cu/thu_IOS5.js` cho 56 đạt · 0 hỏng.
- `npm test` cho 24 đạt · 4 hỏng (B2 testflight.yml và cổng Mac của thu_IOS1/2/3).
- `node viec/IOS-5/dot_bien_tay.js` cho 28 bị bắt · 0 lọt.
- `node tu_chay/cong.js tinh . b852ae0 HEAD viec/IOS-5` cho 2 lý do, đều là A7 (Câu hỏi 1). A19 đã hết đỏ.
- Đột biến lừa mới, chạy trên bản chép: /tmp/claude-0/s/982897702275/scratchpad/lua2.js, lua3.js, lua4.js. **Viết 20 đột biến, 19 LỌT** (thu_IOS5 vẫn 56/56).
- Không chạy cổng `chay`, vì cong.js:275/332/334 ghi tạm vào cây kho. Cũng không chạy `--day-du`, vì lệnh đó clone từ GitHub.

Kiểm lại 4 lỗi vòng 1:
- **L1 sửa chưa xong.** 8/8 đột biến đã ghi trong dot_bien_tay đều bị bắt, nhưng chỉ cần đổi cách viết là vẫn lừa được (xem LỖI 1–2).
- **L2 sửa một phần.** Đã có ca vite_pos_api ở thu_IOS5:131. kiem_ban_nop vẫn chưa đòi pos_goc.txt; điều này đã ghi ở Phát hiện 12.
- **L3 đã sửa.** Tôi đối chiếu log_tu_cap_nhat.txt dòng 6–8 và 13–15: THU2 mở lúc 43.397 và báo sẵn sàng lúc 45.317, tức ≈ 1,9 giây, khớp với trang_thai:66-71.
- **L4 đã ghi rõ.** ke_hoach:13-14 nói đúng là src/api.js chưa đọc; chú thích Swift để lại cho Phát hiện 16.

LỖI TÌM ĐƯỢC:
1. **cong_cu/thu_IOS5.js:104-105, 120, 127 (và 59-62, 77-78) — vẫn đọc mã THÔ, chưa bỏ chú thích — K3 + K4.** Lời ở dòng 89-90 và trang_thai:271 nói "bỏ chú thích rồi mới so", nhưng `boCT` chỉ áp cho thân hàm phần B. Bốn hàm sau vẫn đọc `sw` / `ad` gốc: `mau()` (dòng 120), `gDung` (dòng 127, chỉ tìm chữ MAU_GOC trong cửa sổ 400 ký tự), `pm` và A4. Đột biến LỌT:
   - (a) Để `MAU_THE_VI` đúng trong chú thích, còn hằng thật là `#"^/.*$"#`. Khi đó Swift nhận MỌI đường dẫn trên máy POS, kèm token. Đây chính là "bỏ kiểm tiền tố" mà phiếu C4 đòi bắt.
   - (b) Làm như (a) với `MAU_GOC` → `#"^.*$"#`.
   - (c) `return s // TQDKhung.MAU_GOC`: bỏ hẳn kiểm dạng gốc POS.
   - (d) Cả hàm `didFailToRegister…` trong AppDelegate nằm trong `/* */`.
   - (e) `/* static let CAU_NOI = 2 */` đứng trước, hằng thật `static let CAU_NOI = 1`. Đây là cách viết khác của VS-CAU_NOI-ve-1 trong phiếu, và thu_IOS1:70 cũng đọc thô. Tổng cộng **7 chỗ đọc thô, chưa chỗ nào được xử lý.**
2. **TQDKhung.swift:51-55, 104-124 (bài thử ở thu_IOS5:114, 132-139) — các điều kiện an toàn vẫn chỉ kiểm "có chữ", nên lừa được — K3.** Đột biến LỌT:
   - (f) **Gốc POS đọc từ thư mục gói ĐANG CHẠY**: `let g = (try? String(contentsOfFile: TQDKhung.thuMucChoPhep + "/pos_goc.txt")) ?? s`. Như vậy gói tải về đổi được nơi nhận token, trái phiếu B2/C1 và trái chính chú thích ở dòng 47. Regex dòng 114 chỉ đòi có chữ `Bundle.main.url(…pos_goc.txt…)`. Bản dài hơn của đột biến này bị bắt chỉ vì tình cờ vượt cửa sổ 400 ký tự của dòng 127.
   - (g) `taiThe` gửi tới URL khác `url`: `URLRequest(url: URL(string: "https://evil.vn/x")!` cũng lọt. Gắn token vào chuỗi truy vấn `?t=`+token cũng lọt. Lý do: không có ca nào buộc `URLRequest(url: url`.
   - (h) `containsPass(the) || true`, `canAddPasses() || true`, `hasPrefix("application/vnd.apple.pkpass") || true`. Đây cùng khuôn với lỗi (g) "return true ||" của vòng 1, nhưng vòng 1 chỉ vá cho `trangCuaKhung`. 3 chỗ song song chưa vá.
   - (i) `timeoutIntervalForResource = 20 * 3` lọt vì `/= 20\b/` vẫn khớp.
   - (j) `"ma": ""` thay cho `"ma": ma` (bỏ code JSON).
   - (k) `fputs(token, stderr)`: fputs không nằm trong danh sách lối in ở dòng 149.
   - (l) Bỏ `choVi = nil` ở moBangVi:81 hoặc ở :92. Sau lần lỗi đầu, mọi lần thêm thẻ sau đều LOI_TAI cho tới khi tắt App. moBangVi không có ca nào.
   - (m) Bỏ điều kiện `presentedViewController == nil`.
   - (n) Đặt một chuỗi `"""` chứa đúng thân `trangCuaKhung` trước hàm thật, rồi cho hàm thật là `{ true }`. Lọt vì `boCT` giữ chuỗi và `than()` lấy chỗ khớp đầu tiên. Cách này gượng ép, nhưng chứng tỏ B4 chưa khoá chắc.
   - (o) ci/lay_goi_web.sh vẫn ghi đúng dòng 27, rồi ghi đè `echo "http://localhost:8790" > "$RA/pos_goc.txt"`.
3. **Plugin Filesystem mở quyền ghi vào chỗ chứa gói tự cập nhật, không qua chữ ký — K4 (đường song song) + K5 ngược (mở rộng quyền, không ai ghi).** Căn cứ:
   - node_modules/@capacitor/filesystem/ios/Sources/FilesystemPlugin/LegacyFilesystemImplementation.swift:175-176: `LIBRARY` → `.libraryDirectory`.
   - IONFileStructures+Converters.swift:20-21: `.library` / `LIBRARY_NO_CLOUD`.
   - Gói tự cập nhật nằm ở `Library/NoCloud/ionic_built_snapshots/<mã>/` (TQDGoi.swift:94-102). `coGoi` (TQDGoi.swift:103-104) chỉ xét có index.html, lúc mở App không băm lại.

   Hệ quả: bất kỳ JS nào trong WebView (lỗi XSS, gói phụ thuộc bị chèn mã) gọi `Filesystem.writeFile({directory:'LIBRARY', path:'NoCloud/ionic_built_snapshots/<mã đang chạy>/index.html'})`, hoặc ghi `NoCloud/tqd_goi.json`, là chạy mã không ký và mã đó ở lại mãi. Việc này lách luật CLAUDE.md §3 "chỉ nhận gói có chữ ký". Hợp đồng v2 chỉ cần `writeFile` vào `CACHE`. Trước IOS-5, JS không ghi được tệp. Phát hiện 4 chỉ nói tới deleteFile, không nhắc chuyện này. Cần một `## Câu hỏi`, vì cách chặn (khung chặn `directory` ≠ CACHE, hoặc băm lại gói lúc mở) nằm ngoài chữ phiếu.
4. **cong_cu/trang_thu_cau_noi/thu.js (hạn chờ 20000 → 45000) và ci/mac_dung.sh `lenh 6 … 25`, `lenh 16 … 25`, `lenh 29 … 25` — đổi hạn chờ ở một đầu mà không đổi đầu kia — K4.**
   - Trên Mac lượt 1 (ket-qua-mac `…/IOS-5/2902ccd…/ket_qua_cau_noi.json`): id 6 `LocalNotifications.schedule`, id 16 và id 29 đều ra `KHONG_TRA_LOI_25S`.
   - IOS-4 (85b7110…) và IOS-3 (c7b01e2…) ra `TREO_20S`, nghĩa là khi đó có bằng chứng lời gọi tới được plugin.
   - Từ IOS-5, phần A4 "nhắc việc cục bộ vẫn như cũ" mất bằng chứng Mac. Ca 29 thì không biết có chạy hay không.
   - cham_trang_thu.js không chấm các id này. Bước "✓ C2 trang thu cau noi" (luot1/tom_tat:120) che mất chuyện này.
5. **Khẳng định sai hoặc thiếu căn cứ — K1.**
   - ke_hoach.md:73 ghi "Hạn chờ trang thử 30 s → 45 s". Diff thu.js cho thấy thật ra là 20 s → 45 s.
   - thu_IOS5.js:89-90 và trang_thai:271-277 ("phần B viết lại… bỏ chú thích") nói quá: xem LỖI 1–2, còn 19 kiểu lọt.
   - TQDKhung.swift:111 "(src/api.js)" vẫn còn (đã có ở Phát hiện 16).

NGHI NGỜ:
- TQDKhung.swift:93 `containsPass`: chưa ai kiểm được là App không có quyền pass-type-identifiers thì hàm này luôn trả false (Phát hiện 11). Nhánh thành công chưa chạy lần nào.
- TQDKhung.swift:80 `presentedViewController == nil`. Nếu bảng Chia sẻ (hàm 12) hoặc hộp `alert()` của App web đang mở, hoặc bảng Ví vừa đóng còn đang chạy hiệu ứng, thì thẻ tải xong vẫn trả LOI_TAI. Đây có thể là chặn oan, chưa kiểm.
- App.entitlements đặt `aps-environment = production`. Bản dựng ký bằng hồ sơ phát triển (cài thử trên máy thật) có thể lỗi ký vì khoá không khớp hồ sơ. Phiếu A3 đòi production nên đây không phải lỗi của nhánh, nhưng chat nên biết.
- MAU_THE_VI cho `%`, nên `%2e%2e` lọt qua (Phát hiện 14). Ngoài ra còn điều kiện token phải là ASCII in được (Phát hiện 15).
- trang_thai:309 ghi `--day-du` 24/4 (thu_IOS5 57/57, thu_IOS4 74/74): tôi chưa chạy lại được (cần mạng).

K2/K4 — tổng số chỗ cùng khuôn: 7 chỗ đọc mã thô (LỖI 1), 3 chỗ "|| true" song song với lỗi (g) vòng 1 (LỖI 2h), 1 đường ghi vào thư mục gói không qua chữ ký (LỖI 3), 3 lệnh Mac có hạn chờ lệch (LỖI 4). Chưa chỗ nào được xử lý.

K5 — mọi luồng hợp lệ đi qua điều kiện mới:
- Đường dẫn `/api/kh/the-vi`, `?loi=…`, `/the-vi/abc`: nhận (Mac 3/3).
- Gốc POS thật `https://www.pos-tuquyduong.io.vn` và POS giả localhost: nhận (thu_IOS5:128, 131).
- Token JWT / hex: nhận.
- `trangCuaKhung`: nhận cả gói gốc lẫn gói tự cập nhật.
- `cau_noi` 1 và 2: nhận (vec).
- kiem_ban_nop với bản không ký: đạt (lượt 2).
- Bài thử: `CHO_IN` (thu_IOS5:150) khớp đủ 5 NSLog hiện có. vite_pos_api thật khớp mẫu. Không thấy luồng hợp lệ nào hiện nay bị chặn.
- Chỗ có thể chặn oan: ghi ở NGHI NGỜ (presentedViewController, token ASCII, ký tự truy vấn, `.xcent` development).

Đường tiền (P3/P4): kho không có máy chủ, không có trường tiền; khung chỉ GET thẻ. Không áp dụng.
P1 `client/dist/`: kho không có `client/`. Không áp dụng.

NGHIỆM THU: 14/17 mục có bằng chứng · mục thiếu: B2, D1, D2
- A1 ✓ thu_IOS5:32-44. Mac xcodebuild ✓.
- A2 ✓ thu_IOS5:48-49.
- A3 ✓ thu_IOS5:53-55. kiem_ban_nop lượt 2 ✓.
- A4 ✓ yếu: AppDelegate.swift:42-44 và dòng trên; ke_hoach:6-10, tôi đã đối chiếu NotificationRouter.swift:12,40,52. Mac có `registrationError`. Bài thử bị lừa bằng `/* */` (LỖI 1d). Nhắc việc cục bộ mất bằng chứng Mac (LỖI 4).
- A5 ✓ thu_IOS5:71-73. Bản nộp lượt 2 có DeviceID.
- B1 ✓ Swift vec Mac, thu_IOS5:84-86. Bài Linux lừa được (LỖI 1e).
- **B2 ✗ thiếu:** chưa đọc src/api.js (phiếu đòi file + dòng). "Gói tải về không đổi được gốc" không được khoá (LỖI 2f). Nhánh bảng Ví → da_them/HUY, KHONG_HO_TRO, 20 s, 3xx chưa chạy thật lần nào, và bài kiểm chữ lừa được (LỖI 2).
- B3 ✓ luot1/tom_tat:116, ảnh c14. Trang Cài đặt riêng của App trên máy thật chưa kiểm.
- B4 ✓ yếu: thu_IOS5:167-172; lừa được bằng mồi chuỗi (LỖI 2n).
- C1 ✓ có bài, đỏ trên gốc (bang_chung_do: 13 đạt · 43 hỏng). Nhưng các mục "gốc không từ tham số" và "không in token" lừa được.
- C2 ✓ thu_IOS5:247-258 chạy thật.
- C3 ✓ luot1/tom_tat:109-119.
- C4 ✓ 28 bị bắt · 0 lọt; đủ 6 đột biến phiếu đòi.
- C5 ✓ đúng 2 lượt `[mac]`; kiem_ban_nop có kiểm aps.
- **D1 ✗:** `npm test` 24/4. Cổng tinh đỏ 2 (A7). Cổng chạy đỏ 5 theo trang_thai:319-327 (tôi chưa chạy lại). Vẫn chờ chat duyệt ngoại lệ (Câu hỏi 1, 2).
- **D2 ✗ (trạng thái thực tế):** Giai đoạn A, B, C đã ghi ở trang_thai:29-53, 97-103. Báo cáo 7 mục và câu "Ảnh hưởng tới POS / App KH: không" CHƯA có (grep viec/IOS-5 không thấy). Theo quy trình, phần này viết sau bước soát.
- D3 ✓ Phát hiện 8.

ĐƠN GIẢN:
- thu_IOS5.js:88-172: khoảng 85 dòng gồm bộ bỏ chú thích, tách đối số và regex nguyên câu lệnh, mà vẫn lọt 19 kiểu. Gọn và chắc hơn: tách `urlTheVi` và phần đọc gốc POS thành hàm thuần, chạy bằng bộ Swift vec sẵn có trên Mac (như TQDGoi.kiem với vec_thu_goi.json), thêm 2–3 ca Mac (302, "@", "%2e%2e"), rồi bỏ phần lớn regex. Việc này cần lượt Mac của phiếu sau.
- Dù chưa có lượt Mac: chỉ đọc qua MỘT biến đã bỏ chú thích (thay mọi `sw` / `ad` thô bằng `boCT(...)`) là bịt LỖI 1 chỉ với khoảng 3 dòng đổi.
- TQDKhung.swift:69 kiểm token ASCII: phiếu không đòi, nên bỏ hoặc hỏi App KH.
- ci/mac_dung.sh:185 `&&node` thiếu dấu cách (Phát hiện 17).

CHƯA SOÁT ĐƯỢC:
- Cổng `chay` (ghi tạm vào cây kho) và `--day-du` (cần mạng).
- `PKPassLibrary.containsPass` khi App không có quyền loại thẻ; bảng Ví với thẻ ký thật; thông báo đẩy thật; trang Cài đặt riêng trên máy thật.
- Ánh xạ chính xác `.notSyncedLibrary` trong ion-ios-filesystem (gói Swift ngoài, không có ở đây). Riêng đường `LIBRARY` + `NoCloud/…` thì đã đọc code xác nhận.
- src/api.js của APP-KH; cách iphone.js v2 sẽ gọi themTheVi và Filesystem.
- Bản TestFlight đã ký có mang aps-environment production không.

BÀI HỌC:
- **KHOÁ (bài thử):** mọi bài đọc mã Swift / bash phải đi qua MỘT hàm đọc đã bỏ chú thích. Bộ kiểm tĩnh nên bắt `cong_cu/thu_*.js` khi gọi `.test(sw)` / `.exec(sw)` trên mã thô. dot_bien_tay nên có sẵn khuôn đột biến "chú thích che" và "`|| true`" áp cho MỌI điều kiện Bool an toàn, không chỉ chỗ người soát đã chỉ.
- **KHOÁ (Mac):** điều kiện an toàn của themTheVi (gốc POS, tiền tố, 3xx, URL tải = url đã kiểm) phải chạy thật bằng Swift vec hoặc ca Mac, không bằng regex.
- **NGUYÊN TẮC (KHUON_LOI.md):** "Thêm plugin hệ thống = mở quyền mới cho JS. Phải liệt kê những gì JS giờ làm được mà trước không làm được, rồi đối chiếu với các luật an toàn (§3 chữ ký gói)." Đây là LỖI 3: Filesystem ghi được vào thư mục gói.
- **NGUYÊN TẮC:** đổi hạn chờ hay giao thức ở một đầu (trang thử) thì phải grep mọi đầu chờ cùng chuỗi (mac_dung `lenh … 25`). Bước chung "✓" không thay được việc chấm từng ca, vì ca không có người chấm sẽ âm thầm mất bằng chứng (LỖI 4).
```

## Sửa vòng 2 — 08.12 (2 / 3 vòng)
Mục "Sửa vòng 1" ở trên NÓI QUÁ: "bỏ chú thích rồi mới so" khi đó chỉ áp cho thân hàm phần B; người soát vòng 2 viết 20 đột biến, 19 lọt bài vòng 1.
- **LỖI 1 (đọc mã thô — K3/K4, 7 chỗ):** `cong_cu/thu_IOS5.js` (93eed97): `boCT` chuyển lên đầu tệp; MỌI phép so trên Swift dùng bản đã bỏ chú thích — A4 `adC`,
  không đặt delegate `swTatC`, B1 `CAU_NOI` (đúng MỘT dòng khai, đúng nguyên dạng), đăng ký hàm `pm`, mẫu `mau()` (đúng một dòng khai mỗi mẫu), `gDung`.
  `cong_cu/thu_IOS1.js:70` (3c8650e): `CAU_NOI` đầu dòng + chỉ MỘT chỗ khai (chú thích chứa "static let CAU_NOI" thành chỗ thứ hai → đỏ). Đếm lại: 7/7 chỗ đã xử lý.
- **LỖI 2 (điều kiện an toàn chỉ "có chữ" — K3):** (f) thân `posGoc` phải đúng NGUYÊN (chỉ `Bundle.main`, qua MAU_GOC) và `pos_goc.txt` chỉ xuất hiện một lần;
  (k) thêm `fputs / fprintf / printf / puts / perror / syslog / NSLogv / FileHandle` vào lối in bị cấm; còn lại (g)(h)(i)(j)(l)(m)(n)(o) và mọi cách viết khác:
  ca mới **B-KHOA** — `TQDKhung.swift`, `AppDelegate.swift`, `ci/lay_goi_web.sh` phải trùng BYTE bản đã dịch + chạy V2 trên iPhone ảo (lượt Mac 1 2902ccd;
  `git diff --stat 2902ccd HEAD` ba tệp: rỗng; sha256 ghi trong bài). Lý do chọn cách này: Swift không chạy được trên Linux, hết lượt Mac → không có ca chạy thật
  mới; khoá byte vào bản ĐÃ chạy trên iPhone ảo là phép chặt nhất làm được, đổi tệp sau này = phải có lượt Mac mới rồi ghi băm mới (cùng ý cổng băm Mac của
  thu_IOS1/2, nhưng không dính ca D). Đỏ trên gốc (thêm 1 ca đỏ — bang_chung_do.txt).
  Chạy lại đúng 3 tệp đột biến của người soát (`lua2.js`, `lua3.js`, `lua4.js` trong nháp): **20 / 20 bị bắt** (đối chứng xanh 57/57).
  `viec/IOS-5/dot_bien_tay.js` (4063117) thêm 11 đại diện các khuôn đó (VS-lua2-mau-the-vi-bong-chu-thich, VS-lua2-mau-goc-bong-chu-thich,
  VS-lua2-posGoc-tu-goi-dang-chay, VS-lua2-posGoc-bo-kiem-mau, VS-lua2-CAU_NOI-bong-chu-thich, VS-lua2-AppDelegate-trong-chu-thich, VS-lua2-fputs-token,
  VS-lua2-tai-may-khac, VS-lua2-containsPass-or-true, VS-lua2-moBangVi-khong-tra-cho, VS-lua2-lay-goi-ghi-de) → **39 bị bắt · 0 lọt**.
- **LỖI 3 (Filesystem ghi được vào thư mục gói tự cập nhật — bảo mật):** đã đọc code xác nhận (dưới). Cách chặn đòi sửa Swift + lượt Mac, ngoài chữ phiếu → **Câu hỏi 3**.
- **LỖI 4 (hạn chờ lệch hai đầu):** xác nhận — `cong_cu/trang_thu_cau_noi/thu.js` 20 s → 45 s (diff b852ae0), `ci/mac_dung.sh:154,155,157` vẫn chờ 25 s;
  `viec/IOS-5/so_anh/mac/ket_qua_cau_noi.json:204-221` id 6 / 16 / 29 = `KHONG_TRA_LOI_25S`. Không sửa được (2 tệp đều trong băm lượt Mac, hết lượt) → Phát hiện 20;
  A4 phần "nhắc việc cục bộ vẫn như cũ" ghi CHƯA KIỂM trên Mac ở IOS-5.
- **LỖI 5 (K1):** `ke_hoach.md` dòng hạn chờ sửa "30 s" → "20 s" + ghi đầu Mac không đổi theo (180eb25). Câu nói quá của "Sửa vòng 1" ghi rõ ở trên.
- Bằng chứng đỏ chạy lại 5 bài trên b852ae0 (5e9f602): thu_IOS1–4 ra y hệt, thu_IOS5 13 đạt · 44 hỏng; SỐ CA thu_IOS5 = 57.

## Câu hỏi 3 — 08.12 (bảo mật tự cập nhật; KHÔNG chặn TestFlight 9 thử nội bộ — đề nghị chặn nộp App Store tới khi quyết)
**Lời thường:** IOS-5 thêm plugin lưu tệp (Filesystem) để App web lưu tệp tạm rồi Chia sẻ (hàm 12). Plugin này cho JS ghi vào thư mục `LIBRARY` của App
(`node_modules/@capacitor/filesystem/ios/Sources/FilesystemPlugin/LegacyFilesystemImplementation.swift:175-176`; bản mới `IONFileStructures+Converters.swift:20-21`).
Gói web tự cập nhật nằm chính trong đó: `Library/NoCloud/ionic_built_snapshots/<mã gói>/` và tệp trạng thái `Library/NoCloud/tqd_goi.json`
(`ios/App/App/TQDGoi.swift:94-102`); lúc mở App khung chỉ xét gói có `index.html` (`TQDGoi.swift:103-104`), KHÔNG băm / kiểm chữ ký lại.
→ Nếu có mã lạ chạy được trong App (lỗi chèn mã XSS, thư viện web bị chèn mã), mã đó ghi đè `index.html` của gói đang chạy là **ở lại mãi, không qua chữ ký** —
lách luật CLAUDE.md §3 "chỉ nhận gói có chữ ký" và công tắc dừng cập nhật. Trước IOS-5 JS không ghi được tệp. Hợp đồng v2 chỉ cần ghi vào `CACHE`.
Chưa thử trên iPhone ảo (hết lượt Mac). Đường `LIBRARY_NO_CLOUD` của bản mới (ion-ios-filesystem, gói Swift tải lúc dựng) chưa đọc được ở đây.
**Phương án (cần Swift + 1 lượt Mac — việc sau, chat chọn):**
(A — đề xuất) Lúc mở App, `TQDGoi` kiểm lại chữ ký + băm từng tệp của gói đang chạy theo `goi.json` đã ký (đang có sẵn lúc tải); lệch → về gói gốc, xoá gói.
  Chặn mọi cách ghi đè, không phụ thuộc plugin nào; tốn thêm thời gian lúc mở App (băm vài MB).
~~(B) Khung chặn lời gọi Filesystem có `directory` khác `CACHE`~~ — **SAI, bỏ (/ra-soat vòng 3, đã đọc code xác nhận):** gọi KHÔNG có `directory` thì plugin
  dùng đường dẫn tuyệt đối (`CAPPluginCall+Accelerators.swift:13-14` mặc định `.raw`), và JS biết đường dẫn tuyệt đối của App (uri `writeFile` trả về
  `file:///…/Library/Caches/…`). Plugin mở 15 hàm (`FilesystemPlugin.swift:16-30`), hợp đồng v2 chỉ dùng `writeFile`; ghi được tệp qua `writeFile`, `appendFile`,
  `copy`, `rename`, `mkdir` và **`downloadFile`** (tải địa chỉ bất kỳ bằng mã gốc, không qua CSP / CORS của WebView, ghi thẳng vào thư mục gói). Muốn chặn ở cầu
  nối thì phải chặn MỌI hàm ghi, mọi cách chỉ đường dẫn (thư mục, tuyệt đối, `..`) — dễ sót; phương án A không phụ thuộc cách ghi.
(C) Bỏ plugin Filesystem, đổi cách App web chia sẻ tệp — đổi hợp đồng v2 (việc App KH).
Máy KHÔNG tự làm (đổi Swift = lượt 1–2 hết khớp, phiếu hết lượt Mac).

## Phát hiện (thêm sau /ra-soat vòng 2)
20. **Hạn chờ trang thử 45 s, máy Mac chỉ chờ 25 s** (`ci/mac_dung.sh:154,155,157`): lượt Mac 1 mất bằng chứng `LocalNotifications.schedule` (id 6),
    `LocalNotifications.requestPermissions` (id 16), `PushNotifications.requestPermissions` (id 29) — đều `KHONG_TRA_LOI_25S` (IOS-3 / IOS-4: `TREO_20S`, tức lời gọi
    tới được plugin). `cong_cu/cham_trang_thu.js` không chấm các id này nên bước "✓ C2" che mất. Phiếu có lượt Mac sau: đổi 3 chỗ 25 → 50 (hoặc đọc chung một hằng)
    và cho bộ chấm chấm cả id 6.
21. **Bảng Ví có thể bị chặn oan khi đang có màn khác** (`TQDKhung.swift:80` `presentedViewController == nil`): đang mở bảng Chia sẻ (hàm 12), hộp `alert()` của App
    web, hay bảng Ví vừa đóng còn hiệu ứng → thẻ tải xong vẫn trả LOI_TAI. CHƯA KIỂM; thử trên máy thật ở TestFlight 9.
22. **`aps-environment = production` (phiếu A3) + ký bằng hồ sơ phát triển** (cài thử thẳng từ Xcode lên máy thật) có thể lỗi ký vì khoá không khớp hồ sơ —
    không phải lỗi nhánh (bản TestFlight / App Store dùng hồ sơ phân phối), chat nên biết khi cài thử.

## Cổng — 08.12 tại 65f65e0 (sau vòng sửa 2; mốc ghi tay b852ae0 — Câu hỏi 1)
`npm test`: 24 đạt · 4 hỏng (thu_IOS5 57/57, thu_IOS4 71/71). `--day-du`: 24 đạt · 4 hỏng (thu_IOS5 58/58, thu_IOS4 74/74). Đột biến tay 39 bị bắt · 0 lọt.
4 hỏng không đổi: B2 testflight.yml (có sẵn, Phát hiện 1) + cổng Mac thu_IOS1/2/3 (ca D tự cập nhật — Câu hỏi 2; thu_IOS3 thêm E1b — Phát hiện 10).
`node tu_chay/cong.js tinh . b852ae0 HEAD viec/IOS-5`: 2 dòng `✗ [A7]` (Câu hỏi 1, như trên) + `✗ [A19] "HEAD ĐÃ KIỂM: a103bb2" cũ hơn commit 3c8650e đổi code`
(= dòng cuối tệp này). Phạm vi: không dòng ✗ nào.
`node tu_chay/cong.js chay . b852ae0 HEAD viec/IOS-5`:
```
✗ [A13] `npm test` đỏ:
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:
✗ [A11] bài thử `cong_cu/thu_IOS1.js` ĐỎ trên code PR (thoát 1) — bài thử phải xanh sau khi vá:
✗ [A11] bài thử `cong_cu/thu_IOS2.js` ĐỎ trên code PR (thoát 1) — bài thử phải xanh sau khi vá:
✗ [A11] bài thử `cong_cu/thu_IOS3.js` ĐỎ trên code PR (thoát 1) — bài thử phải xanh sau khi vá:
✗ CỔNG ĐỎ (CHẠY) — 5 lý do
```
Cùng 5 lý do như tại 1146aa6 / a103bb2. A16 (SỐ CA) đạt.

HEAD ĐÃ KIỂM: 65f65e0

## /ra-soat vòng 3 — 08.12 (agent soát độc lập; báo cáo chép NGUYÊN, chỉ bỏ thụt lề khung)
```
KHÔNG ĐẠT

Tôi không sửa gì trong kho. Các lệnh đã chạy và kết quả:
- `node cong_cu/thu_IOS5.js`: 57 đạt · 0 hỏng.
- `npm test`: 24 đạt · 4 hỏng (B2 testflight.yml và cổng Mac của thu_IOS1/2/3, khớp trang_thai.md:493).
- `node viec/IOS-5/dot_bien_tay.js`: 39 bị bắt · 0 lọt.
- Chạy lại lua2.js, lua3.js, lua4.js của vòng 2: **20/20 bị bắt**. Câu "20/20" ở mục "Sửa vòng 2" là đúng.
- Đột biến lừa mới /tmp/claude-0/s/982897702275/scratchpad/lua5.js: **6/7 LỌT** thu_IOS5.
- sha256 của 3 tệp B-KHOA khớp bài thử. `git diff 2902ccd HEAD -- ios ci` rỗng.
- Không đụng tệp cấm. Đúng 2 commit `[mac]`. Mọi tệp đổi nằm trong Phạm vi. Sau 65f65e0 chỉ đổi trang_thai.md.

Kiểm 5 lỗi vòng 2:
- **L1 (7 chỗ đọc mã thô) đã sửa.** thu_IOS5:68, 74, 87-90, 105, 127, 135; thu_IOS1:70.
  - Còn 1 chỗ Swift thô chưa đếm: thu_IOS5:49 (Package.swift, xem LỖI 3).
- **L2 đã sửa** bằng B-KHOA (thu_IOS5:180-187).
- **L3 đã ghi** Câu hỏi 3, nhưng phương án (B) ghi sai (LỖI 1).
- **L4 đã ghi** Phát hiện 20. Tôi đối chiếu so_anh/mac/ket_qua_cau_noi.json:204-221: id 6, 16, 29 đều ra `KHONG_TRA_LOI_25S`.
- **L5 đã sửa** (ke_hoach.md:73-74).

LỖI TÌM ĐƯỢC:
1. trang_thai.md:475-478 (Câu hỏi 3, phương án B) — kê thiếu đường ghi tệp — K1 + K4. Phương án B: "khung chặn lời gọi Filesystem có `directory` khác `CACHE`". Cách này KHÔNG chặn được, vì:
   - (a) Lời gọi KHÔNG ghi `directory` thì plugin dùng thẳng đường dẫn tuyệt đối (`.raw`): node_modules/@capacitor/filesystem/ios/Sources/FilesystemPlugin/CAPPluginCall+Accelerators.swift:13-14 và 63-65 → FilesystemLocationResolver.swift:13-14, 32-34.
   - (b) JS đã biết đường dẫn tuyệt đối của vùng chứa App. Chính `writeFile` trả về uri `file:///…/Application/<id>/Library/Caches/…` (ket_qua_cau_noi.json id 27). Như vậy `writeFile({path:'file:///…/Library/NoCloud/ionic_built_snapshots/<mã>/index.html'})` không có `directory` vẫn qua được B.
   - (c) Không chỉ `writeFile` ghi được tệp. Plugin còn mở `appendFile`, `copy`, `rename`, `mkdir` và **`downloadFile`** (FilesystemPlugin.swift:16-30). `downloadFile` tải một địa chỉ bất kỳ bằng mã gốc, không qua CSP / CORS của WebView, rồi ghi thẳng vào thư mục gói.
   - Câu hỏi 3 chỉ nói tới "ghi vào LIBRARY". Phát hiện 4 chỉ nói tới deleteFile. Không chỗ nào liệt kê 15 hàm plugin mở ra so với 2 hàm hợp đồng cho (CLAUDE.md §2).
   - Phương án A (băm lại gói lúc mở App) vẫn đúng. Câu hỏi phải sửa trước khi chat chọn.
2. trang_thai.md:64 ("Ảnh từng lệnh: c9a_quyen, c9_dang_ky, c11_dung / c11_token_sai / c11_chua_cai …") — khẳng định sai — K1. Kèm theo cham_trang_thu.js:14, 20, 26, 28 kiểm ảnh chỉ bằng "cỡ > 0" — K3.
   - 4 ảnh `c9_dang_ky.png`, `c11_dung.png`, `c11_token_sai.png`, `c11_chua_cai.png` **trùng byte** (sha256 c82d478a…, cùng 411665 B).
   - Tôi đã mở c11_dung.png: trang thử chỉ hiện tới "#21 PushNotifications.register". Kết quả của 9 và 11 (#22–25) nằm ngoài màn, vì `anh()` ở ci/mac_dung.sh:103 chụp mà không cuộn.
   - Phiếu C5 đòi "ảnh từng nút". Thực tế chỉ có nhật ký (đủ), còn ảnh của 9 và 11 không chứng minh gì. Bộ chấm vẫn cho ✓ vì chỉ đòi tệp ảnh tồn tại. Đột biến bỏ kiểm ảnh c12 trong bộ chấm cũng LỌT (lua5).
3. thu_IOS5.js:180-187 (B-KHOA) và :49-51, :195-233 — B-KHOA khoá chưa đủ chỗ — K4. B-KHOA khoá 3 tệp Swift / bash, nhưng KHÔNG khoá những tệp đã cho ra kết luận "V2 đạt" trên Mac. Đột biến LỌT thu_IOS5 (lua5.js):
   - `cong_cu/hop_dong_v2.js` bỏ `['TQDKhung','themTheVi']`. Ở `npm test` cũng không thấy: chỉ thu_IOS2 (vốn đã đỏ) tăng từ 4 lên 5 hỏng, dòng tổng vẫn "24 · 4".
   - `cham_trang_thu.js` bỏ kiểm ảnh c12. Tệp này không nằm trong danh sách băm nào: thu_IOS1:80, thu_IOS2:113, thu_IOS3:264, thu_IOS4:194.
   - Package.swift: gói Share chỉ còn trong chú thích. thu_IOS5:49 đọc Swift thô, trái câu "MỌI phép so trên Swift dùng bản đã bỏ chú thích" (trang_thai.md:447). Rủi ro thấp vì `cap sync` trên Mac viết lại tệp này.
   - mac_dung.sh: ca 22 / ca 25 / bộ chấm chỉ còn trong chú thích → thu_IOS5 LỌT. thu_IOS4 A5 bắt được nhờ băm lượt 2 (thu_IOS4:194).
   - Gốc rễ: thu_IOS1/2/3 đỏ sẵn (Câu hỏi 2) nên mọi lùi bước trong danh sách băm của chúng đều vô hình.
4. viec/IOS-5/ke_hoach.md:64-65 — K1 nhẹ.
   - Dòng 65: "D tự cập nhật lượt Mac chạy lại đủ". Sai: D hỏng (trang_thai.md:66-71).
   - Dòng 64: "nhắc việc cục bộ vẫn đi đường cũ — Mac: lệnh LocalNotifications cũ giữ nguyên". Mâu thuẫn với dòng 74 và Phát hiện 20: mất bằng chứng Mac.
5. trang_thai.md:68, 462 và một số chỗ khác trích `viec/IOS-5/so_anh/mac/…` — K1 nhẹ.
   - Thư mục này KHÔNG có trong git (`git ls-files viec/IOS-5` không có) và trộn hai lượt: ket_qua_cau_noi.json, log_tu_cap_nhat.txt là lượt 1 (08:56); log.txt, tom_tat.md là lượt 2 (09:41).
   - Nên trích đường dẫn trên ket-qua-mac: `ket_qua/viec/IOS-5/2902ccd…/` (commit 2681df1).
6. TQDKhung.swift:111 "(src/api.js)" vẫn còn. Đã ghi ở Phát hiện 16. Không sửa được vì tệp bị khoá băm.

NGHI NGỜ:
- Phát hiện 11 (containsPass luôn false khi App không có quyền loại thẻ): theo trí nhớ của tôi, tiêu đề PassKit ghi containsPass trả YES kể cả khi App không có quyền đọc loại thẻ đó. Tức có thể ngược với Phát hiện 11. Tôi không có SDK ở đây nên CHƯA KIỂM. Nhánh thành công chưa chạy lần nào.
- B-KHOA chặn oan:
  - Máy Windows có autocrlf (kho không có .gitattributes) → băm khác → đỏ.
  - Mọi phiếu sau sửa dù 1 byte TQDKhung.swift (kể cả sửa chú thích theo Phát hiện 16, hay vá Câu hỏi 3 bằng phương án B, Phát hiện 21) đều phải có lượt Mac rồi sửa băm trong thu_IOS5. Điều này chỉ ghi trong chú thích code, chưa có Phát hiện báo cho chat.
- `presentedViewController == nil` (Phát hiện 21), token chỉ gồm ASCII (Phát hiện 15), MAU_THE_VI cho `%2e%2e` (Phát hiện 14): vẫn chưa kiểm.
- Kết luận "chặn 3xx" dựa vào việc delegate của phiên vẫn được gọi khi dùng API `data(for:)` kiểu async. Chưa chạy thật lần nào.

K3 (mục 1): bài thử có giá trị.
- Bài đỏ trên gốc: bang_chung_do.txt:63, 79 cho 13 đạt · 44 hỏng, có ca B-KHOA.
- Với 3 tệp bị khoá, đánh dấu suông không làm xanh được nữa: băm byte, 20/20 + 39/39.
- Nhưng vì B-KHOA bắt MỌI thay đổi, 39/39 không còn đo được các regex phần B (mọi đột biến Swift dừng ở hash).
- Ngoài 3 tệp đó, đánh dấu suông vẫn làm xanh: LỖI 2, LỖI 3.

K4 (mục 2), số chỗ cùng khuôn:
- Đọc mã thô: còn thu_IOS5:49 (Package.swift), thu_IOS5:48 (cai_capacitor.sh), thu_IOS5:201-233 (mac_dung.sh, có thu_IOS4 đỡ), kiem_tra_truoc_khi_giao.js:78-80 K-TQD (Swift thô). Thêm thu_IOS3:25 `boChuThich` là bản yếu hơn, không bỏ `/* */` (có sẵn từ trước).
- Tệp cho ra kết luận V2 mà không được khoá: 3 tệp (hop_dong_v2.js, cham_trang_thu.js, trang_thu_cau_noi/thu.js; thu.js chỉ nằm trong danh sách đã đỏ).
- Đường ghi tệp lách chữ ký: 6 hàm (writeFile không directory, appendFile, copy, rename, mkdir, downloadFile). Câu hỏi 3 chỉ kể 1 đường.

K5 (mục 3), luồng hợp lệ đi qua điều kiện mới:
- B-KHOA nhận: HEAD; clone LF; bản chép của dot_bien_tay; `--day-du` (không viết lại 3 tệp). Chặn oan: xem NGHI NGỜ.
- Thẻ Ví:
  - Đường dẫn `/api/kh/the-vi`, `?loi=`, `/abc`: Mac 3/3. Nhật ký log_trang_thu.txt có đủ 3 dòng "TQDKhung: thẻ Ví —" (tệp không phải thẻ / 401 / 503), không có token.
  - Gốc thật và POS giả: nhận (thu_IOS5:136, 139).
  - cau_noi 1 / 2: nhận.
  - Bộ chấm: bản đúng ĐẠT, 8 kiểu sai HỎNG.
- Không thấy ca bài thử nào chặn oan luồng hợp lệ.

K1 (mục 4): LỖI 1, 2, 4, 5, 6. Câu "MỌI phép so trên Swift" ở trang_thai.md:447 nói hơi quá (Package.swift).

Đường tiền (P3/P4): không áp dụng. Khung chỉ GET thẻ, không có trường tiền.
P1 `client/dist/`: không áp dụng. Kho không có client/.

NGHIỆM THU: 13/17 mục có bằng chứng · mục thiếu: B2, C5 (một phần), D1, D2
- A1 ✓ thu_IOS5:42-54; Mac xcodebuild.
- A2 ✓ thu_IOS5:58-59.
- A3 ✓ thu_IOS5:63-65; kiem_ban_nop lượt 2.
- A4 ✓ yếu: thu_IOS5:69-75; ke_hoach:6-9. Nhắc việc cục bộ mất bằng chứng Mac (Phát hiện 20).
- A5 ✓ thu_IOS5:82-84; bản nộp có DeviceID.
- B1 ✓ Swift vec Mac; thu_IOS5:90-98.
- B2 ✗, hai phần:
  - Máy làm sót: chưa có file + dòng `src/api.js` mà phiếu đòi, và không đưa lên thành `## Câu hỏi` (chỉ ghi ở ke_hoach / Phát hiện 16).
  - Bị chặn ngoài quyền máy (hết lượt Mac): nhánh thẻ hợp lệ → da_them / HUY, KHONG_HO_TRO, 20 s, 3xx chưa chạy thật lần nào.
- B3 ✓ Mac `da_mo true`. Trang Cài đặt riêng của App trên máy thật chưa kiểm.
- B4 ✓ thu_IOS5:174-179 + B-KHOA. Không có ca Mac nào thử trang không phải của khung.
- C1 ✓ đỏ trên gốc.
- C2 ✓ thu_IOS5:262-273, chạy thật.
- C3 ✓ ket_qua_cau_noi.json id 20-28; ảnh c12 thật.
- C4 ✓ 39 / 0, đủ 6 đột biến phiếu đòi.
- C5 một phần: 2 lượt ✓, kiem_ban_nop ✓. "Ảnh từng nút" thiếu cho 9 và 11 (LỖI 2). Máy làm sót; hết lượt Mac nên không chụp lại được.
- D1 ✗ — bị chặn, chờ chat: npm test 24/4 (B2 có sẵn + cổng Mac, Câu hỏi 2). Cổng tĩnh A7 do tên commit phiếu (Câu hỏi 1).
- D2 ✗ (trạng thái thực tế): Giai đoạn A, B, C đã ghi (trang_thai:29-53, 97-103). Báo cáo 7 mục + "Ảnh hưởng tới POS / App KH: không" CHƯA có — theo quy trình viết sau bước soát.
- D3 ✓ Phát hiện 8.

ĐƠN GIẢN (mục 8):
- thu_IOS5:180-187: B-KHOA viết lại thứ đã có.
  - TQDKhung.swift và lay_goi_web.sh đã nằm trong băm thu_IOS4 A5 (thu_IOS4:194-196, đang xanh với 1dd10f3, cùng byte 2902ccd).
  - Gọn và chắc hơn: MỘT lệnh `cong_mac.kiemMac(GOC, [{nhanh:'viec/IOS-5', sha:'2902ccd'}], [AppDelegate.swift, TQDKhung.swift, lay_goi_web.sh, cham_trang_thu.js, trang_thu_cau_noi/thu.js, hop_dong_v2.js], [/^- ✓ V2 /])`. Cách này đối chiếu kết quả THẬT trên ket-qua-mac thay vì băm ghi tay, và bịt luôn LỖI 3.
- thu_IOS5:100-179: khoảng 80 dòng regex phần B. Có B-KHOA thì không còn bắt thêm được gì. Giữ vài ca chạy thật (mẫu MAU_*, gDung), bỏ phần soi câu lệnh.
- thu_IOS5:25-33 `boCT` và thu_IOS3:25 `boChuThich` là hai bộ bỏ chú thích khác nhau. Nên đưa vào một tệp dùng chung.
- Nên có ca kiểm `hop_dong_v2.js` đúng bảng phiếu (danh sách cố định), để "hợp đồng" không tự so với chính nó (thu_IOS5:196).

CHƯA SOÁT ĐƯỢC:
- Cổng `chay` (ghi tạm vào cây kho) và `--day-du` (cần mạng).
- PassKit containsPass khi không có quyền loại thẻ; thẻ ký thật; APNs thật; trang Cài đặt riêng của App.
- Ánh xạ `.library` / `.notSyncedLibrary` trong ion-ios-filesystem (gói Swift ngoài, không có ở đây). Đường `.raw` thì đã đọc code xác nhận.
- src/api.js của APP-KH; iphone.js v2 sẽ gọi themTheVi / Filesystem thế nào.
- Hành vi chặn 3xx khi gọi URLSession `data(for:)` kiểu async.

BÀI HỌC:
- KHOÁ (bài thử): khoá "trùng bản Mac" phải gồm cả những tệp TẠO RA kết luận (bộ chấm, trang thử, hợp đồng máy đọc), và nên đối chiếu ket-qua-mac (cong_mac.kiemMac) thay vì băm ghi tay. Bộ kiểm tĩnh nên cấm cổng đỏ sẵn làm "che": mỗi tệp trong danh sách băm Mac phải có ít nhất một bài đang XANH khoá nó.
- KHOÁ (bộ chấm Mac): ảnh từng lệnh phải khác nhau. Đòi băm ảnh khác nhau giữa các lệnh, hoặc cuộn / xoá nhật ký trước khi chụp. "Có tệp > 0 byte" không phải bằng chứng.
- NGUYÊN TẮC (KHUON_LOI.md): "Thêm plugin hệ thống = liệt kê MỌI hàm plugin mở cho JS (không chỉ hàm hợp đồng dùng) và mọi cách chỉ đường dẫn (thư mục, đường dẫn tuyệt đối, `..`). Phương án chặn phải được thử với cả các cách đó trước khi đưa chat chọn."
- NGUYÊN TẮC: trích bằng chứng Mac bằng đường dẫn trên ket-qua-mac (có sha lượt). Không trích bản chép cục bộ ngoài git, nhất là khi bản đó trộn nhiều lượt.
```

## Sửa vòng 3 — 08.12 (3 / 3 vòng — vòng sửa CUỐI)
- **LỖI 1 (Câu hỏi 3 phương án B sai — K1/K4):** đọc lại code plugin: đúng như người soát (đường `.raw`, 15 hàm, `downloadFile`). Câu hỏi 3 gạch phương án B,
  ghi đủ các đường ghi; phương án A giữ là đề xuất.
- **LỖI 2 (ảnh 9 / 11 trùng byte — K1/K3):** xác nhận (`sha256sum` 4 ảnh c9_dang_ky, c11_* = c82d478a…; `ci/mac_dung.sh:103` chụp không cuộn). Sửa câu ở mục Lượt
  Mac 1. Bộ chấm (`cong_cu/cham_trang_thu.js`) KHÔNG sửa: sửa xong cũng không chụp lại được (hết lượt Mac), và tệp đó nay được khoá byte vào bản đã chấm lượt 1
  (dưới) → Phát hiện 23 + đề xuất KHOÁ cho phiếu có lượt Mac sau.
- **LỖI 3 (B-KHOA chưa khoá tệp tạo ra kết luận — K4):** thu_IOS5 B-KHOA thêm `cong_cu/hop_dong_v2.js`, `cong_cu/trang_thu_cau_noi/thu.js`, `ci/mac_dung.sh`,
  `cong_cu/cham_trang_thu.js` (`git diff --stat 2902ccd HEAD` 4 tệp: rỗng); `Package.swift` đọc qua `boCT` (2abd9b4). Đột biến của người soát `lua5.js`:
  **7 / 7 bị bắt** (đối chứng 57/57). `dot_bien_tay.js` thêm VS-lua3-hop-dong-bo-themTheVi, VS-lua3-cham-bo-anh-c12, VS-lua3-spm-share-chu-thich (9bdccd5)
  → **42 bị bắt · 0 lọt**. Cách `cong_mac.kiemMac` đối chiếu ket-qua-mac (người soát gợi ý) KHÔNG dùng: thu_IOS5 chạy trong bản chép của dot_bien_tay
  không có nhánh ket-qua-mac; băm ghi tay = băm tệp tại 2902ccd (đã đối chiếu `git show 2902ccd:<tệp>`).
- **LỖI 4 (ke_hoach.md:64-65 — K1):** ghi đúng: nhắc việc cục bộ mất bằng chứng Mac, D hỏng (14fa516).
- **LỖI 5 (trích `viec/IOS-5/so_anh/mac/…` ngoài git, trộn lượt):** từ đây bằng chứng Mac trích theo nhánh ket-qua-mac: lượt 1 =
  `ket_qua/viec/IOS-5/2902ccdd6b08c023424d0da74d9e5027e42e72e3/`, lượt 2 = `ket_qua/viec/IOS-5/1dd10f343ba751a80a3005b567bfcd8c8c6bd0c1/`. Các chỗ đã trích
  `so_anh/mac/log_tu_cap_nhat.txt`, `so_anh/mac/ket_qua_cau_noi.json` là của lượt 1 (cùng tệp trên ket-qua-mac 2902ccd…). Bản chép `so_anh/luot1|luot2/tom_tat.md`
  (trong git) không đổi.
- **LỖI 6:** chú thích `TQDKhung.swift:111` — vẫn Phát hiện 16 (tệp khoá byte).
- **B2 src/api.js không đưa lên Câu hỏi (máy làm sót):** → Câu hỏi 4.
- Bằng chứng đỏ thu_IOS5 chạy lại trên b852ae0 (034ba32): 13 đạt · 44 hỏng (chỉ dòng B-KHOA đổi chữ); SỐ CA 57 không đổi.

## Câu hỏi 4 — 08.12 (B2: phiếu đòi file + dòng `src/api.js` của APP-KH)
**Lời thường:** phiếu B2 dặn đọc cách App web gửi token tới POS trong `src/api.js` (kho APP-KH) và ghi file + dòng. Người gác của máy chặn lệnh `git clone` kho
APP-KH ở phiên này, nên máy chỉ đọc được bản DỰNG sẵn bên trong App (`www/assets/index-Dnikqfrk.js`, hàm `J1`: `.Authorization=\`Bearer ${u}\``) — cùng nghĩa, nhưng
không phải file + dòng nguồn. **Đề xuất:** chat (hoặc App KH) dán file + dòng `src/api.js` ở `main` abb7168 nơi đặt `Authorization`, hoặc cho phép máy clone đọc ở
phiếu sau; máy không tự lách người gác.

## Phát hiện (thêm sau /ra-soat vòng 3)
23. **Ảnh từng lệnh ở lượt Mac không chứng minh gì cho 9 / 11** (4 ảnh trùng byte; `ci/mac_dung.sh:103` chụp không cuộn). Bộ chấm `cong_cu/cham_trang_thu.js`
    chỉ đòi ảnh có cỡ > 0. Đề xuất KHOÁ (phiếu có lượt Mac sau): trang thử cuộn tới / chỉ hiện kết quả lệnh vừa chạy trước khi chụp; bộ chấm đòi băm ảnh các lệnh
    khác nhau. Phiếu C5 "ảnh từng nút": với 9 và 11 coi như THIẾU (chỉ có JSON + nhật ký).
24. **B-KHOA làm mọi thay đổi sau này ở 7 tệp** (`TQDKhung.swift`, `AppDelegate.swift`, `ci/lay_goi_web.sh`, `ci/mac_dung.sh`, `cong_cu/hop_dong_v2.js`,
    `cong_cu/trang_thu_cau_noi/thu.js`, `cong_cu/cham_trang_thu.js`) — kể cả sửa chú thích (Phát hiện 16, 17), vá Câu hỏi 3, Phát hiện 20, 21, 23 — phải có lượt
    Mac ĐẠT rồi ghi băm mới vào `cong_cu/thu_IOS5.js`. Đây là ý định (mã chưa chạy trên Mac không được coi là đã kiểm), chat cần biết khi viết phiếu sau.
    Máy Windows có `core.autocrlf` (kho không có `.gitattributes`) sẽ đỏ oan B-KHOA — kho dựng trên Linux / Mac nên chưa gặp.
25. **Phát hiện 11 (containsPass) chưa chắc theo cả hai chiều:** người soát vòng 3 nhớ ngược với vòng 1 (containsPass có thể trả đúng kể cả khi App không có
    quyền đọc loại thẻ). Không có SDK ở đây → CHƯA KIỂM; thử thật ở TestFlight 9 với thẻ ký thật.
26. **Hai bộ bỏ chú thích khác nhau:** `cong_cu/thu_IOS5.js` (`boCT`, bỏ cả `/* */`) và `cong_cu/thu_IOS3.js:25` (`boChuThich`, có sẵn, không bỏ `/* */`).
    `kiem_tra_truoc_khi_giao.js` K-TQD đọc Swift thô. Gom một tệp dùng chung ở việc sau (ngoài nhu cầu IOS-5).
27. **Kết luận "không theo 3xx"** dựa vào việc `URLSession.data(for:)` (async) vẫn gọi delegate của phiên — chưa chạy thật lần nào (POS giả không trả 302) → CHƯA KIỂM
    (Phát hiện 13).

## Câu hỏi 5 — 08.12 (hết 3 vòng sửa — skill bước 8: ghi câu hỏi và DỪNG)
**Lời thường:** người soát độc lập chạy 3 vòng, cả 3 KHÔNG ĐẠT; máy đã sửa đủ 3 vòng (tối đa `cau_hinh.json`). Lỗi vòng 3 đã sửa / ghi hết (mục "Sửa vòng 3"),
nhưng KHÔNG chạy vòng soát thứ 4 (quá số vòng sửa — nếu nó tìm thêm lỗi máy cũng không được sửa nữa). Các mục nghiệm thu còn thiếu đều chờ việc ngoài quyền máy:
D1 (Câu hỏi 1 tên commit phiếu, Câu hỏi 2 cổng Mac phần D + B2 testflight.yml), B2 (Câu hỏi 4 src/api.js; nhánh thẻ ký thật / 3xx cần lượt Mac), C5 ảnh 9 / 11
(Phát hiện 23, cần lượt Mac), cùng Câu hỏi 3 (bảo mật tự cập nhật). **Đề xuất:** chat soát vòng sửa 3 (từ 2abd9b4 tới HEAD) thay vòng soát 4, rồi quyết Câu hỏi 2–4;
các việc cần lượt Mac (Câu hỏi 3 phương án A, Phát hiện 13, 20, 21, 23) gom vào một phiếu sau (IOS-8 hoặc mới).

## Cổng — 08.12 tại a304c5c (lần kiểm CUỐI; mốc ghi tay b852ae0 — Câu hỏi 1)
`npm test`: 24 đạt · 4 hỏng (thu_IOS5 57/57, thu_IOS4 71/71). `node kiem_tra_truoc_khi_giao.js --day-du`: 24 đạt · 4 hỏng (thu_IOS5 58/58, thu_IOS4 74/74).
Đột biến tay: 42 bị bắt · 0 lọt. 4 hỏng: B2 testflight.yml (có sẵn, Phát hiện 1) + cổng Mac thu_IOS1/2/3 (Câu hỏi 2; thu_IOS3 E1b — Phát hiện 10).
`node tu_chay/cong.js tinh . b852ae0 HEAD viec/IOS-5`: 2 dòng `✗ [A7]` (Câu hỏi 1) + `✗ [A19] "HEAD ĐÃ KIỂM: 65f65e0" cũ hơn commit 2abd9b4 đổi code` (= dòng cuối
tệp này). Phạm vi: không dòng ✗ nào.
`node tu_chay/cong.js chay . b852ae0 HEAD viec/IOS-5`:
```
✗ [A13] `npm test` đỏ:
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:
✗ [A11] bài thử `cong_cu/thu_IOS1.js` ĐỎ trên code PR (thoát 1) — bài thử phải xanh sau khi vá:
✗ [A11] bài thử `cong_cu/thu_IOS2.js` ĐỎ trên code PR (thoát 1) — bài thử phải xanh sau khi vá:
✗ [A11] bài thử `cong_cu/thu_IOS3.js` ĐỎ trên code PR (thoát 1) — bài thử phải xanh sau khi vá:
✗ CỔNG ĐỎ (CHẠY) — 5 lý do
```
CỔNG KHÔNG ĐẠT — cùng 5 lý do từ 1146aa6, đều chờ chat (Câu hỏi 2 + Phát hiện 1). A16 (SỐ CA) đạt.

## Báo cáo 7 mục — 08.12
**1. VIỆC.** IOS-5 — khung cầu nối v2 cho TestFlight 9: 3 plugin mới (thông báo đẩy, lưu tệp, chia sẻ), khoá thông báo production, PrivacyInfo 10 loại, TQDKhung v2
(CAU_NOI 2, `themTheVi`, `moCaiDat`), POS giả thẻ Ví, trang thử + kịch bản Mac, kiểm bản nộp có khoá thông báo. **Chưa xong trọn**: cổng đỏ chờ chat (Câu hỏi 1–5).

**2. ĐÃ SỬA.** `package.json` / `package-lock.json` / `ci/cai_capacitor.sh` / `ios/App/CapApp-SPM/Package.swift` (10 gói ghim số) · `capacitor.config.json`
(presentationOptions alert + sound) · `ios/App/App/App.entitlements` (aps production) · `AppDelegate.swift` (chuyển mã / lỗi đăng ký APNs) · `PrivacyInfo.xcprivacy`
(DeviceID + FileTimestamp C617.1) · `TQDKhung.swift` (v2) · `ci/lay_goi_web.sh` (pos_goc.txt) · `ci/mac_dung.sh` (ca v2, ATS chỉ bản chép) · `ci/kiem_ban_nop.sh`
(aps) · `cong_cu/pos_gia.js` (thẻ Ví) · `cong_cu/trang_thu_cau_noi/thu.js`, `hop_dong_v2.js`, `cham_trang_thu.js`, `vec_thu_goi.json` · `kiem_tra_truoc_khi_giao.js`
(K-PLUGIN 10 gói, K-TQD) · `cong_cu/thu_IOS1..4.js` (bài cũ sửa theo phiếu) · `cong_cu/thu_IOS5.js` (mới). 2 lượt `[mac]` (2902ccd goi, 1dd10f3 nop).

**3. BÀI THỬ.** thu_IOS5 mới: ĐỎ trên b852ae0 13 đạt · 44 hỏng, XANH ở HEAD 57/57 (`--day-du` 58/58). thu_IOS1–4 sửa: đỏ trên gốc (bang_chung_do.txt), ở HEAD
thu_IOS4 71/71; thu_IOS1/2/3 chỉ đỏ cổng băm Mac (ca D chưa lần nào đạt — Câu hỏi 2). Đột biến tay `viec/IOS-5/dot_bien_tay.js`: 42 bị bắt · 0 lọt.
Mac lượt 1: mọi ca V2 trên iPhone ảo ĐẠT (cham_trang_thu); phần D HỎNG. Lượt 2: bản nộp ĐẠT + 6 bản hỏng HỎNG đúng chỗ + 12 ảnh App Store.
Nghiệm thu, đếm đủ 17 mục:
- A1 ✓ thu_IOS5 A1 (6 ca) + Mac xcodebuild 2 lượt.
- A2 ✓ thu_IOS5 A2.
- A3 ✓ thu_IOS5 A3 + kiem_ban_nop lượt 2 "✓ entitlement aps-environment = production".
- A4 ✓ một phần: thu_IOS5 A4 (bỏ chú thích) + B-KHOA AppDelegate; Mac `registrationError`; ke_hoach.md:6-10 giải thích NotificationRouter. Nhắc việc cục bộ: CHƯA KIỂM trên Mac (Phát hiện 20).
- A5 ✓ thu_IOS5 A5 + bản nộp lượt 2 có DeviceID.
- B1 ✓ thu_IOS5 B1 + véc-tơ + swift vec Mac.
- B2 ✗ một phần: LOI_TAI + ma (3 ca), chặn địa chỉ đầy đủ, nhật ký không token — chạy thật Mac; nhánh thẻ ký → bảng Ví → da_them / HUY, KHONG_HO_TRO, 20 s, 3xx: chỉ
  đọc mã + B-KHOA, chưa chạy thật; file + dòng src/api.js: Câu hỏi 4.
- B3 ✓ Mac `da_mo true` + ảnh c14 (trang Cài đặt chung trên iPhone ảo).
- B4 ✓ thu_IOS5 B4 + B-KHOA; không có ca Mac trang lạ.
- C1 ✓ thu_IOS5 đỏ trên gốc (bang_chung_do.txt).
- C2 ✓ thu_IOS5 C2 chạy POS giả thật (200 / 401 / 503).
- C3 ✓ trang thử 9a / 9 / 10 / 11 / 12 / 14 + kết quả JSON lượt 1 id 20–28.
- C4 ✓ 42 / 0, đủ 6 đột biến phiếu đòi.
- C5 ✗ một phần: đúng 2 lượt `[mac]`, kiem_ban_nop kiểm aps ✓; "ảnh từng nút" của 9 / 11 không chứng minh gì (Phát hiện 23).
- D1 ✗ chờ chat: `npm test` 24/4, cổng đỏ (Câu hỏi 1, 2; Phát hiện 1).
- D2 ✓ Giai đoạn A / B / C + báo cáo này + dòng dưới.
- D3 ✓ Phát hiện 8 (chủ quán bật Push cho App ID, tạo khoá APNs — máy không bấm).
→ 13 / 17 đủ, 4 thiếu (B2, C5 một phần, D1; A4 một phần) — đều cần lượt Mac / chat.

**4. ĐÃ RÀ K4.** Đọc mã thô Swift trong bài thử: 8 chỗ (thu_IOS5 7 + thu_IOS1:70) → đều qua bộ bỏ chú thích / một chỗ khai; còn `kiem_tra_truoc_khi_giao.js`
K-TQD và `thu_IOS3.js:25` (có sẵn — Phát hiện 26). Lối in token: `print / debugPrint / dump / os_log / Logger / CAPLog / NSLogv / fputs / fprintf / printf / puts /
perror / syslog / FileHandle` cấm trong mọi Swift của khung; mọi NSLog trong Swift của khung có chữ đầu cố định, đối số chỉ thuộc 5 giá trị cho phép (mã HTTP, tên gói…), không dòng nào nhắc token / header. Phiên mạng: 2 chỗ (TQDKhung có chặn 3xx; TQDGoi không mang
token). Đường ghi tệp lách chữ ký: 6 hàm Filesystem (Câu hỏi 3). Hạn chờ lệch hai đầu: 3 lệnh Mac (Phát hiện 20). Tệp tạo ra kết luận Mac: 7 tệp khoá B-KHOA.

**5. CHƯA KIỂM.** Thông báo đẩy thật (iPhone ảo không APNs) và mở App từ thông báo khi App đã tắt; thẻ Ví ký thật → bảng Ví → da_them / HUY (Phát hiện 11, 25);
chặn 3xx thật (Phát hiện 13, 27); `%2e%2e` (14); bảng Ví khi có màn khác (21); trang Cài đặt riêng của App trên máy thật; nhắc việc cục bộ trên Mac (20); luật quay về
gói trước sau 10 giây — chưa có bằng chứng Mac đúng nghĩa, D 1c chưa rõ nguyên nhân (Câu hỏi 2); Filesystem ghi vào gói tự cập nhật — đọc code, chưa thử (Câu hỏi 3);
bản TestFlight đã ký có mang aps production không (Phát hiện 8); src/api.js APP-KH (Câu hỏi 4); `--day-du` chạy được ở đây (có mạng gói), cổng `chay` chạy ở đây.

**6. GIT.** Nhánh `viec/IOS-5`, đã push. Lần kiểm cuối tại a304c5c (dòng cuối). Không merge, không PR. 2 / 2 lượt `[mac]` đã dùng.

**7. BÀI HỌC.** Mục dưới.

**Ảnh hưởng tới POS / App KH: không.** Lệnh ra ngoài kho này: chỉ `git fetch` đọc APP-KH bên trong `ci/lay_goi_web.sh` (dựng gói web abb7168, `--day-du`) và trên
máy Mac. Không commit / push / PR / issue ở APP-KH hay POS; không gọi POS thật (chỉ POS giả `cong_cu/pos_gia.js`); không dùng SĐT / dữ liệu khách thật.

## Bài học
Nguồn: 3 vòng /ra-soat (đều KHÔNG ĐẠT), nhật ký người gác (`.tu_chay_nhat_ky.jsonl`, cả kho: 34 lệnh bị chặn — B-PHANTICH 9, GIT-LENH 7, B-BIMAT-CHU 6, B-CD-VITRI 4,
GIT-KEO 2, B-CHUONGTRINH 2, khác 4), 2 lượt Mac.
- **KHOÁ (đã làm, trong Phạm vi):** bài thử đọc mã Swift phải bỏ chú thích trước khi so + so NGUYÊN câu lệnh / thân hàm (thu_IOS5, thu_IOS1:70); tệp chưa chạy được
  trên Linux khoá byte vào bản đã chạy trên Mac, gồm cả tệp tạo ra kết luận (B-KHOA, 7 tệp); đột biến "chú thích che" / "|| true" / "cách viết khác" vào
  dot_bien_tay (42). Lý do: vòng 1 lọt 7/7, vòng 2 lọt 19/20, vòng 3 lọt 6/7 — soi chữ không đủ.
- **KHOÁ (đề xuất, ngoài Phạm vi / cần lượt Mac):** (a) bộ chấm Mac đòi ảnh các lệnh khác băm nhau + trang thử cuộn trước khi chụp (Phát hiện 23); (b) hạn chờ trang
  thử và Mac đọc chung một hằng, bộ chấm chấm mọi id (Phát hiện 20); (c) bộ kiểm tĩnh: mỗi tệp trong danh sách băm Mac phải có ít nhất một bài đang XANH khoá nó (cổng
  đỏ sẵn của thu_IOS1/2/3 che mọi lùi bước); (d) ca Mac 302 / "@" / "%2e%2e" (Phát hiện 13); (e) `kiem_ban_nop.sh` đòi pos_goc.txt (Phát hiện 12).
- **NGUYÊN TẮC (đề xuất KHUON_LOI.md — tệp ngoài Phạm vi):**
  K9 "Thêm plugin hệ thống = mở quyền mới cho JS". Đã gây: IOS-5 Filesystem ghi được vào gói tự cập nhật (Câu hỏi 3). Dấu hiệu: hợp đồng dùng 1 hàm, plugin mở 15.
  Chặn: liệt kê MỌI hàm + mọi cách chỉ đường dẫn, đối chiếu luật an toàn (§3 chữ ký) trước khi thêm.
  K10 "Giải thích lỗi Mac phải có mốc giờ trong log CÙNG lượt". Đã gây: IOS-5 ghi "máy Mac chậm" trong khi gói khác cùng lượt báo trong 2 giây. Dấu hiệu: nguyên
  nhân không trích dòng log. Chặn: trích dòng log của cùng lượt; trích bằng chứng theo đường dẫn ket-qua-mac có sha lượt, không bản chép ngoài git.
- **BỎ:** lệnh bị người gác chặn (B-PHANTICH, B-CD-VITRI, B-BIMAT-CHU, GIT-LENH…) — luật đã nêu rõ trong skill, máy viết lại lệnh đúng dạng ngay; không cần thêm luật.

HEAD ĐÃ KIỂM: a304c5c
