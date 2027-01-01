#!/usr/bin/env node
// IOS-4 D1 — kiểm bản nộp không chặn oan + bắt buộc cầu nối (A1, A2), c3 không dựa `set -e` (A3), PrivacyInfo 9 loại + K-RIENGTU (A4),
// lượt Mac A5 đọc log từng ca con trên ket-qua-mac (A5), POS giả đọc menu thật (B1–B3), 6 màn trên Chromium với menu mẫu (B4, chỉ khi --day-du).
// node cong_cu/thu_IOS4.js [thư_mục_gốc] [--day-du]  → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const { spawn, spawnSync } = require('child_process');
const GOC = path.resolve(process.argv.slice(2).find((a) => !a.startsWith('--')) || '.');
const DAY_DU = process.argv.includes('--day-du');
let dat = 0, hong = 0;
const ok = (dk, ten) => { if (dk) { dat++; console.log('✓ ' + ten); } else { hong++; console.log('✗ ' + ten); } };
const doc = (p) => { try { return fs.readFileSync(path.join(GOC, p), 'utf8'); } catch { return null; } };
const nap = (p) => { try { return require(path.join(GOC, p)); } catch { return null; } };
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ios4-'));
const viet = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const CAU = 'Vị trí chỉ dùng để giao hàng — hãy bấm khi bạn đang ở nơi nhận hàng. Định vị chính xác giúp đơn được giao đúng nơi, đúng phí.';
const POS = 'https://www.pos-tuquyduong.io.vn';
const DIA_CHI = 'https://goi.tuquyduong.com/goi.json';
const KHOA = Buffer.from(crypto.generateKeyPairSync('ed25519').publicKey.export({ format: 'jwk' }).x, 'base64url').toString('base64'); // khoá THỬ, chỉ trong bài
const CHO_CN = 'chờ App KH gộp KH-IOS-WEB-1';

// ---- A1, A2 — ci/kiem_ban_nop.sh trên .app giả (như thu_IOS3 C2): bản đủ (có cầu nối) ĐẠT; mỗi điều kiện mới một ca hỏng
const plist = (o) => '<?xml version="1.0" encoding="UTF-8"?>\n<plist version="1.0">\n<dict>\n' + Object.entries(o).map(([k, v]) => `<key>${k}</key>` + (Array.isArray(v)
  ? '<array>' + v.map((x) => typeof x === 'number' ? `<integer>${x}</integer>` : `<string>${x}</string>`).join('') + '</array>' : `<string>${v}</string>`)).join('\n') + '\n</dict>\n</plist>\n';
const INFO = { CFBundleIdentifier: 'com.tuquyduong.app', CFBundleDisplayName: 'Tứ Quý Đường', CFBundleShortVersionString: '1.0.0', CFBundleVersion: '12', NSLocationWhenInUseUsageDescription: CAU,
  NSLocationAlwaysAndWhenInUseUsageDescription: CAU, // A7 ITMS-90683
  UIDeviceFamily: [1], UISupportedInterfaceOrientations: ['UIInterfaceOrientationPortrait'], TQDGoiDiaChi: DIA_CHI, TQDGoiKhoa: KHOA };
const gw = (() => { try { return JSON.parse(doc('goi_web.json')); } catch { return {}; } })();
const CF = '{"appId":"com.tuquyduong.app","appName":"Tứ Quý Đường","webDir":"www"}';
let soBan = 0;
const kiemBan = (sua = {}, env = { SO_BAN_DUNG: '12' }) => {
  const r = path.join(tam, 'k' + soBan++), app = path.join(r, 'ra/App.app');
  for (const p of ['ci/kiem_ban_nop.sh', 'ci/doc_plist.js', 'goi_web.json', 'ios/App/App/TQDKhung.swift', 'ios/App/App/App.entitlements' /* IOS-5 C5 */]) { const s = doc(p); if (s != null && !(sua.bo || []).includes(p)) viet(path.join(r, p), s); }
  viet(path.join(r, 'ci/goi_that.json'), JSON.stringify({ dia_chi: DIA_CHI, khoa_cong_khai: KHOA }));
  viet(path.join(app, 'Info.plist'), plist(Object.fromEntries(Object.entries(Object.assign({}, INFO, sua.info || {})).filter(([, v]) => v != null)))); // null = bỏ khoá
  viet(path.join(app, 'PrivacyInfo.xcprivacy'), doc('ios/App/App/PrivacyInfo.xcprivacy') || '');
  const tep = Object.assign({ 'index.html': '<!doctype html><script src="assets/a.js"></script>', 'assets/a.js': `const P="${POS}";window.goiSanSang=()=>1;`,
    'goi_web.txt': gw.sha + '\n', 'goi_so.txt': '1796400000\n', 'cau_noi.json': '{ "cau_noi": 1 }\n' }, sua.tep || {});
  for (const [p, s] of Object.entries(tep)) if (s != null) viet(path.join(app, 'public', p), s);
  const goc = Object.assign({ 'capacitor.config.json': CF }, sua.goc || {});
  for (const [p, s] of Object.entries(goc)) if (s != null) viet(path.join(app, p), s);
  const x = spawnSync('bash', ['ci/kiem_ban_nop.sh', app], { cwd: r, encoding: 'utf8', env: Object.assign({ PATH: process.env.PATH, HOME: process.env.HOME }, env), timeout: 60000 });
  return { status: x.status, s: String(x.stdout) + String(x.stderr) };
};
const hongDung = (x, dk) => x.status !== 0 && x.s.split('\n').filter((d) => d.startsWith('✗ ') && !d.startsWith('✗ BẢN NỘP HỎNG')).length === 1
  && x.s.split('\n').some((d) => d.startsWith('✗ ') && d.includes(dk));
