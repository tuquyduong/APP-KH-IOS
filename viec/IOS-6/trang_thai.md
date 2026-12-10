# IOS-6 — trạng thái

## Bước 1 — đối chiếu bản chụp (09.12)
- Nhánh: `viec/IOS-6`. `git status --short`: sạch (không tệp đang sửa dở).
- `git fetch origin viec/IOS-6` → HEAD `47fbd6c` · FETCH_HEAD `47fbd6c` (bằng nhau — không kéo).
- `git log --oneline -3`:
```
47fbd6c PHIEU: IOS-6
355d718 IOS-5: trang_thai — Câu hỏi 5 (hết 3 vòng sửa), cổng cuối, báo cáo 7 mục, Bài học, HEAD ĐÃ KIỂM
a304c5c IOS-5 ra-soat 3: trang_thai — báo cáo soát vòng 3 chép nguyên, sửa vòng 3, Câu hỏi 3 bỏ phương án B, Câu hỏi 4 (src/api.js), Phát hiện 23–27
```
- Có commit `PHIEU: IOS-6` (47fbd6c) → mốc cổng tự động.

## Giai đoạn A — 09.12 09:42 (Linux xong, chờ lượt Mac)
- Gỡ `@capacitor/filesystem` + `@capacitor/share`: package.json, package-lock.json (sửa bằng node — `npm uninstall` bị người gác chặn [NPM-LENH]; `npm ci` chạy được),
  `npx cap sync ios` sinh lại `CapApp-SPM/Package.swift` (5 plugin), `ci/cai_capacitor.sh` 8 gói, bộ kiểm `K-PLUGIN đúng 8 gói` + dòng mới `K-PLUGIN cấm …`.
- Khung tự làm `TQDKhung.luuTep` (hàm 12): mẫu tên đúng chữ phiếu, ≤ 2 MB byte UTF-8, tệp tạm `tmp/tqd_chia_se` (không Library/NoCloud), xoá trước khi ghi,
  khi bảng đóng và lúc mở App; một lúc một bảng; mọi lỗi trả `{loi:'LOI'}` / `{loi:'HUY'}` bằng resolve.
- PrivacyInfo bỏ FileTimestamp (`NSPrivacyAccessedAPITypes` rỗng) — bài thử quét lúc chạy: không mã Swift / ObjC nào của khung + plugin còn lại dùng API ngày tệp.
- Bài thử xanh trên Linux: `thu_IOS6` A1–A4 (47/47 cả bài), thu_IOS1 B1/B7, thu_IOS3 D3, thu_IOS5 A1. Còn chờ Mac: ca A4 trên iPhone ảo (27, 28, 32, 30 + tệp tạm,
  gói Swift đã tải không còn ion-ios-filesystem).

## Giai đoạn B — 09.12 09:42
- `TQDKhung.xinDanhGia()` (hàm 15): đúng nguyên văn phiếu — `Task { @MainActor }`, cảnh `foregroundActive`, iOS 16+ `AppStore.requestReview(in:)`, iOS 15
  `SKStoreReviewController`; không cảnh → `{ok:false, ly_do:'KHONG_CO_CANH'}`. Info.plist / entitlements không đổi byte.
- Bài thử xanh: thu_IOS6 B1, B2. Mac: lệnh 31 (ảnh c15) chạy TRƯỚC các hộp hỏi quyền.

## Giai đoạn C — 09.12 09:42
- C1: `tao_goi_thu.js` chế độ `0` thay `Plugins.TQDKhung.goiSanSang` ở đầu `<head>` → lời gọi của chính App web không tới khung; chỉ THU2, NEN, TAT là `0`, GOC đổi
  thành `1`. Mac chấm thêm ca `C1` (dòng `dau` mang `"chan":true`).
- C2: khung ghi nhật ký lúc trang bắt đầu nạp / nạp xong (KVO) và lúc nhận goiSanSang; trang gói thử gửi `nhat_ky` có mốc giờ (dau, co_T, thongTin, goi_goiSanSang);
  Mac giữ `log_1c.txt`, `nhat_ky_goi_thu.jsonl`, nhật ký khung 90 phút. KHÔNG đổi 10 giây, thân `hetGio` trùng gốc (bài thử so).
- C3: một hằng `HAN_CHO_S = 50` ở trang thử; `mac_dung.sh` đọc chính hằng đó, chờ HAN + 10 cho MỌI lệnh; bộ chấm chấm MỌI id (1–16, 20–32), treo chỉ nhận ở 6, 16, 29, 30.
- C4: trang thử xoá màn mỗi lệnh; bộ chấm đòi 8 ảnh lệnh khác băm từng đôi.
- `npm test`: 24 đạt · 6 hỏng — còn đỏ: B2 testflight.yml (được phép) + cổng Mac thu_IOS1/2/3/4/5 (tệp đổi → cần lượt Mac mới; C5 ghi băm sau lượt ĐẠT).
- Tiếp: lượt `[mac] goi` (lượt 1/3).

## Lượt Mac 1/3 (fd1b32b, `[mac] goi`) — 09.12 ~09:50 — BỊ HUỶ giữa chừng (lỗi của máy)
- `ket_qua_job.txt`: `cancelled`. Đã chạy được: npm ci ✓, gói web ✓, cap sync ✓, **xcodebuild ✓ (71 s — Swift mới dịch được: luuTep, xinDanhGia, KVO)**,
  `Gói Swift đã tải: capacitor-swift-pm ion-ios-geolocation` → **✓ A4 không còn ion-ios-filesystem, packageClassList không FilesystemPlugin / SharePlugin**, bật iPhone ảo ✓.
- Nguyên nhân: `.github/workflows/mac.yml` có `concurrency: cancel-in-progress: true` theo nhánh — máy đẩy thêm 2 commit (bang_chung_do, dot_bien_tay; không `[mac]`)
  khi lượt đang chạy → GitHub huỷ lượt cũ (job mới bị bỏ qua vì không `[mac]`). Mất 1 lượt. Từ giờ: KHÔNG đẩy gì lên `viec/IOS-6` khi lượt Mac chưa có kết quả.
- Lượt 2/3 = `[mac] goi` lại (cùng tệp). Lượt 3/3 = `[mac] nop`. Hết lượt dự phòng → nếu lượt 2 HỎNG ca nào thì ghi Câu hỏi, không tự đẩy thêm.
- Ước thời gian lượt goi: IOS-5 2140 s; IOS-6 thêm ~105 s ở trang thử (6/16/29 treo 50 s thay 25 s, 30, 31) → ~37–38 phút + ~3 phút chuẩn bị < 45 phút hạn job.

