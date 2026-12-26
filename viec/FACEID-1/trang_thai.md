# FACEID-1 — trạng thái (kho App iPhone) · 26.12.2026 15:35

## Lượt máy Mac (phiếu cho 7: đã dùng 6 — lượt 6 ĐẠT trọn)
| Lượt | Commit | Kết quả |
|---|---|---|
| 1 | 71fdc13 | Swift dịch được, phần tự cập nhật + 47 lời gọi đạt; HỎNG vì thiếu giờ chụp ảnh App Store |
| 2 `goi` | 5587ee4 | 2643 s. Mọi ca đạt trừ D 8a (đưa App vào nền ở giây 8,1, cần ≤ 5 — máy ảo mở Safari chậm) |
| 3 `goi` | 5b15e40 (cùng mã) | D 8a ĐẠT, mọi phần D, V3, V4 đạt; bị GitHub cắt ở 45 phút khi đang tới bước chấm V2 |
| 4 `goi` | 7ab3291 (cùng mã, giới hạn 60 phút) | 2677 s, đủ dòng Tổng. D 8a ĐẠT, Face ID ĐẠT; HỎNG D 1b / 1c (gói thử tải nền chưa xong lúc chấm; 1d ngay sau đó đã chạy THỬ 1). Hai ca này đạt ở lượt 2 và 3; từng chập chờn như vậy ở IOS-4 lượt 3, IOS-9 lượt 4 |
| 5 `goi` | d7b7156 (cùng mã; hai lần trước đó 9c1ddf6, 00e750a bị GitHub huỷ, chưa chạy bước nào — không trừ) | 2395 s. Chỉ HỎNG D 1b; 1c ngay sau đó ĐẠT; Face ID ĐẠT |
| 6 `goi` | 975d922 (cùng mã) | **2648 s · ĐẠT trọn, 146 ca ✓** — ghi vào thu_IOS1 / IOS2 / IOS5 |

**D 1b — nguyên nhân đo được:** nhật ký khung, từ lúc mở App tới "tải xong gói": lượt 2 = 58 s · lượt 3 = 18 s · lượt 5 = 102 s · lượt 4 lần mở sau = 4 s. Gói tải đúng, đủ; `cho_tai` chỉ chờ 40 + 3 s. Đề xuất nếu hết lượt: tăng hạn chờ của `cho_tai` (việc của bài thử, không đổi khung) — CHƯA làm, chờ chủ quán.

## Phát hiện về công cụ thử (việc sau, không chặn)
- `cho_tai` chờ 43 s, máy Mac chậm có lúc cần 102 s → nên tăng.
- `cong_mac.js` có luật gộp nhiều lượt cùng mã, nhưng lượt 2 + 4 chưa qua: `tenCa` cắt nhầm phần trong ngoặc của tên ca D 1b nên không khớp dòng ✓ với dòng ✗. KHÔNG tự sửa cổng để qua — ghi lại, làm việc riêng.

## Soát độc lập vòng 2 (26.12) — mã khung ĐẠT, không lỗi chặn trong Swift, khớp phía web
Hai việc còn lại của vòng soát (bằng chứng Mac, hồ sơ) đã đủ.

## Phát hiện
- Cầu nối nhận tin mà không kiểm khung con (iframe). App web có nhúng video YouTube. Có từ trước, đúng với mọi hàm; iframe không nhận được kết quả. Nên có việc riêng.
- Ca 70b tính cả "treo" là đã tới Apple; lượt 2 kiểm nhật ký thấy Apple trả lời thật (mã 1004) cả hai lệnh.

## CHƯA KIỂM
- Face ID / Touch ID thật (chỉ thử được trên iPhone thật, qua TestFlight). iOS 15, 16, 17.0 – 17.3.
- "Một lúc một hộp", "trang lạ", "iOS < 16" mới dò chữ trong Swift, chưa chạy thật.

## Ảnh hưởng tới POS / App KH: không
Chỉ đọc kho APP-KH để dựng gói web (main f5ebc2f9).

## Kiểm cuối
- `npm test`: 31 đạt · 2 hỏng — IOS3 / IOS4, như main (băm lượt `nop` cũ, đã chấp nhận). Đột biến 18/18. Lượt Mac 6 ĐẠT trọn.
- mac.yml giữ 45 phút như main; lượt sau nên nâng 60 (chat sửa thẳng ở main).

## Sau gộp (26.12)
- PR #8 → main 2829a32 → **TestFlight bản dựng 29** (15:44), mang sẵn App web f5ebc2f. Chờ chủ quán thử Face ID thật.
- Gói tự cập nhật ký lúc 14:30 cũ hơn số gói gốc của bản 29 → phát lại main APP-KH (có nút A2) bằng `[goi]` (chủ quán nhắn 17:18).
- Chủ quán 17:18 "đồng ý tăng giờ chờ": nâng `cho_tai` (ci/mac_dung.sh) từ 40 lên 180 s ở việc iPhone kế tiếp có lượt Mac — sửa ngay sẽ làm băm tệp lệch lượt 6 đã ĐẠT.
- `KHUNG_CAU_NOI` giữ 3: App web vẫn cầu nối 3 (hỏi `passkey` trong thongTin); nâng 4 khi App web cần và bản cũ đủ ít (ghi chú trong phat_goi.sh).

HEAD ĐÃ KIỂM: 6470e34f
