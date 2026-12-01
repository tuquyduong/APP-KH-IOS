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
- `.github/workflows/mac.yml` dùng Node 22; Capacitor CLI 9 đòi Node ≥ 24 (xem Câu hỏi 3) — đã giải bằng Capacitor 8.
- (App KH, không chặn) Thẻ "Kế hoạch và nhắc việc" ở Trang chủ: dòng "Âm lịch 23/10" bị nút "🔒 Đăng nhập để mở khoá chức năng" đè lên — thấy CẢ trên web
  (`so_anh/web_390.png`) lẫn iPhone, cỡ 390 — không phải lỗi khung.
- (Chat / mac.yml, không chặn) `mac.yml` đặt `concurrency … cancel-in-progress: true` cho mọi push vào `viec/**` → push commit thường trong lúc lượt `[mac]` đang chạy sẽ
  HUỶ lượt đó (job `dung` bị bỏ qua nhưng vẫn huỷ lượt trước). Máy đã giữ commit cục bộ tới khi đọc xong kết quả. Đề xuất: chỉ đặt concurrency khi có `[mac]`.

## Đã làm trong lúc chờ (không phụ thuộc câu hỏi)
- `cong_cu/thu_IOS1.js` (D1, 23 ca) — đỏ trên gốc 0b85e6b: 2 đạt · 21 hỏng (`bang_chung_do.txt`).
- `capacitor.config.json` (B2: appId, appName, webDir www; không server.url, không CapacitorHttp) · `.gitignore` thêm `www/`.
- `ke_hoach.md` bản 1.
- `npm test` hiện ĐỎ (thu_IOS1 còn 17 ca đỏ — đúng: khung chưa có). Không chuyển sang phần khác vì A, B1, B3–B7, C, D2–D3 đều cần lệnh đang bị chặn.

## Ảnh hưởng tới POS / App KH: không
Lệnh ra ngoài kho: chỉ ĐỌC qua web (agent đọc trang) các tệp công khai của APP-KH trên raw.githubusercontent.com và registry.npmjs.org; `git ls-remote` / `git clone`
bị người gác chặn, không chạy được. Không commit / push / PR gì ở APP-KH, POS.

## Làm tiếp sau trả lời Câu hỏi 1–3 — 01.12 10:27
- `git pull --no-rebase --ff-only origin viec/IOS-1`: đã có sẵn (hook mở phiên kéo 209d43a → a1dc9ab). Log: a1dc9ab PHIEU (trả lời) · 535f1ee GOP main · 905f4da KHUNG mở cho IOS-1.
- Câu hỏi 1–3 đã trả lời trong phiếu → đóng.
- Người gác chỉ cho `bash <tệp>` KHÔNG tham số (`nguoi_gac.js` xetChuong: `a.length === 1`) → `ci/lay_goi_web.sh` và `ci/doc_ket_qua_mac.sh` được thêm mặc định khi chạy trơn
  (gói ra `www/`, POS giả `localhost:8790` khi `goi_web.json` chưa có `vite_pos_api`; đọc kết quả Mac của commit `[mac]` gần nhất). Có tham số thì y như chat viết.

## Giai đoạn A — 01.12 10:32
- A1 `goi_web.json`: sha main APP-KH `ab973852aee0d93be492e25ae0b41ed9acc526bd` (`bash ci/sha_app_kh.sh`), `vite_*` null + ghi chú chờ chủ quán (trả lời Câu 2).
- A2 `ci/lay_goi_web.sh` (chat viết, máy thêm chạy trơn + `www/pos_gia.txt`); `www/` + `node_modules/` trong `.gitignore`.
- A3 dựng thật trên Linux: **gói web 1,9 MB (1 795 750 byte)**, `www/goi_web.txt` = sha, không `server.url` / CapacitorHttp / khoá (`node cong_cu/thu_IOS1.js --day-du`: 3 ca A3 xanh).
- POS giả: APP-KH `cong_cu/` KHÔNG có POS giả (đọc danh sách tệp main) → viết `cong_cu/pos_gia.js` (Node thuần, cổng 8790, `/api/*` → 404 `{loi:'POS_GIA'}`, CORS `capacitor://localhost`; `--phuc-vu www` để chụp App web).
- Không câu hỏi mới.

