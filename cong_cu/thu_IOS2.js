#!/usr/bin/env node
// IOS-2 E1 — chỉ iPhone / màn dọc / biểu tượng (A1–A3), khoá rỗng trong kho (B0), luật goi.json bên Node qua bộ véc-tơ chung (B1), ci/ky_goi.js (B2),
// trang thử cầu nối (C1), Swift + script Mac trùng bản máy Mac ĐẠT (B3–B7, C2, D1 — băm gộp).
// node cong_cu/thu_IOS2.js [thư_mục_gốc]  (mặc định: thư mục đang đứng). Dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const GOC = path.resolve(process.argv.slice(2).find((a) => !a.startsWith('--')) || '.');
let dat = 0, hong = 0;
const ok = (dk, ten) => { if (dk) { dat++; console.log('✓ ' + ten); } else { hong++; console.log('✗ ' + ten); } };
const doc = (p) => { try { return fs.readFileSync(path.join(GOC, p), 'utf8'); } catch { return null; } };
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const bamTep = (p) => { try { return sha(fs.readFileSync(path.join(GOC, p))); } catch { return 'THIEU'; } };
const nap = (p) => { try { return require(path.join(GOC, p)); } catch { return null; } };

// A1 — chỉ iPhone, chỉ màn dọc, arm64; không đổi khoá nào khác của Info.plist
const pbx = doc('ios/App/App.xcodeproj/project.pbxproj') || '';
const fam = [...pbx.matchAll(/TARGETED_DEVICE_FAMILY = ([^;]+);/g)].map((m) => m[1]);
ok(fam.length >= 2 && fam.every((f) => f === '1'), `A1 TARGETED_DEVICE_FAMILY = 1 ở mọi cấu hình (${fam.join(' | ') || 'không có'})`);
const pl = doc('ios/App/App/Info.plist') || '';
const mang = (k) => { const m = pl.match(new RegExp('<key>' + k.replace(/[~]/g, '\\$&') + '</key>\\s*<array>([\\s\\S]*?)</array>')); return m && [...m[1].matchAll(/<string>([^<]*)<\/string>/g)].map((x) => x[1]); };
ok(JSON.stringify(mang('UISupportedInterfaceOrientations')) === '["UIInterfaceOrientationPortrait"]', 'A1 UISupportedInterfaceOrientations chỉ Portrait');
ok(!!pl && !/UISupportedInterfaceOrientations~ipad/.test(pl), 'A1 không còn UISupportedInterfaceOrientations~ipad');
ok(JSON.stringify(mang('UIRequiredDeviceCapabilities')) === '["arm64"]', 'A1 UIRequiredDeviceCapabilities = arm64 (không armv7)');
// Bỏ 5 khoá IOS-2 đụng tới (3 khoá A1 + 2 khoá B0) → phần còn lại phải TRÙNG Info.plist của IOS-1 (băm sau khi gộp khoảng trắng).
const conLai = pl.replace(/<key>(UISupportedInterfaceOrientations(~ipad)?|UIRequiredDeviceCapabilities)<\/key>\s*<array>[\s\S]*?<\/array>/g, '')
  .replace(/<key>(TQDGoiDiaChi|TQDGoiKhoa)<\/key>\s*<string>[^<]*<\/string>/g, '')
  .replace(/<key>NSLocationAlwaysAndWhenInUseUsageDescription<\/key>\s*<string>[^<]*<\/string>/g, '') // IOS-4 ITMS-90683 (duyệt 04.12 13:20) — ca riêng dưới
  .replace(/<key>NSMicrophoneUsageDescription<\/key>\s*<string>[^<]*<\/string>/g, '') // IOS-9 A1 câu micro — ca riêng ở thu_IOS9
  .replace(/<key>NSFaceIDUsageDescription<\/key>\s*<string>[^<]*<\/string>/g, '') // FACEID-3 câu Face ID (duyệt 27.12 03:39) — ca riêng ở thu_FACEID1
  .replace(/\s+/g, ' ');
const cauPl = (k) => (pl.match(new RegExp('<key>' + k + '</key>\\s*<string>([^<]*)</string>')) || [])[1];
ok(!!cauPl('NSLocationWhenInUseUsageDescription') && cauPl('NSLocationAlwaysAndWhenInUseUsageDescription') === cauPl('NSLocationWhenInUseUsageDescription'),
  'A1 NSLocationAlwaysAndWhenInUseUsageDescription có, trùng từng byte câu WhenInUse (IOS-4 ITMS-90683)');
