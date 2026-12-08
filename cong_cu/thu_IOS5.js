#!/usr/bin/env node
// IOS-5 C1 — khung cầu nối v2: thư viện + cấu hình (A1–A5), Swift TQDKhung v2 (B1–B4), POS giả thẻ Ví (C2), trang thử + kịch bản Mac (C3), kiểm bản nộp (C5).
// node cong_cu/thu_IOS5.js [thư_mục_gốc] [--day-du]  (mặc định: thư mục đang đứng). Dòng cuối "n đạt · m hỏng".
// Swift không dịch được trên Linux → B đọc mã (thân hàm) + chạy thật mẫu đường dẫn / gốc POS lấy NGUYÊN từ mã Swift; chạy thật trên iPhone ảo ở lượt Mac (C5).
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { spawnSync, spawn } = require('child_process');
const GOC = path.resolve(process.argv.slice(2).find((a) => !a.startsWith('--')) || '.');
const DAY_DU = process.argv.includes('--day-du');
let dat = 0, hong = 0;
const ok = (dk, ten) => { if (dk) { dat++; console.log('✓ ' + ten); } else { hong++; console.log('✗ ' + ten); } };
const doc = (p) => { try { return fs.readFileSync(path.join(GOC, p), 'utf8'); } catch { return null; } };
const json = (p) => { try { return JSON.parse(doc(p)); } catch { return null; } };
const nap = (p) => { try { return require(path.join(GOC, p)); } catch { return null; } };
const dp = nap('ci/doc_plist.js');
const plist = (p) => { try { return dp.docPlist(doc(p)); } catch { return null; } };
const cap = (o) => JSON.stringify(o);
// thân một hàm Swift / bash: từ `dau` tới dấu } đóng khớp (đếm ngoặc) — rỗng nếu không thấy
const than = (s, dau) => { const i = (s || '').indexOf(dau); if (i < 0) return ''; const j = s.indexOf('{', i); let d = 0;
  for (let k = j; k >= 0 && k < s.length; k++) { if (s[k] === '{') d++; else if (s[k] === '}' && --d === 0) return s.slice(i, k + 1); } return ''; };
// bỏ chú thích Swift // và /* */ (giữ chuỗi "…", #"…"#) — /ra-soat vòng 1–2: mọi phép so trên mã Swift đi qua đây, chú thích không làm bài xanh
const boCT = (s) => { let r = '', i = 0; const n = s.length;
  while (i < n) {
    if (s.startsWith('//', i)) { while (i < n && s[i] !== '\n') i++; continue; }
    if (s.startsWith('/*', i)) { const j = s.indexOf('*/', i + 2); i = j < 0 ? n : j + 2; continue; }
    if (s.startsWith('#"', i)) { const j = s.indexOf('"#', i + 2); const k = j < 0 ? n : j + 2; r += s.slice(i, k); i = k; continue; }
    if (s[i] === '"') { let j = i + 1; while (j < n && s[j] !== '"' && s[j] !== '\n') j += s[j] === '\\' ? 2 : 1; r += s.slice(i, j + 1); i = j + 1; continue; }
    r += s[i++];
  }
  return r; };
const V2 = nap('cong_cu/hop_dong_v2.js');
const TOKEN_THU = 'the-vi-thu'; // token "đúng" của POS giả (cong_cu/pos_gia.js) — không phải token thật

// ---- A1 — đúng 10 gói, ghim số; lock + script cài + Package.swift khớp
const MONG = { '@capacitor/app': '8.1.2', '@capacitor/app-launcher': '8.0.1', '@capacitor/cli': '8.6.3', '@capacitor/core': '8.6.3', '@capacitor/geolocation': '8.2.6',
  '@capacitor/ios': '8.6.3', '@capacitor/local-notifications': '8.3.1', '@capacitor/push-notifications': '8.1.3', '@capacitor/filesystem': '8.1.6', '@capacitor/share': '8.0.3' };
const pk = json('package.json') || {};
const dep = pk.dependencies || {};
ok(cap(Object.keys(dep).sort()) === cap(Object.keys(MONG).sort()) && !pk.devDependencies && Object.entries(MONG).every(([t, v]) => dep[t] === v),
  'A1 package.json ĐÚNG 10 gói, ghim số (push-notifications 8.1.3, filesystem 8.1.6, share 8.0.3 — 8.x khớp core 8.6.3)');
const lk = (json('package-lock.json') || {}).packages || {};
ok(Object.entries(MONG).every(([t, v]) => (lk['node_modules/' + t] || {}).version === v) && cap(Object.keys((lk[''] || {}).dependencies || {}).sort()) === cap(Object.keys(MONG).sort()),
  'A1 package-lock.json cùng 10 gói, cùng số');
