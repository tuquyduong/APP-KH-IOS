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
| (phương án A) KHÔNG kiểm đồng bộ sau present | VS-kiem-dong-bo-sau-present |
| giữ choTep TRƯỚC present | VS-choTep-sau-present |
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

## Lượt Mac 1/2 (4aa2f59, `IOS-7 [mac] goi`) — 10.12 09:59 UTC — HỎNG 2 ca (V2 30, V2 12 tệp tạm), còn lại ĐẠT (tổng 1921 s)
- Bản chép: `viec/IOS-7/so_anh/luot1/tom_tat.md` (job success, mã thoát script 1).
- ĐẠT: xcodebuild 68 s (Swift mới dịch được), A4, mọi ca D (1a–12c, 3, 4, 5, 6, 7) — **B2 ✓: "lời gọi goiSanSang bị chặn: 3", ca D C1 ✓**;
  **B1 ✓: "V2 30b bảng Chia sẻ đã hiện (nhật ký khung: 1 dòng)"**; V2 1–16, 20–29, 31, 32 ✓; ảnh khác băm; không token trong nhật ký.
- HỎNG: V2 30 `{"loi":"LOI"}` và "V2 12 tệp tạm không nằm ĐÚNG ở tmp/tqd_chia_se" (tệp tạm lúc bảng mở: '').
- Nguyên nhân (đọc nhật ký, không đoán): **iOS 26 trình bày bảng Chia sẻ KHÔNG đồng bộ** — `log_trang_thu.txt` dòng 57816 (10:27:56.717)
  `_UIActivityViewControllerPresentationController: initialized with presentedVC:<UIActivityViewController…> presentingVC:(null)`, rồi nạp cảnh từ xa
  (`Install main view:<SHSheetRemoteSceneViewController…>` 57.271) và tới 57:59.491 mới `activityViewControllerDidAppear` + `TQDKhung: bảng Chia sẻ đã hiện`.
  Phép kiểm A3 "ngay sau present `man.presentedViewController !== vc`" chạy lúc bảng chưa gắn → coi là "present không nhận" → xoá tệp, trả LOI,
  trong khi bảng VẪN HIỆN (ảnh `so_anh/mac/c12_chia_se.png`: bảng "tuquyduong-du-lieu-thu · JSON", nút Save to Files, trang ghi `#30 → {"loi":"LOI"}`).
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
- **A1–A3 trên iPhone ảo:** V2 30 → `TREO_50S` (bảng mở, KHÔNG còn LOI oan); **tệp tạm lúc bảng mở: 'tuquyduong-du-lieu-thu.json'**; sau tắt + mở lại App: ''.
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
