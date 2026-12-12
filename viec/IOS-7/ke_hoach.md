# IOS-7 — kế hoạch (gốc f3d7435 · mốc cổng 79189a9^)

Đã đọc: phiếu; CLAUDE.md §6, §10; viec/IOS-6/trang_thai.md (Câu hỏi 3, Bài học 1, 2, 5, 6, Phát hiện 7–10);
ios/App/App/TQDKhung.swift:140-169 (luuTep), :84-92 (moBangVi — cùng khuôn `present`); ci/mac_dung.sh:155-178 (V2 27–32), :367-370 (ca C1);
cong_cu/tao_goi_thu.js:25-27 (đoạn tiêm ghi `goi_goiSanSang` kèm `chan`); cong_cu/thu_IOS6.js:84-117, :262-283; cong_cu/cong_mac.js; thu_IOS1/2/3/4/5 danh sách lượt Mac.

> **SỬA SAU LƯỢT MAC 1 (10.12, /ra-soat vòng 1):** phần A3 dưới đây (dòng `if man.presentedViewController !== vc {…}` ngay sau `present`, lý do "UIKit gán
> presentedViewController đồng bộ", ca thử A3 thứ 2, đột biến "bỏ kiểm presentedViewController / present hỏng không nhả choTep", và câu K5 "bảng hiện bình
> thường → presentedViewController === vc") **ĐÃ BỎ**. Lượt Mac 1 (4aa2f59) chứng minh SAI trên iOS 26: bảng gắn vào màn trễ ~2,8 giây
> (ket_qua log_trang_thu.txt dòng 57816 `presentingVC:(null)` 10:27:56.717 → dòng 58241 "đã hiện" 10:27:59.491) → kiểm đồng bộ trả LOI + xoá tệp khi bảng
> vẫn hiện. Chủ quán chọn **phương án A** (trang_thai Câu hỏi 1): bỏ dòng kiểm, `present` là câu cuối của luuTep, giữ NSLog "đã hiện". Ca thử A3 thứ 2
> nay là "present là câu CUỐI, không kiểm đồng bộ" (thu_IOS7); đột biến tương ứng: VS-kiem-dong-bo-sau-present, VS-choTep-sau-present.
> KHÔNG làm lại cách cũ (kể cả cho moBangVi).

## A — Swift `luuTep` (TQDKhung.swift)
- **Phương án A (chọn ban đầu — phần A3 đã bỏ, xem khung trên)** — sửa tại chỗ, 1 tệp, ~+4 dòng:
  ```swift
  vc.completionWithItemsHandler = { [weak self, weak vc] loai, xong, _, loi in
      if loai != nil && !xong && loi == nil && vc?.presentingViewController != nil { return } // A1: huỷ một lựa chọn bên trong, bảng còn mở
      TQDKhung.xoaTepTam()
      guard self?.choTep === call else { return }
      self?.choTep = nil
      call.resolve(xong ? ["da_chia_se": true] : loi != nil ? ["loi": "LOI"] : ["loi": "HUY"])
  }
  self.choTep = call
  man.present(vc, animated: true) { NSLog("TQDKhung: bảng Chia sẻ đã hiện") }
  if man.presentedViewController !== vc { TQDKhung.xoaTepTam(); self.choTep = nil; call.resolve(["loi": "LOI"]) } // A3 — ĐÃ BỎ (sai trên iOS 26)
  ```
  - `weak vc`: bảng giữ hàm báo → hàm báo giữ bảng mạnh = vòng giữ nhau (rò bộ nhớ); `vc` đã giải phóng (nil) = bảng đã đóng → dọn (đúng A2).
  - Thứ tự 3 nhánh A2 (câu kỹ thuật trong Phạm vi — tự chọn): `xong` trước `loi` — iOS báo `completed = true` nghĩa là hoạt động đã xong; nếu
    cùng lúc có lỗi thì tệp đã đi → trả `da_chia_se` để App web không bảo khách làm lại. `!xong && loi != nil` → LOI; còn lại HUY.
  - ~~A3 kiểm NGAY sau `present` … UIKit gán `presentedViewController` đồng bộ~~ — **SAI, ĐÃ BỎ**: iOS 26 gắn bảng trễ ~2,8 giây (lượt Mac 1).
- Phương án B — tách hàm `dongBang(call, kq)` dùng chung cho hàm báo + nhánh present hỏng (nhánh này ĐÃ BỎ cùng A3): +8 dòng, thêm một hàm dùng 2 lần; không lợi hơn → bỏ.
- A4: tên hàm, tham số (`ten`, `noi_dung`), mã trả (`da_chia_se`, `HUY`, `LOI`) giữ nguyên; không sửa `thiet_ke/`, `cong_cu/hop_dong_v2.js`.

## B — ci/mac_dung.sh (dấu hiệu dương tính)
- B1 (phương án A, chọn, ~~+3~~ thực tế +2 dòng — `ci/mac_dung.sh:163-164`): ngay sau `lenh 30 …; anh c12_chia_se.png` đếm dòng `TQDKhung: bảng Chia sẻ đã hiện` trong `log show --last 3m` của
  process App; ghi `- ✓ V2 30b …` / `- ✗ V2 30b …` + `HONG=1`. Phương án B (bộ chấm cham_trang_thu.js đọc log_trang_thu.txt chụp cuối V2, 1 dòng): ít dòng hơn
  nhưng phiếu B1/C1 ghi "trong mac_dung.sh" và cửa sổ 25 phút cuối V2 xa ca 30 → chọn A (đúng chữ phiếu, nhật ký sát ca).
- B2 (+1 dòng, sửa 2): đặt `SO_CHAN` = số dòng `goi_goiSanSang` của THU2 / NEN / TAT (lời gọi THẬT của App web bị đoạn tiêm chặn); ca C1 thêm vế
  `"$SO_CHAN" -ge 1`. Dòng ghi `· … lời gọi goiSanSang bị chặn: $SO_CHAN`.

## C — thử
- C1 bài MỚI `cong_cu/thu_IOS7.js` (đọc mã đã bỏ chú thích qua cong_cu/doc_swift.js, như thu_IOS6) — ca ↔ nghiệm thu:
  | ca | nghiệm thu |
  |---|---|
  | hàm báo nhận `[weak self, weak vc] loai, xong, _, loi` | A1 |
  | câu ĐẦU của hàm báo là `if` bỏ qua có ĐỦ 4 vế (mỗi vế một ca) và chỉ `return` | A1 |
  | `xoaTepTam` / `choTep = nil` / `resolve` nằm SAU câu bỏ qua | A1, A2 |
  | lệnh trả đúng 3 nhánh `da_chia_se` / `LOI` (loi != nil) / `HUY` | A2 |
  | `present` có khối hoàn tất NSLog "TQDKhung: bảng Chia sẻ đã hiện" | A3 |
  | ~~ngay sau `present`: `presentedViewController !== vc` → LOI~~ ĐÃ BỎ → nay: `present` là câu CUỐI, không kiểm đồng bộ | A3 |
  | tham số chỉ ten + noi_dung, mã trả ⊂ {da_chia_se, LOI, HUY}; thiet_ke/ + hop_dong_v2.js trùng gốc | A4 |
  | mac_dung: sau lệnh 30 đếm đúng chuỗi NSLog của Swift (so chéo), thiếu → HONG=1 | B1 |
  | mac_dung: ca C1 có vế `SO_CHAN -ge 1`, SO_CHAN đếm `goi_goiSanSang` của THU2/NEN/TAT | B2 |
- Bài cũ phải sửa (sẽ ĐỎ trên gốc vì đòi mã mới): thu_IOS6 (thân hàm báo cũ ở :113; ~~`xoaTepTam` đúng 4 chỗ → 5 ở :105~~ ĐÃ BỎ cùng A3 — vẫn
  4 chỗ, `thu_IOS6.js:107-108`; ~~dòng ca C1 nguyên văn ở :281~~ KHÔNG cần sửa — `thu_IOS6.js:283` dùng `md.includes`, dòng mới chứa dòng cũ);
  sau lượt Mac: thu_IOS1/2/3/4/5 (danh sách lượt + băm KHOA_MAC).
- C2 `viec/IOS-7/dot_bien_tay.js` (khuôn IOS-6): chép tệp vào thư mục tạm, đột biến, chạy thu_IOS7 → phải đỏ; đối chứng phải xanh. ≥ 5 đột biến phiếu
  (bỏ vế presentingViewController · bỏ vế loi == nil · xoá tệp trước khi xét bỏ qua · bỏ NSLog "đã hiện" · ca 30 không đòi dòng) + thêm: bỏ vế loai != nil,
  bỏ vế !xong, LOI thành HUY, ~~bỏ kiểm presentedViewController sau present, present hỏng không nhả choTep~~ (đã thay: thêm lại kiểm đồng bộ, choTep sau present), C1 bỏ vế SO_CHAN, SO_CHAN đếm nhầm dòng dau.
- C3 lượt Mac (~~tối đa 2~~ → chủ quán cho tổng **3** ở Câu hỏi 1: lượt 1 4aa2f59 `goi` HỎNG, lượt 2 e78a89b `goi`, lượt 3 ddbd114 `nop`). Kế hoạch
  gốc: lượt 1 `IOS-7 [mac] goi` khi Linux xanh và mọi tệp đã chạy Mac đã chốt; lượt cuối `IOS-7 [mac] nop` — commit lượt cuối CHỈ đổi
  `viec/IOS-7/**` (bản chép tom_tat lượt trước) để băm tệp hai lượt trùng nhau. Không đẩy gì khi lượt đang chạy (Bài học IOS-6 1); chữ mở-ngoặc mac
  chỉ ở ~~2~~ các commit lượt Mac (thực tế 3: 4aa2f59, e78a89b, ddbd114) (Bài học 2). Sau lượt: chép tom_tat vào `viec/IOS-7/so_anh/luot<n>/`, thay danh sách lượt Mac thu_IOS1/2/3/4 + băm KHOA_MAC thu_IOS5.
- C4 `npm test`, `--day-du`, cổng `tinh` + `chay`; được đỏ: thu_IOS3 E1b / ô ảnh N (phiếu ghi 1320; thực tế lượt 3 hỏng ảnh 1206 3_mon — Phát hiện 9).

## Đường song song cần canh
- Hàm báo gọi khi bảng đã đóng nhưng `presentingViewController` chưa về nil (đang chạy hiệu ứng đóng) → bỏ qua và không ai gọi lại → `choTep` kẹt tới khi
  tắt App. Theo tài liệu Apple hàm báo chạy sau khi bảng đóng xong; chưa thử được trên máy thật → ghi Phát hiện / CHƯA KIỂM (phiếu chốt đúng 4 vế, không tự thêm).
- `moBangVi` (TQDKhung.swift:84-92, thẻ Ví) cùng khuôn `present` không kiểm → `choVi` có thể kẹt; ngoài phiếu → Phát hiện, không sửa.
- Luồng hợp lệ KHÔNG bị chặn (K5): bảng hiện bình thường → (phương án A: không còn phép kiểm sau present) không trả LOI; khách đóng bảng (`loai == nil`) → HUY + dọn;
  khách xong → da_chia_se + dọn; tên / cỡ sai vẫn LOI như IOS-6 (ca Mac 27/28/32 giữ).
- Dòng `TQDKhung: bảng Chia sẻ đã hiện` chỉ có ở khối hoàn tất `present` (dấu hiệu dương tính). "Không in khi present hỏng" là theo tài liệu — CHƯA KIỂM
  (chưa có lượt nào present hỏng); lượt Mac 1 cho thấy dòng in ~2,8 giây sau present, đúng lúc bảng hiện (log_trang_thu.txt dòng 58241).

## Soát kế hoạch (agent chỉ đọc, 10.12) — đã xử lý
- Phạm vi: không ra ngoài. Cách ngắn hơn: B1 gộp 1 dòng `[ … ] && ghi ✓ || { ghi ✗; HONG=1; }` — giữ `if/then/else` (2 dòng): `A && B || C` chạy C cả khi B hỏng.
- Thiếu ca: C1 bằng chứng đỏ thu_IOS7 → `bang_chung_do.txt`; C3 thu_IOS6 KHÔNG có danh sách lượt Mac (chỉ thu_IOS1/2/3/4 + băm thu_IOS5) — ghi rõ;
  đọc tom_tat lượt 1 xác nhận V2 30b ✓, D C1 ✓, mọi ca khác ĐẠT; C4 `HEAD ĐÃ KIỂM` trước `/ra-soat`, tối đa 3 vòng; C5 giai đoạn A/B/C + báo cáo 7 mục.
- Đường song song: lời luuTep thứ hai khi bảng còn mở → guard `choTep == nil` / `presentedViewController == nil` sẵn có trả LOI (TQDKhung.swift:152, không đổi);
  hàm báo trễ của bảng cũ xoá tệp của lời mới — không xảy ra vì lời mới chỉ qua guard khi choTep đã nhả (chỉ nhả ở hàm báo); ~~A3 trả LOI khi UIKit
  hoãn trình bày — chưa chắc~~ → lượt Mac 1 chứng minh CÓ (iOS 26 hoãn ~2,8 giây), A3 ĐÃ BỎ (khung trên); chuỗi NSLog có dấu: bài thử so chéo Swift ↔ mac_dung từng ký tự (cùng NFC trong kho).
- Lý do `weak vc` sửa lại: phá vòng giữ nhau; khi hàm báo chạy vc thường vẫn sống (nil chỉ là đường phòng hờ).