ok(sha(conLai) === '1e91c196d6fc4d52fb3b7c40c0893509321cd028d98eec5c452e45015a783e30', 'A1 các khoá khác của Info.plist giữ nguyên như IOS-1 (câu vị trí §8, tên, lối tắt…)');

// A2 — biểu tượng: ĐÚNG tệp chủ quán đã xem (trùng băm), 1024×1024, RGB không kênh trong suốt (đọc đầu PNG)
const ICON = 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png';
ok(bamTep(ICON) === bamTep('viec/IOS-2/bieu_tuong_1024.png') && bamTep(ICON) !== 'THIEU', 'A2 AppIcon trùng băm viec/IOS-2/bieu_tuong_1024.png');
ok(/"filename" : "AppIcon-512@2x.png"[\s\S]*"size" : "1024x1024"/.test(doc('ios/App/App/Assets.xcassets/AppIcon.appiconset/Contents.json') || ''), 'A2 AppIcon Contents.json trỏ đúng ảnh 1024');

// A3 / B0 / C1 — bộ kiểm có K-IPHONE, K-ICON, K-GOI, K-TRANG-THU và chúng ĐẠT (--khong-thu: bỏ phần bài thử để không gọi lại chính mình)
// Bộ kiểm chưa biết --khong-thu (bản gốc) thì KHÔNG gọi — nó sẽ chạy lại bài này mãi.
const bk = (doc('kiem_tra_truoc_khi_giao.js') || '').includes("'--khong-thu'")
  ? spawnSync(process.execPath, [path.join(GOC, 'kiem_tra_truoc_khi_giao.js'), '--khong-thu'], { cwd: GOC, encoding: 'utf8', timeout: 120000 }) : { stdout: '' };
for (const k of ['K-IPHONE', 'K-ICON', 'K-GOI', 'K-TRANG-THU']) ok(new RegExp('^✓ ' + k + ' ', 'm').test(bk.stdout || ''), `A3 bộ kiểm có ${k} và đạt`);

// B0 — địa chỉ + khoá gói trong kho là chuỗi RỖNG (tự cập nhật TẮT tới IOS-3)
for (const k of ['TQDGoiDiaChi', 'TQDGoiKhoa']) ok(new RegExp('<key>' + k + '</key>\\s*<string></string>').test(pl), `B0 Info.plist ${k} có và RỖNG`);

// B1 — luật goi.json bên Node (ci/ky_goi.js kiemGoi) ra ĐÚNG mã của bộ véc-tơ chung (Swift chạy cùng bộ trên máy Mac)
const ky = nap('ci/ky_goi.js'), tao = nap('cong_cu/tao_vec_goi.js');
let vec = null; try { vec = tao.taoVec(path.join(GOC, 'cong_cu/vec_thu_goi.json')); } catch (e) { console.log('  (không ký được bộ véc-tơ: ' + e.message + ')'); }
const sai = [];
if (vec && ky) for (const c of vec.ca) { const r = ky.kiemGoi(Buffer.from(c.du_b64, 'base64'), vec.khoa, vec.cau_noi_toi_da); if (r.ma !== c.mong) sai.push(`${c.ten}: ${r.ma} ≠ ${c.mong}`); }
ok(!!vec && !!ky && vec.ca.length >= 40 && sai.length === 0, `B1 bộ véc-tơ chung: ${vec ? vec.ca.length : 0} ca, Node ra đúng mã` + (sai.length ? ' — ' + sai.slice(0, 4).join('; ') : ''));
const ma = new Set(vec ? vec.ca.map((c) => c.mong) : []);
ok(['OK', 'QUA_LON', 'DINH_DANG', 'DUONG_DAN', 'CHU_KY', 'CAU_NOI', 'QUA_CO', 'THIEU_INDEX'].every((m) => ma.has(m)), 'B1 bộ véc-tơ phủ đủ 8 mã');
const dd = doc('viec/IOS-2/dinh_dang_goi.md') || '';
ok(['TQD-GOI', 'dinh_dang=', 'so=', 'cau_noi=', 'dung=', 'tep=', 'QUA_LON', 'DUONG_DAN', 'THIEU_INDEX'].every((s) => dd.includes(s)), 'B1 viec/IOS-2/dinh_dang_goi.md viết rõ chuỗi ký + mã lỗi');

