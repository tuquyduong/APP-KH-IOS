# IOS-1 — trạng thái

## Đối chiếu bản chụp (bước 1) — 01.12 10:15
- Nhánh: viec/IOS-1. Cây sạch. `git fetch origin viec/IOS-1` đạt.
- HEAD 0b85e6b · FETCH_HEAD 0b85e6b — bằng nhau, không kéo.
- `git log --oneline -3`:
  - 0b85e6b PHIEU: IOS-1
  - 4ef0a83 Create mac.yml
  - 23925fc Create cong.yml

## Câu hỏi — 01.12 10:18 (CHẶN VIỆC)

### 1. Người gác chặn đúng những lệnh phiếu IOS-1 cần
Bộ khung `tu_chay` (người gác chép từ App KH) chưa biết việc kiểu "App iPhone". Đã thử và bị chặn (đọc lý do ở `.claude/tu_chay/nguoi_gac.js`):
| Lệnh phiếu cần | Mã chặn | Dùng cho |
|---|---|---|
| `git ls-remote https://github.com/tuquyduong/APP-KH refs/heads/main` | GIT-LENH (chỉ cho status/diff/log/…, dòng 119) | A1 lấy SHA main |
| `git clone -q --depth 1 https://github.com/tuquyduong/APP-KH …` | GIT-LENH | A2/A3 dựng gói web thật trên Linux |
| `npm install --save-exact @capacitor/…` | NPM-LENH (npm chỉ test/ci/run/ls, dòng 760) | B1 cài 7 gói + sinh package-lock.json |
| `npx cap add ios` / `npx cap sync ios` | `npx` không có trong danh sách chương trình (dòng 116) | B3 sinh `ios/` |
| `bash ci/lay_goi_web.sh …` | B-BASHTHEM (`tep_bash_them` đang rỗng trong `tu_chay/cau_hinh.json`) | A3 thử script trên Linux trước khi đẩy [mac] |
| `git fetch origin ket-qua-mac` | GIT-KEO (chỉ fetch `viec/<MÃ>`) | C2 đọc kết quả máy Mac |
Máy KHÔNG lách (không dùng python tải thay, không viết tay lockfile / dự án Xcode). Đề xuất (chủ quán chọn):
- **(a) — đề xuất:** chủ quán / chat sửa bộ khung cho kho này: `tu_chay/cau_hinh.json` → `"tep_bash_them": ["ci/lay_goi_web.sh", "ci/mac_dung.sh"]`,
  `"chuong_trinh_them": ["npx"]`; và người gác cho thêm (chỉ ở kho iPhone): `git ls-remote <url APP-KH>`, `git clone --depth 1 <url APP-KH> <thư mục nháp>`,
  `git fetch origin ket-qua-mac`, `npm install --save-exact` CHỈ 7 gói của phiếu. Rồi gõ `/lam-viec IOS-1 tiep`.
- (b) chủ quán tự chạy một lần trên máy có Node ≥ 24 rồi commit lên `viec/IOS-1`: `npm install --save-exact <7 gói>` + `npx cap add ios`; máy làm tiếp phần còn lại
  (vẫn cần (a) cho clone / bash / fetch ket-qua-mac, nếu không A3 + C2 chỉ thử được bằng đẩy [mac] mù — tốn lượt).

### 2. Giá trị `VITE_POS_API` / `VITE_ND_API` của Cloudflare — KHÔNG tìm được chắc chắn (A1)
Đã đọc (raw.githubusercontent.com, main APP-KH): không có `.env.example`; `vite.config.mjs` không nhắc biến; `src/api.js` dùng `ENV.VITE_POS_API` không giá trị mặc định;
`src/noiDung/khoNoiDung.js` `diaChiKho`: `bo(env.VITE_ND_API) || \`${bo(env.VITE_POS_API)}/api/nd\``; `index.html` có `%VITE_POS_API%`. Chỉ có chữ thường trong CLAUDE.md
APP-KH nhắc máy POS "pos-tuquyduong.io.vn" — không gắn với tên biến. Không đoán.
**Cần:** chủ quán chép hai giá trị đang đặt trong Cloudflare Pages (dự án `app-kh` → Settings → Variables) — hoặc nói `VITE_ND_API` để trống (App tự dùng `VITE_POS_API` + `/api/nd`).
Chưa có SHA main (ls-remote bị chặn, API GitHub trả 403) → `goi_web.json` chưa viết.

### 3. Phiên bản Capacitor (B1) — cần chốt trước khi cài
Đọc registry npm ngày 01.12: Capacitor mới nhất **9.0.0** (app 9.0.2, local-notifications 9.0.0, app-launcher 9.0.2) nhưng **geolocation mới nhất vẫn 8.2.6**
(peer core ≥ 8 — chạy được nhưng chưa ra bản 9). `@capacitor/cli` 9 đòi **Node ≥ 24**, còn `.github/workflows/mac.yml` (chat viết, máy không sửa) đặt `node-version: 22`
→ `npm ci` / `npx cap sync` trên Mac sẽ lỗi engines. Tài liệu capacitorjs.com (Xcode 26, iOS tối thiểu, cách đăng ký plugin trong App) KHÔNG tải được — mạng phiên chặn host.
Đề xuất: **Capacitor 9.0.x + geolocation 8.2.6** và chat sửa `mac.yml` lên `node-version: 24`; hoặc nếu chat muốn giữ Node 22 → Capacitor 8.x (cả 7 gói cùng 8.x).
Cần thêm `capacitorjs.com` vào mạng phiên để đọc tài liệu Xcode 26 (phiếu B1 bắt ghi nguồn).

## Phát hiện
- `.github/workflows/mac.yml` dùng Node 22; Capacitor CLI 9 đòi Node ≥ 24 (xem Câu hỏi 3).

## Đã làm trong lúc chờ (không phụ thuộc câu hỏi)
- `cong_cu/thu_IOS1.js` (D1, 23 ca) — đỏ trên gốc 0b85e6b: 2 đạt · 21 hỏng (`bang_chung_do.txt`).
- `capacitor.config.json` (B2: appId, appName, webDir www; không server.url, không CapacitorHttp) · `.gitignore` thêm `www/`.
- `ke_hoach.md` bản 1.
- `npm test` hiện ĐỎ (thu_IOS1 còn 17 ca đỏ — đúng: khung chưa có). Không chuyển sang phần khác vì A, B1, B3–B7, C, D2–D3 đều cần lệnh đang bị chặn.

## Ảnh hưởng tới POS / App KH: không
Lệnh ra ngoài kho: chỉ ĐỌC qua web (agent đọc trang) các tệp công khai của APP-KH trên raw.githubusercontent.com và registry.npmjs.org; `git ls-remote` / `git clone`
bị người gác chặn, không chạy được. Không commit / push / PR gì ở APP-KH, POS.
