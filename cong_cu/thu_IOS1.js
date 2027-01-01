#!/usr/bin/env node
// IOS-1 D1 — khung Capacitor đọc tệp thật: B2 cấu hình, B3 Info.plist, B4 plugin TQDKhung (Swift), B7 plugin / phiên bản ghim, A3 phần tĩnh.
// node cong_cu/thu_IOS1.js [thư_mục_gốc]  (mặc định: thư mục đang đứng). Dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const GOC = path.resolve(process.argv.slice(2).find((a) => !a.startsWith('--')) || '.');
let dat = 0, hong = 0;
const ok = (dk, ten) => { if (dk) { dat++; console.log('✓ ' + ten); } else { hong++; console.log('✗ ' + ten); } };
const doc = (p) => { try { return fs.readFileSync(path.join(GOC, p), 'utf8'); } catch { return null; } };
const json = (p) => { try { return JSON.parse(doc(p)); } catch { return null; } };
const CAU = 'Vị trí chỉ dùng để giao hàng — hãy bấm khi bạn đang ở nơi nhận hàng. Định vị chính xác giúp đơn được giao đúng nơi, đúng phí.';
const PLUGIN_V1 = ['@capacitor/app', '@capacitor/local-notifications', '@capacitor/app-launcher', '@capacitor/geolocation'];
const GOC_CAP = ['@capacitor/core', '@capacitor/cli', '@capacitor/ios'];
// IOS-5 A1 (Bài thử cũ sửa): + 3 gói hợp đồng v2 — lấy từ cong_cu/hop_dong_v2.js (một chỗ, K4)
const PLUGIN_V2 = (() => { try { return Object.values(require(path.join(GOC, 'cong_cu/hop_dong_v2.js')).GOI_NPM); } catch { return []; } })();

// A1 — goi_web.json
const gw = json('goi_web.json');
ok(!!gw && gw.kho === 'https://github.com/tuquyduong/APP-KH' && /^[0-9a-f]{40}$/.test(gw.sha || ''), 'A1 goi_web.json có kho + sha 40 ký tự');

// B2 — capacitor.config.json; .ts / .js thắng .json khi CLI nạp (node_modules/@capacitor/cli/dist/config.js) → không được có
const ch = json('capacitor.config.json');
ok(!!ch && ch.appId === 'com.tuquyduong.app' && ch.appName === 'Tứ Quý Đường' && ch.webDir === 'www', 'B2 appId / appName / webDir');
ok(!!ch && !(ch.server && ch.server.url), 'B2 không server.url');
ok(!!ch && !(ch.plugins && ch.plugins.CapacitorHttp && ch.plugins.CapacitorHttp.enabled), 'B2 không bật CapacitorHttp');
ok(!doc('capacitor.config.ts') && !doc('capacitor.config.js'), 'B2 chỉ một cấu hình capacitor.config.json (không .ts / .js đè)');

// B1 / B7 — package.json: đủ 8 gói (IOS-5: 7 + 3 v2; IOS-6: bỏ filesystem + share → 7 + 1 v2), KHÔNG gói nào khác (kể cả cordova-plugin-*), phiên bản ghim
const pk = json('package.json') || {};
const dep = Object.assign({}, pk.dependencies, pk.devDependencies);
ok(PLUGIN_V2.length === 1 && GOC_CAP.concat(PLUGIN_V1, PLUGIN_V2).every((t) => dep[t]), 'B1 package.json có core / cli / ios + 4 plugin hợp đồng v1 + 1 plugin v2 (push-notifications)');
ok(Object.keys(dep).length === 8 && Object.keys(dep).every((t) => GOC_CAP.includes(t) || PLUGIN_V1.includes(t) || PLUGIN_V2.includes(t)), 'B7 không gói / plugin nào ngoài 8 gói phiếu');
ok(Object.values(dep).length > 0 && Object.values(dep).every((v) => /^\d+\.\d+\.\d+$/.test(v)), 'B7 mọi phiên bản ghim đúng số (không ^ ~)');
ok(!!doc('package-lock.json'), 'B1 có package-lock.json');

// B3 — Info.plist
const pl = doc('ios/App/App/Info.plist') || '';
const giaTri = (k) => { const m = pl.match(new RegExp('<key>' + k + '</key>\\s*<string>([\\s\\S]*?)</string>')); return m && m[1]; };
ok(giaTri('NSLocationWhenInUseUsageDescription') === CAU, 'B3 câu xin quyền vị trí đúng nguyên văn');
// IOS-4 (chủ quán 04.12 13:13, ITMS-90683 — "Bài thử cũ sửa" duyệt 13:20): khoá AlwaysAndWhenInUse có, câu trùng WhenInUse; vẫn không xin nền
ok(giaTri('NSLocationAlwaysAndWhenInUseUsageDescription') === CAU && giaTri('NSLocationAlwaysAndWhenInUseUsageDescription') === giaTri('NSLocationWhenInUseUsageDescription'),
  'B3 NSLocationAlwaysAndWhenInUseUsageDescription trùng câu WhenInUse (ITMS-90683)');
