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

## Phát hiện — 03.12 (lượt 5) — tải gói thử vẫn chậm, chưa rõ nguyên nhân (không chặn: các ca đều đạt)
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
