# FACEID-3 — trạng thái · 27.12.2026
App iPhone gạt bật là quét mặt ngay (chủ quán duyệt 27.12 03:39), bỏ hộp "Lưu mã khoá?" của Apple.
## Đã làm
- `TQDPasskey.swift`: khoá sinh và nằm trong Secure Enclave, mỗi lần ký phải quét mặt / vân tay hoặc nhập mã máy; tự đóng gói câu trả lời WebAuthn. Hàm 18 / 19, `CAU_NOI` 4 không đổi. POS không đổi.
- Info.plist: câu xin quyền Face ID nguyên văn chủ quán duyệt.
- Mang sẵn App web main `38e7793b` (có FACEID-3 phần App khách), chép lại hợp đồng cầu nối.
- `cho_tai` 180 giây (chủ quán đồng ý 26.12) — bỏ dòng việc riêng của chat iPhone.
## Kiểm
- Máy Mac lượt đủ 2 (`2fbd553`, macos-26): **ĐẠT trọn**, có bật + đăng nhập thật trên iPhone ảo, mỗi việc một lần quét. Lượt đủ 1 (`8452e50`, cùng mã khung) cũng ĐẠT; bỏ vì nhánh xếp lại cho đúng luật A7. Lượt ngắn: 4.
- Cặp khoá do iPhone ảo và Swift sinh: `@simplewebauthn/server` của POS nhận cả bật lẫn đăng nhập.
- `npm test`: 31 đạt · 2 hỏng — IOS3, IOS4 như main (lượt `nop` + ảnh App Store cũ, chat iPhone chụp lại trước khi nộp). Đột biến 24/24 bị bắt.
- Soát độc lập hai vòng: vòng 1 KHÔNG ĐẠT (máy dùng chung vào nhầm tài khoản, khoá chết…), vòng 2 còn phần sót ở App web → đã sửa, đã gộp ở kho App khách.
## Phát hiện
- GitHub hay hết máy `macos-15` (4 lần liền sáng 27.12); `macos-26` cũng hụt 3 lần. Đề nghị chat iPhone đổi mac.yml sang `macos-26`, 60 phút.
- Cầu nối không kiểm khung con (iframe YouTube): có từ trước, việc riêng.
## CHƯA KIỂM
iPhone thật: `evaluateAccessControl` rồi tạo / ký có hỏi đúng MỘT lần không (iPhone ảo dùng lệnh thay thế); Touch ID; iOS 15–18. Chủ quán thử trên TestFlight.
## Khi gộp (chat App iPhone)
Gộp → `[testflight]` → phát lại gói `[goi]` (gói tự cập nhật phải mới hơn gói gốc). KHÔNG nộp Apple bản dựng 29.
## Ảnh hưởng tới POS / App KH: không
Chỉ `git fetch` / `git show` đọc kho APP-KH.

HEAD ĐÃ KIỂM: a704ef1c