ok(!!pl && !/NSLocationAlwaysUsageDescription/.test(pl) && !/<string>location<\/string>/.test(pl), 'B3 không vị trí nền');
ok(giaTri('CFBundleDisplayName') === 'Tứ Quý Đường', 'B3 CFBundleDisplayName');
ok(/<key>ITSAppUsesNonExemptEncryption<\/key>\s*<false\/>/.test(pl), 'B3 ITSAppUsesNonExemptEncryption false');
const loTat = (pl.match(/<dict>(?:(?!<\/dict>)[\s\S])*?<string>Mã thành viên<\/string>[\s\S]*?<\/dict>/) || [''])[0];
const loaiLoiTat = (loTat.match(/<key>UIApplicationShortcutItemType<\/key>\s*<string>([^<]+)<\/string>/) || [])[1];
ok(/<key>UIApplicationShortcutItemTitle<\/key>\s*<string>Mã thành viên<\/string>/.test(loTat) && !!loaiLoiTat, 'B5 lối tắt "Mã thành viên"');
const timTep = (d, duoi) => { let r = []; try { for (const e of fs.readdirSync(path.join(GOC, d), { withFileTypes: true })) {
  const p = path.join(d, e.name); if (e.isDirectory()) r = r.concat(timTep(p, duoi)); else if (e.name.endsWith(duoi)) r.push(p); } } catch {} return r; };
// Câu xin quyền: InfoPlist.strings (bản dịch) đè Info.plist khi máy chạy tiếng đó → không được có câu vị trí khác
ok(!timTep('ios', 'InfoPlist.strings').some((p) => /NSLocation/.test(doc(p) || '')), 'B3 không InfoPlist.strings nào đè câu vị trí');
// Universal Link = khoá associated-domains trong tệp .entitlements (không bao giờ ở Info.plist)
// IOS-4 A6 (Bài thử cũ sửa — chat iPhone 04.12 13:50): Universal Link BẬT, chỉ applinks:tuquyduong.com (cùng phép kiểm thu_IOS4 A6)
// IOS-FACEID (Bài thử cũ sửa — chat iPhone 25.12, thư App KH YEU_CAU_APPKH_GUI_IOS_25122026_FACEID): thêm đúng webcredentials:tuquyduong.com
const entTep = timTep('ios', '.entitlements');
let entB5 = null; try { entB5 = require(path.join(GOC, 'ci/doc_plist.js')).docPlist(doc('ios/App/App/App.entitlements')); } catch {}
ok(JSON.stringify(entTep) === JSON.stringify([path.join('ios', 'App', 'App', 'App.entitlements')]) && !!entB5
  && JSON.stringify(Object.keys(entB5).sort()) === '["aps-environment","com.apple.developer.associated-domains"]' && entB5['aps-environment'] === 'production' // IOS-5 A3
  && JSON.stringify(entB5['com.apple.developer.associated-domains']) === '["applinks:tuquyduong.com","webcredentials:tuquyduong.com"]', 'B5 associated-domains = applinks + webcredentials (Face ID tự điền, IOS-FACEID 25.12) tuquyduong.com + aps-environment production (IOS-5)');
// Mã định danh THẬT của App nằm ở project.pbxproj (PRODUCT_BUNDLE_IDENTIFIER), không ở capacitor.config.json
const pbx = doc('ios/App/App.xcodeproj/project.pbxproj') || '';
const bid = [...pbx.matchAll(/PRODUCT_BUNDLE_IDENTIFIER = ([^;]+);/g)].map((m) => m[1]);
ok(bid.length > 0 && bid.every((b) => b === 'com.tuquyduong.app'), 'B3 PRODUCT_BUNDLE_IDENTIFIER = com.tuquyduong.app (pbxproj)');

