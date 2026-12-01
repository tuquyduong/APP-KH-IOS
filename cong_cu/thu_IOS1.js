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
const loaiLoiTat = giaTri('UIApplicationShortcutItemType');
ok(/<key>UIApplicationShortcutItemTitle<\/key>\s*<string>Mã thành viên<\/string>/.test(pl) && !!loaiLoiTat, 'B5 lối tắt "Mã thành viên"');
// Universal Link = khoá associated-domains trong tệp .entitlements gắn qua CODE_SIGN_ENTITLEMENTS (không bao giờ ở Info.plist)
const timTep = (d, duoi) => { let r = []; try { for (const e of fs.readdirSync(path.join(GOC, d), { withFileTypes: true })) {
  const p = path.join(d, e.name); if (e.isDirectory()) r = r.concat(timTep(p, duoi)); else if (e.name.endsWith(duoi)) r.push(p); } } catch {} return r; };
const pbx = doc('ios/App/App.xcodeproj/project.pbxproj') || '';
ok(!!pbx && !/CODE_SIGN_ENTITLEMENTS/.test(pbx) && !timTep('ios', '.entitlements').some((p) => /associated-domains/.test(doc(p) || '')),
  'B5 Universal Link chưa bật (không entitlements associated-domains)');

// B4 — plugin TQDKhung (Swift), đọc theo cấu trúc SAU KHI BỎ ghi chú (chữ trong ghi chú không tính)
const boGhiChu = (s) => { let r = '', i = 0, chuoi = false; while (i < s.length) {
  if (!chuoi && s.startsWith('//', i)) { while (i < s.length && s[i] !== '\n') i++; continue; }
  if (!chuoi && s.startsWith('/*', i)) { const j = s.indexOf('*/', i + 2); i = j < 0 ? s.length : j + 2; continue; }
  if (s[i] === '"' && s[i - 1] !== '\\') chuoi = !chuoi;
  r += s[i++]; } return r; };
const sw = boGhiChu(timTep('ios', '.swift').map(doc).join('\n'));
const than = (ten) => { const i = sw.search(new RegExp('func\\s+' + ten + '\\s*\\(')); const j = i < 0 ? -1 : sw.indexOf('{', i); if (j < 0) return '';
  let sau = 0, k = j; for (; k < sw.length; k++) { if (sw[k] === '{') sau++; else if (sw[k] === '}' && --sau === 0) break; } return sw.slice(j, k + 1); };
ok(/jsName\s*=\s*"TQDKhung"/.test(sw), 'B4 plugin jsName TQDKhung');
ok(/@objc\s+func\s+thongTin\s*\(/.test(sw) && /CAPPluginMethod\(name:\s*"thongTin"/.test(sw), 'B4 hàm thongTin');
ok(/@objc\s+func\s+goiSanSang\s*\(/.test(sw) && /CAPPluginMethod\(name:\s*"goiSanSang"/.test(sw), 'B4 hàm goiSanSang');
const tt = than('thongTin'), kq = (tt.match(/call\.resolve\(\[([\s\S]*?)\]\)/) || [])[1] || '';
ok(/"cau_noi"\s*:\s*TQDKhung\.CAU_NOI/.test(kq) && /\bstatic let CAU_NOI = 1\b/.test(sw) && /"phien_ban_app"\s*:/.test(kq) && /"ma_goi_web"\s*:\s*ma\b/.test(kq),
  'B4 thongTin resolve { cau_noi: 1, phien_ban_app, ma_goi_web }');
ok(/forResource:\s*"goi_web\.txt",\s*withExtension:\s*nil,\s*subdirectory:\s*"public"/.test(tt), 'B4 ma_goi_web đọc public/goi_web.txt (gói sau cap sync)');
ok(/call\.resolve\(\[:\]\)/.test(than('goiSanSang')) && !/reject/.test(than('goiSanSang')), 'B4 goiSanSang resolve {}');
ok(/registerPluginInstance\s*\(\s*TQDKhung\(\)\s*\)/.test(than('capacitorDidLoad')), 'B4 TQDKhung được đăng ký vào cầu nối (capacitorDidLoad)');
const lt = sw.match(/LOI_TAT\s*=\s*\[\s*"([^"]+)"\s*:\s*"([^"]+)"\s*\]/) || [];
ok(!!loaiLoiTat && lt[1] === loaiLoiTat && lt[2] === 'https://tuquyduong.com/mathanhvien', 'B5 LOI_TAT: loại lối tắt của Info.plist → https://tuquyduong.com/mathanhvien');
ok(/ApplicationDelegateProxy\.shared\.application\(UIApplication\.shared,\s*open:\s*url/.test(than('moLoiTat')), 'B5 lối tắt bắn appUrlOpen qua ApplicationDelegateProxy');
const sd = boGhiChu(doc('ios/App/App/SceneDelegate.swift') || '');
ok(/rootViewController\s*=\s*ManChinh\(\)/.test(sd) && /connectionOptions\.shortcutItem[^\n]*moLoiTat\([^\n]*khoiDongLanh:\s*true/.test(sd)
  && /performActionFor shortcutItem[\s\S]{0,200}moLoiTat\(shortcutItem,\s*khoiDongLanh:\s*false\)/.test(sd), 'B5 SceneDelegate: màn ManChinh + lối tắt mở lạnh và đang chạy');

// A3 phần tĩnh — .gitignore, script dựng
const gi = doc('.gitignore') || '';
ok(/^www\/$/m.test(gi) && /^node_modules\/$/m.test(gi), 'A2 www/ + node_modules/ trong .gitignore');
const lay = doc('ci/lay_goi_web.sh') || '';
ok(/goi_web\.json/.test(lay) && /npm ci/.test(lay) && /npm run build/.test(lay) && /goi_web\.txt/.test(lay) && /dist\/index\.html/.test(lay), 'A2 ci/lay_goi_web.sh đọc goi_web.json, npm ci, build, kiểm index.html, ghi goi_web.txt');
const md = doc('ci/mac_dung.sh') || '';
ok(/bash ci\/lay_goi_web\.sh www --pos-gia/.test(md) && /npx cap sync ios/.test(md) && /CODE_SIGNING_ALLOWED=NO/.test(md) && !/DEVELOPMENT_TEAM|CODE_SIGN_IDENTITY|secrets\./.test(md)
  && /grep -Eq '"url"\|CapacitorHttp' ios\/App\/App\/capacitor\.config\.json/.test(md) && /trang_chu_390\.png/.test(md) && /mat_mang\.png/.test(md),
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
