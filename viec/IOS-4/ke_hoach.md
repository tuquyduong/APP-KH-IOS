# IOS-4 — kế hoạch (khối A + B; C chỉ khi chat nhắn "làm khối C")

## Điều đã đọc (code thật)
- `ci/kiem_ban_nop.sh:40` mẫu `'8791'` trần; không kiểm CapacitorHttp / CFBundleVersion / `.map` / cầu nối.
- `ci/mac_nop.sh:87-118` `c3()` dựa `set -e` trong vỏ con gọi qua `if` của `buoc` (mac_dung.sh:18) → tắt; `dung_ban_nop … || { …; exit 1; }` (:94) → bản thật
  thiếu cầu nối (A5) thì C3 dừng ngay, không thử bản hỏng nào. Màn 3 viết cứng `mon/tra-pho-nhi-minh-muc` (:21).
- Gói web ab97385 (dựng bằng `bash ci/lay_goi_web.sh`, đọc `www/assets/index-*.js`):
  - ảnh món: `vD(t,h)` = `VITE_POS_API` + `t.anh` khi `anh` khớp `^/(?![/\\])[^\\]*$`; lỗi / null → ảnh demo theo `ma` (nếu có) rồi biểu tượng nhóm.
  - hợp đồng `/api/kh` v21 (APP-KH thiet_ke/HOP_DONG_API_KH.md, agent đọc): `anh` = `/api/pos/products/anh/<id món>/<phiên bản>` hoặc `null`; ảnh không cần token.
  - màn món: route `/mon/:slug`, `slug = eh(ten) || eh(ma)`, trùng slug món khác → `${slug}-${eh(ma)}` (`mv`, `Z1`); `eh` = bỏ dấu (NFD, bỏ U+0300–036F, đ→d) +
    chữ thường + `[^a-z0-9]+` → `-` + cắt `-` hai đầu.
  - Menu: `/menu` = "Tất cả"; `/menu/:nhom` chọn nhóm có `eh(nhom) === :nhom`; nhóm = trường `nhom` của món, xếp theo `nhom_thu_tu` nhỏ nhất (`k1`).