const d0 = kiemBan();
ok(d0.status === 0, 'A1/A2 bản đủ điều kiện (có cầu nối, SO_BAN_DUNG = CFBundleVersion) → ĐẠT' + (d0.status ? ' — ' + d0.s.split('\n').filter((l) => l.startsWith('✗')).slice(0, 3).join(' | ') : ''));
const d8791 = kiemBan({ tep: { 'assets/b.css': '.a{width:8791px}', 'assets/c.js': 'const h="a8791f",n=18791;' } });
ok(d8791.status === 0, 'A1 số 8791 trần trong css / js (mã băm, hằng) → ĐẠT, không chặn oan' + (d8791.status ? ' — ' + d8791.s.split('\n').filter((l) => l.startsWith('✗')).slice(0, 2).join(' | ') : ''));
ok(kiemBan({}, {}).status === 0, 'A1 không có biến SO_BAN_DUNG → không kiểm số bản dựng (vẫn ĐẠT)');
const dCap = kiemBan({ tep: { 'assets/c.js': 'const laKhung=location.origin==="capacitor://localhost";' } }); // chat + chủ quán 04.12
ok(dCap.status === 0, 'A1 chuỗi capacitor://localhost (nguồn trang của khung) → ĐẠT' + (dCap.status ? ' — ' + dCap.s.split('\n').filter((l) => l.startsWith('✗')).slice(0, 2).join(' | ') : ''));
const CA = [
  ['A1 localhost:8791 (nơi đặt gói thử)', { tep: { 'assets/b.js': 'fetch("https://localhost:8791/goi.json")' } }, 'localhost', 2],
  ['A1 localhost:8790 (POS giả)', { tep: { 'assets/b.js': 'const P="http://localhost:8790"' } }, 'localhost', 2],
  ['A1 CapacitorHttp bật ở capacitor.config.json gốc App', { goc: { 'capacitor.config.json': '{"appId":"com.tuquyduong.app","plugins":{"CapacitorHttp":{"enabled":true}}}' } }, 'CapacitorHttp'],
  ['A1 CapacitorHttp bật ở public/capacitor.config.json', { tep: { 'capacitor.config.json': '{"appId":"com.tuquyduong.app","plugins":{"CapacitorHttp":{"enabled":true}}}' } }, 'CapacitorHttp'],
  ['A1 CFBundleVersion khác SO_BAN_DUNG', { info: { CFBundleVersion: '11' } }, 'CFBundleVersion'],
  ['A1 có sourcemap .map', { tep: { 'assets/a.js.map': '{"version":3}' } }, '.map'],
  ['A2 thiếu public/cau_noi.json', { tep: { 'cau_noi.json': null } }, CHO_CN],
  ['A2 cau_noi = 0', { tep: { 'cau_noi.json': '{ "cau_noi": 0 }' } }, CHO_CN],
  ['A2 cau_noi là chuỗi "1"', { tep: { 'cau_noi.json': '{ "cau_noi": "1" }' } }, CHO_CN],
  ['A2 cau_noi.json không phải JSON', { tep: { 'cau_noi.json': '{ cau_noi: 1 ' } }, CHO_CN],
  ['A1 capacitor://localhost hợp lệ NHƯNG cạnh đó có http://localhost', { tep: { 'assets/c.js': 'const a="capacitor://localhost",b="http://localhost/api";' } }, 'gói web không chứa "localhost"'],
  ['A1 capacitor://localhost:8791 (dính cổng — không phải nguồn trang khung)', { tep: { 'assets/c.js': 'fetch("capacitor://localhost:8791/x")' } }, 'localhost:879x', 2],
  ['A2 cau_noi = 5 > khung hỗ trợ (TQDKhung.CAU_NOI = 4 — FACEID-1; IOS-9: 3)', { tep: { 'cau_noi.json': '{ "cau_noi": 5 }' } }, 'số cầu nối khung hỗ trợ'],
  ['A2 không đọc được TQDKhung.swift (số cầu nối khung)', { bo: ['ios/App/App/TQDKhung.swift'] }, 'không đọc được TQDKhung.swift'],
  // A7 — chủ quán 04.12 13:13 (ITMS-90683): khoá AlwaysAndWhenInUse bắt buộc, trùng từng byte câu §8; App vẫn không xin Always / nền
  ['A7 câu AlwaysAndWhenInUse lệch một chữ', { info: { NSLocationAlwaysAndWhenInUseUsageDescription: CAU.replace('đúng phí', 'đúng giá') } }, 'NSLocationAlwaysAndWhenInUseUsageDescription'],
  ['A7 thiếu khoá NSLocationAlwaysAndWhenInUseUsageDescription', { info: { NSLocationAlwaysAndWhenInUseUsageDescription: null } }, 'NSLocationAlwaysAndWhenInUseUsageDescription'],
  ['A7 hai câu trùng nhau nhưng cùng lệch §8', { info: { NSLocationWhenInUseUsageDescription: CAU + ' ', NSLocationAlwaysAndWhenInUseUsageDescription: CAU + ' ' } }, 'câu xin vị trí', 2],
  ['A7 câu WhenInUse lệch, Always đúng (như c3 cau_vi_tri trên Mac — đếm 1)', { info: { NSLocationWhenInUseUsageDescription: CAU.replace('đúng phí', 'đúng giá') } }, 'câu xin vị trí'],
  ['A7 có NSLocationAlwaysUsageDescription (xin Always)', { info: { NSLocationAlwaysUsageDescription: CAU } }, 'không xin vị trí nền'],
  ['A7 UIBackgroundModes location', { info: { UIBackgroundModes: ['location'] } }, 'không xin vị trí nền'],
  ['A2 không tệp .js nào có goiSanSang (chỉ trong .html)', { tep: { 'assets/a.js': `const P="${POS}";`, 'index.html': '<!-- goiSanSang --><script src="assets/a.js"></script>' } }, CHO_CN],
];
for (const [ten, sua, dk, n = 1] of CA) {
  const x = kiemBan(sua);
  const dung = n === 1 ? hongDung(x, dk) : x.status !== 0 && x.s.split('\n').some((d) => d.startsWith('✗ ') && d.includes(dk));
  ok(dung, `${ten} → kiem_ban_nop HỎNG đúng chỗ` + (dung ? '' : ' — ' + (x.s.split('\n').filter((l) => l.startsWith('✗')).slice(0, 3).join(' | ') || 'ĐẠT')));
}

// ---- A3 — không hàm nào trong ci/*.sh dựa `set -e` (bị tắt khi hàm chạy trong `if` / `&&` / `||`, vd `buoc` mac_dung.sh); c3 mỗi bước `|| exit 1`
// `set -e` chỉ được là câu lệnh CẤP NGOÀI CÙNG của script (đầu dòng, cột 0); trong hàm / vỏ con / hàm một dòng → bắt, báo tệp:dòng
const setE = (s) => s.split('\n').map((l, i) => [l, i + 1]).filter(([l]) => !/^\s*#/.test(l) && /(^|[;&|({]\s*|\s)set\s+(-[a-z]*e[a-z]*|-o\s+errexit)\b/.test(l.replace(/\s#.*$/, ''))
  && !/^set\s/.test(l)).map(([, n]) => n);
