# IOS-3 — trạng thái

## Bước 1 — đối chiếu bản chụp (03.12 ~00:10 UTC)
- Nhánh: `viec/IOS-3` · `git status --short`: sạch.
- `git rev-parse --short HEAD FETCH_HEAD`: `eacce59` · `eacce59` (bằng nhau — không kéo).
- `git log --oneline -3`:
  - `eacce59 PHIEU: IOS-3`
  - `ace181b SO VIEC: IOS-2 xong (gop fe3105c), mo IOS-3 (Opus) — chu quan duyet 03.12 06:58`
  - `fe3105c Merge pull request #2 from tuquyduong/viec/IOS-2`

## Ghi chú người gác (bước 2)
- `git clone --depth 1 <APP-KH>` vào nháp bị chặn (GIT-LENH). Không lách: đọc APP-KH qua (a) gói web dựng bằng `bash ci/lay_goi_web.sh` (được phép, chỉ đọc),
  (b) agent đọc trang công khai raw.githubusercontent.com (như IOS-1).

## Giai đoạn A — 03.12 07:41 (giờ VN)
- Đã làm: tải gói có hạn TỔNG 15 s / 60 s phủ cả lúc chờ đầu trả lời (TQDGoi.swift:118 `layCoChan`, phiên riêng mỗi lần) · gỡ bộ nghe cũ trước khi thêm lại + khi huỷ
  (TQDKhung.swift:126-129) · cổng Mac chung `cong_cu/cong_mac.js` (bản chép tom_tat phải trùng byte nhánh `ket-qua-mac`, dòng cuối "· ĐẠT", không cờ /m) dùng cho IOS-1/2/3 ·
  ca Mac mới D11b (nơi đặt gói nhỏ giọt đầu trả lời), D2b chụp ảnh, D12 (tắt App khi đang thử) · sửa chữ cũ, tài liệu hiện hành `viec/IOS-3/dinh_dang_goi.md`.
- Xanh (Linux): thu_IOS3 phần A1, A2, A3 (7 ca kho git giả), A5. Còn: chạy Mac lượt `[mac] goi` (D8, D11, D11b, D2b, D12).
- Câu hỏi mới: không. Phát hiện: không.
- (Đính chính sau rà soát vòng 1: dòng trên là bản 07:41. Code hiện hành: `phienHan` TQDGoi.swift:119 + `layCoChan(_:toiDa:phien:)` :126 — một phiên goi.json + một
  phiên chung cho mọi tệp (sau lượt Mac 4); gỡ bộ nghe TQDKhung.swift:125, thêm :126-132, deinit :140.)

## Giai đoạn B — 03.12 07:41
- `ci/goi_that.json` = địa chỉ thật + khoá RỖNG (chat điền). Info.plist trong kho vẫn rỗng. Dựng bản nộp khi khoá rỗng / sai dạng / địa chỉ không https → dừng
  trước mọi bước, câu "chưa có khoá công khai thật — chủ quán tạo khoá theo hướng dẫn chat iPhone".
- Xanh: thu_IOS3 B1, B2, B3 (4 ca). Còn: không. Câu hỏi / Phát hiện: không.

## Giai đoạn C — 03.12 07:41
- `ci/dung_ban_nop.sh` (gói web thật → cap sync → đặt địa chỉ + khoá vào Info.plist bản dựng → archive Release iPhone thật, ký tự động bằng khoá ASC hoặc `--khong-ky`;
  không in giá trị biến ký) · `ci/kiem_ban_nop.sh` (20 điều kiện) · `goi_web.json` POS thật (Cloudflare 02.12).
- An toàn thêm: `bash ci/lay_goi_web.sh` chạy trơn (thử trên Linux) LUÔN dựng với POS giả — trước đây khi goi_web.json có POS thật nó sẽ dựng bản gọi POS thật.
- Xanh (Linux): C1 (tĩnh + 2 ca biến ký), C2 (.app/.xcarchive giả đạt + 21 ca hỏng + khoá goi_that rỗng). Còn: C3 trên Mac (lượt `[mac] nop`).
- Câu hỏi / Phát hiện: không.

## Giai đoạn D — 03.12 07:41
- `ios/App/App/PrivacyInfo.xcprivacy`: không theo dõi, 7 loại dữ liệu (tên, SĐT, địa chỉ, vị trí chính xác, lịch sử mua, mã khách, nội dung khách viết), gắn với khách,
  chỉ để App chạy; không sức khoẻ / quảng cáo / phân tích; API "required reason": không dùng (bảng D3 trong ke_hoach.md). Đã thêm vào target App (pbxproj) + bộ kiểm K-RIENGTU.
- Xanh: thu_IOS3 D1–D4, K-RIENGTU. Còn: Mac xác nhận tệp có trong App (lượt `nop` liệt kê `*.xcprivacy`).
- Câu hỏi / Phát hiện: không.

## Máy Mac — lượt 1 `[mac] nop` (đẩy 03.12 07:4x)
- Phần chạy: IOS-1 (dựng, cài, chụp) + E3 ảnh App Store 6 màn × 2 cỡ + C3 bản nộp không ký. Trong lúc chạy không đẩy gì (mac.yml huỷ lượt đang chạy khi có lần đẩy mới).
- Người gác lúc dừng nhắc "còn commit chưa đẩy" — không đẩy khi máy Mac đang chạy (đẩy = huỷ lượt); đẩy ngay khi lượt xong.

## Máy Mac — lượt 1 KẾT QUẢ (dadf04f, job `cancelled` lúc 01:37 UTC = hết 45 phút) — `viec/IOS-3/so_anh/luot1/tom_tat.md`
- IOS-1 xanh hết (dựng, cài, Trang chủ có nội dung, mất POS). Xcode 26.3, iPhone ảo có sẵn: iPhone 17 Pro + iPhone 17 Pro Max (iOS 26.2) — đúng cỡ cần.
- E3: 6 ảnh 1206×2622 hỏng ngay (đúng Phát hiện bên dưới: sửa `public/capacitor.config.json` — tệp không có). Rồi KẸT ở bật iPhone 17 Pro Max tới hết giờ → C3 không chạy,
  không có dòng Tổng (lượt này không dùng cho cổng).
- Sửa (cùng lượt 2): mọi lệnh máy ảo có hạn (`han <giây>`; bật máy ≤ 300 s), tắt máy ảo IOS-1 trước, C3 chạy TRƯỚC E3, còn < 7 phút thì bỏ phần còn lại để luôn ghi dòng Tổng.
- Đã dùng 1/4 lượt `[mac]`. Kế hoạch: lượt 2 `[mac] nop` (C3 + E + chặn bản chép chụp ảnh), lượt 3 `[mac] goi` (A), lượt 4 dự phòng.

