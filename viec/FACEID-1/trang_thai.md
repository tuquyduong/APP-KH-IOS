# FACEID-1 — trạng thái (kho App iPhone) · 26.12.2026 14:25

## Lượt máy Mac (phiếu cho 7: đã dùng 5)
| Lượt | Commit | Kết quả |
|---|---|---|
| 1 | 71fdc13 | Swift dịch được, phần tự cập nhật + 47 lời gọi đạt; HỎNG vì thiếu giờ chụp ảnh App Store |
| 2 `goi` | 5587ee4 | 2643 s. Mọi ca đạt trừ D 8a (đưa App vào nền ở giây 8,1, cần ≤ 5 — máy ảo mở Safari chậm) |
| 3 `goi` | 5b15e40 (cùng mã) | D 8a ĐẠT, mọi phần D, V3, V4 đạt; bị GitHub cắt ở 45 phút khi đang tới bước chấm V2 |
| 4 `goi` | 7ab3291 (cùng mã, giới hạn 60 phút) | 2677 s, đủ dòng Tổng. D 8a ĐẠT, Face ID ĐẠT; HỎNG D 1b / 1c (gói thử tải nền chưa xong lúc chấm; 1d ngay sau đó đã chạy THỬ 1). Hai ca này đạt ở lượt 2 và 3; từng chập chờn như vậy ở IOS-4 lượt 3, IOS-9 lượt 4 |
| 5 `goi` | d7b7156 (cùng mã; hai lần trước đó 9c1ddf6, 00e750a bị GitHub huỷ, chưa chạy bước nào — không trừ) | 2395 s. Chỉ HỎNG D 1b; 1c ngay sau đó ĐẠT; Face ID ĐẠT |

**D 1b — nguyên nhân đo được:** nhật ký khung, từ lúc mở App tới "tải xong gói": lượt 2 = 58 s · lượt 3 = 18 s · lượt 5 = 102 s · lượt 4 lần mở sau = 4 s. Gói tải đúng, đủ; `cho_tai` chỉ chờ 40 + 3 s. Đề xuất nếu hết lượt: tăng hạn chờ của `cho_tai` (việc của bài thử, không đổi khung) — CHƯA làm, chờ chủ quán.

Gộp lượt 2 + 3 (cùng mã): ca nào cũng đạt ít nhất một lần. Lượt 3 không có dòng "Tổng" nên `cong_cu/cong_mac.js` chưa nhận → thu_IOS1 / IOS2 / IOS5 còn đỏ. KHÔNG nới bài.

## Câu hỏi
- Chủ quán 26.12 12:04 cho tối đa 3 lượt nữa cùng mã (5, 6, 7), dừng khi ĐẠT trọn. Đang chạy lượt 6.
- `cong_mac.js` có luật gộp nhiều lượt cùng mã, nhưng lượt 2 + 4 chưa qua: `tenCa` cắt nhầm phần trong ngoặc của tên ca D 1b nên không khớp dòng ✓ với dòng ✗. KHÔNG tự sửa cổng để qua — ghi lại, làm việc riêng.

## Soát độc lập vòng 2 (26.12) — mã khung ĐẠT, không lỗi chặn trong Swift, khớp phía web
Còn lại: thiếu bằng chứng Mac (ở trên) và hồ sơ (tệp này, `bang_chung_do.txt`).

## Phát hiện
- Cầu nối nhận tin mà không kiểm khung con (iframe). App web có nhúng video YouTube. Có từ trước, đúng với mọi hàm; iframe không nhận được kết quả. Nên có việc riêng.
- Ca 70b tính cả "treo" là đã tới Apple; lượt 2 kiểm nhật ký thấy Apple trả lời thật (mã 1004) cả hai lệnh.

## CHƯA KIỂM
- Face ID / Touch ID thật (chỉ thử được trên iPhone thật, qua TestFlight). iOS 15, 16, 17.0 – 17.3.
- "Một lúc một hộp", "trang lạ", "iOS < 16" mới dò chữ trong Swift, chưa chạy thật.

## Ảnh hưởng tới POS / App KH: không
Chỉ đọc kho APP-KH để dựng gói web (main f5ebc2f9).
