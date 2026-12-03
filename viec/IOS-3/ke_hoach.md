# IOS-3 — kế hoạch (bảng HIỆN HÀNH; sửa thì sửa tại chỗ, lịch sử ghi trang_thai.md)

Nguồn cơ chế tự cập nhật: `viec/IOS-3/dinh_dang_goi.md` (bản HIỆN HÀNH, thay bản IOS-2) + code (`ios/App/App/TQDGoi.swift`, `TQDKhung.swift`). `viec/IOS-2/*` chỉ là lịch sử.

## A. Việc IOS-2 chuyển sang
| Mục | Phương án chọn (ít dòng) | Phương án bỏ | Rủi ro |
|---|---|---|---|
| A1 hạn tổng | `TQDGoi.phienHan(gio)` (TQDGoi.swift:119): phiên `.ephemeral` có `timeoutIntervalForResource = gio` (tính riêng MỖI lượt gọi, phủ cả chờ đầu trả lời + thân); `tai` tạo MỘT phiên cho goi.json (15 s) + MỘT phiên chung cho mọi tệp (60 s / tệp), `invalidateAndCancel` khi xong; `layCoChan(_:toiDa:phien:)` (:126) không tự tạo phiên; bỏ biến `han` | B: hẹn giờ `Task.sleep` huỷ task (+8 dòng, hai đường huỷ). Bỏ sau lượt Mac 4: phiên mới MỖI tệp (~41 tệp, mỗi tệp bắt tay https lại) | Lượt 5: lần tải ĐẦU ~74 s, các lần sau 2–3 s (xem trang_thai Phát hiện) |
| A1 ca Mac D11b | `cong_cu/may_goi_thu.js`: có `cham_dau.txt` → ghi dòng trạng thái + đầu trả lời 1 byte / giây thẳng vào socket (không bao giờ xong đầu) · `mac_dung.sh` ca "11b": tính từ lúc App đã chạy (sau `mo_cho`), nơi đặt gói thấy `NGAT /goi.json` trong ≤ 30 s; 11c mở lại App vẫn THỬ 1 | — | Trước sửa ca này treo (đỏ đúng) |
| A2 bộ nghe | `ManChinh` giữ `boNghe: [NSObjectProtocol]`; gỡ hết trước khi thêm lại; `deinit` gỡ (~ +4 dòng) | B: `NotificationCenter.publisher` + Combine (thêm import, nhiều dòng) | Không đổi hành vi D8 (cùng hai thông báo, cùng `lanHen`) |
| A3 cổng Mac | MỘT mô-đun `cong_cu/cong_mac.js` (thu_IOS1/2/3 dùng chung): mỗi lần chạy khai `{ sha, ban }` — `ban` = bản chép tom_tat.md trong kho, phải TRÙNG BYTE một phiên bản của `ket_qua/<nhánh>/<sha đủ>/tom_tat.md` trong lịch sử nhánh `origin/ket-qua-mac` (`git log` + `git show`, đọc sau `bash ci/doc_ket_qua_mac.sh`); dòng CUỐI đúng mẫu `- Tổng: … · ĐẠT` (không cờ /m); nhiều lần chạy: mọi ca `- ✗` của lần này phải `- ✓` ở lần khác; `git show <sha>:<tệp>` của MỌI lần chạy = băm tệp hiện tại | B: chép logic vào từng bài (3 chỗ — K4) | Kho không có `origin/ket-qua-mac` → ĐỎ (đúng: không có bằng chứng) |
| A4 D2b | ca 2b thêm `chup d2_ve_thu1.png` (> 1 MB, chụp lại ≤ 4 lần / 10 s như IOS-1) · ca mới "12 tắt App khi đang thử": gói TAT (không goiSanSang), trước đó chờ 8 s cho THU2B (ca 10) báo sẵn sàng + ca "12 (chuẩn bị)" xác nhận THU2B là gói tốt; mở → tắt App sau ~2 s → mở lại: chạy gói tốt TRƯỚC gói TAT (`$TRUOC` = THU2B), gói TAT không tải lại (vào danh sách hỏng) | — | Cần mã gói thứ 15; số ký SO0+14 |
| A5 chữ cũ | TQDGoi.swift:5, :69, :94, :116 · mac_dung.sh:255 · may_goi_thu.js:19 · ky_goi.js:3, :46 · vec_thu_goi.json số mẫu → 1796300000 · dinh_dang_goi.md: KHÔNG sửa (tệp viec/IOS-2/ ngoài Phạm vi) → bản tài liệu HIỆN HÀNH chép sang `viec/IOS-3/dinh_dang_goi.md` (sửa ví dụ `"so"` → `<giờ Unix lúc ký>`, thêm hai câu phiếu A5, hạn tổng mới) | sửa tệp IOS-2 (ngoài Phạm vi) | Hai bản tài liệu — bản IOS-3 ghi rõ "thay bản IOS-2" |