## Lượt Mac 2/3 (31e965e, `[mac] goi`) — 09.12 09:53 UTC — HỎNG 2 ca (V2 28, 32), còn lại ĐẠT
- Bản chép: `viec/IOS-6/so_anh/luot2/tom_tat.md`. Tổng 2296 s (~38 phút).
- ĐẠT: xcodebuild (64 s), A4 (chỉ còn capacitor-swift-pm, ion-ios-geolocation), mọi ca D kể cả ca IOS-5 từng hỏng (1c, 2b, 2c, 2e, 8a–8d, 9b, 11c, 12b);
  C1 (3 dòng `dau` "chan": true của THU2 / NEN / TAT, lời gọi goiSanSang của App web bị chặn); tệp tạm có lúc bảng mở, mất sau khi mở lại App;
  V2 1–16, 20–27, 29, 30 (TREO_50S), 31 `{ok:true}`; ảnh từng lệnh khác băm; không token trong nhật ký.
- Ca D 1c (Phát hiện 5): nhật ký trang THU1 = "dau co_T thongTin goi_goiSanSang goi_goiSanSang" → gói có báo; lỗi 1c của IOS-5 không tái hiện.
- HỎNG V2 28 (2 MB + 1 byte) và 32 (700 000 "ệ"): `KHONG_TRA_LOI_60S`. Nguyên nhân (lỗi của công cụ thử, không phải khung): trang thử hỏi lệnh mỗi 0,7 giây,
  máy Mac còn đang ghi tệp lệnh ~2 MB → POS giả (`cong_cu/pos_gia.js` /thu/lenh) đọc nửa tệp rồi XOÁ luôn → trang nhận JSON hỏng, lệnh mất
  (pos_gia_thu.log không có dòng BAO id 28 / 32). Sửa: POS giả chỉ trả + xoá khi đọc được JSON đủ (4fc2642); ca thử chạy thật đỏ trên gốc (c8f7409);
  đột biến `VS-pos-gia-tra-nua-tep` bị bắt (22 bị bắt · 0 lọt).
- Lượt 3/3 = `[mac] goi` lại để chứng minh 28 / 32. Lượt `[mac] nop` (phiếu D3) không còn lượt → ghi `## Câu hỏi` sau khi lượt 3 có kết quả.
- 09.12: đẩy lượt 3/3 `[mac] goi`. Trước khi đẩy: thu_IOS6 48 đạt · 0 hỏng; npm test 24 đạt · 6 hỏng — 6 ô đỏ là B2 testflight.yml (phiếu cho phép) + cổng
  băm Mac của thu_IOS1–5 (tệp khung đổi so với lượt Mac cũ — C5 cập nhật SAU lượt ĐẠT). KHÔNG đẩy gì tới khi lượt 3 có kết quả.

## Lượt Mac 3/3 (d7f2d82, `[mac] goi`) — 09.12 10:37 UTC — ĐẠT (tổng 2015 s)
- Bản chép: `viec/IOS-6/so_anh/luot3/tom_tat.md` (dòng cuối "- Tổng: 2015 s · ĐẠT").
- V2 28 (2 MB + 1 byte) và 32 (700 000 "ệ") → `{"loi":"LOI"}` ✓ — sửa POS giả đúng chỗ. Mọi ca khác giữ ĐẠT: D 1c, 2b, 2c, 2e, 8a–8d, 9b, 11c, 12b, D C1;
  V2 30 bảng Chia sẻ (TREO_50S, ảnh c12), V2 31 `{ok:true}` (ảnh c15); A4 chỉ còn capacitor-swift-pm, ion-ios-geolocation.

## Giai đoạn C5 — 09.12 (sau lượt Mac 3)
- thu_IOS1 / thu_IOS2 / thu_IOS3: danh sách lượt Mac = IOS-6 lượt 3 (d7f2d82); bỏ IOS-5 lượt 1/2 và IOS-6 lượt 2 (băm khác — ghi lý do ở chú thích).
- thu_IOS5 B-KHOA: băm mới từ d7f2d82 + thêm `cong_cu/tao_goi_thu.js`, `cong_cu/pos_gia.js` (cùng tạo kết luận trên Mac — chặt hơn).
- Bằng chứng đỏ trên gốc chạy lại cho 4 bài sửa, thêm `SỐ CA cong_cu/thu_IOS2.js: 32` (bang_chung_do.txt).
- `npm test` sau C5: 27 đạt · 3 hỏng — thu_IOS1, 2, 5, 6 XANH. Còn ĐỎ:
  - B2 testflight.yml (phiếu D4 cho phép);
  - thu_IOS3: cổng Mac thiếu ca `- ✓ C3 ban nop` + 12 ca `- ✓ N ảnh …`; C3b "chưa lượt nào có - ✓ C3"; E1b (phiếu D4 cho phép riêng E1b);
  - thu_IOS4 A5 "lượt Mac nop … 1dd10f3: tệp đã chạy Mac khác tệp hiện tại".
  Hai ô thu_IOS3 (cổng Mac + C3b) và thu_IOS4 A5 CHỈ hết khi có lượt `[mac] nop` trên tệp hiện tại → Câu hỏi 1.

## Lượt Mac 4 (fb3db22, `[mac] nop` — chủ quán duyệt 10.12) — 10.12 04:33 UTC — job success, tom_tat "HỎNG" chỉ ở ảnh 1320 (tổng 2451 s)
- Bản chép: `viec/IOS-6/so_anh/luot4/tom_tat.md`.
- ĐẠT: xcodebuild (60 s), A4, **C3 bản nộp không ký + kiểm (đạt) + 6 bản hỏng (64 s)**; PrivacyInfo trong App (khung + Capacitor + Cordova); 6 ảnh 1206x2622 ✓;
  ảnh 1320x2868 1_trang_chu ✓.
- HỎNG: ảnh 1320x2868 2_menu, 3_mon, 4_trac_nghiem (`simctl launch hỏng 10 lần` — lệnh mở App bị giết vì quá hạn, cả sau khi tắt + mở lại App), 5_ke_hoach,
  6_tai_khoan (bỏ qua — sắp hết 45 phút). Cùng App, cùng gói web vừa chụp đủ 6 ảnh 1206 và ảnh 1320 đầu → iPhone ảo treo, không do mã IOS-6 (dấu hiệu
  giống IOS-4 C2b) — Phát hiện 7.
- Sau khi thêm lượt 4 vào thu_IOS3 / thu_IOS4: `npm test` 28 đạt · 2 hỏng — thu_IOS4 XANH (A5), thu_IOS3 C3b XANH. Còn đỏ: B2 testflight.yml (phiếu cho phép);
  thu_IOS3 E1b (phiếu cho phép) + ô cổng Mac "A1/A2/A4/C3/E" CHỈ vì 5 ca `N ảnh 1320x2868 …` chưa lần nào ✓ (ảnh App Store) → Câu hỏi 2.