// B4 / B5 — đọc ý chính của mã Swift (dễ đọc khi hỏng)…
const sw = timTep('ios', '.swift').map(doc).join('\n');
ok(/jsName\s*=\s*"TQDKhung"/.test(sw) && /CAPPluginMethod\(name:\s*"thongTin"/.test(sw) && /CAPPluginMethod\(name:\s*"goiSanSang"/.test(sw)
  && /@objc\s+func\s+thongTin\s*\(/.test(sw) && /@objc\s+func\s+goiSanSang\s*\(/.test(sw), 'B4 plugin TQDKhung có hàm thongTin, goiSanSang');
ok(/^\s*static let CAU_NOI = 4\b/m.test(sw) && (sw.match(/\bstatic let CAU_NOI\b/g) || []).length === 1 /* IOS-5 B1; một chỗ khai — chú thích không che được (/ra-soat vòng 2) */ && /"cau_noi": TQDKhung\.CAU_NOI/.test(sw) && /"phien_ban_app":/.test(sw) && /"ma_goi_web": ma\b/.test(sw), 'B4 thongTin trả cau_noi: 4 (FACEID-1), phien_ban_app, ma_goi_web');
ok(/registerPluginInstance\(TQDKhung\(\)\)/.test(sw) && !!loaiLoiTat && sw.includes(`"${loaiLoiTat}": "https://tuquyduong.com/mathanhvien"`), 'B4/B5 đăng ký TQDKhung + lối tắt → /mathanhvien');
// …còn việc DỊCH + MỞ App + VẼ Trang chủ do máy Mac chứng minh (thongTin / goiSanSang / lối tắt CHƯA ai gọi lúc chạy — CHƯA KIỂM ở IOS-1).
// Mọi tệp theo dõi dưới ios/ + cấu hình Capacitor + gói + script dựng phải TRÙNG BẢN của một lượt Mac ĐẠT (băm gộp sha256).
// Sửa bất kỳ tệp nào (kể cả ghi chú) → ĐỎ tới khi đẩy [mac], đọc kết quả (bash ci/doc_ket_qua_mac.sh), chép tom_tat.md NGUYÊN BYTE, rồi thêm lượt vào MAC.
// Thêm tệp mới vào ios/ phải sửa project.pbxproj (objectVersion 60, không nhóm tự đồng bộ) → cũng đỏ.
// IOS-3 A3: đối chiếu từng bản tom_tat với nhánh ket-qua-mac (cong_cu/cong_mac.js — dùng chung thu_IOS2 / thu_IOS3). Trống: CHƯA có lượt Mac ĐẠT → ĐỎ.
const MAC = [{ nhanh: 'viec/FACEID-3', sha: '2fbd553', ban: 'viec/FACEID-3/so_anh/luot_du2/tom_tat.md' }]; // FACEID-3 lượt đủ 2 [mac] goi (27.12 — ĐẠT trọn, macos-26)
// FACEID-1 lượt 6 (975d922) bỏ: FACEID-3 đổi TQDPasskey, TQDKhung, Info.plist, mac_dung → băm khác
// IOS-FACEID lượt 1 (a4c940b) bỏ: FACEID-1 thêm TQDPasskey.swift, đổi TQDKhung, pbxproj, mac_dung → băm khác
// IOS-9 lượt 6 (362318e) bỏ: IOS-FACEID đổi App.entitlements, goi_web.json → băm khác // IOS-9 lượt 6 [mac] goi (vòng sửa 2 — ĐẠT trọn)
// IOS-9 lượt 4 (605e741) bỏ: HỎNG D 1b/1c + vòng sửa 2 đổi TQDKhung, mac_dung → băm khác
// IOS-9 lượt 2 (b9d9f69) bỏ: vòng sửa 1 đổi TQDKhung, mac_dung, trang thử → băm khác
// IOS-9 lượt 1 (53665fc) bỏ: HỎNG V3 40b (script chấm), mac_dung đổi sau lượt → băm khác. IOS-7 lượt 2 (e78a89b) bỏ: IOS-9 đổi TQDKhung, Info.plist, mac_dung → băm khác
// IOS-7 lượt 1 (4aa2f59) bỏ: HỎNG V2 30 + Swift đổi sau lượt (phương án A) → băm khác. IOS-6 lượt 3 (d7f2d82) bỏ: IOS-7 đổi TQDKhung, mac_dung → băm khác
// IOS-5 lượt 1 (2902ccd, goi) + lượt 2 (1dd10f3, nop) bỏ: IOS-6 bỏ 2 plugin (package.json, lockfile, Package.swift), đổi TQDKhung, mac_dung → băm khác
// IOS-4 lượt 3 (07670b9, goi) bỏ: IOS-5 đổi Swift, gói, cấu hình → băm khác
// IOS-3 lượt 5 (c7b01e2) bỏ: IOS-4 đổi pbxproj, Info.plist, thêm App.entitlements → băm khác
const TEP_MAC = ['capacitor.config.json', 'package.json', 'package-lock.json', 'ci/mac_dung.sh', 'ci/lay_goi_web.sh', 'ios/.gitignore', 'ios/debug.xcconfig',
  'ios/App/App.xcodeproj/project.pbxproj', 'ios/App/App.xcodeproj/project.xcworkspace/xcshareddata/IDEWorkspaceChecks.plist',
  'ios/App/App/AppDelegate.swift', 'ios/App/App/SceneDelegate.swift', 'ios/App/App/TQDKhung.swift', 'ios/App/App/Info.plist',
  'ios/App/App/App.entitlements' /* IOS-4 A6 (duyệt 04.12 13:50): thêm tệp = chặt hơn */, 'ios/App/App/Base.lproj/LaunchScreen.storyboard', 'ios/App/App/Base.lproj/Main.storyboard',
  'ios/App/App/Assets.xcassets/Contents.json', 'ios/App/App/Assets.xcassets/AppIcon.appiconset/Contents.json', 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png',
  'ios/App/App/Assets.xcassets/Splash.imageset/Contents.json', 'ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732.png',
  'ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732-1.png', 'ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732-2.png',
  'ios/App/CapApp-SPM/.gitignore', 'ios/App/CapApp-SPM/Package.swift', 'ios/App/CapApp-SPM/README.md', 'ios/App/CapApp-SPM/Sources/CapApp-SPM/CapApp-SPM.swift'];
const cm = (() => { try { return require(path.join(GOC, "cong_cu/cong_mac.js")); } catch { return null; } })();
const CAN_CA = [/^- ✓ xcodebuild /, /^- ✓ mo App /, /^- ✓ chup trang_chu_390 /, /^- ✓ chup mat_mang /]; // IOS-3: ca IOS-1 phải thật sự chạy (lượt `nop` bỏ mở / chụp)
const km = cm ? cm.kiemMac(GOC, MAC, TEP_MAC, CAN_CA) : { dat: false, loi: ["không nạp được cong_cu/cong_mac.js"] };
ok(km.dat, `B4/C1 ${TEP_MAC.length} tệp khung + script dựng trùng bản máy Mac ĐẠT (đối chiếu ket-qua-mac)` + (km.dat ? "" : " — " + km.loi.slice(0, 3).join("; ")));

// A3 phần tĩnh — .gitignore, script dựng
const gi = doc('.gitignore') || '';
ok(/^www\/$/m.test(gi) && /^node_modules\/$/m.test(gi), 'A2 www/ + node_modules/ trong .gitignore');
const lay = doc('ci/lay_goi_web.sh') || '';
ok(/goi_web\.json/.test(lay) && /npm ci/.test(lay) && /npm run build/.test(lay) && /goi_web\.txt/.test(lay) && /dist\/index\.html/.test(lay), 'A2 ci/lay_goi_web.sh đọc goi_web.json, npm ci, build, kiểm index.html, ghi goi_web.txt');
const md = doc('ci/mac_dung.sh') || '';
ok(/bash ci\/lay_goi_web\.sh www --pos-gia/.test(md) && /npx cap sync ios/.test(md) && /CODE_SIGNING_ALLOWED=NO/.test(md) && !/DEVELOPMENT_TEAM|CODE_SIGN_IDENTITY|secrets\./.test(md)
  && /buoc "cau hinh sau cap sync" khong_server_url/.test(md) && /trang_chu_390\.png/.test(md) && /mat_mang\.png/.test(md),
  'C1 ci/mac_dung.sh: POS giả → cap sync → soát cấu hình sau sync → dựng KHÔNG ký → 2 ảnh');

// A3 — --day-du: dựng gói web thật (ci/lay_goi_web.sh trơn = LUÔN POS giả, IOS-3) rồi soát www/
if (process.argv.includes('--day-du')) {
  const r = require('child_process').spawnSync('bash', ['ci/lay_goi_web.sh'], { cwd: GOC, encoding: 'utf8', timeout: 600000 });
  ok(r.status === 0 && !!doc('www/index.html'), 'A3 dựng được gói web từ goi_web.json' + (r.status === 0 ? '' : ' — ' + String(r.stdout + r.stderr).slice(-300)));
  ok((doc('www/goi_web.txt') || '').trim() === (gw && gw.sha), 'A3 www/goi_web.txt = sha goi_web.json');
  const tepWww = (d) => fs.readdirSync(path.join(GOC, d), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? tepWww(path.join(d, e.name)) : [path.join(d, e.name)]);
  const xau = fs.existsSync(path.join(GOC, 'www')) ? tepWww('www').filter((p) => /server\.url|CapacitorHttp|-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(doc(p) || '')) : ['(không có www)'];
  ok(xau.length === 0, 'A3 www/ không chứa server.url / CapacitorHttp / khoá' + (xau.length ? ' — ' + xau.join(', ') : ''));
}

console.log(`${dat} đạt · ${hong} hỏng`);
process.exit(hong ? 1 : 0);
