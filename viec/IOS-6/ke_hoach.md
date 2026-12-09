# IOS-6 — kế hoạch

Gốc: `355d718` (cha của commit phiếu `47fbd6c`). `npm test` trên gốc (09.12, có ket-qua-mac): **24 đạt · 4 hỏng** — B2 testflight.yml (Phát hiện 1 IOS-5),
cổng Mac thu_IOS1 / thu_IOS2 / thu_IOS3 (ca D chưa lần nào đạt — Câu hỏi 2 IOS-5; thu_IOS3 thêm E1b ảnh App Store). Khớp lần kiểm cuối IOS-5.

## Đã đọc (code thật)
- `ios/App/App/TQDKhung.swift` (261 dòng), `TQDGoi.swift`, `AppDelegate.swift`, `SceneDelegate.swift`; `cong_cu/tao_goi_thu.js`, `trang_thu_cau_noi/thu.js`,
  `cham_trang_thu.js`, `hop_dong_v2.js`, `cong_mac.js`, `thu_IOS1..5.js`; `ci/mac_dung.sh`, `ci/cai_capacitor.sh`; `kiem_tra_truoc_khi_giao.js`.
- App web gọi goiSanSang: bản dựng abb7168 `www/assets/index-Dnikqfrk.js`: `QM=Rl(async()=>F1?xs:(F1=!0,Tc(()=>ne().Plugins.TQDKhung.goiSanSang())))` —
  tra thuộc tính `Plugins.TQDKhung.goiSanSang` LÚC GỌI → đoạn tiêm trong `<head>` thay hàm này trước khi App web chạy là chặn được (C1).
- `Capacitor.Plugins.TQDKhung` là đối tượng thường do khung tiêm lúc `atDocumentStart` (`node_modules/@capacitor/ios/Capacitor/Capacitor/JSExport.swift:75-108`)
  → gán được, và có sẵn trước mọi `<script>` của trang.
- Câu hỏi 4 IOS-5 (chat trả lời 08.12): APP-KH main `52523188` `src/api.js:78` `if (token) tieuDe.Authorization = \`Bearer ${token}\`;` (dòng 103 cùng dạng
  cho vé). Khung gửi y dạng đó: `TQDKhung.swift:111`. Sửa chú thích dòng 111 (Phát hiện 16 IOS-5) cho đúng nguồn.

## A1 — bỏ 2 gói
- **A (chọn):** `npm uninstall @capacitor/filesystem @capacitor/share` (lockfile do npm viết) + `npx cap sync ios` (Package.swift do CLI viết) + sửa danh sách ở
  `ci/cai_capacitor.sh`. 3 tệp sinh bằng công cụ + 1 tệp tay (~4 dòng). Rủi ro: cap sync trên Linux không chạy → sửa tay Package.swift (4 dòng, đúng khuôn CLI).
- B: sửa tay cả lockfile — dễ sai integrity / thứ tự. Bỏ.
- **Phát hiện (đọc lockfile):** `@capacitor/synapse` KHÔNG mất: `@capacitor/geolocation` 8.2.6 cũng cần nó (`package-lock.json:103-105`,
  `node_modules/@capacitor/geolocation/package.json:49-50`). Gói Swift `ion-ios-filesystem` (chỉ `node_modules/@capacitor/filesystem/Package.swift:14` khai)
  mất theo. Bài thử: lockfile không còn filesystem / share; synapse chỉ còn do geolocation đòi; Mac ghi danh sách gói Swift đã tải (không có ion-ios-filesystem).
- Bộ kiểm K-PLUGIN: 10 → **8** gói + dòng mới "CẤM @capacitor/filesystem, @capacitor/share" (package.json VÀ lockfile).

