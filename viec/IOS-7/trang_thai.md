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
  `man.present(vc, animated: true) { NSLog("TQDKhung: bảng Chia sẻ đã hiện") }`; ngay sau present `presentedViewController !== vc` → xoá tệp, nhả chỗ, LOI
  — **(ĐÃ BỎ — lượt Mac 1 chứng minh sai trên iOS 26; chủ quán chọn phương án A, xem Câu hỏi 1.)**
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
| (phương án A) KHÔNG kiểm đồng bộ sau present | VS-kiem-dong-bo-sau-present |
| giữ choTep TRƯỚC present | VS-choTep-sau-present |
| ca 30b đòi dòng đã hiện (HONG=1) | VS-ca30-khong-doi-dong-da-hien, BV-go-ca-30b |
| ca 30b đếm đúng chuỗi | VS-ca30-dem-moi-dong-khung |
| ca C1 vế SO_CHAN | VS-C1-bo-ve-SO_CHAN |
| SO_CHAN đếm lời goi_goiSanSang | VS-SO_CHAN-dem-dong-dau |

## Phát hiện
1. `moBangVi` (TQDKhung.swift:84-92, thẻ Ví) cùng khuôn: `man.present(vc, animated: true)` không kiểm màn có nhận bảng → `choVi` có thể kẹt tới khi tắt App
   (giống nghi ngờ IOS-6 của luuTep). Ngoài phiếu → không sửa. **KHÔNG dùng cách A3 cũ** (kiểm đồng bộ ngay sau present — lượt Mac 1 chứng minh sai trên
   iOS 26, /ra-soat vòng 1). Cũng KHÔNG dùng `presentedViewController == nil` làm dấu "bảng đã rời màn" (sai cùng lý do — Phát hiện 8, /ra-soat vòng 2).
   Cách sửa cho phiếu sau cần chủ quán / chat chốt.
2. A1 theo đúng 4 vế phiếu: nếu iOS gọi hàm báo khi bảng ĐANG chạy hiệu ứng đóng (presentingViewController chưa về nil) với `activityType != nil`, `!completed`
   thì khung bỏ qua và không ai gọi lại → `choTep` kẹt tới khi tắt App (tệp vẫn được xoá lúc mở App sau). Tài liệu Apple: hàm báo chạy sau khi bảng đóng —
   chưa thử được trên máy thật (iPhone ảo không bấm được bảng). Agent soát kế hoạch thêm: màn của hoạt động (vd Mail) chồng lên bảng rồi cả hai cùng đóng.
3. `viec/IOS-6/dot_bien_tay.js` (ngoài Phạm vi) còn 2 đột biến dò chữ hàm báo CŨ (`VS-khong-xoa-tep-tam`, `VS-huy-van-da-chia-se`) → chạy lại sẽ báo "không thấy
   chỗ đột biến". Không chạy trong `npm test`; chỗ vá mới được thu_IOS7 + viec/IOS-7/dot_bien_tay.js phủ.
4. B2 (agent soát): đoạn tiêm chỉ bọc `goiSanSang` sau khi thấy `Plugins.TQDKhung` (tao_goi_thu.js:25-26) → `SO_CHAN ≥ 1` chứng minh CÓ lời gọi bị chặn,
   không chứng minh KHÔNG lời nào lọt; bằng chứng "không lọt" vẫn là các ca D 2b/2c/2e/8a–d (gói không báo bị bỏ).

## Lượt Mac 1/2 (`IOS-7 [mac] goi`) — commit 4aa2f59 lúc 10.12 09:58:52 UTC (`git log`; tom_tat ghi 09:59) — sửa vòng 2: trước ghi nhầm "~10:05"
- Mục đích: V2 30 + dòng "bảng Chia sẻ đã hiện" (30b), D C1 có SO_CHAN ≥ 1, mọi ca khác giữ ĐẠT; Swift mới dịch được.
- Trước khi đẩy: thu_IOS7 16/16, thu_IOS6 49/49, đột biến 15/0; `npm test` 26 đạt · 5 hỏng (chỉ ô cổng Mac thu_IOS1–5 + E1b). KHÔNG đẩy gì tới khi lượt có kết quả.

## Lượt Mac 1/2 (4aa2f59, `IOS-7 [mac] goi`) — 10.12 09:59 UTC — HỎNG 2 ca (V2 30, V2 12 tệp tạm), còn lại ĐẠT (tổng 1921 s)
- Bản chép: `viec/IOS-7/so_anh/luot1/tom_tat.md` (job success, mã thoát script 1).
- ĐẠT: xcodebuild 68 s (Swift mới dịch được), A4, mọi ca D (1a–12c, 3, 4, 5, 6, 7) — **B2 ✓: "lời gọi goiSanSang bị chặn: 3", ca D C1 ✓**;
  **B1 ✓: "V2 30b bảng Chia sẻ đã hiện (nhật ký khung: 1 dòng)"**; V2 1–16, 20–29, 31, 32 ✓; ảnh khác băm; không token trong nhật ký.
- HỎNG: V2 30 `{"loi":"LOI"}` và "V2 12 tệp tạm không nằm ĐÚNG ở tmp/tqd_chia_se" (tệp tạm lúc bảng mở: '').
- Nguyên nhân (đọc nhật ký, không đoán): **iOS 26 trình bày bảng Chia sẻ KHÔNG đồng bộ** — `log_trang_thu.txt` dòng 57816 (10:27:56.717)
  `_UIActivityViewControllerPresentationController: initialized with presentedVC:<UIActivityViewController…> presentingVC:(null)`, rồi nạp cảnh từ xa
  (`Install main view:<SHSheetRemoteSceneViewController…>` 57.271) và tới 57:59.491 mới `activityViewControllerDidAppear` + `TQDKhung: bảng Chia sẻ đã hiện`.
  Phép kiểm A3 "ngay sau present `man.presentedViewController !== vc`" chạy lúc bảng chưa gắn → coi là "present không nhận" → xoá tệp, trả LOI,
  trong khi bảng VẪN HIỆN (ảnh `origin/ket-qua-mac:ket_qua/viec/IOS-7/4aa2f594170c3ef1c48dd3a6e2e4c334f40ba909/c12_chia_se.png`, sha256 7a11e6cc…
  — sửa vòng 2: trước dẫn nhầm `so_anh/mac/` là chỗ chép tạm đã bị lượt 2 ghi đè: bảng "tuquyduong-du-lieu-thu · JSON", nút Save to Files, trang ghi `#30 → {"loi":"LOI"}`).
  Với khách thật: bảng mở nhưng App web đã nhận LOI và tệp đã mất → bấm "Lưu vào Tệp" sẽ hỏng. **Bản hiện tại trên nhánh KHÔNG được nộp.**
- Bài thử Linux không bắt được vì chỉ đọc mã (Swift không chạy trên Linux) — đúng lý do phiếu có lượt Mac. Bài học: phép kiểm "đồng bộ ngay sau present" phải
  có bằng chứng trên iOS mới nhất trước khi thành nghiệm thu.