## B. Địa chỉ + khoá THẬT
- `ci/goi_that.json` = `{ "dia_chi": "https://goi.tuquyduong.com/goi.json", "khoa_cong_khai": "1LR4+EebzmTSa/h7jgWkdY4Omv883us3TgHkitraj1I=" }` (B1 — khoá công khai THẬT
  chủ quán tạo + đưa trong phiên 03.12, điền cùng lần đẩy lượt Mac 5 theo lời chủ quán; trước đó rỗng). Info.plist trong kho giữ rỗng (K-GOI giữ nguyên, B2).
- `ci/dung_ban_nop.sh` đọc tệp này; khoá rỗng / không phải base64 32 byte → DỪNG ngay, trước mọi bước dựng, câu "chưa có khoá công khai thật — chủ quán tạo khoá theo
  hướng dẫn chat iPhone" (B3). Đặt giá trị vào Info.plist của BẢN DỰNG: chép Info.plist ra thư mục tạm → PlistBuddy đặt hai khoá → `xcodebuild archive` → `trap` trả bản gốc
  (phải đặt TRƯỚC khi ký: sửa .app đã ký làm hỏng chữ ký). Phương án bỏ: biến `$(TQD_…)` trong Info.plist (đổi K-GOI + băm A1 của thu_IOS2, nhiều chỗ hơn).

## C. Dựng + kiểm bản nộp
- C1 `ci/dung_ban_nop.sh <ra> [--khong-ky]` (~60 dòng): kiểm goi_that → (ký: đủ 4 biến ASC_* / TEAM_ID, không in) → `bash ci/lay_goi_web.sh www` (bản thật, không `--pos-gia`) →
  `npx cap sync ios` → Info.plist bản dựng → `xcodebuild archive` Release `generic/platform=iOS`, `CURRENT_PROJECT_VERSION=$SO_BAN_DUNG` (bắt buộc cả hai chế độ, số nguyên
  dương — một luật, ít nhánh), `MARKETING_VERSION=1.0.0` → `bash ci/kiem_ban_nop.sh <ra>/App.xcarchive`. Chế độ ký: log xcodebuild thô để ở thư mục tạm; hỏng → in 40 dòng cuối
  đã che giá trị 4 biến ký.
- `goi_web.json`: `vite_pos_api` = `https://www.pos-tuquyduong.io.vn`, `vite_nd_api` = null (không đặt), `ghi_chu` nguồn. Hệ quả cần chặn: `bash ci/lay_goi_web.sh` trơn (lệnh
  thử trên Linux, `--day-du` của thu_IOS1) sẽ dựng bản gọi POS THẬT → sửa: chạy trơn LUÔN POS giả; bản thật chỉ khi ghi rõ `www` (dung_ban_nop). mac_dung.sh vẫn `--pos-gia`.