## Giai đoạn B — 01.12 10:32
- B1 `bash ci/cai_capacitor.sh`: 7 gói Capacitor 8 ghim (core/cli/ios 8.6.3 · app 8.1.2 · local-notifications 8.3.1 · app-launcher 8.0.1 · geolocation 8.2.6), lockfile, `ios/` (SPM). `engines.node` ≥ 22.
- B2 `capacitor.config.json`; B3 Info.plist: câu vị trí nguyên văn, không vị trí nền, `CFBundleDisplayName` Tứ Quý Đường, `ITSAppUsesNonExemptEncryption` false; iOS tối thiểu 15.0 (mặc định mẫu Capacitor 8).
- B4 `ios/App/App/TQDKhung.swift`: `thongTin` → `{cau_noi:1, phien_ban_app, ma_goi_web}` (đọc `public/goi_web.txt`), `goiSanSang` → `{}`; đăng ký bằng `ManChinh: CAPBridgeViewController.capacitorDidLoad`
  → `registerPluginInstance`. B5 lối tắt "Mã thành viên" → `appUrlOpen` `https://tuquyduong.com/mathanhvien` (mở lạnh chờ `capacitorViewDidAppear`). Universal Link CHƯA bật.
- B6 biểu tượng 1024 từ `bieu-tuong-512.png` (RGB, nền đặc — phóng 2× vì APP-KH không có bản lớn hơn); màn khởi động nền #FBEFEA + `logo-bieu-tuong.webp` giữa.
- B7 bộ kiểm K-PLUGIN ×2, K-TQD, K-BAN xanh. `node kiem_tra_truoc_khi_giao.js`: 13 đạt · 1 hỏng (chỉ còn C1 — `ci/mac_dung.sh` chưa viết).
- CHƯA dịch Swift (Linux không có Xcode) — dịch thật ở máy Mac (khối C).

## Máy Mac — lượt 1/6 — 01.12 10:36
- Lý do: khối C1 xong phần thử được trên Linux (POS giả trả CORS đúng; gói web dựng với `--pos-gia`; chụp App web 390×844 Chromium; `npm test` 14 đạt · 0 hỏng).
  Lần đầu dịch Swift (TQDKhung, SceneDelegate) + xcodebuild + iPhone ảo.

## Giai đoạn C — 01.12 10:54
- C1 `ci/mac_dung.sh` — máy Mac lượt 1/6 (commit 9154401) **ĐẠT, 469 s**: Xcode 26.3 (17C529), Node 22.23.5, iPhone ảo **iPhone 16e · iOS 26.2** (390×844 điểm).
  npm ci → POS giả → gói web (1,8M, sha ab97385) → cap sync → xcodebuild (68 s, Swift TQDKhung dịch được; 1 cảnh báo `'tho' mutated after capture` — cùng khuôn
  CAPSceneDelegateProxy của Capacitor, không lỗi) → cài → mở → chụp → dừng POS giả → mở lại → chụp. Kết quả trong `so_anh/mac/` (tom_tat.md, pos_gia.log, 2 ảnh, log từng bước).
- App trong iPhone ảo gọi POS giả 13 lần bằng `fetch` có CORS (`OPTIONS` rồi `GET`, `so_anh/mac/pos_gia.txt` — đổi tên từ .log vì `*.log` bị .gitignore; log từng bước `buoc_*.log` để ngoài kho) → không CapacitorHttp; CORS `capacitor://localhost` đúng hợp đồng mục 4.
- **Mất POS** (`so_anh/mac/mat_mang.png`): mở lại App vẫn hiện đủ Trang chủ (gói web nằm sẵn trong App), không trắng màn.
- C2: 1 lượt `[mac]` / 6. Đọc kết quả: `bash ci/doc_ket_qua_mac.sh` (chạy trơn).
- C3: `so_anh/web_390.png` (App web, **Chromium** — máy Linux không có WebKit, môi trường cấm `playwright install`) ↔ `so_anh/mac/trang_chu_390.png`, cùng gói, cùng POS giả,
  1170×2532 → `so_anh/lech_390.png`: lệch 14,47 % điểm ảnh (bỏ 59 pt trên, 34 pt dưới). Xem bằng mắt: bố cục, vị trí, chữ TRÙNG. Lệch do (1) vệt sáng chạy qua banner
  "Hôm nay" (hiệu ứng động), (2) viền chữ (font Linux ≠ iOS), (3) thanh dưới trên iPhone nằm trên vạch Home (vùng an toàn — được phép). **Không vỡ khung, không chữ tràn.**
- Câu hỏi mới: không. Phát hiện mới: 2 dòng ở `## Phát hiện`.

HEAD ĐÃ KIỂM: afddb0b
