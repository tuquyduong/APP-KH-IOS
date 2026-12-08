# IOS-4 — trạng thái

## Bước 1 — đối chiếu bản chụp (03.12, giờ máy)
- Nhánh: `viec/IOS-4` · `git status --short`: sạch.
- `git rev-parse --short HEAD FETCH_HEAD`: `48a7769` · `48a7769` (bằng nhau — không kéo).
- `git log --oneline -3`:
  - `48a7769 PHIEU: IOS-4 — A4 khop nhan App Store (9 loai: them OtherFinancialInfo)`
  - `67847ad PHIEU: IOS-4`
  - `a791666 SO VIEC: mo IOS-4 (Opus)`
- `npm test` trên gốc: 24 đạt · 0 hỏng.

## Ghi chú người gác (bước 2)
- `git ls-remote` / `curl` APP-KH bị chặn (GIT-LENH, CURL-HOST). Không lách: đọc APP-KH qua (a) `bash ci/sha_app_kh.sh` (main = `0393fdd…`),
  (b) agent đọc trang công khai raw.githubusercontent.com (hợp đồng `/api/kh` đọc được; cây tệp `src/` bị GitHub trả 403), (c) gói web dựng bằng `bash ci/lay_goi_web.sh`.

## Câu hỏi — 03.12 (KHÔNG chặn A + B ngay; chặn bước "npm test xanh" cuối A + B)
**Kể lại bằng lời thường:** ba bài thử cũ `thu_IOS2.js`, `thu_IOS3.js` có "cổng băm máy Mac": mọi tệp máy Mac dùng phải TRÙNG BẢN của một lượt Mac ĐẠT.
Phiếu bắt sửa đúng các tệp nằm trong danh sách băm đó: `ios/App/App/PrivacyInfo.xcprivacy` (A4 — có trong băm thu_IOS2 + thu_IOS3), `cong_cu/pos_gia.js`
(B1/B2 — thu_IOS2 + thu_IOS3), `ci/kiem_ban_nop.sh`, `ci/mac_nop.sh` (A1–A3 — thu_IOS3). `thu_IOS1.js` không bị (máy không sửa tệp nào trong băm của nó).
Hệ quả (code đọc: thu_IOS2.js:102-117, thu_IOS3.js:248-258, cong_cu/cong_mac.js:60-63):
1. Sau khi sửa, thu_IOS2 + thu_IOS3 ĐỎ ở dòng băm tới khi có lượt Mac mới cùng tệp. thu_IOS2 + thu_IOS3 đòi ca bắt buộc của phần `[mac] goi` (D 11b, D 8d, swift vec…);
   lượt `[mac] nop` (A5, C2) KHÔNG chạy phần đó → dù A5 + C2 đạt, hai bài vẫn đỏ nếu không có một lượt `[mac] goi`.
2. Lượt A5 theo phiếu PHẢI hỏng (bản thật thiếu cầu nối) → thu_IOS3 (đòi "- ✓ C3" + log `c3_dung_ban_nop.log` "✓ BẢN NỘP ĐẠT", thu_IOS3.js:276-292) còn đỏ tới C2.
3. A2 bắt buộc cầu nối → bản `.app` giả "đạt" của thu_IOS3 C2 (thu_IOS3.js:143-152) phải có thêm `public/cau_noi.json` + một tệp `.js` có `goiSanSang`,
   nếu không ca "C2 bản đủ điều kiện → ĐẠT" đỏ. Mục `## Bài thử cũ sửa` của phiếu chỉ cho thu_IOS3 "đổi số loại 7 → 9 và mẫu 8791".
**Đề xuất (máy làm theo nếu chat đồng ý):**
- (a) Thêm vào `## Bài thử cũ sửa`: thu_IOS3 — C2 bản giả "đạt" thêm cầu nối (hệ quả A2); danh sách `MAC` của thu_IOS2 + thu_IOS3 thêm lượt Mac mới của IOS-4 (chỉ đổi
  sha / bản chép tom_tat, không nới luật cổng, không bớt tệp / ca).
- (b) Lượt dự phòng (D4) dùng làm `[mac] goi` ngay sau A5 (trước 07.12) để thu_IOS2 + thu_IOS3 có đủ ca phần `goi` với tệp mới — nếu không, hai bài đỏ tới khi có lượt goi.
  Hoặc chat cho thêm 1 lượt (thành 4) để vẫn giữ 1 dự phòng cho C2.
- (c) Từ A5 tới C2, thu_IOS3 đỏ ở cổng Mac (lý do 2) là ĐÚNG (bản nộp thật chưa đạt) — máy ghi rõ, không lách.
Trong lúc chờ, máy làm A + B + thu_IOS4 + lượt A5 (đủ để chạy, không phụ thuộc câu trả lời).

## Máy Mac — lượt 1/3 (A5) `[mac] nop khong anh` — đẩy 03.12
- Lý do: khối A + B xong trên Linux (thu_IOS4 47/48 — chỉ còn A5; hàm c3 thử nháp trên .app giả: bản đủ ĐẠT, bản hỏng pos_gia / .map / CapacitorHttp / chụp ảnh đúng số điều kiện).
- Thử nháp bắt được trước lượt Mac: bản hỏng `pos_gia` (tệp có `http://localhost:8790`) hỏng 3 điều kiện (pos_gia.txt, localhost, localhost:879x), không phải 1 → sửa.
- Mong đợi: bản thật (goi_web ab97385) HỎNG đúng 2 điều kiện cầu nối; bản đủ ĐẠT; 6 bản hỏng đúng chỗ; PrivacyInfo 9 loại trong .app; không chụp ảnh. Dòng "- ✗ C3 …" + Tổng HỎNG là ĐÚNG ý.

## Giai đoạn B — 03.12 (Linux xong; chụp ảnh ở khối C)
- Đã làm: `cong_cu/anh_app_store/menu.js` MỚI (đọc + kiểm chặt `viec/IOS-4/menu_that.json`, ảnh `anh_mon/` JPEG / WebP vuông, slug như App web ab97385 `eh`/`mv`,
  màn 2 = `menu/<nhóm đầu>`, màn 3 = `mon/<slug món đầu>`); `pos_gia.js --anh [--menu]` trả menu thật + ảnh ở `/api/pos/products/anh/<ma>/<8 hex>` (hợp đồng /api/kh v21),
  menu sai → DỪNG nói dòng; không có tệp → mẫu IOS-3 nguyên; `hat_giong.js` với menu thật bỏ `kh_menu` IOS-3 đã nhớ, giỏ = món đầu (agent soát kế hoạch bắt chỗ này);
  `mac_nop.sh` màn 2 / 3 lấy từ menu.js.