- C2 `ci/kiem_ban_nop.sh <.app|.xcarchive>` (~70 dòng): bash đổi plist nhị phân sang XML bằng `plutil` nếu có (Mac), rồi một khối node kiểm đủ danh sách C2; in từng ✗ câu dễ hiểu, thoát 1.
  Đọc `ci/goi_that.json` + `goi_web.json` cạnh script (`$(dirname $0)/..`) → bài thử chép script vào kho tạm có goi_that khoá thử (một cơ chế, không cờ riêng cho bài thử).
- C3 trên Mac (`ci/mac_nop.sh`, phần `nop`): sao lưu `ci/goi_that.json`, ghi khoá THỬ, `bash ci/dung_ban_nop.sh … --khong-ky`, trả lại (trap); rồi 4 ca đỏ trên BẢN CHÉP .app:
  thêm `public/pos_gia.txt` · `TQDGoiKhoa` rỗng · câu vị trí sai một chữ · bản như bản chép chụp ảnh (anh_may_mau.js + appStartPath) → `kiem_ban_nop.sh` phải thoát ≠ 0.
  Ghi tên các tệp `*.xcprivacy` trong .app (D3). Cổng đọc LOG từng ca con trên ket-qua-mac (thu_IOS3 C3b), không tin dòng ✓ gộp (`set -e` của `c3()` bị tắt trong `if` của buoc).

## D. PrivacyInfo.xcprivacy
- D1/D2 đúng bảng phiếu (7 loại, Linked true, Tracking false, AppFunctionality). D4: pbxproj thêm tệp vào nhóm App + Resources (2 mã mới `7A0C0005…`, `7A0C0006…`);
  bộ kiểm K-RIENGTU (bộ đọc plist XML nhỏ trong node — sai cú pháp → ✗). Trên Mac kiem_ban_nop chỉ `plutil -convert xml1` (không `-lint`) rồi cùng bộ đọc đó.
- D3 bảng "API → chỗ gọi → lý do" (đọc code thật):