const cai = doc('ci/cai_capacitor.sh') || '';
ok(Object.entries(MONG).every(([t, v]) => cai.includes(`${t}@${v}`)) && !/@capacitor\/[a-z-]+@\d+(?![.\d])/.test(cai), 'A1 ci/cai_capacitor.sh cài đúng 10 gói ghim số (không @8 trần)');
const spm = boCT(doc('ios/App/CapApp-SPM/Package.swift') || ''); // Swift: bỏ chú thích trước khi so (/ra-soat vòng 3)
ok([['CapacitorPushNotifications', 'push-notifications'], ['CapacitorFilesystem', 'filesystem'], ['CapacitorShare', 'share']]
  .every(([n, g]) => spm.includes(`.package(name: "${n}", path: "../../../node_modules/@capacitor/${g}")`) && spm.includes(`.product(name: "${n}", package: "${n}")`)),
'A1 npx cap sync ios: CapApp-SPM/Package.swift có 3 gói mới');
const bk = spawnSync(process.execPath, [path.join(GOC, 'kiem_tra_truoc_khi_giao.js'), '--khong-thu'], { cwd: GOC, encoding: 'utf8', timeout: 120000 }).stdout || '';
for (const k of ['K-PLUGIN mọi plugin hợp đồng', 'K-PLUGIN không gói', 'K-PLUGIN đúng 10 gói', 'K-TQD', 'K-RIENGTU']) ok(new RegExp('^✓ ' + k, 'm').test(bk), `A1/A5/B2 bộ kiểm: "${k}…" có và đạt`);

// ---- A2 — capacitor.config.json
const ch = json('capacitor.config.json') || {};
ok(cap(((ch.plugins || {}).PushNotifications || {}).presentationOptions) === '["alert","sound"]', 'A2 plugins.PushNotifications.presentationOptions = ["alert","sound"] (không badge)');
ok(!!ch.appId && !('server' in ch) && !((ch.plugins || {}).CapacitorHttp), 'A2/B4 không server (url / allowNavigation), không CapacitorHttp');

// ---- A3 — entitlements + Info.plist
const ent = plist('ios/App/App/App.entitlements');
ok(!!ent && cap(Object.keys(ent).sort()) === '["aps-environment","com.apple.developer.associated-domains"]' && ent['aps-environment'] === 'production'
  && cap(ent['com.apple.developer.associated-domains']) === '["applinks:tuquyduong.com"]', 'A3 App.entitlements: aps-environment = production + giữ applinks:tuquyduong.com (đúng 2 khoá)');
ok(!!doc('ios/App/App/Info.plist') && !/UIBackgroundModes/.test(doc('ios/App/App/Info.plist')), 'A3 Info.plist KHÔNG UIBackgroundModes');

// ---- A4 — AppDelegate chuyển token / lỗi APNs cho Capacitor; không ai đặt UNUserNotificationCenter.delegate
const adC = boCT(doc('ios/App/App/AppDelegate.swift') || '');
ok(/didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data\)\s*\{\s*NotificationCenter\.default\.post\(name: \.capacitorDidRegisterForRemoteNotifications, object: deviceToken\)\s*\}/.test(adC),
  'A4 AppDelegate: didRegisterForRemoteNotificationsWithDeviceToken → post .capacitorDidRegisterForRemoteNotifications (token)');
ok(/didFailToRegisterForRemoteNotificationsWithError error: Error\)\s*\{\s*NotificationCenter\.default\.post\(name: \.capacitorDidFailToRegisterForRemoteNotifications, object: error\)\s*\}/.test(adC),
  'A4 AppDelegate: didFailToRegisterForRemoteNotificationsWithError → post .capacitorDidFailToRegisterForRemoteNotifications');
const swTat = spawnSync('git', ['ls-files', 'ios'], { cwd: GOC, encoding: 'utf8' }).stdout.split('\n').filter((p) => p.endsWith('.swift')).map((p) => doc(p) || '').join('\n');
const swTatC = boCT(swTat);
ok(!/UNUserNotificationCenter\.current\(\)\.delegate\s*=/.test(swTatC), 'A4 mã khung không đặt UNUserNotificationCenter.delegate (NotificationRouter của Capacitor giữ, chia push / cục bộ)');

// ---- A5 — PrivacyInfo 10 loại có DeviceID
const pv = plist('ios/App/App/PrivacyInfo.xcprivacy');
const LOAI = ['Name', 'PhoneNumber', 'PhysicalAddress', 'PreciseLocation', 'PurchaseHistory', 'UserID', 'OtherUserContent', 'OtherDataTypes', 'OtherFinancialInfo', 'DeviceID']
  .map((x) => 'NSPrivacyCollectedDataType' + x).sort();
const ds = pv && Array.isArray(pv.NSPrivacyCollectedDataTypes) ? pv.NSPrivacyCollectedDataTypes : [];
ok(cap(ds.map((d) => d.NSPrivacyCollectedDataType).sort()) === cap(LOAI) && ds.every((d) => d.NSPrivacyCollectedDataTypeLinked === true && d.NSPrivacyCollectedDataTypeTracking === false
  && cap(d.NSPrivacyCollectedDataTypePurposes) === '["NSPrivacyCollectedDataTypePurposeAppFunctionality"]'), 'A5 PrivacyInfo ĐÚNG 10 loại (+ DeviceID), Linked, không Tracking, chỉ AppFunctionality');
ok(!!pv && pv.NSPrivacyTracking === false && !/Health|Fitness/.test(doc('ios/App/App/PrivacyInfo.xcprivacy')), 'A5 vẫn KHÔNG Health, không theo dõi');