## Máy Mac — lượt 2 KẾT QUẢ (12a0418, job `success`, Tổng 2376 s · HỎNG) — `viec/IOS-3/so_anh/luot2/tom_tat.md`
- IOS-1 xanh. **C3 ĐẠT** (583 s): bản nộp không ký dựng được, kiem_ban_nop ĐẠT, 4 bản hỏng (pos_gia.txt · TQDGoiKhoa rỗng · câu vị trí sai · bản chép chụp ảnh) đều HỎNG;
  số bản dựng 1, phiên bản 1.0.0, TQDGoiDiaChi đúng; `*.xcprivacy` trong App: `./PrivacyInfo.xcprivacy` (của App) + Capacitor.framework + Cordova.framework (D3 — không khai trùng).
- E3: 6 ảnh 1206×2622 "đạt" nhưng là MÀN HÌNH CHÍNH iPhone (App tắt ngay khi mở; POS giả nhận 0 lời gọi; giờ 2:09). Nguyên nhân: `server.appStartPath` đòi TỆP có thật
  trong public/ (node_modules/@capacitor/ios/Capacitor/Capacitor/CAPBridgeViewController.swift:172 → fatalLoadError). 6 ảnh 1320×2868 bỏ qua vì hết giờ (cơ chế bỏ qua chạy đúng).
- Sửa: bỏ appStartPath, hat_giong đổi đường dẫn bằng `history.replaceState` (dò Linux: mở "/" → đúng 6 màn) · ảnh chỉ nhận khi App có gọi POS giả · thanh trạng thái đặt
  ngay trước khi chụp (thử lại bộ cờ của IOS-1) · bài thử E1b mới: ảnh trong kho trùng byte ảnh ket-qua-mac + lúc chụp POS giả nhận ≥ 1 lời gọi (lượt 2 sẽ bị E1b chặn).
  Đột biến tay 24/24 bị bắt (thêm 3: không chọn màn, bỏ đổi đường dẫn, nhận App không chạy).
- Đã dùng 2/4 lượt. Lượt 3 `[mac] nop` (lần nữa, vì mac_nop.sh đổi → băm khác), lượt 4 `[mac] goi`. Nếu lượt 3 hỏng: KHÔNG còn lượt dự phòng → ghi Câu hỏi.

## Giai đoạn E — 03.12 09:53 (máy Mac lượt 3, 61f1c39, `[mac] nop`, Tổng 1330 s · ĐẠT — `viec/IOS-3/so_anh/luot3/tom_tat.md`)
- **Xem ảnh: `viec/IOS-3/anh_app_store/xem.html`** — 12 ảnh (6 màn × 1206×2622 iPhone 17 Pro, 1320×2868 iPhone 17 Pro Max), chép NGUYÊN từ ket-qua-mac (không sửa).
  Mỗi ảnh: App có chạy (POS giả nhận 17–27 lời gọi lúc chụp), giờ 9:41, dữ liệu mẫu "Khách Tứ Quý", không chữ "thử" / lỗi / màn trắng.
- C3 lần 2 vẫn ĐẠT (kiem đạt + 4 bản hỏng bị chặn).
- Xanh: thu_IOS3 E1, E1b (trùng byte ket-qua-mac + App có gọi POS giả), E2, E3. Đột biến tay 25 (thêm: cổng bỏ ca bắt buộc).
- Cổng Mac siết thêm (cong_mac.js `canCa`): lượt `nop` ĐẠT nhưng không chạy ca IOS-1 / IOS-2 / khối A → trước đây thu_IOS3 vẫn xanh hết chỉ nhờ dòng Tổng + băm.
  Nay mỗi bài kê ca bắt buộc phải "- ✓" ở một lượt (thu_IOS1 4 ca, thu_IOS2 15 ca, thu_IOS3 9 ca + 12 ảnh). → thu_IOS3 đỏ đúng chỗ cho tới lượt `goi`.
- Chủ quán xem giúp (không chặn việc, App web — không sửa ở đây):
  - Tiêu đề trang nằm sát tai thỏ ("Chào Khách Tứ Quý!", "Kế Hoạch và Nhắc Việc", "Kết quả thể trạng") — App web lo vùng an toàn; ảnh IOS-1 cũng vậy.
  - Biểu tượng pin có tia sét (đang sạc, 100%) — bộ cờ "pin đầy không sạc" không ăn, đã dùng bộ cờ IOS-1.
  - Món không có ảnh thật (dữ liệu mẫu theo bản demo không có ảnh) → App web hiện biểu tượng chung. Ảnh 4 có khung cảnh báo "Có từ 3 nhóm … nên được tư vấn trực tiếp".
- Câu hỏi mới: không. Phát hiện: 3 điểm trên (App web).

## Máy Mac — lượt 4 (cuối) `[mac] goi` — đẩy 03.12 ~09:55
- Phần chạy: IOS-1 đủ + IOS-2 + khối A (D2b2, D8, D11, D11b, D12). Tệp băm giữ nguyên từ lượt 3 (gộp 2 lượt). Không đẩy gì khi đang chạy.

## Máy Mac — lượt 4 KẾT QUẢ (cd88be0, `[mac] goi`, Tổng 1752 s · HỎNG) — `viec/IOS-3/so_anh/luot4/` (tom_tat.md + log_tu_cap_nhat.txt)
- Xanh: IOS-1 đủ (mở, chụp, mất POS) · IOS-2 gần hết · A2 D8a–d · A4 D2b2 (màn có nội dung sau khi quay về) · D12a, D12c · D11, D11c.
- ✗ 3 ca — đọc nhật ký App (log_tu_cap_nhat.txt):
  1. **D1b — LỖI THẬT do khối A1 của chính việc này**: tải gói THỬ 1 mất ~94 s (03:10:35,7 nhận goi.json → 03:12:09,9 tải xong); bản IOS-2 lượt 9: ~21 s.
     Nguyên nhân: A1 tạo PHIÊN MẠNG MỚI cho MỖI tệp (~40 tệp → mỗi tệp mở lại kết nối + bắt tay https). Ca 1b kiểm lúc gói chưa tải xong (ca 1c sau đó vẫn đúng THỬ 1).
     → ĐÃ SỬA: `TQDGoi.phienHan` (TQDGoi.swift:119) — một phiên cho goi.json (15 s), một phiên dùng chung cho mọi tệp (60 s / tệp), tạo trước vòng tệp; hạn tổng giữ nguyên
       (timeoutIntervalForResource tính riêng từng lượt). Bài A1 chặn "phiên mới mỗi tệp" + đột biến `VS-phien-moi-moi-tep`.
  2. **D11b — bài thử đo sai mốc** (mã đúng): App mở 03:18:05,5, bỏ goi.json 03:18:24,4 (19 s sau khi mở = ~4 s tới lúc gọi + hạn 15 s). Bài tính từ TRƯỚC khi tắt / mở App
     → 37 s > 35. Sửa: mốc = lúc App đã chạy (sau mo_cho), ngưỡng ≤ 30 s (bản IOS-2 chờ mãi → vẫn đỏ đúng).
  3. **D12b — bài thử chuyển ca quá sớm** (mã đúng): gói THU2B (ca 10) mở 03:22:55 nhưng ca 12 tắt App ~5 s sau, TRƯỚC khi THU2B báo sẵn sàng (không có dòng
     "báo sẵn sàng — giữ") → THU2B vào danh sách hỏng ĐÚNG luật D12 → gói tốt trước TAT thật ra là CUA, khung về CUA đúng. Sửa: chờ 8 s sau ca 10, thêm ca
     "12 (chuẩn bị) THU2B là gói tốt đang chạy", 12b so với gói chạy ngay trước TAT.