- Theo Bài học IOS-6: KHÔNG tự đẩy lượt Mac thứ 2 để thử cách sửa (lượt còn lại là `nop` theo phiếu C3; sửa A3 cần thêm 1 lượt `goi`).

## Câu hỏi
1. **Nghiệm thu A3 (kiểm `presentedViewController` NGAY sau `present`) sai trên iOS 26 — chặn A3, C3, C4, nộp 12.12.**
   Kể lại: lượt Mac 1 cho thấy iPhone (iOS 26) hiện bảng Chia sẻ trễ ~2,8 giây sau lệnh `present`. Lúc khung kiểm "ngay sau", bảng chưa gắn vào màn,
   nên khung tưởng mở hỏng → xoá tệp + trả LOI, rồi bảng vẫn hiện ra. Khách bấm "Lưu vào Tệp" sẽ lỗi. Phần A1, A2, B1, B2 đã ĐẠT trên Mac.
   **Đề xuất (ít dòng, an toàn nhất — phương án A):** BỎ dòng kiểm A3 (`if man.presentedViewController !== vc {…}`), GIỮ NSLog "đã hiện" trong khối hoàn tất
   `present`. Khung trở lại đúng hành vi IOS-6 ở chỗ này (đã qua TestFlight) cộng với sửa A1/A2. Rủi ro còn lại: nếu `present` hỏng thật (rất hiếm — guard
   `man.presentedViewController == nil` trước đó đã loại trường hợp có màn khác che) thì `choTep` kẹt tới khi tắt App, mọi luuTep sau trả LOI; tệp tạm
   vẫn được xoá lúc mở App. Sửa: Swift −1 dòng; thu_IOS7 ca A3 đổi thành "KHÔNG có kiểm đồng bộ sau present" (+ thu_IOS6 xoaTepTam 4 chỗ); đột biến
   tương ứng.
   **Phương án B:** thay kiểm đồng bộ bằng kiểm TRỄ — đặt cờ trong khối hoàn tất `present`; sau 10 giây nếu cờ chưa bật mà `choTep` vẫn là lời này →
   xoá tệp, nhả chỗ, trả LOI. Giữ được ý A3 (không kẹt) nhưng dựa vào hạn giờ (máy chậm > 10 giây → lỗi oan như lượt 1), +4 dòng.
   **Cả hai cần thêm 1 lượt Mac:** lượt 2 = `[mac] goi` (chứng minh V2 30 TREO + tệp tạm có lúc bảng mở + 30b), lượt 3 = `[mac] nop`. Phiếu C3 chỉ cho 2
   lượt → xin chủ quán cho tổng **3 lượt** (thêm ~35 phút Mac ≈ 2 USD).
   Trong lúc chờ: máy KHÔNG đổi Swift, KHÔNG đẩy `[mac]`, chưa cập nhật danh sách lượt Mac của thu_IOS1–5 (lượt 1 HỎNG nên không dùng được làm lượt ĐẠT).
   **Trả lời (chủ quán, 10.12):** "Chọn phương án A cho Câu hỏi 1; cho tổng 3 lượt Mac (lượt 2 goi, lượt 3 nop). Xong thì ra-soat và báo cáo."

## Sửa theo phương án A — 10.12
- TQDKhung.swift: bỏ dòng `if man.presentedViewController !== vc {…}`; giữ `man.present(vc, animated: true) { NSLog("TQDKhung: bảng Chia sẻ đã hiện") }`
  là câu cuối của luuTep (chú thích ghi lý do iOS 26). xoaTepTam lại 4 chỗ như IOS-6.
- thu_IOS7 ca A3 thứ 2 đổi: present là câu CUỐI, không kiểm `presentedViewController !==` / `isBeingPresented` (16/16; đỏ trên gốc 2 / 14).
  thu_IOS6: xoaTepTam 4 chỗ (49/49; đỏ trên gốc ở ô thân hàm báo). bang_chung_do.txt chạy lại cả hai.
- Đột biến tay: bỏ 2 đột biến của dòng đã gỡ; thêm `VS-kiem-dong-bo-sau-present` (đưa lại kiểm đồng bộ — đúng lỗi lượt 1) và `VS-choTep-sau-present`
  → **15 bị bắt · 0 lọt**.
- Tiếp: lượt `IOS-7 [mac] goi` (2/3). KHÔNG đẩy gì khi lượt đang chạy.

## Lượt Mac 2/3 (e78a89b, `IOS-7 [mac] goi`) — 10.12 12:00 UTC — ĐẠT trọn (tổng 2132 s)
- Bản chép: `viec/IOS-7/so_anh/luot2/tom_tat.md` (job success, mã thoát 0, dòng cuối "- Tổng: 2132 s · ĐẠT").
- **A3 (phương án A) trên iPhone ảo:** V2 30 → `TREO_50S` (bảng mở, KHÔNG còn LOI oan); **tệp tạm lúc bảng mở: 'tuquyduong-du-lieu-thu.json'**; sau tắt + mở lại App: ''.
  (Sửa theo /ra-soat vòng 1: lượt Mac KHÔNG chứng minh A1 / A2 — iPhone ảo không bấm được bảng nên hàm báo không chạy lần nào; gốc IOS-6 cũng TREO_50S.
  A1 / A2 chỉ có bằng chứng đọc mã: thu_IOS7 + đột biến tay.)
- **B1:** "- ✓ V2 30b bảng Chia sẻ đã hiện (nhật ký khung: 1 dòng)". **B2:** "lời gọi goiSanSang bị chặn: 3", "- ✓ D C1 …".
- Mọi ca khác ĐẠT: xcodebuild 72 s, A4, D 1a–12c, V2 1–16, 20–29, 31, 32, ảnh khác băm, không token.

## Giai đoạn C — lượt 3/3 (`IOS-7 [mac] nop`) — đẩy 10.12 ~12:40 UTC
- Commit lượt 3 CHỈ đổi `viec/IOS-7/**` (bản chép luot2 + trạng thái) → băm tệp Mac trùng lượt 2. KHÔNG đẩy gì tới khi lượt 3 có kết quả.

## Lượt Mac 3/3 (ddbd114, `IOS-7 [mac] nop`) — 10.12 12:43 UTC — C3 ĐẠT; ảnh 1206 3_mon ✗ (tổng 1240 s)
- Bản chép: `viec/IOS-7/so_anh/luot3/tom_tat.md` (job success, mã thoát 1 chỉ vì một ảnh App Store).
- ĐẠT: xcodebuild 57 s, A4, **C3 bản nộp không ký + kiểm (đạt) + 6 bản hỏng (52 s)**; ảnh 1206: 1, 2, 4, 5, 6 ✓; **ảnh 1320: cả 6 ✓** (lần đầu đủ — IOS-6 lượt 4 hỏng 5).
- HỎNG: `N ảnh 1206x2622 3_mon` — không có dòng tệp ảnh, không ghi lý do (cùng nhóm iPhone ảo chụp ảnh — Phát hiện 5). Ô ảnh N, phiếu C4 cho phép.