// ---- B1 — CAU_NOI = 2; véc-tơ chung nhận 1, 2 — từ chối 3
const swC = boCT(doc('ios/App/App/TQDKhung.swift') || '');
const cnDs = [...swC.matchAll(/\bstatic let CAU_NOI\b[^\n]*/g)].map((m) => m[0]);
const CN = cnDs.length === 1 ? Number((/^static let CAU_NOI = (\d+)$/.exec(cnDs[0].trim()) || [])[1]) : NaN;
ok(CN === 2 && !!V2 && V2.CAU_NOI === CN && /"cau_noi": TQDKhung\.CAU_NOI/.test(swC) && /cauNoi: TQDKhung\.CAU_NOI\)/.test(swC), 'B1 CAU_NOI = 2 (thongTin trả hằng; tự cập nhật so cau_noi gói với hằng)');
const vj = json('cong_cu/vec_thu_goi.json') || { ca: [] };
const ky = nap('ci/ky_goi.js'), tao = nap('cong_cu/tao_vec_goi.js');
let vec = null; try { vec = tao.taoVec(path.join(GOC, 'cong_cu/vec_thu_goi.json')); } catch {}
const caCN = (n, mong) => vj.ca.find((c) => c.truoc && c.truoc.cau_noi === n && !c.sau && !c.ky && !c.thay && c.mong === mong && Object.keys(c.truoc).length === 1);
const chayCa = (c) => { const v = c && vec && vec.ca.find((x) => x.ten === c.ten); return v && ky ? ky.kiemGoi(Buffer.from(v.du_b64, 'base64'), vec.khoa, vec.cau_noi_toi_da).ma : null; };
ok(vj.cau_noi_toi_da === CN, `B1 véc-tơ chung cau_noi_toi_da (${vj.cau_noi_toi_da}) = CAU_NOI của khung (Swift chạy cùng bộ trên Mac)`);
ok(chayCa(caCN(2, 'OK')) === 'OK' && chayCa(caCN(1, 'OK') || vj.ca.find((c) => c.ten === 'dung-chuan')) === 'OK', 'B1 véc-tơ: gói cau_noi 1 và 2 → OK (Node chạy thật)');
ok(chayCa(caCN(3, 'CAU_NOI')) === 'CAU_NOI', 'B1 véc-tơ: gói cau_noi 3 → CAU_NOI (không nhận)');

// ---- B2 — themTheVi
// /ra-soat vòng 1–2: soi chữ bị lừa bằng chú thích / cách viết khác. Nên: (1) MỌI chỗ đọc Swift dùng swC / adC (đã bỏ chú thích — boCT ở đầu tệp);
// (2) chỗ an toàn so NGUYÊN câu lệnh; (3) nhật ký chỉ in giá trị cho phép; (4) B-KHOA dưới: 3 tệp trùng byte bản đã chạy trên iPhone ảo.
{ const ct = boCT('a // b "c"\nx = "// k" /* y */ + #"//"# // z'); ok(ct === 'a \nx = "// k"  + #"//"# ', 'B (bộ tách) bỏ chú thích // và /* */, giữ "//" trong chuỗi'); }
const gon = (s) => s.replace(/\s+/g, ' ').trim();
const pm = (swC.match(/pluginMethods: \[CAPPluginMethod\] = \[([\s\S]*?)\]/) || ['', ''])[1];
ok(['thongTin', 'goiSanSang', 'themTheVi', 'moCaiDat'].every((f) => pm.includes(`CAPPluginMethod(name: "${f}", returnType: CAPPluginReturnPromise)`) && new RegExp(`@objc func ${f}\\(_ call: CAPPluginCall\\)`).test(swC)),
  'B2/B3 TQDKhung đăng ký + có hàm themTheVi, moCaiDat (giữ thongTin, goiSanSang)');