// B2 — ci/ky_goi.js <www> <ra>: ký thư mục thật → kiểm OK, chép đủ tệp; thiếu khoá / thiếu cau_noi.json / tên tệp lạ → thoát ≠ 0; không in khoá riêng
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ios2-ky-'));
try {
  const www = path.join(tam, 'www');
  const viet = (p, s) => { fs.mkdirSync(path.dirname(path.join(www, p)), { recursive: true }); fs.writeFileSync(path.join(www, p), s); };
  viet('index.html', '<!doctype html><title>t</title>'); viet('assets/index-A1.js', 'console.log(1)'); viet('cau_noi.json', '{ "cau_noi": 1 }');
  viet('goi_web.txt', 'ab973852aee0d93be492e25ae0b41ed9acc526bd\n');
  const { privateKey, publicKey } = crypto.generateKeyPairSync('ed25519');
  const rieng = privateKey.export({ format: 'der', type: 'pkcs8' }).toString('base64');
  const chay = (args, env) => spawnSync(process.execPath, [path.join(GOC, 'ci/ky_goi.js'), ...args], { encoding: 'utf8', env }); // môi trường CHỈ có biến khoá thử (không kế thừa)
  const r = chay(['--so', '42', www, path.join(tam, 'ra')], { TQD_GOI_KHOA_RIENG: rieng });
  const goi = (() => { try { return fs.readFileSync(path.join(tam, 'ra', 'goi.json')); } catch { return null; } })();
  const kq = goi && ky ? ky.kiemGoi(goi, ky.khoaCongKhai(publicKey), 1) : {};
  ok(r.status === 0 && kq.ma === 'OK' && kq.goi.sha === 'ab973852aee0d93be492e25ae0b41ed9acc526bd' && kq.goi.cau_noi === 1 && kq.goi.dung === false, 'B2 ký thư mục www → goi.json kiểm OK (sha từ goi_web.txt, cau_noi từ cau_noi.json)');
  ok(!!kq.goi && kq.goi.dinh_dang === 2 && kq.goi.so === 42, 'B2 --so 42 → goi.json dinh_dang 2, so 42 (số đã ký — vòng sửa 4)');
  for (const [a, ten] of [[[], 'thiếu --so'], [['--so', '0'], '--so 0'], [['--so', '1.5'], '--so 1.5']]) {
    const x = chay([...a, www, path.join(tam, 'ra_so')], { TQD_GOI_KHOA_RIENG: rieng });
    ok(x.status !== 0 && /--so/.test(x.stdout + x.stderr) && !fs.existsSync(path.join(tam, 'ra_so', 'goi.json')), `B2 ${ten} → thoát ≠ 0, nhắc --so, không ghi goi.json`);
  }
  const du = kq.goi ? kq.goi.tep.every((t) => { try { const b = fs.readFileSync(path.join(tam, 'ra', t.duong_dan)); return b.length === t.co && sha(b) === t.bam_sha256; } catch { return false; } }) && kq.goi.tep.length === 4 : false;
  ok(du, 'B2 chép đủ 4 tệp, đúng cỡ + băm');
  ok(!String(r.stdout + r.stderr).includes(rieng.slice(20, 60)), 'B2 không in khoá riêng');
  const thieu = chay(['--so', '42', www, path.join(tam, 'ra2')], {});
  ok(thieu.status !== 0 && /TQD_GOI_KHOA_RIENG/.test(thieu.stdout + thieu.stderr) && !fs.existsSync(path.join(tam, 'ra2', 'goi.json')), 'B2 thiếu biến khoá → thoát ≠ 0, câu dễ hiểu, không ghi goi.json');
  const d = chay(['--so', '43', '--dung', www, path.join(tam, 'ra3')], { TQD_GOI_KHOA_RIENG: rieng });
  const kd = (() => { try { return ky.kiemGoi(fs.readFileSync(path.join(tam, 'ra3', 'goi.json')), ky.khoaCongKhai(publicKey), 1); } catch { return {}; } })();
  ok(d.status === 0 && kd.ma === 'OK' && kd.goi.dung === true && kd.goi.tep.length === 0 && kd.goi.so === 43, 'B2 --dung → goi.json công tắc dung: true, so 43, kiểm OK');
  fs.rmSync(path.join(www, 'cau_noi.json'));
  ok(chay(['--so', '42', www, path.join(tam, 'ra4')], { TQD_GOI_KHOA_RIENG: rieng }).status !== 0, 'B2 www thiếu cau_noi.json → thoát ≠ 0 (không đoán số cầu nối)');
  viet('cau_noi.json', '{ "cau_noi": 1 }'); viet('a b.js', 'x');
  ok(chay(['--so', '42', www, path.join(tam, 'ra5')], { TQD_GOI_KHOA_RIENG: rieng }).status !== 0, 'B2 tên tệp ngoài luật đường dẫn → thoát ≠ 0');
} finally { fs.rmSync(tam, { recursive: true, force: true }); }