## Giai đoạn C — 10.12 ~13:25 UTC
- C1 thu_IOS7 16/16 (đỏ trên gốc 2/14). C2 đột biến tay 15 bị bắt · 0 lọt. C3: 3 lượt Mac (chủ quán cho 3): 1 goi HỎNG (A3 cũ), 2 goi ĐẠT, 3 nop C3 ✓.
- C3 cập nhật danh sách lượt Mac: thu_IOS1, thu_IOS2 = lượt 2; thu_IOS3 = lượt 2 + 3; thu_IOS4 A5 = lượt 3 (bỏ fb3db22); thu_IOS5 B-KHOA băm TQDKhung.swift +
  mac_dung.sh từ lượt 2. thu_IOS6 không có danh sách lượt Mac. Cả 5 bài sửa ĐỎ trên gốc với kho git thật (bang_chung_do.txt, SỐ CA).
- `npm test`: 30 đạt · 1 hỏng — chỉ thu_IOS3 (E1b + ô ảnh N 1206 3_mon), phiếu C4 cho phép.

## Phát hiện (tiếp)
5. Lượt 3: `N ảnh 1206x2622 3_mon` hỏng không để lại dòng ảnh / lý do trong tom_tat (ci/mac_nop.sh không ghi lý do khi chụp hỏng ở nhánh này), trong khi 1320 3_mon ✓.
   Cùng dấu hiệu iPhone ảo chụp ảnh chập chờn (IOS-6 Phát hiện 7). Việc ảnh App Store sau: cho mac_nop.sh ghi lý do mỗi ảnh hỏng.

## Kiểm trước /ra-soat — 10.12 (HEAD 487873b, cây sạch)
- `npm test`: 30 đạt · 1 hỏng · `npm test -- --day-du`: 30 đạt · 1 hỏng — đỏ: thu_IOS3 (E1b + ô cổng Mac vì ô ảnh N "1206x2622 3_mon"), phiếu C4 cho phép.
- `node tu_chay/cong.js tinh . 79189a9^ HEAD viec/IOS-7`: chỉ ✗ [A19] (thiếu dòng HEAD ĐÃ KIỂM — dòng dưới).
- `node tu_chay/cong.js chay . 79189a9^ HEAD viec/IOS-7`, NGUYÊN các dòng ✗:
  ✗ [A13] `npm test` đỏ:
  ✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:
  ✗ [A11] bài thử `cong_cu/thu_IOS3.js` ĐỎ trên code PR (thoát 1) — bài thử phải xanh sau khi vá:
  ✗ CỔNG ĐỎ (CHẠY) — 3 lý do
  (cả 3 cùng gốc thu_IOS3 E1b / ô ảnh N — phiếu C4 cho phép; không ✗ A16 / A17 / A12.)
HEAD ĐÃ KIỂM: 487873b

