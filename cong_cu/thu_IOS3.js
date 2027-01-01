#!/usr/bin/env node
// IOS-3 F1 — hạn tải tổng (A1), gỡ bộ nghe (A2), cổng Mac đối chiếu ket-qua-mac (A3), chữ cũ (A5), địa chỉ + khoá thật (B1–B3), dựng + kiểm bản nộp (C1, C2),
// khai quyền riêng tư (D1–D4), ảnh App Store (E1, E2), và mã khung + script Mac trùng bản máy Mac ĐẠT (A1, A2, A4, C3, E — cong_cu/cong_mac.js).
// node cong_cu/thu_IOS3.js [thư_mục_gốc]  (mặc định: thư mục đang đứng). Dòng cuối "n đạt · m hỏng".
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
const json = (p) => { try { return JSON.parse(doc(p)); } catch { return null; } };
const nap = (p) => { try { return require(path.join(GOC, p)); } catch { return null; } };
const CAU = 'Vị trí chỉ dùng để giao hàng — hãy bấm khi bạn đang ở nơi nhận hàng. Định vị chính xác giúp đơn được giao đúng nơi, đúng phí.';
const POS = 'https://www.pos-tuquyduong.io.vn';
const DIA_CHI = 'https://goi.tuquyduong.com/goi.json';
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ios3-'));
const viet = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };

