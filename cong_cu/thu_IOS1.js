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

// B2 — capacitor.config.json
const ch = json('capacitor.config.json');
ok(!!ch && ch.appId === 'com.tuquyduong.app' && ch.appName === 'Tứ Quý Đường' && ch.webDir === 'www', 'B2 appId / appName / webDir');
ok(!!ch && !(ch.server && ch.server.url), 'B2 không server.url');
ok(!!ch && !(ch.plugins && ch.plugins.CapacitorHttp && ch.plugins.CapacitorHttp.enabled), 'B2 không bật CapacitorHttp');

// B1 / B7 — package.json: đủ plugin hợp đồng, không plugin lạ, phiên bản ghim
const pk = json('package.json') || {};
const dep = Object.assign({}, pk.dependencies, pk.devDependencies);
const cap = Object.keys(dep).filter((t) => t.startsWith('@capacitor/') || /capacitor/i.test(t));
ok(GOC_CAP.concat(PLUGIN_V1).every((t) => dep[t]), 'B1 package.json có core / cli / ios + 4 plugin hợp đồng v1');
ok(cap.every((t) => GOC_CAP.includes(t) || PLUGIN_V1.includes(t)), 'B7 không plugin Capacitor ngoài danh sách');
ok(Object.values(dep).length > 0 && Object.values(dep).every((v) => /^\d+\.\d+\.\d+$/.test(v)), 'B7 mọi phiên bản ghim đúng số (không ^ ~)');
ok(!!doc('package-lock.json'), 'B1 có package-lock.json');

// B3 — Info.plist
const pl = doc('ios/App/App/Info.plist') || '';
const giaTri = (k) => { const m = pl.match(new RegExp('<key>' + k + '</key>\\s*<string>([\\s\\S]*?)</string>')); return m && m[1]; };
ok(giaTri('NSLocationWhenInUseUsageDescription') === CAU, 'B3 câu xin quyền vị trí đúng nguyên văn');
ok(!!pl && !/NSLocationAlways/.test(pl) && !/<string>location<\/string>/.test(pl), 'B3 không vị trí nền');
ok(giaTri('CFBundleDisplayName') === 'Tứ Quý Đường', 'B3 CFBundleDisplayName');
ok(/<key>ITSAppUsesNonExemptEncryption<\/key>\s*<false\/>/.test(pl), 'B3 ITSAppUsesNonExemptEncryption false');
ok(/UIApplicationShortcutItems[\s\S]*<string>Mã thành viên<\/string>/.test(pl), 'B5 lối tắt "Mã thành viên"');
ok(!/com\.apple\.developer\.associated-domains/.test(pl), 'B5 Universal Link chưa bật');

// B4 — plugin TQDKhung (Swift): tên hàm + khoá trả về đúng hợp đồng hàm 1–2
const timSwift = (d) => { let r = []; try { for (const e of fs.readdirSync(path.join(GOC, d), { withFileTypes: true })) {
  const p = path.join(d, e.name); if (e.isDirectory()) r = r.concat(timSwift(p)); else if (e.name.endsWith('.swift')) r.push(p); } } catch {} return r; };
const sw = timSwift('ios').map(doc).join('\n');
ok(/jsName\s*=\s*"TQDKhung"/.test(sw), 'B4 plugin jsName TQDKhung');
ok(/@objc\s+func\s+thongTin\s*\(/.test(sw) && /CAPPluginMethod\(name:\s*"thongTin"/.test(sw), 'B4 hàm thongTin');
ok(/@objc\s+func\s+goiSanSang\s*\(/.test(sw) && /CAPPluginMethod\(name:\s*"goiSanSang"/.test(sw), 'B4 hàm goiSanSang');
ok(['"cau_noi"', '"phien_ban_app"', '"ma_goi_web"', 'goi_web.txt'].every((k) => sw.includes(k)), 'B4 thongTin trả cau_noi / phien_ban_app / ma_goi_web (đọc goi_web.txt)');
ok(/registerPluginInstance\s*\(\s*TQDKhung/.test(sw), 'B4 TQDKhung được đăng ký vào cầu nối');
ok(sw.includes('https://tuquyduong.com/mathanhvien'), 'B5 lối tắt mở https://tuquyduong.com/mathanhvien');
const sd = doc('ios/App/App/SceneDelegate.swift') || '';
ok(/rootViewController\s*=\s*ManChinh\(\)/.test(sd) && /connectionOptions\.shortcutItem[^\n]*moLoiTat\([^\n]*khoiDongLanh:\s*true/.test(sd)
  && /performActionFor shortcutItem[\s\S]{0,200}moLoiTat\(shortcutItem,\s*khoiDongLanh:\s*false\)/.test(sd), 'B5 SceneDelegate: màn ManChinh + lối tắt mở lạnh và đang chạy');

// A3 phần tĩnh — .gitignore, script dựng
const gi = doc('.gitignore') || '';
ok(/^www\/$/m.test(gi) && /^node_modules\/$/m.test(gi), 'A2 www/ + node_modules/ trong .gitignore');
const lay = doc('ci/lay_goi_web.sh') || '';
ok(/goi_web\.json/.test(lay) && /npm ci/.test(lay) && /npm run build/.test(lay) && /goi_web\.txt/.test(lay) && /dist\/index\.html/.test(lay), 'A2 ci/lay_goi_web.sh đọc goi_web.json, npm ci, build, kiểm index.html, ghi goi_web.txt');
ok(!/server\.url|CapacitorHttp/.test(doc('ci/mac_dung.sh') || 'server.url'), 'C1 ci/mac_dung.sh có thật, không bật server.url / CapacitorHttp');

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