// C1 — trang thử chỉ gọi ĐÚNG các cặp plugin/hàm của khối máy đọc (hàm 1–8, 13), và không lọt vào gói web thật
const hd = doc('thiet_ke/HOP_DONG_CAU_NOI_IOS.md') || '';
let hop = null; try { hop = JSON.parse(hd.match(/<!-- HOP_DONG_CAU_NOI_MAY_DOC -->\s*```json\s*([\s\S]*?)```/)[1]); } catch {}
// IOS-5 C3 (Bài thử cũ sửa): trang thử = cặp v1 (khối máy đọc) + cặp v2 (cong_cu/hop_dong_v2.js — chép phiếu IOS-5)
let v2 = []; try { v2 = require(path.join(GOC, 'cong_cu/hop_dong_v2.js')).CAP; } catch {}
const can = hop && v2.length ? [...new Set(hop.ham.flatMap((h) => (h.goi || []).concat(h.nghe || [])).concat(v2).map((c) => c.join('.')))].sort() : ['?'];
const tt = nap('cong_cu/trang_thu_cau_noi/thu.js');
const coTrang = tt && Array.isArray(tt.CHO_PHEP) ? [...new Set(tt.CHO_PHEP.map((c) => c.join('.')))].sort() : [];
ok(JSON.stringify(coTrang) === JSON.stringify(can), `C1 trang thử gọi đúng ${can.length} cặp của hợp đồng v1 + v2 + v3 + v4 (FACEID-1: 18, 19)`);
ok(/<script src="thu\.js"><\/script>/.test(doc('cong_cu/trang_thu_cau_noi/index.html') || '') && (doc('cong_cu/trang_thu_cau_noi/thu.js') || '').includes('TRANG_THU_CAU_NOI'), 'C1 trang thử có index.html + thu.js mang dấu TRANG_THU_CAU_NOI');