## Câu hỏi
2. **Ô cổng Mac của thu_IOS3 còn đỏ chỉ vì 5 ảnh App Store cỡ 1320 (không chặn việc khác).** Phiếu D4 cho thu_IOS3 E1b (ảnh App Store — chụp lại ở việc sau)
   được đỏ; ô cổng Mac cùng bài cũng đòi 12 ca "N ảnh" và đỏ vì cùng 5 ảnh đó (iPhone ảo treo khi mở App, lượt 4). Phần C3 (bản nộp) của ô này đã ✓.
   Máy KHÔNG nới bộ kiểm, KHÔNG đẩy thêm `[mac]` (chủ quán duyệt đúng 1 lượt).
   **Đề xuất:** coi 5 ca ảnh này cùng nhóm E1b — chụp lại ở việc ảnh App Store sau (một lượt `[mac] nop` mới chụp đủ 12 ảnh sẽ làm cả hai ô xanh).
   Phương án khác: cho thêm 1 lượt `[mac] nop` ngay trong IOS-6.
1. **Xin thêm 1 lượt `[mac] nop` (chặn D3 / D4).** — ĐÃ TRẢ LỜI (đồng ý, xem cuối mục), lượt 4 đã chạy. Phiếu D3 cho 3 lượt: goi, nop, dự phòng. Máy đã dùng cả 3 cho `goi`:
   - lượt 1 bị huỷ do CHÍNH máy đẩy thêm commit khi lượt đang chạy (lỗi của máy, không phải GitHub thiếu máy → phiếu tính là đã dùng);
   - lượt 2 hỏng 2 ca vì POS giả đọc nửa tệp lệnh (lỗi công cụ thử, đã sửa);
   - lượt 3 ĐẠT trọn.
   Còn thiếu lượt `nop` (bản nộp không ký, 8 gói) → thu_IOS3 (cổng Mac: C3 + 12 ảnh N; C3b) và thu_IOS4 A5 còn đỏ. Không có lượt này thì không chứng minh được
   bản nộp đúng sau khi bỏ 2 plugin.
   **Đề xuất:** chủ quán cho máy thêm đúng 1 lượt `[mac] nop` (máy đẩy một commit chỉ sửa `trang_thai.md`, dòng đầu `IOS-6 [mac] nop`, ~10–15 phút Mac),
   rồi máy chép tom_tat vào `viec/IOS-6/so_anh/luot4/`, thêm lượt đó vào danh sách Mac của thu_IOS3 / thu_IOS4, chạy lại kiểm, ra-soat, báo cáo.
   Phương án khác: chat tự đẩy `[mac] nop` trên nhánh này rồi báo máy SHA.
   Trong lúc chờ: máy KHÔNG đẩy `[mac]` nào nữa, dừng ở đây (các bước ra-soat / báo cáo cần kết quả lượt nop mới đủ).
   **Sự cố (lỗi của máy):** commit 43da088 ghi câu hỏi này có chữ "[mac] nop" ngay trong dòng đầu → workflow (`contains(message, '[mac]')`) khởi động
   một lượt Mac ngoài phép. Máy huỷ ngay bằng commit này (không có chữ đó; `cancel-in-progress` huỷ lượt đang chạy) — mất vài phút Mac. Kết quả lượt bị huỷ
   (nếu nhánh ket-qua-mac có) KHÔNG dùng. Bài học: dòng đầu commit không bao giờ nhắc chữ mở ngoặc-mac-đóng ngoặc trừ khi cố ý chạy.
   Xác nhận (ket-qua-mac, 43da088, 11:16 UTC): `ket_qua_job.txt` = `cancelled`, chỉ chạy tới "✓ npm ci (2 s)" — không dựng, không dùng kết quả.
   **Trả lời (chủ quán, 10.12):** "Đồng ý thêm đúng 1 lượt [mac] nop như Câu hỏi 1. Xong thì ra-soat và báo cáo." → máy đẩy lượt 4 = `[mac] nop` (commit này),
   không đẩy gì thêm tới khi có kết quả.

## Câu hỏi (thêm sau /ra-soat vòng 1 — xem mục "Vòng sửa 1" ở cuối tệp)
3. **Bảng Chia sẻ (luuTep) có thể trả "HUY" và xoá tệp khi bảng CHƯA đóng — cần sửa Swift + kịch bản Mac → cần lượt Mac mới (chặn A2 / D4).**
   Kể lại: trên iOS 13+, khách bấm Mail / "Lưu vào Tệp" rồi Huỷ thì bảng Chia sẻ VẪN MỞ nhưng iOS vẫn gọi hàm báo (`activityType` có, `completed` = false).
   Khung hiện coi lần báo đó là "bảng đóng" (TQDKhung.swift:160-165): xoá tệp tạm, trả `HUY` cho App web → khách chọn tiếp "Lưu vào Tệp" trong cùng bảng thì
   tệp đã mất. iPhone ảo không bấm được bảng nên chưa thử được — hành vi này theo tài liệu / kinh nghiệm, chưa có bằng chứng trên máy thật.
   Cùng gốc: (lỗi 2) chưa có phép kiểm máy nào chứng minh bảng thật sự HIỆN — ca 30 chỉ nhận "treo 50 s"; (lỗi 4) ca Mac C1 chấm cờ do chính gói thử tự khai;
   (nghi ngờ) `present` hỏng mà không báo → `choTep` kẹt tới khi tắt App.
   **Đề xuất (ít dòng, an toàn):**
   - Swift: trong hàm báo, nếu `activityType != nil && !completed` VÀ bảng còn trên màn (`vc.presentingViewController != nil`) → bỏ qua, chờ lần báo khi đóng;
     `man.present(vc, animated: true) { NSLog("TQDKhung: bảng Chia sẻ đã hiện") }`; nếu sau `present` mà `man.presentedViewController !== vc` → xoá tệp, nhả chỗ, trả LOI.
   - ci/mac_dung.sh: ca 30 đòi thêm dòng "bảng Chia sẻ đã hiện" trong nhật ký hệ thống; ca C1 chấm SỐ lời `goi_goiSanSang` bị chặn ≥ 1 (không chỉ cờ tự khai).
   - Bài thử + đột biến cho từng chỗ; rồi 2 lượt Mac (`goi` ~35 phút + `nop` ~40 phút).
   **Phương án khác:** ghi thành phiếu sau (IOS-7…), IOS-6 dừng với lỗi này là Phát hiện. Máy KHÔNG tự sửa Swift lúc này vì mọi đổi Swift / mac_dung làm cổng Mac
   của thu_IOS1/2/3/4/5 đỏ tới khi có lượt Mac mới, mà chủ quán chỉ duyệt đúng 1 lượt.

