# IOS-2 — kế hoạch (bản 1, 01.12.2026 ~12:30 UTC — phiếu: KHÔNG chờ duyệt)

> **Đọc trước (vòng sửa 6, 02.12):** tệp này là LỊCH SỬ nhiều lớp. Cơ chế HIỆN HÀNH = `viec/IOS-2/dinh_dang_goi.md` + bảng "Vòng sửa 4" ở cuối.
> Mọi dòng có dấu **(đã thay — xem dinh_dang_goi.md)** là cách cũ, không còn đúng với code.

## Đã đọc
phieu.md · CLAUDE.md · KHUON_LOI.md · CHECKLIST_IOS.md · CHECKLIST_CODE.md · thiet_ke/HOP_DONG_CAU_NOI_IOS.md (khối máy đọc: hàm 1–8, 13) · viec/IOS-1/trang_thai.md
(Phát hiện, Chưa kiểm, Bài học) · .github/workflows/mac.yml · ios/App/App/{TQDKhung,SceneDelegate,AppDelegate}.swift, Info.plist, project.pbxproj · ci/*.sh ·
cong_cu/{pos_gia,thu_IOS1,thu_KHUNG}.js · kiem_tra_truoc_khi_giao.js · .claude/tu_chay/cong.js (A11/A12/A16/A19).

## Mã Capacitor 8.6.3 đã đọc (B4)
- `node_modules/@capacitor/ios/Capacitor/Capacitor/CAPBridgeViewController.swift:91-104` `instanceDescriptor()` (`open`): khi KHÔNG `isNewBinary`, đọc
  `KeyValueStore.standard["serverBasePath"]` và chạy gói ở `Library/NoCloud/ionic_built_snapshots/<lastPathComponent>`.
- cùng tệp `:327-339` `updateBinaryVersion()`: bản App mới (đổi CFBundleVersion / ShortVersion) → xoá `serverBasePath` (gói gốc thắng).
- cùng tệp `:280-286` `setServerBasePath(path:)` đổi thư mục + tải lại màn (dùng khi hết 10 giây).
- `CAPInstanceDescriptor.m:17` gói gốc = `Bundle.main.url(forResource: "public")`.
- **Cửa phụ phát hiện:** `Plugins/WebView.swift:3-42` — plugin có sẵn `WebView` (jsName "WebView", `CapacitorBridge.swift:334` luôn đăng ký) cho JS gọi
  `setServerBasePath` / `persistServerBasePath` → App web đổi được gói. B5 cấm mọi cửa khác → khung đăng ký đè một plugin rỗng jsName "WebView"
  (`registerPluginInstance` ghi đè theo jsName — `CapacitorBridge.swift:378-394`). Khung tự đặt `serverBasePath` mỗi lần mở App (theo trạng thái riêng) nên giá trị
  JS lỡ lưu cũng bị ghi đè.

## Từng phần — phương án (A = chọn)
| Phần | A (chọn) | B | Lý do |
|---|---|---|---|
| A1 | sửa tay pbxproj (2 dòng `TARGETED_DEVICE_FAMILY = 1`) + Info.plist (bỏ ngang, bỏ `~ipad`, `arm64`) | chạy lại `cap add ios` | ít dòng; không đổi khoá khác |
| A2 | chép NGUYÊN byte `bieu_tuong_1024.png` đè `AppIcon-512@2x.png` (giữ tên → Contents.json không đổi) | tệp mới + sửa Contents.json | 0 dòng |
| A3 | K-IPHONE + K-ICON + K-GOI trong bộ kiểm (đọc tệp thật; PNG đọc đầu IHDR: rộng/cao/kiểu màu 2 = RGB) | bài thử riêng | phiếu ghi bộ kiểm |
| B1 chuỗi ký | dòng chữ cố định (`TQD-GOI`, `dinh_dang=`, `sha=`, `cau_noi=`, `dung=0/1`, `tep=<n>`, mỗi tệp `<bam> <co> <duong_dan>`, mỗi dòng kết `\n`) | JSON chuẩn hoá | không phụ thuộc cách in JSON của Swift / Node; đường dẫn đã chặn ký tự lạ nên không mơ hồ |
| B1 đường dẫn | chỉ `A-Z a-z 0-9 . _ ~ @ + -` và `/`; không đoạn rỗng / `.` / `..`; ≤ 512; không trùng (không phân biệt hoa thường — máy ảo macOS không phân biệt) | mã hoá % | không cần mã hoá URL, không lách thư mục; gói Vite chỉ có tên kiểu `assets/index-abc.js` |
| B1/B2 Node | `ci/ky_goi.js` vừa là lệnh ký, vừa xuất `kiemGoi`/`chuoiKy` (bản Node của luật Swift, cho bài thử + véc-tơ) | 2 tệp | một nơi giữ luật bên Node |
| B0 khoá thử | véc-tơ `cong_cu/vec_thu_goi.json` KHÔNG có khoá / chữ ký: chỉ mô tả ca + mã mong đợi; lúc chạy Node tạo cặp khoá, ký, ghi bản "đã ký" vào thư mục tạm ngoài kho (Mac: Swift đọc bản đó) | véc-tơ ký sẵn | B0: không commit khoá thử, kể cả công khai |
| B3–B6 Swift | `TQDGoi.swift` MỚI (chỉ Foundation + CryptoKit: kiểm goi.json, trạng thái, tải) + `TQDKhung.swift` (chọn gói lúc mở, hẹn 10 giây, goiSanSang, chặn plugin WebView) | dồn một tệp | tách phần thuần để máy Mac dịch riêng bằng `swiftc` chạy véc-tơ chung (không cần Capacitor) |
| B3 tải | `URLSession(.ephemeral)` không cookie / không bộ nhớ đệm; `goi.json` đọc từng byte (`bytes(for:)`) dừng ở 256 KB, hẹn 15 s; tệp `data(for:)` hẹn 60 s | tải zip | phiếu chốt không zip |
| B4 trạng thái | tệp `Library/NoCloud/tqd_goi.json` `{tot, truoc, cho, thu, hong[], ve_goc}`; gói ở `Library/NoCloud/ionic_built_snapshots/<sha>` **(đã thay — xem dinh_dang_goi.md)** (chỗ Capacitor đọc); `NoCloud` đặt `isExcludedFromBackup` | UserDefaults | một tệp, dọn cùng thư mục |
| B4 tắt App trước 10 giây | lần mở sau thấy `thu` còn → coi gói đó HỎNG (thêm `hong`) | thử lại | an toàn hơn: gói làm App sập / bị tắt không được thử mãi; khách tắt sớm thì chỉ lỡ một gói (bản ký sau có sha mới) **(đã thay — xem dinh_dang_goi.md)** |
| B5 `dung` | `ve_goc = true` → lần mở sau: trạng thái về rỗng, xoá mọi gói tải, chạy gốc | — | đúng phiếu |
| C1 trang thử | `cong_cu/trang_thu_cau_noi/{index.html,thu.js}`: hỏi lệnh từ POS giả (`GET /thu/lenh`), chỉ chạy cặp plugin/hàm trong danh sách chép từ khối máy đọc, gửi kết quả (`POST /thu/bao`) | nút bấm + XCUITest | máy Mac điều khiển bằng `simctl` + tệp lệnh, không cần XCUITest |
| C2/D1 dựng | dựng App MỘT lần (như IOS-1), rồi chép `App.app` thành bản THỬ: thay `public/index.html` (trang thử / dấu gói) + `PlistBuddy` đặt `TQDGoiDiaChi`/`TQDGoiKhoa` THỬ vào bản chép (máy ảo chạy App không ký) | dựng lại 3 lần | nhanh (đỡ phút Mac); kho luôn rỗng |
| D1 https | `openssl` tạo chứng chỉ tự ký cho `localhost` trong thư mục tạm, `simctl keychain add-root-cert`, máy phục vụ `cong_cu/may_goi_thu.js` (https) | cho phép `http:` khi thử | khung không có cửa `http:` (đột biến "nhận http:" phải đỏ) |

## Quyết định kỹ thuật (trong Phạm vi — chọn ít dòng + an toàn)
- `cau_noi` ký trong `goi.json`; `ky_goi.js` lấy từ `<www>/cau_noi.json` (hợp đồng §1) — thiếu tệp → thoát ≠ 0 (không đoán số).
- `ky_goi.js --dung`: ký `goi.json` công tắc (`dung: true`, `tep: []`). Khoá riêng: biến môi trường `TQD_GOI_KHOA_RIENG` (base64 PKCS8 DER). In khoá CÔNG KHAI (để IOS-3 dán vào Info.plist), không in khoá riêng.
- Thứ tự kiểm (Swift = Node, mã lỗi): `QUA_LON` (> 256 KB) → `DINH_DANG` (kiểu trường, sha 40 hex, bam 64 hex, co ≥ 0, chữ ký 88 ký tự base64) → `DUONG_DAN` → `CHU_KY` → (`dung` → nhận) → `CAU_NOI` → `QUA_CO` (> 30 MB) → `THIEU_INDEX`.
- Ngoài kiểm goi.json, khung bỏ qua (không tải) khi: `sha` = gói đang chạy · trong `hong` · = gói đang chờ dùng. **(đã thay — xem dinh_dang_goi.md)**
- Bài thử `thu_IOS1.js` có cổng băm "bản máy Mac ĐẠT" — đổi `ios/` làm nó đỏ tới khi máy Mac ĐẠT; cập nhật hằng `MAC` của nó (bài sửa đỏ trên gốc → không cần `## Bài thử cũ sửa`, có dòng `SỐ CA`).

## Ca thử ↔ nghiệm thu
| Nghiệm thu | Bằng chứng |
|---|---|
| A1 | thu_IOS2 ca A1 ×4 (family mọi cấu hình, hướng, không `~ipad`, arm64) + bộ kiểm K-IPHONE + giữ ca B3 của thu_IOS1 (câu §8, tên, mã) |
| A2 | thu_IOS2 ca A2 (băm AppIcon = băm `viec/IOS-2/bieu_tuong_1024.png`) + K-ICON |
| A3 | `npm test` dòng K-IPHONE, K-ICON |
| B0 | thu_IOS2 ca B0 (Info.plist `TQDGoiDiaChi`/`TQDGoiKhoa` rỗng) + K-GOI; véc-tơ không chứa khoá |
| B1 | thu_IOS2 ca B1 (véc-tơ: đúng, sửa 1 byte, sai khoá, `..`, `/` đầu, `\`, trùng, thiếu index, cau_noi 2, quá cỡ, http trong đường dẫn) + `dinh_dang_goi.md` |
| B2 | thu_IOS2 ca B2 (ký thư mục thật → kiểm OK; thiếu biến → thoát ≠ 0, không in khoá; thiếu cau_noi.json → thoát ≠ 0) |
| B3–B7 | Swift: máy Mac (véc-tơ chung qua `swiftc` + kịch bản D1) + băm gộp bản Mac ĐẠT trong thu_IOS2 + đột biến tay |
| C1 | thu_IOS2 ca C1 (danh sách gọi của trang thử = khối máy đọc; trang thử không lọt `www/`) |
| C2 | máy Mac → `ket_qua_cau_noi.json` + bảng trong trang_thai |
| D1–D2 | máy Mac `tom_tat.md` (mỗi ca đạt / hỏng, ca hỏng → thoát ≠ 0) |
| E2 | `viec/IOS-2/dot_bien_tay.js` ≥ 12 đột biến, đối chứng xanh |

## Đường song song cần canh
- `goiSanSang` lần 2 (bỏ qua) · gói dự phòng sau hết giờ cũng gọi `goiSanSang` (không phải đang thử → chỉ mở tải) · tải nền xong khi App đang hết giờ (ghi trạng thái trên luồng chính, đọc lại trước khi ghi).
- Bản App mới từ Store + trạng thái cũ (xoá) · thư mục gói bị mất (về `truoc` / gốc) · `dung` rồi `dung:false` trước lần mở sau (xoá `ve_goc`).
- Luồng hợp lệ KHÔNG bị chặn: kho để rỗng → App chạy gốc như IOS-1 (bước IOS-1 trên Mac giữ nguyên, D2).

## Ngân sách
Swift ~200 · ky_goi.js ~80 · mac_dung.sh +~120 (3 kịch bản C/D dài hơn ước 70 — cần cho 6 ca D1 + C2) · bộ kiểm ~30 · thử ~350.

## Soát kế hoạch (agent phụ chỉ đọc, 01.12 ~12:40) → xử lý
- Ngân sách ~430 > ~350: chấp nhận, lý do ở mục Ngân sách (C2 + 6 ca D1 trên Mac); báo trong 7 mục.
- Plugin rỗng đè "WebView": ngoài chữ phiếu nhưng cần cho B5 ("không cửa nào khác") — ghi `## Phát hiện`.
- "Ghi đè `instanceDescriptor()` đặt `appLocation` thẳng": phiếu B4 đòi dùng khoá `serverBasePath` có sẵn → giữ: `ManChinh.instanceDescriptor()` (open) ghi khoá theo `tqd_goi.json` rồi gọi `super` (chạy trong `loadView`, TRƯỚC khi tạo cầu nối).
- **Bản App mới:** `isNewBinary` chỉ đúng lần mở đầu → lần đó khung XOÁ trạng thái + MỌI gói tải (không chỉ bỏ khoá) → các lần mở sau trạng thái rỗng = gốc. Ca Swift (máy Mac) `ban-moi-xoa-het`.
- `ve_goc` giữ (không xoá ngay khi nhận `dung`): đang chạy gói tải thì không xoá thư mục dưới chân nó; xoá ở lần mở sau.
- Hẹn 10 giây: đếm từ `capacitorDidLoad` (cầu nối xong, trước khi nạp trang); App vào nền giữa chừng vẫn đếm **(đã thay — xem dinh_dang_goi.md)** (an toàn: gói chưa báo sẵn sàng thì về gói trước); `goiSanSang` tới SAU hết giờ → `dangThu` đã tắt → chỉ mở tải, không đổi trạng thái; `daSanSang` theo tiến trình, trang dự phòng gọi lại vẫn được tính một lần.
- Tải nền: cờ `daTai` một lượt / lần mở; thư mục `<sha>` **(đã thay — xem dinh_dang_goi.md)** có sẵn → xoá trước khi đổi tên; thư mục tạm `tqd_tam_*` sót → dọn lúc mở; dọn gói giữ `tot`, `truoc`, `thu`, `cho`.
- **Rủi ro chấp nhận (phiếu B5):** **(đã thay — xem dinh_dang_goi.md)** không có số thứ tự trong bản ký → ai giữ một `goi.json` đã ký cũ và chiếm được nơi đặt gói thì phát lại được (hạ gói / bật tắt công tắc). Chỉ hạ về gói ĐÃ ký thật. Ghi `## Phát hiện` cho IOS-3.
- Bảng nghiệm thu thêm: B6 → Swift `ma = TQDKhung.dangChay ?? goc` **(đã thay — xem dinh_dang_goi.md: nay `dangChay.map(TQDGoi.shaCua) ?? shaGoc`, TQDKhung.swift:29)** + ca C2 `thongTin` trên Mac + D1 báo `ma_goi_web` = sha gói THỬ; B7 → chỉ `GET` (`URLRequest` mặc định), NSLog chỉ mã lỗi + sha (đọc mã) ; A2 màn khởi động: tệp Splash không đổi (băm gộp); E1 đỏ gốc → `bang_chung_do.txt`; E3–E5, D3 → trang_thai (cổng, Giai đoạn, số lượt `[mac]`).

## Cập nhật sau soát vòng 2 (thay các dòng tương ứng ở trên)
- Bản App mới / công tắc dừng: xoá trạng thái + gói đã tải, GIỮ danh sách hỏng (thay câu "các lần mở sau trạng thái rỗng = gốc" — lần mở sau theo goi.json; Câu hỏi 1).
- Hẹn 10 giây: tính khi App ở trước mặt — App đã vào nền trong lúc thử thì đếm lại 10 giây khi quay lại (thay câu "App vào nền giữa chừng vẫn đếm").
- Cửa đổi gói: khoá ở `TQDRouter` (router của WebViewAssetHandler) thay cho đè plugin theo tên.
- Tải: một hàm `layCoChan` (chặn cỡ trong lúc tải + hạn tổng) cho goi.json và mọi tệp. **(đã thay — xem dinh_dang_goi.md)** (hạn tổng chưa phủ lúc chờ đầu trả lời)

## Cập nhật sau soát vòng 3 (02.12)
- **SAI ở dòng "B4 tắt App trước 10 giây" (bảng trên):** lý do "khách tắt sớm thì chỉ lỡ một gói (bản ký sau có sha mới)" sai với code — `sha` là sha commit main APP-KH
  (`ci/ky_goi.js:53` đọc `goi_web.txt`), KÝ LẠI KHÔNG đổi sha. Gói tốt vào `hong` oan (`TQDGoi.swift:60`) thì máy đó không bao giờ tải lại, cả khi chủ quán ký lại
  để quay về (B5) — tới khi APP-KH có commit mới. → **Câu hỏi 3** (gộp với Câu hỏi 1: cần dữ liệu đã ký để gỡ / xếp thứ tự).
- **SAI ở dòng "B3 tải" + "Tải: một hàm layCoChan (… hạn tổng)":** hạn tổng chỉ kiểm mỗi 64 KB (`TQDGoi.swift:109`) → máy phục vụ nhỏ giọt giữ lượt tải lâu hơn hạn.
  Cách sửa (1 dòng Swift: kiểm `Date() > han` mọi vòng) cần lượt `[mac]` → Câu hỏi 3.
- Dòng "B3–B6 Swift … chặn plugin WebView" và đoạn "Cửa phụ phát hiện … đăng ký đè một plugin rỗng jsName WebView" (mục đọc code ở đầu tệp): CÁCH CŨ đã bỏ
  từ vòng sửa 2 — nay là `TQDRouter` (mục "Cập nhật sau soát vòng 2").
- Cổng "bản Mac ĐẠT" (thu_IOS1 + thu_IOS2): viết thẳng trong từng bài (không tách module chung) vì cổng A11 chỉ chép TỆP BÀI THỬ sang bản gốc — `require` tệp mới
  sẽ làm bài sập trên gốc, không in dòng tổng.

## Vòng sửa 4 (chủ quán duyệt 02.12: Câu hỏi 3 — (i)–(iv), tối đa 2 lượt `[mac]` 7–8, gom vào MỘT lượt 7)
| Phần | A (chọn) | B (bỏ) | Lý do |
|---|---|---|---|
| (iv) số đã ký | `goi.json` **dinh_dang 2** thêm `so` (nguyên 1…2^53−1), dòng `so=<so>` trong chuỗi ký ngay sau `dinh_dang=`. `ky_goi.js --so <N>` BẮT BUỘC (người ký đưa số tăng dần, vd giờ Unix **(đã thay — xem dinh_dang_goi.md)** — RÀNG BUỘC: số > giờ Unix lúc dựng MỌI bản App đang lưu hành, ký lại sau mỗi lần dựng bản App mới). Gói gốc: `ci/lay_goi_web.sh` ghi `www/goi_so.txt` = giờ Unix lúc dựng; khung đọc `public/goi_so.txt` (thiếu → 0). | số tự lấy giờ trong ky_goi | Mac ký 13 gói trong cùng giây → trùng số; số do người ký đưa vào thì thử được thứ tự |
| (iv) gói = (sha, số) | Mã gói `"<sha>-<so>"` dùng cho MỌI chỗ của trạng thái (tot/truoc/cho/thu/hong) + tên thư mục `ionic_built_snapshots/<mã>`; `ma_goi_web` (hợp đồng) vẫn trả sha (`shaCua`) | thêm trường số riêng cho từng ô trạng thái | ít dòng nhất: chonKhiMo / khiSanSang / khiHetGio không đổi logic |
| (iv) luật nhận | hàm THUẦN `TQDGoi.xet(g, t, dangChay:, soGoc:)` → `CU` (so ≤ max(số gói đang chạy, số gói gốc) — áp cả công tắc dung) · `BO_QUA` (cùng sha gói đang chạy / cùng mã gói chờ / mã trong `hong`) · `MOI`. `CU` không đụng `ve_goc`. | so sánh rải trong `tai()` | hàm thuần → ca Swift trong kiem_vec_swift (Mac) |
| (i) hạn tổng | `layCoChan`: `if du.count > toiDa \|\| Date() > han` mỗi byte **(đã thay — xem dinh_dang_goi.md)** (chỉ phủ phần thân; chờ đầu trả lời không có hạn tổng — chuyển IOS-3) | hẹn Task huỷ | 1 dòng; tốn ~1 phép đọc giờ / byte (gói 1,8 MB) |
| (ii) D3 BAM | `dd` ghi đè 1 byte đầu `index.html` (giữ cỡ) | — | chỉ băm sai → chỉ phép so băm từ chối |
| (iii) hết giờ | đếm 10 giây LIÊN TỤC ở trước mặt: bộ đếm `lanHen`; vào nền → `lanHen += 1` (hẹn cũ vô hiệu) + nhật ký; quay lại → nhật ký "quay lại" + hẹn mới. Bỏ cờ `daONen` + vòng hẹn lại. **Sau lượt Mac 7 (0f55568):** nghe thông báo của CẢNH `UIScene.willDeactivateNotification` (vào nền) / `UIScene.didActivateNotification` (quay lại) (TQDKhung.swift:124, :128) thay `UIApplication.didEnterBackground` / `willEnterForeground` (App dùng UIScene, thông báo App không tới kịp — lượt 7 D8); `hetGio` không kết tội khi `applicationState != .active` (:148). | giữ `daONen` | gọn hơn (gợi ý ĐƠN GIẢN soát vòng 3), hết chỗ đua |
| (iii) ca D8 | Safari làm nóng trước (mở `https://localhost:8791/` — không ra Internet); `mo; sleep 1; openurl &`; 15 s sau mở lại App; chấm bằng NHẬT KÝ: vào nền ≤ 5 s sau "mở gói NEN" (mac_dung.sh:244); ở nền ≥ 10 s; "hết giờ" ≥ 9,5 s sau "quay lại" | chấm bằng sleep cố định | lượt 6 chỉ đúng nhờ thứ tự < 1 s |
| (i) ca Mac mới | D11: nơi đặt gói nhả `goi.json` 1 byte / giây khi có tệp `cham.txt` → khung NGẮT trong ~15 s (`NGAT /goi.json` trong 25 s — mac_dung.sh:256-257; chỉ nhả chậm THÂN, đầu trả lời gửi ngay) | chỉ đọc code | bằng chứng chạy thật |
| (iv) ca Mac mới | D3 thêm gói CU (ký `--so 1` < số gốc) → không nhận · D10: ký lại sha THỬ 2 (gói từng HỎNG) với số mới, gói này báo sẵn sàng → tải + chạy (danh sách hỏng theo (sha, số)) · số ký các gói thử tăng theo thứ tự dùng; THỬ 1 ký lại (THU1B) cho D5 | — | — |

Ca thử ↔ nghiệm thu (thêm vào bảng cũ): B1 véc-tơ chung thêm `so` (thiếu / 0 / lẻ / chuỗi / > 2^53 / sửa sau ký) + đổi ca dinh_dang (1 cũ, 3) · B2 `--so` (thiếu → thoát ≠ 0, ghi đúng số) ·
B3 D3 BAM giữ cỡ, D11 · B4 ca Swift `xet` + D10 + D3 CU · B5/B6 D8 theo nhật ký · đột biến tay mới (Node + Swift, ghi ca bắt).
Đường song song (K4): mọi chỗ dùng sha làm khoá trạng thái / thư mục (`coGoi`, `donGoi`, `instanceDescriptor`, `hetGio`, `batDauTai`, `thongTin`, `goi_tren_may` của mac_dung).
Luồng hợp lệ KHÔNG bị chặn (K5): gói mới ký sau (số lớn hơn) · quay về gói cũ = ký lại sha cũ với số MỚI · công tắc dung ký mới · bản App mới (trạng thái xoá, gốc số mới) ·
gói từng hỏng được ký lại số mới · goi.json trùng gói đang chạy (bỏ qua, không tải lại).
Rủi ro còn (ghi Phát hiện, không làm — ngoài lời chủ quán): sau công tắc dung App về gốc, một goi.json cũ có số > số gốc phát lại được (luật chỉ so với gói đang chạy + gốc).
