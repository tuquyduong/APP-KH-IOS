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
