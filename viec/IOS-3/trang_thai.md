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
