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

// A1 — goi_web.json
const gw = json('goi_web.json');
ok(!!gw && gw.kho === 'https://github.com/tuquyduong/APP-KH' && /^[0-9a-f]{40}$/.test(gw.sha || ''), 'A1 goi_web.json có kho + sha 40 ký tự');

// B2 — capacitor.config.json; .ts / .js thắng .json khi CLI nạp (node_modules/@capacitor/cli/dist/config.js) → không được có
const ch = json('capacitor.config.json');
ok(!!ch && ch.appId === 'com.tuquyduong.app' && ch.appName === 'Tứ Quý Đường' && ch.webDir === 'www', 'B2 appId / appName / webDir');
ok(!!ch && !(ch.server && ch.server.url), 'B2 không server.url');
ok(!!ch && !(ch.plugins && ch.plugins.CapacitorHttp && ch.plugins.CapacitorHttp.enabled), 'B2 không bật CapacitorHttp');
ok(!doc('capacitor.config.ts') && !doc('capacitor.config.js'), 'B2 chỉ một cấu hình capacitor.config.json (không .ts / .js đè)');

// B1 / B7 — package.json: đủ 7 gói, KHÔNG gói nào khác (kể cả cordova-plugin-*), phiên bản ghim
const pk = json('package.json') || {};
const dep = Object.assign({}, pk.dependencies, pk.devDependencies);
ok(GOC_CAP.concat(PLUGIN_V1).every((t) => dep[t]), 'B1 package.json có core / cli / ios + 4 plugin hợp đồng v1');
ok(Object.keys(dep).every((t) => GOC_CAP.includes(t) || PLUGIN_V1.includes(t)), 'B7 không gói / plugin nào ngoài 7 gói phiếu');
ok(Object.values(dep).length > 0 && Object.values(dep).every((v) => /^\d+\.\d+\.\d+$/.test(v)), 'B7 mọi phiên bản ghim đúng số (không ^ ~)');
ok(!!doc('package-lock.json'), 'B1 có package-lock.json');

// B3 — Info.plist
const pl = doc('ios/App/App/Info.plist') || '';
const giaTri = (k) => { const m = pl.match(new RegExp('<key>' + k + '</key>\\s*<string>([\\s\\S]*?)</string>')); return m && m[1]; };
ok(giaTri('NSLocationWhenInUseUsageDescription') === CAU, 'B3 câu xin quyền vị trí đúng nguyên văn');
ok(!!pl && !/NSLocationAlways/.test(pl) && !/<string>location<\/string>/.test(pl), 'B3 không vị trí nền');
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
ok(!timTep('ios', '.entitlements').some((p) => /associated-domains/.test(doc(p) || '')), 'B5 Universal Link chưa bật (không entitlements associated-domains)');
// Mã định danh THẬT của App nằm ở project.pbxproj (PRODUCT_BUNDLE_IDENTIFIER), không ở capacitor.config.json
const pbx = doc('ios/App/App.xcodeproj/project.pbxproj') || '';
const bid = [...pbx.matchAll(/PRODUCT_BUNDLE_IDENTIFIER = ([^;]+);/g)].map((m) => m[1]);
ok(bid.length > 0 && bid.every((b) => b === 'com.tuquyduong.app'), 'B3 PRODUCT_BUNDLE_IDENTIFIER = com.tuquyduong.app (pbxproj)');

