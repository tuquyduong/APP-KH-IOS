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
- (Chat, quyết trước IOS-3 — mẫu `cap add ios` sinh sẵn, máy KHÔNG đổi vì ngoài phiếu): `project.pbxproj` `TARGETED_DEVICE_FAMILY = "1,2"` (App chạy cả iPad → Apple
  duyệt cả trên iPad) + Info.plist cho xoay ngang; `UIRequiredDeviceCapabilities` = `armv7` (đồ cũ — iPhone hiện tại là arm64). Đề xuất: chỉ iPhone, chỉ dọc, bỏ `armv7` / đổi `arm64`.
- (App KH, không chặn) `www/index.html` tải phông Google Fonts (fonts.googleapis.com) — khi mất mạng thật App dùng phông dự phòng của máy. Máy Mac chỉ thử "mất POS"
  (dừng POS giả); iPhone ảo dùng mạng máy Mac, không tắt riêng được → "mất mạng hẳn" CHƯA thử (ghi ở CHƯA KIỂM).
- (Chat, IOS-3) Gói `www/` dựng trơn khi `goi_web.json` chưa có `vite_pos_api` sẽ mang POS giả `localhost:8790` (`www/pos_gia.txt`). Khi dựng bản nộp cần chốt chặn: có
  `pos_gia.txt` → không ký / không nộp.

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
- B7 bộ kiểm K-PLUGIN ×2, K-TQD, K-BAN xanh. `node kiem_tra_truoc_khi_giao.js`: 13 đạt · 1 hỏng — dòng hỏng là `T thu_IOS1.js` (ca C1 của bài thử: `ci/mac_dung.sh` chưa viết). [sửa nhãn sau /ra-soat]
- CHƯA dịch Swift (Linux không có Xcode) — dịch thật ở máy Mac (khối C).

## Máy Mac — lượt 1/6 — 01.12 10:36
- Lý do: khối C1 xong phần thử được trên Linux (POS giả trả CORS đúng; gói web dựng với `--pos-gia`; chụp App web 390×844 Chromium; `npm test` 14 đạt · 0 hỏng).
  Lần đầu dịch Swift (TQDKhung, SceneDelegate) + xcodebuild + iPhone ảo.

## Giai đoạn C — 01.12 10:54
- C1 `ci/mac_dung.sh` — máy Mac lượt 1/6 (commit 9154401) **ĐẠT, 469 s**: Xcode 26.3 (17C529), Node 22.23.5, iPhone ảo **iPhone 16e · iOS 26.2** (390×844 điểm).
  npm ci → POS giả → gói web (1,8M, sha ab97385) → cap sync → xcodebuild (68 s, Swift TQDKhung dịch được; 1 cảnh báo `'tho' mutated after capture` — cùng khuôn
  CAPSceneDelegateProxy của Capacitor, không lỗi) → cài → mở → chụp → dừng POS giả → mở lại → chụp. Kết quả trong `so_anh/mac/` (tom_tat.md, pos_gia.log, 2 ảnh, log từng bước).
- App trong iPhone ảo gửi POS giả 13 yêu cầu = 7 `GET` (lời gọi `fetch`) + 6 `OPTIONS` (hỏi CORS trước) [sửa số sau /ra-soat] ( `so_anh/mac/pos_gia.txt` — đổi tên từ .log vì `*.log` bị .gitignore; log từng bước `buoc_*.log` để ngoài kho) → không CapacitorHttp; CORS `capacitor://localhost` đúng hợp đồng mục 4.
- **Mất POS** (`so_anh/mac/mat_mang.png`): mở lại App vẫn hiện đủ Trang chủ (gói web nằm sẵn trong App), không trắng màn.
- C2: 1 lượt `[mac]` / 6. Đọc kết quả: `bash ci/doc_ket_qua_mac.sh` (chạy trơn).
- C3: `so_anh/web_390.png` (App web, **Chromium** — máy Linux không có WebKit, môi trường cấm `playwright install`) ↔ `so_anh/mac/trang_chu_390.png`, cùng gói, cùng POS giả,
  1170×2532 → `so_anh/lech_390.png`: lệch 14,47 % điểm ảnh (bỏ 59 pt trên, 34 pt dưới). Xem bằng mắt: bố cục, vị trí, chữ TRÙNG. Lệch do (1) vệt sáng chạy qua banner
  "Hôm nay" (hiệu ứng động), (2) viền chữ (font Linux ≠ iOS), (3) thanh dưới trên iPhone nằm trên vạch Home (vùng an toàn — được phép). **Không vỡ khung, không chữ tràn.**