// ---- A1 — hạn tải TỔNG phủ cả lúc chờ đầu trả lời (phiên riêng mỗi lần gọi, timeoutIntervalForResource)
// rà soát vòng 1 lỗi 2: dò trên mã ĐÃ BỎ chú thích (`// …` cả dòng hoặc cuối dòng) — dòng code biến thành chú thích không còn làm bài xanh
const boChuThich = (s) => s.split('\n').filter((d) => !/^\s*\/\//.test(d)).map((d) => d.replace(/\s+\/\/ .*$/, '')).join('\n');
const goiSw = boChuThich(doc('ios/App/App/TQDGoi.swift') || '');
const lay = (goiSw.match(/static func layCoChan\([\s\S]*?\n {4}}\n/) || [''])[0];
const ph = (goiSw.match(/static func phienHan\([\s\S]*?\n {4}}\n/) || [''])[0];
const tai = (goiSw.match(/static func tai\([\s\S]*?\n {4}}\n/) || [''])[0];
ok(/timeoutIntervalForResource = gio\b/.test(ph) && /URLSession\(configuration: cf\)/.test(ph) && !/URLSession\(/.test(lay)
  && /timeoutInterval: phien\.configuration\.timeoutIntervalForResource/.test(lay), 'A1 phienHan: timeoutIntervalForResource = gio (hạn tổng mỗi lượt gồm cả chờ đầu trả lời); layCoChan không tự tạo phiên');
const vongTep = tai.indexOf('for f in g.tep');
ok((goiSw.match(/layCoChan\(/g) || []).length === 3 && /let pJson = phienHan\(15\)\n\s*defer \{ pJson\.invalidateAndCancel\(\) \}/.test(tai)
  && /let pTep = phienHan\(60\)\n\s*defer \{ pTep\.invalidateAndCancel\(\) \}/.test(tai) && tai.indexOf('phienHan(60)') < vongTep && tai.lastIndexOf('phienHan(') < vongTep
  && /layCoChan\(url, toiDa: CO_GOI_JSON, phien: pJson\)/.test(tai) && /layCoChan\(u, toiDa: f\.co, phien: pTep\)/.test(tai),
  'A1 goi.json 15 s, tệp 60 s / tệp; MỘT phiên cho mọi tệp (tạo TRƯỚC vòng tệp — lượt Mac 4: phiên mỗi tệp làm tải chậm 21 s → 94 s), huỷ phiên khi xong');
const mg = doc('cong_cu/may_goi_thu.js') || '', md = doc('ci/mac_dung.sh') || '';
ok(/cham_dau\.txt/.test(mg) && /ca "11b /.test(md) && /g_CHAMDAU/.test(md), 'A1 ca Mac D11b: nơi đặt gói nhả chậm ĐẦU trả lời');

// ---- A2 — bộ nghe thông báo: giữ token, gỡ trước khi thêm lại và khi màn bị huỷ
const kh = boChuThich(doc('ios/App/App/TQDKhung.swift') || '');
ok(/var boNghe: \[NSObjectProtocol\]/.test(kh) && /boNghe\.forEach \{ nc\.removeObserver\(\$0\) \}\n\s*boNghe = \[/.test(kh) && /deinit \{ boNghe\.forEach \{ NotificationCenter\.default\.removeObserver\(\$0\) \} \}/.test(kh)
  && (kh.match(/addObserver\(forName: UIScene\./g) || []).length === 2, 'A2 ManChinh giữ token bộ nghe, gỡ trước khi thêm lại + deinit');

// ---- A3 — cổng Mac (cong_cu/cong_mac.js) trên một kho git giả: bản chép trùng byte ket-qua-mac mới qua
const cm = nap('cong_cu/cong_mac.js');
const g = (cwd, ...a) => spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...a], { cwd, encoding: 'utf8' });
const kho = path.join(tam, 'kho');
viet(path.join(kho, 'a.txt'), 'A\n'); g(kho, 'init', '-q', '-b', 'chinh'); g(kho, 'add', 'a.txt'); g(kho, 'commit', '-q', '-m', 'mot');
const S1 = (g(kho, 'rev-parse', 'HEAD').stdout || '').trim();
const TT = (s7, ket, ca) => `# Máy Mac — thử (${s7}, 01.01)\n${ca.join('\n')}\n- Tổng: 9 s · ${ket}\n`;
const ttDat = TT(S1.slice(0, 7), 'ĐẠT', ['- ✓ D 1a mở', '- ✓ D 1b tải (3 s)']);
const ttHong = TT(S1.slice(0, 7), 'HỎNG', ['- ✗ D 1a mở (gói X)', '- ✓ D 1b tải']);
const ttBu = TT(S1.slice(0, 7), 'HỎNG', ['- ✓ D 1a mở', '- ✗ D 1b tải (4 s) — log: x.log']);
const ttGiua = TT(S1.slice(0, 7), 'HỎNG', ['- ✓ D 1a mở · ĐẠT', '- ✓ D 1b tải']); // có trên ket-qua-mac (trùng byte) — chỉ dòng cuối quyết định
g(kho, 'checkout', '-q', '--orphan', 'kq'); g(kho, 'rm', '-rq', '--cached', '.');
const dKq = path.join(kho, 'ket_qua/viec/T', S1); viet(path.join(dKq, 'tom_tat.md'), ttGiua); g(kho, 'add', 'ket_qua'); g(kho, 'commit', '-q', '-m', 'lan0');
viet(path.join(dKq, 'tom_tat.md'), ttHong); g(kho, 'add', 'ket_qua'); g(kho, 'commit', '-q', '-m', 'lan1');
viet(path.join(dKq, 'tom_tat.md'), ttBu); g(kho, 'add', 'ket_qua'); g(kho, 'commit', '-q', '-m', 'lan2');
viet(path.join(dKq, 'tom_tat.md'), ttDat); g(kho, 'add', 'ket_qua'); g(kho, 'commit', '-q', '-m', 'lan3');
g(kho, 'update-ref', 'refs/remotes/origin/ket-qua-mac', 'HEAD'); g(kho, 'checkout', '-q', '-f', 'chinh'); fs.rmSync(path.join(kho, 'ket_qua'), { recursive: true, force: true });
const ban = (ten, s) => { viet(path.join(kho, 'b', ten), s); return 'b/' + ten; };
const km = (lan) => (cm ? cm.kiemMac(kho, lan, ['a.txt']) : { dat: false, loi: ['không nạp được cong_cu/cong_mac.js'] });
const L = (b) => ({ nhanh: 'viec/T', sha: S1.slice(0, 7), ban: b });
ok(km([L(ban('dat.md', ttDat))]).dat, 'A3 bản chép trùng byte tom_tat ĐẠT trên ket-qua-mac → qua');
ok(!km([L(ban('tay.md', ttDat.replace('9 s', '8 s')))]).dat, 'A3 tom_tat viết tay (khác một chữ so với ket-qua-mac) → KHÔNG qua');
const kGiua = km([L(ban('giua.md', ttGiua))]);
ok(!kGiua.dat && kGiua.loi.some((l) => /dòng cuối/.test(l)), 'A3 "· ĐẠT" ở dòng giữa, dòng cuối HỎNG (cờ /m cũ) — bản trùng byte ket-qua-mac → KHÔNG qua vì dòng cuối');
ok(!km([L(ban('hong.md', ttHong))]).dat, 'A3 một lần chạy HỎNG → KHÔNG qua');
const kCa = (ca) => (cm ? cm.kiemMac(kho, [L(ban('ca.md', ttDat))], ['a.txt'], ca) : { dat: false });
ok(kCa([/^- ✓ D 1b /]).dat && !kCa([/^- ✓ D 1b /, /^- ✓ D 9z /]).dat, 'A3 ca bắt buộc: lượt ĐẠT nhưng KHÔNG chạy ca bắt buộc → KHÔNG qua (lượt 3 `nop` không chạy ca A)');
ok(km([L(ban('g1.md', ttHong)), L(ban('g2.md', ttBu))]).dat, 'A3 gộp 2 lần chạy (đọc từng bản gốc): mỗi ca đạt ≥ 1 lần → qua');
ok(!km([L(ban('g3.md', ttHong)), L(ban('g4.md', ttHong))]).dat, 'A3 gộp 2 lần cùng hỏng một ca → KHÔNG qua');
fs.writeFileSync(path.join(kho, 'a.txt'), 'B\n');
ok(!km([L(ban('dat2.md', ttDat))]).dat, 'A3 tệp hiện tại khác tệp đã chạy trên Mac → KHÔNG qua');
const t1 = doc('cong_cu/thu_IOS1.js') || '', t2 = doc('cong_cu/thu_IOS2.js') || '';
ok([t1, t2].every((s) => /cong_mac\.js/.test(s) && /kiemMac\(/.test(s) && !/· ĐẠT\\s\*\$\/m/.test(s)), 'A3 thu_IOS1 + thu_IOS2 dùng cong_mac (không còn mẫu "· ĐẠT" cờ /m)');

// ---- A5 — chữ cũ đã liệt kê (IOS-2 "Chuyển sang IOS-3" 6, 12, 14–16)
const CU = [['ios/App/App/TQDGoi.swift', 'NSLog) chỉ ghi mã lỗi + sha'], ['ios/App/App/TQDGoi.swift', 'coGoi(sha)'], ['ios/App/App/TQDGoi.swift', 'ionic_built_snapshots/<sha> '],
  ['ios/App/App/TQDGoi.swift', 'hạn TỔNG'], ['ci/mac_dung.sh', 'hạn TỔNG'], ['cong_cu/may_goi_thu.js', 'hạn TỔNG'], ['ci/ky_goi.js', 'số đã ký tăng dần'],
  ['ci/ky_goi.js', 'vd giờ Unix'], ['cong_cu/vec_thu_goi.json', '1764633600']];
const con = CU.filter(([p, s]) => (doc(p) || s).includes(s));
ok(con.length === 0, 'A5 không còn chữ cũ' + (con.length ? ' — ' + con.map((c) => c.join(': ')).join(' · ') : ''));
const vm = json('cong_cu/vec_thu_goi.json');
ok(!!vm && vm.mau.so > 1796200529, 'A5 véc-tơ mẫu `so` > số gói gốc thật bản IOS-2 (1796200529)');
const dd = doc('viec/IOS-3/dinh_dang_goi.md') || '';
ok(dd.includes('"so": <giờ Unix lúc ký>') && !/"so": \d/.test(dd) && /lớn hơn cả số gói gốc/.test(dd) && /iOS tự đóng App ở nền lúc đang thử/.test(dd)
  && /timeoutIntervalForResource/.test(dd), 'A5 viec/IOS-3/dinh_dang_goi.md (bản hiện hành): chỗ trống số, ký về gói cũ, iOS đóng App khi thử, hạn tổng mới');
ok(['ios/App/App/TQDGoi.swift', 'ci/ky_goi.js'].every((p) => (doc(p) || '').includes('viec/IOS-3/dinh_dang_goi.md')), 'A5 TQDGoi.swift + ky_goi.js trỏ tài liệu hiện hành viec/IOS-3/dinh_dang_goi.md');

// ---- B1–B3 — ci/goi_that.json; Info.plist kho rỗng; khoá rỗng / sai dạng → dựng bản nộp dừng
const gt = json('ci/goi_that.json');
const KHOA_THAT = 'zoRMEeg/I2vGd/QUWtOutKqMLElEMO8abzX/n+pv9OI='; // chủ quán tạo + chốt 03.12 (khoá CÔNG KHAI; khoá riêng ở GitHub Secrets, máy không đụng)
ok(!!gt && Object.keys(gt).sort().join() === 'dia_chi,khoa_cong_khai' && gt.dia_chi === DIA_CHI && gt.khoa_cong_khai === KHOA_THAT
  && Buffer.from(KHOA_THAT, 'base64').length === 32, 'B1 ci/goi_that.json: địa chỉ thật + khoá công khai THẬT chủ quán chốt 03.12 (base64 32 byte)');
const pl = doc('ios/App/App/Info.plist') || '';
ok(['TQDGoiDiaChi', 'TQDGoiKhoa'].every((k) => new RegExp('<key>' + k + '</key>\\s*<string></string>').test(pl)), 'B2 Info.plist trong kho giữ RỖNG TQDGoiDiaChi / TQDGoiKhoa');
const KHOA = Buffer.from(crypto.generateKeyPairSync('ed25519').publicKey.export({ format: 'jwk' }).x, 'base64url').toString('base64'); // khoá THỬ, chỉ trong bài
const khoTam = (ten, goiThat) => { // kho tạm: script dựng / kiểm + goi_that + goi_web
  const r = path.join(tam, ten);
  for (const p of ['ci/dung_ban_nop.sh', 'ci/kiem_ban_nop.sh', 'ci/doc_plist.js', 'goi_web.json', 'ios/App/App/TQDKhung.swift', 'ios/App/App/App.entitlements' /* IOS-5 C5 */]) { const s = doc(p); if (s != null) viet(path.join(r, p), s); } // IOS-4: kiem đọc số cầu nối khung
  viet(path.join(r, 'ci/goi_that.json'), JSON.stringify(goiThat)); return r;
};
const bash = (cwd, a, env) => spawnSync('bash', a, { cwd, encoding: 'utf8', env: Object.assign({ PATH: process.env.PATH, HOME: process.env.HOME }, env || {}), timeout: 60000 });
const dungDung = (goiThat, a, env) => { const r = khoTam('d' + crypto.randomBytes(3).toString('hex'), goiThat); const x = bash(r, ['ci/dung_ban_nop.sh', path.join(r, 'ra'), ...a], env);
  return { ...x, s: x.stdout + x.stderr, www: fs.existsSync(path.join(r, 'www')) }; };
for (const [k, ten] of [['', 'rỗng'], ['abc', 'sai dạng'], [Buffer.alloc(31).toString('base64'), '31 byte']]) {
  const x = dungDung({ dia_chi: DIA_CHI, khoa_cong_khai: k }, ['--khong-ky']);
  ok(x.status !== 0 && x.s.includes('chưa có khoá công khai thật — chủ quán tạo khoá theo hướng dẫn chat iPhone') && !x.www, `B3 khoá ${ten} → dựng bản nộp DỪNG trước khi dựng, câu dễ hiểu`);
}
const xa = dungDung({ dia_chi: 'http://goi.tuquyduong.com/goi.json', khoa_cong_khai: KHOA }, ['--khong-ky']);
ok(xa.status !== 0 && /dia_chi/.test(xa.s) && !xa.www, 'B3 địa chỉ không https → dừng');
const ASC = { ASC_KEY_PATH: '/khong/co/tep_gia', ASC_KEY_ID: 'GIAKEYID99', ASC_ISSUER_ID: 'gia-issuer-0000', TEAM_ID: 'GIATEAM999', SO_BAN_DUNG: '12' };
const xk = dungDung({ dia_chi: DIA_CHI, khoa_cong_khai: KHOA }, [], { SO_BAN_DUNG: '12' });
ok(xk.status !== 0 && /ASC_KEY_PATH/.test(xk.s) && !xk.www, 'C1 chế độ ký thiếu biến ASC_* / TEAM_ID → dừng, nêu tên biến');
const xk2 = dungDung({ dia_chi: DIA_CHI, khoa_cong_khai: KHOA }, [], { SO_BAN_DUNG: '12', ASC_KEY_PATH: path.join(GOC, 'goi_web.json') }); // tệp có thật, không phải khoá
ok(xk2.status !== 0 && ['ASC_KEY_ID', 'ASC_ISSUER_ID', 'TEAM_ID'].every((v) => xk2.s.includes(v)) && !xk2.www, 'C1 chế độ ký chỉ có ASC_KEY_PATH → dừng, nêu đủ 3 biến còn thiếu');
const xs = dungDung({ dia_chi: DIA_CHI, khoa_cong_khai: KHOA }, [], Object.assign({}, ASC, { SO_BAN_DUNG: 'x1' }));
ok(xs.status !== 0 && /SO_BAN_DUNG/.test(xs.s) && !xs.www && !Object.values(ASC).slice(1, 4).some((v) => xs.s.includes(v)), 'C1 SO_BAN_DUNG không phải số → dừng; không in giá trị biến ký');

// ---- C1 — ci/dung_ban_nop.sh (đọc tệp) + goi_web.json
const db = doc('ci/dung_ban_nop.sh') || '';
const can = ['bash ci/lay_goi_web.sh www', 'npx cap sync ios', 'xcodebuild', 'archive', '-configuration Release', 'generic/platform=iOS', 'CODE_SIGNING_ALLOWED=NO',
  '-allowProvisioningUpdates', '-authenticationKeyPath "$ASC_KEY_PATH"', '-authenticationKeyID "$ASC_KEY_ID"', '-authenticationKeyIssuerID "$ASC_ISSUER_ID"',
  'DEVELOPMENT_TEAM="$TEAM_ID"', 'CURRENT_PROJECT_VERSION="$SO"', 'MARKETING_VERSION=1.0.0', 'bash ci/kiem_ban_nop.sh', 'PlistBuddy', 'TQDGoiDiaChi', 'TQDGoiKhoa'];
const thieuDb = can.filter((s) => !db.includes(s));
ok(thieuDb.length === 0 && !/--pos-gia|POS_GIA|server\.url/.test(db) && !/echo[^\n]*\$\{?(ASC_|TEAM_ID)/.test(db), 'C1 dung_ban_nop.sh: gói thật (không POS giả) → cap sync → archive Release iPhone thật, ký tự động bằng khoá ASC / không ký, số bản dựng, kiểm bản nộp'
  + (thieuDb.length ? ' — thiếu ' + thieuDb.join(', ') : ''));
const lg = doc('ci/lay_goi_web.sh') || '';
ok(/if \[ -z "\$POS_GIA" \] && \[ "\$TRON" -eq 0 \]; then POS_GIA=http:\/\/localhost:8790;/.test(lg), 'C1 lay_goi_web.sh chạy trơn (thử Linux) LUÔN POS giả, kể cả khi goi_web.json có POS thật');
const gw = json('goi_web.json');
ok(!!gw && gw.vite_pos_api === POS && gw.vite_nd_api == null && /Cloudflare/.test(gw.ghi_chu || '') && /02\.12/.test(gw.ghi_chu || '') && /^[0-9a-f]{40}$/.test(gw.sha || ''),
  'C1 goi_web.json: vite_pos_api = ' + POS + ', vite_nd_api không đặt, ghi chú nguồn (Cloudflare 02.12)');

// ---- C2 — ci/kiem_ban_nop.sh trên .app giả: đủ điều kiện → đạt; mỗi điều kiện sai → hỏng
const SHA = gw ? gw.sha : '0'.repeat(40);
const PRIV = doc('ios/App/App/PrivacyInfo.xcprivacy');
const plist = (o) => '<?xml version="1.0" encoding="UTF-8"?>\n<plist version="1.0">\n<dict>\n' + Object.entries(o).map(([k, v]) => `<key>${k}</key>` + (Array.isArray(v)
  ? '<array>' + v.map((x) => typeof x === 'number' ? `<integer>${x}</integer>` : `<string>${x}</string>`).join('') + '</array>' : typeof v === 'boolean' ? (v ? '<true/>' : '<false/>') : `<string>${v}</string>`)).join('\n') + '\n</dict>\n</plist>\n';
const INFO = { CFBundleIdentifier: 'com.tuquyduong.app', CFBundleDisplayName: 'Tứ Quý Đường', CFBundleShortVersionString: '1.0.0', CFBundleVersion: '12', NSLocationWhenInUseUsageDescription: CAU,
  NSLocationAlwaysAndWhenInUseUsageDescription: CAU, // IOS-4 ITMS-90683 (chủ quán 04.12 13:13)
  UIDeviceFamily: [1], UISupportedInterfaceOrientations: ['UIInterfaceOrientationPortrait'], TQDGoiDiaChi: DIA_CHI, TQDGoiKhoa: KHOA };
const kiemBan = (ten, sua = {}, goiThat = { dia_chi: DIA_CHI, khoa_cong_khai: KHOA }, archive = false) => {
  const r = khoTam('k_' + ten, goiThat);
  const app = archive ? path.join(r, 'ra/App.xcarchive/Products/Applications/App.app') : path.join(r, 'ra/App.app');
  const info = Object.assign({}, INFO, sua.info || {}); for (const k of sua.bo || []) delete info[k];
  viet(path.join(app, 'Info.plist'), plist(info));
  if (PRIV != null && !sua.khongRiengTu) viet(path.join(app, 'PrivacyInfo.xcprivacy'), PRIV);
  const tep = Object.assign({ 'index.html': `<!doctype html><script src="assets/a.js"></script>`, 'assets/a.js': `const P="${POS}";`, 'goi_web.txt': SHA + '\n', 'goi_so.txt': '1796400000\n',
    'cau_noi.json': '{ "cau_noi": 1 }\n', 'cau_noi.js': 'window.goiSanSang=1;' }, // IOS-4 A2: bản nộp BẮT BUỘC có cầu nối
    sua.tep || {});
  for (const [p, s] of Object.entries(tep)) if (s != null) viet(path.join(app, 'public', p), s);
  const goc = Object.assign({ 'capacitor.config.json': '{"appId":"com.tuquyduong.app","appName":"Tứ Quý Đường","webDir":"www"}' }, sua.goc || {}); // Capacitor đọc ở GỐC App
  for (const [p, s] of Object.entries(goc)) if (s != null) viet(path.join(app, p), s);
  const x = bash(r, ['ci/kiem_ban_nop.sh', archive ? path.join(r, 'ra/App.xcarchive') : app]);
  return { ...x, s: x.stdout + x.stderr };
};
const d0 = kiemBan('dat'), d1 = kiemBan('dat_xa', {}, undefined, true);
ok(d0.status === 0 && d1.status === 0, 'C2 bản đủ điều kiện (.app và .xcarchive) → kiem_ban_nop ĐẠT' + (d0.status ? ' — ' + d0.s.split('\n').filter((l) => l.includes('✗')).slice(0, 3).join(' | ') : ''));
const HONG = [
  ['có public/pos_gia.txt', { tep: { 'pos_gia.txt': 'http://x\n' } }],
  ['có trang thử cầu nối', { tep: { 'thu.js': '/* TRANG_THU_CAU_NOI */' } }],
  ['chuỗi localhost', { tep: { 'assets/b.js': 'fetch("http://localhost:8790")' } }],
  ['chuỗi 127.0.0.1', { tep: { 'assets/b.js': 'x="127.0.0.1"' } }],
  ['chuỗi localhost:8791', { tep: { 'assets/b.css': 'a{b:url(//localhost:8791/x)}' } }], // IOS-4 A1: 8791 trần không còn chặn (chặn oan) — chỉ localhost:879x
  ['chuỗi pos_gia', { tep: { 'index.html': '<!-- pos_gia -->' } }],
  ['goi_web.txt khác sha goi_web.json', { tep: { 'goi_web.txt': '1'.repeat(40) + '\n' } }],
  ['thiếu địa chỉ POS thật', { tep: { 'assets/a.js': 'const P="https://example.com";' } }],
  ['TQDGoiDiaChi khác dia_chi', { info: { TQDGoiDiaChi: 'https://goi.tuquyduong.com/khac.json' } }],
  ['TQDGoiKhoa rỗng', { info: { TQDGoiKhoa: '' } }],
  ['TQDGoiKhoa khác khoa_cong_khai', { info: { TQDGoiKhoa: Buffer.alloc(32, 7).toString('base64') } }],
  ['CFBundleIdentifier khác', { info: { CFBundleIdentifier: 'com.tuquyduong.app2' } }],
  ['CFBundleDisplayName khác', { info: { CFBundleDisplayName: 'Tu Quy Duong' } }],
  ['câu vị trí sai một chữ', { info: { NSLocationWhenInUseUsageDescription: CAU.replace('đúng phí', 'đúng giá') } }],
  ['khoá vị trí nền NSLocationAlwaysUsageDescription', { info: { NSLocationAlwaysUsageDescription: CAU } }], // IOS-4: AlwaysAndWhenInUse nay BẮT BUỘC (ITMS-90683)
  ['UIBackgroundModes location', { info: { UIBackgroundModes: ['location'] } }],
  ['UIDeviceFamily có iPad', { info: { UIDeviceFamily: [1, 2] } }],
  ['có màn ngang', { info: { UISupportedInterfaceOrientations: ['UIInterfaceOrientationPortrait', 'UIInterfaceOrientationLandscapeLeft'] } }],
  ['thiếu PrivacyInfo.xcprivacy', { khongRiengTu: true }],
  ['goi_so.txt không phải số nguyên', { tep: { 'goi_so.txt': '17964abc\n' } }],
  ['thiếu goi_so.txt', { tep: { 'goi_so.txt': null } }],
  // chủ quán 03.12: bản chép chụp ảnh App Store không lọt thành bản nộp
  ['có public/anh_may_mau.js', { tep: { 'anh_may_mau.js': '(function(){localStorage.setItem("kh_token","x")})();' } }],
  ['index.html nạp anh_may_mau.js', { tep: { 'index.html': '<!doctype html><head><script src="/anh_may_mau.js"></script></head>' } }],
  ['server.appStartPath ở gốc App', { goc: { 'capacitor.config.json': '{"appId":"com.tuquyduong.app","server":{"appStartPath":"menu"}}' } }],
  ['server.url ở gốc App', { goc: { 'capacitor.config.json': '{"appId":"com.tuquyduong.app","server":{"url":"https://example.com"}}' } }],
  ['thiếu capacitor.config.json ở gốc App', { goc: { 'capacitor.config.json': null } }],
];
for (const [ten, sua] of HONG) { const x = kiemBan(ten.replace(/\W+/g, '_'), sua); ok(x.status !== 0 && /✗/.test(x.s), `C2 ${ten} → kiem_ban_nop HỎNG`); }
const xr = kiemBan('goi_that_rong', {}, { dia_chi: DIA_CHI, khoa_cong_khai: '' });
ok(xr.status !== 0 && /khoá công khai/.test(xr.s), 'C2 ci/goi_that.json khoá rỗng → kiem_ban_nop HỎNG (dù Info.plist có khoá)');

// ---- D1–D4 — PrivacyInfo.xcprivacy
const dp = nap('ci/doc_plist.js');
let pv = null; try { pv = dp.docPlist(PRIV); } catch {}
const LOAI = ['Name', 'PhoneNumber', 'PhysicalAddress', 'PreciseLocation', 'PurchaseHistory', 'UserID', 'OtherUserContent', 'OtherDataTypes', 'OtherFinancialInfo', 'DeviceID']
  .map((x) => 'NSPrivacyCollectedDataType' + x); // IOS-4 A4: 7 → 9 loại (ngày sinh, ví); IOS-5 A5 (Bài thử cũ sửa): + DeviceID (mã nhận thông báo) → 10
const ds = pv && Array.isArray(pv.NSPrivacyCollectedDataTypes) ? pv.NSPrivacyCollectedDataTypes : [];
ok(!!pv && pv.NSPrivacyTracking === false && Array.isArray(pv.NSPrivacyTrackingDomains) && pv.NSPrivacyTrackingDomains.length === 0, 'D1 PrivacyInfo: NSPrivacyTracking false, NSPrivacyTrackingDomains rỗng');
ok(JSON.stringify(ds.map((d) => d.NSPrivacyCollectedDataType).sort()) === JSON.stringify([...LOAI].sort())
  && ds.every((d) => d.NSPrivacyCollectedDataTypeLinked === true && d.NSPrivacyCollectedDataTypeTracking === false
    && JSON.stringify(d.NSPrivacyCollectedDataTypePurposes) === '["NSPrivacyCollectedDataTypePurposeAppFunctionality"]'), 'D2 đúng 10 loại dữ liệu, Linked true, Tracking false, chỉ AppFunctionality');
ok(!/Health|Fitness|Advertising|Analytics|ThirdPartyAdvertising|DeveloperAdvertising/.test(PRIV || 'Health'), 'D2 không khai Health / Fitness / quảng cáo / phân tích');
// IOS-5 A1: @capacitor/filesystem gọi stat → khai FileTimestamp C617.1. IOS-6 A3: bỏ plugin đó, không mã nào còn dùng API ngày tệp (thu_IOS6 quét) → mảng RỖNG
ok(!!pv && JSON.stringify(pv.NSPrivacyAccessedAPITypes) === '[]'
  && /API → chỗ gọi → lý do|API "required reason"/.test(doc('viec/IOS-3/ke_hoach.md') || '') && /FileTimestamp/.test(doc('viec/IOS-6/ke_hoach.md') || ''),
  'D3 NSPrivacyAccessedAPITypes rỗng — IOS-6 bỏ plugin Filesystem, không mã nào dùng API ngày tệp (bảng trong viec/IOS-3 + IOS-6 ke_hoach.md)');
const pbx = doc('ios/App/App.xcodeproj/project.pbxproj') || '';
const res = (pbx.match(/\/\* Resources \*\/ = \{\s*isa = PBXResourcesBuildPhase;[\s\S]*?\};/) || [''])[0];
ok(/PrivacyInfo\.xcprivacy in Resources/.test(res) && /\/\* PrivacyInfo\.xcprivacy \*\/ = \{isa = PBXFileReference;[^}]*path = PrivacyInfo\.xcprivacy;/.test(pbx), 'D4 PrivacyInfo.xcprivacy trong target App (pbxproj: tệp + Resources)');
const bk = (doc('kiem_tra_truoc_khi_giao.js') || '').includes("'--khong-thu'")
  ? spawnSync(process.execPath, [path.join(GOC, 'kiem_tra_truoc_khi_giao.js'), '--khong-thu'], { cwd: GOC, encoding: 'utf8', timeout: 120000 }) : { stdout: '' };
ok(/^✓ K-RIENGTU /m.test(bk.stdout || ''), 'D4 bộ kiểm có K-RIENGTU và đạt');

// ---- E1, E2 — ảnh App Store: 6 màn × 2 cỡ, PNG RGB không trong suốt, đúng cỡ; xem.html liệt kê đủ
// IOS-4 (Bài thử cũ sửa — chat 06.12 11:40): bộ ảnh nộp nay ở viec/IOS-4/anh_app_store/ (gói abb7168); bộ IOS-3 (ab97385) giữ làm lịch sử
const THU_MUC_ANH = 'viec/IOS-4/anh_app_store';
const CO = { '1206x2622': [1206, 2622], '1320x2868': [1320, 2868] };
const MAN = ['1_trang_chu', '2_menu', '3_mon', '4_trac_nghiem', '5_ke_hoach', '6_tai_khoan'];
const loiAnh = [];
for (const [co, [w, h]] of Object.entries(CO)) for (const m of MAN) {
  const p = `${THU_MUC_ANH}/${co}/${m}.png`;
  let b = null; try { b = fs.readFileSync(path.join(GOC, p)); } catch {}
  if (!b) { loiAnh.push(p + ' thiếu'); continue; }
  if (b.readUInt32BE(16) !== w || b.readUInt32BE(20) !== h || b[24] !== 8 || b[25] !== 2 || b.includes(Buffer.from('tRNS'))) loiAnh.push(`${p} ${b.readUInt32BE(16)}×${b.readUInt32BE(20)} kiểu ${b[25]}`);
  else if (b.length < 300000) loiAnh.push(`${p} chỉ ${b.length} byte (màn trắng?)`);
}
ok(loiAnh.length === 0, 'E1 12 ảnh: 1206×2622 + 1320×2868, PNG RGB 8 bit không trong suốt, có nội dung' + (loiAnh.length ? ' — ' + loiAnh.slice(0, 3).join('; ') + (loiAnh.length > 3 ? ` (+${loiAnh.length - 3})` : '') : ''));
const xem = doc(`${THU_MUC_ANH}/xem.html`) || '';
ok(Object.keys(CO).every((co) => MAN.every((m) => xem.includes(`${co}/${m}.png`))) && ['Trang chủ', 'Menu', 'Trắc nghiệm', 'Kế hoạch', 'Tài khoản'].every((t) => xem.includes(t)),
  'E2 xem.html hiện đủ 12 ảnh, tên màn dưới mỗi ảnh');

// ---- E3 / C3 — script Mac: cú pháp bash đúng; mac_nop.sh chụp đủ 6 màn × 2 cỡ, khoá THỬ chỉ ghi tạm (chép lại goi_that.json), 4 bản hỏng
const cuPhap = fs.readdirSync(path.join(GOC, 'ci')).filter((f) => f.endsWith('.sh')).filter((f) => spawnSync('bash', ['-n', path.join(GOC, 'ci', f)]).status !== 0);
ok(cuPhap.length === 0, 'ci/*.sh đúng cú pháp bash (bash -n)' + (cuPhap.length ? ' — ' + cuPhap.join(', ') : ''));
const mn = doc('ci/mac_nop.sh') || '';
// IOS-ANH A4: màn 6 của mac_nop.sh nay là Ưu đãi (6_uu_dai) thay Mã thành viên; bộ ảnh IOS-4 (E1/E2) giữ tên cũ
const MAN_NOP = MAN.map((m) => (m === '6_tai_khoan' ? '6_uu_dai' : m));
ok(/source ci\/mac_nop\.sh/.test(md) && MAN_NOP.every((m) => mn.includes(`"${m}|`)) && /1206x2622\|iPhone 17 Pro\|/.test(mn) && /1320x2868\|iPhone 17 Pro Max\|/.test(mn)
  && /status_bar "\$1" override --time 9:41 [^\n]*--batteryLevel 100/.test(mn) && /png_rgb\.js "\$TAM3\/tho\.png" "\$ra" "\$W" "\$H"/.test(mn)
  && /cong_cu\/pos_gia\.js "\$CONG" --anh/.test(mn), 'E3 mac_nop.sh: 6 màn × 2 cỡ, 9:41 pin đầy, POS giả --anh, đổi RGB đúng cỡ');
const bc = (mn.match(/\nban_chep\(\) \{[\s\S]*?\n\}\n/) || [''])[0];
ok(/hat_giong\.js "\$P\/anh_may_mau\.js" "\$1" "\$2"/.test(bc) && !/appStartPath|capacitor\.config/.test(bc.replace(/#[^\n]*/g, ''))
  && /POS giả nhận 0 lời gọi|App không gọi POS giả/.test(mn) && /\[ "\$\(grep -c ' \/api\/' "\$LOGA" \|\| true\)" -gt "\$n" \] \|\| \{/.test(mn),
'E3 bản chép chụp ảnh KHÔNG sửa cấu hình Capacitor (appStartPath đòi tệp có thật → App tắt, lượt Mac 2); màn chọn bằng hat_giong; App không gọi POS giả → ca hỏng');
const hg = path.join(tam, 'hg.js'), xh = spawnSync(process.execPath, [path.join(GOC, 'cong_cu/anh_app_store/hat_giong.js'), hg, 'mon/tra-pho-nhi', 'Xem kết'], { encoding: 'utf8' });
const hgs = xh.status === 0 ? fs.readFileSync(hg, 'utf8') : '';
const xh2 = spawnSync(process.execPath, [path.join(GOC, 'cong_cu/anh_app_store/hat_giong.js'), hg + '2', 'a"b']);
ok(/var d="\/mon\/tra-pho-nhi";if\(location\.pathname!==d\)history\.replaceState\(null,'',d\);/.test(hgs) && hgs.includes('"Xem kết"') && /localStorage\.setItem/.test(hgs) && xh2.status !== 0,
  'E3 hat_giong.js: nạp máy mẫu, đổi đường dẫn bằng history.replaceState, bấm hộ nút; đường dẫn lạ → từ chối');
ok(/trap 'cp "\$TAM3\/goi_that\.goc" ci\/goi_that\.json' EXIT/.test(mn) && /SO_BAN_DUNG=1 bash ci\/dung_ban_nop\.sh "\$TAM3\/nop" --khong-ky/.test(mn)
  && ['hong_ban pos_gia', 'hong_ban khoa_rong', 'hong_ban cau_vi_tri', 'hong_ban ban_chup_anh'].every((s) => mn.includes(s)) && !/git (add|commit)/.test(mn),
'C3 mac_nop.sh: khoá THỬ ghi tạm + chép lại, dựng --khong-ky, 4 bản hỏng (có bản chép chụp ảnh), không commit');

// ---- Mã khung + script Mac trùng bản máy Mac ĐẠT (A1 D11b, A2 D8, A4 D2b/D12, C3, E) — đối chiếu ket-qua-mac (cong_mac.js)
const MAC = [ // [{ nhanh: 'viec/IOS-3', sha: '<7 ký tự>', ban: 'viec/IOS-3/so_anh/<lượt>/tom_tat.md' }] — trống: CHƯA có lượt Mac ĐẠT → ĐỎ
  { nhanh: 'viec/IOS-9', sha: '362318e', ban: 'viec/IOS-9/so_anh/luot6/tom_tat.md' }, // IOS-9 lượt 6 goi (vòng sửa 2 — ĐẠT trọn)
  // IOS-9 lượt 4 (605e741, goi) bỏ: HỎNG D 1b/1c + vòng sửa 2 đổi tệp. Lượt 5 (nop) GIỮ dù lệch băm (TQDKhung, mac_dung đổi ở vòng sửa 2) — bài ĐỎ tới khi có lượt nop trên mã cuối
  { nhanh: 'viec/IOS-9', sha: 'e171e4e', ban: 'viec/IOS-9/so_anh/luot5/tom_tat.md' }, // IOS-9 lượt 5 nop
  // IOS-9 lượt 2 (b9d9f69, goi) + lượt 3 (edf41c8, nop) bỏ: vòng sửa 1 đổi TQDKhung, mac_dung, trang thử → băm khác
  // IOS-9 lượt 1 (53665fc) bỏ: HỎNG V3 40b, mac_dung đổi sau lượt → băm khác
  // IOS-7 lượt 2 (e78a89b, goi) + lượt 3 (ddbd114, nop) bỏ: IOS-9 đổi TQDKhung, Info.plist, mac_dung, vec, trang thử → băm khác
  // IOS-7 lượt 1 (4aa2f59) bỏ: HỎNG V2 30, Swift đổi sau lượt → băm khác
  // IOS-6 lượt 3 (d7f2d82, goi) + lượt 4 (fb3db22, nop) bỏ: IOS-7 đổi TQDKhung, mac_dung → băm khác
  // IOS-6 lượt 2 (31e965e) bỏ: sau lượt đó sửa cong_cu/pos_gia.js → băm khác
  // IOS-5 lượt 1 (2902ccd, goi) + lượt 2 (1dd10f3, nop) bỏ: IOS-6 đổi gói, TQDKhung, trang thử, PrivacyInfo… → băm khác
  // IOS-4 lượt 6 (dfeb047, nop) bỏ: IOS-5 đổi kiem_ban_nop, PrivacyInfo, TQDKhung… → băm khác
  // IOS-4 lượt 3 (07670b9, goi) + lượt 5 (d81f618, nop) bỏ: C2b đổi ci/mac_nop.sh → băm khác (D 1b/1c: ngoại lệ chat duyệt tay 05.12)
  // IOS-4 lượt 2 (9362135) bỏ: A6/A7 đổi pbxproj, Info.plist → băm khác
  // IOS-3 lượt 5 (c7b01e2, goi) + lượt 6 (45b857d, nop) bỏ: IOS-4 đổi ci/kiem_ban_nop.sh, mac_nop.sh, PrivacyInfo… → băm khác
  // lượt 3 (61f1c39, nop) bỏ: tệp đã đổi sau lượt 4 → băm khác
];
const TEP_MAC = ['capacitor.config.json', 'package.json', 'package-lock.json', 'ci/mac_dung.sh', 'ci/mac_nop.sh', 'ci/lay_goi_web.sh', 'ci/ky_goi.js', 'ci/dung_ban_nop.sh', 'ci/kiem_ban_nop.sh', 'ci/doc_plist.js',
  'cong_cu/pos_gia.js', 'cong_cu/may_goi_thu.js', 'cong_cu/tao_goi_thu.js', 'cong_cu/tao_vec_goi.js', 'cong_cu/vec_thu_goi.json', 'cong_cu/kiem_vec_swift/main.swift', 'cong_cu/kiem_passkey_swift/main.swift',
  'cong_cu/trang_thu_cau_noi/index.html', 'cong_cu/trang_thu_cau_noi/thu.js', 'cong_cu/anh_app_store/may_mau.json', 'cong_cu/anh_app_store/hat_giong.js', 'cong_cu/anh_app_store/png_rgb.js',
  'ios/App/App.xcodeproj/project.pbxproj', 'ios/App/App/TQDKhung.swift', 'ios/App/App/TQDGoi.swift', 'ios/App/App/TQDPasskey.swift', 'ios/App/App/Info.plist', 'ios/App/App/PrivacyInfo.xcprivacy'];
const CAN_CA = [/^- ✓ D 1b /, /^- ✓ D 12 \(chuẩn bị\) /, /^- ✓ D 2b2 /, /^- ✓ D 8c /, /^- ✓ D 8d /, /^- ✓ D 11 /, /^- ✓ D 11b /, /^- ✓ D 11c /, /^- ✓ D 12b /, /^- ✓ D 12c /, /^- ✓ C3 ban nop /]
  .concat(Object.keys(CO).flatMap((co) => MAN.map((m) => new RegExp(`^- ✓ N ảnh ${co} ${m} `)))); // A1 D11b, A2 D8, A4 D2b/D12, C3, E — mỗi ca phải ✓ ở một lượt
const k = cm ? cm.kiemMac(GOC, MAC, TEP_MAC, CAN_CA) : { dat: false, loi: ['không nạp được cong_mac.js'] };
ok(k.dat, `A1/A2/A4/C3/E ${TEP_MAC.length} tệp trùng bản máy Mac ĐẠT (đối chiếu ket-qua-mac)` + (k.dat ? '' : ' — ' + k.loi.slice(0, 3).join('; ')));
// E1b (lượt Mac 2: 6 ảnh màn hình chính iPhone vẫn đúng cỡ / đủ dung lượng) — mỗi ảnh trong kho TRÙNG BYTE ảnh máy Mac ghi trên ket-qua-mac (không sửa, không ảnh
// ngoài), và tom_tat của lượt đó ghi POS giả nhận ≥ 1 lời gọi lúc chụp ảnh ấy (App có chạy)
const gB = (a) => spawnSync('git', a, { cwd: GOC, maxBuffer: 1e8 });
const loiNguon = [];
for (const co of Object.keys(CO)) for (const m of MAN) {
  let b = null; try { b = fs.readFileSync(path.join(GOC, `${THU_MUC_ANH}/${co}/${m}.png`)); } catch {}
  const co1 = b && MAC.some((l) => {
    const du = String(gB(['rev-parse', '-q', '--verify', `${l.sha}^{commit}`]).stdout || '').trim();
    let tt = ''; try { tt = fs.readFileSync(path.join(GOC, l.ban), 'utf8'); } catch {}
    if (!du || !new RegExp(`· ${co}/${m}\\.png: \\d+ byte · POS giả nhận [1-9]\\d* lời gọi`).test(tt)) return false;
    const p = `ket_qua/${l.nhanh}/${du}/anh/${co}/${m}.png`;
    return String(gB(['log', '--format=%H', 'refs/remotes/origin/ket-qua-mac', '--', p]).stdout || '').split('\n').filter(Boolean)
      .some((c) => { const x = gB(['show', `${c}:${p}`]); return x.status === 0 && Buffer.compare(x.stdout, b) === 0; });
  });
  if (!co1) loiNguon.push(`${co}/${m}`);
}
// C3b (rà soát vòng 1 lỗi 1) — dòng "- ✓ C3" của mac_nop.sh chỉ phản ánh lệnh CUỐI (set -e bị tắt khi hàm chạy trong `if` của buoc) → đọc thẳng log từng ca con
// trên ket-qua-mac của lượt có C3: bản nộp ĐẠT, có ./PrivacyInfo.xcprivacy, 4 bản hỏng đều "✗ BẢN NỘP HỎNG" đúng điều kiện
const C3_HONG = { pos_gia: 'không có public/pos_gia.txt', khoa_rong: 'Info.plist TQDGoiKhoa', cau_vi_tri: 'câu xin vị trí', ban_chup_anh: 'anh_may_mau.js' };
const loiC3 = [];
const luotC3 = MAC.filter((l) => /^- ✓ C3 ban nop /m.test((() => { try { return fs.readFileSync(path.join(GOC, l.ban), 'utf8'); } catch { return ''; } })()));
if (!luotC3.length) loiC3.push('chưa lượt nào có "- ✓ C3"');
for (const l of luotC3) {
  const du = String(gB(['rev-parse', '-q', '--verify', `${l.sha}^{commit}`]).stdout || '').trim();
  const kq = (t) => { const p = `ket_qua/${l.nhanh}/${du}/${t}`; const c = String(gB(['log', '-1', '--format=%H', 'refs/remotes/origin/ket-qua-mac', '--', p]).stdout || '').trim();
    const x = c ? gB(['show', `${c}:${p}`]) : { status: 1 }; return x.status === 0 ? String(x.stdout) : null; };
  if (!/^✓ BẢN NỘP ĐẠT$/m.test(kq('c3_dung_ban_nop.log') || '')) loiC3.push(`${l.sha}: c3_dung_ban_nop.log không có "✓ BẢN NỘP ĐẠT"`);
  if (!/^\.\/PrivacyInfo\.xcprivacy$/m.test(kq('c3_ban_nop.txt') || '')) loiC3.push(`${l.sha}: c3_ban_nop.txt không có ./PrivacyInfo.xcprivacy`);
  for (const [ten, dk] of Object.entries(C3_HONG)) {
    const s = kq(`c3_hong_${ten}.log`) || '';
    if (!/^✗ BẢN NỘP HỎNG/m.test(s) || !s.split('\n').some((d) => d.startsWith('✗ ') && d.includes(dk))) loiC3.push(`${l.sha}: bản hỏng ${ten} không HỎNG đúng chỗ (${dk})`);
  }
}
ok(loiC3.length === 0, 'C3b log máy Mac từng ca con: bản nộp ĐẠT + PrivacyInfo trong App + 4 bản hỏng đều HỎNG đúng điều kiện' + (loiC3.length ? ' — ' + loiC3.slice(0, 3).join('; ') : ''));
ok(loiNguon.length === 0, 'E1b 12 ảnh trùng byte ảnh máy Mac (ket-qua-mac), lúc chụp App có gọi POS giả' + (loiNguon.length ? ' — chưa: ' + loiNguon.slice(0, 3).join(', ') + (loiNguon.length > 3 ? ` (+${loiNguon.length - 3})` : '') : ''));

fs.rmSync(tam, { recursive: true, force: true });
console.log(`${dat} đạt · ${hong} hỏng`);
process.exit(hong ? 1 : 0);