const mau = '#!/usr/bin/env bash\nset -euo pipefail\nf() (\n  set -e\n  false\n)\ng() { set -euo pipefail; true; }\nh() {\n  true || return 1  # set -e ở chú thích\n}\n';
ok(setE(mau).join() === '4,7', 'A3 bộ dò `set -e` trong hàm tự thử: bắt vỏ con + hàm một dòng, bỏ qua cấp ngoài cùng + chú thích (' + setE(mau).join() + ')');
const ciSh = fs.readdirSync(path.join(GOC, 'ci')).filter((f) => f.endsWith('.sh'));
const dungSetE = ciSh.flatMap((f) => setE(fs.readFileSync(path.join(GOC, 'ci', f), 'utf8')).map((n) => `${f}:${n}`));
ok(dungSetE.length === 0, 'A3 không hàm nào trong ci/*.sh dựa `set -e` (tắt khi gọi qua if / && / ||)' + (dungSetE.length ? ' — ' + dungSetE.join(', ') : ''));
const mn = doc('ci/mac_nop.sh') || '';
const c3 = ((/\nc3\(\) \([^\n]*\n([\s\S]*?)\n\)\n/.exec(mn) || [])[1] || '').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
const thieuExit = c3.filter((l) => !/^trap /.test(l) && !/\|\| exit 1$/.test(l) && !/\bexit 1; \}$/.test(l) && !/\|\| THAT=\$\?$/.test(l));
ok(c3.length >= 10 && thieuExit.length === 0 && c3.filter((l) => /\|\| THAT=\$\?$/.test(l)).length === 1 && c3[c3.length - 1] === '[ "$THAT" = 0 ] || exit 1'
  && /buoc "C3 ban nop [^"]*" c3\n/.test(mn), 'A3 mac_nop.sh c3(): MỖI bước `|| exit 1`, kết luận bản thật (THAT) ở bước cuối' + (thieuExit.length ? ' — thiếu: ' + thieuExit.slice(0, 2).join(' | ') : ''));

// ---- A4 — PrivacyInfo 10 loại (IOS-5 A5, Bài thử cũ sửa: + DeviceID); K-RIENGTU 10 loại, chạy cả khi thiếu Info.plist
const dp = nap('ci/doc_plist.js');
const PRIV = doc('ios/App/App/PrivacyInfo.xcprivacy') || '';
let pv = null; try { pv = dp.docPlist(PRIV); } catch {}
const LOAI = ['Name', 'PhoneNumber', 'PhysicalAddress', 'PreciseLocation', 'PurchaseHistory', 'UserID', 'OtherUserContent', 'OtherDataTypes', 'OtherFinancialInfo', 'DeviceID']
  .map((x) => 'NSPrivacyCollectedDataType' + x);
const ds = pv && Array.isArray(pv.NSPrivacyCollectedDataTypes) ? pv.NSPrivacyCollectedDataTypes : [];
ok(ds.length === 10 && JSON.stringify(ds.map((d) => d.NSPrivacyCollectedDataType).sort()) === JSON.stringify([...LOAI].sort())
  && ds.every((d) => d.NSPrivacyCollectedDataTypeLinked === true && d.NSPrivacyCollectedDataTypeTracking === false
    && JSON.stringify(d.NSPrivacyCollectedDataTypePurposes) === '["NSPrivacyCollectedDataTypePurposeAppFunctionality"]'),
'A4 PrivacyInfo đúng 10 loại (thêm OtherDataTypes = ngày sinh, OtherFinancialInfo = ví, DeviceID = mã nhận thông báo), Linked, không Tracking, chỉ AppFunctionality');
ok(!!pv && pv.NSPrivacyTracking === false && !/Health|Fitness|Advertising|Analytics/.test(PRIV), 'A4 không theo dõi, không Health / quảng cáo / phân tích');
const boKiem = (bo, sua = {}) => { // chép bộ kiểm + tệp K-RIENGTU cần vào kho tạm, bỏ / sửa tệp, chạy --khong-thu
  const r = path.join(tam, 'bk' + soBan++);
  for (const p of ['kiem_tra_truoc_khi_giao.js', 'ci/doc_plist.js', 'ios/App/App/PrivacyInfo.xcprivacy', 'ios/App/App/Info.plist', 'ios/App/App.xcodeproj/project.pbxproj']) {
    const s = p in sua ? sua[p] : doc(p); if (s != null && !bo.includes(p)) viet(path.join(r, p), s);
  }
  return String(spawnSync(process.execPath, [path.join(r, 'kiem_tra_truoc_khi_giao.js'), '--khong-thu'], { cwd: r, encoding: 'utf8', timeout: 60000 }).stdout || '');
};
ok(/^✓ K-RIENGTU /m.test(boKiem([])), 'A4 K-RIENGTU đạt trên PrivacyInfo hiện tại');
ok(/^✗ K-RIENGTU /m.test(boKiem(['ios/App/App/Info.plist'])), 'A4 K-RIENGTU khi THIẾU Info.plist → hỏng (không còn bỏ qua lặng lẽ)');
const bay = PRIV.replace(/\t\t<dict>\n\t\t\t<key>NSPrivacyCollectedDataType<\/key>\n\t\t\t<string>NSPrivacyCollectedDataTypeOther(DataTypes|FinancialInfo)<\/string>[\s\S]*?\t\t<\/dict>\n/g, '');
ok(bay !== PRIV && /^✗ K-RIENGTU /m.test(boKiem([], { 'ios/App/App/PrivacyInfo.xcprivacy': bay })), 'A4 K-RIENGTU với PrivacyInfo 7 loại cũ → hỏng');

