# IOS-7 — Bảng Chia sẻ chỉ dọn tệp khi bảng THẬT SỰ đóng (IOS-6 Câu hỏi 3) + bằng chứng dương tính cho 2 ca Mac

<!-- Chat iPhone soạn 10.12.2026 16:15 — chủ quán duyệt 16:00 ("đồng ý": gộp IOS-5/6, TestFlight, sửa lỗi bảng Chia sẻ ở IOS-7). **Opus**, KHÔNG chờ duyệt kế hoạch.
     Gốc: main f3d7435 (đã gộp IOS-5 + IOS-6). Đọc: CLAUDE.md (§6, §10), viec/IOS-6/trang_thai.md (Câu hỏi 3, Bài học 1, 2, 5, 6; Phát hiện 7–10).
     Mục tiêu: khung sửa xong trước bản nộp cuối 12.12 (chat dựng bản nộp từ main sau khi gộp IOS-7). Không thêm thư viện. Không đụng ảnh App Store (việc sau, khi web xong).
     Nhớ Bài học IOS-6: KHÔNG đẩy commit khi lượt Mac đang chạy; KHÔNG viết chữ mở-ngoặc mac đóng-ngoặc trong lời commit trừ commit cố ý chạy Mac. -->

## Nghiệm thu

### A. Swift `TQDKhung.luuTep` (TQDKhung.swift — hàm báo của UIActivityViewController)
- A1 Hàm báo nhận `(loai, xong, _, loi)`: nếu `loai != nil && !xong && loi == nil && vc.presentingViewController != nil` → BỎ QUA (khách huỷ một lựa chọn bên trong, bảng còn mở) —
  không xoá tệp, không trả lời, giữ `choTep`.
- A2 Mọi trường hợp khác (bảng đã đóng, hoặc xong, hoặc có lỗi): xoá tệp tạm, nhả `choTep`, trả `{ da_chia_se: true }` khi `xong`, `{ loi: 'HUY' }` khi không, `{ loi: 'LOI' }` khi `loi != nil`.
- A3 `man.present(vc, animated: true) { NSLog("TQDKhung: bảng Chia sẻ đã hiện") }`; nếu ngay sau `present` mà `man.presentedViewController !== vc` → xoá tệp, nhả chỗ, trả `LOI`.
- A4 Không đổi hợp đồng (tên hàm, tham số, mã lỗi giữ như IOS-6).

### B. Ca Mac có dấu hiệu dương tính (Bài học 6)
- B1 `ci/mac_dung.sh` ca V2 30 (luuTep → bảng Chia sẻ): ngoài "treo đến hết giờ" phải thấy dòng "TQDKhung: bảng Chia sẻ đã hiện" trong nhật ký hệ thống của App.
- B2 Ca D C1 (gói "không báo"): chấm SỐ lời `goiSanSang` bị chặn ≥ 1 (đếm từ nhật ký khung / trang thử), không chỉ cờ gói thử tự khai.

### C. Thử
- C1 Bài MỚI `cong_cu/thu_IOS7.js` (đỏ trên f3d7435): A1 điều kiện bỏ qua đủ 4 vế; A2 ba nhánh trả; A3 có NSLog trong khối hoàn tất `present` + kiểm `presentedViewController`; B1, B2 trong mac_dung.sh.
- C2 Đột biến tay `viec/IOS-7/dot_bien_tay.js` ≥ 5: bỏ vế `presentingViewController` · bỏ vế `loi == nil` · xoá tệp trước khi xét bỏ qua · bỏ NSLog "đã hiện" · ca 30 không đòi dòng "đã hiện".
- C3 Máy Mac tối đa **2 lượt**: lượt 1 `goi` (V2 30 + D C1 có dấu hiệu dương tính, mọi ca khác giữ ĐẠT); lượt 2 `nop` (bản nộp không ký đạt). Cập nhật danh sách lượt Mac của
  thu_IOS1–6 theo lượt mới (như IOS-6 C5). Ảnh App Store 1320 trong lượt nop được phép hỏng (E1b — việc ảnh sau).
- C4 `npm test`, `--day-du`, cổng `tinh` + `chay` ĐẠT trừ thu_IOS3 E1b / ô ảnh N (phiếu cho phép). `HEAD ĐÃ KIỂM` trước `/ra-soat`; tối đa 3 vòng sửa.
- C5 Giai đoạn A, B, C ghi `trang_thai.md` + push (CLAUDE.md §10). Báo cáo 7 mục + "Ảnh hưởng tới POS / App KH: không".

## Phạm vi
- viec/IOS-7/**
- ios/**
- ci/**
- cong_cu/**
- kiem_tra_truoc_khi_giao.js
