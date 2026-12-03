# IOS-4 — Sửa trước bản nộp (chặn oan, khai ngày sinh) · ảnh App Store với menu thật · dựng bản nộp cuối 07.12

<!-- Chat iPhone soạn 03.12.2026 17:40. **Opus**, KHÔNG chờ duyệt kế hoạch. Khối A + B: 04–05.12. Khối C: sáng T2 07.12, CHỈ khi chat nhắn "làm khối C" (cần App KH gộp
     KH-IOS-WEB-1/2 + sửa vùng tai thỏ tối CN 06.12, và menu thật chủ quán gửi). Chưa có lời nhắn → xong A + B thì DỪNG, báo cáo.
     Đọc: CLAUDE.md (§3, §6, §7, §10), CHECKLIST_IOS.md, viec/IOS-3/trang_thai.md (mục "Rà soát vòng 1", "Chuyển sang việc sau", "Chat iPhone — soát cuối"), viec/IOS-3/dinh_dang_goi.md.
     Quyết định chủ quán 03.12: 6 màn + thứ tự ảnh giữ như IOS-3; ảnh nộp CHỤP LẠI với menu thật (nhóm, tên món, giá; ảnh món nếu có); khai ngày sinh (App web thu ngày sinh — Chính
     sách v1 Điều 2.1 đã ghi). KHÔNG làm ở việc này (chat làm): workflow TestFlight / phát gói (`.github/**`), nhãn App Store, hồ sơ, Team ID. -->

## Mục tiêu
Bản nộp 07.12 không bị kiểm chặn oan, khai đủ dữ liệu App thu (thêm ngày sinh), bắt buộc mang App web có cầu nối iPhone; ảnh App Store chụp lại trên App web đã sửa vùng tai thỏ với
menu thật của quán.

## Nghiệm thu

### A. Việc IOS-3 chuyển sang (viec/IOS-3/trang_thai.md "Chat iPhone — soát cuối" mục 3 + "Chuyển sang việc sau")
- A1 `ci/kiem_ban_nop.sh`: mẫu `8791` trần → khớp đủ ngữ cảnh `localhost:879[0-9]` (cả `8790` POS giả); thêm kiểm: `capacitor.config.json` KHÔNG có `CapacitorHttp` bật;
  `CFBundleVersion` của bản dựng = `SO_BAN_DUNG` (đọc biến môi trường khi có); `.map` trong `public/` → hỏng (không mang sourcemap vào bản nộp).
- A2 `ci/kiem_ban_nop.sh` BẮT BUỘC App web có cầu nối: `public/cau_noi.json` (`{ "cau_noi": <số nguyên ≥ 1> }`) và ít nhất một tệp `.js` có chuỗi `goiSanSang`. Thiếu → hỏng
  ("App web chưa có cầu nối iPhone — chờ App KH gộp KH-IOS-WEB-1").
- A3 `ci/mac_nop.sh` `c3()`: mỗi bước `|| exit 1` (không dựa `set -e` trong hàm gọi qua `if`); thêm ca bài thử chặn việc dựa `set -e` trong hàm của `ci/*.sh`.
- A4 `ios/App/App/PrivacyInfo.xcprivacy` cho KHỚP nhãn App Store (Doc Hồ sơ mục 4, chat đối chiếu 03.12): thêm `NSPrivacyCollectedDataTypeOtherDataTypes` (ngày sinh — App web
  `src/pages/HoSo.jsx`, quà sinh nhật) và `NSPrivacyCollectedDataTypeOtherFinancialInfo` (số dư ví, lịch sử nạp — POS `/api/kh`), mỗi loại `Linked` = true, `Tracking` = false,
  mục đích `AppFunctionality`. Giữ đủ 7 loại cũ (tổng **9**); vẫn KHÔNG `Health`. Bộ kiểm K-RIENGTU: đúng 9 loại; K-RIENGTU không còn nằm trong `if (plist != null)` (thiếu Info.plist → hỏng).
- A5 Máy Mac lượt 1 `[mac] nop` (goi_web.json vẫn `ab97385`): C3 đọc log từng ca con như IOS-3 C3b; bản dựng thật **HỎNG đúng 2 điều kiện A2** (cau_noi.json, goiSanSang — main hiện
  chưa có cầu nối) và KHÔNG hỏng điều kiện nào khác; bản có `.map`, bản `CapacitorHttp`, 4 bản hỏng cũ → hỏng đúng chỗ; `./PrivacyInfo.xcprivacy` trong `.app` có `OtherDataTypes` + `OtherFinancialInfo`.
  KHÔNG chụp ảnh ở lượt này.

### B. Ảnh App Store với menu thật (chuẩn bị — chụp ở C)
- B1 POS giả `--anh` đọc menu từ `viec/IOS-4/menu_that.json` nếu có, không có thì dùng mẫu IOS-3 (giữ nguyên). Dạng tệp (chat điền từ danh sách chủ quán):
  `{ "nhom": [{ "ma": "tra", "ten": "Trà", "thu_tu": 0 }], "mon": [{ "ma": "…", "ten": "…", "nhom": "tra", "gia": 39000, "mo_ta": "", "anh": "tra-a.jpg" | null }] }`.
  Kiểm dạng chặt (mã `^[a-z0-9-]{1,40}$`, giá số nguyên ≥ 0, nhóm tồn tại); sai → POS giả dừng, nói rõ dòng sai.
- B2 Ảnh món: `anh` = tên tệp trong `viec/IOS-4/anh_mon/` (jpg / webp, vuông) → POS giả trả `anh` theo hợp đồng `/api/kh` v21–v25 (đường dẫn tương đối có phiên bản) và phục vụ tệp đó.
  Không có ảnh → `anh: null` (App web hiện biểu tượng nhóm như thật).