// ---- A6 (chat iPhone 04.12 10:15) — Universal Link: ios/App/App/App.entitlements đúng 1 khoá associated-domains = [applinks:tuquyduong.com];
// target App trỏ CODE_SIGN_ENTITLEMENTS = App/App.entitlements ở MỌI cấu hình; KHÔNG Team ID trong kho (ký tự động lấy từ Secrets)
const ENT = doc('ios/App/App/App.entitlements');
let ent = null; try { ent = dp.docPlist(ENT); } catch {}
// IOS-5 A3 (Bài thử cũ sửa): thêm đúng khoá aps-environment = production (thông báo đẩy), không khoá nào khác
ok(!!ent && JSON.stringify(Object.keys(ent).sort()) === '["aps-environment","com.apple.developer.associated-domains"]' && ent['aps-environment'] === 'production'
  && JSON.stringify(ent['com.apple.developer.associated-domains']) === '["applinks:tuquyduong.com","webcredentials:tuquyduong.com"]',
'A6 App.entitlements đúng 2 khoá: associated-domains = applinks + webcredentials tuquyduong.com (IOS-FACEID), aps-environment = production' + (ent ? ' — ' + JSON.stringify(ent) : ' — thiếu / không đọc được'));
// cấu hình của target App = danh sách trong "Build configuration list for PBXNativeTarget "App"" — mỗi cấu hình phải có đúng 1 dòng trỏ entitlements
const entCauHinh = (pbx) => {
  const ds = (/\/\* Build configuration list for PBXNativeTarget "App" \*\/ = \{[^}]*?buildConfigurations = \(([^)]*)\)/.exec(pbx) || [])[1];
  const ids = ds ? [...ds.matchAll(/([0-9A-F]{24}) \/\* ([^*]+) \*\//g)].map((m) => [m[1], m[2].trim()]) : [];
  return { ids, sai: ids.filter(([id]) => {
    const k = (new RegExp(`\\n\\t\\t${id} /\\* [^*]+ \\*/ = \\{\\n\\t\\t\\tisa = XCBuildConfiguration;[\\s\\S]*?\\n\\t\\t\\};\\n`).exec(pbx) || [''])[0];
    return (k.match(/^\t+CODE_SIGN_ENTITLEMENTS = /gm) || []).length !== 1 || !/^\t+CODE_SIGN_ENTITLEMENTS = App\/App\.entitlements;$/m.test(k);
  }).map(([, t]) => t) };
};
const PBX = doc('ios/App/App.xcodeproj/project.pbxproj') || '';
const ec = entCauHinh(PBX);
ok(ec.ids.length >= 2 && ec.sai.length === 0, `A6 pbxproj: target App trỏ CODE_SIGN_ENTITLEMENTS = App/App.entitlements ở MỌI cấu hình (${ec.ids.map((x) => x[1]).join(', ') || 'không thấy'})`
  + (ec.sai.length ? ' — thiếu / sai: ' + ec.sai.join(', ') : ''));
const DONG_ENT = '\n\t\t\t\tCODE_SIGN_ENTITLEMENTS = App/App.entitlements;', iE = PBX.lastIndexOf(DONG_ENT);
const boMot = iE < 0 ? PBX : PBX.slice(0, iE) + PBX.slice(iE + DONG_ENT.length);
ok(boMot !== PBX && entCauHinh(boMot).sai.length === 1, 'A6 bộ dò pbxproj tự thử: bỏ dòng ở 1 cấu hình (cái cuối) → bắt đúng 1 cấu hình');
const teamTrongKho = ['ios/App/App.xcodeproj/project.pbxproj', 'ios/App/App/App.entitlements', 'ios/App/App/Info.plist', 'ios/debug.xcconfig']
  .filter((p) => /DEVELOPMENT_TEAM\s*=\s*[A-Z0-9]|com\.apple\.developer\.team-identifier|<key>TeamIdentifier|\b[A-Z0-9]{10}\.com\.tuquyduong\.app\b/.test(doc(p) || ''));
const PL = doc('ios/App/App/Info.plist') || '';
const cauK = (t, k) => (t.match(new RegExp('<key>' + k + '</key>\\s*<string>([^<]*)</string>')) || [])[1];
ok(cauK(PL, 'NSLocationAlwaysAndWhenInUseUsageDescription') === CAU && cauK(PL, 'NSLocationWhenInUseUsageDescription') === CAU,
  'A7 Info.plist: NSLocationAlwaysAndWhenInUseUsageDescription = NSLocationWhenInUseUsageDescription = câu §8 (trùng từng byte)');
ok(!/NSLocationAlwaysUsageDescription|UIBackgroundModes/.test(PL), 'A7 Info.plist không NSLocationAlwaysUsageDescription, không UIBackgroundModes');
const lechA = PL.replace('<string>' + CAU + '</string>', '<string>' + CAU.replace('đúng phí', 'đúng giá') + '</string>'); // câu đầu = Always (đứng trước WhenInUse)
ok(lechA !== PL && /^✓ C5 NSLocationAlways/m.test(boKiem([])) && /^✗ C5 NSLocationAlwaysAndWhenInUse/m.test(boKiem([], { 'ios/App/App/Info.plist': lechA })),
  'A7 K-plist (C5): câu Always lệch một chữ → hỏng');
const thieuA = PL.replace(/\n\s*<key>NSLocationAlwaysAndWhenInUseUsageDescription<\/key>\s*<string>[^<]*<\/string>/, '');
ok(thieuA !== PL && /^✗ C5 NSLocationAlwaysAndWhenInUse/m.test(boKiem([], { 'ios/App/App/Info.plist': thieuA })), 'A7 K-plist (C5): thiếu khoá Always → hỏng');
ok(teamTrongKho.length === 0, 'A6 không ghi Team ID vào kho (DEVELOPMENT_TEAM / team-identifier / <TEAM>.com.tuquyduong.app)' + (teamTrongKho.length ? ' — ' + teamTrongKho.join(', ') : ''));

// ---- C2b (chat 06.12 11:40, chọn (b)) — ci/mac_nop.sh chup_anh: App không gọi POS giả trong 45 s → ghi lỗi + tắt, mở lại App 1 lần; simctl launch hỏng → ghi lỗi.
// Chạy THẬT các hàm mo_app / cho_goi / chup_anh (đoạn từ `mo_app() {` tới trước `e3() {`) bằng bash, xcrun / han / sleep giả; dừng ở bước đặt thanh trạng thái.
const doanChup = (/\nmo_app\(\) \{[\s\S]*?\n(?=e3\(\) \{)/.exec(mn) || [''])[0];
const chupGia = (kieu) => {
  const d = fs.mkdtempSync(path.join(tam, 'chup-')), sh = path.join(d, 'thu.sh');
  viet(sh, `TAM3=${JSON.stringify(d)}; TT="$TAM3/tt"; LOGA="$TAM3/loga"; KQ="$TAM3/kq"; APP_ID=com.tuquyduong.app; KIEU=${kieu}; : > "$LOGA"; : > "$TT"; : > "$TAM3/mo"
han() { shift; "$@"; }; sleep() { :; }; ban_chep() { mkdir -p "$TAM3/m/App.app"; }
thanh_trang_thai() { echo DEN_CHUP >> "$TT"; exit 0; }
xcrun() { [ "$2" = launch ] || return 0; echo x >> "$TAM3/mo"; local k; k=$(wc -l < "$TAM3/mo")
  case "$KIEU" in ngay) echo "GET /api/kh/toi" >> "$LOGA";; lan2) [ "$k" -ge 2 ] && echo "GET /api/kh/toi" >> "$LOGA";; hong) echo "An error was encountered processing the command (code=4): Unable to launch" >&2; return 1;; esac; return 0; }
${doanChup}
chup_anh U 1206x2622 2_menu menu ""; echo "MA=$?" >> "$TT"\n`);
  const r = spawnSync('bash', [sh], { encoding: 'utf8', timeout: 60000 });
  const tt = (() => { try { return fs.readFileSync(path.join(d, 'tt'), 'utf8'); } catch { return ''; } })();
  const mo = (() => { try { return fs.readFileSync(path.join(d, 'mo'), 'utf8').split('\n').filter(Boolean).length; } catch { return -1; } })();
  return { tt, mo, loi: r.stderr || '' };
};
const c1 = chupGia('ngay'), c2 = chupGia('lan2'), c3k = chupGia('chet'), c4 = chupGia('hong');
ok(!!doanChup && /DEN_CHUP/.test(c1.tt) && c1.mo === 1 && !/mở lại/.test(c1.tt), 'C2b App gọi POS giả ngay → mở 1 lần, chụp, không mở lại' + (c1.tt ? '' : ' — ' + c1.loi.slice(0, 120)));
ok(/tắt \+ mở lại App 1 lần/.test(c2.tt) && /DEN_CHUP/.test(c2.tt) && c2.mo === 2, `C2b App chỉ gọi POS giả sau lần mở thứ 2 → ghi lỗi, mở lại 1 lần, chụp tiếp (mở ${c2.mo} lần)`);
ok(/kể cả sau khi mở lại/.test(c3k.tt) && !/DEN_CHUP/.test(c3k.tt) && /MA=1/.test(c3k.tt) && c3k.mo === 2, `C2b App không bao giờ gọi POS giả → mở lại đúng 1 lần rồi HỎNG, không chụp (mở ${c3k.mo} lần)`);
ok(/simctl launch hỏng 10 lần — An error was encountered .*Unable to launch/.test(c4.tt) && /MA=1/.test(c4.tt), 'C2b simctl launch hỏng → ghi dòng lỗi vào tom_tat (không nuốt lỗi), ảnh hỏng');

// ---- A5 — lượt Mac `[mac] nop`: đọc THẲNG nhánh ket-qua-mac (không tin bản chép), tệp ở sha = tệp hiện tại. ĐẠT khi CÓ MỘT lượt trong danh sách đạt trọn
// (04.12: kiem_ban_nop.sh đổi sau lượt 1 → lượt 1 hết khớp; lượt 3 = C2 07.12 có ảnh, bản thật có thể ĐẠT nếu App KH đã gộp cầu nối — nhận cả hai)
const MAC_A5 = [{ nhanh: 'viec/IOS-4', sha: 'f7f8824' }, // lượt 1 [mac] nop khong anh (03.12) — viec/IOS-4/so_anh/luot1/tom_tat.md (lệch băm từ 04.12)
  { nhanh: 'viec/IOS-4', sha: 'd81f618' }, // lượt 5/7 [mac] nop C2 (06.12, gói abb7168) — viec/IOS-4/so_anh/luot5/tom_tat.md (lệch băm từ C2b)
  { nhanh: 'viec/IOS-4', sha: 'dfeb047' }, // lượt 6/7 [mac] nop C2b (06.12, đủ 12 ảnh) — viec/IOS-4/so_anh/luot6/tom_tat.md (lệch băm từ IOS-5)
  { nhanh: 'viec/IOS-9', sha: 'e171e4e' }]; // IOS-9 lượt 5 [mac] nop (12.12, vòng sửa 1) — viec/IOS-9/so_anh/luot5/tom_tat.md
// IOS-9 lượt 3 (edf41c8, nop) bỏ: vòng sửa 1 đổi TQDKhung, mac_dung → băm khác
// IOS-7 lượt 3 (ddbd114, nop) bỏ: IOS-9 đổi TQDKhung, Info.plist, mac_dung → băm khác (giữ lại thì bài XANH trên gốc 6c70ca4)
// IOS-6 lượt 4 (fb3db22, nop) bỏ: IOS-7 đổi TQDKhung → băm khác (giữ lại thì bài XANH trên gốc f3d7435)
// IOS-5 lượt 2 (1dd10f3, nop) bỏ: IOS-6 bỏ 2 plugin, đổi PrivacyInfo / TQDKhung → băm khác (/ra-soat IOS-6 vòng 1 lỗi 7: giữ lại thì bài XANH trên gốc 355d718)
const TEP_A5 = ['capacitor.config.json', 'package.json', 'package-lock.json', 'ci/mac_dung.sh', 'ci/mac_nop.sh', 'ci/lay_goi_web.sh', 'ci/dung_ban_nop.sh', 'ci/kiem_ban_nop.sh',
  'ci/doc_plist.js', 'cong_cu/pos_gia.js', 'cong_cu/anh_app_store/menu.js', 'cong_cu/anh_app_store/hat_giong.js', 'ios/App/App/Info.plist', 'ios/App/App/PrivacyInfo.xcprivacy',
  'ios/App/App.xcodeproj/project.pbxproj', 'ios/App/App/TQDKhung.swift', 'ios/App/App/App.entitlements'];
const HONG_A5 = { pos_gia: ['không có public/pos_gia.txt', 3], khoa_rong: ['Info.plist TQDGoiKhoa', 1], cau_vi_tri: ['câu xin vị trí', 1], ban_chup_anh: ['anh_may_mau.js', 2],
  co_map: ['.map', 1], capacitor_http: ['CapacitorHttp', 1] };
const cm = nap('cong_cu/cong_mac.js');
const gB = (a) => spawnSync('git', a, { cwd: GOC, maxBuffer: 1e8 });
let loiA5 = MAC_A5.length ? null : ['chưa có lượt Mac A5 (MAC_A5 trống)'];
for (const l of MAC_A5) {
  const loi = [];
  const du = String(gB(['rev-parse', '-q', '--verify', `${l.sha}^{commit}`]).stdout || '').trim();
  if (!du || !cm) { if (loiA5 === null || loiA5.length) loiA5 = [`${l.sha}: không có commit / cong_mac.js`]; continue; }
  if (cm.bamGop(GOC, TEP_A5, du) !== cm.bamGop(GOC, TEP_A5, null)) loi.push(`${l.sha}: tệp đã chạy Mac khác tệp hiện tại`);
  const kq = (t) => { const p = `ket_qua/${l.nhanh}/${du}/${t}`; const c = String(gB(['log', '-1', '--format=%H', 'refs/remotes/origin/ket-qua-mac', '--', p]).stdout || '').trim();
    const x = c ? gB(['show', `${c}:${p}`]) : { status: 1 }; return x.status === 0 ? String(x.stdout) : ''; };
  const dongX = (s) => s.split('\n').filter((d) => d.startsWith('✗ ') && !d.startsWith('✗ BẢN NỘP HỎNG'));
  const tt = kq('tom_tat.md');
  if (!/^- [✓✗] C3 ban nop /m.test(tt)) loi.push(`${l.sha}: tom_tat không phải lượt nop có C3`);
  const that = kq('c3_dung_ban_nop.log'), x = dongX(that);
  const thatDat = /^✓ BẢN NỘP ĐẠT$/m.test(that) && x.length === 0; // App KH đã gộp cầu nối
  if (!thatDat && (!/^✗ BẢN NỘP HỎNG — 2 điều kiện sai$/m.test(that) || x.length !== 2 || !x.some((d) => d.includes('cau_noi.json')) || !x.some((d) => d.includes('goiSanSang'))))
    loi.push(`${l.sha}: bản thật không ĐẠT, cũng không HỎNG đúng 2 điều kiện cầu nối (${x.length} dòng ✗)`);
  const bn = kq('c3_ban_nop.txt');
  if (!/^\.\/PrivacyInfo\.xcprivacy$/m.test(bn) || !/NSPrivacyCollectedDataTypeOtherDataTypes/.test(bn) || !/NSPrivacyCollectedDataTypeOtherFinancialInfo/.test(bn))
    loi.push(`${l.sha}: c3_ban_nop.txt thiếu ./PrivacyInfo.xcprivacy / OtherDataTypes / OtherFinancialInfo`);
  if (!/^✓ BẢN NỘP ĐẠT$/m.test(kq('c3_ban_du.log'))) loi.push(`${l.sha}: bản đủ (bản thật + cầu nối giả) không ĐẠT`);
  for (const [ten, [dk, n]] of Object.entries(HONG_A5)) {
    const s = kq(`c3_hong_${ten}.log`), y = dongX(s);
    if (!new RegExp(`^✗ BẢN NỘP HỎNG — ${n} điều kiện sai$`, 'm').test(s) || y.length !== n || !y.some((d) => d.includes(dk))) loi.push(`${l.sha}: bản hỏng ${ten} không HỎNG đúng chỗ (${dk})`);
  }
  if (loiA5 === null || loiA5.length) loiA5 = loi; // một lượt đạt trọn là đủ
}
ok(loiA5.length === 0, 'A5 lượt Mac nop: bản thật ĐẠT hoặc HỎNG đúng 2 điều kiện cầu nối, PrivacyInfo 9 loại trong App, 6 bản hỏng HỎNG đúng chỗ (log ket-qua-mac)'
  + (loiA5.length ? ' — ' + loiA5.slice(0, 3).join('; ') : ''));

// ---- B1–B3 — cong_cu/anh_app_store/menu.js + POS giả --anh --menu
const mm = nap('cong_cu/anh_app_store/menu.js') || {};
const JPG = (w, h) => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xc0, 0, 11, 8]), Buffer.from([h >> 8, h & 255, w >> 8, w & 255]), Buffer.from([1, 1, 0x11, 0, 0xff, 0xd9])]);
const thuMenu = (ten, j, anh = {}) => { const d = path.join(tam, 'menu_' + ten); viet(path.join(d, 'menu_that.json'), typeof j === 'string' ? j : JSON.stringify(j, null, 2));
  for (const [f, b] of Object.entries(anh)) viet(path.join(d, 'anh_mon', f), b); return path.join(d, 'menu_that.json'); };