// B3–B7, C2, D1 — mã Swift + script / công cụ máy Mac phải TRÙNG BẢN của một lượt Mac ĐẠT — IOS-3 A3: đối chiếu từng bản tom_tat với nhánh ket-qua-mac
// (cong_cu/cong_mac.js, dùng chung thu_IOS1 / thu_IOS3). Sửa bất kỳ tệp nào → ĐỎ tới khi đẩy [mac], đọc kết quả ĐẠT, thêm lượt vào MAC. Trống → ĐỎ.
const MAC = [{ nhanh: 'viec/FACEID-3', sha: '2fbd553', ban: 'viec/FACEID-3/so_anh/luot_du2/tom_tat.md' }]; // FACEID-3 lượt đủ 2 [mac] goi (27.12 — ĐẠT trọn, macos-26)
// FACEID-1 lượt 6 (975d922) bỏ: FACEID-3 đổi TQDPasskey, TQDKhung, Info.plist, mac_dung → băm khác
// IOS-FACEID lượt 1 (a4c940b) bỏ: FACEID-1 thêm TQDPasskey.swift, đổi TQDKhung, pbxproj, mac_dung → băm khác
// IOS-9 lượt 6 (362318e) bỏ: IOS-FACEID đổi App.entitlements, goi_web.json → băm khác // IOS-9 lượt 6 [mac] goi (vòng sửa 2 — ĐẠT trọn)
// IOS-9 lượt 4 (605e741) bỏ: HỎNG D 1b/1c + vòng sửa 2 đổi TQDKhung, mac_dung → băm khác
// IOS-9 lượt 2 (b9d9f69) bỏ: vòng sửa 1 đổi TQDKhung, mac_dung, trang thử → băm khác
// IOS-9 lượt 1 (53665fc) bỏ: HỎNG V3 40b, mac_dung đổi sau lượt → băm khác. IOS-7 lượt 2 (e78a89b) bỏ: IOS-9 đổi TQDKhung, Info.plist, mac_dung, vec, trang thử → băm khác
// IOS-7 lượt 1 (4aa2f59) bỏ: HỎNG V2 30 + Swift đổi sau lượt → băm khác. IOS-6 lượt 3 (d7f2d82) bỏ: IOS-7 đổi TQDKhung, mac_dung → băm khác
// IOS-6 lượt 2 (31e965e) bỏ: sau lượt đó sửa cong_cu/pos_gia.js → băm khác
// IOS-5 lượt 1 (2902ccd) + lượt 2 (1dd10f3) bỏ: IOS-6 đổi gói, TQDKhung, trang thử, tao_goi_thu… → băm khác
// IOS-4 lượt 3 (07670b9) bỏ: IOS-5 đổi TQDKhung, mac_dung, vec… → băm khác
// IOS-4 lượt 2 (9362135) bỏ: A6/A7 đổi pbxproj, Info.plist, thêm App.entitlements → băm khác
// IOS-3 lượt 5 (c7b01e2) bỏ: IOS-4 đổi ci/mac_nop.sh, pos_gia.js… → băm khác
const TEP_MAC = ['capacitor.config.json', 'package.json', 'package-lock.json', 'ci/mac_dung.sh', 'ci/lay_goi_web.sh', 'ci/ky_goi.js',
  'cong_cu/pos_gia.js', 'cong_cu/may_goi_thu.js', 'cong_cu/tao_goi_thu.js', 'cong_cu/tao_vec_goi.js', 'cong_cu/vec_thu_goi.json', 'cong_cu/kiem_vec_swift/main.swift', 'cong_cu/kiem_passkey_swift/main.swift',
  'cong_cu/trang_thu_cau_noi/index.html', 'cong_cu/trang_thu_cau_noi/thu.js', 'ios/.gitignore', 'ios/debug.xcconfig',
  'ios/App/App.xcodeproj/project.pbxproj', 'ios/App/App.xcodeproj/project.xcworkspace/xcshareddata/IDEWorkspaceChecks.plist',
  'ios/App/App/AppDelegate.swift', 'ios/App/App/SceneDelegate.swift', 'ios/App/App/TQDKhung.swift', 'ios/App/App/TQDGoi.swift', 'ios/App/App/TQDPasskey.swift', 'ios/App/App/Info.plist', 'ios/App/App/PrivacyInfo.xcprivacy', 'ios/App/App/App.entitlements' /* IOS-4 A6: thêm tệp = chặt hơn */,
  'ios/App/App/Base.lproj/LaunchScreen.storyboard', 'ios/App/App/Base.lproj/Main.storyboard',
  'ios/App/App/Assets.xcassets/Contents.json', 'ios/App/App/Assets.xcassets/AppIcon.appiconset/Contents.json', ICON,
  'ios/App/App/Assets.xcassets/Splash.imageset/Contents.json', 'ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732.png',
  'ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732-1.png', 'ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732-2.png',
  'ios/App/CapApp-SPM/.gitignore', 'ios/App/CapApp-SPM/Package.swift', 'ios/App/CapApp-SPM/README.md', 'ios/App/CapApp-SPM/Sources/CapApp-SPM/CapApp-SPM.swift'];
const cm = nap('cong_cu/cong_mac.js');
const CAN_CA = [/^- ✓ swift vec /, /^- ✓ swift passkey /, /^- ✓ V4 70b /, /^- ✓ V4 quet mo /, /^- ✓ V4 quet that /, /^- ✓ D chuan bi /, /^- ✓ D 1c /, /^- ✓ D 2b /, /^- ✓ D 2e /, /^- ✓ D 3 CU/, /^- ✓ D 4b /, /^- ✓ D 5c /, /^- ✓ D 6b /, /^- ✓ D 7 /,
  /^- ✓ D 8d /, /^- ✓ D 9b /, /^- ✓ D 10 /, /^- ✓ D 11 /, /^- ✓ C2 trang thu cau noi /]; // IOS-3: ca IOS-2 phải thật sự chạy (lượt `nop` không chạy phần này)
const km = cm ? cm.kiemMac(GOC, MAC, TEP_MAC, CAN_CA) : { dat: false, loi: ['không nạp được cong_cu/cong_mac.js'] };
ok(km.dat, `B3–D1 ${TEP_MAC.length} tệp Swift + script Mac trùng bản máy Mac ĐẠT (đối chiếu ket-qua-mac)` + (km.dat ? '' : ' — ' + km.loi.slice(0, 3).join('; ')));
const g = spawnSync('git', ['ls-files', 'ios'], { cwd: GOC, encoding: 'utf8' });
const ngoai = g.status === 0 ? g.stdout.split('\n').filter((p) => p && !TEP_MAC.includes(p)) : [];
ok(ngoai.length === 0, 'B3–D1 mọi tệp theo dõi dưới ios/ nằm trong băm gộp' + (ngoai.length ? ' — thiếu ' + ngoai.join(', ') : ''));

console.log(`${dat} đạt · ${hong} hỏng`);
process.exit(hong ? 1 : 0);
