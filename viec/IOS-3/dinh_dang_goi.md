# Định dạng gói web tự cập nhật — `goi.json` bản 2 — BẢN HIỆN HÀNH (IOS-3; thay `viec/IOS-2/dinh_dang_goi.md`, tệp đó giữ làm lịch sử)

IOS-3 đổi: hạn tải tổng phủ cả lúc chờ đầu trả lời (A1) · ví dụ `so` thành chỗ trống · về gói cũ phải ký số > cả số gói gốc · iOS đóng App khi đang thử (A5).
Địa chỉ + khoá công khai THẬT: `ci/goi_that.json`, chỉ chép vào Info.plist của BẢN DỰNG nộp Apple (`ci/dung_ban_nop.sh`); Info.plist trong kho để rỗng.

Người ký: `ci/ky_goi.js` (Node). Người kiểm: `ios/App/App/TQDGoi.swift` `TQDGoi.kiem` (khung) — cùng luật với `kiemGoi` của `ci/ky_goi.js`,
đối chiếu bằng bộ véc-tơ chung `cong_cu/vec_thu_goi.json` (Node: `npm test`; Swift: máy Mac, `cong_cu/kiem_vec_swift/main.swift`).

## Tệp
```json
{ "dinh_dang": 2, "so": <giờ Unix lúc ký>, "sha": "<40 hex thường — commit main APP-KH>", "cau_noi": 1, "dung": false,
  "tep": [ { "duong_dan": "index.html", "bam_sha256": "<64 hex thường>", "co": 1234 } ],
  "chu_ky": "<base64 chuẩn, 88 ký tự, của 64 byte chữ ký Ed25519>" }
```
- Tệp gói nằm CÙNG thư mục với `goi.json`: tệp `assets/a.js` tải ở `<thư mục của goi.json>/assets/a.js`.
- `so` = SỐ ĐÃ KÝ, nguyên 1 … 2^53 − 1, người ký đưa vào (`--so`). Ký lại cùng gói với số mới = gói mới với khung.
- **RÀNG BUỘC (bắt buộc, không phải ví dụ):** `so` PHẢI lớn hơn giờ Unix (giây) lúc dựng MỌI bản App đang lưu hành, và phải TĂNG mỗi lần ký. Lý do: số gói gốc của
  mỗi bản App = giờ Unix lúc dựng (`ci/lay_goi_web.sh:26` `date +%s > goi_so.txt`), khung bỏ (`CU`, không báo khách — chỉ ghi nhật ký máy `TQDGoi.swift:153`) mọi `goi.json` có `so` ≤ max(số gói đang chạy, số gói gốc)
  (`TQDGoi.xet`, `ios/App/App/TQDGoi.swift:57`). **KHÔNG dùng bộ đếm 1, 2, 3…** — mọi gói sẽ bị bỏ lặng lẽ. Cách đơn giản: `--so $(date +%s)` lúc ký, ký SAU khi dựng
  bản App mới nhất đang lưu hành. Mục "Tệp" để CHỖ TRỐNG `<giờ Unix lúc ký>` — không chép số mẫu (số gói gốc thật bản IOS-2 trên Mac đã tới 1796200548, `viec/IOS-2/so_anh/luot9_gop/tom_tat.md`).
- **Mỗi lần dựng bản App mới PHẢI ký lại `goi.json`** (số mới, lấy giờ SAU lúc dựng): bản App mới có số gói gốc = giờ dựng của nó, nên mọi `goi.json` ký TRƯỚC đó
  thành `CU` với bản App ấy (khung bỏ) cho tới khi ký lại.
- `sha` lấy từ `goi_web.txt` của gói (ci/lay_goi_web.sh ghi); `cau_noi` lấy từ `cau_noi.json` của gói (hợp đồng cầu nối §1 — thiếu thì KHÔNG ký).
- Trường lạ được bỏ qua (không ký, không dùng).

## Chuỗi byte được ký (UTF-8, mỗi dòng kết thúc `\n`, kể cả dòng cuối)
```
TQD-GOI
dinh_dang=<dinh_dang>
so=<so>
sha=<sha>
cau_noi=<cau_noi>
dung=<1 nếu dung là true, 0 nếu false>
tep=<số tệp>
<bam_sha256> <co> <duong_dan>        ← một dòng cho mỗi tệp, ĐÚNG thứ tự trong mảng tep
```
Số viết thập phân không số 0 đầu. Không mơ hồ vì đường dẫn chỉ có ký tự cho phép (không cách, không xuống dòng).
Chữ ký: Ed25519 thuần (RFC 8032) trên chuỗi đó. Khoá công khai trong Info.plist `TQDGoiKhoa` = base64 chuẩn của 32 byte khoá thô.
Khoá riêng (chỉ ở GitHub Secrets — chat lo phần ký gói thật): biến môi trường `TQD_GOI_KHOA_RIENG` = base64 của khoá PKCS8 DER.

