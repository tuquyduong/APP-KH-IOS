#!/usr/bin/env node
// Bộ kiểm kho APP-KH-IOS (file luật — máy chỉ sửa khi phiếu ghi ĐÚNG TÊN tệp này ở ## Phạm vi).
// node kiem_tra_truoc_khi_giao.js [--day-du]  → in từng dòng ✓ / ✗, dòng cuối "n đạt · m hỏng", thoát 1 nếu có hỏng.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const GOC = __dirname;
const DAY_DU = process.argv.includes('--day-du');
let dat = 0, hong = 0;
const ok = (dk, ten, chiTiet = '') => { if (dk) { dat++; console.log('✓ ' + ten); } else { hong++; console.log('✗ ' + ten + (chiTiet ? ' — ' + chiTiet : '')); } };
const doc = (p) => { try { return fs.readFileSync(path.join(GOC, p), 'utf8'); } catch { return null; } };
const tepTheoDoi = () => {
  const r = spawnSync('git', ['ls-files', '-z'], { cwd: GOC, encoding: 'utf8' });
  return r.status === 0 ? r.stdout.split('\0').filter(Boolean) : [];
};

// B1 — không bí mật Apple trong kho
const tep = tepTheoDoi();
const DUOI_CAM = /\.(p8|p12|mobileprovision|cer|pem|key)$/i;
ok(!tep.some((p) => DUOI_CAM.test(p)), 'B1 không tệp khoá / chứng chỉ trong kho', tep.filter((p) => DUOI_CAM.test(p)).join(', '));
const CHU_BI_MAT = /-----BEGIN (EC |RSA )?PRIVATE KEY-----/;
const coKhoa = tep.filter((p) => !p.startsWith('tu_chay/') && !p.startsWith('.claude/') && p !== 'kiem_tra_truoc_khi_giao.js'
  && (() => { const s = doc(p); return s != null && CHU_BI_MAT.test(s); })());
ok(coKhoa.length === 0, 'B2 không khoá riêng dạng chữ trong tệp nào', coKhoa.join(', '));

// H1 — hợp đồng cầu nối có khối máy đọc, phiên bản là số
const hd = doc('thiet_ke/HOP_DONG_CAU_NOI_IOS.md') || '';
const m = hd.match(/<!-- HOP_DONG_CAU_NOI_MAY_DOC -->\s*```json\s*([\s\S]*?)```/);
let hop = null; try { hop = m && JSON.parse(m[1]); } catch {}
ok(!!hop && Number.isInteger(hop.phien_ban), 'H1 hợp đồng cầu nối đọc được (khối HOP_DONG_CAU_NOI_MAY_DOC)');

