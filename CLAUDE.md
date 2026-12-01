# App iPhone Tứ Quý Đường (APP-KH-IOS) — luật làm việc

Kho này BỌC App web khách hàng (kho `tuquyduong/APP-KH`, chạy ở `tuquyduong.com`) thành App iPhone bằng Capacitor, để khách cài từ App Store.
App iPhone **không có màn, chữ, tiền, điểm, giá, đơn của riêng nó**: mọi thứ khách thấy là App web (bản `main` của APP-KH) mang sẵn bên trong + tự cập nhật.
Khung iPhone chỉ thêm thứ web không làm được: nhắc việc trên máy, vị trí giao hàng, mở link ra ngoài, mở thẳng App từ link / QR, lối tắt biểu tượng, tự cập nhật an toàn.
Mỗi lỗi ở đây là khách thật thấy, hoặc Apple từ chối App.

@KHUON_LOI.md

---

## 1. Luật số 0 — đọc code thật, không tin hồ sơ
Mọi khẳng định về hành vi phải kèm file + số dòng vừa đọc, hoặc lệnh chạy được. Không có thì nói "chưa đọc".
Tài liệu sai lệch với code → code thắng, ghi `## Phát hiện`.

## 2. Ranh giới — KHÔNG sửa kho khác
- **APP-KH (App web) và POS chỉ ĐỌC** (kho công khai: `git clone --depth 1 https://github.com/tuquyduong/APP-KH`, `…/pos-tuquyduong/pos-tuquyduong`). Không commit, không push,
  không mở PR ở hai kho đó.
- Cần App web / POS đổi gì → KHÔNG tự làm: ghi `## Câu hỏi` (chặn việc) hoặc `## Phát hiện` (không chặn) trong `viec/<MÃ>/trang_thai.md`; chat App KH gửi thư.
- **Hợp đồng cầu nối** `thiet_ke/HOP_DONG_CAU_NOI_IOS.md` (chủ = App KH, bản chép ở đây, máy KHÔNG sửa): khung chỉ làm đúng các hàm + mã lỗi trong khối
  `HOP_DONG_CAU_NOI_MAY_DOC`. Khác hợp đồng → hỏi, không tự thêm.
- Hợp đồng POS `/api/kh`: App iPhone gọi POS CHỈ qua App web. Khung không gọi POS (trừ khi hợp đồng cầu nối ghi, vd v2 thẻ Ví).

## 3. Gói web bên trong App
- Lấy từ `main` APP-KH ở một SHA GHI RÕ (không nhánh, không bản đang làm dở), dựng bằng `npm ci && npm run build` với ĐÚNG `VITE_POS_API` / `VITE_ND_API` như Cloudflare
  (đọc ở APP-KH; không đoán).
- **KHÔNG** bật `server.url` (App phải tự chứa nội dung — Apple 4.2 + mất mạng vẫn mở). **KHÔNG** bật CapacitorHttp (App web gọi `fetch` như trên web; POS mở CORS
  `capacitor://localhost`).
- Tự cập nhật gói web: chỉ nhận gói (a) dựng từ `main` APP-KH, (b) qua bài thử, (c) có chữ ký đúng, (d) `cau_noi.json` ≤ số khung hỗ trợ. Gói mới không gọi `goiSanSang()`
  trong 10 giây → quay về gói trước. Có công tắc dừng cập nhật + quay về gói trước.

## 4. Bí mật Apple
- Khoá ký App, khoá App Store Connect, khoá thông báo, chứng chỉ thẻ Ví: CHỈ ở GitHub Secrets do chủ quán dán. Máy KHÔNG đọc, KHÔNG in, KHÔNG tạo, KHÔNG commit
  (`*.p8 *.p12 *.mobileprovision *.cer *.pem *.key` là file cấm).
- Workflow có dùng bí mật chỉ do chat viết (`.github/**` là file cấm của máy). Máy sửa được `ci/**` (script dựng chạy trên máy Mac — KHÔNG có bí mật).

## 5. Máy Mac (GitHub Actions)
- `.github/workflows/mac.yml` (chat viết) chạy `bash ci/mac_dung.sh` trên máy Mac **chỉ khi dòng đầu commit có chữ `[mac]`** (tiết kiệm phút Mac — ~0,06 USD/phút).
  Kết quả (log + ảnh iPhone ảo) được GHI VÀO NHÁNH `ket-qua-mac` ở `ket_qua/<nhánh>/<sha>/` — máy đọc bằng `git fetch origin ket-qua-mac` (máy không có GitHub API).
- Mỗi lần đẩy `[mac]` phải có lý do (đã xong một khối cần thử trên Mac). Không đẩy `[mac]` liên tục để dò lỗi — dò trên Linux trước.