- Câu hỏi mới: không. Phát hiện mới: 2 dòng ở `## Phát hiện`.

HEAD ĐÃ KIỂM: afddb0b

## /ra-soat vòng 1 — 01.12 ~10:58 — KHÔNG ĐẠT (báo cáo agent soát độc lập, chép nguyên phần kết luận)
```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
- cong_cu/thu_IOS1.js:52 — Ca B4 "thongTin trả …" chỉ tìm chuỗi `"cau_noi"` ở bất kỳ đâu; đổi resolve thành `call.resolve([:]) // "cau_noi" …` vẫn XANH — K3.
- cong_cu/thu_IOS1.js:53 — Ca "TQDKhung được đăng ký" chỉ tìm chữ; `// registerPluginInstance(TQDKhung())` vẫn XANH — K3.
- cong_cu/thu_IOS1.js:54 — Ca B5 URL chỉ tìm chuỗi: LOI_TAT rỗng + URL trong ghi chú LỌT; khoá LOI_TAT lệch UIApplicationShortcutItemType LỌT — K3.
- cong_cu/thu_IOS1.js:43 — "Universal Link chưa bật" tìm associated-domains trong Info.plist — khoá chỉ ở .entitlements → luôn xanh (✓ trên gốc) — K3.
- cong_cu/thu_IOS1.js (B4/B1) — CAU_NOI = 2 LỌT; goiSanSang reject LỌT; subdirectory "www" LỌT — K3.
- capacitor.config.ts / .js thắng .json (cli/dist/config.js:122-133); thêm .ts có server.url → thu_IOS1 + bộ kiểm XANH; không soát ios/App/App/capacitor.config.json sau cap sync — K4.
- K-PLUGIN lọc /capacitor/i → cordova-plugin-* lọt — K3/K5.
- trang_thai.md:80 nhãn "chỉ còn C1" sai (dòng hỏng là T thu_IOS1.js) — K1.
- trang_thai.md:91 "13 lần fetch" — thật là 7 GET + 6 OPTIONS — K1.
- ke_hoach.md:79 "10 VS" — thật 12 — K1.
- trang_thai.md:99 "--day-du xanh" không chép kết quả; không bằng chứng cổng tinh + chay — K1.
NGHI NGỜ: phép "không trắng màn" > 40 KB yếu (ảnh màn khởi động 335 KB); "mất mạng" chỉ là dừng POS giả (Google Fonts); B5 chạy thật chưa thử;
  Main.storyboard + UISceneStoryboardFile song song ManChinh(); lay_goi_web.sh `rm -rf "$RA"` không chặn `.`; `--pos-gia` thiếu thư mục ra; doc_ket_qua_mac grep khớp thân commit;
  www POS giả có thể lọt vào bản nộp (IOS-3); iPad "1,2" + xoay ngang + armv7 (mẫu sinh sẵn); so ảnh Chromium, chưa 375/430.
NGHIỆM THU: 17/19 · thiếu: D3 (--day-du chỉ có lời, cổng tinh/chay chưa bằng chứng, báo cáo 7 mục chờ), D5 (A + B chung commit; D chờ).
CHƯA SOÁT ĐƯỢC: lối tắt / thongTin / goiSanSang lúc chạy; cảnh báo Swift (log không trong kho); WebKit.
BÀI HỌC: KHOÁ — bài thử bỏ ghi chú + kiểm cấu trúc; chặn config .ts/.js + soát config sau cap sync; K-PLUGIN danh sách tuyệt đối; Universal Link soát entitlements.
  NGUYÊN TẮC — ca phủ định xanh trên gốc phải kèm một VS làm nó đỏ; kiểm "không trắng màn" / "mất mạng" phải đo đúng điều phiếu nói.