## /ra-soat vòng 1 — 10.12 (agent độc lập, mốc 79189a9^, HEAD 487873b) — chép nguyên báo cáo
```
KHÔNG ĐẠT

Mã Swift và hai ca Mac làm đúng phiếu (đã sửa theo phương án A), và mục nghiệm thu nào cũng có bằng chứng. Nhưng giấy tờ của việc còn 3 câu sai hoặc nói quá, và có 1 nghi ngờ đáng hỏi chủ quán (một trường hợp có thể vẫn còn đúng lỗi cũ của IOS-6). Cả 3 chỗ cần sửa đều nằm trong `viec/IOS-7/**`, sửa xong không cần thêm lượt Mac.

Tôi đã chạy lại:
- `node cong_cu/thu_IOS7.js`: 16 đạt · 0 hỏng. Chạy trên cây gốc f3d7435 (giải từ `git archive`): 2 đạt · 14 hỏng, đúng như `bang_chung_do.txt`.
- `node viec/IOS-7/dot_bien_tay.js`: 15 bị bắt · 0 lọt; bản đối chứng xanh.
- `npm test`: 30 đạt · 1 hỏng, chỉ thu_IOS3 (E1b + ô ảnh "1206x2622 3_mon").
- Cổng `tinh`: ĐẠT. Cổng `chay`: 3 lý do đỏ, cả 3 đều từ thu_IOS3 đó.
- Bản chép `tom_tat` lượt 2 và lượt 3 trùng byte bản gốc trên nhánh `ket-qua-mac`. Nhật ký lượt 1 đúng như đã dẫn: dòng 57816 (10:27:56.717, bảng chưa gắn vào màn) và dòng 58241 (10:27:59.491, "đã hiện") — bảng hiện trễ ~2,8 giây.

LỖI TÌM ĐƯỢC:
- `viec/IOS-7/ke_hoach.md:8-24, :45, :63` — Kế hoạch vẫn ghi phương án cũ là "chọn": kiểm ngay sau khi mở bảng (dòng 19), kèm lý do "UIKit gán presentedViewController đồng bộ" (dòng 24) và "bảng hiện bình thường → không trả LOI" (dòng 63). Lượt Mac 1 đã chứng minh câu này SAI trên iOS 26 (nhật ký dòng 57816 / 58241), nhưng kế hoạch không được sửa sau khi chủ quán chọn phương án A. Ai đọc kế hoạch sẽ làm lại đúng lỗi lượt 1. — K1.
- `viec/IOS-7/trang_thai.md:105` — Ghi "**A1–A3 trên iPhone ảo:** V2 30 → TREO_50S". Câu này nói quá. Ở ca V2 30, hàm báo của bảng Chia sẻ không chạy lần nào (iPhone ảo không bấm được bảng, App bị tắt khi bảng còn mở — `ci/mac_dung.sh:167`). Bản gốc IOS-6 cũng cho đúng TREO_50S. Vậy lượt Mac chỉ chứng minh A3 (không trả LOI oan, tệp tạm còn); A1 và A2 chỉ có bằng chứng đọc mã. — K1 (khẳng định không có căn cứ).
- `viec/IOS-7/trang_thai.md:50` (Phát hiện 1) — Đề xuất phiếu sau sửa `moBangVi` "dùng cùng cách A3". Cách A3 đã bị lượt Mac 1 bác bỏ; làm theo sẽ gây trả lỗi oan ở bảng thẻ Ví. — K1 (lời khuyên cũ còn sót).
- `ios/App/App/TQDKhung.swift:160` — Chú thích khẳng định "iOS 13+ gọi hàm báo cả khi khách huỷ một lựa chọn BÊN TRONG … mà bảng vẫn mở", nhưng không dẫn được tệp, dòng hay lệnh nào. Chính báo cáo IOS-6 (`viec/IOS-6/trang_thai.md:258-259`) ghi điều này là "CHƯA KIỂM". — K1. Không đề nghị sửa ngay: sửa Swift làm đổi băm, phải chạy thêm lượt Mac. Nên ghi rõ "chưa kiểm" trong báo cáo cuối.

NGHI NGỜ:
1. (K5, quan trọng nhất) Vế `loi == nil` ở `TQDKhung.swift:163` (phiếu A1 bắt buộc vế này) có thể làm lỗi cũ còn nguyên với các ứng dụng chia sẻ bên ngoài như Zalo hay Messenger. Theo API của Apple, khi một ứng dụng chia sẻ bên ngoài muốn huỷ, nó bắt buộc phải gửi kèm một lỗi (`NSExtensionContext.cancelRequest(withError:)`), thường là lỗi "người dùng huỷ". Nếu iPhone chuyển lỗi đó vào hàm báo thì: khách huỷ trong Zalo → khung xoá tệp và trả LOI (không phải HUY) trong khi bảng vẫn mở → khách bấm "Lưu vào Tệp" thì hỏng. Chưa thử được ở đây; đây là việc của phiếu → nên thành `## Câu hỏi` cho chủ quán / chat. Hướng gợi ý: coi lỗi "người dùng huỷ" như không có lỗi, hoặc bỏ vế `loi == nil`.
2. (K5) Có lựa chọn hoàn tất mà bảng vẫn mở (vd AirDrop báo xong, bảng còn hiện). Khi đó `xong = true` → khung xoá tệp lúc bảng còn mở. Ca này không được bỏ qua.
3. (K5) Khung còn một đường bị kẹt mà không tự gỡ được. Đó là Phát hiện 2 (hàm báo chạy khi bảng đang đóng dở) cộng với trường hợp mở bảng hỏng (chủ quán đã chấp nhận rủi ro này theo phương án A). Khi đó chỗ giữ `choTep` không được nhả → mọi lần lưu tệp sau đều trả LOI (guard ở `TQDKhung.swift:152`) cho tới khi tắt App. Đây là luồng duy nhất bị chặn oan bởi điều kiện mới. Hai luồng mở bảng hiện không tự gỡ khi kẹt: `TQDKhung.swift:91` (`moBangVi`) và `:172` (`luuTep`).
4. (B2) `SO_CHAN ≥ 1` cộng chung cả THU2, NEN, TAT (`ci/mac_dung.sh:372`). Chỉ cần một gói có một lời bị chặn là đạt, không đòi từng gói. Đúng chữ phiếu nhưng yếu hơn chấm riêng từng gói.
5. Ảnh hỏng ở lượt nộp là cỡ 1206 (3_mon), trong khi phiếu C3 chỉ ghi "ảnh 1320 được phép hỏng". C4 ghi chung "ô ảnh N" nên coi là được phép, nhưng báo cáo cuối nên nói rõ. Ô đỏ của thu_IOS3 là ô gộp "26 tệp trùng bản Mac": nếu sau này có lỗi khác rơi vào ô này, nó sẽ bị chính lỗi ảnh này che.

Trả lời 8 mục soát:
1. **K3 — bài thử có giá trị không?** Có giá trị. Bài thử đỏ trên gốc (14/16 hỏng) và bắt được 15 đột biến. Nó có kiểm sự VẮNG MẶT của mẫu nguy hiểm: không xoá / không trả lời trước câu bỏ qua (`thu_IOS7.js:34-35`); không còn câu lệnh nào sau lệnh mở bảng và không có kiểm đồng bộ (`:47-49`, bắt mọi cách viết lại phép kiểm đó). Hai đoạn bash của B1, B2 được chạy thật với nhật ký giả. Viết marker suông không làm bài xanh được, vì tệp Swift còn bị khoá băm theo bản đã chạy Mac (`thu_IOS5.js:184`). Điểm yếu: hành vi A1/A2 lúc chạy không có bài thử nào, kể cả trên Mac.
2. **K4 — đường song song.** Tìm được 2 chỗ mở bảng (`TQDKhung.swift:91`, `:172`) và 2 hàm báo của hệ thống (`:94`, `:162`). Hàm báo ở `:94` báo khi bảng thẻ Ví đóng thật — ổn. Chỗ chưa xử lý: `moBangVi:91`, mở bảng hỏng thì `choVi` kẹt; đã ghi ở Phát hiện 1 nhưng kèm cách sửa sai (xem LỖI).
3. **K5 — chặn nhầm.** Các luồng đi qua điều kiện mới:
   - Đóng bảng bằng X → HUY. Đúng.
   - Hoàn tất → da_chia_se. Đúng, trừ trường hợp bảng vẫn mở (nghi ngờ 2).
   - Huỷ bên trong, không kèm lỗi → bỏ qua. Đúng.
   - Huỷ kèm lỗi → LOI và xoá tệp khi bảng còn mở (nghi ngờ 1).
   - Bảng đang đóng dở → kẹt (nghi ngờ 3).
   - Bảng đã được giải phóng → dọn. Đúng.
4. **K1 — khẳng định không có căn cứ.** 4 câu sai hoặc nói quá, đã liệt kê ở LỖI TÌM ĐƯỢC.
5. **Đường tiền.** Không có. Thay đổi không đụng tiền, điểm hay giá; `luuTep` chỉ ghi nội dung App web gửi vào tệp tạm.
6. **P1 — gói web.** Không sửa `www/`, `ios/App/App/public` hay gói web (`git diff --name-only`). Mọi tệp đổi đều trong Phạm vi.
7. **Nghiệm thu.** 11/11 mục có bằng chứng, chi tiết ngay dưới.
8. **Đơn giản.** 4 chỗ, liệt kê sau phần nghiệm thu.

NGHIỆM THU: 11/11 mục có bằng chứng · mục thiếu: không có (C5 còn chờ báo cáo 7 mục ghi sau bản soát này).
- A1 ✓ chỉ bằng đọc mã — `TQDKhung.swift:162-163`; `thu_IOS7.js:26-35`. Không có bằng chứng lúc chạy.
- A2 ✓ chỉ bằng đọc mã — `TQDKhung.swift:164-167`; `thu_IOS7.js:38-39`.
- A3 (theo phương án A) ✓ — `TQDKhung.swift:172`; `thu_IOS7.js:43-49`; `luot2/tom_tat.md:114` (30b ✓), `:115` (tệp tạm còn), `:143` (V2 30 TREO_50S).
- A4 ✓ — `thu_IOS7.js:52-61`; `luot2/tom_tat.md` V2 27, 28, 32 trả LOI.
- B1 ✓ — `mac_dung.sh:163-164`; `thu_IOS7.js:64-82`; `luot2/tom_tat.md:114`.
- B2 ✓ — `mac_dung.sh:371-374`; `thu_IOS7.js:85-101`; `luot2/tom_tat.md:112-113` ("bị chặn: 3").
- C1 ✓ — 16/16; đỏ trên gốc 14/16 (tôi chạy lại).
- C2 ✓ — 15 bị bắt · 0 lọt, có đủ 5 đột biến phiếu đòi.
- C3 ✓ — 3 lượt (chủ quán cho phép): 4aa2f59 hỏng, e78a89b ĐẠT, ddbd114 nộp C3 ✓. Commit lượt 3 chỉ đổi `viec/IOS-7`. Danh sách lượt Mac ở thu_IOS1–5 đã cập nhật.
- C4 ✓ — `npm test` 30/1; cổng tĩnh ĐẠT; cổng chạy chỉ đỏ vì thu_IOS3; dòng `HEAD ĐÃ KIỂM: 487873b`; nhánh trên GitHub = HEAD (f9a0682).
- C5 ✓ một phần — đã ghi và đẩy Giai đoạn A, B, C; báo cáo 7 mục + "Ảnh hưởng tới POS / App KH: không" sẽ ghi sau bản soát này.

Đơn giản:
- `thu_IOS6.js:113-120` khoá lại nguyên thân hàm báo mới, trùng với `thu_IOS7` A1/A2 → mỗi lần sửa phải sửa hai bài. Gọn hơn: thu_IOS6 chỉ giữ phần của IOS-6 (số chỗ xoá tệp, giữ chỗ trước khi mở bảng), để thân hàm báo cho thu_IOS7.
- `thu_IOS7.js:66-68` so băm `hop_dong_v2.js`, trùng với khoá băm ở `thu_IOS5.js` (KHOA_MAC); có thể bỏ.
- `TQDKhung.swift:170-171` chú thích mang lịch sử ("chủ quán chọn phương án A 10.12"); lịch sử nên nằm trong `trang_thai`. Không sửa bây giờ vì sửa sẽ đổi băm, phải chạy Mac lại.
- `trang_thai.md:14-19` (Giai đoạn A) vẫn mô tả phép kiểm đồng bộ cũ → thêm "(đã bỏ — xem Câu hỏi 1)".

CHƯA SOÁT ĐƯỢC: Hành vi thật của hàm báo trên iPhone (huỷ bên trong, ứng dụng chia sẻ bên ngoài huỷ kèm lỗi, AirDrop, đóng bằng X, bảng đang đóng dở) — iPhone ảo không bấm được bảng và ở đây không có máy thật. Swift chỉ dịch được trên Mac; tôi tin vào bước xcodebuild của lượt 2 và khoá băm. Tôi không chạy riêng `--day-du`; cổng `chay` đã chạy nó và chỉ đỏ vì thu_IOS3. Không xem ảnh c12.

BÀI HỌC (đầu vào bước 11):
- NGUYÊN TẮC (KHUON_LOI): "Chủ quán đổi phương án → sửa `ke_hoach.md`, chú thích và Phát hiện ngay trong cùng commit; đoạn cũ ghi BỎ kèm lý do."
- NGUYÊN TẮC (KHUON_LOI): "Trên iOS 26, bảng hệ thống gắn vào màn trễ (~2,8 giây, nhật ký lượt 1 dòng 57816 và 58241) — không kiểm đồng bộ ngay sau khi mở bảng."
- KHOÁ (đề xuất cho tu_chay, ngoài Phạm vi): một nghiệm thu chỉ được ghi "đã thử trên iPhone ảo" khi ca Mac đó HỎNG trên bản gốc. V2 30 cho TREO cả trên gốc lẫn bản vá, nên không chứng minh được A1/A2.
- Câu hỏi cho chủ quán / chat (phiếu sau):
  - (a) Vế `loi == nil` có cần coi lỗi "người dùng huỷ" như không có lỗi không?
  - (b) Có cần cách tự gỡ `choTep` / `choVi` khi bị kẹt không, ví dụ khi bảng đã rời màn mà chỗ giữ vẫn còn?
  - (c) Phát hiện 1 phải bỏ lời khuyên "dùng cùng cách A3".
```

## Vòng sửa 1 (theo /ra-soat vòng 1) — 10.12 — chỉ đổi `viec/IOS-7/**`, không đổi tệp đã chạy Mac (không cần lượt Mac)
- LỖI 1 (ke_hoach cũ): thêm khung "SỬA SAU LƯỢT MAC 1" đầu mục A + gạch / ghi ĐÃ BỎ ở dòng mã A3, lý do "đồng bộ", ca thử A3, đột biến, câu K5.
- LỖI 2 (nói quá): mục lượt Mac 2 đổi thành "A3 (phương án A) trên iPhone ảo" + ghi rõ A1 / A2 chỉ có bằng chứng đọc mã.
- LỖI 3 (Phát hiện 1): bỏ lời khuyên "cùng cách A3"; trỏ Phát hiện 8.
- LỖI 4 (chú thích Swift :160 không căn cứ): KHÔNG sửa Swift (đổi băm → lượt Mac mới, chủ quán đã cho đúng 3 lượt). Ghi CHƯA KIỂM trong báo cáo + Phát hiện 6.
- Đơn giản "Giai đoạn A còn mô tả kiểm cũ": đã ghi "(ĐÃ BỎ …)". Ba ý "đơn giản" khác (thu_IOS6 khoá trùng thân hàm báo; thu_IOS7 so băm hop_dong_v2 trùng
  thu_IOS5; chú thích lịch sử trong Swift): không làm ở vòng này — sửa bài thử cũ / Swift là đổi thêm tệp sau khi đã kiểm, lợi nhỏ; ghi vào Bài học.

## Phát hiện (tiếp — từ /ra-soat vòng 1)
6. Chú thích `TQDKhung.swift:160` ("iOS 13+ gọi hàm báo cả khi khách huỷ một lựa chọn BÊN TRONG mà bảng vẫn mở") là theo tài liệu / kinh nghiệm, **CHƯA KIỂM**
   trên máy thật (IOS-6 trang_thai:258-259 cũng ghi vậy). iPhone ảo không bấm được bảng → A1 / A2 chưa có bằng chứng lúc chạy.
7. **(đáng hỏi chủ quán / chat — phiếu sau)** Vế `loi == nil` (phiếu A1 bắt buộc, `TQDKhung.swift:163`): nếu ứng dụng chia sẻ bên ngoài (Zalo, Messenger) huỷ
   bằng `cancelRequest(withError:)` và iPhone chuyển lỗi đó vào hàm báo thì khách huỷ trong Zalo → khung xoá tệp + trả LOI khi bảng còn mở → "Lưu vào Tệp"
   sau đó hỏng (đúng lỗi IOS-6 Câu hỏi 3 ở nhánh có lỗi). Hướng: coi lỗi "người dùng huỷ" như không lỗi, hoặc bỏ vế `loi == nil`. Cùng nhóm: hoạt động báo
   `completed = true` mà bảng vẫn mở (nếu có) → xoá tệp khi bảng còn mở. Cả hai CHƯA KIỂM (cần máy thật / TestFlight).
8. `choTep` (luuTep) / `choVi` (moBangVi) không tự gỡ khi kẹt (hàm báo đến lúc bảng đang đóng dở và bị bỏ qua; `present` hỏng — rủi ro chủ quán chấp nhận ở
   phương án A) → mọi luuTep sau trả LOI tới khi tắt App (guard `TQDKhung.swift:152`). **Hướng cũ đã BỎ (/ra-soat vòng 2):** "nếu `choTep != nil` mà
   `man.presentedViewController == nil` thì nhả chỗ cũ" — SAI cùng lý do lượt Mac 1: ~2,8 giây sau `present` bảng chưa gắn nên `presentedViewController`
   vẫn nil → khách bấm Lưu hai lần trong lúc đó sẽ nhả chỗ + xoá tệp của bảng ĐANG hiện (đúng lỗi IOS-6 Câu hỏi 3); hiện nay bấm hai lần bị chặn đúng nhờ
   `choTep == nil`. Nguyên tắc: trạng thái "bảng đang mở" chỉ lấy từ cờ của khung (`choTep` / `choVi`), chỉ nhả ở hàm báo đóng bảng; nếu cần tự gỡ thì phải
   có bằng chứng trên iOS mới nhất (lượt Mac), cần chủ quán / chat chốt — hiện CHƯA có hướng nào đã kiểm.
9. B2: `SO_CHAN ≥ 1` cộng chung THU2 / NEN / TAT (`ci/mac_dung.sh:372`) — đúng chữ phiếu; chặt hơn là đòi từng gói ≥ 1 (lượt 2: tổng 3 = mỗi gói 1, nhưng
   bộ chấm chưa đòi). Ảnh hỏng lượt nộp là 1206 3_mon (phiếu C3 ghi 1320; C4 "ô ảnh N" gồm cả) — ô cổng Mac thu_IOS3 là ô gộp, lỗi ảnh này có thể che lỗi khác.

## /ra-soat vòng 2 — 10.12 (agent độc lập mới, mốc 79189a9^, HEAD 7d3f827) — chép nguyên báo cáo
```
KHÔNG ĐẠT

Mã Swift, hai ca Mac và các bài thử làm đúng phiếu (theo phương án A chủ quán đã chọn). Tôi không tìm được lỗi nào trong mã. Bản soát không đạt vì giấy tờ vẫn còn sai. Một chỗ sai đáng kể: lời khuyên mới thay cho lời khuyên bị bác ở vòng 1 lại mắc đúng cái sai lượt Mac 1 đã chứng minh. Mọi chỗ cần sửa đều nằm trong `viec/IOS-7/**`, không cần thêm lượt Mac.

**Kiểm lại 4 lỗi vòng 1:**
- **Lỗi 1 (kế hoạch còn ghi cách kiểm A3 cũ):** sửa phần lớn. Đã thêm khung "SỬA SAU LƯỢT MAC 1" ở `ke_hoach.md:7-13` và gạch các dòng 27, 32, 52, 60, 70. Vẫn còn sót vài dòng cũ (xem LỖI 2).
- **Lỗi 2 (nói quá "A1–A3 trên iPhone ảo"):** đã sửa ở `trang_thai.md:107-109`.
- **Lỗi 3 (Phát hiện 1 khuyên "dùng cùng cách A3"):** đã bỏ lời khuyên đó, nhưng giờ trỏ sang Phát hiện 8, mà Phát hiện 8 sai cùng kiểu (LỖI 1).
- **Lỗi 4 (chú thích Swift không có căn cứ):** không sửa mã, đã ghi "CHƯA KIỂM" ở Phát hiện 6. Xếp vào NGHI NGỜ.

**LỖI TÌM ĐƯỢC:**
1. `viec/IOS-7/trang_thai.md:230-232` (Phát hiện 8), được `:51-52` (Phát hiện 1) trỏ tới — K1/K4.
   - Lời khuyên cho phiếu sau: "ở đầu luuTep, nếu `choTep != nil` mà `man.presentedViewController == nil` (bảng đã rời màn) → nhả chỗ cũ (HUY) rồi làm tiếp".
   - Lượt Mac 1 đã chứng minh trên iOS 26 rằng khoảng 2,8 giây sau lệnh `present`, `presentedViewController` vẫn chưa là bảng (`log_trang_thu.txt` của 4aa2f59, dòng 57816 và 58241, tôi đã đọc lại).
   - Vậy nếu khách bấm "Lưu" hai lần trong khoảng đó, cách này sẽ: nhả chỗ của bảng đang hiện, xoá tệp của bảng đó (`xoaTepTam`), rồi mở bảng thứ hai (sẽ hỏng). Kết quả là bảng hiện ra mà tệp đã mất — đúng lỗi IOS-6 Câu hỏi 3.
   - Hiện nay bấm hai lần đã được chặn đúng nhờ `choTep == nil` (`TQDKhung.swift:152`). Lời khuyên này sẽ phá cái chặn đó.
2. `viec/IOS-7/ke_hoach.md` còn sót các dòng cũ chưa ghi "ĐÃ BỎ" — K1 (lỗi 1 sửa chưa hết):
   - `:56` ghi thu_IOS6 "`xoaTepTam` đúng 4 chỗ → 5". Chỗ thứ 5 thuộc nhánh A3 đã bỏ; thực tế vẫn 4 chỗ (`thu_IOS6.js:107-108`). Cũng dòng này nói phải sửa "dòng ca C1 nguyên văn ở :281", nhưng thực tế không sửa: `thu_IOS6.js:283` dùng `md.includes` nên dòng mới vẫn khớp.
   - `:61-63` ghi "C3 lượt Mac (tối đa 2)… lượt 2 nop", trong khi thực tế là 3 lượt do chủ quán cho.
   - `:64` ghi "được đỏ: ô ảnh N 1320", trong khi ảnh hỏng thực tế là 1206 (3_mon).
   - `:79-80` ghi "A3 trả LOI khi UIKit hoãn trình bày — chưa chắc (Phát hiện 2…)". Đây là nói về phép kiểm đã bỏ, và Phát hiện 2 trong trang_thai nói chuyện khác (hàm báo chạy lúc bảng đang đóng dở).
3. `viec/IOS-7/trang_thai.md:74` — K1.
   - Bằng chứng lượt 1 dẫn tới ảnh `so_anh/mac/c12_chia_se.png`. Thư mục này là chỗ chép tạm, bị bỏ qua khi commit (`.gitignore`: `viec/*/so_anh/mac/`) và bị ghi đè mỗi lượt.
   - Tôi so mã băm: tệp đang có ở đó (d4ce53…) trùng ảnh lượt 2 (e78a89b), không phải lượt 1. Ảnh đó KHÔNG có `{"loi":"LOI"}`.
   - Ảnh đúng nằm trên nhánh `ket-qua-mac`: `ket_qua/viec/IOS-7/4aa2f594…/c12_chia_se.png`. Tôi đã mở xem: bảng "tuquyduong-du-lieu-thu · JSON", nút Save to Files, trang ghi `#30 → {"loi":"LOI"}` — đúng như trang_thai mô tả, chỉ sai đường dẫn.