## Phương án (chọn ít dòng nhất đạt mọi ca)
| Phần | A (chọn) | B (bỏ) |
|---|---|---|
| A1/A2 kiem_ban_nop | sửa tại chỗ (~20 dòng) | tệp kiểm riêng — thêm tệp, thêm chỗ gọi |
| A3 c3 | bỏ `set -e`, mỗi dòng `\|\| exit 1`; hàm phụ `c3_*` ra ngoài c3; kết luận bản thật để CUỐI (`THAT`) để vẫn thử bản hỏng ở A5 (~25 dòng đổi) | giữ `set -e` + `if` — chính là lỗi |
| A3 bài | thu_IOS4 dò tĩnh: không `set -e` trong hàm nào của ci/*.sh; mỗi dòng c3 kết thúc `\|\| exit 1` | chạy c3 giả trên Linux — cần giả xcodebuild / PlistBuddy, quá dài |
| A4 | thêm 2 dict PrivacyInfo; K-RIENGTU 9 loại, ra khỏi `if (plist != null)` | — |
| A5 bản hỏng | bản ĐỦ = bản chép bản thật + cầu nối GIẢ nếu thiếu (chỉ trong thư mục tạm) → 6 bản hỏng thử trên bản đủ, mỗi bản phải HỎNG ĐÚNG 1 điều kiện | thử trên bản thật đang hỏng A2 → mọi bản "hỏng" là hỏng sẵn, vô giá trị |
| A5 không ảnh | `e3` bỏ khi dòng đầu commit có `khong anh` (`[mac] nop khong anh`) | biến môi trường — workflow là `.github/**` (cấm) |
| B menu | tệp mới `cong_cu/anh_app_store/menu.js` (đọc + kiểm chặt + slug + màn) dùng chung pos_gia.js và mac_nop.sh (~70 dòng) | nhồi vào pos_gia.js + chép slug vào bash — hai chỗ (K4) |
| B mẫu | không có `menu_that.json` → pos_gia giữ NGUYÊN mảng mẫu IOS-3; màn 2/3 giữ `menu` + `mon/tra-pho-nhi-minh-muc` | đổi mẫu theo luật nhóm đầu — đổi ảnh IOS-3 |
| B2 ảnh | `anh` = `/api/pos/products/anh/<ma>/<8 hex sha256 tệp>`; POS giả phục vụ đúng đường đó (sai phiên bản → 404 `ANH_KHONG_CO`) | `/anh_mon/<tệp>` — lệch hợp đồng |
| B4 | thu_IOS4 `--day-du`: gói web POS giả (thu_IOS1 dựng trước) + Chromium (Playwright có sẵn) + hat_giong.js như máy Mac | chỉ thử API — không chứng minh "6 màn mở đúng" |
Lý do chọn tệp mới menu.js thay vì sửa tại chỗ: slug màn 3 cần cho cả POS giả (kiểm) và mac_nop (đường dẫn) — một chỗ, có bài thử (K4).

## Ca thử ↔ nghiệm thu (cong_cu/thu_IOS4.js)
- A1: bản đủ ĐẠT · `8791` trần trong css/js (mã băm, số) → ĐẠT (không chặn oan) · `localhost:8790` / `localhost:8791` → HỎNG · CapacitorHttp bật (gốc App / public) → HỎNG ·
  `SO_BAN_DUNG` khác CFBundleVersion → HỎNG · không có `SO_BAN_DUNG` → không kiểm số · `.map` → HỎNG.
- A2: thiếu cau_noi.json / `cau_noi` 0 / chuỗi "1" / JSON hỏng → HỎNG kèm câu "chờ App KH gộp KH-IOS-WEB-1" · không `.js` nào có `goiSanSang` (chỉ trong .html) → HỎNG.
- A3: không `set -e` trong thân hàm nào của `ci/*.sh` (tự thử bộ dò trên bash mẫu có `set -e` trong hàm → bắt) · mỗi dòng bước của `c3()` kết thúc `|| exit 1`.
- A4: đúng 9 loại (có OtherDataTypes + OtherFinancialInfo), Linked / không Tracking / AppFunctionality, không Health · K-RIENGTU khi thiếu Info.plist → ✗ · K-RIENGTU với PrivacyInfo 7 loại → ✗.
- A5: đọc thẳng nhánh ket-qua-mac lượt A5 (`MAC_A5`): tệp ở sha = tệp hiện tại (băm gộp cong_mac.bamGop), `c3_dung_ban_nop.log` HỎNG đúng 2 điều kiện A2,
  `c3_ban_nop.txt` có `./PrivacyInfo.xcprivacy` + 2 loại mới, `c3_ban_du.log` ĐẠT, 6 `c3_hong_*.log` HỎNG đúng 1 điều kiện, tom_tat không có dòng ảnh. Trống → ĐỎ.
- B1: menu mẫu đúng → POS giả trả đúng tên / giá / nhóm / thứ tự · mỗi lỗi dạng (mã sai, giá âm, giá lẻ, giá chuỗi, nhóm không tồn tại, thiếu tên, khoá lạ, trùng mã,
  ảnh không có tệp, ảnh không vuông, ảnh .png) → POS giả DỪNG (mã ≠ 0) và nói rõ dòng + trường · không có tệp → mẫu IOS-3 nguyên.
- B2: `anh` đúng dạng hợp đồng, GET trả đúng byte + kiểu; sai phiên bản → 404; món không ảnh → `anh: null`.
- B3: menu.js in `menu/<nhóm đầu theo thu_tu có món>` + `mon/<slug món đầu>` (tên có dấu, trùng slug) · không tệp → `menu` + `mon/tra-pho-nhi-minh-muc` · mac_nop dùng menu.js, không viết cứng mã món.
- B4 (`--day-du`): 6 màn mở đúng đường dẫn trên Chromium, màn 2 hiện tên + giá món nhóm đầu, màn 3 hiện tên + giá + ẢNH món đầu (ảnh tải xong).
- Đường song song: `ci/dung_ban_nop.sh` gọi kiem với `SO_BAN_DUNG` thừa hưởng (bản nộp thật kiểm số bản dựng) · thu_IOS3 C2 dùng cùng kiem (bản giả phải thêm cầu nối — Câu hỏi) ·
  `mac_dung.sh khong_server_url` vẫn kiểm CapacitorHttp ở bản Debug (không đổi). Luồng hợp lệ không bị chặn: số `8791` trong gói thật; bản thật có cầu nối; không biến SO_BAN_DUNG.

## Lượt Mac
A5 = lượt 1 `[mac] nop khong anh` (sau khi A + B xong trên Linux — để tệp băm của A5 trùng C2, C2 chỉ đổi goi_web.json). Dự phòng: theo trả lời Câu hỏi.

## Rủi ro
- Kiểm `localhost` trần (giữ nguyên, phiếu không cho nới) có thể chặn oan App web mới nếu bản dựng nhúng chuỗi `capacitor://localhost` — ghi Phát hiện, máy không tự nới.
- Hàm slug chép từ App web (bản dựng ab97385): App KH đổi slug → B4 (chạy trên gói web thật) đỏ, bắt được.