- Xanh: thu_IOS4 B1 (18 ca), B2 (3), B3 (4), B4 (`--day-du`, Chromium + gói web POS giả ab97385: 6 màn đúng đường dẫn, màn 2 nhóm đầu tên + giá + ảnh, màn 3 tên + giá + ảnh).
- Còn: khối C (chờ lời nhắn "làm khối C" + menu thật của chat).

## Giai đoạn A — 03.12 (Linux xong; A5 chờ kết quả lượt Mac 1)
- Đã làm: `kiem_ban_nop.sh` — `localhost:879x` thay `8791` trần, `.map` hỏng, CapacitorHttp bật hỏng, CFBundleVersion = SO_BAN_DUNG (khi có), BẮT BUỘC `cau_noi.json`
  (`cau_noi` nguyên ≥ 1) + `.js` có `goiSanSang` ("chờ App KH gộp KH-IOS-WEB-1"); `mac_nop.sh c3()` bỏ `set -e`, mỗi bước `|| exit 1`, bản ĐỦ (bản thật + cầu nối GIẢ nếu
  thiếu, chỉ trong thư mục tạm) + 6 bản hỏng mỗi bản HỎNG đúng số điều kiện, kết luận bản thật ở bước cuối, `khong anh` bỏ chụp; PrivacyInfo 9 loại; K-RIENGTU 9 loại, luôn chạy.
- Xanh: thu_IOS4 A1 (9), A2 (5), A3 (3), A4 (5). Đột biến tay `viec/IOS-4/dot_bien_tay.js` **19 bị bắt · 0 lọt** (đối chứng chỉ đỏ ở cổng Mac A5).
- `npm test`: 22 đạt · 3 hỏng — đúng 3 cổng máy Mac: thu_IOS4 A5 (chờ lượt 1), thu_IOS2 + thu_IOS3 (băm tệp — Câu hỏi 03.12, chưa trả lời).
- Bài thử cũ sửa: thu_IOS3 D2 7 → 9 loại, ca `8791` → `localhost:8791`, C2 bản giả thêm cầu nối (phần cuối chờ chat duyệt — Câu hỏi 03.12 (a)).

### Bảng chỗ vá → đột biến (viec/IOS-4/dot_bien_tay.js — chạy `node viec/IOS-4/dot_bien_tay.js`)
| Chỗ vá | Đột biến |
|---|---|
| kiem_ban_nop A2 cau_noi.json / goiSanSang | VS-bo-kiem-cau-noi-json, VS-bo-kiem-goiSanSang |
| kiem_ban_nop A1 localhost:879x / .map / CapacitorHttp / số bản dựng | VS-8791-tran, VS-kiem-bo-map, VS-kiem-bo-CapacitorHttp, VS-kiem-bo-so-ban-dung |
| PrivacyInfo A4 | VS-bo-OtherDataTypes, VS-bo-OtherFinancialInfo, VS-them-Health |
| K-RIENGTU luôn chạy | VS-k-riengtu-bo-qua-khi-thieu-plist |
| mac_nop c3 A3 | VS-bo-exit-1-mot-buoc-c3, VS-c3-lai-dua-set-e |
| menu.js B1 / B3 | VS-pos-gia-nhan-gia-am, VS-pos-gia-bo-qua-nhom-khong-ton-tai, VS-anh-khong-kiem-vuong, VS-slug-khong-bo-dau, VS-nhom-dau-theo-thu-tu-tep |
| mac_nop màn 3 / hat_giong máy mẫu | VS-man-mon-viet-cung, VS-hat-giong-giu-menu-cu |

## Phát hiện — 03.12
1. `ci/kiem_ban_nop.sh` vẫn chặn chuỗi `localhost` TRẦN (phiếu chỉ cho sửa mẫu `8791`; máy không nới). Nếu gói App web mới (có cầu nối KH-IOS-WEB-1) nhúng chuỗi kiểu
   `capacitor://localhost` thì C2 sẽ chặn oan đúng sáng nộp. Máy chưa kiểm được main mới (không đọc được `src/` — GitHub 403). Đề xuất: chat soát lượt C2 / thử `npm test -- --day-du`
   với sha mới trước 07.12; nếu dính, đổi thành `localhost:\d` / `http://localhost`.
2. Cùng loại lỗi `set -e` (bước giữa hỏng mà chỉ lệnh cuối quyết định ✓) còn ở `ci/mac_dung.sh` `chuan_bi_d` (:154-185) và `cau_noi_c` (:114-145) — không dùng `set -e` nên
   bộ dò A3 không bắt; nằm ngoài phiếu (A3 nói c3) + trong băm thu_IOS1/2 → việc sau.
3. `kiem_ban_nop.sh` chỉ đòi `cau_noi ≥ 1` (đúng phiếu); CLAUDE.md §3 (d) còn đòi `cau_noi.json ≤ số khung hỗ trợ` (TQDKhung.CAU_NOI = 1) — chưa kiểm ở bản nộp. Việc sau.
4. `viec/IOS-3/dot_bien_tay.js` đột biến `VS-kiem-bo-localhost` không còn khớp chữ (danh sách mẫu đổi) — tệp việc cũ, không chạy trong `npm test`; máy không sửa.

## Máy Mac — lượt 1/3 KẾT QUẢ (f7f8824, `[mac] nop khong anh`, job success, Tổng 200 s · HỎNG — đúng ý) — `viec/IOS-4/so_anh/luot1/tom_tat.md`
- Bản thật (goi_web ab97385): `c3_dung_ban_nop.log` HỎNG đúng 2 điều kiện: `public/cau_noi.json …` và `goiSanSang …` ("chờ App KH gộp KH-IOS-WEB-1"); không điều kiện nào khác.
- `c3_ban_nop.txt`: CFBundleVersion 1, `./PrivacyInfo.xcprivacy` có OtherDataTypes + OtherFinancialInfo (9 loại).
- Bản đủ (bản thật + cầu nối giả): ✓ BẢN NỘP ĐẠT. 6 bản hỏng HỎNG đúng chỗ: pos_gia (3 điều kiện), khoa_rong, cau_vi_tri, co_map, capacitor_http (1), ban_chup_anh (2).
- Không chụp ảnh. "- ✗ C3 …" chỉ do bản thật chưa có cầu nối (bước cuối `[ "$THAT" = 0 ]`).
- thu_IOS4 `MAC_A5` = f7f8824 → **48 đạt · 0 hỏng**; đột biến tay 19 bị bắt · 0 lọt (đối chứng xanh hẳn).