```

## Vòng sửa 1/3 — 01.12 11:02
- `cong_cu/thu_IOS1.js` (28 ca): Swift đọc SAU KHI BỎ ghi chú (`//`, `/* */`, giữ chuỗi), lấy THÂN hàm (`thongTin`, `goiSanSang`, `capacitorDidLoad`, `moLoiTat`):
  resolve phải có `"cau_noi": TQDKhung.CAU_NOI` + `static let CAU_NOI = 1` + `phien_ban_app` + `"ma_goi_web": ma`; đọc `subdirectory: "public"`; goiSanSang `resolve([:])`, không reject;
  `registerPluginInstance(TQDKhung())` trong `capacitorDidLoad`; khoá `LOI_TAT` = `UIApplicationShortcutItemType` của Info.plist; Universal Link soát `.entitlements` +
  `CODE_SIGN_ENTITLEMENTS`; không `capacitor.config.ts/.js`; package.json chỉ đúng 7 gói (danh sách tuyệt đối); C1 kiểm các bước của mac_dung.sh.
- Bộ kiểm: K-PLUGIN danh sách tuyệt đối (mọi gói) + ca "chỉ một cấu hình capacitor.config.json". Không nới / bỏ phép nào.
- `dot_bien_tay.js`: +10 VS (9 ca LỌT của bản soát + Universal Link qua entitlements) → đối chứng xanh · 22 bị bắt · 0 lọt.
- `ci/mac_dung.sh`: bước mới "cau hinh sau cap sync" (ios/App/App/capacitor.config.json không url / CapacitorHttp, có public/goi_web.txt); ảnh phải > 1 MB (màn khởi động phẳng nén nhỏ).
  `ci/lay_goi_web.sh`: chặn thư mục ra `.`, `..`, `/`, gốc kho, `-…`.
- Bằng chứng đỏ lần 3: 2 đạt · 26 hỏng trên gốc (2 ca phủ định ✓ có VS làm đỏ). `npm test`: 15 đạt · 0 hỏng. `npm test -- --day-du`: 15 đạt · 0 hỏng (thu_IOS1 31 đạt).
- Hồ sơ: sửa nhãn dòng 80, số yêu cầu dòng 91, ke_hoach D2; thêm 3 Phát hiện (iPad/armv7, mất mạng thật + Google Fonts, chốt POS giả cho IOS-3).
- Không xử lý (ghi lý do): Main.storyboard / UISceneStoryboardFile song song — mẫu Capacitor 8, máy Mac chạy ổn, đổi là ngoài nhu cầu; doc_ket_qua_mac grep thân commit — tệ nhất thoát 2.

## Máy Mac — lượt 2/6 — 01.12 11:02
- Lý do: `ci/mac_dung.sh` đổi (bước soát cấu hình sau cap sync, ngưỡng ảnh 1 MB) + `lay_goi_web.sh` đổi → phải chạy lại thật trên Mac.

## Máy Mac lượt 2/6 — kết quả 01.12 11:17 — HỎNG (mã thoát 1)
- c86de9a, Xcode 26.3, iPhone 16e iOS 26.2, 432 s. Đạt: npm ci, gói web, cap sync, **bước mới "cau hinh sau cap sync"**, xcodebuild (41 s), bật máy ảo, cài, mở, mất POS + chụp.
- ✗ "chup trang_chu_390": ảnh **trắng toàn màn 52 KB** (`so_anh/mac/luot2_trang_chu_TRANG.png`, không cả thanh trạng thái), lệnh chụp mất 60 s — máy ảo đang bận
  dù JS App đã chạy (POS giả nhận lời gọi: `luot2_pos_gia.txt`). Ngưỡng cũ 40 KB của lượt 1 sẽ để LỌT ảnh này → ngưỡng 1 MB mới (vòng sửa 1) có giá trị thật.
- Sửa: `chup` chụp lại tối đa 4 lần cách 10 s, ghi số lần vào tom_tat (giữ ngưỡng 1 MB, lưu các ảnh trắng `trang_lan<n>_…`). Ảnh lượt 1 giữ nguyên trong `so_anh/mac/`.