- Cổng thêm ca bắt buộc D1b, D12 (chuẩn bị). Đã dùng 4/4 lượt `[mac]` phiếu cho.

## Câu hỏi — 03.12 10:32 (CHẶN việc: cần chạy máy Mac thêm)
Lượt Mac cuối (4/4) hỏng 3 ca: 1 lỗi thật của việc này (tải gói chậm 4,5 lần — đã sửa mã Swift) + 2 lỗi bài thử (đã sửa). Mã Swift và script Mac đã đổi thì PHẢI chạy lại
trên Mac (Linux không dịch được Swift); và vì tệp đổi, lượt 3 (ảnh + bản nộp) không còn khớp băm tệp cho cổng.
- **Đề xuất (a): cho thêm 2 lượt `[mac]`** — 1 `[mac] goi` (thử sửa tải nhanh + 11b + 12b) và 1 `[mac] nop` (bản nộp + ảnh, cùng tệp). Khoảng 30 + 25 phút máy Mac
  ≈ 55 phút × 0,06 USD ≈ 3,3 USD. Ảnh App Store đã có (lượt 3) vẫn dùng được nếu chủ quán duyệt; lượt `nop` mới sẽ chụp lại cùng cách.
- (b) chỉ 1 lượt `goi`: cổng IOS-3 phải nhận lượt 3 dù tệp đã khác → nới cổng (trái K8) — KHÔNG đề xuất.
- (c) dừng IOS-3 ở đây, chuyển phần còn lại sang việc sau.
Trong lúc chờ: đã sửa xong mã + bài thử trên Linux (npm test chỉ còn đỏ cổng Mac), không đẩy `[mac]` nào.

## Chủ quán trả lời Câu hỏi 03.12 10:32 — chọn (a)
- Cho thêm 2 lượt `[mac]` (tổng 6): lượt 5 `[mac] goi` rồi lượt 6 `[mac] nop`, KHÔNG thêm nữa; hỏng tiếp → `## Câu hỏi` và dừng. Không đẩy gì khi máy Mac đang chạy.
- Khoá công khai THẬT (chủ quán tạo 03.12, base64 32 byte — đã kiểm): `ci/goi_that.json` `khoa_cong_khai` = `1LR4+EebzmTSa/h7jgWkdY4Omv883us3TgHkitraj1I=`, điền CÙNG lần đẩy
  lượt 5. Khoá riêng ở GitHub Secrets `TQD_GOI_KHOA_RIENG` — máy không đụng. Info.plist trong kho vẫn RỖNG (K-GOI, B2 giữ nguyên). Ca C3 vẫn ghi khoá THỬ tạm rồi trả lại
  đúng bản có khoá thật (trap chép lại `ci/goi_that.json`).

## Máy Mac — lượt 5 KẾT QUẢ (c7b01e2, `[mac] goi`, Tổng 2326 s · ĐẠT, không ca nào ✗) — `viec/IOS-3/so_anh/luot5/`
- Xanh đủ: IOS-1 (mở, chụp, mất POS) · IOS-2 · A1 D11 + D11b (App ngắt 17 s sau khi chạy) · A2 D8a–d · A4 D2b2 + D12 (chuẩn bị), 12a–c · D1b.
- Đã ghi vào thu_IOS1, thu_IOS2 (MAC = lượt 5) và thu_IOS3 (lượt 5; lượt 3 bỏ vì tệp đổi — lượt 6 `nop` thay). Tổng 2326 s ≈ 39 phút — sát 45 phút.

## Phát hiện — 03.12 (lượt 5) — SỬA SAU RÀ SOÁT VÒNG 1: chỉ lần tải ĐẦU chậm (~74 s); các lần sau 2–3 s (log_tu_cap_nhat.txt lượt 5 dòng 11–12: gói THỬ 2
04:42:58,3 → 04:43:00,3; dòng 20–21: gói 7777 04:44:32,0 → 04:44:35,2) → nhiều khả năng máy ảo / https vừa khởi động, KHÔNG phải hạn tổng. Phần dưới là bản ghi gốc
(kết luận "vẫn chậm" là quá tay — đã so lần đầu IOS-3 với mọi lần IOS-2). Việc sau vẫn nên đo lần tải đầu (IOS-2 lần đầu 1–8 s).
### (bản ghi gốc) tải gói thử vẫn chậm, chưa rõ nguyên nhân (không chặn: các ca đều đạt)
- Từ "goi.json hợp lệ" tới "tải xong gói" (log_tu_cap_nhat.txt): IOS-2 lượt 2–9: 1–8 s · IOS-3 lượt 4 (phiên mới mỗi tệp): ~94 s · lượt 5 (một phiên chung, như IOS-2): ~74 s
  (04:40:05 → 04:41:18). Cùng Xcode 26.3, cùng iPhone 16e iOS 26.2, cùng gói web, nơi đặt gói chỉ thêm nhánh `cham_dau.txt`. Khác biệt còn lại với mã IOS-2:
  `timeoutIntervalForResource` (hạn tổng A1) thay cho kiểm `Date() > han` mỗi byte; và phiên riêng cho goi.json. Chưa đo được nguyên nhân (hết lượt Mac).
- Đề xuất việc sau: một lượt Mac đo riêng (bật / tắt `timeoutIntervalForResource`, đọc theo khối thay vì từng byte) trước khi có gói thật trên goi.tuquyduong.com.
  Ảnh hưởng khách: chỉ thời gian TẢI NỀN gói mới (App vẫn chạy gói đang có); chưa có gói thật nên hiện chưa ai bị.

## Máy Mac — lượt 6 KẾT QUẢ (45b857d, `[mac] nop`, Tổng 1161 s · ĐẠT) — `viec/IOS-3/so_anh/luot6/tom_tat.md`
- C3 ĐẠT: bản nộp không ký dựng thật (App.xcarchive), kiem_ban_nop 22 điều kiện ✓; 4 bản hỏng đều HỎNG đúng chỗ (pos_gia.txt · TQDGoiKhoa rỗng · câu vị trí · bản chép
  chụp ảnh: anh_may_mau.js + appStartPath). goi_that.json trả lại đúng bản có khoá thật.