## Giai đoạn A — hoàn tất A5 (03.12)
- A1–A5 có bằng chứng (thu_IOS4 A1 ×9, A2 ×5, A3 ×3, A4 ×5, A5 log ket-qua-mac). Lượt Mac đã dùng: 1/3.
- `npm test`: 23 đạt · 2 hỏng — chỉ cổng băm Mac của thu_IOS2 + thu_IOS3 (Câu hỏi 03.12: cần (a) duyệt "Bài thử cũ sửa" + (b) một lượt `[mac] goi`). thu_IOS3 còn đỏ thêm
  tới C2 vì lượt A5 có "- ✗ C3" (đúng ý: bản nộp thật chưa đạt).
- **DỪNG** chờ trả lời Câu hỏi 03.12 và lời nhắn "làm khối C". Không làm khối C.

## Trả lời Câu hỏi 03.12 — chat iPhone + chủ quán, 04.12 07:00 (chép lại)
(a) ĐỒNG Ý thêm vào "Bài thử cũ sửa": thu_IOS3 bản .app giả "đạt" có cầu nối (cau_noi.json + goiSanSang); thu_IOS2 / thu_IOS3 nhận lượt Mac của IOS-4 vào danh sách — không nới ca nào.
(b) Cho THÊM 1 lượt `[mac]` (tổng 4): lượt 2 = `[mac] goi` ngay sau phần dưới; lượt 3 = C2 sáng 07.12; lượt 4 = dự phòng 07.12. Trước lượt 2, cùng lần đẩy:
  (1) `ci/kiem_ban_nop.sh` cho phép riêng chuỗi `capacitor://localhost`, vẫn chặn mọi localhost khác, 127.0.0.1, localhost:879x; 1 ca đạt + 1 ca hỏng;
  (2) kiểm `cau_noi.json` ≤ số cầu nối khung hỗ trợ (đọc từ khung — hiện 1), ca hỏng `cau_noi: 2` + 1 đột biến tay.
Phát hiện 2 (mac_dung.sh `chuan_bi_d` / `cau_noi_c` cùng kiểu lỗi set -e) → ghi sang việc sau (IOS-8). Phát hiện 1 + 3 → làm ở (1) + (2) dưới đây.

## Làm theo trả lời 04.12
- (1) `kiem_ban_nop.sh`: bỏ đúng `capacitor://localhost` (không dính cổng / đường dẫn: `(?![\w:.-])`) trước khi dò; ca thu_IOS4: chỉ `capacitor://localhost` → ĐẠT (đỏ trên gốc);
  `capacitor://localhost` + `http://localhost` → HỎNG; `capacitor://localhost:8791` → HỎNG 2 điều kiện.
- (2) đọc `static let CAU_NOI = n` trong `ios/App/App/TQDKhung.swift`; `cau_noi` của gói > n → HỎNG; không đọc được khung → HỎNG (thiếu cau_noi.json chỉ tính 1 lần ở dòng trên).
  Ca thu_IOS4 `cau_noi: 2` + `không đọc được TQDKhung.swift` (đỏ trên gốc). Bản .app giả của thu_IOS3 / thu_IOS4 chép thêm TQDKhung.swift.
- Đột biến tay thêm: VS-bo-kiem-cau-noi-toi-da, VS-khung-khong-doc-duoc-van-dat, VS-cho-moi-localhost → 22 bị bắt · 0 lọt.
- thu_IOS4 A5 nhận lượt nop mà bản thật ĐẠT **hoặc** HỎNG đúng 2 điều kiện cầu nối, có ảnh hay không (một lượt đạt trọn là đủ); TEP_A5 thêm TQDKhung.swift.
- Hệ quả: kiem_ban_nop.sh đổi → A5 (thu_IOS4) và cổng băm thu_IOS3 ĐỎ tới lượt 3 (C2, 07.12) — lượt 2 `[mac] goi` không chạy C3. thu_IOS2 phải XANH sau lượt 2.
- `npm test` trước lượt 2: 22 đạt · 3 hỏng — chỉ 3 cổng băm Mac (thu_IOS2, thu_IOS3, thu_IOS4 A5). `thu_IOS4 --day-du`: 55 đạt · 1 hỏng (A5).

## Máy Mac — lượt 2/4 KẾT QUẢ (9362135, `[mac] goi`, Tổng 1714 s · ĐẠT) — `viec/IOS-4/so_anh/luot2/tom_tat.md`
- IOS-1 (dựng, mở, chụp, mất POS) + IOS-2 (Swift véc-tơ 86/0, tự cập nhật D1–D12) + C2 trang thử cầu nối: tất cả ✓.
- thu_IOS2 `MAC` = [9362135] (lượt IOS-3 c7b01e2 bỏ: lệch tệp) → thu_IOS2 XANH ở 9362135+bản chép. thu_IOS3 `MAC` = [9362135], C3 + 12 ảnh chờ lượt nop.

## Thêm vào khối A — chat iPhone 04.12 10:15 (Team ID đã có) — A6 Universal Link
- `ios/App/App/App.entitlements`: đúng 1 khoá `com.apple.developer.associated-domains` = [`applinks:tuquyduong.com`]. pbxproj: `CODE_SIGN_ENTITLEMENTS = App/App.entitlements`
  ở Debug + Release của target App (không đụng cấu hình cấp dự án). Không Team ID trong kho. Dựng Mac không ký (`CODE_SIGNING_ALLOWED=NO`) không đổi.
- thu_IOS4 A6 ×4 (3 đỏ trên gốc — bang_chung_do.txt), đột biến VS-bo-dong-CODE_SIGN_ENTITLEMENTS → 23 bị bắt · 0 lọt. TEP_A5 thêm App.entitlements.