## A2 — `TQDKhung.luuTep({ ten, noi_dung })` (hàm 12)
- **A (chọn):** thêm vào `TQDKhung.swift` (~30 dòng): `MAU_TEN_TEP` (đúng chữ phiếu, so trọn chuỗi bằng `khop` có sẵn — "a.json\n" không lọt), `CO_TEP_TOI_DA =
  2 * 1024 * 1024` byte UTF-8, thư mục `FileManager.default.temporaryDirectory/tqd_chia_se` (xoá cả thư mục rồi tạo lại mỗi lần), `UIActivityViewController([url])`
  trên `bridge?.viewController` (popover `sourceView` + `sourceRect` cho iPad), `completionWithItemsHandler`: `completed` → `{ da_chia_se: true }` / không → `HUY`,
  LUÔN xoá thư mục tạm. Một lúc MỘT lần: `choTep` giữ chỗ + `presentedViewController == nil`; lỗi nào cũng `{ loi: 'LOI' }` bằng resolve.
  Giữ luật B4 IOS-5: hàm mới chỉ chạy khi trang là của khung (`trangCuaKhung()` → `LOI`) — trang lạ không ghi / mở bảng được.
- B: tệp Swift riêng `TQDTep.swift` — phải sửa `project.pbxproj` (4 chỗ) → nhiều dòng + rủi ro dựng. Bỏ.
- `xoaTepTam` cả thư mục (không chỉ một tệp) → không sót tệp của lần App bị tắt khi bảng còn mở.

## A3 — PrivacyInfo FileTimestamp
Tìm API ngày tệp (`creationDate|modificationDate|attributesOfItem|contentModificationDateKey|creationDateKey|stat(|fstat|lstat|getattrlist|NSFileModificationDate|…`)
trong Swift / ObjC của `node_modules/@capacitor/*` (core + 5 plugin còn lại) và `ios/App/App/*.swift`: CHỈ có ở Filesystem
(`node_modules/@capacitor/filesystem/ios/Sources/FilesystemPlugin/IONFileStructures+Converters.swift:45-46` ctime / mtime; `FilesystemPlugin.swift:149` stat).
Khung dùng `fileExists`, `contentsOfDirectory`, `createDirectory`, `removeItem`, `moveItem`, `write`, `setResourceValues(isExcludedFromBackup)` — không đọc ngày.
→ **Bỏ** mục FileTimestamp / C617.1, giữ `NSPrivacyAccessedAPITypes` = mảng rỗng (K-RIENGTU đòi có khoá). 10 loại dữ liệu (DeviceID) không đổi.
Bài thử quét LẠI lúc chạy (không tin bảng này): còn chỗ nào dùng API ngày tệp → ĐỎ.

## A4 — trang thử / dấu vết
Trang thử bỏ `Filesystem.writeFile`, `Share.share` và cơ chế nối lệnh `$KQ:` (chỉ để nối uri writeFile → share — hết dùng); thêm `TQDKhung.luuTep`, `TQDKhung.xinDanhGia`.
Mac: lệnh luuTep sai tên (`../x.json`) → LOI · quá 2 MB (2 097 153 byte) → LOI · hợp lệ ~1 KB → bảng Chia sẻ (ảnh; iPhone ảo không bấm được → trang báo TREO là ĐÚNG).

## B — `TQDKhung.xinDanhGia()` (hàm 15)
`Task { @MainActor in … }` (AppStore.requestReview là @MainActor — gọi từ closure thường lỗi dịch ở Swift 5), cảnh = `connectedScenes` lọc `.foregroundActive`
as `UIWindowScene`; `#available(iOS 16.0, *)` → `AppStore.requestReview(in:)`, còn lại `SKStoreReviewController.requestReview(in:)` (đích 15.0 —
`project.pbxproj:249`); không cảnh → `{ ok: false, ly_do: 'KHONG_CO_CANH' }`. Không hẹn giờ, không lưu, không đổi Info.plist / PrivacyInfo / entitlements
(StoreKit là khung có sẵn, `import StoreKit` tự nối). KHÔNG kiểm `trangCuaKhung` (hợp đồng chỉ có lỗi KHONG_CO_CANH; Apple tự giới hạn số lần hiện hộp).
Mac: chạy khi KHÔNG có hộp hỏi quyền (hộp hệ thống làm cảnh `foregroundInactive` → KHONG_CO_CANH oan) — đặt TRƯỚC ca 6 / 16 / 29.

