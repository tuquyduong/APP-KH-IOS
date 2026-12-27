# FACEID-3 — App iPhone: gạt bật là quét mặt ngay (kiểu app ngân hàng)

<!-- Chat Face ID soạn 27.12.2026. Chủ quán duyệt 27.12 03:39 (cách làm + câu xin quyền Face ID). Gốc: main 912dccd (TestFlight 29).
     Chat App iPhone gộp + ra TestFlight (sổ điều phối luật 1). Không thêm thư viện / plugin. -->

## Bối cảnh
- Bản 29 dùng hộp mã khoá của Apple: gạt bật → "Lưu mã khoá?" (Chrome / Cốc Cốc) hoặc báo "Máy chưa dùng được…" (chủ quán gặp 27.12 03:31). Chủ quán muốn gạt là quét như các app khác.
- Khung tự giữ khoá trong Secure Enclave, mở bằng Face ID / Touch ID / mã máy, tự đóng gói câu trả lời dạng WebAuthn. POS và App web không đổi.

## Nghiệm thu
- A1 `thongTin().passkey` = có chip bảo mật và máy đã đặt mã khoá màn hình. `CAU_NOI` giữ 4.
- A2 Hàm 18: quét ngay, trả `{ credential }` dạng RegistrationResponseJSON (attestation none) mà POS nhận; máy còn khoá của khách → `DA_CO` (App web xác nhận bằng khoá đó).
- A3 Hàm 19: quét rồi trả `{ assertion }`; POS nêu khoá thì chỉ dùng đúng khoá đó; máy không còn khoá → `LOI`, không quét.
- A4 Chỉ tên miền `tuquyduong.com`; mỗi lần ký phải quét mặt / vân tay hoặc nhập mã máy; trang lạ → `LOI`; một lúc một lượt quét; khách đóng → `HUY`; chưa đặt mã máy → `KHONG_HO_TRO`.
- A5 Khoá riêng không rời chip, không iCloud, không sao lưu; nhật ký chỉ ghi mã số lỗi; không gọi mạng.
- A6 Info.plist `NSFaceIDUsageDescription` NGUYÊN VĂN: "Face ID dùng để đăng nhập nhanh vào App. Khuôn mặt của bạn chỉ nằm trong máy này, không gửi đi đâu."
- B1 Hàm 1–17, entitlements, dự án Xcode không đổi.
- C1 `thu_FACEID1.js` đỏ trên gốc; véc-tơ Swift ký thật trên Mac, Node kiểm chữ ký; iPhone ảo bật + đăng nhập thật nếu có chip ảo.
- C2 Đột biến tay ≥ 10, có đối chứng.
- C3 Máy Mac (miễn phí, kho công khai): tối đa 5 lượt ngắn `[mac] quet` (~10 phút; thêm 2 lượt 27.12 05:00 vì iPhone ảo không hỗ trợ lệnh quét của máy thật) + 3 lượt đủ `[mac] goi`. Dừng ngay khi ĐẠT. Hạn 60 phút ở mac.yml chỉ đổi lúc chạy, trả về như main trước khi giao.
- C3b (27.12 08:00) GitHub hết máy `macos-15` 4 lần liền (chưa bước nào chạy, không trừ lượt) → lượt đủ chạy trên `macos-26`, chỉ trong nhánh; trả mac.yml về đúng như main trước khi giao.
- D1 Mang sẵn App web main `38e7793b` (có FACEID-3 phần App khách, thư App KH 27.12 09:05) + chép lại hợp đồng cầu nối từ đúng bản đó.
- C4 `cho_tai` 40 → 180 giây (chủ quán đồng ý 26.12 17:18).

## Phạm vi
- viec/FACEID-3/**
- ios/App/App/TQDPasskey.swift
- ios/App/App/TQDKhung.swift
- ios/App/App/Info.plist
- ci/mac_dung.sh
- cong_cu/**
- goi_web.json
- thiet_ke/HOP_DONG_CAU_NOI_IOS.md

## Cấm
- package.json, package-lock.json, tu_chay/**, .claude/**, CLAUDE.md, CHECKLIST_IOS.md, TIEN_DO_IOS.json