## Câu hỏi — 04.12 (A6 + lượt Mac) — CHẶN đẩy
1. **"Gộp vào cùng lần đẩy với lượt [mac] goi" không làm được nữa**: lượt 2 đã đẩy (9362135) TRƯỚC khi máy nhận tin 10:15, và đã chạy xong ĐẠT. A6 đổi
   `project.pbxproj` + thêm tệp dưới `ios/` → băm Mac của thu_IOS1/2/3/4 lại lệch; cần một lượt Mac nữa có A6.
   Đề xuất: lượt 3 (07.12) đẩy `[mac]` KHÔNG kèm goi/nop = chạy "ca hai" (IOS-1 + IOS-2 + C3 + ảnh, ~45–55 phút) → một lượt làm xanh cả 4 bài; lượt 4 vẫn dự phòng.
   Máy đã commit A6 trên máy nhưng CHƯA đẩy (theo lời "không đẩy riêng") — chờ lệnh: (a) đẩy ngay không `[mac]` (không tốn phút Mac), hay (b) giữ tới lượt 3.
2. **Bài thử cũ phải sửa (chưa có trong "Bài thử cũ sửa")**:
   - `cong_cu/thu_IOS1.js:50` ca "B5 Universal Link CHƯA bật (không entitlements associated-domains)" — trái ngược A6, đỏ. Đề xuất: đổi thành "B5 Universal Link chỉ
     applinks:tuquyduong.com" (thu_IOS4 A6 đã kiểm kỹ) — hoặc bỏ ca, để thu_IOS4 giữ.
   - `cong_cu/thu_IOS2.js` ca "mọi tệp theo dõi dưới ios/ nằm trong băm gộp" — thiếu `ios/App/App/App.entitlements`: thêm tệp vào `TEP_MAC` của thu_IOS2 (và thu_IOS1
     cho đồng bộ). Thêm tệp = chặt hơn, không nới.
3. Phát hiện (không chặn): Universal Link chỉ chạy khi `https://tuquyduong.com/.well-known/apple-app-site-association` có `<TeamID>.com.tuquyduong.app` — việc App KH
   (Cloudflare). Khoá ký tự động phải bật Associated Domains cho App ID (ký tự động bằng khoá App Store Connect thường tự bật; nếu lượt ký báo lỗi capability → chủ quán bật
   ở Apple Developer).
- `npm test` hiện: 21 đạt · 4 hỏng — thu_IOS1 (B5 + băm Mac), thu_IOS2 (băm Mac + tệp ngoài băm), thu_IOS3 (băm + C3/ảnh chờ nop), thu_IOS4 (A5 chờ nop).

## Lời nhắn chủ quán + chat iPhone 04.12 13:20 (THAY 10:15 + 10:40 — máy chưa nhận 10:40) — chép lại
(1) Associated Domains: App.entitlements = [applinks:tuquyduong.com]; CODE_SIGN_ENTITLEMENTS = App/App.entitlements mọi cấu hình target App; KHÔNG Team ID trong kho.
(2) ITMS-90683 (TestFlight bản 7, chủ quán chọn A 13:13): thêm NSLocationAlwaysAndWhenInUseUsageDescription, câu NGUYÊN VĂN = WhenInUse (§8) — ngoại lệ duy nhất
    cho "không thêm quyền mới"; KHÔNG xin Always, KHÔNG UIBackgroundModes location. kiem_ban_nop + K-plist: hai câu trùng từng byte, trùng §8; ca hỏng lệch một chữ / thiếu khoá.
(3) Bài thử cũ sửa (duyệt): thu_IOS2 "Info.plist còn lại trùng IOS-1" bỏ thêm khoá Always (thay bằng ca trùng câu WhenInUse); thu_IOS1 cũng vậy. Không nới ca khác.
(4) thu_IOS4 cho (1) + (2), mỗi chỗ 1 đột biến tay. (5) Lượt [mac] tổng 5: lượt 3 = [mac] goi ngay sau phần này; lượt 4 = C2 07.12; lượt 5 = dự phòng 07.12.
→ Câu hỏi 04.12 mục 1 (khi nào đẩy) đã có trả lời: đẩy cùng lượt 3.

## Làm theo 13:20
- (1) đã có từ 10:15 (dbc976b, e772737): thu_IOS4 A6 ×4, VS-bo-dong-CODE_SIGN_ENTITLEMENTS.
- (2) `Info.plist` thêm khoá Always (đứng trước WhenInUse, câu §8). `ci/kiem_ban_nop.sh`: Always === câu §8 (dòng WhenInUse === §8 có sẵn → hai câu trùng từng byte);
  tách riêng để một khoá lệch = đúng 1 điều kiện (c3 Mac `hong_ban cau_vi_tri 1` giữ nguyên); "không vị trí nền" = không NSLocationAlwaysUsageDescription, không
  UIBackgroundModes location. `kiem_tra_truoc_khi_giao.js` C5: khoá Always có + trùng câu WhenInUse + §8; C5b không xin nền.
- thu_IOS4 A7 ×10 (9 đỏ trên gốc — bang_chung_do.txt); đột biến VS-cau-Always-lech-mot-chu → 24 bị bắt · 0 lọt.
- (3) thu_IOS1 B3, thu_IOS2 A1 sửa đúng như duyệt. thu_IOS3 (đã trong "Bài thử cũ sửa" — bản .app giả): INFO thêm khoá Always; ca "khoá vị trí nền NSLocationAlways…"
  (đặt khoá AlwaysAndWhenInUse → mong HỎNG) trái (2) → đổi sang NSLocationAlwaysUsageDescription (vẫn là xin nền, vẫn HỎNG). thu_IOS2 TEP_MAC thêm App.entitlements
  (ca "mọi tệp dưới ios/ trong băm" đòi — thêm tệp = chặt hơn).
- `npm test` trước lượt 3: 22 đạt · 4 hỏng — thu_IOS1 (B5 + băm Mac), thu_IOS2 / thu_IOS3 / thu_IOS4 (băm Mac / chờ nop). `thu_IOS4 --day-du` 69 đạt · 1 hỏng (A5).

## Câu hỏi — 04.12 14:xx (còn lại, KHÔNG chặn lượt 3)
1. `cong_cu/thu_IOS1.js:50` ca "B5 Universal Link CHƯA bật (không entitlements associated-domains)" trái (1) → đỏ mãi. Lời 13:20 chỉ duyệt sửa thu_IOS1 phần Info.plist.
   Đề xuất: đổi thành "B5 Universal Link chỉ applinks:tuquyduong.com" (cùng phép kiểm thu_IOS4 A6).