## 6. Thử
- `npm test` = `node kiem_tra_truoc_khi_giao.js`: bộ kiểm tĩnh + mọi `cong_cu/thu_*.js` (in dòng cuối "n đạt · m hỏng"). `--day-du`: thêm dựng gói web + thử WebKit nếu có.
- Bài thử mới phải ĐỎ trên code gốc (cổng A11). Đột biến tay ≥ 1 VS-… cho mỗi chỗ vá (khuôn `viec/*/dot_bien_tay.js` của APP-KH).
- **So ảnh iPhone ↔ web:** ảnh màn trong iPhone ảo (máy Mac) so với ảnh App web cùng SHA, cùng cỡ 390×844 (và 375, 430), cùng POS giả — khác chỉ được ở vùng tai thỏ / thanh dưới.
- **POS giả**, không gọi POS thật, không dùng SĐT khách thật.

## 7. Luật Apple — `CHECKLIST_IOS.md` (đọc trước mỗi việc có giao diện / quyền / nộp)
4.2 phần riêng iPhone · 5.1.1 xoá tài khoản + quyền riêng tư · 3.1.3(e) thanh toán ngoài Apple cho đồ uống / dịch vụ tại quán · chữ sức khoẻ "tham khảo dưỡng sinh" ·
xin quyền chỉ khi khách bấm · nhãn riêng tư khai đúng.

## 8. Câu chữ đã chốt (chép NGUYÊN, không sửa)
- `NSLocationWhenInUseUsageDescription`: "Vị trí chỉ dùng để giao hàng — hãy bấm khi bạn đang ở nơi nhận hàng. Định vị chính xác giúp đơn được giao đúng nơi, đúng phí."
- Tên hiển thị dưới biểu tượng: "Tứ Quý Đường". Mã định danh App (bundle ID): `com.tuquyduong.app` (chốt một lần — không đổi).

## 9. Cách làm việc
- Bộ khung `tu_chay/` (chép từ APP-KH, tu-chay 1.8.1): phiếu `viec/<MÃ>/phieu.md` (máy KHÔNG sửa), `/lam-viec <MÃ>`, người gác, cổng, `/ra-soat`, tối đa 3 vòng sửa.
- Sổ việc `TIEN_DO_IOS.json`, máy không ghi.
- Trả lời / báo cáo bằng tiếng Việt, ít thuật ngữ.
- **Hỏi gì:** câu kỹ thuật thuần TRONG Phạm vi phiếu (cách viết, tên biến, thứ tự bước) → chọn phương án ít dòng + an toàn nhất, ghi lý do trong `ke_hoach.md`, làm tiếp.
  Câu nghiệp vụ / chữ cho khách / quyền máy / bí mật / chi phí / thêm thư viện / ra ngoài Phạm vi → `## Câu hỏi`, làm phần khác trong lúc chờ.

## 10. An toàn — KHÔNG TỰ Ý (chủ quán chốt 01.12 17:03)
Kho này xây SONG SONG, **không được ảnh hưởng gì tới POS và App KH đang chạy cho khách**. Máy CHỈ làm đúng phiếu. Những việc sau KHÔNG BAO GIỜ tự làm, kể cả khi thấy "có lợi":
1. Đụng kho APP-KH / POS (commit, push, PR, issue), gọi POS thật, dùng SĐT / dữ liệu khách thật.
2. Thêm thư viện / plugin / dịch vụ ngoài danh sách phiếu; đăng ký tài khoản; bấm gì trên App Store Connect / Apple Developer / GitHub cài đặt.
3. Tạo / đọc / in / chép khoá, chứng chỉ, bí mật; sửa `.github/**`, `.claude/**`, `tu_chay/**`, `thiet_ke/**`, `CLAUDE.md`, `CHECKLIST_*.md`, `TIEN_DO_IOS.json`.
4. Push nhánh khác `viec/<MÃ>` của phiếu; merge; tạo PR; đẩy `[mac]` quá số lượt phiếu cho.
5. Đổi câu chữ chủ quán đã chốt (§8), đổi mã định danh App, đổi chữ cho khách.
6. Làm việc của phiếu khác / việc sau (kể cả khi đã xong sớm) — xong thì DỪNG, báo cáo.

**Báo cáo theo giai đoạn** (để chủ quán và chat theo dõi mà không cần hỏi máy):
- Mỗi khối nghiệm thu (A, B, C, D của phiếu) xong → ghi mục `## Giai đoạn <khối> — <giờ>` vào `viec/<MÃ>/trang_thai.md`: đã làm gì (2–4 dòng), bài thử nào xanh, còn gì,
  có `## Câu hỏi` / `## Phát hiện` mới không → commit + push ngay.
- Gặp câu hỏi chặn việc → ghi `## Câu hỏi` (kể lại bằng lời thường + phương án đề xuất), commit, push, làm phần khác không phụ thuộc; hết phần làm được thì DỪNG.
- Cuối việc: báo cáo 7 mục + mục **"Ảnh hưởng tới POS / App KH: không"** (liệt kê lệnh đã chạy ra ngoài kho này, nếu có — chỉ được là `git clone` / `git ls-remote` đọc).