## /ra-soat vòng 2 — 01.12 ~11:10 — KHÔNG ĐẠT (tóm tắt phần kết luận của agent soát độc lập)
```
KHÔNG ĐẠT — 25 đột biến tự viết, 17 LỌT, 4 chặn oan.
LỖI: boGhiChu không phân biệt `\\` (M1) + không hiểu ghi chú lồng (M2); `than` đếm ngoặc trong chuỗi (M10); thongTin/moLoiTat chỉ soát chữ — reject ở đầu (M3),
  ma rỗng (M4), phien_ban_app rỗng (M9), LOI_TAT[localizedTitle] (M5), đảo khoiDongLanh (M6) LỌT; ca C1 vẫn tìm chữ — xoá bước soát cấu hình (C1a), bỏ ngưỡng ảnh (C1b),
  ghi chú cap sync (C1c), bỏ dừng POS (C1d), bỏ kiểm dist/index.html LỌT; thiếu VS cho 3 chỗ vá ci/** (CHECKLIST_CODE A2); lay_goi_web `case` danh sách cấm để lọt `../`, `ios`…;
  mã định danh thật ở pbxproj không soát (N1); InfoPlist.strings đè câu vị trí không soát (N2); HEAD ĐÃ KIỂM cũ; --day-du chỉ có lời; ke_hoach số ca cũ; câu "< 0,5 MB" chưa đo.
NGHI NGỜ (chặn oan): LOI_TAT 2 mục, lối tắt thứ hai trước "Mã thành viên", mọi CODE_SIGN_ENTITLEMENTS bị cấm, grep '"url"' quá rộng, K-PLUGIN tuyệt đối (đúng cho IOS-1).
NGHIỆM THU: 16/19 · chờ D3, D5, D6 + máy Mac lượt 2.
BÀI HỌC: KHOÁ — không tự viết bộ bỏ ghi chú / đếm ngoặc; so với bản chuẩn; mỗi chỗ vá ci/** có VS; chữ chốt §8 soát ở mọi nơi Xcode đọc (pbxproj, InfoPlist.strings).
  NGUYÊN TẮC — chặn đường dẫn trước rm -rf bằng danh sách CHO PHÉP; lời commit "không tìm chữ suông" phải kèm đột biến chứng minh.
```

## Vòng sửa 2/3 — 01.12 11:25
- Bỏ hẳn bộ đọc Swift tự viết. Thay bằng: tệp khung `TQDKhung.swift`, `SceneDelegate.swift`, `Info.plist`, `project.pbxproj` và script dựng `ci/mac_dung.sh`, `ci/lay_goi_web.sh`
  phải **TRÙNG BẢN đã chạy ĐẠT trên máy Mac** (sha256 trong `cong_cu/thu_IOS1.js` `BAN_MAC`, kèm lượt Mac). Mọi sửa (kể cả ghi chú) → đỏ tới khi có lượt Mac mới ĐẠT. Giữ 3 ca
  "ý chính" dễ đọc (hàm, khoá trả về, đăng ký + lối tắt). Hành vi đúng = máy Mac (dịch + chạy + 2 ảnh), không phải đọc chữ.
- Ca mới: `PRODUCT_BUNDLE_IDENTIFIER` (pbxproj) = com.tuquyduong.app (bài thử + bộ kiểm C3b); không `InfoPlist.strings` có NSLocation; lối tắt lấy đúng dict "Mã thành viên";
  Universal Link chỉ soát `.entitlements` có associated-domains (không cấm mọi CODE_SIGN_ENTITLEMENTS — tránh chặn oan IOS-3).
- `ci/lay_goi_web.sh`: thư mục ra theo danh sách CHO PHÉP (`www`, `…/www`, không `..`). `ci/mac_dung.sh`: soát cấu hình sau sync bằng `node` đọc JSON (server.url, CapacitorHttp, appId) — không grep chữ.
- `dot_bien_tay.js`: +13 VS (M1, M2, M10, M4, M5, M6, C1a, C1b, C1d, chặn thư mục ra, kiểm index.html, N1, N2) → đối chứng xanh · **35 bị bắt · 0 lọt**.
- Bằng chứng đỏ lần 4 (29 ca): 4 đạt · 25 hỏng trên gốc; 4 ca phủ định ✓ đều có VS làm đỏ. `npm test`: 16 đạt · 0 hỏng.
- Không xử lý (lý do): M7/M8 goiSanSang không trả / trả chậm — IOS-2 (hẹn 10 giây); M15 hàm trùng tên giả ở AppDelegate — băm tệp khung bắt sửa SceneDelegate/TQDKhung, AppDelegate là mẫu sinh.