## Phát hiện
1. `@capacitor/synapse` KHÔNG mất theo filesystem: `@capacitor/geolocation` 8.2.6 cũng đòi (package-lock.json mục geolocation; node_modules/@capacitor/geolocation/
   package.json dòng 49–50). Gói Swift `ion-ios-filesystem` thì mất (Mac ghi `SourcePackages/checkouts` làm bằng chứng).
2. `thiet_ke/HOP_DONG_CAU_NOI_IOS.md:89` (chủ App KH, máy không sửa) vẫn ghi hàm 12 = Share + Filesystem — cần App KH cập nhật theo câu 3 = C'.
3. Không lấy được thư `claude/…` (YEU_CAU_APPKH_GUI_IOS_08122026, TRA_LOI_…): `git fetch origin main` bị người gác chặn [GIT-KEO]. Làm theo bảng chốt trong phiếu.
4. Gói Swift `ion-ios-geolocation` chỉ tải trên Mac → bản quét API ngày tệp trên Linux không phủ được phần Swift của geolocation (chỉ phủ node_modules +
   khung). Bằng chứng cuối là lượt Mac / App Store Connect.
5. Lượt Mac IOS-5 (2902ccd) ca D 2b, 2c, 2e, 8a–8d, 9b hỏng cùng một gốc: gói "không báo" THU2 / NEN vẫn được App web gọi goiSanSang → khung nhận gói
   (tom_tat: "2a … THU2", rồi KHONG_BAO / THU2 / NEN mãi). C1 sửa đúng chỗ này. Ca D 1c (THU1 không báo gì trong 11 giây) chưa rõ — chờ nhật ký C2.
6. Bài thử thu_IOS6 tự sửa 3 lần trong lúc làm (so chuỗi trên mã đã bỏ chú thích; mẫu grep BRE `\|` phải so nguyên chữ; cấm "Filesystem" đụng chữ
   "FilesystemPlugin" của phép kiểm Mac) — các bản sửa vẫn ĐỎ trên gốc 355d718 (sẽ chạy lại cho bang_chung_do.txt).
7. Lượt 4 (fb3db22): iPhone ảo 17 Pro Max treo `simctl launch` (bị giết sau hạn `han`, 10 lần, cả sau tắt + mở lại App) từ ảnh 1320 thứ 2 — cùng dấu hiệu IOS-4 C2b.
   `ci/mac_nop.sh` chưa có bước khởi động lại iPhone ảo (`simctl shutdown` + `boot`) khi launch treo; thêm bước đó là việc của phiếu ảnh App Store sau, không làm ở IOS-6.
8. Ca D 1c (Phát hiện 5) không tái hiện ở lượt 2 và 3: nhật ký trang THU1 có "dau co_T thongTin goi_goiSanSang" — gói báo đúng hạn.
9. Hợp đồng cầu nối (thiet_ke/HOP_DONG_CAU_NOI_IOS.md — chủ App KH, máy không sửa): bảng v2 (dòng 83-89) chưa có hàm 15 `xinDanhGia`, hàng 12 vẫn ghi
   `Share` + `Filesystem`; khối máy đọc `ma_loi` (dòng 114) chưa có `KHONG_CO_CANH` (cũng chưa có `HUY`, `LOI_TAI` của hàm 11). Cần App KH cập nhật
   (bổ sung Phát hiện 2 — /ra-soat vòng 1 lỗi 9).