## C1 — gói thử "không báo" chặn goiSanSang của App web
`cong_cu/tao_goi_thu.js` tham số thứ 5: `1` = gói gọi goiSanSang · `0` = gói KHÔNG báo: đoạn tiêm đầu `<head>` gán `Plugins.TQDKhung.goiSanSang` = hàm rỗng
(trả Promise) TRƯỚC khi App web chạy, báo `chan: true/false` vào nhật ký · `g` = gói gốc (không gọi, không chặn — GOC chạy như gói gốc, App web của nó vẫn gọi được).
Phương án B (bọc `Capacitor.nativePromise`) chặn mọi đường nhưng nhiều dòng hơn và đổi cầu nối chung — không cần vì App web chỉ dùng đường `Plugins.TQDKhung`.
Gói "không báo" trong `ci/mac_dung.sh` (liệt kê đủ, bài thử so đúng tập): **THU2, NEN, TAT**. Gói gốc: GOC (`g`). Còn lại (THU1, KY, THIEU, BAM, CAUNOI, CUA,
LON, CU, THU2B) `1`.

## C2 — nhật ký có mốc giờ (không đổi 10 giây, không đổi luật quay về)
- Khung (NSLog có giờ, `log_tu_cap_nhat.txt`): `trang bắt đầu nạp` / `trang nạp xong` (KVO `webView.isLoading`), `bắt đầu đếm 10 giây` (henGio),
  `trang gọi thongTin`, `nhận goiSanSang` (+ " (đang thử)"). Chữ mới không trùng chuỗi bộ đọc D8 tìm ("vào nền khi đang thử", "quay lại khi đang thử",
  "không báo sẵn sàng", "mở gói").
- Trang gói thử: `{"nhat_ky": TÊN, "su": …, "t": Date.now()}` vào POS giả (`pos_gia_thu.log`): `dau` (dòng đầu đoạn tiêm), `dom`, `co_T` (số lần chờ),
  `thongTin` / `goiSanSang` (kết quả / lỗi), `loi` (window error, unhandledrejection, console.error). Khoá đầu `nhat_ky` — không lẫn với bộ đếm `^BAO {"goi"`.
- Lý do: IOS-5 lượt 1 `log_tu_cap_nhat.txt` dòng 6–8 — THỬ 1 mở 08:34:33.5, hết giờ 08:34:44.7, KHÔNG một lời nào từ trang (POS giả không nhận báo THU1,
  khung không nhận goiSanSang) trong khi trang gốc nạp lại trong CÙNG tiến trình gọi được (08:34:51 goi.json) → cần biết trang có nạp / JS có chạy không.

## C3 — một hằng hạn chờ
`thu.js` khai `HAN_CHO_S = 50` (xuất ra module); trang dùng `HAN_CHO_S * 1000`; `ci/mac_dung.sh` đọc `HAN=$(node -p "require('./cong_cu/trang_thu_cau_noi/thu.js').HAN_CHO_S")`,
`cho_ket` chờ `HAN + 10` cho MỌI lệnh (bỏ hết số chờ riêng 25 / 30 / 50 ở từng lệnh → không còn chỗ lệch). Bộ chấm đọc cùng hằng: ca treo đúng là
`TREO_${HAN}S`; `KHONG_TRA_LOI_…` (máy Mac bỏ chờ) luôn HỎNG. Bộ chấm chấm MỌI id mà `cau_noi_c` phát (1–16, 20–31) — bài thử so tập id phát ↔ tập id chấm.
Phương án B (tệp JSON chép vào App) thêm 1 tệp + 1 bước chép. Bỏ.

## C4 — ảnh từng lệnh
Trang thử: mỗi lệnh mới XOÁ nhật ký trên màn rồi mới ghi (màn chỉ còn lệnh vừa chạy + sự kiện nghe sau nó). Bộ chấm: 8 ảnh lệnh (c9a, c9, c11 × 3, c12, c14,
c15) phải có và BĂM KHÁC NHAU từng đôi.

## C5 — B-KHOA
Sau lượt Mac `goi` ĐẠT: ghi băm mới vào `cong_cu/thu_IOS5.js` KHOA_MAC (7 tệp + `cong_cu/tao_goi_thu.js` mới thêm vì tệp này tạo kết luận D); thu_IOS1 / 2 / 3 / 4
danh sách lượt Mac → lượt của IOS-6 (bài thử cũ sửa — đều ĐỎ trên gốc vì cổng băm Mac).

