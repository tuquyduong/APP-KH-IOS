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
- ✗ Phần D tự cập nhật (code TQDGoi / mac_dung phần D KHÔNG đổi ở IOS-5): D 1c · 2b · 2c · 2e · 8a–8d · 9b · 11c · 3 (KY, THIEU, BAM, CAUNOI, CU) · 12b · 5a.
  Nhật ký `log_tu_cap_nhat.txt`: 08:34:33.5 mở gói THỬ 1 (đang thử) → 08:34:44.7 "không báo sẵn sàng trong 10 giây — về gói gốc" (máy Mac chậm: bật iPhone ảo 106 s,
  swift vec 119 s / lượt ĐẠT IOS-4: 93 s, 95 s) = ĐÚNG kiểu hỏng lượt 4 IOS-4 (ngoại lệ chat 05.12, chuyển IOS-8). Rồi 08:35:45 gói THU2 — gói thử dựng để KHÔNG
  báo — lại "báo sẵn sàng — giữ" → các ca sau lệch gói. Xem Câu hỏi 2.

## Câu hỏi 2 — 08.12 (chặn: cổng Mac thu_IOS2 / thu_IOS3 xanh; KHÔNG chặn khung v2)
**Lời thường:** phần thử "tự cập nhật" trên máy Mac hỏng vì HAI lý do, đều không do IOS-5:
(1) như IOS-4 lượt 4: máy Mac chậm, gói thử mở lần đầu không kịp báo sẵn sàng trong 10 giây → khung quay về gói gốc đúng luật an toàn;
(2) MỚI lộ ra: gói thử được dựng TỪ gói web thật (`cong_cu/tao_goi_thu.js`). Từ IOS-4 C1 gói web là `abb7168` — App web này TỰ gọi `TQDKhung.goiSanSang()` khi mở
(`www/assets/index-*.js`: `useEffect(() => (QM(), …))`, `QM` = gọi goiSanSang một lần). Nên gói thử "không báo sẵn sàng" (THU2, NEN, TAT…) vẫn báo → bài thử D sai tiền đề.
Các lượt `goi` của IOS-4 chạy với gói cũ `ab97385` (chưa có cầu nối) nên chưa lộ.
**Đề xuất:** (a) chat duyệt ngoại lệ cổng Mac thu_IOS2 / thu_IOS3 cho IOS-5 như 05.12 (code tự cập nhật không đổi; V2 đạt đủ); (b) việc sau (IOS-8, cùng chỗ nới 10 giây):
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