## Máy Mac — lượt 3/6 — 01.12 11:25
- Lý do: `ci/mac_dung.sh` (chụp lại khi màn trắng, soát cấu hình bằng JSON) + `ci/lay_goi_web.sh` (danh sách cho phép) đổi sau lượt 2 HỎNG → cần một lượt ĐẠT để chốt băm `BAN_MAC`.

## /ra-soat vòng 3 — 01.12 ~11:30 — ĐẠT (phần mã), kèm điều kiện (tóm tắt kết luận của agent soát độc lập)
```
ĐẠT (phần mã) — điều kiện: D3, D5 Giai đoạn D, đóng băm "lượt 3 (chờ)" theo kết quả máy Mac lượt 3.
LỖI (đều KHÔNG CHẶN): băm script ghi "lượt 3 (chờ)" mà đã xanh — phải đỏ tới khi có lượt ĐẠT (K3/K1); BAN_MAC thiếu tệp: AppDelegate.swift, debug.xcconfig
  (INFOPLIST_KEY_*), capacitor.config.json (server.iosScheme/hostname đổi nguồn trang → CORS), storyboard, Assets (K4) → đề xuất băm cả `git ls-files ios` + cấu hình + lockfile;
  bộ kiểm không soát lockfile replit.internal dù KHUON_LOI K2 ghi "chặn bằng bộ kiểm" (K2); "máy Mac chứng minh hành vi" nói quá — thongTin/goiSanSang/lối tắt chưa ai gọi (K1);
  "cảnh báo Swift", "máy ảo đang bận" chưa có bằng chứng trong kho (K1).
NGHI NGỜ: lay_goi_web `*/www` nhận đường tuyệt đối ngoài kho (không phải luồng đang dùng); Main.storyboard song song ManChinh (khả năng thấp). Chặn oan: không. Tiền: không. P1: đạt.
Đã xác nhận: băm 4 tệp "lượt 1" khớp `git show 9154401:<tệp> | sha256sum`; pbxproj objectVersion 60 → tệp Swift mới phải sửa pbxproj; thu_IOS1 29/0; dot_bien 35/0; npm test 16/0.
NGHIỆM THU: 15/19 + C1 chờ lượt 3 · thiếu D3, D5.
BÀI HỌC: KHOÁ — băm cả tập tệp ios/ + cấu hình + lockfile; NGUYÊN TẮC — chưa có lượt Mac ĐẠT thì ca "đã chạy trên Mac" phải đỏ;
  "máy Mac chứng minh" chỉ đúng với điều script thật sự gọi và đo.
```

## Sửa sau vòng 3 (không tính vòng sửa — chỉ đóng điều kiện, không đổi mã khung) — 01.12 11:38
- `cong_cu/thu_IOS1.js`: băm GỘP 26 tệp (mọi tệp `git ls-files ios` + capacitor.config.json + package.json + package-lock.json + ci/mac_dung.sh + ci/lay_goi_web.sh);
  `MAC.luot = null` → ĐỎ cho tới khi đọc kết quả lượt 3 ĐẠT, rồi ghi `lượt 3 ĐẠT 687 s · 94f5240` (commit riêng). Nói đúng: máy Mac chứng minh DỊCH + MỞ + VẼ; thongTin /
  goiSanSang / lối tắt lúc chạy CHƯA KIỂM.
- Bộ kiểm: K-K2 `package-lock.json` không chứa `replit.internal`. `dot_bien_tay.js` chép mọi tệp `git ls-files ios`.
- Hồ sơ: cảnh báo Swift — dòng thật trong log xcodebuild lượt 1 (log 296 KB, để ngoài kho):
  `ios/App/App/TQDKhung.swift:41:13: warning: 'tho' mutated after capture by sendable closure`. "Máy ảo đang bận" ở lượt 2 là SUY ĐOÁN (lệnh chụp mất 60 s) — chưa có bằng chứng nguyên nhân.