const MENU = { nhom: [{ ma: 'cf', ten: 'Cà phê', thu_tu: 2 }, { ma: 'tra', ten: 'Trà Đông Y', thu_tu: 0 }, { ma: 'rong', ten: 'Nhóm rỗng', thu_tu: 0 }],
  mon: [{ ma: 'cf-den', ten: 'Cà phê Đen', nhom: 'cf', gia: 25000, mo_ta: '', anh: null },
    { ma: 'tra-sen', ten: 'Trà Sen Đặc Biệt', nhom: 'tra', gia: 39000, mo_ta: 'Sen Tây Hồ', anh: 'tra-sen.jpg' },
    { ma: 'tra-sen-2', ten: 'Trà sen đặc biệt', nhom: 'tra', gia: 45000, mo_ta: '', anh: null }] };
const tMenu = thuMenu('dung', MENU, { 'tra-sen.jpg': JPG(64, 64) });
let me = null, loiMe = ''; try { me = mm.docMenu(tMenu); } catch (e) { loiMe = e.message; }
ok(!!me && me.mon.length === 3 && me.mon[1].duong_anh === '/api/pos/products/anh/tra-sen/' + crypto.createHash('sha256').update(JPG(64, 64)).digest('hex').slice(0, 8) && me.mon[0].duong_anh === null,
  'B1/B2 menu đúng dạng → đọc được; ảnh = đường dẫn tương đối có phiên bản (hợp đồng /api/kh v21), không ảnh → null' + (loiMe ? ' — ' + loiMe : ''));