4. `viec/IOS-7/trang_thai.md:61` — K1, rất nhẹ. Ghi lượt 1 "đẩy ~10:05 UTC", nhưng commit 4aa2f59 lúc 09:58:52 và tom_tat ghi 09:59 UTC (`luot1/tom_tat.md:1`).

**NGHI NGỜ:**
1. `TQDKhung.swift:160`: chú thích "iOS 13+ gọi hàm báo cả khi khách huỷ một lựa chọn bên trong" chưa có căn cứ. Đã ghi CHƯA KIỂM ở Phát hiện 6; sửa thì đổi băm, cần thêm lượt Mac.
2. Câu hỏi 1, `trang_thai.md:85-86`, nói "guard `man.presentedViewController == nil` đã loại trường hợp có màn khác che". Cũng theo phát hiện iOS 26 ở trên, guard này (`:152` cho luuTep, `:85` cho moBangVi) không thấy một bảng KHÁC đang trên đường hiện:
   - Ví dụ: khách bấm thẻ Ví rồi bấm Lưu tệp trong vòng khoảng 3 giây → guard cho qua → mở bảng Chia sẻ hỏng → `choTep` kẹt tới khi tắt App.
   - Rủi ro thấp, nhưng lý lẽ "rất hiếm" trong Câu hỏi 1 dựa trên một điều kiện yếu hơn câu chữ nói.
