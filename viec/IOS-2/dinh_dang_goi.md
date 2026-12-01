# Định dạng gói web tự cập nhật — `goi.json` bản 1 (IOS-2 B1; IOS-3 dùng lại)

Người ký: `ci/ky_goi.js` (Node). Người kiểm: `ios/App/App/TQDGoi.swift` `TQDGoi.kiem` (khung) — cùng luật với `kiemGoi` của `ci/ky_goi.js`,
đối chiếu bằng bộ véc-tơ chung `cong_cu/vec_thu_goi.json` (Node: `npm test`; Swift: máy Mac, `cong_cu/kiem_vec_swift/main.swift`).

## Tệp
```json
{ "dinh_dang": 1, "sha": "<40 hex thường — commit main APP-KH>", "cau_noi": 1, "dung": false,
  "tep": [ { "duong_dan": "index.html", "bam_sha256": "<64 hex thường>", "co": 1234 } ],
  "chu_ky": "<base64 chuẩn, 88 ký tự, của 64 byte chữ ký Ed25519>" }
```
- Tệp gói nằm CÙNG thư mục với `goi.json`: tệp `assets/a.js` tải ở `<thư mục của goi.json>/assets/a.js`.
- `sha` lấy từ `goi_web.txt` của gói (ci/lay_goi_web.sh ghi); `cau_noi` lấy từ `cau_noi.json` của gói (hợp đồng cầu nối §1 — thiếu thì KHÔNG ký).
- Trường lạ được bỏ qua (không ký, không dùng).

## Chuỗi byte được ký (UTF-8, mỗi dòng kết thúc `\n`, kể cả dòng cuối)
```
TQD-GOI
dinh_dang=<dinh_dang>
sha=<sha>
cau_noi=<cau_noi>
dung=<1 nếu dung là true, 0 nếu false>
tep=<số tệp>
<bam_sha256> <co> <duong_dan>        ← một dòng cho mỗi tệp, ĐÚNG thứ tự trong mảng tep
```
Số viết thập phân không số 0 đầu. Không mơ hồ vì đường dẫn chỉ có ký tự cho phép (không cách, không xuống dòng).
Chữ ký: Ed25519 thuần (RFC 8032) trên chuỗi đó. Khoá công khai trong Info.plist `TQDGoiKhoa` = base64 chuẩn của 32 byte khoá thô.
Khoá riêng (chỉ ở GitHub Secrets, IOS-3): biến môi trường `TQD_GOI_KHOA_RIENG` = base64 của khoá PKCS8 DER.

## Luật đường dẫn
Ký tự cho phép: `A–Z a–z 0–9 . _ ~ @ + -` và `/` làm dấu chia. Mỗi đoạn không rỗng, không là `.` hay `..` (cấm `/` đầu, `/` cuối, `//`, `\`, `:`, dấu cách,
chữ có dấu). Dài ≤ 512. Không hai tệp trùng tên khi bỏ hoa thường.

## Thứ tự kiểm + mã lỗi (Swift = Node)
1. `QUA_LON` — `goi.json` > 256 KB (khung đọc từng byte, dừng ở 256 KB).
2. `DINH_DANG` — không phải JSON / thiếu trường / sai kiểu: `dinh_dang` ≠ 1; `sha` không 40 hex thường; `cau_noi` không nguyên ≥ 1; `dung` không phải true/false;
   `tep` không phải mảng; tệp thiếu trường, `bam_sha256` không 64 hex thường, `co` không nguyên ≥ 0 (≤ 2^53 − 1); `chu_ky` không đúng 88 ký tự base64 kết `==`.
3. `DUONG_DAN` — một đường dẫn sai luật, hoặc trùng.
4. `CHU_KY` — chữ ký không khớp khoá công khai của khung (khoá sai / thiếu cũng là `CHU_KY`).
5. `dung: true` → NHẬN ngay (công tắc; không xét các bước sau).
6. `CAU_NOI` — `cau_noi` > số khung hỗ trợ (`TQDKhung.CAU_NOI` = 1).
7. `QUA_CO` — một tệp hoặc tổng `co` > 30 MB (31 457 280 byte).
8. `THIEU_INDEX` — không có tệp `index.html` ở gốc gói.
9. `OK`.

## Khung làm gì sau khi `goi.json` qua luật (TQDGoi.tai)
- `dung: true` → ghi "về gốc": lần mở App sau chạy gói gốc, xoá mọi gói đã tải.
- Bỏ qua (không tải) nếu `sha` = gói đang chạy, đang chờ dùng, hoặc trong danh sách gói hỏng.
- Tải từng tệp vào `Library/NoCloud/tqd_tam_<ngẫu nhiên>` (NoCloud không sao lưu iCloud), mỗi tệp: HTTP 200, đúng `co`, đúng băm → đổi tên một lần thành
  `Library/NoCloud/ionic_built_snapshots/<sha>` (chỗ Capacitor đọc `serverBasePath`) → "chờ dùng". Bước nào hỏng: xoá thư mục tạm, giữ nguyên, lần mở sau mới thử lại.
- Lần mở sau: chạy gói "chờ dùng" ở chế độ THỬ — 10 giây không `goiSanSang()` → về gói tốt trước (hoặc gốc), sha vào danh sách hỏng, không tải lại.

## Quay về gói cũ / dừng
- Dừng cập nhật + về gốc: `node ci/ky_goi.js --dung <www> <ra>` rồi đặt `goi.json` đó lên nơi đặt gói.
- Về một gói cũ hơn: ký lại gói của sha cũ (khác gói đang chạy → khung nhận).
- Rủi ro đã biết: bản ký không có số thứ tự — ai chiếm được nơi đặt gói có thể đặt lại một `goi.json` ĐÃ KÝ cũ (chỉ hạ về gói đã ký thật). IOS-3 cân nhắc.