const SAI = [
  ['mã nhóm có chữ hoa', (j) => { j.nhom[0].ma = 'CF'; }, 'ma'],
  ['mã món có dấu cách', (j) => { j.mon[0].ma = 'cf den'; }, 'ma'],
  ['giá âm', (j) => { j.mon[0].gia = -1; }, 'gia'],
  ['giá lẻ', (j) => { j.mon[0].gia = 1.5; }, 'gia'],
  ['giá là chuỗi', (j) => { j.mon[0].gia = '25000'; }, 'gia'],
  ['nhóm không tồn tại', (j) => { j.mon[0].nhom = 'banh'; }, 'nhom'],
  ['thiếu tên món', (j) => { delete j.mon[0].ten; }, 'ten'],
  ['khoá lạ', (j) => { j.mon[0].size = 'L'; }, 'size'],
  ['trùng mã món', (j) => { j.mon[2].ma = 'tra-sen'; }, 'trùng'],
  ['thứ tự nhóm âm', (j) => { j.nhom[0].thu_tu = -1; }, 'thu_tu'],
  ['ảnh không có tệp', (j) => { j.mon[0].anh = 'khong-co.jpg'; }, 'anh'],
  ['ảnh không vuông', (j) => { j.mon[1].anh = 'ngang.jpg'; }, 'vuông'],
  ['ảnh .png', (j) => { j.mon[1].anh = 'tra-sen.png'; }, 'anh'],
  ['không có món nào', (j) => { j.mon = []; }, 'mon'],
];
for (const [ten, sua, tu] of SAI) {
  const j = JSON.parse(JSON.stringify(MENU)); sua(j);
  const t = thuMenu('sai' + soBan++, j, { 'tra-sen.jpg': JPG(64, 64), 'ngang.jpg': JPG(80, 64), 'tra-sen.png': JPG(64, 64) });
  let loi = ''; try { mm.docMenu(t); } catch (e) { loi = e.message; }
  ok(/dòng \d+/.test(loi) && loi.includes(tu), `B1 menu sai (${ten}) → từ chối, nói rõ dòng + trường` + (loi ? ' — ' + loi.slice(0, 90) : ' — KHÔNG từ chối'));
}
const WEBP = (w, h) => { const b = Buffer.alloc(30); b.write('RIFF', 0, 'latin1'); b.writeUInt32LE(22, 4); b.write('WEBPVP8X', 8, 'latin1'); b.writeUInt32LE(10, 16);
  b.writeUIntLE(w - 1, 24, 3); b.writeUIntLE(h - 1, 27, 3); return b; };