3. Vế `loi == nil` khi ứng dụng chia sẻ ngoài (Zalo, Messenger) huỷ kèm lỗi; hoạt động báo xong mà bảng còn mở (ví dụ AirDrop); hàm báo chạy lúc bảng đang đóng dở (bỏ qua rồi kẹt). Đã ghi ở Phát hiện 2, 7, 8; đều CHƯA KIỂM.
4. `ke_hoach.md:72` nói NSLog "không in khi present hỏng". Chưa có bằng chứng UIKit bỏ khối hoàn tất khi mở bảng hỏng.
5. Phiếu C3 chỉ cho 2 lượt Mac; đã dùng 3. Câu trả lời của chủ quán (`trang_thai.md:94`) do chính máy chép vào trong commit `[mac]` e78a89b — từ kho này tôi không đối chiếu được.
6. B2: `SO_CHAN ≥ 1` cộng chung cả ba gói. Lượt 2 thực tế mỗi gói 1 lời bị chặn (tôi đọc `nhat_ky_goi_thu.jsonl` của e78a89b), nhưng bộ chấm không đòi từng gói (Phát hiện 9).

**Trả lời 8 mục soát:**
1. **K3 — bài thử có giá trị:**
   - `node cong_cu/thu_IOS7.js`: 16 đạt · 0 hỏng. Trên cây gốc f3d7435: 2 đạt · 14 hỏng, trùng `bang_chung_do.txt:5-21`.
   - Đột biến tay: 15 bị bắt · 0 lọt; bản đối chứng xanh.
   - Bài có kiểm sự VẮNG MẶT mẫu nguy hiểm: không xoá / không trả lời trước câu bỏ qua (`thu_IOS7.js:34-36`); không còn câu nào sau `present`, không có `presentedViewController !==` hay `isBeingPresented` (`:47`).
   - B1 và B2 được chạy thật bằng bash với nhật ký giả (`:73-80`, `:88-101`).
   - Tôi cũng chạy thu_IOS1, 2, 4, 5, 6 trên cây gốc, có `.git` trỏ kho thật: đều đỏ đúng ô như `bang_chung_do.txt:37-41`.
   - Chỗ yếu: hành vi lúc chạy của A1/A2 không có bài thử nào, kể cả trên Mac. Chống viết đối phó nhờ khoá băm `thu_IOS5.js:184-195`.