- B3 Màn 3 (Chi tiết món) dùng món đầu tiên của nhóm đầu trong menu thật (không viết cứng mã `tra-pho-nhi…`); màn 2 (Menu) mở ở nhóm đầu.
- B4 Thử trên Linux với một `menu_that.json` mẫu trong bài thử (KHÔNG ghi vào `viec/IOS-4/`): 6 màn mở đúng, menu hiện đúng tên / giá / ảnh.

### C. Sáng 07.12 — dựng + chụp bản nộp cuối (CHỈ khi chat nhắn "làm khối C")
- C1 `goi_web.json` `sha` = SHA main APP-KH chat ghi trong lời nhắn (sau khi App KH gộp 06.12) — chạy `bash ci/sha_app_kh.sh` đối chiếu; khác → `## Câu hỏi`.
- C2 Máy Mac lượt 2 `[mac] nop`: bản nộp không ký ĐẠT **đủ mọi điều kiện** (gồm A2); 12 ảnh 1206×2622 + 1320×2868 chụp lại theo cách IOS-3 (trùng byte ket-qua-mac, App gọi POS giả,
  9:41) với menu thật → `viec/IOS-4/anh_app_store/<cỡ>/<số>_<tên>.png` + `xem.html`.
- C3 Ghi `## Giai đoạn C` + đường dẫn `xem.html`, push NGAY (chủ quán duyệt ảnh, chat soát vùng tai thỏ trên ảnh).

### D. Kiểm
- D1 Bài MỚI `cong_cu/thu_IOS4.js`: A1–A4 (mỗi điều kiện mới một ca hỏng + ca đạt trên `.app` giả như IOS-3 C2), B1–B3 (menu mẫu, menu sai dạng → dừng, không tệp → mẫu IOS-3).
  Đỏ trên gốc (main 493cda8 hoặc mới hơn lúc mở nhánh).
- D2 Đột biến tay `viec/IOS-4/dot_bien_tay.js` ≥ 8, chỉ tính "bị bắt" khi có ca ✗ NGOÀI cổng băm Mac (như IOS-3 sau rà soát): bỏ kiểm `cau_noi.json` · bỏ kiểm `goiSanSang` · quay lại `8791`
  trần · bỏ `OtherDataTypes` · bỏ `OtherFinancialInfo` · thêm `Health` · bỏ `|| exit 1` một bước c3 · POS giả nhận giá âm · POS giả bỏ qua nhóm không tồn tại.
- D3 `npm test`, `--day-du`, cổng `tinh` + `chay` ĐẠT (ngoại lệ HOC-1(d) đã duyệt ở IOS-3 cho bài cũ có băm Mac — ghi rõ nếu gặp lại); `HEAD ĐÃ KIỂM` trước `/ra-soat`; báo cáo 7 mục;
  "Ảnh hưởng tới POS / App KH: không".
- D4 Máy Mac tối đa **3 lượt `[mac]`** (A5, C2, 1 dự phòng). Dò trên Linux trước. Lượt bị GitHub huỷ vì thiếu máy → chat chạy lại, không trừ lượt.
- D5 Luật dừng soát: tối đa 3 vòng sửa; chỉ còn lỗi chữ hồ sơ → ghi "Chuyển sang việc sau", báo cáo cuối, push, DỪNG. Lỗi code / thử / an toàn → `## Câu hỏi`, DỪNG.
- D6 Báo cáo giai đoạn sau A, B, C (CLAUDE.md §10).

## Phạm vi
- viec/IOS-4/**
- ios/**
- ci/**
- cong_cu/**
- goi_web.json
- kiem_tra_truoc_khi_giao.js
- .gitignore

## Bài thử cũ sửa
- cong_cu/thu_IOS3.js — C2 / D2 chỉ đổi số loại PrivacyInfo (7 → 9) và mẫu `8791` (chặt hơn, không lỏng hơn)

## Ngân sách
~150 dòng code (kiem_ban_nop ~40, mac_nop ~15, PrivacyInfo ~12, POS giả menu thật ~60, mac_nop chọn món ~10) + ~250 dòng thử.
**Phương án đơn giản nhất đã xét:** sửa tại chỗ trong script / tệp đã có; menu thật là MỘT tệp JSON do chat điền, POS giả đọc thẳng; không đổi cách chụp ảnh của IOS-3.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG sửa `thiet_ke/**`, `CLAUDE.md`, `CHECKLIST_*.md`, `tu_chay/**`, `.claude/**`, `.github/**`, `TIEN_DO_IOS.json`, `README.md`, `package.json`, `package-lock.json`, `ci/goi_that.json`.
- KHÔNG tự điền `viec/IOS-4/menu_that.json` hay `viec/IOS-4/anh_mon/` (chat điền từ dữ liệu chủ quán); KHÔNG lấy menu từ POS thật.
- KHÔNG tạo / đọc / in khoá thật, khoá App Store Connect, Team ID. KHÔNG đổi câu chữ §8, tên App, bundle ID; KHÔNG thêm quyền mới vào Info.plist; KHÔNG plugin / thư viện mới.
- KHÔNG gọi POS thật, KHÔNG dùng SĐT / dữ liệu khách thật; KHÔNG commit / push / PR vào APP-KH hay POS.
- KHÔNG làm khối C khi chưa có lời nhắn "làm khối C" của chat. Chỉ push `git push -u origin viec/IOS-4`. Không đụng `main`, không merge, không tạo PR.