## Máy Mac lượt 3/6 — kết quả 01.12 11:35 — ĐẠT (687 s)
- 94f5240, Xcode 26.3, iPhone 16e iOS 26.2. Mọi bước ✓ kể cả "cau hinh sau cap sync". "mo App" 235 s (máy ảo chậm), cả hai ảnh có nội dung ở lần chụp 1 (2,25 MB / 2,24 MB).
- POS giả 13 yêu cầu (7 GET + 6 OPTIONS) — `so_anh/mac/pos_gia.txt`. Ảnh lượt 3 thay ảnh lượt 1 trong `so_anh/mac/` (lượt 1 trong lịch sử git).
- So ảnh lại: `so_anh/lech_390.png` lệch 11,59 % (Chromium ↔ iOS; nguồn lệch như Giai đoạn C — vệt sáng banner, viền chữ, thanh dưới). Không vỡ khung, không chữ tràn.
- Lượt `[mac]` đã dùng: 3/6 (9154401 ĐẠT · c86de9a HỎNG màn trắng · 94f5240 ĐẠT).

## Giai đoạn D — 01.12 11:38
- D1 `cong_cu/thu_IOS1.js` 24 ca: đỏ trên gốc 4 đạt · 20 hỏng (bang_chung_do.txt lần 5), xanh trên HEAD 24/0; 4 ca phủ định ✓ trên gốc đều có VS làm đỏ.
- D2 `viec/IOS-1/dot_bien_tay.js`: đối chứng xanh · 35 VS bị bắt · 0 lọt (6 đột biến phiếu đòi: VS-server-url, VS-capacitor-http, VS-cau-vi-tri-mot-chu, VS-vi-tri-nen,
  VS-plugin-la, VS-doi-ten-goiSanSang — đều có).
- D3 `npm test`: 17 đạt · 0 hỏng. `npm test -- --day-du` (dựng gói web thật trên Linux): 17 đạt · 0 hỏng, thu_IOS1 27 đạt. Kết quả chép:
  B1 B2 H1 C1 C2 C3 C4 C5 K-PLUGIN×3 K-K2 C3b K-TQD K-BAN ✓ · T thu_IOS1.js (27 đạt · 0 hỏng) · T thu_KHUNG.js (3 đạt · 0 hỏng) · 17 đạt · 0 hỏng.
  Cổng `tinh` (`node tu_chay/cong.js tinh . 0b85e6b^ HEAD viec/IOS-1`) trước khi ghi HEAD ĐÃ KIỂM:
  ✗ [A6] file luật `thiet_ke/HOP_DONG_CAU_NOI_IOS.md` phải ghi ĐÚNG TÊN trong Phạm vi (glob chung không mở được file luật)
  ✗ [A6] file luật `tu_chay/cau_hinh.json` phải ghi ĐÚNG TÊN trong Phạm vi (glob chung không mở được file luật)
  ✗ [A19] "HEAD ĐÃ KIỂM: afddb0b" cũ hơn commit d788511 đổi code — (ghi lại ở cuối tệp)
  → Hai dòng A6 do commit 905f4da của chat ("KHUNG: mở cho IOS-1", gộp vào nhánh qua 535f1ee) — máy KHÔNG sửa hai tệp này; cổng tính từ mốc PHIEU nên thấy cả commit gộp.
  Chủ quán / chat xử lý (gộp `main` trước khi so, hoặc thêm hai tên vào Phạm vi). Cổng `chay`: kết quả ghi ở cuối tệp.
- D4 ảnh iPhone ảo cho chủ quán: `so_anh/mac/trang_chu_390.png`, `so_anh/mac/mat_mang.png`, ảnh màn trắng lượt 2 `so_anh/mac/luot2_trang_chu_TRANG.png`, so ảnh `so_anh/`.
- D5 Giai đoạn A, B, C, D có trong tệp này. D6: KHÔNG làm sang IOS-2 (goiSanSang chưa hẹn 10 giây, chưa tự cập nhật).
- Câu hỏi mới: không.