2. **K4 — đường song song:**
   - 2 chỗ mở bảng (`TQDKhung.swift:91`, `:172`), 2 chỗ báo đóng (`:94`, `:162`), 2 guard dựa `presentedViewController == nil` (`:85`, `:152`).
   - Chưa xử lý: `moBangVi` kẹt `choVi` (Phát hiện 1); 2 guard nói ở NGHI NGỜ 2; lời khuyên Phát hiện 8 sai (LỖI 1).
3. **K5 — chặn nhầm:**
   - Đóng bằng X → HUY; xong → `da_chia_se`; huỷ bên trong không kèm lỗi → bỏ qua; `vc` đã giải phóng → dọn (`:163`, `:167`).
   - Bấm hai lần → LOI nhờ `choTep` (đúng). Các luồng có thể sai: NGHI NGỜ 2 và 3.
   - B1/B2 không chặn nhầm: lượt 2 ra 30b ✓ (`luot2/tom_tat.md:114`), D C1 ✓ (`:112-113`).
4. **K1 — khẳng định không căn cứ:** LỖI 1–4 ở trên. Các dẫn chứng còn lại tôi đều đối chiếu được:
   - nhật ký lượt 1 dòng 57816 / 58241;
   - 3 bản tom_tat trùng byte nhánh `ket-qua-mac` (lượt 1 tôi so bằng `diff`; lượt 2, 3 qua `cong_mac`);
   - `viec/IOS-6/dot_bien_tay.js:23,33`;
   - `tao_goi_thu.js:24-25`.
5. **Đường tiền:** không. `luuTep` chỉ ghi nội dung App web gửi vào tệp tạm.
6. **P1 — gói web:** không đụng `www/`, `ios/App/App/public` hay gói web. Tệp đổi đều nằm trong Phạm vi (`git diff --name-only 79189a9^ HEAD`).
7. **Nghiệm thu:** xem dòng NGHIỆM THU bên dưới.
8. **Đơn giản:**
   - `thu_IOS6.js:113-120` khoá lại nguyên thân hàm báo, trùng với thu_IOS7 A1/A2 → mỗi lần sửa phải sửa hai bài. Gọn hơn: để thu_IOS7 giữ phần này.
   - `thu_IOS7.js:58-61` so băm `hop_dong_v2.js`, trùng `thu_IOS5.js:188` → có thể bỏ.
   - `TQDKhung.swift:170-171` chú thích mang lịch sử ("chủ quán chọn phương án A 10.12") → nên để trong trang_thai, sửa khi có lượt Mac sau.
   - `ke_hoach.md`: khung ĐÃ BỎ ở trên cùng cộng gạch rải rác khó đọc. Gọn hơn: viết lại mục A và C theo bản cuối, đoạn cũ dồn xuống một mục "Đã bỏ".

