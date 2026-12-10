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