// B4 / B5 — đọc ý chính của mã Swift (dễ đọc khi hỏng)…
const sw = timTep('ios', '.swift').map(doc).join('\n');
ok(/jsName\s*=\s*"TQDKhung"/.test(sw) && /CAPPluginMethod\(name:\s*"thongTin"/.test(sw) && /CAPPluginMethod\(name:\s*"goiSanSang"/.test(sw)
  && /@objc\s+func\s+thongTin\s*\(/.test(sw) && /@objc\s+func\s+goiSanSang\s*\(/.test(sw), 'B4 plugin TQDKhung có hàm thongTin, goiSanSang');
ok(/static let CAU_NOI = 1\b/.test(sw) && /"cau_noi": TQDKhung\.CAU_NOI/.test(sw) && /"phien_ban_app":/.test(sw) && /"ma_goi_web": ma\b/.test(sw), 'B4 thongTin trả cau_noi: 1, phien_ban_app, ma_goi_web');
ok(/registerPluginInstance\(TQDKhung\(\)\)/.test(sw) && !!loaiLoiTat && sw.includes(`"${loaiLoiTat}": "https://tuquyduong.com/mathanhvien"`), 'B4/B5 đăng ký TQDKhung + lối tắt → /mathanhvien');
// …còn việc DỊCH + MỞ App + VẼ Trang chủ do máy Mac chứng minh (thongTin / goiSanSang / lối tắt CHƯA ai gọi lúc chạy — CHƯA KIỂM ở IOS-1).
// Mọi tệp theo dõi dưới ios/ + cấu hình Capacitor + gói + script dựng phải TRÙNG BẢN của một lượt Mac ĐẠT (băm gộp sha256).
// Sửa bất kỳ tệp nào (kể cả ghi chú) → ĐỎ tới khi đẩy [mac], đọc kết quả ĐẠT, rồi cập nhật BAM + LUOT. Xem khác gì: git diff <sha lượt> -- <tệp>.
// Thêm tệp mới vào ios/ phải sửa project.pbxproj (objectVersion 60, không nhóm tự đồng bộ) → cũng đỏ.
const MAC = { luot: 'IOS-2 lượt 9 gộp 2 lần chạy, chủ quán duyệt (gồm mọi bước IOS-1)', sha: '0c57683', bam: 'a7c94f9a6178899622557e750c834469d42d6d54f27f00d84328b75a5e619614' }; // luot = null: CHƯA có lượt Mac ĐẠT trên đúng bản này → ca ĐỎ
const TEP_MAC = ['capacitor.config.json', 'package.json', 'package-lock.json', 'ci/mac_dung.sh', 'ci/lay_goi_web.sh', 'ios/.gitignore', 'ios/debug.xcconfig',
  'ios/App/App.xcodeproj/project.pbxproj', 'ios/App/App.xcodeproj/project.xcworkspace/xcshareddata/IDEWorkspaceChecks.plist',
  'ios/App/App/AppDelegate.swift', 'ios/App/App/SceneDelegate.swift', 'ios/App/App/TQDKhung.swift', 'ios/App/App/Info.plist',
  'ios/App/App/Base.lproj/LaunchScreen.storyboard', 'ios/App/App/Base.lproj/Main.storyboard',
  'ios/App/App/Assets.xcassets/Contents.json', 'ios/App/App/Assets.xcassets/AppIcon.appiconset/Contents.json', 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png',
  'ios/App/App/Assets.xcassets/Splash.imageset/Contents.json', 'ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732.png',
  'ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732-1.png', 'ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732-2.png',
  'ios/App/CapApp-SPM/.gitignore', 'ios/App/CapApp-SPM/Package.swift', 'ios/App/CapApp-SPM/README.md', 'ios/App/CapApp-SPM/Sources/CapApp-SPM/CapApp-SPM.swift'];
const sha = (b) => require('crypto').createHash('sha256').update(b).digest('hex');
const bamGop = sha(TEP_MAC.map((p) => { let b = null; try { b = fs.readFileSync(path.join(GOC, p)); } catch {} return p + ':' + (b ? sha(b) : 'THIEU'); }).join('\n'));
// Không tin hằng tự khai (cùng luật thu_IOS2 — soát IOS-2 vòng 3 lỗi 2): có tom_tat.md máy Mac ghi đúng sha + "· ĐẠT"; kho thật (.git) → sha có trong kho
// và băm từ `git show <sha>:<tệp>` = MAC.bam.
const { spawnSync } = require('child_process');
const tomTat = (() => { try { return fs.readdirSync(path.join(GOC, 'viec'), { recursive: true }).filter((p) => /so_anh\/.*tom_tat\.md$/.test(p))
  .map((p) => doc(path.join('viec', p)) || ''); } catch { return []; } })();
const coLuotDat = !!MAC.sha && tomTat.some((s) => s.includes(`(${MAC.sha},`) && /· ĐẠT\s*$/m.test(s));
const coKho = fs.existsSync(path.join(GOC, '.git'));
const coGit = coKho && !!MAC.sha && spawnSync('git', ['cat-file', '-e', MAC.sha + '^{commit}'], { cwd: GOC }).status === 0;
const bamSha = coGit ? sha(TEP_MAC.map((p) => { const r = spawnSync('git', ['show', `${MAC.sha}:${p}`], { cwd: GOC, maxBuffer: 1e8 });
  return p + ':' + (r.status === 0 ? sha(r.stdout) : 'THIEU'); }).join('\n')) : null;
ok(!!MAC.luot && coLuotDat && bamGop === MAC.bam && (coKho ? bamSha === MAC.bam : true),
  `B4/C1 ${TEP_MAC.length} tệp khung + script dựng trùng bản máy Mac ĐẠT (${MAC.luot || 'CHƯA có lượt ĐẠT'} · ${MAC.sha})` + (bamGop === MAC.bam ? '' : ` — băm hiện tại ${bamGop}`)
  + (coLuotDat ? '' : ' — không có tom_tat.md ĐẠT của sha này trong viec/*/so_anh/') + (!coKho || bamSha === MAC.bam ? '' : coGit ? ` — git show ${MAC.sha} ra băm ${bamSha}` : ` — sha ${MAC.sha} không có trong kho`));

// A3 phần tĩnh — .gitignore, script dựng
const gi = doc('.gitignore') || '';
ok(/^www\/$/m.test(gi) && /^node_modules\/$/m.test(gi), 'A2 www/ + node_modules/ trong .gitignore');
const lay = doc('ci/lay_goi_web.sh') || '';
ok(/goi_web\.json/.test(lay) && /npm ci/.test(lay) && /npm run build/.test(lay) && /goi_web\.txt/.test(lay) && /dist\/index\.html/.test(lay), 'A2 ci/lay_goi_web.sh đọc goi_web.json, npm ci, build, kiểm index.html, ghi goi_web.txt');
const md = doc('ci/mac_dung.sh') || '';
ok(/bash ci\/lay_goi_web\.sh www --pos-gia/.test(md) && /npx cap sync ios/.test(md) && /CODE_SIGNING_ALLOWED=NO/.test(md) && !/DEVELOPMENT_TEAM|CODE_SIGN_IDENTITY|secrets\./.test(md)
  && /buoc "cau hinh sau cap sync" khong_server_url/.test(md) && /trang_chu_390\.png/.test(md) && /mat_mang\.png/.test(md),
  'C1 ci/mac_dung.sh: POS giả → cap sync → soát cấu hình sau sync → dựng KHÔNG ký → 2 ảnh');

// A3 — --day-du: dựng gói web thật (ci/lay_goi_web.sh trơn = POS giả khi goi_web.json chưa có VITE_*) rồi soát www/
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