## Luật đường dẫn
Ký tự cho phép: `A–Z a–z 0–9 . _ ~ @ + -` và `/` làm dấu chia. Mỗi đoạn không rỗng, không là `.` hay `..` (cấm `/` đầu, `/` cuối, `//`, `\`, `:`, dấu cách,
chữ có dấu). Dài ≤ 512. Không hai tệp trùng tên khi bỏ hoa thường.

## Thứ tự kiểm + mã lỗi (Swift = Node)
1. `QUA_LON` — `goi.json` > 256 KB (khung đọc từng byte, dừng ở 256 KB).
2. `DINH_DANG` — không phải JSON / thiếu trường / sai kiểu: `dinh_dang` ≠ 2 (bản 1 cũ không có số → từ chối); `so` không nguyên 1 … 2^53 − 1; `sha` không 40 hex thường; `cau_noi` không nguyên ≥ 1; `dung` không phải true/false;
   `tep` không phải mảng; tệp thiếu trường, `bam_sha256` không 64 hex thường, `co` không nguyên ≥ 0 (≤ 2^53 − 1); `chu_ky` không đúng 88 ký tự base64 kết `==`.
3. `DUONG_DAN` — một đường dẫn sai luật, hoặc trùng.
4. `CHU_KY` — chữ ký không khớp khoá công khai của khung (khoá sai / thiếu cũng là `CHU_KY`).
5. `dung: true` → NHẬN ngay (công tắc; không xét các bước sau).
6. `CAU_NOI` — `cau_noi` > số khung hỗ trợ (`TQDKhung.CAU_NOI` = 1).
7. `QUA_CO` — một tệp hoặc tổng `co` > 30 MB (31 457 280 byte).
8. `THIEU_INDEX` — không có tệp `index.html` ở gốc gói.
9. `OK`.

## Khung làm gì sau khi `goi.json` qua luật (TQDGoi.tai)
- Mã gói = `<sha>-<so>` (tên thư mục gói, mọi ô trạng thái, danh sách hỏng). `ma_goi_web` của `thongTin` vẫn trả `sha`.
- Số gói gốc = `public/goi_so.txt` của bản App (`ci/lay_goi_web.sh` ghi giờ Unix lúc dựng; thiếu → 0).
- `TQDGoi.xet`: `so` ≤ max(số gói đang chạy, số gói gốc) → `CU`, bỏ hẳn (kể cả công tắc `dung`; không đụng trạng thái) — chặn phát lại bản cũ, gói gốc mới thắng.
- `dung: true` (số mới) → ghi "về gốc": lần mở App sau chạy gói gốc, xoá mọi gói đã tải.
- Bỏ qua (không tải) nếu `sha` = sha gói đang chạy, mã gói = gói đang chờ dùng, hoặc mã gói trong danh sách hỏng (ký lại số mới thì được thử lại).
- Tải từng tệp vào `Library/NoCloud/tqd_tam_<ngẫu nhiên>` (NoCloud không sao lưu iCloud), mỗi tệp: HTTP 200, đúng `co`, đúng băm → đổi tên một lần thành
  `Library/NoCloud/ionic_built_snapshots/<sha>-<so>` (= mã gói; chỗ Capacitor đọc `serverBasePath`) → "chờ dùng". Bước nào hỏng: xoá thư mục tạm, giữ nguyên, lần mở sau mới thử lại.
- Hạn tải (`TQDGoi.phienHan` :119, `TQDGoi.layCoChan` :126, gọi trong `TQDGoi.tai` :137): `goi.json` hạn 15 s, mỗi tệp gói hạn 60 s — hạn TỔNG cho từng lượt gọi
  (IOS-3 A1): phiên có `timeoutIntervalForResource` tính riêng mỗi lượt, từ lúc gửi tới byte cuối, GỒM CẢ lúc chờ đầu trả lời (bản IOS-2 chỉ kiểm hạn khi có byte thân).
  MỘT phiên cho goi.json + MỘT phiên dùng chung cho mọi tệp của một gói (máy Mac lượt 4: phiên mới cho mỗi tệp làm tải gói chậm 21 s → 94 s).
  Ca Mac D11 (nhả chậm thân) + D11b (nhả chậm ĐẦU trả lời) — `ci/mac_dung.sh`.
- Lần mở sau: chạy gói "chờ dùng" ở chế độ THỬ — 10 giây LIÊN TỤC ở trước mặt (vào nền → dừng đếm, quay lại → đếm lại từ đầu) không `goiSanSang()` → về gói tốt trước (hoặc gốc), mã gói vào danh sách hỏng.
  - "Vào nền" = thông báo CẢNH `UIScene.willDeactivateNotification` (`TQDKhung.swift:126`) — kéo Trung tâm điều khiển hay hộp hỏi của hệ thống cũng dừng đếm;
    "quay lại" = `UIScene.didActivateNotification` (:129); hết 10 giây mà App không `.active` → không kết tội, chờ quay lại đếm lại (:151).
- **Tắt App lúc đang thử gói** (khách vuốt tắt, App sập) trước khi gói `goiSanSang()` → lần mở sau gói đó bị đưa vào danh sách hỏng (`TQDGoi.swift:75`), kể cả gói tốt.
- **iOS tự đóng App ở nền lúc đang thử** (khách không làm gì — iOS thu hồi bộ nhớ) → cũng như trên: lần mở sau gói vào danh sách hỏng (`TQDGoi.swift:75`). Ca Mac D12.
  Gỡ: ký lại cùng gói với SỐ MỚI (mã gói `<sha>-<so>` mới, không nằm trong danh sách hỏng).

## Quay về gói cũ / dừng
- Dừng cập nhật + về gốc: `node ci/ky_goi.js --so <số mới> --dung <www> <ra>` rồi đặt `goi.json` đó lên nơi đặt gói.
- Về một gói cũ hơn: ký lại gói của sha cũ với SỐ MỚI — quay về gói cũ phải ký số mới lớn hơn cả số gói gốc lẫn số gói đang chạy (`TQDGoi.swift:57`; không thì `CU`, bị bỏ);
  sha cũ trùng sha gói đang chạy → `BO_QUA` (:59).
- Rủi ro còn: sau công tắc `dung` App về gốc → một `goi.json` đã ký cũ có số > số gốc vẫn phát lại được (luật chỉ so với gói đang chạy + gốc). Chưa chặn (cần số "đã dừng tới" lưu trên máy — việc sau, chưa có phiếu).
