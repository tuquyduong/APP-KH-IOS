# FACEID-1 — Khung v4: hộp Face ID / Touch ID để đăng nhập (phần App iPhone của việc Face ID)

<!-- Chat Face ID soạn 25.12.2026 — chủ quán duyệt 25.12 17:20 (Project claude/KE_HOACH_FACEID_25122026.md: một chat làm trọn POS · App KH · App iPhone).
     Gốc: main bc8cc71 (TestFlight 28, webcredentials:tuquyduong.com đã có). KHÔNG chờ duyệt kế hoạch. Không thêm thư viện / plugin. -->

## Bối cảnh
- Trang trong App chạy ở `capacitor://localhost`, iPhone không cho trang dùng khoá của `tuquyduong.com` → khung gọi thẳng AuthenticationServices của Apple và trả kết quả cho App web.
- Hợp đồng: `thiet_ke/HOP_DONG_CAU_NOI_IOS.md` mục 2d (bản chép của nhánh viec/FACEID-1 kho APP-KH). App web chỉ gọi khi `cau_noi >= 4` và `passkey: true`.

## Nghiệm thu
- A1 `thongTin()` trả `cau_noi: 4` và `passkey` = iOS 16 trở lên. Khung nhận gói web `cau_noi` ≤ 4.
- A2 Hàm 18 `taoPasskey({ tuy_chon })`: trả `{ credential }` đúng dạng RegistrationResponseJSON; loại khoá đã có của khách (`excludeCredentials`, iOS 17.4+) → `DA_CO`.
- A3 Hàm 19 `dungPasskey({ tuy_chon })`: trả `{ assertion }` đúng dạng AuthenticationResponseJSON.
- A4 Chỉ nhận tên miền `tuquyduong.com`; bắt buộc xác minh người dùng; trang lạ → `LOI`; một lúc một hộp; khách đóng → `HUY`; iOS < 16 → `KHONG_HO_TRO`; sai tham số → `LOI`.
- A5 Không ghi nhật ký nội dung khoá / thử thách; không lưu; không gọi mạng.
- B1 Hàm 1–17 không đổi (tên, tham số, trả về); `webcredentials` không đổi.
- C1 Bài mới `cong_cu/thu_FACEID1.js` đỏ trên gốc; véc-tơ Swift chạy trên Mac (`cong_cu/kiem_passkey_swift`); trang thử gọi hàm 18 / 19 trên iPhone ảo; ca cũ giữ ĐẠT.
- C2 Đột biến tay ≥ 8, có đối chứng.
- C3 Máy Mac tối đa 7 lượt, giới hạn 60 phút (chủ quán đồng ý thêm 1 lượt 26.12 09:35, thêm tối đa 3 lượt cùng mã 26.12 12:04 — dừng ngay khi ĐẠT trọn; sửa `timeout-minutes` ở mac.yml). Face ID thật chỉ thử được trên iPhone thật (TestFlight) → CHƯA KIỂM, chủ quán thử.

## Phạm vi
- viec/FACEID-1/**
- goi_web.json
- ios/**
- ci/**
- cong_cu/**
- thiet_ke/HOP_DONG_CAU_NOI_IOS.md

## Cấm
- package.json, package-lock.json, .github/**, tu_chay/**, .claude/**, CLAUDE.md, CHECKLIST_IOS.md, TIEN_DO_IOS.json