## Bài học (bước 11)
| # | Sự cố | Ngăn | Việc / đề xuất |
|---|---|---|---|
| 1 | Người gác chặn đúng các lệnh phiếu cần (clone, ls-remote, npm install, npx, bash có tham số, fetch ket-qua-mac) → mất 1 vòng hỏi | NGUYÊN TẮC (đề xuất, ngoài Phạm vi) | KHUON_LOI K9 "Phiếu cần lệnh mới → chat thử người gác TRƯỚC khi giao" (Đã gây: IOS-1 01.12 dừng 10:18; Dấu hiệu: phiếu ghi lệnh ngoài GIT_CHO / NPM / tep_bash_them; Chặn: phiếu có mục "Lệnh cần" + chat chạy `node tu_chay/thu_nguoi_gac.js` với các lệnh đó) |
| 2 | `bash <tệp>` chỉ chạy được KHÔNG tham số | KHOÁ (đã làm, trong Phạm vi) | `ci/lay_goi_web.sh`, `ci/doc_ket_qua_mac.sh` có mặc định khi chạy trơn |
| 3 | `mac.yml` `cancel-in-progress` huỷ lượt `[mac]` khi push commit thường | KHOÁ (đề xuất, `.github/**` của chat) | concurrency chỉ cho job `dung`, hoặc `cancel-in-progress: false`; máy đã giữ commit cục bộ khi chờ |
| 4 | Bài thử đọc mã bằng chữ / bộ bỏ ghi chú tự viết — 2 vòng soát KHÔNG ĐẠT (9 rồi 17 đột biến lọt) | KHOÁ (đã làm) + NGUYÊN TẮC (đề xuất) | Băm gộp bản Mac ĐẠT + 35 VS. KHUON_LOI K10 "Mã native: kiểm bằng chạy thật + băm bản đã chạy, không regex mã; ca phủ định xanh trên gốc phải kèm VS làm đỏ" |
| 5 | Ngưỡng "không trắng màn" 40 KB yếu — lượt 2 có màn trắng thật 52 KB | KHOÁ (đã làm) | ngưỡng 1 MB + chụp lại 4 lần, ghi số lần |
| 6 | `*.log` bị .gitignore khi commit log Mac | BỎ | một lần; đổi tên .txt |
| 7 | `git add <thư mục>` bị chặn | BỎ | luật đã rõ (GIT-ADD) |
Dọn: KHUON_LOI.md K2 ghi "Chặn: bộ kiểm K5" — nay bộ kiểm kho iPhone có K-K2 thật → đề xuất sửa chữ thành "bộ kiểm K-K2". KHUON_LOI.md / CLAUDE.md không trong Phạm vi → máy KHÔNG sửa.

## Báo cáo 7 mục
1. **VIỆC**: IOS-1 — khung App iPhone Capacitor 8 mang gói web main APP-KH (ab97385), plugin TQDKhung, dựng + chạy iPhone ảo, so ảnh iPhone ↔ web.
2. **ĐÃ SỬA**: goi_web.json · capacitor.config.json · package.json/lock (7 gói Capacitor 8 ghim) · ios/ (cap add + TQDKhung.swift, SceneDelegate, Info.plist, pbxproj, biểu tượng,
   màn khởi động) · ci/lay_goi_web.sh, ci/doc_ket_qua_mac.sh (chạy trơn), ci/mac_dung.sh (mới) · cong_cu/pos_gia.js, so_anh.js, thu_IOS1.js (mới) · kiem_tra_truoc_khi_giao.js
   (K-PLUGIN, K-TQD, K-BAN, K-K2, C3b) · .gitignore (www/).
3. **BÀI THỬ**: thu_IOS1 24 ca (đỏ gốc 4/20, xanh 24/0; --day-du 27/0) · dot_bien_tay 35 VS bị bắt · npm test 17/0 · máy Mac lượt 3 ĐẠT.
4. **ĐÃ RÀ K4**: gói web www/ ↔ ios/App/App/public (soát sau cap sync trên Mac) · capacitor.config .json/.ts/.js + bản sinh ở ios/ · mã định danh capacitor.config ↔ pbxproj · câu vị trí
   Info.plist ↔ InfoPlist.strings · lối tắt mở lạnh ↔ đang chạy · Universal Link Info.plist ↔ .entitlements.