| API "required reason" (Apple) | Code của KHO NÀY | Kết luận |
|---|---|---|
| UserDefaults | không gọi (grep `UserDefaults` ios/App/App/*.swift: 0). `KeyValueStore.standard` của Capacitor = `.persistent(suiteName:)` lưu TỆP (node_modules/@capacitor/ios/Capacitor/Capacitor/KeyValueStore.swift:177, :203-247), không phải UserDefaults | không khai |
| File timestamp (creationDate, modificationDate, stat…) | không đọc mốc giờ tệp; TQDGoi.swift chỉ `fileExists` (:104), `contentsOfDirectory` (:111-112), `createDirectory`, `removeItem`, `moveItem`, `setResourceValues(isExcludedFromBackup)` (:98) | không khai |
| System boot time (`systemUptime`, `mach_absolute_time`) | không gọi trực tiếp (`DispatchQueue.asyncAfter` dùng DispatchTime — API hệ thống, không thuộc danh sách gọi trực tiếp) | không khai |
| Disk space / Active keyboard | không gọi | không khai |
→ `NSPrivacyAccessedAPITypes` = mảng rỗng. Capacitor có tệp riêng: `Capacitor/PrivacyInfo.xcprivacy`, `CapacitorCordova/PrivacyInfo.xcprivacy` (đều rỗng, node_modules/@capacitor/ios); thư viện
Geolocation (IONGeolocationLib, tải bằng SPM trên Mac) — lượt Mac ghi tên mọi `*.xcprivacy` có trong .app; không khai trùng.

## E. Ảnh App Store
- POS giả `--anh` (cong_cu/pos_gia.js): trả đúng hợp đồng `/api/kh` (đăng nhập mật khẩu, `/toi`, `/menu`, giờ hoạt động, hạng…) với dữ liệu MẪU từ `thiet_ke/app_kh_demo.html`
  (APP-KH, chỉ đọc) — khách mẫu "Khách Tứ Quý", 0900 000 000; mọi đường khác trả rỗng hợp lệ (không "Máy chủ đang bận").
- Dò trên Linux: Playwright 390×844 với gói web + POS giả `--anh`, bấm thật qua các màn (đăng nhập, trắc nghiệm, kế hoạch, giỏ) → lưu `localStorage` thành
  `cong_cu/anh_app_store/may_mau.json` (trạng thái máy mẫu) + thứ tự 6 màn (đường dẫn).
- Mac (`ci/mac_nop.sh`): bản chép App.app cho mỗi màn — CHỈ thêm `public/anh_may_mau.js` + một dòng nạp nó đầu `<head>` (`cong_cu/anh_app_store/hat_giong.js`: đặt
  localStorage từ may_mau.json, `history.replaceState` sang đường dẫn màn trước khi App web chạy, bấm hộ nút nếu cần); cấu hình Capacitor GIỮ NGUYÊN — giao diện là của App thật.
  (Bỏ: `server.appStartPath` — lượt Mac 1–2 cho thấy cấu hình nằm ở gốc App, và appStartPath đòi một TỆP có thật trong public/, CAPBridgeViewController.swift:172 → App tắt.)
  Ảnh chỉ nhận khi POS giả có nhận lời gọi lúc mở (App có chạy); E1b: ảnh trong kho trùng byte ảnh trên ket-qua-mac. iPhone 17 Pro (1206×2622) + iPhone 17 Pro Max (1320×2868) (không có → iPhone 17 / 16 Pro; 16 Pro Max — cùng cỡ),
  thanh trạng thái 9:41 pin đầy, chụp `simctl io screenshot --mask=ignored`, `cong_cu/anh_app_store/png_rgb.js` (Node thuần, không thư viện): bỏ kênh alpha CHỈ khi mọi điểm
  đục 255, đúng cỡ, không sửa / cắt / co (dò Linux: so điểm ảnh trước / sau trùng 100%). Phương án bỏ: `sips` (không chắc bỏ alpha, khó kiểm trên Linux).
- 6 màn chọn (đọc App web, dò Linux bằng Playwright): 1 `/trangchu` · 2 `/menu` · 3 `/mon/tra-pho-nhi-minh-muc` (giỏ 1 món) · 4 Kết quả thể trạng — màn này KHÔNG mở thẳng
  bằng đường dẫn (App web: `tracnghiemketqua` cần `H.hien` do `xemBanLuu()` đặt, không có → về `/tracnghiem`) → mở `/trangchu` rồi hat_giong bấm hộ "Xem kết" một lần
  (như khách bấm) · 5 `/kehoach` · 6 `/mathanhvien` (Tài khoản → Mã thành viên: mã QR + SĐT che "090 xxx 0000"; màn `/taikhoan` chỉ là danh sách mục — chọn màn có nội
  dung riêng, ghi để chủ quán duyệt).
- `viec/IOS-3/anh_app_store/<cỡ>/<số>_<tên>.png` + `xem.html`.

## Mac — phiếu cho 4 lượt; chủ quán cho thêm 2 (tổng 6, đã dùng hết: lượt 5 `goi` + lượt 6 `nop` ĐẠT, cùng tệp)
`mac_dung.sh` chọn phần theo dòng đầu commit: `[mac] goi` = IOS-1 + IOS-2 + A1/A2/A4 (≈ 35 phút như lượt 9) · `[mac] nop` = IOS-1 (dựng, cài) + C3 + E (≈ 25 phút) ·
không chữ nào → cả hai (có thể quá 45 phút — không dùng). Hai lần chạy cùng băm tệp → cổng A3 gộp (mỗi ca đạt ≥ 1 lần, mỗi lần chạy đủ dòng Tổng).
Dự kiến: lượt 1 `nop` (E cần đẩy sớm), lượt 2 `goi`, lượt 3–4 dự phòng sửa. THỰC TẾ: lượt 1 hết giờ (xem trang_thai) → lượt 2 `nop`, lượt 3 `goi`, lượt 4 dự phòng.
Trong `nop`: C3 trước E3; lệnh máy ảo có hạn (`han`), quá 39 phút (2340 s, mac_nop.sh:19) thì bỏ phần còn lại. mac.yml `concurrency: cancel-in-progress` theo nhánh → trong lúc máy Mac chạy KHÔNG đẩy gì
lên `viec/IOS-3` (đẩy mới huỷ lượt đang chạy); báo cáo giai đoạn đẩy CÙNG commit `[mac]`. Mọi tệp trong TEP_MAC phải giữ nguyên giữa hai lượt (cổng so băm từng lượt).

## Ca thử ↔ nghiệm thu
| Nghiệm thu | Ca |
|---|---|
| A1 | thu_IOS3 tĩnh (đã bỏ chú thích): `phienHan` có `timeoutIntervalForResource = gio`, layCoChan không tự tạo phiên, một phiên chung tạo trước vòng tệp · Mac D1b, D11 + D11b |
| A2 | thu_IOS3 tĩnh (đã bỏ chú thích): `boNghe` gỡ trước khi thêm + deinit · Mac D8a–d không đổi (Mac không có ca thử riêng việc GỠ) |
| A3 | thu_IOS3: cong_mac nhận bản đúng; từ chối tom_tat viết tay (không trùng ket-qua-mac), dòng "· ĐẠT" ở giữa tệp (cờ /m cũ), băm lệch · thu_IOS1/2 dùng cong_mac |
| A4 | Mac 2b ảnh > 1 MB · Mac 12 tắt App khi đang thử |
| A5 | thu_IOS3: không còn 9 chuỗi cũ ở các tệp đã liệt kê; vec_thu_goi.json mẫu `so` > 1796200529 |
| B1–B3 | thu_IOS3: goi_that.json địa chỉ thật + ĐÚNG khoá công khai chủ quán chốt · Info.plist kho rỗng (K-GOI) · dung_ban_nop khoá rỗng / sai dạng → dừng câu dễ hiểu |
| C1 | thu_IOS3 tĩnh dung_ban_nop (Release, generic/platform=iOS, -allowProvisioningUpdates + 3 cờ khoá, không `--pos-gia`, SO_BAN_DUNG) · Mac C3 |
| C2 | thu_IOS3: .app giả đạt + mỗi điều kiện một ca hỏng (26 ca) · Mac C3 4 ca đỏ |
| C3 | Mac phần `nop` + thu_IOS3 C3b đọc log từng ca con trên ket-qua-mac |
| D1–D4 | K-RIENGTU (bộ kiểm) + thu_IOS3 (7 loại, cấm Health/Fitness/quảng cáo, Tracking false, pbxproj) |
| E1–E4 | Mac phần `nop` (cỡ ảnh, 12 ảnh) + thu_IOS3: xem.html liệt kê đủ 12 ảnh, ảnh đúng cỡ / RGB (đọc đầu PNG) — chạy khi đã có ảnh |
| F2 | viec/IOS-3/dot_bien_tay.js 31 đột biến — chỉ tính "bị bắt" khi có ca ✗ NGOÀI cổng băm Mac |

Đường song song cần canh (K4): mọi chỗ đọc tom_tat (thu_IOS1, thu_IOS2 → cong_mac); mọi chỗ gọi `layCoChan` (2: goi.json, tệp gói); mọi chỗ thêm bộ nghe (2 + LOI_TAT đã tự gỡ);
mọi đường đặt TQDGoiDiaChi/Khoa (kho rỗng · bản thử mac_dung PlistBuddy · bản nộp dung_ban_nop).
Luồng hợp lệ KHÔNG bị chặn (K5): App dùng gói gốc khi Info.plist rỗng (như cũ); kiem_ban_nop không bắt nhầm gói thật (đã grep www bản POS giả: chỉ chuỗi localhost là địa chỉ POS giả; gói thật ab97385 qua ở lượt 6 — RỦI RO CÒN: mẫu
`8791` trần có thể khớp số trong JS nén của SHA App web sau → chuyển việc sau: khớp `localhost:8791`);
tải gói chậm nhưng < 15 s / 60 s vẫn nhận.