let meW = null; try { const j = JSON.parse(JSON.stringify(MENU)); j.mon[1].anh = 'tra-sen.webp'; meW = mm.docMenu(thuMenu('webp', j, { 'tra-sen.webp': WEBP(512, 512) })); } catch {}
ok(!!meW && /^\/api\/pos\/products\/anh\/tra-sen\/[0-9a-f]{8}$/.test(meW.mon[1].duong_anh || ''), 'B2 ảnh .webp vuông → nhận');
let loiJ = ''; try { mm.docMenu(thuMenu('khongjson', '{ "nhom": [')); } catch (e) { loiJ = e.message; } ok(/JSON/.test(loiJ), 'B1 menu không phải JSON → từ chối');
const posGia = (cong, ...a) => new Promise((ok1) => { const p = spawn(process.execPath, [path.join(GOC, 'cong_cu/pos_gia.js'), String(cong), '--anh', ...a], { cwd: GOC });
  let ra = ''; const xong = (v) => { clearTimeout(t); ok1(v); }; const t = setTimeout(() => xong({ p, ra, song: false }), 8000);
  p.stdout.on('data', (b) => { ra += b; if (/POS giả http/.test(ra)) xong({ p, ra, song: true }); }); p.stderr.on('data', (b) => { ra += b; });
  p.on('exit', (c) => xong({ p, ra, song: false, ma: c })); });
const lay = (u) => new Promise((ok1) => { try { http.get(u, (r) => { const b = []; r.on('data', (c) => b.push(c)); r.on('end', () => ok1({ st: r.statusCode, kieu: r.headers['content-type'], b: Buffer.concat(b) })); })
  .on('error', () => ok1({ st: 0, b: Buffer.alloc(0) })); } catch { ok1({ st: 0, b: Buffer.alloc(0) }); } });
const CONG = 18790 + Math.floor(Math.random() * 500);