NGHIỆM THU: 11/11 mục có bằng chứng · mục thiếu: không có (C5 chỉ còn báo cáo 7 mục, ghi sau bản soát này)
- A1 ✓ chỉ bằng đọc mã — `TQDKhung.swift:162-163`; `thu_IOS7.js:26-36`.
- A2 ✓ chỉ bằng đọc mã — `TQDKhung.swift:164-167`; `thu_IOS7.js:39-40`.
- A3 ✓ theo phương án A thay chữ phiếu — `TQDKhung.swift:172`; `thu_IOS7.js:44-49`; `luot2/tom_tat.md:114-116`, `:143`.
- A4 ✓ — `thu_IOS7.js:52-61`; `luot2/tom_tat.md:140-142`.
- B1 ✓ — `ci/mac_dung.sh:163-164`; `thu_IOS7.js:64-80`; `luot2/tom_tat.md:114`.
- B2 ✓ — `ci/mac_dung.sh:371-374`; `thu_IOS7.js:83-101`; `luot2/tom_tat.md:112-113`.
- C1 ✓ — 16/16; trên gốc 2 đạt · 14 hỏng (tôi chạy lại).
- C2 ✓ — 15 bị bắt · 0 lọt; đủ 5 đột biến phiếu đòi (`dot_bien_tay.js:15-19`).
- C3 ✓ — 3 commit `[mac]` (4aa2f59, e78a89b, ddbd114). Giữa e78a89b và ddbd114 chỉ đổi `viec/IOS-7`. Danh sách lượt Mac trong thu_IOS1–5 đã cập nhật.
- C4 ✓ — `npm test` 30 đạt · 1 hỏng, chỉ thu_IOS3 (E1b + ô ảnh N 1206 3_mon). Cổng `tinh` ĐẠT. Cổng `chay` đỏ 3 lý do, cả 3 từ thu_IOS3. `HEAD ĐÃ KIỂM: 487873b`; các commit sau chỉ đổi `viec/IOS-7`. Nhánh trên GitHub trùng HEAD (7d3f827).
- C5 ✓ một phần — có Giai đoạn A, B, C trong trang_thai; báo cáo 7 mục + "Ảnh hưởng tới POS / App KH: không" ghi sau bản soát này.

CHƯA SOÁT ĐƯỢC:
- Hành vi thật của hàm báo trên iPhone (huỷ bên trong, Zalo huỷ kèm lỗi, AirDrop, đóng dở) — iPhone ảo không bấm được bảng, ở đây không có máy thật.
- Swift chỉ dịch được trên Mac; tôi tin bước xcodebuild ✓ của lượt 2 và lượt 3 cùng khoá băm.
- Không xem được giờ đẩy từng commit (người gác chặn `git reflog`), nên không kiểm được "không đẩy khi lượt Mac đang chạy". Các commit 3177b3e…6272153 được tạo lúc 12:44, trong lúc lượt 3 đang chạy; chưa rõ có đẩy lúc đó không.
- Không đối chiếu được câu trả lời của chủ quán ngoài lời chép trong trang_thai.
- Không chạy riêng `--day-du`; cổng `chay` đã chạy nó và chỉ đỏ ở thu_IOS3.
- Không kiểm câu chú thích `thu_IOS4.js:194` ("giữ lại thì bài XANH trên gốc").

BÀI HỌC:
- NGUYÊN TẮC (KHUON_LOI): trên iOS 26, khoảng 3 giây sau `present` thì `presentedViewController` không cho biết bảng có đang mở không — cấm dùng nó làm dấu "bảng đã rời màn / không có bảng nào". Trạng thái "đang mở" lấy từ cờ của chính khung (`choTep`, `choVi`), chỉ nhả ở hàm báo đóng bảng.
- NGUYÊN TẮC: khi thay một lời khuyên đã bị bác, soát lời khuyên mới bằng đúng bằng chứng đã bác lời cũ.
- KHOÁ (đề xuất cho tu_chay — ngoài Phạm vi): cổng đỏ khi `trang_thai.md` / `ke_hoach.md` dẫn `so_anh/mac/`. Bằng chứng phải dẫn tới `ket_qua/<nhánh>/<sha>/…` hoặc tệp đã commit.
- NGUYÊN TẮC: đổi phương án thì sửa cả các con số trong kế hoạch (số chỗ `xoaTepTam`, số lượt Mac, cỡ ảnh được phép hỏng), không chỉ đoạn mã.
```

## Vòng sửa 2 (theo /ra-soat vòng 2) — 10.12 — chỉ đổi `viec/IOS-7/**` (ke_hoach.md, trang_thai.md), không cần lượt Mac
- LỖI 1: Phát hiện 8 — gạch hướng "`choTep != nil` mà `presentedViewController == nil` thì nhả chỗ", ghi lý do sai (iOS 26 gắn bảng trễ → phá chặn bấm hai
  lần) + nguyên tắc "trạng thái bảng chỉ lấy từ cờ của khung"; không còn đề xuất hướng chưa kiểm. Phát hiện 1 thôi trỏ hướng đó.
- LỖI 2: ke_hoach — dòng thu_IOS6 (xoaTepTam vẫn 4; ca C1 không cần sửa), C3 (3 lượt do chủ quán cho, sha từng lượt), C4 (ảnh hỏng thực tế 1206 3_mon),
  dòng soát kế hoạch "A3 hoãn trình bày — chưa chắc" (→ đã chứng minh có, A3 ĐÃ BỎ); thêm NGHI NGỜ 4 (NSLog "không in khi present hỏng" = CHƯA KIỂM).
- LỖI 3: bằng chứng ảnh lượt 1 trỏ `origin/ket-qua-mac:ket_qua/viec/IOS-7/4aa2f594…/c12_chia_se.png` (sha256 7a11e6cc… — tôi so: KHÁC tệp ở `so_anh/mac/`
  d4ce5334…, đúng như người soát nói).
- LỖI 4: giờ lượt 1 sửa thành commit 09:58:52 UTC (`git log -1 --format=%ci 4aa2f59`).
- NGHI NGỜ 2 → Phát hiện 10. Các ý "đơn giản" (thu_IOS6 khoá trùng, so băm trùng, chú thích lịch sử Swift, viết lại ke_hoach): không làm — đổi tệp đã kiểm /
  đã chạy Mac, lợi nhỏ; ke_hoach giữ dạng gạch để còn dấu vết đổi phương án.

## Phát hiện (tiếp — từ /ra-soat vòng 2)
10. Câu hỏi 1 (dòng "rất hiếm — guard `man.presentedViewController == nil` trước đó đã loại trường hợp có màn khác che") nói mạnh hơn mã: trên iOS 26 guard
    `TQDKhung.swift:152` (luuTep) và `:85` (moBangVi) KHÔNG thấy một bảng khác đang trên đường hiện (~3 giây) → khách bấm thẻ Ví rồi Lưu tệp ngay → guard cho
    qua → bảng Chia sẻ có thể không hiện → `choTep` kẹt tới khi tắt App (rủi ro phương án A chủ quán đã nhận, nhưng xác suất cao hơn chữ "rất hiếm"). Không sửa
    lời Câu hỏi (chủ quán đã trả lời trên chữ đó) — ghi ở đây để chủ quán / chat biết khi mở phiếu sau. CHƯA KIỂM.