// C1–C3 — cấu hình Capacitor (chỉ kiểm khi đã có)
const cauHinhTen = ['capacitor.config.json', 'capacitor.config.ts', 'capacitor.config.js'].find((p) => doc(p) != null);
if (cauHinhTen) {
  const ch = doc(cauHinhTen);
  ok(!/\bserver\s*["']?\s*:\s*\{[^}]*\burl\s*["']?\s*:/s.test(ch), 'C1 KHÔNG dùng server.url (App tự chứa nội dung)');
  ok(!/CapacitorHttp\s*["']?\s*:\s*\{[^}]*enabled\s*["']?\s*:\s*true/s.test(ch), 'C2 KHÔNG bật CapacitorHttp');
  ok(/com\.tuquyduong\.app/.test(ch), 'C3 appId = com.tuquyduong.app');
}
// C4 — câu xin quyền vị trí đúng nguyên văn chủ quán chốt (khi đã có Info.plist)
const plistTen = 'ios/App/App/Info.plist';
const plist = doc(plistTen);
if (plist != null) {
  const CAU = 'Vị trí chỉ dùng để giao hàng — hãy bấm khi bạn đang ở nơi nhận hàng. Định vị chính xác giúp đơn được giao đúng nơi, đúng phí.';
  const mm = plist.match(/<key>NSLocationWhenInUseUsageDescription<\/key>\s*<string>([\s\S]*?)<\/string>/);
  ok(!!mm && mm[1] === CAU, 'C4 NSLocationWhenInUseUsageDescription đúng nguyên văn');
  // chủ quán 04.12 13:13 (ITMS-90683): khoá AlwaysAndWhenInUse BẮT BUỘC, câu trùng từng byte câu WhenInUse + §8 — App vẫn không xin Always, không chạy nền
  const ma = plist.match(/<key>NSLocationAlwaysAndWhenInUseUsageDescription<\/key>\s*<string>([\s\S]*?)<\/string>/);
  ok(!!ma && !!mm && ma[1] === CAU && ma[1] === mm[1], 'C5 NSLocationAlwaysAndWhenInUseUsageDescription có, trùng từng byte câu WhenInUse (ITMS-90683)');
  ok(!/NSLocationAlwaysUsageDescription/.test(plist) && !/<key>UIBackgroundModes<\/key>\s*<array>[\s\S]*?<string>location<\/string>/.test(plist),
    'C5 KHÔNG xin vị trí nền (không NSLocationAlwaysUsageDescription, không UIBackgroundModes location)');
}

// K-PLUGIN / K-TQD / K-BAN (IOS-1 B7) — plugin khung đúng hợp đồng cầu nối, phiên bản ghim (khi đã có cấu hình Capacitor)
if (cauHinhTen && hop) {
  let pk = {}; try { pk = JSON.parse(doc('package.json')); } catch {}
  const dep = Object.assign({}, pk.dependencies, pk.devDependencies);
  // IOS-5: + hợp đồng v2 (cong_cu/hop_dong_v2.js — chép bảng phiếu IOS-5; thiếu tệp → chỉ v1)
  let v2 = { CAP: [], GOI_NPM: {} }; try { v2 = require(path.join(GOC, 'cong_cu/hop_dong_v2.js')); } catch {}
  const GOI = Object.assign({ App: '@capacitor/app', LocalNotifications: '@capacitor/local-notifications', AppLauncher: '@capacitor/app-launcher', Geolocation: '@capacitor/geolocation' }, v2.GOI_NPM);
  const capHd = hop.ham.flatMap((h) => (h.goi || []).concat(h.nghe || [])).concat(v2.CAP);
  const cap = capHd.map((c) => c[0]);
  const can = [...new Set(cap.filter((t) => t !== 'TQDKhung'))];
  const thieu = can.filter((t) => !GOI[t] || !dep[GOI[t]]);
  ok(thieu.length === 0, 'K-PLUGIN mọi plugin hợp đồng có trong package.json', thieu.join(', '));
  const choPhep = ['@capacitor/core', '@capacitor/cli', '@capacitor/ios'].concat(can.map((t) => GOI[t]));
  const la = Object.keys(dep).filter((t) => !choPhep.includes(t)); // danh sách cho phép tuyệt đối — kể cả cordova-plugin-*
  ok(la.length === 0, 'K-PLUGIN không gói / plugin nào ngoài hợp đồng', la.join(', '));
  ok(Object.keys(dep).length === 8, 'K-PLUGIN đúng 8 gói (core, cli, ios + 5 plugin hợp đồng v1 + v2 — IOS-6)', Object.keys(dep).length + ' gói');
  const cauHinhKhac = ['capacitor.config.ts', 'capacitor.config.js'].filter((p) => doc(p) != null); // CLI nạp .ts / .js TRƯỚC .json
  ok(cauHinhKhac.length === 0, 'K-PLUGIN chỉ một cấu hình capacitor.config.json', cauHinhKhac.join(', '));
  const lock = doc('package-lock.json') || '';
  const BO = ['@capacitor/filesystem', '@capacitor/share']; // IOS-6: khung tự làm luuTep — hai gói này không được quay lại
  const conBo = BO.filter((t) => dep[t] || lock.includes('"node_modules/' + t + '"'));
  ok(conBo.length === 0, 'K-PLUGIN cấm ' + BO.join(', ') + ' (package.json + package-lock.json — IOS-6)', conBo.join(', '));
  ok(!!lock &&!/replit\.internal/.test(lock), 'K-K2 package-lock.json có và không chứa địa chỉ nội bộ Replit (KHUON_LOI K2)');
  const bid = [...(doc('ios/App/App.xcodeproj/project.pbxproj') || '').matchAll(/PRODUCT_BUNDLE_IDENTIFIER = ([^;]+);/g)].map((x) => x[1]);
  ok(bid.length > 0 && bid.every((b) => b === 'com.tuquyduong.app'), 'C3b mã định danh thật (pbxproj PRODUCT_BUNDLE_IDENTIFIER) = com.tuquyduong.app', bid.join(', '));
  const swift = tep.filter((p) => p.startsWith('ios/') && p.endsWith('.swift')).map((p) => doc(p) || '').join('\n');
  const tqd = capHd.filter((c) => c[0] === 'TQDKhung').map((c) => c[1]);
  const thieuTqd = tqd.filter((f) => !new RegExp(`CAPPluginMethod\\(name:\\s*"${f}"`).test(swift) || !new RegExp(`@objc\\s+func\\s+${f}\\s*\\(`).test(swift));
  ok(tqd.length > 0 && thieuTqd.length === 0, 'K-TQD mọi hàm TQDKhung của hợp đồng có trong mã Swift', thieuTqd.join(', '));
  const long = Object.entries(dep).filter(([, v]) => !/^\d+\.\d+\.\d+$/.test(v)).map(([t, v]) => t + '@' + v);
  ok(long.length === 0, 'K-BAN phiên bản ghim (không ^ ~)', long.join(', '));
}

// K-IPHONE (IOS-2 A1) — chỉ iPhone, chỉ màn dọc, arm64 (đọc tệp thật)
if (plist != null) {
  const fam = [...(doc('ios/App/App.xcodeproj/project.pbxproj') || '').matchAll(/TARGETED_DEVICE_FAMILY = ([^;]+);/g)].map((x) => x[1]);
  const mang = (k) => { const x = plist.match(new RegExp('<key>' + k + '</key>\\s*<array>([\\s\\S]*?)</array>')); return x ? [...x[1].matchAll(/<string>([^<]*)<\/string>/g)].map((y) => y[1]).join(',') : ''; };
  ok(fam.length >= 2 && fam.every((f) => f === '1') && mang('UISupportedInterfaceOrientations') === 'UIInterfaceOrientationPortrait'
    && !/~ipad/.test(plist) && mang('UIRequiredDeviceCapabilities') === 'arm64',
  'K-IPHONE chỉ iPhone (TARGETED_DEVICE_FAMILY = 1), chỉ màn dọc, arm64', `family ${fam.join('|')} · hướng ${mang('UISupportedInterfaceOrientations')} · máy ${mang('UIRequiredDeviceCapabilities')}`);
  // K-GOI (IOS-2 B0) — địa chỉ gói + khoá công khai trong kho là chuỗi RỖNG (tự cập nhật TẮT; IOS-3 đưa giá trị thật lúc dựng bản nộp)
  const goi = ['TQDGoiDiaChi', 'TQDGoiKhoa'].filter((k) => !new RegExp('<key>' + k + '</key>\\s*<string></string>').test(plist));
  ok(goi.length === 0, 'K-GOI TQDGoiDiaChi + TQDGoiKhoa trong kho có và RỖNG', goi.join(', '));
}
// K-ICON (IOS-2 A2) — AppIcon 1024×1024, RGB không kênh trong suốt, trùng băm ảnh chủ quán đã xem
const ICON = 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png';
if (fs.existsSync(path.join(GOC, ICON))) {
  const b = fs.readFileSync(path.join(GOC, ICON));
  const bam = (x) => require('crypto').createHash('sha256').update(x).digest('hex');
  let goc = null; try { goc = fs.readFileSync(path.join(GOC, 'viec/IOS-2/bieu_tuong_1024.png')); } catch {}
  ok(b.readUInt32BE(16) === 1024 && b.readUInt32BE(20) === 1024 && b[25] === 2 && !b.includes(Buffer.from('tRNS')) && !!goc && bam(b) === bam(goc),
    'K-ICON AppIcon 1024×1024 RGB không trong suốt, trùng viec/IOS-2/bieu_tuong_1024.png', `${b.readUInt32BE(16)}×${b.readUInt32BE(20)} kiểu màu ${b[25]}`);
}
// K-TRANG-THU (IOS-2 C1) — trang thử cầu nối (cong_cu/trang_thu_cau_noi, dấu TRANG_THU_CAU_NOI) không lọt vào gói web thật
const tepTrong = (d) => { try { return fs.readdirSync(path.join(GOC, d), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? tepTrong(path.join(d, e.name)) : [path.join(d, e.name)]); } catch { return []; } };
const lot = ['www', 'ios/App/App/public'].flatMap(tepTrong).filter((p) => /\.(html|js)$/.test(p) && (doc(p) || '').includes('TRANG_THU_CAU_NOI'));
ok(lot.length === 0, 'K-TRANG-THU trang thử cầu nối không có trong www/ hay ios/App/App/public/', lot.join(', '));

// K-RIENGTU (IOS-3 D, IOS-4 A4, IOS-5 A5) — PrivacyInfo.xcprivacy: không theo dõi, 10 loại dữ liệu gắn với khách chỉ để App chạy (IOS-4: + ngày sinh OtherDataTypes,
// + ví OtherFinancialInfo — khớp nhãn App Store; IOS-5: + DeviceID = mã thiết bị APNs), không sức khoẻ / quảng cáo / phân tích, có trong target App. Luôn chạy (thiếu Info.plist → hỏng, không bỏ qua).
const RIENG = 'ios/App/App/PrivacyInfo.xcprivacy';
{
  let pv = null; try { pv = require(path.join(GOC, 'ci/doc_plist.js')).docPlist(doc(RIENG)); } catch {}
  const LOAI = ['Name', 'PhoneNumber', 'PhysicalAddress', 'PreciseLocation', 'PurchaseHistory', 'UserID', 'OtherUserContent', 'OtherDataTypes', 'OtherFinancialInfo', 'DeviceID'].map((x) => 'NSPrivacyCollectedDataType' + x).sort();
  const ds = pv && Array.isArray(pv.NSPrivacyCollectedDataTypes) ? pv.NSPrivacyCollectedDataTypes : [];
  const pbx = doc('ios/App/App.xcodeproj/project.pbxproj') || '';
  const res = (pbx.match(/\/\* Resources \*\/ = \{\s*isa = PBXResourcesBuildPhase;[\s\S]*?\};/) || [''])[0];
  const loi = plist == null ? ['thiếu ' + plistTen] : [];
  if (!pv) loi.push('không đọc được ' + RIENG);
  else {
    if (pv.NSPrivacyTracking !== false || !Array.isArray(pv.NSPrivacyTrackingDomains) || pv.NSPrivacyTrackingDomains.length) loi.push('theo dõi phải false, không tên miền');
    if (JSON.stringify(ds.map((d) => d.NSPrivacyCollectedDataType).sort()) !== JSON.stringify(LOAI)) loi.push('loại dữ liệu khác 10 loại đã duyệt');
    if (!ds.every((d) => d.NSPrivacyCollectedDataTypeLinked === true && d.NSPrivacyCollectedDataTypeTracking === false
      && JSON.stringify(d.NSPrivacyCollectedDataTypePurposes) === '["NSPrivacyCollectedDataTypePurposeAppFunctionality"]')) loi.push('mỗi loại: Linked true, Tracking false, chỉ AppFunctionality');
    if (/Health|Fitness|Advertising|Analytics/.test(doc(RIENG))) loi.push('có khai sức khoẻ / quảng cáo / phân tích');
    if (!Array.isArray(pv.NSPrivacyAccessedAPITypes)) loi.push('thiếu NSPrivacyAccessedAPITypes');
  }
  if (!/PrivacyInfo\.xcprivacy in Resources/.test(res)) loi.push('chưa trong Resources của target App (pbxproj)');
  ok(loi.length === 0, 'K-RIENGTU PrivacyInfo.xcprivacy đúng khai báo đã duyệt, trong target App', loi.join('; '));
}

// T — mọi bài thử cong_cu/thu_*.js (--khong-thu: bỏ — thu_IOS2 gọi bộ kiểm để đọc các dòng K-…)
if (!process.argv.includes('--khong-thu')) for (const f of fs.readdirSync(path.join(GOC, 'cong_cu')).filter((f) => /^thu_.*\.js$/.test(f)).sort()) {
  const r = spawnSync(process.execPath, [path.join('cong_cu', f)].concat(DAY_DU ? ['--day-du'] : []), { cwd: GOC, encoding: 'utf8', timeout: 600000 });
  const cuoi = String(r.stdout || '').trim().split('\n').pop() || '';
  ok(r.status === 0, `T ${f} (${cuoi})`, r.status === 0 ? '' : String(r.stderr || r.stdout || '').split('\n').filter((d) => d.includes('✗')).slice(0, 5).join(' | '));
}

console.log(`${dat} đạt · ${hong} hỏng`);
process.exit(hong ? 1 : 0);