(async () => {
  const bad = (() => { const j = JSON.parse(JSON.stringify(MENU)); j.mon[0].gia = -5; return thuMenu('pos_sai', j, { 'tra-sen.jpg': JPG(64, 64) }); })();
  const ps = await posGia(CONG, '--menu', bad);
  ok(!ps.song && ps.ma !== 0 && /dòng \d+/.test(ps.ra) && /gia/.test(ps.ra), 'B1 POS giả --anh với menu sai → DỪNG (mã ≠ 0), nói rõ dòng sai' + (ps.song ? ' — vẫn chạy' : ''));
  if (ps.song) ps.p.kill();
  const p1 = await posGia(CONG, '--menu', tMenu);
  const m1 = await lay(`http://127.0.0.1:${CONG}/api/kh/menu`);
  let d1 = []; try { d1 = JSON.parse(m1.b).data; } catch {}
  const sen = d1.find((x) => x.ma === 'tra-sen') || {};
  ok(p1.song && d1.length === 3 && d1.map((x) => `${x.ma}|${x.ten}|${x.gia}|${x.nhom}|${x.nhom_ten}|${x.nhom_thu_tu}`).join(',')
    === 'cf-den|Cà phê Đen|25000|cf|Cà phê|2,tra-sen|Trà Sen Đặc Biệt|39000|tra|Trà Đông Y|0,tra-sen-2|Trà sen đặc biệt|45000|tra|Trà Đông Y|0' && sen.mo_ta === 'Sen Tây Hồ',
  'B1 POS giả /api/kh/menu = menu thật (tên, giá, nhóm, tên nhóm, thứ tự nhóm, mô tả)');
  const a1 = await lay(`http://127.0.0.1:${CONG}${sen.anh}`), a2 = await lay(`http://127.0.0.1:${CONG}${String(sen.anh).replace(/\/[0-9a-f]+$/, '/00000000')}`);
  ok(/^\/api\/pos\/products\/anh\/tra-sen\/[0-9a-f]{8}$/.test(sen.anh || '') && a1.st === 200 && a1.kieu === 'image/jpeg' && Buffer.compare(a1.b, JPG(64, 64)) === 0
    && a2.st === 404 && d1.find((x) => x.ma === 'cf-den').anh === null, 'B2 POS giả phục vụ ảnh món đúng byte + kiểu ở đường dẫn hợp đồng; sai phiên bản → 404; món không ảnh → anh null');
  p1.p.kill();
  const p2 = await posGia(CONG + 1, '--menu', path.join(tam, 'khong_co.json'));
  let d2 = []; try { d2 = JSON.parse((await lay(`http://127.0.0.1:${CONG + 1}/api/kh/menu`)).b).data; } catch {}
  ok(p2.song && d2.length === 15 && d2.some((x) => x.ma === 'tra-pho-nhi' && x.ten === 'Trà Phổ Nhĩ Minh mục' && x.gia === 45000) && d2.every((x) => x.anh === null),
    'B1 không có menu_that.json → mẫu IOS-3 nguyên (15 món, Phổ Nhĩ 45.000)');
  p2.p.kill();
  const cli = (t) => spawnSync(process.execPath, [path.join(GOC, 'cong_cu/anh_app_store/menu.js'), '--menu', t], { encoding: 'utf8' });
  const c1 = cli(tMenu), c2 = cli(path.join(tam, 'khong_co.json')), c3x = cli(bad);
  ok(c1.status === 0 && c1.stdout.trim() === 'menu/tra mon/tra-sen-dac-biet-tra-sen', 'B3 màn 2 = nhóm đầu có món theo thu_tu (menu/tra), màn 3 = món đầu nhóm đầu, slug như App web (bỏ dấu, trùng tên → thêm mã): '
    + c1.stdout.trim());
  ok(c2.status === 0 && c2.stdout.trim() === 'menu mon/tra-pho-nhi-minh-muc' && c3x.status !== 0 && /dòng \d+/.test(c3x.stderr), 'B3 không có menu → màn IOS-3 nguyên; menu sai → menu.js dừng, nói dòng sai');
  const hg = (m) => { const f = path.join(tam, 'hg' + soBan++ + '.js'); spawnSync(process.execPath, [path.join(GOC, 'cong_cu/anh_app_store/hat_giong.js'), f, 'menu', '', ...(m ? ['--menu', m] : [])]);
    const ls = {}; try { new Function('localStorage', 'location', 'history', fs.readFileSync(f, 'utf8'))({ setItem: (k, v) => { ls[k] = v; } }, { pathname: '/menu' }, {}); } catch {} return ls; };
  const h1 = hg(tMenu), h2 = hg(path.join(tam, 'khong_co.json'));
  ok(h1.kh_token === 'anh-app-store' && !('kh_menu' in h1) && h1.kh_gio === '[{"ma":"tra-sen","so_luong":1,"ghi_chu":""}]' && /tra-pho-nhi/.test(h2.kh_gio || '') && 'kh_menu' in h2,
    'B3 máy mẫu chụp ảnh với menu thật: bỏ menu IOS-3 đã nhớ (kh_menu), giỏ = món đầu menu thật; không menu → máy mẫu IOS-3 nguyên');
  ok(/read -r MAN_MENU MAN_MON < <\(node cong_cu\/anh_app_store\/menu\.js\)/.test(mn) && /"2_menu\|\$MAN_MENU\|(\$BAM_MENU)?"/.test(mn) /* IOS-ANH: + bấm nút "Chọn nhóm món" */ && /"3_mon\|\$MAN_MON\|"/.test(mn) && !/tra-pho-nhi/.test(mn),
    'B3 mac_nop.sh lấy màn 2 / 3 từ menu.js, không viết cứng mã món');

  // ---- B4 (--day-du) — gói web POS giả (www/, thu_IOS1 --day-du dựng trước) + menu mẫu, 6 màn trên Chromium như bản chép chụp ảnh
  if (!DAY_DU) console.log('· B4 (6 màn trên Chromium) chỉ chạy với --day-du');
  else await b4();
  fs.rmSync(tam, { recursive: true, force: true });
  console.log(`${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();

async function b4() {
  const WWW = path.join(GOC, 'www');
  if ((doc('www/pos_gia.txt') || '').trim() !== 'http://localhost:8790') { ok(false, 'B4 cần www/ dựng với POS giả localhost:8790 (bash ci/lay_goi_web.sh)'); return; }
  const pw = require('playwright');
  const tr = await pw.chromium.launch();
  const tao = await tr.newPage(); // ảnh món THẬT (JPEG giải mã được) vẽ bằng canvas
  const jpg = Buffer.from((await tao.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d');
    x.fillStyle = '#7a4'; x.fillRect(0, 0, 96, 96); x.fillStyle = '#fff'; x.fillRect(30, 30, 36, 36); return c.toDataURL('image/jpeg'); })).split(',')[1], 'base64');
  const t = thuMenu('b4', MENU, { 'tra-sen.jpg': jpg });
  const [manMenu, manMon] = spawnSync(process.execPath, [path.join(GOC, 'cong_cu/anh_app_store/menu.js'), '--menu', t], { encoding: 'utf8' }).stdout.trim().split(' ');
  const p = await posGia(8790, '--menu', t, '--phuc-vu', WWW);
  if (!p.song) { ok(false, 'B4 POS giả cổng 8790 không chạy — ' + p.ra.slice(0, 80)); await tr.close(); return; }
  const MAN = [['1_trang_chu', 'trangchu', '', '/trangchu'], ['2_menu', manMenu, '', '/' + manMenu], ['3_mon', manMon, '', '/' + manMon],
    ['4_trac_nghiem', 'trangchu', 'Xem kết', '/tracnghiem/ketqua'], ['5_ke_hoach', 'kehoach', '', '/kehoach'], ['6_tai_khoan', 'mathanhvien', '', '/mathanhvien']];
  const ketQua = {};
  for (const [ten, duong, bam, cho] of MAN) {
    const hg = path.join(tam, ten + '.js');
    spawnSync(process.execPath, [path.join(GOC, 'cong_cu/anh_app_store/hat_giong.js'), hg, duong, bam]);
    const ctx = await tr.newContext({ viewport: { width: 390, height: 844 } });
    const pg = await ctx.newPage(); await pg.addInitScript({ path: hg });
    await pg.goto('http://localhost:8790/', { waitUntil: 'networkidle' }).catch(() => {});
    await pg.waitForTimeout(bam ? 6000 : 3000);
    ketQua[ten] = await pg.evaluate(() => ({ duong: location.pathname, chu: document.body.innerText,
      anh: [...document.images].filter((i) => i.complete && i.naturalWidth > 0).map((i) => i.getAttribute('src')) }));
    ketQua[ten].cho = cho;
    await ctx.close();
  }
  p.p.kill(); await tr.close();
  const sai = Object.entries(ketQua).filter(([, k]) => k.duong !== k.cho || k.chu.trim().length < 20).map(([t1, k]) => `${t1}: ${k.duong}`);
  ok(sai.length === 0, 'B4 6 màn mở đúng đường dẫn, có nội dung (Chromium, gói web POS giả, menu mẫu)' + (sai.length ? ' — ' + sai.join(', ') : ''));
  const so = (n) => n.toLocaleString('vi-VN');
  const k2 = ketQua['2_menu'], k3 = ketQua['3_mon'];
  ok(['Trà Sen Đặc Biệt', 'Trà sen đặc biệt', so(39000), so(45000)].every((s) => k2.chu.includes(s)) && !k2.chu.includes('Cà phê Đen')
    && k2.anh.some((s) => s.endsWith(me.mon[1].duong_anh.replace(/[0-9a-f]{8}$/, '')) || s.includes('/api/pos/products/anh/tra-sen/')),
  'B4 màn 2 (Menu) mở ở nhóm đầu: tên + giá đúng, ảnh món tải được, không lẫn nhóm khác');
  ok(k3.chu.includes('Trà Sen Đặc Biệt') && k3.chu.includes(so(39000)) && k3.anh.some((s) => s.includes('/api/pos/products/anh/tra-sen/')), 'B4 màn 3 (Chi tiết món) = món đầu nhóm đầu: tên, giá, ảnh tải được');
}