## /ra-soat vòng 1 — 10.12 (agent độc lập, mốc 47fbd6c^, HEAD ad2f4ae) — chép nguyên báo cáo
```
KHÔNG ĐẠT

Tôi đã đọc hết diff 1659 dòng, phiếu, ke_hoach, trang_thai, bang_chung_do, tom_tat lượt 3 và lượt 4, và tự xem ảnh c12_chia_se.png, c15_danh_gia.png của lượt 3 (lấy bằng `git show` từ origin/ket-qua-mac). Lệnh đã chạy:
- `npm test`: 28 đạt · 2 hỏng. Còn đỏ B2 testflight.yml và thu_IOS3; thu_IOS3 đỏ ở cả E1b lẫn ô cổng Mac "A1/A2/A4/C3/E" vì 5 ảnh 1320.
- `node viec/IOS-6/dot_bien_tay.js`: 22 bị bắt · 0 lọt.
- 7 đột biến dò của tôi (script ở /tmp/claude-0/s/256659356985/scratchpad/do_tham.js): thu_IOS6 XANH (lọt) cả 7. Chỉ khoá băm B-KHOA của thu_IOS5 chặn được.

Kết luận theo 8 mục:
1. K3: bài thử có giá trị một phần (chi tiết ở LỖI 2, 3, 4, 7).
2. K4: không còn mã chạy nào dùng Filesystem / Share / FileTimestamp; còn 1 chỗ chưa xử lý (LỖI 9).
3. K5: có 1 luồng hợp lệ bị hỏng (LỖI 1).
4. K1: có 2 câu sai hoặc thiếu căn cứ (LỖI 8, 9).
5. Đường tiền: khung không đụng tiền; TQDKhung.swift chỉ chuyển token của themTheVi.
6. Gói web: không bật server.url, không bật CapacitorHttp, không sửa www (thu_IOS1 B2 xanh).
7. Nghiệm thu: thiếu D4, D5.
8. Đơn giản: không có tệp nào ngoài Phạm vi (28 tệp đều nằm trong danh sách phiếu); 3 chỗ rườm rà ghi ở NGHI NGỜ.

LỖI TÌM ĐƯỢC:
1. ios/App/App/TQDKhung.swift:160-165 — xoá tệp và trả kết quả ngay khi bảng Chia sẻ báo lần đầu, coi đó là "bảng đóng". Theo hành vi iOS 13+ mà tôi biết (chưa kiểm được trên máy thật): khách mở Mail / Tin nhắn / "Lưu vào Tệp" rồi bấm Huỷ thì bảng Chia sẻ VẪN MỞ, và hàm báo vẫn được gọi với `activityType` khác nil, `completed` = false.
   - Khi đó khung xoá `tmp/tqd_chia_se`, trả `HUY`, nhả chỗ `choTep`.
   - Khách chọn tiếp "Lưu vào Tệp" hay AirDrop trong cùng bảng thì tệp đã mất → lưu hỏng, còn App web đã nhận HUY.
   - Phiếu A2 ghi "xoá tệp tạm khi bảng ĐÓNG". Cách sửa: chỉ dọn và trả khi `activityType == nil || completed`.
   - Khuôn K5 (luồng hợp lệ hỏng). iPhone ảo không bấm được nên chưa thử được.
2. cong_cu/cham_trang_thu.js:222 (ca 30 nhận TREO) cùng ci/mac_dung.sh:161-163 — không có phép kiểm máy nào chứng minh bảng Chia sẻ thật sự HIỆN.
   - Đột biến P2 (khung không gọi `present`) và P3 (xoá hàm báo) đều qua thu_IOS6.
   - Trên Mac chúng vẫn qua cả 3 phép: V2 30 nhận TREO_50S, CA_TMP thấy tệp đã ghi, ảnh c12 vẫn khác băm.
   - Chỉ B-KHOA chặn được, và chỉ tới lượt Mac sau; khi máy ghi băm mới thì hồi quy lọt. Bằng chứng bảng hiện hiện chỉ là ảnh do người xem (tôi đã xem lượt 3: có bảng "tuquyduong-du-lieu-thu · JSON · 1 KB").
   - Khuôn K3 (chờ suông được tính là đạt).
3. cong_cu/thu_IOS6.js:146 và :87 — có chỗ chỉ kiểm sự có mặt của chữ hoặc mô phỏng thay vì đọc mã. Các đột biến sau đều qua thu_IOS6:
   - P1: `khop` đổi thành `!= nil`. Bài thử giả định "so trọn chuỗi" bằng RegExp của JS mà không đọc thân `khop` ở TQDKhung.swift:55.
   - P9: bỏ dòng xoá tệp tạm lúc mở App ở TQDKhung.swift:266. Chỗ vá này không có bài thử trên Linux, cũng không có đột biến VS nào trong dot_bien_tay → thiếu CHECKLIST_CODE A2.
   - P7, P8: bỏ `HONG=1` ở ca tệp tạm và ca "sót sau khi mở lại" trong mac_dung. thu_IOS6 chỉ dò chữ `/CA_TMP/`.
   - P10: ca C1 của mac_dung luôn đúng.
   - Khuôn K3.
4. ci/mac_dung.sh:144-146 — ca Mac "C1" tự đúng theo cách dựng: nó chấm cờ `"chan":true` mà chính đoạn tiêm tự khai (cong_cu/tao_goi_thu.js:337 `nk('dau',{chan:!s})`). Số lời `goi_goiSanSang` bị chặn chỉ được ghi ra, không được chấm. Bằng chứng thật nằm ở D 2b/2c/2e/8a–d. Khuôn K3.
5. Nghiệm thu D4 chưa xong (viec/IOS-6/trang_thai.md:82-89):
   - Ô cổng Mac của thu_IOS3 đỏ ngoài E1b, mà phiếu D4 chỉ cho phép E1b; Câu hỏi 2 chưa được trả lời.
   - trang_thai không ghi lần chạy `--day-du`, không ghi cổng `tinh` / `chay`, không có `HEAD ĐÃ KIỂM` (CHECKLIST_CODE A8). Cổng A11 chắc chắn đỏ vì bài sửa thu_IOS3 chưa xanh.
6. CLAUDE.md §10.4 — commit 43da088 có chữ "[mac]" ở dòng đầu nên kích một lượt Mac ngoài phép. Trước đó lượt 1 (fd1b32b) mất vì máy đẩy thêm commit khi lượt đang chạy. Tổng cộng 5 lần kích Mac cho 3 + 1 lượt được phép. trang_thai:38-43 và :101-104 ghi TRUNG THỰC cả hai việc. Đây là lỗi quy trình.
7. viec/IOS-6/bang_chung_do.txt — thiếu bài sửa cong_cu/thu_IOS4.js:194.
   - Ở kho thật, bản HEAD của bài này vẫn XANH trên gốc 355d718: A5 "ĐẠT khi CÓ MỘT lượt", lượt 1dd10f3 khớp tệp gốc, và ke_hoach:3 ghi gốc chỉ đỏ B2 và thu_IOS1/2/3.
   - Cổng A11 chỉ thấy đỏ vì cây archive "không phải kho git" → đỏ giả.
   - Khuôn K3.
8. viec/IOS-6/ke_hoach.md:28 nói khung đặt "sourceView + sourceRect cho iPad"; mã thật ở TQDKhung.swift:159 chỉ đặt `sourceView`. Ảnh hưởng nhỏ vì App chỉ chạy trên iPhone (pbxproj:329 `TARGETED_DEVICE_FAMILY = 1`). Khuôn K1.
9. viec/IOS-6/trang_thai.md:111 (Phát hiện 2) chỉ nêu thiet_ke/HOP_DONG_CAU_NOI_IOS.md:89 cho hàm 12. Hàm 15 `xinDanhGia` và mã `KHONG_CO_CANH` cũng chưa có trong hợp đồng của App KH (bảng v2 dòng 84-90, `ma_loi` trong khối máy đọc) nhưng chưa ghi Phát hiện. Khuôn K1 / K4.

NGHI NGỜ:
- TQDKhung.swift:166-167: nếu `man.present` hỏng mà không báo (màn chưa nằm trong cửa sổ, hoặc đang chuyển màn), hàm báo không bao giờ được gọi. Khi đó `choTep` kẹt, mọi lần luuTep sau trả LOI tới khi tắt App, và lời gọi đầu treo mãi.
- Tên tệp App web thật sẽ dùng: chưa đọc được APP-KH (người gác chặn `git clone`). Gói abb7168 chưa gọi luuTep (grep www/assets: 0 chỗ). Nếu tên có dấu tiếng Việt, khoảng trắng, ":" hay đuôi ".JSON" thì khung trả LOI.
- App web có thể gọi luuTep ngay sau `confirm()` (hộp này Capacitor trình bày bằng UIAlertController trên chính màn khung) → `presentedViewController` chưa về nil → LOI oan. Khả năng thấp.
- trang_thai:80 "iPhone ảo treo, không do mã IOS-6" là suy luận (6 ảnh 1206 và ảnh 1320 đầu đều đạt), chưa có bằng chứng trực tiếp.
- Lời duyệt lượt 4 của chủ quán (trang_thai:105) chỉ có trong tệp do máy ghi.
- Đơn giản 1: ci/mac_dung.sh:121-123 dùng dấu `.` thay `\{`, và các commit 2b7f540, 47f37cb sửa chú thích né ngoặc lẻ / né chữ "treo" — mã thật bị uốn theo bộ đếm ngoặc `than()` và phép đếm `TREO_` ở thu_IOS6.js:764. Gọn hơn: bài thử bỏ chú thích trước khi đếm, hoặc so nguyên văn dòng.
- Đơn giản 2: thu_IOS6.js:768 (thay chữ rồi dò `!/\d/`) khó đọc. Gọn hơn: so `gon(tCho)` với một chuỗi mong đợi.
- Đơn giản 3: thu_IOS6 so nguyên văn thân Swift trong khi thu_IOS5 B-KHOA đã khoá băm cùng tệp → khoá hai lần. Dù vậy vẫn lọt các đột biến ngữ nghĩa ở LỖI 3.
- Đơn giản 4: sửa POS giả đọc nửa tệp (pos_gia.js:85) bằng cách kiểm JSON là chữa ở phía đọc. Gọn và chắc hơn: mac_dung ghi lệnh ra tệp tạm rồi `mv` đổi tên.

NGHIỆM THU: 14/16 mục có bằng chứng · mục thiếu: D4, D5
- A1 ✓ thu_IOS6.js:33-67; luot3 tom_tat:11-12 (chỉ còn capacitor-swift-pm, ion-ios-geolocation). Synapse không mất theo — đã ghi Phát hiện 1.
- A2 ✓ (một phần) thu_IOS6.js:70-111; luot3 V2 27/28/32/30, CA_TMP, ảnh c12 tôi đã xem. Luồng `da_chia_se` / `HUY` chưa lần nào chạy thật; có lỗi 1.
- A3 ✓ thu_IOS6.js:113-122, thu_IOS3 D3, ke_hoach:34-40, luot4 C3 ✓.
- A4 ✓ thu_IOS6.js:124-149; luot3:12.
- B1 ✓ thu_IOS6.js:151-160 (so nguyên thân hàm); luot3 V2 31 `{ok:true}`; ảnh c15 có hộp chấm sao (tôi đã xem).
- B2 ✓ thu_IOS6.js:162-167; luot3 V2 31.
- C1 ✓ thu_IOS6 chạy thật bằng vm; luot3 D 2b/2c/2e/8a–d và D C1 (ca D C1 yếu — lỗi 4).
- C2 ✓ thu_IOS6.js:169-187; luot3 "1c nhật ký trang THU1: dau co_T thongTin goi_goiSanSang…".
- C3 ✓ thu_IOS6.js:214-227; luot3 V2 đủ 29 id.
- C4 ✓ thu_IOS6.js:228, 253-254; luot3 "ảnh từng lệnh khác nhau".
- C5 ✓ thu_IOS5 KHOA_MAC xanh; `git diff d7f2d82 HEAD` trên các tệp khoá trống.
- D1 ✓ bang_chung_do: thu_IOS6 36 / 37 ca đỏ trên gốc (thiếu thu_IOS4 — lỗi 7).
- D2 ✓ 22 bị bắt · 0 lọt (tôi chạy lại).
- D3 ✓ bản nộp không ký đạt ở luot4:15. Có vi phạm quy trình (lỗi 6), ghi trung thực.
- D4 ✗ (lỗi 5).
- D5 ✗ Giai đoạn A/B/C có ghi (trang_thai:14-36) nhưng chưa có báo cáo 7 mục và mục "Ảnh hưởng tới POS / App KH".

CHƯA SOÁT ĐƯỢC: Swift chạy thật (luồng completed / HUY của bảng Chia sẻ, nhánh iOS 15 SKStoreReviewController — iPhone ảo chỉ có iOS 26); hành vi bảng Chia sẻ trên máy thật (lỗi 1); mã APP-KH main (clone bị chặn); mã Swift của ion-ios-geolocation về API ngày tệp (Phát hiện 4, chỉ có trên Mac); cổng `tinh` / `chay` và `--day-du` (tôi không chạy); ảnh lượt 4; tin nhắn duyệt gốc của chủ quán.

Ảnh hưởng tới POS / App KH: không. Lệnh ra ngoài kho: 1 lần `git clone` APP-KH (chỉ đọc, vào thư mục nháp) — bị người gác chặn, không chạy.

BÀI HỌC:
- KHOÁ (người gác): chặn commit có "[mac]" ở dòng đầu nếu phiếu chưa còn lượt (đếm theo tệp lượt), và chặn push lên nhánh khi lượt Mac của nhánh đó chưa có kết quả. Đã mất 2 lượt vì việc này.
- KHOÁ (bài thử): ca Mac nhận TREO hay "hết giờ" là đạt phải kèm một dấu hiệu dương tính độc lập. Ví dụ: khung NSLog trong completion của `present` rồi mac_dung grep nhật ký; hoặc ca C1 chấm số lời `goi_goiSanSang` của App web chứ không chấm cờ tự khai.
- KHOÁ (cổng A11): bài thử sửa phải đỏ trên gốc trong KHO THẬT (git worktree của mốc), không nhận đỏ do "không phải kho git".
- NGUYÊN TẮC (KHUON_LOI): "Báo xong ≠ đóng" — hàm báo của hệ thống (completionWithItemsHandler) có thể gọi khi bảng còn mở; chỉ dọn và trả khi `activityType == nil || completed`.
- NGUYÊN TẮC (KHUON_LOI): tệp do tiến trình khác ghi thì bên ghi phải đổi tên nguyên khối (ghi tạm rồi `mv`); bên đọc không đoán tệp đã đủ.
- NGUYÊN TẮC: mỗi chỗ vá có ít nhất 1 đột biến tay. Còn thiếu: xoá tệp tạm lúc mở App, `khop` so trọn chuỗi, các ca HONG của mac_dung.
```

## Vòng sửa 1 (theo /ra-soat vòng 1) — 10.12
Sửa được trên Linux, KHÔNG đổi tệp đã chạy Mac (băm cổng Mac giữ nguyên):
- Lỗi 3: thu_IOS6 đọc NGUYÊN thân `khop` (P1); ca mới "lệnh ĐẦU của capacitorDidLoad xoá tệp tạm, xoaTepTam đúng 4 chỗ" (P9); hai ca tệp tạm của mac_dung
  so nguyên dòng có `HONG=1` (P7, P8); ca C1 so nguyên dòng chấm (P10). dot_bien_tay thêm 5 đột biến → **27 bị bắt · 0 lọt**. thu_IOS6 49 đạt · 0 hỏng.
- Lỗi 7: thu_IOS4 A5 bỏ lượt 1dd10f3 (lệch băm) → bài đỏ THẬT trên gốc. Chạy lại cả 6 bài trên gốc với `.git` trỏ kho thật (không đỏ giả) — bang_chung_do.txt.
- Lỗi 8: ke_hoach.md sửa cho khớp mã (chỉ `sourceView`). Lỗi 9: Phát hiện 9.
- Lỗi 6 (lỗi quy trình đẩy `[mac]`): đã ghi ở lượt 1 và Câu hỏi 1; đưa vào Bài học (đề xuất KHOÁ người gác — ngoài Phạm vi).
- Lỗi 5 (D4 / D5): báo cáo 7 mục + `HEAD ĐÃ KIỂM` ghi ở cuối tệp; D4 còn chặn bởi Câu hỏi 2, 3.
KHÔNG sửa được mà không đổi Swift / ci/mac_dung.sh (đổi = băm khác = cần lượt Mac mới) → Câu hỏi 3: lỗi 1, 2, 4 và nghi ngờ "present hỏng → choTep kẹt".
NGHI NGỜ "Đơn giản 1–4" (uốn chú thích theo bộ đếm, so chuỗi khó đọc, khoá hai lần, ghi lệnh bằng `mv`): đều đổi mac_dung / bài thử đã chạy Mac hoặc chỉ là
cách viết — gom vào phiếu sau cùng Câu hỏi 3, không làm ở vòng này. /ra-soat vòng 2: CHƯA chạy — chờ trả lời Câu hỏi 2, 3 (vòng 2 sẽ lại vướng đúng hai câu đó).

## Báo cáo 7 mục — 10.12 (CHƯA XONG: chờ Câu hỏi 2, 3)
1. **VIỆC** — IOS-6: bỏ plugin Filesystem + Share (khung tự `luuTep`), thêm `xinDanhGia`, sửa bài thử Mac phần tự cập nhật (C1–C5), báo cáo.
2. **ĐÃ SỬA**
   - A: package.json / package-lock.json còn ĐÚNG 8 gói; Package.swift 5 plugin; ci/cai_capacitor.sh; bộ kiểm K-PLUGIN (đúng 8 gói + cấm 2 tên);
     TQDKhung.swift `luuTep` (mẫu tên, ≤ 2 MB byte UTF-8, tmp/tqd_chia_se, xoá khi đóng / lúc mở App); PrivacyInfo bỏ FileTimestamp; hợp đồng v2 máy đọc; trang thử.
   - B: TQDKhung.swift `xinDanhGia` (đúng nguyên văn phiếu).
   - C: tao_goi_thu.js chặn goiSanSang của App web ở gói "không báo" + nhật ký có mốc giờ; khung NSLog nạp trang / nhận goiSanSang; một hằng HAN_CHO_S = 50
     (thu.js) dùng chung với ci/mac_dung.sh; bộ chấm chấm mọi id + ảnh khác băm; pos_gia.js chỉ trả + xoá tệp lệnh khi JSON đủ; C5 cổng Mac thu_IOS1–5.
   - Đã KHÔNG sửa (chờ Câu hỏi 3): hàm báo của bảng Chia sẻ (/ra-soat lỗi 1), dấu hiệu "bảng đã hiện" (lỗi 2), ca Mac C1 chấm số lời bị chặn (lỗi 4).
3. **BÀI THỬ** — thu_IOS6 mới (49 ca; đỏ 37/49 trên gốc 355d718); sửa thu_IOS1 (25), thu_IOS2 (32), thu_IOS3 (73), thu_IOS4 (71), thu_IOS5 (54) — đều ĐỎ trên
   gốc với kho git thật (bang_chung_do.txt). Đột biến tay: 27 bị bắt · 0 lọt. `npm test` và `npm test -- --day-du`: 28 đạt · 2 hỏng (B2 testflight.yml; thu_IOS3).
   Lượt Mac: 3 (d7f2d82, goi) ĐẠT trọn; 4 (fb3db22, nop) C3 ✓, 5 ảnh 1320 ✗.
4. **ĐÃ RÀ K4** — grep Filesystem / Share / FileTimestamp: không còn mã chạy nào (chỉ phép kiểm cấm + chú thích); mọi lệnh chờ ở mac_dung dùng `$CHO`
   (thu_IOS6 ca "không lệnh nào tự đặt số chờ riêng"); bộ chấm có đủ 29 id trang thử nhận; đọc tệp do tiến trình khác ghi: chỉ /thu/lenh (đã sửa).
   Hợp đồng App KH chưa cập nhật hàm 12 / 15 / mã lỗi → Phát hiện 2, 9.
5. **CHƯA KIỂM** — Swift chỉ kiểm bằng đọc mã + iPhone ảo: luồng `da_chia_se` / `HUY` thật (iPhone ảo không bấm được bảng), hành vi bảng Chia sẻ iOS 13+ khi huỷ
   một hoạt động (Câu hỏi 3), nhánh iOS 15 `SKStoreReviewController` (iPhone ảo chỉ iOS 26), hộp đánh giá có hiện hay không (do Apple); 5 ảnh App Store 1320
   (Câu hỏi 2); tên tệp App web thật sẽ dùng (APP-KH chưa gọi luuTep); mã Swift của ion-ios-geolocation về API ngày tệp (Phát hiện 4).
6. **GIT** — nhánh `viec/IOS-6`, mốc 47fbd6c^ = 355d718; mọi commit đã push. Lượt `[mac]`: fd1b32b (bị huỷ do máy đẩy thêm), 31e965e, d7f2d82, 43da088 (ngoài
   phép, máy huỷ ngay ở bước npm ci), fb3db22 (chủ quán duyệt). Không merge, không PR.
7. **BÀI HỌC** — mục `## Bài học` dưới.

Đếm nghiệm thu (mỗi mục một dòng):
- A1 ✓ thu_IOS6 A1 (8 gói, lockfile, Package.swift 5 plugin, cai_capacitor, K-PLUGIN chạy thật); luot3 "Gói Swift đã tải: capacitor-swift-pm ion-ios-geolocation".
- A2 ✓ một phần — thu_IOS6 A2 (mẫu tên chạy thật + thân khop, 2 MB, tmp/tqd_chia_se, xoá 4 chỗ, guard); luot3 V2 27/28/32 LOI, 30 bảng mở + tệp tạm, mở lại xoá.
  Còn Câu hỏi 3 (bảng báo khi chưa đóng).
- A3 ✓ thu_IOS6 A3/B2 PrivacyInfo; thu_IOS3 D3; luot4 C3 ✓ (PrivacyInfo trong App).
- A4 ✓ thu_IOS6 A4; luot3/luot4 "✓ A4 không còn ion-ios-filesystem…".
- B1 ✓ thu_IOS6 B1 (nguyên văn); luot3 V2 31 `{ok:true}`.
- B2 ✓ thu_IOS6 B2 (không thêm quyền / Info.plist / PrivacyInfo); luot3 V2 31.
- C1 ✓ thu_IOS6 C1 (vm chạy thật); luot3 D 2b/2c/2e/8a–8d ✓, D C1 ✓ (ca yếu — Câu hỏi 3 lỗi 4).
- C2 ✓ thu_IOS6 C2; luot3 nhật ký THU1 "dau co_T thongTin goi_goiSanSang".
- C3 ✓ thu_IOS6 C3; luot3 V2 đủ id, 6 / 16 / 29 / 30 TREO_50S.
- C4 ✓ thu_IOS6 C4; luot3 "ảnh từng lệnh khác nhau".
- C5 ✓ thu_IOS5 KHOA_MAC (d7f2d82) xanh; thu_IOS1/2/3/4 danh sách lượt IOS-6.
- D1 ✓ bang_chung_do.txt (thu_IOS6 đỏ trên gốc; thu_IOS5 sửa).
- D2 ✓ dot_bien_tay.js 27 bị bắt · 0 lọt (đủ 9 đột biến phiếu).
- D3 ✓ có điều kiện — goi ĐẠT (luot3), nop C3 ✓ (luot4); dùng 4 lượt thật + 1 lượt ngoài phép bị huỷ (lỗi của máy — Bài học).
- D4 ✗ — còn đỏ thu_IOS3 ô cổng Mac (5 ảnh 1320, Câu hỏi 2) ngoài B2 + E1b được phép; /ra-soat vòng 1 KHÔNG ĐẠT, vòng 2 chờ Câu hỏi 3.
- D5 ✓ Giai đoạn A, B, C, C5 + báo cáo này đã ghi + push.
→ 15/16 có bằng chứng; D4 thiếu (chờ chủ quán).

Ảnh hưởng tới POS / App KH: **không**. Lệnh ra ngoài kho này: không có — chỉ `git push` / `git fetch` nhánh của chính kho APP-KH-IOS (viec/IOS-6, ket-qua-mac).
Agent soát thử `git clone` APP-KH (chỉ đọc) — người gác chặn, không chạy. Không gọi POS thật, không dữ liệu khách thật, không đụng bí mật.

## Bài học
1. **Đẩy commit khi lượt Mac đang chạy → GitHub huỷ lượt** (mac.yml `cancel-in-progress`; mất lượt 1). Ngăn: **KHOÁ** — đề xuất (ngoài Phạm vi: tu_chay / người gác):
   chặn `git push` lên `viec/<MÃ>` khi commit `[mac]` gần nhất chưa có `ket_qua/<nhánh>/<sha>/` trên ket-qua-mac (đỏ trước: thử push ngay sau commit `[mac]`).
2. **Chữ "[mac]" nằm trong lời commit kích lượt ngoài ý muốn** (43da088 — mac.yml xét `contains(message, '[mac]')` cả lời, dù chú thích ghi "dòng đầu").
   Ngăn: **KHOÁ** — đề xuất người gác chặn commit có "[mac]" mà không mở đầu bằng `<MÃ> [mac] goi|nop` và đếm lượt theo phiếu; mac.yml (chat) chỉ xét dòng đầu.
3. **POS giả đọc tệp lệnh đang ghi dở** (lượt 2 mất V2 28 / 32). Đã **KHOÁ** trong phạm vi: ca chạy thật thu_IOS6 + đột biến VS-pos-gia-tra-nua-tep.
   **NGUYÊN TẮC** đề xuất (KHUON_LOI K9, ngoài Phạm vi): "tệp do tiến trình khác ghi → bên ghi ghi tạm rồi đổi tên; bên đọc không đoán đã đủ" — ví dụ lượt 2 IOS-6.
4. **Bằng chứng đỏ "không phải kho git" là đỏ giả** (thu_IOS4 xanh thật trên gốc mà không ai biết). **KHOÁ** đề xuất (tu_chay/cong.js A11, ngoài Phạm vi):
   cây gốc có `.git` trỏ kho thật (như dot_bien_tay) hoặc git worktree của mốc; ca đỏ trước: thu_IOS4 bản 99a01cb xanh trên gốc.
5. **Hàm báo của hệ thống ≠ "đã đóng"** (Câu hỏi 3). **NGUYÊN TẮC** đề xuất KHUON_LOI: "completionWithItemsHandler có thể gọi khi bảng còn mở — chỉ dọn + trả
   khi bảng đã rời màn"; KHOÁ đi kèm khi sửa (đột biến + dấu hiệu "bảng đã hiện" trên Mac).
6. **Ca Mac "chờ hết giờ là đạt" cần dấu hiệu dương tính độc lập** (lỗi 2, 4). **NGUYÊN TẮC** — gom vào phiếu sửa Câu hỏi 3.
7. **Mỗi chỗ vá ≥ 1 đột biến tay** (soát bắt thiếu 5) — đã **KHOÁ** trong phạm vi (dot_bien_tay 27 / 0).
8. Người gác chặn (B-PHANTICH lệnh ghép / heredoc; B-BIMAT-CHU chạy bài có chữ TOKEN khi chưa commit; GIT-LENH check-ignore; B-CHUONGTRINH gh; B-CD-VITRI)
   — **BỎ**: làm đúng hướng dẫn trong lời chặn, không lách.

Phát hiện 10: `.github/workflows/mac.yml:1` chú thích "khi dòng đầu commit có [mac]" nhưng `:14` xét `contains(github.event.head_commit.message, '[mac]')` (cả lời)
— lệch chú thích / mã (chat sở hữu tệp, máy không sửa).

## Kiểm cuối — 10.12 (HEAD 005f15f, cây sạch)
- `npm test`: 28 đạt · 2 hỏng · `npm test -- --day-du`: 28 đạt · 2 hỏng — đỏ: B2 testflight.yml (phiếu cho phép); thu_IOS3 (E1b được phép + ô cổng Mac vì 5 ảnh 1320 — Câu hỏi 2).
- `node tu_chay/cong.js tinh . 47fbd6c^ HEAD viec/IOS-6`: chỉ ✗ [A19] (thiếu dòng HEAD ĐÃ KIỂM — dòng dưới).
- `node tu_chay/cong.js chay . 47fbd6c^ HEAD viec/IOS-6`, NGUYÊN các dòng ✗:
  ✗ [A13] `npm test` đỏ:
  ✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:
  ✗ [A11] bài thử `cong_cu/thu_IOS3.js` ĐỎ trên code PR (thoát 1) — bài thử phải xanh sau khi vá:
  ✗ CỔNG ĐỎ (CHẠY) — 3 lý do
  (cả 3 cùng gốc: B2 testflight.yml + thu_IOS3 ảnh 1320 / E1b — hết khi Câu hỏi 2 được trả lời / ảnh chụp lại.)
HEAD ĐÃ KIỂM: 005f15f
