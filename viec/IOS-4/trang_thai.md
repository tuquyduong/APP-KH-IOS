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