const tTV = than(swC, '@objc func themTheVi('), tURL = than(swC, 'static func urlTheVi('), tTai = than(swC, 'static func taiThe('), tXong = than(swC, 'func addPassesViewControllerDidFinish(');
const tMo = than(swC, '@objc func moCaiDat('), tTrang = than(swC, 'func trangCuaKhung(');
const gs = [...tTV.matchAll(/call\.get\w+\("([^"]*)"\)/g)].map((m) => m[1]);
const dungCall = [...tTV.matchAll(/\bcall\s*(\.\s*\w+|\[)/g)].map((m) => m[1].replace(/\s/g, ''));
ok(cap(gs) === '["duong_dan","token"]' && dungCall.every((x) => x === '.getString' || x === '.resolve') && (tTV.match(/\bcall\b/g) || []).length === dungCall.length + 2
  && /let url = TQDKhung\.urlTheVi\(duongDan\),/.test(tTV) && /await TQDKhung\.taiThe\(url, token: token\)/.test(tTV) && (tTV.match(/\burl\b/g) || []).length === 2,
'B2 themTheVi chỉ đọc duong_dan + token (getString), không call.options / tham số khác; URL = urlTheVi(duongDan), chỉ url đó được tải');
// gốc POS: thân posGoc đúng NGUYÊN (chỉ Bundle.main, qua MAU_GOC) và chỉ một chỗ khai — /ra-soat vòng 2 (f): đọc pos_goc.txt ở thư mục gói đang chạy vẫn lọt
const posGoc = (swC.match(/\bstatic let posGoc\b/g) || []).length === 1 && swC.includes(`    static let posGoc: String = {
        let s = (Bundle.main.url(forResource: "pos_goc.txt", withExtension: nil, subdirectory: "public")
            .flatMap { try? String(contentsOf: $0, encoding: .utf8) } ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        return TQDKhung.khop(s, TQDKhung.MAU_GOC) ? s : ""
    }()
`) && (swC.match(/pos_goc\.txt/g) || []).length === 1;
ok(posGoc && !/\bcall\b/.test(tURL) && gon(tURL) === gon(`static func urlTheVi(_ duongDan: String) -> URL? {
        guard !TQDKhung.posGoc.isEmpty, TQDKhung.khop(duongDan, TQDKhung.MAU_THE_VI), !duongDan.contains(".."), !duongDan.contains("//") else { return nil }
        return URL(string: TQDKhung.posGoc + duongDan)
    }`), 'B2 urlTheVi đúng NGUYÊN: gốc = posGoc (public/pos_goc.txt của Bundle.main), đường dẫn khớp MAU_THE_VI, không "..", không "//"');
// mẫu Swift chạy thật bằng JS (cú pháp mẫu dùng chung ICU / JS: chỉ ^ $ [] () ? * + | \.)
const mau = (ten) => { const ds = [...swC.matchAll(new RegExp(`static let ${ten}\\b[^\\n]*`, 'g'))].map((m) => m[0].trim());
  const m = ds.length === 1 ? new RegExp(`^static let ${ten} = #"([^"]*)"#$`).exec(ds[0]) : null; try { return m && new RegExp(m[1]); } catch { return null; } };
const MDD = mau('MAU_THE_VI'), MG = mau('MAU_GOC');
const lt = /!duongDan\.contains\("\.\."\)/.test(tURL) && /!duongDan\.contains\("\/\/"\)/.test(tURL) && /MAU_THE_VI/.test(tURL);
const ddDung = (s) => !!MDD && lt && MDD.test(s) && !s.includes('..') && !s.includes('//');
ok(['/api/kh/the-vi', '/api/kh/the-vi?loi=THE_VI_CHUA_CAI', '/api/kh/the-vi/abc'].every(ddDung), 'B2 nhận /api/kh/the-vi, /api/kh/the-vi?loi=…, /api/kh/the-vi/…');
ok(!['https://evil.vn/api/kh/the-vi', '//evil.vn/api/kh/the-vi', '/api/kh/the-vix', '/api/kh/toi', '/api/kh/the-vi/../toi', 'api/kh/the-vi', '/api/kh/the-vi@evil.vn',
  '/api/kh/the-vi\n', '/api/kh/the-vi//evil'].some(ddDung), 'B2 từ chối địa chỉ đầy đủ, //host, tiền tố khác, .., ký tự lạ');
const gDung = (s) => !!MG && posGoc && MG.test(s);
ok(['https://www.pos-tuquyduong.io.vn', 'http://localhost:8790'].every(gDung) && !['http://www.pos-tuquyduong.io.vn', 'https://a.vn/x', 'https://a.vn@b.vn', 'http://evil.vn:8790', ''].some(gDung),
  'B2 pos_goc.txt chỉ nhận https://<máy> hoặc POS giả http://localhost:<cổng>');
// /ra-soat vòng 1 (K5): gốc POS bản thật = goi_web.json vite_pos_api (ci/lay_goi_web.sh:17 → pos_goc.txt) — sai dạng (/ cuối, chữ hoa, đường dẫn) → thẻ Ví luôn LOI_TAI lặng lẽ
ok(gDung((json('goi_web.json') || {}).vite_pos_api || ''), `B2 goi_web.json vite_pos_api (${(json('goi_web.json') || {}).vite_pos_api}) khớp MAU_GOC của khung (bản thật không chặn oan thẻ Ví)`);
ok(/guard self\.choVi == nil, let url = TQDKhung\.urlTheVi\(duongDan\), !token\.isEmpty, token\.count <= 4096,/.test(tTV), 'B2 token không rỗng, ≤ 4096 ký tự (cùng guard trước khi tải)');
ok(/setValue\("Bearer \\\(token\)", forHTTPHeaderField: "Authorization"\)/.test(tTai) && /timeoutIntervalForResource = 20\b/.test(tTai) && /httpShouldHandleCookies = false/.test(tTai)
  && /timeoutInterval: 20\)/.test(tTai) && (tTai.match(/timeoutInterval\w*\s*[:=]/g) || []).length === 2,
  'B2 gửi Authorization: Bearer <token> như App web (hàm J1 trong bản dựng www/assets/index-*.js; src/api.js chưa đọc — người gác chặn clone), hạn 20 s, không cookie');
ok(/statusCode == 200/.test(tTai) && /hasPrefix\("application\/vnd\.apple\.pkpass"\)/.test(tTai) && /PKPass\(data:/.test(tTai) && /\["code"\]/.test(tTai) && /"ma"/.test(tTai),
  'B2 200 + application/vnd.apple.pkpass → PKPass(data:); khác 200 → LOI_TAI + ma = code JSON');
ok(/PKAddPassesViewController\.canAddPasses\(\)/.test(tTV) && /"KHONG_HO_TRO"/.test(tTV) && /PKPassLibrary\(\)\.containsPass/.test(tXong) && /"da_them": true/.test(tXong) && /"HUY"/.test(tXong),
  'B2 không thêm được thẻ → KHONG_HO_TRO; đóng bảng: có trong Ví → { da_them: true }, không → HUY');
ok(/choVi == nil/.test(tTV) && /self\.choVi = call/.test(tTV) && tTV.indexOf('self.choVi = call') < tTV.indexOf('taiThe('), 'B2 đang tải / bảng đang mở → lần bấm thứ hai trả LOI_TAI ngay (giữ chỗ TRƯỚC khi tải)');
const tChuyen = than(swC, 'final class KhongChuyen');
ok(/willPerformHTTPRedirection response: HTTPURLResponse,\s*newRequest request: URLRequest, completionHandler: @escaping \(URLRequest\?\) -> Void\) \{ completionHandler\(nil\) \}/.test(tChuyen)
  && (tChuyen.match(/completionHandler\(/g) || []).length === 1
  && /let phien = URLSession\(configuration: cf, delegate: TQDKhung\.khongChuyen, delegateQueue: nil\)/.test(tTai)
  && (swC.match(/\.data\(for:/g) || []).length === 1 && /await phien\.data\(for: yc\)/.test(tTai) && !/URLSession\.shared|\.dataTask\(|\.download/.test(swC),
'B2 không đi theo chuyển hướng 3xx (token không rời gốc POS): tải DUY NHẤT qua phiên có KhongChuyen, không URLSession.shared');
// nhật ký: không lối in nào khác NSLog trong mã khung; NSLog của TQDKhung chỉ in giá trị trong danh sách; không dòng nào (mọi tệp) nhắc token / header
const inKhac = /\b(print|debugPrint|dump|os_log|Logger|CAPLog|NSLogv|fputs|fprintf|printf|vprintf|puts|perror|syslog)\s*\(|\bos\.Logger\b|\bFileHandle\b/.test(swTatC);
const CHO_IN = new Set(['h.statusCode', 't.tot ?? ""', 'chay ?? "gốc"', 'TQDKhung.dangThu ? " (đang thử)" : ""', 've ?? "gốc"']);
// đối số của mỗi NSLog( … ): tách theo dấu phẩy ngoài ngoặc / ngoài chuỗi; đối số đầu phải là MỘT chuỗi chữ
const tachDS = (s, i) => { const ds = []; let d = 0, cur = '', j = i;
  for (; j < s.length; j++) { const c = s[j];
    if (c === '"') { let k = j + 1; while (k < s.length && s[k] !== '"') k += s[k] === '\\' ? 2 : 1; cur += s.slice(j, k + 1); j = k; continue; }
    if ('([{'.includes(c)) d++;
    if (')]}'.includes(c)) { if (d === 0) break; d--; }
    if (c === ',' && d === 0) { ds.push(cur.trim()); cur = ''; continue; }
    cur += c; }
  ds.push(cur.trim()); return ds; };
const cacLog = [...swC.matchAll(/\bNSLog\(/g)].map((m) => tachDS(swC, m.index + m[0].length));
const doiSoLa = cacLog.flatMap((ds) => (/^"(?:[^"\\]|\\.)*"$/.test(ds[0]) && !/\\\(/.test(ds[0]) ? [] : ['đầu: ' + ds[0]]).concat(ds.slice(1).filter((x) => !CHO_IN.has(x))));
ok(!inKhac && cacLog.length > 0 && doiSoLa.length === 0
  && !swTatC.split('\n').some((d) => /\bNSLog\(/.test(d) && /token|Bearer|Authorization|allHTTPHeaderFields|\byc\b/i.test(d)),
'B2 nhật ký không lộ token: chỉ NSLog, TQDKhung in chỉ giá trị cho phép (mã HTTP, tên gói)' + (doiSoLa.length ? ' — lạ: ' + doiSoLa.join(' | ') : '') + (inKhac ? ' — có lối in khác NSLog' : ''));
// ---- B3, B4
ok(/UIApplication\.openSettingsURLString/.test(tMo) && /"da_mo": ok/.test(tMo), 'B3 moCaiDat mở UIApplication.openSettingsURLString → { da_mo }');
ok(/guard let self, self\.trangCuaKhung\(\) else \{ return call\.resolve/.test(tTV) && /guard let self, self\.trangCuaKhung\(\), let u = URL/.test(tMo)
  && gon(tTrang) === gon(`func trangCuaKhung() -> Bool {
        guard let u = bridge?.webView?.url, let goc = bridge?.config.localURL else { return false }
        return u.scheme == goc.scheme && u.host == goc.host
    }`),
  'B4 hàm mới chỉ chạy khi trang là của khung (scheme + host = capacitor://localhost)');
// B-KHOA — /ra-soat vòng 2: soi chữ phần B / A4 / C1 vẫn lừa được bằng cách viết khác (|| true, URL khác, mồi chuỗi…). Swift không chạy được trên Linux →
// 3 tệp phải trùng BYTE bản đã dịch + chạy V2 trên iPhone ảo (lượt Mac 1, 2902ccd; lượt 2 1dd10f3 dựng bản nộp từ cùng tệp). Đổi tệp = cần lượt Mac mới rồi ghi băm mới.
const KHOA_MAC = { 'ios/App/App/TQDKhung.swift': 'a0179e4b59acf25eece2089bfe58ca0b558b59d075516f24785f22e60e5498cf',
  'ios/App/App/AppDelegate.swift': '0dc20cebf6d64e7b6ad7c8f1aa5b0f431fc471326161c5150d66d1702f700965',
  'ci/lay_goi_web.sh': '40b646f6badce8d4b5bfc55c45a06d2bfad81969bdd02ed0a7d4991249f03971',
  // /ra-soat vòng 3: cả các tệp TẠO RA kết luận "V2 đạt" trên Mac (hợp đồng máy đọc, trang thử, kịch bản, bộ chấm) — thu_IOS1/2/3 đỏ sẵn nên không che được
  'cong_cu/hop_dong_v2.js': '4c19fdb2ac569f7217a0c6fc75f4b065fb023ee5b4550d5867a4f9652373c2ad',
  'cong_cu/trang_thu_cau_noi/thu.js': 'f44fb7a4e6a2a0c2ff8a2b6b3bfec9a49b502f171ce41de49db372f2c0d974d6',
  'ci/mac_dung.sh': 'a474357cc604d471b3cf6657208931a70720502be9f3ddd8b454eba93f8e5421',
  'cong_cu/cham_trang_thu.js': 'f3d7bb7e2d71117e33ed731ee493fb1a9040d3ac6685812803abc4ab0ac362ed' };
const lechMac = Object.entries(KHOA_MAC).filter(([p, h]) => { try { return require('crypto').createHash('sha256').update(fs.readFileSync(path.join(GOC, p))).digest('hex') !== h; } catch { return true; } });
ok(lechMac.length === 0, 'B-KHOA TQDKhung.swift, AppDelegate.swift, lay_goi_web.sh + hợp đồng v2, trang thử, mac_dung.sh, bộ chấm trùng byte bản đã chạy V2 trên iPhone ảo (lượt Mac 1 2902ccd)'
  + (lechMac.length ? ' — khác: ' + lechMac.map(([p]) => p).join(', ') : ''));

// ---- C1 — ci/lay_goi_web.sh ghi pos_goc.txt (gốc POS dựng sẵn; POS giả khi thử)
const lg = doc('ci/lay_goi_web.sh') || '';
ok(/^echo "\$POS" > "\$RA\/pos_goc\.txt"/m.test(lg), 'C1 ci/lay_goi_web.sh LUÔN ghi pos_goc.txt = $POS (vite_pos_api, hoặc POS giả)');
if (DAY_DU && fs.existsSync(path.join(GOC, 'www/pos_gia.txt'))) ok((doc('www/pos_goc.txt') || '').trim() === (doc('www/pos_gia.txt') || '').trim(), 'C1 (--day-du) www/pos_goc.txt = POS giả');

// ---- C3 — trang thử + kịch bản máy Mac
const tt = nap('cong_cu/trang_thu_cau_noi/thu.js') || {};
const coCap = (ds2) => !!V2 && Array.isArray(ds2) && V2.CAP.every(([p, h]) => ds2.some((c) => c[0] === p && c[1] === h));
ok(coCap(tt.CHO_PHEP) && Array.isArray(tt.NGHE) && V2.NGHE.every(([, h]) => tt.NGHE.includes(h)), 'C3 trang thử có mọi cặp v2 (9a, 9, 10, 11, 12, 14) + nghe registration / registrationError / pushNotificationActionPerformed');
ok(typeof tt.thay === 'function' && cap(tt.thay({ files: ['$KQ:27.uri'], x: 1 }, { 27: { uri: 'file:///c/t.json' } })) === '{"files":["file:///c/t.json"],"x":1}',
  'C3 trang thử nối lệnh: "$KQ:<id>.<trường>" → kết quả lệnh trước (uri writeFile → share)');
// thân hàm bash = từ "cau_noi_c() {" tới dòng "}" đầu tiên (không đếm ngoặc: chuỗi '^BAO {"mo":true' mở ngoặc không đóng)
const md = doc('ci/mac_dung.sh') || '', cn = (md.match(/^cau_noi_c\(\) \{\n[\s\S]*?\n\}\n/m) || [''])[0];
const L = (re) => re.test(cn);
ok(/node cong_cu\/cham_trang_thu\.js "\$KQC" "\$KQ\/ket_qua_cau_noi\.json" "\$LOGT" "\$KQ" \| tee -a "\$TT"/.test(cn), 'C3 lượt Mac: chấm bằng cong_cu/cham_trang_thu.js, ca ghi vào tom_tat');
{ // bộ chấm chạy thật trên kết quả giả: bản đúng → thoát 0; mỗi chỗ sai → thoát 1
  const t2 = fs.mkdtempSync(path.join(os.tmpdir(), 'ios5-cham-'));
  const DUNG = { 1: { cau_noi: 2 }, 20: { receive: 'prompt' }, 21: {}, 22: { loi: 'LOI_TAI', ma: '' }, 23: { loi: 'LOI_TAI', ma: 'KH_TOKEN_SAI' },
    24: { loi: 'LOI_TAI', ma: 'THE_VI_CHUA_CAI' }, 25: { loi: 'LOI_TAI', ma: '' }, 26: { da_mo: true }, 27: { uri: 'file:///c/tuquyduong-du-lieu-thu.json' }, 28: {} };
  const cham = (sua = {}, posLog = 'GET /api/kh/the-vi\n'.repeat(3), logApp = 'TQDKhung: thẻ Ví — POS trả 401\n') => {
    const kq = { ...DUNG, ...sua };
    fs.writeFileSync(path.join(t2, 'kq.jsonl'), Object.entries(kq).map(([id, v]) => JSON.stringify({ id: Number(id), kq: v })).join('\n') + '\n');
    fs.writeFileSync(path.join(t2, 'pos.log'), posLog); fs.writeFileSync(path.join(t2, 'log_trang_thu.txt'), logApp);
    for (const a of ['c9a_quyen.png', 'c9_dang_ky.png', 'c14_cai_dat.png', 'c12_chia_se.png']) fs.writeFileSync(path.join(t2, a), 'x');
    return spawnSync(process.execPath, [path.join(GOC, 'cong_cu/cham_trang_thu.js'), path.join(t2, 'kq.jsonl'), path.join(t2, 'ra.json'), path.join(t2, 'pos.log'), t2], { encoding: 'utf8' }).status;
  };
  try {
    ok(cham() === 0, 'C3 bộ chấm: kết quả đúng phiếu → ĐẠT');
    ok([{ 1: { cau_noi: 1 } }, { 23: { loi: 'LOI_TAI', ma: '' } }, { 24: { loi: 'HUY' } }, { 22: { loi: 'KHONG_HO_TRO' } }, { 26: { da_mo: false } }, { 27: {} }]
      .every((s) => cham(s) === 1) && cham({}, 'GET /api/kh/the-vi\n'.repeat(4)) === 1 && cham({}, undefined, 'Authorization: Bearer the-vi-thu') === 1,
    'C3 bộ chấm: cau_noi 1 / ma sai / KHONG_HO_TRO / không mở Cài đặt / không uri / địa chỉ đầy đủ LỌT tới POS / token trong nhật ký → HỎNG');
  } finally { fs.rmSync(t2, { recursive: true, force: true }); }
}
ok(L(/lenh \d+ PushNotifications checkPermissions/) && L(/lenh \d+ PushNotifications register\b/) && L(/PushNotifications\.registration/) && L(/lenh \d+ PushNotifications requestPermissions/),
  'C3 lượt Mac: 9a checkPermissions, 9 register + chờ registration / registrationError, requestPermissions');
ok(L(new RegExp(`TQDKhung themTheVi '\\{"duong_dan":"/api/kh/the-vi","token":"${TOKEN_THU}"\\}'`)) && L(/TQDKhung themTheVi '\{"duong_dan":"\/api\/kh\/the-vi","token":"sai"\}'/)
  && L(new RegExp(`TQDKhung themTheVi '\\{"duong_dan":"/api/kh/the-vi\\?loi=THE_VI_CHUA_CAI","token":"${TOKEN_THU}"\\}'`)) && L(/TQDKhung themTheVi '\{"duong_dan":"http/),
'C3 lượt Mac: 11 ba ca (đúng / token sai / chưa cài) + địa chỉ đầy đủ (bị từ chối)');
ok(L(/du=\$\(printf 'tqd%\.0s' \$\(seq 1 342\)\)/) && L(/lenh (\d+) Filesystem writeFile "\{\\"path\\":\\"tuquyduong-du-lieu-thu\.json\\",\\"data\\":\\"\$du\\",\\"directory\\":\\"CACHE\\",\\"encoding\\":\\"utf8\\"\}"/)
  && L(/Share share '\{"files":\["\$KQ:27\.uri"\]\}'/) && L(/lenh 27 Filesystem writeFile/)
  && L(/anh c12_chia_se\.png/), 'C3 lượt Mac: 12 lưu tuquyduong-du-lieu-thu.json ≥ 1 KB vào Cache → bảng Chia sẻ (chụp)');
ok(L(/TQDKhung moCaiDat/) && L(/anh c14_cai_dat\.png/), 'C3 lượt Mac: 14 mở Cài đặt (chụp)');
ok(/PlistBuddy -c "Add :NSAppTransportSecurity:NSAllowsLocalNetworking bool true" "\$APP_C\/Info\.plist"/.test(md) && !/NSAllowsLocalNetworking/.test(doc('ios/App/App/Info.plist') || ''),
  'C3 chỉ BẢN CHÉP trang thử cho gọi POS giả http://localhost (Info.plist kho không đổi)');
ok(/tao_goi_thu\.js www "\$TAM2\/w6" CAUNOI \$S6 1 3\b/.test(md), 'B1 lượt Mac D3: gói cau_noi 3 (> khung 2) không được nhận');

// ---- C2 — POS giả GET /api/kh/the-vi (chạy thật)
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ios5-'));
const goi = (cong, p, tk) => new Promise((r) => {
  const q = http.get({ host: '127.0.0.1', port: cong, path: p, headers: tk ? { authorization: 'Bearer ' + tk } : {} }, (res) => {
    const b = []; res.on('data', (c) => b.push(c)); res.on('end', () => r({ st: res.statusCode, ct: res.headers['content-type'] || '', b: Buffer.concat(b) }));
  }); q.on('error', () => r({ st: 0, ct: '', b: Buffer.alloc(0) })); q.setTimeout(5000, () => q.destroy());
});
const maJson = (x) => { try { return JSON.parse(x.b).code; } catch { return null; } };

(async () => {
  try {
    // ---- C5 — kiem_ban_nop.sh: App.entitlements có aps-environment (chạy thật trên App giả, bản chép script + tệp nó đọc)
    const kb = (entTep) => {
      const g = path.join(tam, 'kb' + Math.random().toString(36).slice(2));
      for (const p of ['ci/kiem_ban_nop.sh', 'ci/doc_plist.js', 'ios/App/App/TQDKhung.swift', 'goi_web.json', 'ci/goi_that.json']) {
        const s = doc(p); if (s != null) { fs.mkdirSync(path.dirname(path.join(g, p)), { recursive: true }); fs.writeFileSync(path.join(g, p), s); }
      }
      fs.mkdirSync(path.join(g, 'ios/App/App'), { recursive: true }); fs.writeFileSync(path.join(g, 'ios/App/App/App.entitlements'), entTep);
      fs.mkdirSync(path.join(g, 'App.app/public'), { recursive: true }); fs.writeFileSync(path.join(g, 'App.app/public/index.html'), '<!doctype html>');
      const r = spawnSync('bash', [path.join(g, 'ci/kiem_ban_nop.sh'), path.join(g, 'App.app')], { encoding: 'utf8', timeout: 60000 });
      return (String(r.stdout).split('\n').find((d) => /aps-environment/.test(d)) || '');
    };
    const E = (them) => `<?xml version="1.0" encoding="UTF-8"?>\n<plist version="1.0">\n<dict>\n\t<key>com.apple.developer.associated-domains</key>\n\t<array>\n\t\t<string>applinks:tuquyduong.com</string>\n\t</array>\n${them}</dict>\n</plist>\n`;
    const coAps = kb(E('\t<key>aps-environment</key>\n\t<string>production</string>\n')), khongAps = kb(E('')), dev = kb(E('\t<key>aps-environment</key>\n\t<string>development</string>\n'));
    ok(/^✓ /.test(coAps) && /^✗ /.test(khongAps) && /^✗ /.test(dev), `C5 kiem_ban_nop.sh: entitlement aps-environment = production → ✓; thiếu / development → ✗ ("${khongAps.slice(0, 70)}")`);

    // ---- C2 — POS giả
    const cong = 18790 + Math.floor(Math.random() * 200);
    const pos = spawn(process.execPath, [path.join(GOC, 'cong_cu/pos_gia.js'), String(cong)], { stdio: ['ignore', 'pipe', 'pipe'] });
    let log = ''; pos.stdout.on('data', (c) => { log += c; }); pos.stderr.on('data', (c) => { log += c; });
    for (let i = 0; i < 50 && !/POS giả http/.test(log); i++) await new Promise((r) => setTimeout(r, 100));
    const a = await goi(cong, '/api/kh/the-vi', TOKEN_THU), b = await goi(cong, '/api/kh/the-vi', 'sai'), c = await goi(cong, '/api/kh/the-vi');
    const d = await goi(cong, '/api/kh/the-vi?loi=THE_VI_CHUA_CAI', TOKEN_THU);
    pos.kill();
    ok(a.st === 200 && a.ct === 'application/vnd.apple.pkpass' && a.b.slice(0, 4).equals(Buffer.from([0x50, 0x4b, 3, 4])) && a.b.includes('pass.json') && a.b.includes('"passTypeIdentifier"'),
      `C2 POS giả: token đúng → 200 application/vnd.apple.pkpass, tệp ZIP mẫu có pass.json (không ký) (${a.st} ${a.ct})`);
    ok(b.st === 401 && maJson(b) === 'KH_TOKEN_SAI' && c.st === 401 && maJson(c) === 'KH_TOKEN_SAI', `C2 POS giả: token sai / thiếu → 401 { code: "KH_TOKEN_SAI" } (${b.st}, ${c.st})`);
    ok(d.st === 503 && maJson(d) === 'THE_VI_CHUA_CAI', `C2 POS giả: ?loi=THE_VI_CHUA_CAI → 503 { code: "THE_VI_CHUA_CAI" } (${d.st})`);
    ok(/GET \/api\/kh\/the-vi/.test(log) && !log.includes(TOKEN_THU), 'C2 nhật ký POS giả không in token');
  } finally { fs.rmSync(tam, { recursive: true, force: true }); }
  console.log(`${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