## Ca thử ↔ nghiệm thu (`cong_cu/thu_IOS6.js`, mới; đỏ trên 355d718)
| Mục | Ca |
|---|---|
| A1 | package.json ĐÚNG 8 gói ghim · lockfile không filesystem / share / ion, synapse chỉ do geolocation · Package.swift 6 plugin, không 2 tên · cai_capacitor.sh 8 gói · bộ kiểm K-PLUGIN "đúng 8" + "cấm" đạt; bản chép thêm lại filesystem → bộ kiểm ✗ |
| A2 | luuTep đăng ký + chỉ đọc `ten`, `noi_dung` · mẫu tên đúng chữ phiếu, chạy thật: nhận / từ chối 14 tên · 2 MB byte UTF-8 · thư mục temporaryDirectory/tqd_chia_se, không NoCloud / Library · xoá trước ghi · UIActivityViewController + sourceView · presentedViewController / choTep → LOI · completion: da_chia_se / HUY + xoá · trangCuaKhung · không reject |
| A3 | NSPrivacyAccessedAPITypes rỗng · quét API ngày tệp ở node_modules + Swift khung: không còn · 10 loại không đổi |
| A4 | không `FilesystemPlugin` / `SharePlugin` trong tệp ios/ theo dõi · node_modules không 2 gói · trang thử không Filesystem / Share, có luuTep + xinDanhGia · Mac có 3 ca luuTep + 1 xinDanhGia |
| B1 | xinDanhGia: `import StoreKit`, MainActor, foregroundActive, iOS 16 AppStore / 15 SKStoreReviewController, KHONG_CO_CANH, không lưu / hẹn |
| B2 | Info.plist + App.entitlements trùng byte gốc 355d718 · PrivacyInfo không thêm gì ngoài bỏ FileTimestamp · bộ chấm Mac: id xinDanhGia `{ ok: true }` |
| C1 | chạy THẬT đoạn tiêm (vm, Capacitor giả): `0` → App web gọi goiSanSang không tới khung giả; `1` → tới; `g` → App web vẫn tới · tập gói `0` trong mac_dung = {THU2, NEN, TAT}, GOC = `g` |
| C2 | (thêm) khung có 5 NSLog mới; CHO_SAN_SANG = 10 và thân hetGio trùng gốc · đoạn tiêm gửi `nhat_ky` có `t` |
| C3 | HAN_CHO_S ≥ 50 ở thu.js, trang dùng nó · mac_dung đọc từ thu.js, không số chờ riêng · bộ chấm: tập id = tập id phát; 6 = KHONG_TRA_LOI → HỎNG; TREO_HAN → ĐẠT |
| C4 | trang xoá nhật ký mỗi lệnh · bộ chấm: 2 ảnh trùng băm → HỎNG |
| D2 | `viec/IOS-6/dot_bien_tay.js` ≥ 9 đột biến phiếu + thêm; chỉ tính "bị bắt" khi có dòng ✗ KHÁC dòng B-KHOA |

thu_IOS5 sửa: A1 8 gói, bỏ ca Filesystem / Share / `$KQ`, C3 bộ chấm theo bản mới, B-KHOA băm mới (C5). thu_IOS3 D3: FileTimestamp → mảng rỗng.

## Đường song song cần canh (K4)
- Mọi chỗ ghi danh sách gói: package.json, lockfile, Package.swift, cai_capacitor.sh, kiem_tra (10 → 8), hop_dong_v2 GOI_NPM, thu_IOS1 / thu_IOS5 (MONG).
- Mọi chỗ ghi cặp hàm 12: hop_dong_v2.GOI, thu.js CHO_PHEP, mac_dung, cham, thu_IOS2 C1 (đọc động), thu_IOS5 C3.
- Mọi chỗ ghi FileTimestamp: PrivacyInfo, thu_IOS3 D3, (kiem_ban_nop.sh — không có, đã grep).
- Mọi số chờ: thu.js (45000), mac_dung (25 / 30 / 50 / `${5:-30}`), cham.
- Luồng hợp lệ không bị chặn (K5): tên `tuquyduong-du-lieu-2026-12-09.json`, đúng 2 MB, nội dung có dấu tiếng Việt (đếm BYTE), gói GOC vẫn báo, gói CÓ báo vẫn báo.

## Lượt Mac (tối đa 3)
1. `[mac] goi` sau khi A + B + C xanh trên Linux. 2. `[mac] nop` (bản nộp không ký, 8 gói, PrivacyInfo mới). 3. dự phòng.
