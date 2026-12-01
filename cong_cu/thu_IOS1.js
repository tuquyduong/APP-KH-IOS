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
// …còn ĐÚNG HÀNH VI thì do máy Mac chứng minh: tệp khung + script dựng phải TRÙNG BẢN đã chạy ĐẠT trên máy Mac (băm sha256).
// Sửa bất kỳ tệp nào dưới đây (kể cả ghi chú) → bài này ĐỎ cho tới khi đẩy [mac], đọc kết quả ĐẠT, rồi cập nhật băm + ghi lượt vào trang_thai.md.
const BAN_MAC = { // tệp → [sha256, lượt Mac đã ĐẠT]
  'ios/App/App/TQDKhung.swift': ['094faf0f3360899f5f14733f262bfb3063fe8660b4244dd5379bad7f180ec692', 'lượt 1 · 9154401'],
  'ios/App/App/SceneDelegate.swift': ['b8eb32acff04f7f30fb40cc2f42ad4463704eb95881c69254ca0870711de7e9b', 'lượt 1 · 9154401'],
  'ios/App/App/Info.plist': ['9d93c41d41665390f4132c0c5ccbac0c3194826463d395430a645802d5534be3', 'lượt 1 · 9154401'],
  'ios/App/App.xcodeproj/project.pbxproj': ['70b97a53a2ee6e11b13e8027315406becaa09d267a40051c0701223749ef3b50', 'lượt 1 · 9154401'],
  'ci/mac_dung.sh': ['243642aaa47b6c9c622b71d35c9a1aeb50fb8f053ac4c33d00c838a877a7f352', 'lượt 3 (chờ)'],
  'ci/lay_goi_web.sh': ['0040d3cf9dc9a77591fee3b9637932631b0feacf083ec48129c07a784698f972', 'lượt 3 (chờ)'],
};
const bam = (p) => { try { return require('crypto').createHash('sha256').update(fs.readFileSync(path.join(GOC, p))).digest('hex'); } catch { return null; } };
for (const [p, [h, luot]] of Object.entries(BAN_MAC)) ok(bam(p) === h, `B4/C1 ${p} trùng bản đã chạy trên máy Mac (${luot})`);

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
