# IOS-7 — trạng thái

## Bước 1 — đối chiếu bản chụp (10.12)
- Nhánh: `viec/IOS-7`. `git status --short`: sạch.
- `git fetch origin viec/IOS-7` → HEAD `79189a9` · FETCH_HEAD `79189a9` (bằng nhau — không kéo).
- `git log --oneline -3`:
```
79189a9 PHIEU: IOS-7
f3d7435 [testflight] Bản dựng khung cầu nối v2 (IOS-5 + IOS-6); goi.yml KHUNG_CAU_NOI 2
faaa189 Gộp IOS-5 + IOS-6 (khung cầu nối v2) — chủ quán duyệt 10.12
```
- Có commit `PHIEU: IOS-7` (79189a9) → mốc cổng: `79189a9^` = f3d7435 (gốc phiếu ghi).
- `npm test` trên gốc: 29 đạt · 1 hỏng (thu_IOS3: E1b + ô cổng Mac vì 5 ảnh 1320 — phiếu C4 cho phép).

## Giai đoạn A — 10.12 09:58 UTC (Linux xong, chờ lượt Mac)
- `TQDKhung.luuTep` (TQDKhung.swift:158-172): hàm báo `[weak self, weak vc] loai, xong, _, loi` — câu đầu `if loai != nil && !xong && loi == nil &&
  vc?.presentingViewController != nil { return }` (bảng còn mở → không xoá, không trả, giữ choTep); còn lại xoá tệp, nhả chỗ, trả `da_chia_se` / `LOI` (có lỗi) / `HUY`.
  `man.present(vc, animated: true) { NSLog("TQDKhung: bảng Chia sẻ đã hiện") }`; ngay sau present `presentedViewController !== vc` → xoá tệp, nhả chỗ, LOI.
- A4: tên hàm, tham số, mã trả giữ như IOS-6; thiet_ke/ + hop_dong_v2.js không đổi (thu_IOS7 so băm gốc).
- Bài thử xanh: thu_IOS7 A1–A4 (12 ca), thu_IOS6 (sửa thân hàm báo + xoaTepTam 5 chỗ) 49/49. Còn: chạy Swift thật trên Mac (lượt 1).

## Giai đoạn B — 10.12 09:58 UTC
- `ci/mac_dung.sh`: ngay sau lệnh 30 đếm dòng "TQDKhung: bảng Chia sẻ đã hiện" trong `log show --last 3m` của App → `- ✓ V2 30b …` / `- ✗ V2 30b …` + HONG=1.
- Ca D C1: `SO_CHAN` = số lời `goi_goiSanSang` của THU2 / NEN / TAT có `"chan":true` (lời gọi THẬT của App web bị đoạn tiêm chặn); ca C1 thêm vế `SO_CHAN ≥ 1`.
- Bài thử xanh: thu_IOS7 B1, B2 (đọc nguyên dòng + CHẠY THẬT 2 đoạn bash với nhật ký giả: có dòng → ✓, chỉ treo / 0 lời → ✗ HONG=1).
- Đột biến tay `viec/IOS-7/dot_bien_tay.js`: **15 bị bắt · 0 lọt** (đối chứng xanh 16/16).
- `npm test`: 26 đạt · 5 hỏng — đỏ CHỈ ở ô cổng Mac thu_IOS1/2/3/4/5 (tệp khung + mac_dung đổi → cần lượt Mac mới; C3 cập nhật SAU lượt) + E1b thu_IOS3 (phiếu cho phép).
- Tiếp: lượt `IOS-7 [mac] goi` (1/2). KHÔNG đẩy gì khi lượt đang chạy.

## Bảng chỗ vá → đột biến (tên NGUYÊN)
| chỗ vá | đột biến |
|---|---|
| vế `vc?.presentingViewController != nil` | VS-bo-ve-presentingViewController |
| vế `loi == nil` | VS-bo-ve-loi-nil |
| vế `loai != nil` | VS-bo-ve-loai-nil |
| vế `!xong` | VS-bo-ve-xong |
| bỏ qua TRƯỚC khi xoá tệp | VS-xoa-tep-truoc-khi-bo-qua |
| nhánh `loi != nil` → LOI | VS-loi-tra-HUY |
| `weak vc` | VS-vc-giu-manh |
| NSLog "đã hiện" trong khối hoàn tất present | VS-bo-NSLog-da-hien |
| kiểm `presentedViewController !== vc` | VS-bo-kiem-presentedViewController |
| present hỏng nhả choTep | VS-present-hong-giu-choTep |
| ca 30b đòi dòng đã hiện (HONG=1) | VS-ca30-khong-doi-dong-da-hien, BV-go-ca-30b |
| ca 30b đếm đúng chuỗi | VS-ca30-dem-moi-dong-khung |
| ca C1 vế SO_CHAN | VS-C1-bo-ve-SO_CHAN |
| SO_CHAN đếm lời goi_goiSanSang | VS-SO_CHAN-dem-dong-dau |

## Phát hiện
1. `moBangVi` (TQDKhung.swift:84-92, thẻ Ví) cùng khuôn: `man.present(vc, animated: true)` không kiểm màn có nhận bảng → `choVi` có thể kẹt tới khi tắt App
   (giống nghi ngờ IOS-6 của luuTep). Ngoài phiếu → không sửa; đề xuất phiếu sau dùng cùng cách A3.
2. A1 theo đúng 4 vế phiếu: nếu iOS gọi hàm báo khi bảng ĐANG chạy hiệu ứng đóng (presentingViewController chưa về nil) với `activityType != nil`, `!completed`
   thì khung bỏ qua và không ai gọi lại → `choTep` kẹt tới khi tắt App (tệp vẫn được xoá lúc mở App sau). Tài liệu Apple: hàm báo chạy sau khi bảng đóng —
   chưa thử được trên máy thật (iPhone ảo không bấm được bảng). Agent soát kế hoạch thêm: màn của hoạt động (vd Mail) chồng lên bảng rồi cả hai cùng đóng.
3. `viec/IOS-6/dot_bien_tay.js` (ngoài Phạm vi) còn 2 đột biến dò chữ hàm báo CŨ (`VS-khong-xoa-tep-tam`, `VS-huy-van-da-chia-se`) → chạy lại sẽ báo "không thấy
   chỗ đột biến". Không chạy trong `npm test`; chỗ vá mới được thu_IOS7 + viec/IOS-7/dot_bien_tay.js phủ.
4. B2 (agent soát): đoạn tiêm chỉ bọc `goiSanSang` sau khi thấy `Plugins.TQDKhung` (tao_goi_thu.js:25-26) → `SO_CHAN ≥ 1` chứng minh CÓ lời gọi bị chặn,
   không chứng minh KHÔNG lời nào lọt; bằng chứng "không lọt" vẫn là các ca D 2b/2c/2e/8a–d (gói không báo bị bỏ).

## Lượt Mac 1/2 (`IOS-7 [mac] goi`) — đẩy 10.12 ~10:05 UTC
- Mục đích: V2 30 + dòng "bảng Chia sẻ đã hiện" (30b), D C1 có SO_CHAN ≥ 1, mọi ca khác giữ ĐẠT; Swift mới dịch được.
- Trước khi đẩy: thu_IOS7 16/16, thu_IOS6 49/49, đột biến 15/0; `npm test` 26 đạt · 5 hỏng (chỉ ô cổng Mac thu_IOS1–5 + E1b). KHÔNG đẩy gì tới khi lượt có kết quả.