5. **CHƯA KIỂM**: thongTin / goiSanSang / lối tắt "Mã thành viên" LÚC CHẠY (App web main chưa gọi; không XCUITest ở việc này) · mất mạng THẬT (chỉ thử dừng POS giả; Google Fonts)
   · so ảnh bằng WebKit (dùng Chromium) và cỡ 375 / 430 · iPhone thật · Main.storyboard có dựng thêm cầu nối thừa hay không (log App chưa soát).
6. **GIT**: nhánh viec/IOS-1, 3 lượt [mac] (9154401, c86de9a, 94f5240), không merge, không PR.
7. **BÀI HỌC**: mục "## Bài học" ở trên.

### Đếm nghiệm thu (mỗi mục một dòng)
- A1 goi_web.json sha ab97385…, vite_* null + ghi chú — thu_IOS1 ca A1.
- A2 ci/lay_goi_web.sh + .gitignore — thu_IOS1 ca A2 ×2 + băm gộp.
- A3 dựng thật 1,9 MB (1 795 750 byte), không server.url/khoá — `npm test -- --day-du` 3 ca A3.
- B1 Capacitor 8 ghim + lockfile + nguồn phiên bản ở ke_hoach.md — thu_IOS1 B1 ×2, B7 ×2, K-BAN, K-K2.
- B2 capacitor.config.json — thu_IOS1 B2 ×4 + bộ kiểm C1–C3.
- B3 Info.plist (câu vị trí, không nền, tên, mã hoá) + iOS 15.0 có lý do — thu_IOS1 B3 ×6 + C4, C5, C3b.
- B4 TQDKhung thongTin/goiSanSang — thu_IOS1 B4 ×3 + K-TQD + băm gộp + dịch được trên Mac (lúc chạy: CHƯA KIỂM).
- B5 lối tắt + Universal Link chưa bật — thu_IOS1 B5 ×2, B4/B5 + băm gộp (bấm lối tắt: CHƯA KIỂM).
- B6 biểu tượng 1024 RGB + màn khởi động — ảnh trong ios/ (băm gộp), xem bằng mắt (Giai đoạn B).
- B7 bộ kiểm K-PLUGIN / K-TQD / K-BAN — `npm test` dòng ✓.
- C1 ci/mac_dung.sh — máy Mac lượt 3 ĐẠT (so_anh/mac/tom_tat.md) + thu_IOS1 C1.
- C2 3/6 lượt [mac], đọc bằng ci/doc_ket_qua_mac.sh.
- C3 so ảnh 390 Chromium — so_anh/web_390.png, mac/trang_chu_390.png, lech_390.png (11,59 %).
- D1 bang_chung_do.txt lần 5. D2 dot_bien_tay 35/0. D3 npm test, --day-du, cổng tinh + chay (ghi ở đây). D4 ảnh so_anh/. D5 Giai đoạn A–D. D6 không làm IOS-2.

## Ảnh hưởng tới POS / App KH: không
Lệnh ra ngoài kho (chỉ ĐỌC): `bash ci/sha_app_kh.sh` (git ls-remote APP-KH) ×1 · `bash ci/lay_goi_web.sh` (git fetch --depth 1 APP-KH vào thư mục tạm, xoá khi xong; npm ci
từ registry npm) ×4 trên Linux + mỗi lượt máy Mac · `bash ci/cai_capacitor.sh` (npm install 7 gói từ registry npm) ×1 · agent đọc trang: raw.githubusercontent.com / github.com
(tệp công khai APP-KH), registry.npmjs.org. Không commit / push / PR / issue ở APP-KH hay POS. Không gọi POS thật (chỉ POS giả localhost:8790). Không dùng SĐT / dữ liệu khách.

## Cổng chạy — 01.12 11:45
`KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 0b85e6b^ HEAD viec/IOS-1` (HEAD a5d2ebd, cây sạch):
✓ CỔNG CHẠY ĐẠT

HEAD ĐÃ KIỂM: a5d2ebd