- 12 ảnh App Store chụp lại (cùng cách lượt 3, App gọi POS giả 17–27 lời gọi / ảnh) → `viec/IOS-3/anh_app_store/` (xem.html). thu_IOS3 MAC = lượt 5 + lượt 6.
- **npm test 24 đạt · 0 hỏng** (thu_IOS1 24/0 · thu_IOS2 31/0 · thu_IOS3 72/0). Đột biến tay **28 bị bắt · 0 lọt**, đối chứng xanh. Đã dùng 6/6 lượt `[mac]`.

## Câu hỏi — 03.12 12:26 (cổng CHẠY đỏ A11 / HOC-1(d) — máy không sửa được: tu_chay/** là tệp cấm)
Cổng tĩnh: chỉ còn chờ dòng HEAD ĐÃ KIỂM (ghi cuối). Cổng chạy: 2 lý do, cùng một gốc:
- Luật HOC-1(d) (`tu_chay/cong.js:328-336`): bài cũ được miễn (phiếu ## Bài thử cũ sửa: thu_IOS1, thu_IOS2) thì BẢN GỐC của bài (ở mốc eacce59) phải XANH trên code mới.
- Bản gốc thu_IOS1 khoá cứng băm 26 tệp = đúng tệp IOS-2 lượt 9 (0c57683); bản gốc thu_IOS2 khoá băm 36 tệp + đòi MỌI tệp dưới ios/ nằm trong băm.
  Phiếu IOS-3 BẮT sửa TQDGoi.swift (A1), TQDKhung.swift (A2), ci/mac_dung.sh (A1/A4) và THÊM ios/App/App/PrivacyInfo.xcprivacy (D4) → hai bản gốc không thể xanh
  trên bất kỳ code nào làm đúng phiếu (đỏ ở đúng 3 dòng băm; mọi dòng khác của bản gốc đều xanh — xem cổng chạy).
- Bản mới KHÔNG yếu hơn: băm tệp vẫn kiểm (cong_mac.js `bamGop` = tệp ở sha đã chạy Mac), thêm đối chiếu trùng byte nhánh ket-qua-mac, dòng cuối "· ĐẠT" không cờ /m,
  ca bắt buộc phải ✓ (thu_IOS1 4 ca, thu_IOS2 15 ca); lượt Mac 5 (c7b01e2) ĐẠT đủ ca IOS-1 + IOS-2.
- Đề xuất: (a) chat / chủ quán duyệt tay ngoại lệ HOC-1(d) cho 2 dòng băm này khi gộp IOS-3 (ghi vào sổ việc), và việc sau cho cổng: bài miễn có cổng băm Mac thì bản
  gốc được phép đỏ ĐÚNG ở dòng băm khi tệp băm nằm trong Phạm vi phiếu; (b) phương án khác do chat chọn. Máy KHÔNG đụng tu_chay/.
- Trong lúc chờ: chạy /ra-soat (không phụ thuộc). Chưa ghi HEAD ĐÃ KIỂM (cổng chạy chưa xanh).

## Bài thử cũ sửa (IOS-3)
- `cong_cu/thu_IOS1.js`, `cong_cu/thu_IOS2.js`: cổng Mac qua `cong_cu/cong_mac.js` (A3) + ca bắt buộc `CAN_CA` (lượt `nop` không chạy ca IOS-1 / IOS-2).
- `cong_cu/thu_IOS3.js` B1 (bài của việc này): trước nhận khoá rỗng HOẶC base64 32 byte → nay đòi ĐÚNG khoá thật chủ quán chốt (khoá rỗng / khoá khác → đỏ; đột biến
  `VS-goi-that-khoa-khac`, `VS-goi-that-khoa-rong`). B2 (Info.plist kho rỗng) giữ nguyên. B3 / C2 vẫn thử khoá rỗng trên kho tạm.

## Chủ quán chốt — 03.12 (trả lời 3 điểm báo trong chat)
1. `ci/lay_goi_web.sh` chạy trơn LUÔN dùng POS giả; chỉ bản nộp (`bash ci/lay_goi_web.sh www` trong dung_ban_nop) dùng POS thật — ĐỒNG Ý.
2. Ảnh 4 (Kết quả thể trạng): bản chép chụp ảnh bấm hộ "Xem kết" ở Trang chủ một lần — ĐỒNG Ý.
3. Ảnh 6: màn Mã thành viên (`/mathanhvien`) thay màn danh sách Tài khoản — ĐỒNG Ý.
- Việc thêm (chủ quán giao): `ci/kiem_ban_nop.sh` chặn bản nộp có `anh_may_mau.js` trong `public/` (tệp hoặc chuỗi trong html/js) hoặc có `server.appStartPath` (kèm
  `server.url`) trong `capacitor.config.json` ở gốc App. Đã làm: thu_IOS3 C2 thêm 5 ca hỏng (tệp, index.html nạp, appStartPath, server.url, thiếu cấu hình gốc) · ca Mac C3
  thêm bản chép hỏng thứ 4 giống bản chép chụp ảnh (`hong_ban ban_chup_anh`) · đột biến tay `VS-kiem-nhan-anh-may-mau`, `VS-kiem-nhan-appStartPath`. Thử trên Mac ở lượt `[mac]` sau.

## Phát hiện — 03.12 (trong lúc chờ lượt Mac 1)
- `ci/mac_nop.sh` (lượt 1, sha dadf04f) đặt `server.appStartPath` vào `public/capacitor.config.json` — SAI CHỖ: Capacitor đọc cấu hình ở GỐC App
  (node_modules/@capacitor/ios/Capacitor/Capacitor/CAPInstanceDescriptor.m:18 — `[NSBundle mainBundle] URLForResource:@"capacitor.config"`). Lượt 1 nhiều khả năng
  hỏng phần ảnh (không có tệp đó trong public/ → bản chép dừng) → đã sửa sang `App.app/capacitor.config.json` + bài thử tĩnh + đột biến `VS-mac-nop-sua-config-public`.
  Bài thử C2 giả .app cũng đã đặt cấu hình ở gốc App cho đúng thật. Lượt 1 vẫn có ích cho C3 (bản nộp) và IOS-1.

## Rà soát vòng 1 — 03.12 (agent độc lập, /ra-soat) — chép NGUYÊN báo cáo
KHÔNG ĐẠT

(Soát chỉ đọc: không sửa / commit / push. Đã chạy `node cong_cu/thu_IOS3.js` → 72 đạt · 0 hỏng; đọc log lượt 5–6 trên ket-qua-mac bằng `git show`.)

LỖI TÌM ĐƯỢC:
1. ci/mac_nop.sh:87-118 + ci/mac_dung.sh:18 — `c3()` dùng `set -e` (:88) nhưng được gọi trong `if "$@"` của `buoc` (mac_dung.sh:18) → bash TẮT `set -e` trong ngữ cảnh đó (kể cả vỏ con; đã chạy thử tối giản: `false` không dừng, hàm vẫn "DAT"). Hệ quả: "- ✓ C3" chỉ phản ánh lệnh CUỐI (:117, 2 grep của bản chép chụp ảnh); grep `./PrivacyInfo.xcprivacy` (:99) và 3 ca đỏ phiếu C3 bắt buộc `hong_ban pos_gia / khoa_rong / cau_vi_tri` (:113-115) có hỏng thì C3 vẫn ✓. Cổng `CAN_CA /^- ✓ C3 ban nop /` (thu_IOS3.js:255) tin dòng này. Lượt 6 tình cờ đúng (đã đọc c3_hong_pos_gia/khoa_rong/cau_vi_tri.log trên ket-qua-mac: đều có ✗ đúng chỗ) nhưng cổng không kiểm → hồi quy sau sẽ lọt. Cách gọn: nối các bước bằng `&&` / `|| exit 1` mỗi dòng, hoặc thu_IOS3 đọc `c3_hong_*.log` trên ket-qua-mac; thêm đột biến "bỏ `hong_ban pos_gia`". — K3 (bài Mac báo đạt mà không kiểm)
2. ios/App/App/TQDKhung.swift:125,140 + cong_cu/thu_IOS3.js:40 — A2 chỉ là regex chữ, không neo đầu dòng: `// boNghe.forEach { nc.removeObserver($0) }` + `// deinit {…}` (chú thích) vẫn xanh; không ca Mac nào thử việc GỠ (D8 chỉ thử nghe; thực tế capacitorDidLoad chạy 1 lần/màn nên boNghe luôn rỗng lúc gỡ, deinit màn gốc không bao giờ chạy). Chỉ cổng băm giữ — và cổng băm tự xanh lại sau lượt Mac kế. Tương tự thu_IOS3.js:28 (A1 `timeoutIntervalForResource = gio`) và :122-126 (C1 danh sách chuỗi, chế độ ký chưa từng chạy) — A1 có D11b chạy thật bù; A2 và C1-ký thì không. — K3 (marker suông)
3. ci/goi_that.json:3 (commit c7b01e2), thu_IOS3.js:92-94, dot_bien_tay.js:29-30 — lệch phiếu B1 + mục Cấm ("máy KHÔNG điền khoa_cong_khai thật (chat điền bằng commit riêng)"): máy tự điền khoá công khai, chung commit `[mac]`. Căn cứ duy nhất là lời ghi trang_thai.md:100-104 "chủ quán trả lời"; không có commit chat riêng. Khoá chép cứng 3 chỗ. Cần chat xác nhận. (Khoá CÔNG KHAI — không phải bí mật.) — K1 / phạm vi
4. viec/IOS-3/ke_hoach.md — tự ghi "bảng HIỆN HÀNH" nhưng lệch code nhiều chỗ: :3 trỏ nguồn `viec/IOS-2/dinh_dang_goi.md` (hiện hành là viec/IOS-3/); :8 / :74 "layCoChan tự tạo phiên riêng mỗi lần, bỏ tham số phien" — code có tham số `phien` (TQDGoi.swift:126) + phiên chung (:159), thu_IOS3:28 còn CẤM layCoChan tạo phiên; :8 "gói ~10 tệp" (thực ~41 tệp, may_goi.log); :9 "≤ 25 s" (code 30 s, mac_dung ca 11b); :12 "mở lại chạy THỬ 1" (code so gói TRUOC = THU2B); :16 / :79 "khoá rỗng trong kho" (nay khoá thật); :35 "Mac thêm `plutil -lint` trong kiem_ban_nop" (không có — kiem_ban_nop.sh:18 chỉ `-convert xml1`); :64 "tối đa 4 lượt" (đã 6); :68 "38 phút" (code 2340 s = 39 phút, mac_nop.sh:19); :81 "3 ca đỏ" (nay 4). — K1
5. viec/IOS-3/dinh_dang_goi.md:18 — số dòng sai: `ci/lay_goi_web.sh:25` thực ở :26 (`date +%s > goi_so.txt`); `TQDGoi.swift:145` (nhật ký CU) thực ở :153 (:145 là `MainActor.run`). (Các trích khác đã đối chiếu đúng: :57, :75, :119, :126, :137, TQDKhung:126.) — K1
6. viec/IOS-3/trang_thai.md:110-115 (Phát hiện "tải gói vẫn chậm ~74 s") — kết luận quá tay: log lượt 5 (log_tu_cap_nhat.txt:3-4, 11-12, 20-21) cho thấy chỉ lần tải ĐẦU 74 s; gói THỬ 2 cùng cỡ tải 2 s (04:42:58 → 04:43:00), gói NEN 3 s → nhiều khả năng máy ảo vừa bật, không phải `timeoutIntervalForResource`. trang_thai.md:16 ("TQDGoi.swift:118, phiên riêng mỗi lần") và :17 ("TQDKhung.swift:126-129"; thực gỡ ở :125, thêm :126-132) cũng đã cũ. — K1

NGHI NGỜ:
- ci/kiem_ban_nop.sh:40 (K5 chặn oan): mẫu `'8791'` khớp mọi đoạn 4 chữ số trong JS/CSS/.map đã nén (hằng, dữ liệu, mã băm tên tệp). Gói thật ab97385 qua ở lượt 6, nhưng SHA App web mới có thể bị chặn oan. Nên khớp `localhost:8791` / `:8791` (nơi đặt gói thử là `https://localhost:8791` theo may_goi.log). Tương tự nếu APP-KH bật sourcemap (.map) thì `sourcesContent` có thể chứa "localhost" của chế độ dev.
- TQDGoi.swift:159 (K5): hạn 60 s là MỖI tệp; tệp lớn nhất ~855 KB (www/assets/index-*.js) cần ≥ ~14 KB/s — 2G/EDGE yếu sẽ quá hạn mỗi lần mở → khách đó không bao giờ nhận gói mới (App vẫn chạy gói cũ, không vỡ). Đúng chữ phiếu A1 ("mỗi lần gọi").
- TQDKhung.swift:140: `deinit` đọc `boNghe` (main-actor). Swift 5.0 (pbxproj:327, 348) — không cảnh báo (log xcodebuild lượt 5 không có warning TQD*); chuyển Swift 6 sẽ thành lỗi "non-sendable từ deinit không cô lập".
- kiem_ban_nop.sh không kiểm `CapacitorHttp` trong capacitor.config.json (CLAUDE.md §3, CHECKLIST_CODE A4), không kiểm CFBundleVersion = SO_BAN_DUNG.
- PrivacyInfo khai đúng bảng phiếu D2, nhưng hợp đồng /api/kh có `ngay_sinh` (pos_gia.js KHACH) — nếu App web thu ngày sinh thì có thể thiếu "OtherDataTypes". Câu cho chủ quán; máy đúng phiếu.
- Ảnh: pin có tia sét (đang sạc) lệch "pin đầy" E1 — đã báo chủ quán; tiêu đề sát tai thỏ (App web); ảnh 4 là màn kết quả sức khoẻ — chủ quán soát theo 1.4.1.
- kiem_tra_truoc_khi_giao.js: K-RIENGTU nằm trong `if (plist != null)` → thiếu Info.plist thì bỏ qua lặng lẽ (thu_IOS3:207 bù).
- Đột biến tay: phần lớn đột biến ở tệp nằm trong danh sách băm được bắt "nhờ" cổng băm (sửa bất kỳ chữ nào cũng đỏ) → 28/28 chưa chứng minh từng bài riêng có giá trị. Nên chạy đột biến với cổng băm tạm tắt.

NGHIỆM THU: 23/25 mục có bằng chứng · mục thiếu: F3 (cổng chạy còn đỏ A11/HOC-1(d), chưa ghi HEAD ĐÃ KIỂM — trang_thai.md:123-133), B1 (lệch phiếu: khoá do máy điền, chưa có chat xác nhận).
- A1 ✓ TQDGoi.swift:119-135,139-163; thu_IOS3:28-36; lượt 5 D11, D11b (17 s), D11c · A2 ✓ một phần TQDKhung.swift:124-140; thu_IOS3:40 (chỉ chữ); lượt 5 D8a–d · A3 ✓ cong_mac.js:26-63; thu_IOS3:63-75; thu_IOS1:66-70; thu_IOS2:100-104 · A4 ✓ lượt 5 D2b2, D12 (chuẩn bị), 12a-c · A5 ✓ thu_IOS3:78-88 (tài liệu chép viec/IOS-3 vì IOS-2 ngoài Phạm vi) · B2 ✓ Info.plist:71-74; thu_IOS3:96; K-GOI · B3 ✓ thu_IOS3:106-111 · C1 ✓ (`--khong-ky`) lượt 6 CFBundleVersion 1 / 1.0.0; thu_IOS3:112-132 (chế độ ký chỉ chữ) · C2 ✓ thu_IOS3:155-188 (đạt + 26 hỏng + khoá rỗng) · C3 ✓ log lượt 6 (cổng không kiểm — lỗi 1) · D1–D4 ✓ PrivacyInfo; thu_IOS3:195-207; pbxproj; lượt 6 `./PrivacyInfo.xcprivacy` · E1 ✓ (trừ pin sạc), E2 ✓ thu_IOS3:210-223 · E3 ✓ pos_gia.js `--anh`, may_mau.json chỉ dữ liệu mẫu 0900000000 · E4 ✓ E1b trùng byte ket-qua-mac (thu_IOS3:259-275) · F1 ✓ bang_chung_do.txt · F2 ✓ 28 đột biến, đủ 10 mục phiếu · F4 ✓ 6 lượt (chủ quán cho, trang_thai:100) · F5 đang chạy · F6 ✓ Giai đoạn A–E.

An toàn (mục 5): dung_ban_nop.sh không in giá trị ASC_* / TEAM_ID (chỉ kiểm có/không :25-27; log ký để tạm, in đã che :48-52) ✓ · khoá THỬ không lọt commit (mac.yml:64-65 chỉ `git add ket_qua`; trap mac_nop.sh:89 trả `ci/goi_that.json`) ✓ · Info.plist kho rỗng TQDGoiDiaChi/Khoa ✓ · câu §8 nguyên văn (Info.plist:30) ✓ · không server.url / CapacitorHttp / plugin mới (package.json không đổi) ✓ · không gọi POS thật (C3 dựng với POS thật nhưng không mở; ảnh dùng bản Debug POS giả) ✓.

CHƯA SOÁT ĐƯỢC: chế độ ký thật (cần bí mật) + xuất .ipa / tải lên; `PrivacyInfo.xcprivacy` của IONGeolocationLib (SPM, không có trong node_modules; lượt 6 không liệt kê nó trong .app) — grep node_modules/@capacitor không thấy UserDefaults / mốc giờ tệp, bảng D3 hợp lý; nguyên nhân 74 s lần tải đầu; hành vi Swift lúc chạy ngoài những gì log Mac cho thấy; chữ trên 11/12 ảnh (chỉ xem 2_menu 1206 — không thấy "thử" / lỗi).

BÀI HỌC:
- KHOÁ: script Mac cấm dựa vào `set -e` trong hàm gọi qua `if` / `&&` (luật người gác: grep `set -e` trong hàm / vỏ con của ci/*.sh); thêm đột biến "bỏ một `hong_ban`" và "bỏ grep PrivacyInfo" vào mac_nop.sh; cổng Mac đọc log từng ca con (`c3_hong_*.log`) thay vì một dòng ✓ gộp.
- KHOÁ: bài kiểm chữ trên Swift phải bỏ chú thích trước khi dò (như thu_IOS3:233 làm với mac_nop); thêm đột biến kiểu "biến thành chú thích".
- NGUYÊN TẮC (KHUON_LOI): (a) dò chuỗi cấm trong gói dựng phải khớp ngữ cảnh đủ (`localhost:8791`), không đoạn số trần (K5); (b) "Phát hiện" hiệu năng phải so cùng loại lần đo (lần đầu với lần đầu, máy ảo nóng với nóng) trước khi ghi (K1); (c) tệp "bảng hiện hành" (ke_hoach.md) sửa cùng commit với code đổi phương án.

## Sửa sau rà soát vòng 1 — 03.12
Ràng buộc: mọi tệp trong danh sách băm Mac (ci/*.sh, Swift, Info.plist, pbxproj…) sửa là lượt 5 + 6 mất giá trị, mà đã dùng 6/6 lượt `[mac]` → vòng này chỉ sửa BÀI THỬ +
TÀI LIỆU; lỗi trong tệp băm chuyển việc sau (dưới).
1. Lỗi 1 (C3 `set -e` bị tắt) — sửa ở cổng: thu_IOS3 ca mới **C3b** đọc thẳng log từng ca con trên ket-qua-mac của lượt có "- ✓ C3": `c3_dung_ban_nop.log` có
   "✓ BẢN NỘP ĐẠT", `c3_ban_nop.txt` có `./PrivacyInfo.xcprivacy`, 4 `c3_hong_*.log` đều "✗ BẢN NỘP HỎNG" + ✗ đúng điều kiện. Lượt 6 qua. Sửa `ci/mac_nop.sh` (`|| exit 1`) → việc sau.
2. Lỗi 2 (kiểm chữ suông) — thu_IOS3 A1/A2 dò trên mã ĐÃ BỎ chú thích (`boChuThich`); đột biến mới `VS-go-bo-nghe-thanh-chu-thich`, `VS-deinit-thanh-chu-thich`,
   `VS-han-tong-thanh-chu-thich` đều bị bắt. Ca Mac thử riêng việc GỠ bộ nghe + chế độ ký thật → việc sau (cần Mac / bí mật).
3. Lỗi 3 (khoá công khai do máy điền) — căn cứ: chủ quán gửi trong phiên này 03.12 (tin nhắn trả lời Câu hỏi 10:32): "điền khoá công khai THẬT vào ci/goi_that.json trường
   khoa_cong_khai = 1LR4+…j1I= … Trước lượt [mac] goi, cùng lần đẩy đó (không đẩy riêng)" — lời chủ quán ghi đè mục Cấm của phiếu cho riêng việc này. Đề nghị chat xác nhận
   khi gộp. Khoá là khoá CÔNG KHAI (không bí mật); khoá riêng không đụng.
4. Lỗi 4 — ke_hoach.md sửa đủ 10 chỗ đã nêu (nguồn tài liệu, A1 phiên chung, ~41 tệp, ≤ 30 s, 12b TRUOC, khoá thật, không `plutil -lint`, 6 lượt, 39 phút, 4 ca đỏ) + thêm rủi ro `8791`.
5. Lỗi 5 — dinh_dang_goi.md:18 số dòng sửa: `ci/lay_goi_web.sh:26`, `TQDGoi.swift:153`.
6. Lỗi 6 — Phát hiện "tải chậm" sửa (chỉ lần đầu chậm; lần sau 2–3 s); đính chính số dòng dưới Giai đoạn A.
- Đột biến tay: nay chỉ tính "bị bắt" khi có ca ✗ NGOÀI cổng băm Mac (đáp NGHI NGỜ cuối) → **31 bị bắt · 0 lọt**, đối chứng xanh 73/0.

## Chuyển sang việc sau (từ rà soát vòng 1 — đều nằm trong tệp băm Mac / cần Mac hoặc bí mật)
- `ci/mac_nop.sh` `c3()`: thêm `|| exit 1` mỗi bước (set -e bị tắt trong `if` của buoc) + luật người gác / bài: cấm dựa vào `set -e` trong hàm gọi qua `if`/`&&`.
- `ci/kiem_ban_nop.sh:40`: mẫu `'8791'` trần → `localhost:8791` (K5: có thể chặn oan SHA App web sau); thêm kiểm `CapacitorHttp` + CFBundleVersion = SO_BAN_DUNG; xem `.map`.
- Ca Mac thử riêng việc gỡ bộ nghe (A2) — hiện chỉ bài chữ; chế độ ký thật của dung_ban_nop (cần Secrets — workflow chat).
- `TQDKhung.swift:140` `deinit` đọc thuộc tính main-actor: ổn ở Swift 5, thành lỗi khi lên Swift 6.
- Hạn 60 s / tệp: mạng rất yếu (< ~14 KB/s với tệp 855 KB) không bao giờ nhận gói mới — cân nhắc hạn theo cỡ tệp.
- Đo lần tải gói ĐẦU (74 s lượt 5 vs 1–8 s IOS-2).
- Câu cho chủ quán: App web có thu `ngay_sinh` không → nếu có, PrivacyInfo có thể cần "OtherDataTypes"; ảnh 4 (kết quả sức khoẻ) soát theo App Store 1.4.1; pin ảnh đang sạc.
- Cổng tu_chay A11 / HOC-1(d) (Câu hỏi 12:26).

## Bài học (IOS-3)
- Đọc ĐÚNG nơi khung đọc trước khi sửa cấu hình: Capacitor đọc `capacitor.config.json` ở GỐC App (CAPInstanceDescriptor.m:18) và `appStartPath` đòi một TỆP có thật
  (CAPBridgeViewController.swift:172) — đoán sai tốn 2 lượt Mac. → NGUYÊN TẮC: tính năng Capacitor dùng lần đầu phải trích file:dòng mã Capacitor trong ke_hoach trước lượt Mac.
- Bài thử ảnh / ca Mac phải chứng minh App CHẠY (POS giả nhận lời gọi), không chỉ cỡ tệp: lượt 2 "đạt" 6 ảnh màn hình chính. → KHOÁ: E1b + "App không gọi POS giả → hỏng".
- Cổng Mac phải đòi CA BẮT BUỘC, không chỉ dòng Tổng + băm (lượt `nop` ĐẠT làm xanh cả phần `goi` chưa chạy) và đọc log ca con thay vì dòng ✓ gộp (set -e bị tắt
  trong `if`). → KHOÁ: `canCa` (cong_mac.js), C3b.
- Đổi cách tải mạng phải so thời gian tải với bản trước TRÊN CÙNG loại lần đo (lần đầu với lần đầu) trước khi ghi Phát hiện.
- Tốn phút Mac: tính trước thời gian mỗi phần (45 phút / lượt), có cơ chế "sắp hết giờ thì bỏ phần còn lại" để luôn có dòng Tổng; mac.yml huỷ lượt đang chạy khi có đẩy mới.

## Báo cáo 7 mục — BẢN CUỐI (03.12) — IOS-3 DỪNG chờ 2 điểm (Câu hỏi 12:26 cổng A11/HOC-1(d); chat xác nhận khoá công khai — rà soát vòng 1 lỗi 3)
1. **VIỆC**: IOS-3 — A: hạn tải tổng (một phiên chung), gỡ bộ nghe, cổng Mac đối chiếu ket-qua-mac + ca bắt buộc, ca Mac D11b/D2b/D12, chữ cũ · B: địa chỉ + khoá công khai thật
   vào bản dựng (Info.plist kho rỗng) · C: dựng + kiểm bản nộp App Store (ký tự động bằng khoá ASC / không ký) · D: PrivacyInfo.xcprivacy · E: 12 ảnh App Store
   (`viec/IOS-3/anh_app_store/xem.html`) · F: bài thử, đột biến, cổng, báo cáo.
2. **ĐÃ SỬA**: ios/App/App/ (TQDGoi.swift, TQDKhung.swift, PrivacyInfo.xcprivacy mới, project.pbxproj) · ci/ (dung_ban_nop.sh, kiem_ban_nop.sh, mac_nop.sh, doc_plist.js,
   goi_that.json mới; mac_dung.sh, lay_goi_web.sh, ky_goi.js) · cong_cu/ (cong_mac.js, thu_IOS3.js, anh_app_store/{hat_giong,png_rgb}.js + may_mau.json mới; thu_IOS1/2.js,
   pos_gia.js --anh, may_goi_thu.js, vec_thu_goi.json) · goi_web.json (POS thật) · kiem_tra_truoc_khi_giao.js (K-RIENGTU) · .gitignore · viec/IOS-3/**.
3. **BÀI THỬ**: `npm test` 24 đạt · 0 hỏng; `npm test -- --day-du` 24/0 (gói web dựng lại = POS giả). thu_IOS3 73 ca (đỏ trên gốc eacce59 — bang_chung_do.txt), thu_IOS1 24,
   thu_IOS2 31. Đột biến tay 31 bị bắt · 0 lọt (chỉ tính khi đỏ NGOÀI cổng băm), đối chứng xanh. Máy Mac 6/6 lượt (chủ quán cho thêm 2): lượt 5 `goi` c7b01e2 ĐẠT đủ ca,
   lượt 6 `nop` 45b857d ĐẠT (bản nộp + 12 ảnh). Cổng tĩnh: chỉ thiếu dòng HEAD ĐÃ KIỂM (ghi dưới). Cổng chạy: ĐỎ 2 lý do A11 / HOC-1(d) — xung đột phiếu ↔ luật cổng
   (Câu hỏi 12:26), máy không sửa tu_chay.
4. **ĐÃ RÀ K4**: mọi chỗ gọi layCoChan (2) + tạo phiên (phienHan 2 chỗ) · bộ nghe (2 addObserver + deinit) · mọi đường đặt TQDGoiDiaChi/Khoa (kho rỗng · mac_dung bản thử ·
   dung_ban_nop bản nộp) · mọi chỗ đọc tom_tat Mac (thu_IOS1/2/3 → cong_mac) · mọi đường dựng gói web (trơn = POS giả · `--pos-gia` · `www` = POS thật chỉ trong dung_ban_nop).
5. **CHƯA KIỂM**: chế độ ký thật + tải lên App Store (cần Secrets — workflow chat) · ca Mac thử riêng việc GỠ bộ nghe · lần tải gói đầu 74 s chưa rõ nguyên nhân ·
   PrivacyInfo của IONGeolocationLib · danh sách "Chuyển sang việc sau" ở trên (mac_nop `set -e`, mẫu `8791`, Swift 6 deinit, hạn 60 s mạng yếu, ngay_sinh).
6. **GIT**: nhánh `viec/IOS-3` (đã đẩy); `[mac]` 6 lượt (4 phiếu + 2 chủ quán cho); không merge, không PR, không đụng main. Rà soát vòng 1 KHÔNG ĐẠT → vòng sửa 1 (bài thử +
   tài liệu); lỗi còn lại nằm trong tệp băm Mac → chuyển việc sau.
7. **BÀI HỌC**: mục "## Bài học (IOS-3)" ở trên + dòng BÀI HỌC của rà soát vòng 1.

## Ảnh hưởng tới POS / App KH: không
Lệnh ra ngoài kho (chỉ ĐỌC): `bash ci/lay_goi_web.sh` / `npm test -- --day-du` (git fetch --depth 1 APP-KH ab97385 vào thư mục tạm + npm ci từ registry); agent đọc trang
công khai raw.githubusercontent.com của APP-KH (thiet_ke/app_kh_demo.html, mã App web); `git fetch` nhánh `ket-qua-mac` của KHO NÀY (ci/doc_ket_qua_mac.sh). Không commit /
push / PR / issue ở APP-KH hay POS. Không gọi POS thật (POS giả cổng 8790; bản nộp C3 dựng với POS thật nhưng không mở). Không dùng SĐT / dữ liệu khách (khách mẫu 0900 000 000).

Kiểm cuối ở 4f70178 (cây sạch): `npm test` 24/0 · `npm test -- --day-du` 24/0 · `node viec/IOS-3/dot_bien_tay.js` 31/0 · cổng tĩnh chỉ thiếu dòng dưới · cổng chạy đỏ A11/HOC-1(d)
(Câu hỏi 12:26). IOS-3 DỪNG — không merge, không PR, không làm việc sau.
HEAD ĐÃ KIỂM: 4f70178

## Chat iPhone — soát cuối + trả lời 2 điểm chờ (03.12 13:20 giờ VN)
1. **Khoá công khai (rà soát lỗi 3):** chat XÁC NHẬN chủ quán cho máy điền trong phiên. NHƯNG chủ quán đã tạo lại cặp khoá lúc 11:18 (cặp `1LR4…j1I=` BỎ, khoá riêng
   của nó không dùng). Chat sửa bằng commit riêng (đúng phiếu B1): `ci/goi_that.json`, `cong_cu/thu_IOS3.js` (KHOA_THAT), `viec/IOS-3/dot_bien_tay.js` (2 đột biến khoá)
   → `zoRMEeg/I2vGd/QUWtOutKqMLElEMO8abzX/n+pv9OI=` (base64 32 byte, đã kiểm). `ci/goi_that.json` KHÔNG nằm trong danh sách băm Mac (TEP_MAC thu_IOS1/2/3) → lượt 5–6
   vẫn giữ giá trị. Sau sửa: `node kiem_tra_truoc_khi_giao.js` 24 đạt · 0 hỏng (thu_IOS3 73/0); `dot_bien_tay.js` 31 bị bắt · 0 lọt (VS-goi-that-khoa-khac / -rong bị bắt).
   Các dòng cũ ghi `1LR4…` ở trên (Chủ quán trả lời 10:32, rà soát) giữ làm dấu vết — khoá hiện hành là `zoRMEe…9OI=`.
2. **Cổng chạy A11 / HOC-1(d) (Câu hỏi 12:26):** chat DUYỆT TAY ngoại lệ khi gộp — bản gốc thu_IOS1 / thu_IOS2 chỉ đỏ ở dòng băm tệp mà phiếu IOS-3 BẮT sửa / thêm
   (A1, A2, A4, D4); bản mới không yếu hơn (băm + trùng byte ket-qua-mac + ca bắt buộc; lượt 5 ĐẠT đủ ca IOS-1 + IOS-2). Việc sau: sửa luật cổng trong tu_chay (bộ khung
   đóng băng tới khai trương → làm sau 07.12).
3. **Chuyển sang IOS-4 (nộp, có lượt Mac chụp lại ảnh sáng 07.12) — PHẢI làm trước khi dựng bản nộp:**
   - `ci/kiem_ban_nop.sh:40` mẫu `8791` trần → `localhost:8791` (gói App web mới có thể bị chặn oan đúng sáng nộp); thêm kiểm CapacitorHttp + CFBundleVersion.
   - `ci/mac_nop.sh` `c3()` thêm `|| exit 1` mỗi bước.
   - **PrivacyInfo + nhãn App Store thiếu NGÀY SINH:** App web thu ngày sinh (APP-KH `src/pages/HoSo.jsx:77-81`, quà sinh nhật), Chính sách đã duyệt có ghi (Điều 2.1)
     → thêm `NSPrivacyCollectedDataTypeOtherDataTypes` (Linked, không theo dõi, AppFunctionality); chat sửa nhãn App Store (Doc mục 4).
   - Còn lại (Swift 6 deinit, hạn 60 s / tệp, đo lần tải đầu, ca Mac gỡ bộ nghe, chế độ ký thật) → việc sau / IOS-TF.
4. Ảnh App Store lượt 6: chủ quán đã xem bố cục (6 màn, thứ tự giữ). Ảnh dùng để NỘP sẽ chụp lại ở IOS-4 sau khi App KH sửa vùng tai thỏ (thư
   `YEU_CAU_IOS_GUI_APPKH_03122026d.md`) + menu thật chủ quán gửi.