2. thu_IOS1 cổng Mac `MAC` = [c7b01e2 IOS-3] — pbxproj + Info.plist đổi → đỏ; câu trả lời 04.12 (a) chỉ cho thu_IOS2 / thu_IOS3 nhận lượt IOS-4. Đề xuất: thu_IOS1 nhận lượt 3
   (+ thêm App.entitlements vào TEP_MAC thu_IOS1 cho đồng bộ thu_IOS2).
## Phát hiện — 04.12
5. `thiet_ke/HOP_DONG_CAU_NOI_IOS.md:60` (chủ = App KH) còn ghi "KHÔNG khai vị trí nền (`NSLocationAlwaysAndWhenInUseUsageDescription`)" — nay lệch quyết định 13:13.
   Máy không sửa thiet_ke/**; chat App KH cập nhật hợp đồng (App vẫn không XIN Always — chỉ khai câu cho ITMS-90683).
6. Universal Link cần `https://tuquyduong.com/.well-known/apple-app-site-association` có `<TeamID>.com.tuquyduong.app` (việc App KH / Cloudflare); App ID bật Associated Domains.

## Máy Mac — lượt 3/5 KẾT QUẢ (07670b9, `[mac] goi`, Tổng 1735 s · HỎNG) — `viec/IOS-4/so_anh/luot3/tom_tat.md`
- IOS-1 (dựng có App.entitlements + câu Always, mở, chụp, mất POS) ✓; Swift véc-tơ 86/0 ✓; C2 trang thử cầu nối ✓; tự cập nhật: mọi ca ✓ TRỪ **D 1b, D 1c**.
- Log (`log_tu_cap_nhat.txt`, `may_goi.log` trên ket-qua-mac): lần mở 06:40:47 App nhận goi.json hợp lệ (06:41:00) và tải ~17 tệp đầu (tới `anh/nhucau-ngu.webp`)
  rồi DỪNG — không "tải xong", không lỗi; `cho_tai` hết 40 s → 1b ✗, 1c mở lại vẫn gói gốc. Lần mở kế (06:44:33) tải lại từ đầu, "tải xong" sau 8 s → 1d…12 ✓.
- Nhận định: không do A6 / A7 (dựng iPhone ảo không ký — entitlements không vào App; khoá Info.plist không đụng mạng). Máy Mac lượt này chậm hơn rõ
  (swift vec 173 s / lượt 2: 95 s). Cùng code tự cập nhật (TQDGoi.swift, mac_dung.sh không đổi từ lượt 2) đã ĐẠT ở lượt 2 + IOS-3 lượt 4/5.
- thu_IOS2 / thu_IOS3 `MAC` = [07670b9] (lượt 2 bỏ: băm khác). Cổng Mac: một lượt phải ĐẠT, hoặc nhiều lượt cùng băm mà ✗ ở lượt này ✓ ở lượt khác.

## Câu hỏi — 04.12 (lượt Mac 4 / 5) — CHẶN thu_IOS2 xanh
Máy KHÔNG tự đẩy thêm lượt. Phương án:
- (A, đề xuất) lượt 4 sáng 07.12 đẩy `[mac]` KHÔNG kèm goi/nop = "ca hai" (IOS-1 + IOS-2 + C3 + 12 ảnh) — cùng băm lượt 3 → D 1b/1c ✓ ở lượt 4 là đủ cho thu_IOS2,
  và C3 + ảnh cho thu_IOS3 / thu_IOS4 A5 trong MỘT lượt. Rủi ro: dài (~29 phút goi + phần nop; IOS-3 ghi lượt nop sát 39 phút) — nếu job quá giờ thì dùng lượt 5.
- (B) lượt 4 = `[mac] nop` (C2) như kế hoạch, lượt 5 = `[mac] goi` chạy lại (hết dự phòng).
- (C) đẩy `[mac] goi` lại NGAY (lượt 4), C2 07.12 thành lượt 5 (hết dự phòng).
Phát hiện 7 (không chặn, việc sau): tải gói nền có thể "treo" giữa chừng không lỗi, không hạn — chỉ goi.json có hạn tổng 15 s (D11). Nên có hạn cho cả lần tải
gói (vd 120 s) rồi bỏ, thử lại lần mở sau. Nằm ngoài phiếu IOS-4 (TQDGoi.swift).
- `npm test`: 22 đạt · 4 hỏng — thu_IOS1 (B5 + băm, Câu hỏi 1–2 ở trên), thu_IOS2 (lượt 3 HỎNG D 1b/1c), thu_IOS3 + thu_IOS4 A5 (chờ nop). DỪNG chờ trả lời.

## Trả lời Câu hỏi 14:xx — chat iPhone 04.12 13:50 (chép lại)
(1) ĐỒNG Ý đổi thu_IOS1 ca B5 thành "B5 Universal Link chỉ applinks:tuquyduong.com" (cùng phép kiểm thu_IOS4 A6).
(2) ĐỒNG Ý thu_IOS1 nhận lượt Mac IOS-4 vào MAC + thêm ios/App/App/App.entitlements vào TEP_MAC thu_IOS1.
Phát hiện 5: chat đã gửi thư App KH (YEU_CAU_IOS_GUI_APPKH_04122026b.md) — máy không làm gì.
(Câu hỏi lượt 4 / 5 — phương án A / B / C ở trên — CHƯA có trả lời.)

## Bài thử cũ sửa (tổng hợp, đã duyệt)
- thu_IOS3: bản .app giả "đạt" có cầu nối + TQDKhung.swift + khoá Always; ca xin nền → NSLocationAlwaysUsageDescription; D2 9 loại; MAC nhận lượt IOS-4 (04.12 07:00, 13:20).
- thu_IOS2: MAC nhận lượt IOS-4 (07:00); Info.plist bỏ khoá Always khỏi băm IOS-1 + ca trùng câu WhenInUse (13:20); TEP_MAC + App.entitlements.
- thu_IOS1: B3 khoá Always trùng câu WhenInUse (13:20); **B5 → "Universal Link chỉ applinks:tuquyduong.com"**, **MAC = lượt 3 IOS-4 (07670b9)**,
  **TEP_MAC + App.entitlements** (13:50).
- Kết quả: thu_IOS1 23 → 24 đạt · 1 hỏng (chỉ cổng Mac: lượt 3 HỎNG ở D 1b/1c — ca IOS-1 của lượt 3 đều ✓; xanh khi có lượt cùng băm ĐẠT / bù ✓).

## Trả lời Câu hỏi lượt 4/5 — chat iPhone 04.12 14:45 (chép lại)
Chọn (C) có chỉnh: đẩy `[mac] goi` lại NGAY làm lượt 4 (cùng băm lượt 3; D 1b/1c ✓ ở lượt 4 → thu_IOS2 xanh theo luật bù). Tổng lượt `[mac]` nâng lên 7:
lượt 5 = C2 sáng 07.12, lượt 6–7 dự phòng. Lượt 4 vẫn hỏng D 1b/1c → ghi nhật ký App (thời điểm tải từng tệp) vào ## Câu hỏi và DỪNG, không sửa TQDGoi.swift.
**Chuyển sang việc sau (IOS-8):** Phát hiện 7 — tải gói nền không có hạn tổng. Cũng ghi ở IOS-8: Phát hiện 2 (mac_dung.sh `chuan_bi_d` / `cau_noi_c` dựa lệnh cuối).
- Lượt 4 đẩy: commit này (`[mac] goi`), chỉ đổi trang_thai.md (ngoài mọi danh sách băm) → cùng băm lượt 3.

## Máy Mac — lượt 4/7 KẾT QUẢ (85b7110, `[mac] goi`, cùng băm lượt 3, Tổng 2233 s · HỎNG) — `viec/IOS-4/so_anh/luot4/tom_tat.md`
- IOS-1 ✓ hết; Swift véc-tơ 86/0 ✓; C2 trang thử ✓; D: ✓ 1a, **1b**, 1d, 2a, 2b2, 2d, 9a, 11, 11b, 3 CU…; ✗ **1c**, 2b, 2c, 2e, 8a–8d, 9b, 11c, 3 KY/THIEU/BAM/CAUNOI/CU
  (mọi ✗ sau 1c đều "(gói GOC)" — dây chuyền từ 1c: không còn gói THỬ 1 tốt để quay về).
- Luật bù: D 1c ✗ ở CẢ lượt 3 và lượt 4 → thu_IOS1 / thu_IOS2 / thu_IOS3 vẫn đỏ. Danh sách MAC giữ [lượt 3] (thêm lượt 4 không đổi kết quả).

## Câu hỏi — 04.12 (lượt 4 vẫn hỏng D 1c) — DỪNG theo lời 14:45, KHÔNG sửa TQDGoi.swift
Nhật ký App (`log_tu_cap_nhat.txt` trên ket-qua-mac, giờ UTC) — lượt 4:
```
07:58:15.879 TQDKhung: mở gói gốc
07:58:54.600 TQDGoi: goi.json hợp lệ — gói 1111…-1796371027          (39 s sau khi mở App)
07:59:14.752 TQDGoi: tải xong gói 1111…-1796371027 — dùng ở lần mở App sau   (tải 20,2 s; lượt 2 / lượt 3 lần 2: ~8 s)
08:01:08.402 TQDKhung: mở gói 1111…-1796371027 (đang thử)            (mở lại 1 phút 54 s sau "tải xong")
08:01:09.985 TQDKhung: App quay lại khi đang thử — đếm lại 10 giây
08:01:20.438 TQDKhung: gói thử không báo sẵn sàng trong 10 giây — về gói gốc   ← D 1c ✗
08:02:09.510 / 08:02:11.247  goi.json hợp lệ gói 2222… / tải xong (1,7 s)
08:03:25.029 mở gói 2222 (đang thử) → 08:03:36.499 không báo sẵn sàng 10 s — về gói GỐC (không còn THỬ 1)  ← D 2b ✗
08:04:35.518 / 08:04:40.371  gói 7777 tải xong → 08:04:54 mở thử → 08:05:04.846 không báo sẵn sàng — về gói gốc (D8 ✗)
```
Lượt 3 (cùng băm) — kiểu hỏng KHÁC: 06:40:47 mở gốc · 06:41:00.930 goi.json hợp lệ gói 1111 · KHÔNG có "tải xong" (nơi đặt gói nhận ~17 tệp đầu, tới
`anh/nhucau-ngu.webp`, rồi thôi) → 1b ✗ · 06:44:33 mở lại · 06:44:36 goi.json · 06:44:44.656 tải xong (8 s) · 06:45:17.000 mở thử · 06:45:19.815 báo sẵn sàng (2,8 s) → 1d… ✓.
**Thời điểm tải TỪNG TỆP: không có** — `may_goi.log` (nơi đặt gói) chỉ ghi "200 GET /tệp", không ghi giờ; `log_app.txt` chỉ phủ phần IOS-1 (tới 07:53).
Muốn có cần sửa `cong_cu/may_goi_thu.js` / `ci/mac_dung.sh` ghi giờ từng yêu cầu (trong Phạm vi `cong_cu/**`, `ci/**` — máy chưa làm, chờ lệnh).
Nhận định (chưa kiểm được): máy Mac lượt 3–4 chậm rõ (bật iPhone ảo 132 s / lượt 2: 93 s; mở App 40 s / 22 s; swift vec 166 s / 95 s) → gói thử mở lần đầu
(WebView nạp ~1,8 MB từ thư mục gói mới) chưa kịp gọi `goiSanSang()` trong 10 giây (CLAUDE.md §3, luật cố định) → khung quay về đúng luật. Đây là hành vi
đúng của khung khi gói chậm; bài thử D giả định máy đủ nhanh. Lượt 2 (cùng TQDGoi.swift, cùng gói thử) ĐẠT trọn.
Phương án (chủ quán / chat chọn):
- (a) Thêm giờ vào nhật ký nơi đặt gói + đo thời gian từ "mở gói (đang thử)" tới goiSanSang (chỉ `cong_cu/`, `ci/`), rồi 1 lượt `[mac] goi` — có số liệu thật trước khi quyết.
- (b) Bài thử D chờ App "ấm" (mở gói gốc 1 lần trước 1c) — sửa `ci/mac_dung.sh`, không sửa khung, không nới luật 10 s.
- (c) Đổi luật 10 s (CLAUDE.md §3 — ngoài quyền máy; việc của chủ quán + chat).
- (d) Chạy lại `[mac] goi` một lần nữa (lượt 5 hiện dành C2 07.12).
- `npm test`: 22 đạt · 4 hỏng (như trước). DỪNG.

## Trả lời sau lượt Mac 4 — chat iPhone + chủ quán (chọn (A) 05.12) — chép lại
KHÔNG chạy thêm lượt goi. Lượt 3 hỏng D 1b, lượt 4 qua D 1b nhưng hỏng D 1c — cùng code, hỏng khác chỗ = máy Mac chậm
(`log_tu_cap_nhat.txt` lượt 4 dòng 6–8: mở gói thử 08:01:08 → 08:01:20 "không báo sẵn sàng trong 10 giây — về gói gốc").
KHÔNG sửa TQDGoi.swift trong IOS-4. Lượt 5 = `[mac] nop` sáng 07.12, chỉ khi chat nhắn "làm khối C".

## Ngoại lệ cổng Mac thu_IOS2 — chat duyệt tay 05.12
Lượt 2 (9362135, cùng TQDGoi.swift / mac_dung.sh / gói thử) ĐẠT đủ; lượt 3 (07670b9) / 4 (85b7110) hỏng do máy Mac chậm, App quay về gói trước đúng thiết kế an toàn.
Máy KHÔNG đổi code cổng (không nới — K8): `cong_cu/thu_IOS2.js` (và cổng Mac thu_IOS1 / thu_IOS3 dùng chung lượt 3) VẪN ĐỎ trong `npm test`; ngoại lệ là duyệt
tay của chat, ghi ở đây để cổng / người soát đối chiếu.

## Chuyển sang việc sau (IOS-8)
- Nới hạn "báo sẵn sàng" của gói thử (10 → 20–30 giây, hoặc tính từ lúc trang tải xong) — TQDGoi/TQDKhung + CLAUDE.md §3 (chủ quán / chat).
- Hạn tổng cho một lần tải gói nền (Phát hiện 7 — lượt 3 treo sau ~17 tệp, không lỗi, không hạn).
- mac_dung.sh `chuan_bi_d` / `cau_noi_c` dựa lệnh cuối (Phát hiện 2 — trả lời 04.12).
- (gợi ý) nhật ký nơi đặt gói ghi giờ từng yêu cầu — để đo được lần sau.

## Giai đoạn A — 05.12 (sau A6 Universal Link, A7 câu Always, lượt Mac 2–4)
- A1–A7 xong trên Linux: thu_IOS4 66 đạt · 1 hỏng (A5 chờ lượt nop), đột biến tay 24 bị bắt · 0 lọt. Lượt Mac đã dùng 4/7.
- `npm test` 22 đạt · 4 hỏng — chỉ cổng Mac: thu_IOS1/2 (ngoại lệ duyệt tay ở trên), thu_IOS3 + thu_IOS4 A5 (chờ lượt 5 `[mac] nop`, khối C).
- DỪNG — chờ lời nhắn "làm khối C".

## Khối C — lời nhắn "làm khối C" (chat, 06.12) — chép lại
SHA main APP-KH = abb716838933c1096474d403251b365d2b471225 (đã có KH-IOS-WEB-1, -4, -5, KH-AASA-1, cau_noi.json = 1). Chưa có menu_that.json → menu mẫu IOS-3 (như B1).
Lượt 5/7 = `[mac] nop` (bản nộp + 12 ảnh App Store). Xong C3 → ## Giai đoạn C, push, DỪNG, không PR.
- C1: `bash ci/sha_app_kh.sh` → abb716838933c1096474d403251b365d2b471225 = SHA lời nhắn ✓. `goi_web.json` sha ab97385 → abb7168.
- Dò Linux trước lượt Mac: `bash ci/lay_goi_web.sh` (POS giả) dựng abb7168 OK (2.0M); `www/cau_noi.json` = { "cau_noi": 1 }; goiSanSang có trong
  `assets/index-*.js`; localhost CHỈ ở `http://localhost:8790` (POS giả — bản nộp dựng với POS thật); không `.map`. `thu_IOS4 --day-du` B4 6 màn ✓ trên gói mới
  (slug / đường dẫn như ab97385). Màn 3 không menu thật = `mon/tra-pho-nhi-minh-muc` (pos_gia mẫu "Trà Phổ Nhĩ Minh mục").
- Lượt 5 đẩy: commit `[mac] nop` kế tiếp.

## Giai đoạn C — 06.12 02:57 UTC (máy Mac lượt 5/7, d81f618, `[mac] nop`, Tổng 2288 s · HỎNG — chỉ vì thiếu ảnh) — `viec/IOS-4/so_anh/luot5/tom_tat.md`
- **C1 ✓** goi_web.json = abb7168 (khớp `bash ci/sha_app_kh.sh`).
- **C2 bản nộp ✓ ĐẠT ĐỦ mọi điều kiện** (`c3_dung_ban_nop.log`): cầu nối (cau_noi.json 1 ≤ khung 1, goiSanSang), không localhost / pos_gia / .map, POS thật,
  câu vị trí + câu Always §8, khoá gói thật, PrivacyInfo 9 loại trong App; 6 bản hỏng HỎNG đúng chỗ. thu_IOS4 A5 nhận lượt 5 → **thu_IOS4 67 đạt · 0 hỏng**.
- **C2 ảnh: 7 / 12.** 1320×2868 đủ 6 (iPhone 17 Pro Max). 1206×2622 chỉ 1_trang_chu; màn 2–6 ✗ "App không gọi POS giả trong 45 s (App không chạy?)"
  trên iPhone 17 Pro (bật 119 s — chậm). Cùng code, cùng bản chép, cỡ kia chạy đủ → nghi máy ảo chậm / App không mở sau cài lại (lệnh `simctl launch` không ghi lỗi).
- Ảnh chép NGUYÊN BYTE từ ket-qua-mac → `viec/IOS-4/anh_app_store/<cỡ>/<số>_<tên>.png`; **xem: `viec/IOS-4/anh_app_store/xem.html`** (5 ô "CHƯA CÓ" ở 1206).
  Đã xem 1320 trang chủ + chi tiết món: 9:41, pin đầy, vùng tai thỏ trống; dữ liệu MẪU (menu mẫu IOS-3 — chưa có menu_that.json → ảnh món là biểu tượng, không ảnh thật).
- `npm test` 23 đạt · 3 hỏng — thu_IOS1/2 (ngoại lệ duyệt tay 05.12), thu_IOS3 (D 1b/1c lượt 3–4 + 5 ảnh 1206 + E1b, dưới).

## Câu hỏi — 06.12 (khối C) — DỪNG
1. **5 ảnh 1206×2622 còn thiếu.** Đề xuất: lượt 6/7 `[mac] nop` chạy lại (cùng tệp — ảnh 1320 lượt 6 sẽ khác byte, chọn bộ đủ 12 của MỘT lượt). Tuỳ chọn thêm (ci/mac_nop.sh,
   trong Phạm vi): `chup_anh` ghi lỗi `simctl launch` + mở lại App 1 lần khi 45 s không có lời gọi — đổi băm → vẫn chỉ cần 1 lượt. Chờ chọn: (a) chạy lại nguyên,
   (b) sửa ghi lỗi + mở lại rồi chạy, (c) chủ quán chụp tay 1206 / dùng ảnh 1320 cho cỡ 6,3 inch (App Store Connect tự co — tuỳ chủ quán).
2. **thu_IOS3 E1 / E1b đọc ảnh ở `viec/IOS-3/anh_app_store/`** (bộ ảnh IOS-3, gói ab97385) → không bao giờ trùng ảnh lượt IOS-4. Đề xuất "Bài thử cũ sửa": E1 / E1b / E2
   đọc `viec/IOS-4/anh_app_store/` (máy không tự sửa — chưa duyệt).
3. **Ảnh dùng menu MẪU IOS-3** (lời nhắn: chưa có menu_that.json). Muốn ảnh có món / ảnh thật của quán → chủ quán đặt `viec/IOS-4/menu_that.json` + `anh_mon/` trước lượt 6.

## Trả lời Câu hỏi khối C — chat iPhone 06.12 11:40 (chép lại)
(1) Chọn (b): sửa ci/mac_nop.sh — không mở được App / không gọi POS giả → ghi lỗi + mở lại App 1 lần rồi chụp tiếp; đẩy lượt 6/7 `[mac] nop` chụp lại ĐỦ 12 ảnh cùng
một lượt (thay toàn bộ ảnh lượt 5). (2) ĐỒNG Ý thu_IOS3 E1/E1b đọc ảnh ở viec/IOS-4/anh_app_store/ (Bài thử cũ sửa). (3) Giữ menu mẫu IOS-3, không menu_that.json.
Xong lượt 6: cập nhật xem.html, ghi ## Giai đoạn C, push, DỪNG — không PR.

## Làm theo 11:40
- `ci/mac_nop.sh`: hàm mới `mo_app` (simctl launch ≤ 10 lần; hỏng hết → ghi dòng lỗi cuối vào tom_tat — trước đây nuốt lỗi; lỗi ra tệp, không `$(han …)` vì
  `sleep` canh giờ của han giữ ống → treo 30 s) + `cho_goi` (≤ 45 s chờ lời gọi POS giả). `chup_anh`: 45 s không lời gọi → ghi "tắt + mở lại App 1 lần",
  terminate + mo_app + cho_goi; vẫn không → HỎNG "kể cả sau khi mở lại", không chụp.
- thu_IOS4 C2b ×4: chạy THẬT đoạn hàm bằng bash với xcrun / han / sleep giả (4 đỏ trên gốc). Đột biến: VS-chup-khong-mo-lai, VS-mo-app-nuot-loi → 26 bị bắt · 0 lọt.
- Bài thử cũ sửa (duyệt 11:40): **thu_IOS3 E1 / E1b / E2 đọc `viec/IOS-4/anh_app_store/`** (hằng THU_MUC_ANH; bộ ảnh IOS-3 giữ làm lịch sử).
- Thời gian: lượt 5 dùng 2288 s / hạn 2340 s (con_gio). Mỗi lần mở lại thêm ≤ ~50 s; nếu sắp hết giờ, e3 tự bỏ ảnh còn lại (ghi "bỏ qua — sắp hết 45 phút").
- `npm test` trước lượt 6: 22 đạt · 4 hỏng — cổng Mac (mac_nop.sh đổi → lượt 5 lệch băm) + thu_IOS3 E1/E2 (5 ảnh 1206 thiếu). Lượt 6 đẩy: commit `[mac] nop` kế tiếp.

## Giai đoạn C — 06.12 05:23 UTC (máy Mac lượt 6/7, dfeb047, `[mac] nop`, Tổng 1170 s · ĐẠT) — `viec/IOS-4/so_anh/luot6/tom_tat.md`
- C3 bản nộp không ký + kiem_ban_nop ĐẠT + 6 bản hỏng HỎNG đúng chỗ; PrivacyInfo 9 loại trong App. **Đủ 12 ảnh cùng một lượt** (6 × 1206×2622 + 6 × 1320×2868),
  mỗi ảnh lúc chụp POS giả nhận 17–33 lời gọi; không cần mở lại App lần nào. Ảnh chép NGUYÊN BYTE, thay toàn bộ ảnh lượt 5 → `viec/IOS-4/anh_app_store/<cỡ>/`;
  **xem: `viec/IOS-4/anh_app_store/xem.html`** (12 ảnh, không còn ô "CHƯA CÓ").
- Bài thử: thu_IOS4 71 đạt · 0 hỏng (MAC_A5 + lượt 6). thu_IOS3 E1 / E1b / E2 xanh; MAC thu_IOS3 = lượt 6 (lượt 3 / 5 lệch băm sau C2b).
  `npm test` 23 đạt · 3 hỏng — còn lại chỉ cổng Mac phần `goi` (D 1b / 1c … của thu_IOS1 / 2 / 3 — lượt 3–4 hỏng, ngoại lệ chat duyệt tay 05.12; lượt `nop` không chạy phần goi).
- Đã dùng 6/7 lượt `[mac]`; lượt 7 còn dự phòng, máy không tự dùng.

## Phát hiện — 06.12 (lượt 6)
- Ảnh **1206×2622 "1_trang_chu"**: máy Mac báo "không đặt được thanh trạng thái 9:41" → ảnh hiện giờ thật **5:10** (11 ảnh kia đúng 9:41, pin đầy; đã xem cắt
  phần đầu cả 12 ảnh). Ảnh không sửa tay. Nếu chủ quán muốn đồng bộ 9:41: dùng lượt 7/7 dự phòng chụp lại (máy không tự đẩy), hoặc nộp như hiện tại
  (Apple không bắt buộc 9:41). Không chặn việc — ghi rõ trong xem.html.
