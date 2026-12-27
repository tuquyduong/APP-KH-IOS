#!/usr/bin/env node
// IOS-6 D1 — bỏ plugin Filesystem + Share, khung tự `luuTep` (A1–A4), `xinDanhGia` (B1–B2), gói thử "không báo" chặn goiSanSang của App web (C1),
// nhật ký có mốc giờ (C2), MỘT hằng hạn chờ + bộ chấm MỌI id (C3), ảnh từng lệnh khác băm (C4).
// node cong_cu/thu_IOS6.js [thư_mục_gốc]  (mặc định: thư mục đang đứng). Dòng cuối "n đạt · m hỏng".
// Swift không dịch được trên Linux → đọc mã đã bỏ chú thích (cong_cu/doc_swift.js) + chạy thật bằng JS: mẫu tên tệp lấy NGUYÊN từ Swift, đoạn tiêm của
// tao_goi_thu.js (vm, Capacitor giả), bộ chấm Mac (kết quả giả), bộ kiểm (bản chép). Chạy thật trên iPhone ảo ở lượt Mac.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const { spawnSync, spawn } = require('child_process');
const http = require('http');
const GOC = path.resolve(process.argv.slice(2).find((a) => !a.startsWith('--')) || '.');
let dat = 0, hong = 0;
const ok = (dk, ten) => { if (dk) { dat++; console.log('✓ ' + ten); } else { hong++; console.log('✗ ' + ten); } };
const doc = (p) => { try { return fs.readFileSync(path.join(GOC, p), 'utf8'); } catch { return null; } };
const json = (p) => { try { return JSON.parse(doc(p)); } catch { return null; } };
const nap = (p) => { try { return require(path.join(GOC, p)); } catch { return null; } };
const bam = (b) => crypto.createHash('sha256').update(b).digest('hex');
const bamTep = (p) => { try { return bam(fs.readFileSync(path.join(GOC, p))); } catch { return ''; } };
const cap = JSON.stringify;
const DS = nap('cong_cu/doc_swift.js') || { boCT: (s) => s, than: () => '', gon: (s) => s };
const { boCT, than, gon } = DS;
const tamGoc = fs.mkdtempSync(path.join(os.tmpdir(), 'ios6-'));

// ---- A1 — bỏ 2 gói: package.json, lockfile, Package.swift (cap sync), script cài, bộ kiểm
const MONG = { '@capacitor/app': '8.1.2', '@capacitor/app-launcher': '8.0.1', '@capacitor/cli': '8.6.3', '@capacitor/core': '8.6.3', '@capacitor/geolocation': '8.2.6',
  '@capacitor/ios': '8.6.3', '@capacitor/local-notifications': '8.3.1', '@capacitor/push-notifications': '8.1.3' };
const BO = ['@capacitor/filesystem', '@capacitor/share'];
const pk = json('package.json') || {};
const dep = pk.dependencies || {};
ok(cap(Object.keys(dep).sort()) === cap(Object.keys(MONG).sort()) && Object.entries(MONG).every(([t, v]) => dep[t] === v) && !pk.devDependencies,
  'A1 package.json ĐÚNG 8 gói ghim số (bỏ @capacitor/filesystem, @capacitor/share)');
const lockTxt = doc('package-lock.json') || '';
const lk = (json('package-lock.json') || {}).packages || {};
ok(!!lk[''] && BO.every((t) => !lk['node_modules/' + t]) && cap(Object.keys(lk[''].dependencies || {}).sort()) === cap(Object.keys(MONG).sort())
  && Object.entries(MONG).every(([t, v]) => (lk['node_modules/' + t] || {}).version === v) && !/@capacitor\/(filesystem|share)\b/.test(lockTxt),
'A1 package-lock.json: đúng 8 gói cùng số, không còn filesystem / share');
const canSyn = Object.entries(lk).filter(([, v]) => v && v.dependencies && v.dependencies['@capacitor/synapse']).map(([k]) => k);
ok(cap(canSyn) === '["node_modules/@capacitor/geolocation"]', `A1 @capacitor/synapse chỉ còn do geolocation 8.2.6 đòi (không mất theo filesystem — Phát hiện) (${canSyn.join(', ')})`);
const spm = boCT(doc('ios/App/CapApp-SPM/Package.swift') || '');
const PL = ['CapacitorApp', 'CapacitorAppLauncher', 'CapacitorGeolocation', 'CapacitorLocalNotifications', 'CapacitorPushNotifications'];
const goiSpm = [...spm.matchAll(/\.package\(name: "(\w+)", path: "\.\.\/\.\.\/\.\.\/node_modules\/@capacitor\/[a-z-]+"\)/g)].map((m) => m[1]);
const spSpm = [...spm.matchAll(/\.product\(name: "(\w+)", package: "[\w-]+"\)/g)].map((m) => m[1]);
ok(cap(goiSpm) === cap(PL) && cap(spSpm) === cap(['Capacitor', 'Cordova'].concat(PL)) && !/Filesystem|Share/.test(spm),
  'A1 npx cap sync ios: CapApp-SPM/Package.swift ĐÚNG 5 plugin, không Filesystem / Share');
const cai = doc('ci/cai_capacitor.sh') || '';
ok(cap([...cai.matchAll(/(@capacitor\/[a-z-]+)@(\d+\.\d+\.\d+)/g)].map((m) => m[1] + '@' + m[2]).sort()) === cap(Object.entries(MONG).map(([t, v]) => t + '@' + v).sort())
  && !/filesystem|share/i.test(cai.split('\n').filter((d) => !d.startsWith('#')).join('\n')), 'A1 ci/cai_capacitor.sh cài ĐÚNG 8 gói ghim số');
const kiem = (thuMuc) => spawnSync(process.execPath, [path.join(thuMuc, 'kiem_tra_truoc_khi_giao.js'), '--khong-thu'], { cwd: thuMuc, encoding: 'utf8', timeout: 120000 }).stdout || '';
const bk = kiem(GOC);
ok(/^✓ K-PLUGIN đúng 8 gói/m.test(bk) && /^✓ K-PLUGIN cấm @capacitor\/filesystem, @capacitor\/share/m.test(bk) && /^✓ K-RIENGTU/m.test(bk),
  'A1/A3 bộ kiểm: "K-PLUGIN đúng 8 gói", "K-PLUGIN cấm …" và K-RIENGTU (10 loại dữ liệu) có và đạt');
{ // bộ kiểm chạy thật trên bản chép: thêm lại filesystem vào package.json / share vào lockfile → dòng "cấm" ĐỎ
  const t = path.join(tamGoc, 'kiem');
  for (const p of ['kiem_tra_truoc_khi_giao.js', 'capacitor.config.json', 'package.json', 'package-lock.json', 'thiet_ke/HOP_DONG_CAU_NOI_IOS.md', 'cong_cu/hop_dong_v2.js', 'ci/doc_plist.js']) {
    const s = doc(p); if (s != null) { fs.mkdirSync(path.dirname(path.join(t, p)), { recursive: true }); fs.writeFileSync(path.join(t, p), s); }
  }
  fs.writeFileSync(path.join(t, 'package.json'), cap({ dependencies: Object.assign({}, dep, { '@capacitor/filesystem': '8.1.6' }) }));
  const r1 = kiem(t);
  fs.writeFileSync(path.join(t, 'package.json'), doc('package.json') || '{}');
  fs.writeFileSync(path.join(t, 'package-lock.json'), lockTxt.replace('"packages": {', '"packages": {\n    "node_modules/@capacitor/share": { "version": "8.0.3" },'));
  const r2 = kiem(t);
  ok(/^✗ K-PLUGIN cấm/m.test(r1) && /^✗ K-PLUGIN đúng 8 gói/m.test(r1) && /^✗ K-PLUGIN cấm/m.test(r2),
    'A1 bộ kiểm chạy thật (bản chép): thêm lại filesystem vào package.json / share vào lockfile → "K-PLUGIN cấm" ĐỎ');
}

// ---- A2 — TQDKhung.luuTep({ ten, noi_dung }) (hợp đồng hàm 12)
const swC = boCT(doc('ios/App/App/TQDKhung.swift') || '');
const pm = (swC.match(/pluginMethods: \[CAPPluginMethod\] = \[([\s\S]*?)\]/) || ['', ''])[1];
const dangKy = (f) => pm.includes(`CAPPluginMethod(name: "${f}", returnType: CAPPluginReturnPromise)`) && new RegExp(`@objc func ${f}\\(_ call: CAPPluginCall\\)`).test(swC);
ok(dangKy('luuTep') && dangKy('xinDanhGia') && ['thongTin', 'goiSanSang', 'themTheVi', 'moCaiDat'].every(dangKy),
  'A2/B1 TQDKhung đăng ký + có hàm luuTep (12), xinDanhGia (15); giữ thongTin, goiSanSang, themTheVi, moCaiDat');
ok(!/\.reject\(/.test(swC), 'A2/B1 mọi lỗi trả bằng resolve — không call.reject trong TQDKhung');
const tLT = than(swC, '@objc func luuTep(');
const gs = [...tLT.matchAll(/call\.get\w+\("([^"]*)"\)/g)].map((m) => m[1]);
const dungCall = [...tLT.matchAll(/\bcall\s*(\.\s*\w+|\[)/g)].map((m) => m[1].replace(/\s/g, ''));
ok(cap(gs) === '["ten","noi_dung"]' && dungCall.every((x) => x === '.getString' || x === '.resolve'), 'A2 luuTep chỉ đọc ten + noi_dung (getString), chỉ resolve');
const mauDs = [...swC.matchAll(/\bstatic let MAU_TEN_TEP\b[^\n]*/g)].map((m) => m[0].trim());
const MT = mauDs.length === 1 && mauDs[0] === 'static let MAU_TEN_TEP = #"^[A-Za-z0-9_-][A-Za-z0-9._-]{0,79}\\.json$"#';
let reTen = null; try { reTen = MT ? new RegExp(/#"(.*)"#/.exec(mauDs[0])[1]) : null; } catch {}
const G_LT = `guard let self, self.trangCuaKhung(), self.choTep == nil, let man = self.bridge?.viewController, man.presentedViewController == nil,
                  TQDKhung.khop(ten, TQDKhung.MAU_TEN_TEP), let du = noiDung?.data(using: .utf8), du.count <= TQDKhung.CO_TEP_TOI_DA else { return call.resolve(["loi": "LOI"]) }`;
const gLT = gon(tLT).includes(gon(G_LT));
// khop() của khung so TRỌN chuỗi — như ^…$ không cờ m của JS; /ra-soat vòng 1 lỗi 3 (P1): đọc NGUYÊN thân khop, một chỗ khai (swC đã bỏ chú thích)
const KHOP = 'static func khop(_ s: String, _ mau: String) -> Bool { s.range(of: mau, options: .regularExpression) == s.startIndex..<s.endIndex }';
const khopDung = (swC.match(/\bstatic func khop\b[^\n]*/g) || []).map((d) => d.trim()).join('|') === KHOP;
const tenDung = (s) => !!reTen && gLT && khopDung && reTen.test(s);
const NHAN = ['a.json', 'tuquyduong-du-lieu-2026-12-09.json', '_x.json', 'A' + 'b'.repeat(79) + '.json', 'a..json', '0.json'];
const LOAI = ['../x.json', '.x.json', 'a/b.json', '/a.json', 'a.txt', 'a.json\n', 'A' + 'b'.repeat(80) + '.json', '', '.json', 'a b.json', 'tệp.json', 'a.JSON', '..json', 'a.json/..'];
ok(NHAN.every(tenDung), 'A2 tên tệp hợp lệ được nhận (mẫu NGUYÊN chữ phiếu, chạy thật): ' + NHAN.slice(0, 2).join(', ') + ', 80 ký tự, …');
ok(MT && gLT && khopDung && !LOAI.some(tenDung),'A2 tên có "/", ".." / "." đầu, không .json, > 80 ký tự, dấu cách, chữ có dấu, xuống dòng → LOI');
ok(gLT && (swC.match(/\bstatic let CO_TEP_TOI_DA\b[^\n]*/g) || []).map((d) => d.trim()).join('|') === 'static let CO_TEP_TOI_DA = 2 * 1024 * 1024', // swC đã bỏ chú thích
  'A2 noi_dung là chuỗi, đếm BYTE UTF-8 ≤ 2 MB (2 097 152); trang lạ / đang chia sẻ / có màn khác che → LOI (một guard trước khi ghi)');
const xoa = 'static func xoaTepTam() { try? FileManager.default.removeItem(at: thuMucChiaSe) }';
ok(swC.includes('static var thuMucChiaSe: URL { FileManager.default.temporaryDirectory.appendingPathComponent("tqd_chia_se", isDirectory: true) }') && swC.includes(xoa)
  && (swC.match(/tqd_chia_se/g) || []).length === 1 && !/NoCloud|libraryDirectory|noCloud|documentDirectory/.test(tLT),
'A2 tệp tạm ở temporaryDirectory/tqd_chia_se (KHÔNG Library/NoCloud — chỗ gói tự cập nhật)');
const iXoa = tLT.indexOf('TQDKhung.xoaTepTam()'), iTao = tLT.indexOf('createDirectory(at: TQDKhung.thuMucChiaSe'), iGhi = tLT.indexOf('du.write(to: tep)');
ok(iXoa > 0 && iXoa < iTao && iTao < iGhi && tLT.includes('let tep = TQDKhung.thuMucChiaSe.appendingPathComponent(ten)')
  && /\(try\? du\.write\(to: tep\)\) != nil else \{ TQDKhung\.xoaTepTam\(\); return call\.resolve\(\["loi": "LOI"\]\) \}/.test(tLT),
'A2 mỗi lần: xoá thư mục tạm cũ → tạo mới → ghi <ten>; ghi hỏng → xoá + LOI');
// /ra-soat vòng 1 lỗi 3 (P9): tệp sót khi App bị tắt lúc bảng còn mở → khung xoá NGAY đầu capacitorDidLoad (trước khi trang nạp)
const tDL = than(swC, 'override func capacitorDidLoad()');
ok(/^override func capacitorDidLoad\(\) \{\s*TQDKhung\.xoaTepTam\(\)[ \t]*\n/.test(tDL) && (swC.match(/TQDKhung\.xoaTepTam\(\)/g) || []).length === 4,
  'A2 mở App: lệnh ĐẦU của capacitorDidLoad xoá tệp tạm sót (xoaTepTam gọi đúng 4 chỗ: mở App, trước khi ghi, ghi hỏng, bảng đóng)');
const tXong = than(tLT, 'vc.completionWithItemsHandler');
ok(tLT.includes('let vc = UIActivityViewController(activityItems: [tep], applicationActivities: nil)') && tLT.includes('vc.popoverPresentationController?.sourceView = man.view')
  && tLT.indexOf('self.choTep = call') > 0 && tLT.indexOf('self.choTep = call') < tLT.indexOf('man.present(vc, animated: true)'),
'A2 mở UIActivityViewController với URL tệp trên màn khung (popover sourceView cho iPad); giữ chỗ choTep TRƯỚC khi mở bảng');
// IOS-7: hàm báo bỏ qua khi khách huỷ một lựa chọn bên trong mà bảng còn mở (chi tiết từng vế: thu_IOS7); có lỗi → LOI
ok(gon(tXong) === gon(`vc.completionWithItemsHandler = { [weak self, weak vc] loai, xong, _, loi in
                if loai != nil && !xong && vc?.presentingViewController != nil { return }
                TQDKhung.xoaTepTam()
                guard self?.choTep === call else { return }
                self?.choTep = nil
                call.resolve(xong ? ["da_chia_se": true] : loi != nil ? ["loi": "LOI"] : ["loi": "HUY"])
            }`), 'A2 bảng đóng: xoá tệp tạm; completed → { da_chia_se: true }, lỗi → LOI, không → HUY; trả một lần, nhả chỗ (IOS-7: bảng còn mở → bỏ qua; IOS-9 C1: kể cả khi có lỗi)');

// ---- A3 — PrivacyInfo: bỏ FileTimestamp khi không mã nào còn dùng API ngày tệp
const BAM_PRIVACY_MOI = '70cdc417c333427cc6ad8befaaa67eb3b8e8def09073930d2c555bc4ed5769c0'; // = bản 355d718 bỏ đúng mục FileTimestamp, <array/>
ok(bamTep('ios/App/App/PrivacyInfo.xcprivacy') === BAM_PRIVACY_MOI, 'A3/B2 PrivacyInfo = bản gốc chỉ bỏ mục FileTimestamp / C617.1 (NSPrivacyAccessedAPITypes rỗng, 10 loại dữ liệu giữ nguyên)');
const API_NGAY = /\b(creationDate|modificationDate|contentModificationDate|attributesOfItem|creationDateKey|contentModificationDateKey|fileModificationDate|NSFileModificationDate|NSFileCreationDate|getattrlist|fstat|lstat)\b|\bstat\s*\(/;
const quet = (d) => { const r = []; const di = (p) => { let es = []; try { es = fs.readdirSync(p, { withFileTypes: true }); } catch {}
  for (const e of es) { const f = path.join(p, e.name); if (e.isDirectory()) { if (e.name !== 'public') di(f); } else if (/\.(swift|m|mm|h|c)$/.test(e.name) && API_NGAY.test(fs.readFileSync(f, 'utf8'))) r.push(path.relative(GOC, f)); } };
di(d); return r; };
const coNgay = Object.keys(dep).filter((t) => t.startsWith('@capacitor/')).flatMap((t) => quet(path.join(GOC, 'node_modules', t))).concat(quet(path.join(GOC, 'ios/App/App')));
ok(fs.existsSync(path.join(GOC, 'node_modules/@capacitor/ios/Capacitor')) && Object.keys(dep).length > 0 && coNgay.length === 0,
  'A3 quét lúc chạy: không mã Swift / ObjC nào của App + plugin còn lại dùng API ngày tệp' + (coNgay.length ? ' — có: ' + coNgay.slice(0, 3).join(', ') : ''));

// ---- A4 — không còn dấu vết 2 plugin; trang thử + hợp đồng máy đọc đổi theo
const tepIos = spawnSync('git', ['ls-files', 'ios'], { cwd: GOC, encoding: 'utf8' }).stdout.split('\n').filter(Boolean);
const coDau = tepIos.filter((p) => /FilesystemPlugin|SharePlugin/.test(doc(p) || ''));
ok(tepIos.length > 20 && coDau.length === 0, 'A4 không tệp nào dưới ios/ (theo dõi) còn chữ FilesystemPlugin / SharePlugin' + (coDau.length ? ' — ' + coDau.join(', ') : ''));
const capSinh = doc('ios/App/App/capacitor.config.json'); // cap sync sinh (không theo dõi) — có thì xét
ok(capSinh == null || !/FilesystemPlugin|SharePlugin/.test(capSinh), 'A4 ios/App/App/capacitor.config.json (cap sync sinh, nếu có): packageClassList không còn FilesystemPlugin / SharePlugin');
ok(BO.every((t) => !fs.existsSync(path.join(GOC, 'node_modules', t))) && fs.existsSync(path.join(GOC, 'node_modules/@capacitor/core')), 'A4 node_modules (sau npm ci) không có 2 gói đã bỏ');
const V2 = nap('cong_cu/hop_dong_v2.js') || {};
const capV2 = (V2.CAP || []).map((c) => c.join('.'));
ok(capV2.includes('TQDKhung.luuTep') && capV2.includes('TQDKhung.xinDanhGia') && !capV2.some((c) => /^(Filesystem|Share)\./.test(c)) && cap(Object.keys(V2.GOI_NPM || {})) === '["PushNotifications"]',
  'A2/B1 hợp đồng v2 máy đọc: hàm 12 = TQDKhung.luuTep, hàm 15 = TQDKhung.xinDanhGia; gói npm v2 chỉ còn push-notifications');
const ttSrc = doc('cong_cu/trang_thu_cau_noi/thu.js') || '';
const tt = nap('cong_cu/trang_thu_cau_noi/thu.js') || {};
const cp = (tt.CHO_PHEP || []).map((c) => c.join('.'));
ok(cp.includes('TQDKhung.luuTep') && cp.includes('TQDKhung.xinDanhGia') && !cp.some((c) => /^(Filesystem|Share)\./.test(c)) && !/Filesystem|\bShare\b|\$KQ/.test(ttSrc),
  'A4 trang thử: bỏ Filesystem / Share (và nối lệnh $KQ), thêm TQDKhung.luuTep + xinDanhGia');
const md = doc('ci/mac_dung.sh') || '';
const cn = (md.match(/^cau_noi_c\(\) \{\n[\s\S]*?\n\}\n/m) || [''])[0], qm = (md.match(/^quet_mat\(\) \{\n[\s\S]*?\n\}\n/m) || [''])[0]; // FACEID-3: lệnh 70–76 ở quet_mat, cau_noi_c gọi
ok(cn.includes(`lenh 27 TQDKhung luuTep '{"ten":"../x.json","noi_dung":"{}"}'`)
  && cn.includes(`node -e 'process.stdout.write(JSON.stringify({id:28,p:"TQDKhung",h:"luuTep",a:{ten:"qua-co.json",noi_dung:"x".repeat(2 * 1024 * 1024 + 1)}}))' > "$LENH"; cho_ket 28 TQDKhung luuTep`)
  && cn.includes('lenh 30 TQDKhung luuTep "{\\"ten\\":\\"tuquyduong-du-lieu-thu.json\\",\\"noi_dung\\":\\"$du\\"}"; anh c12_chia_se.png')
  && cn.includes(`node -e 'process.stdout.write(JSON.stringify({id:32,p:"TQDKhung",h:"luuTep",a:{ten:"tieng-viet.json",noi_dung:"ệ".repeat(700000)}}))' > "$LENH"; cho_ket 32 TQDKhung luuTep`)
  && /ls "\$\(xcrun simctl get_app_container "\$UDID" "\$APP_ID" data\)\/tmp\/tqd_chia_se"/.test(cn) && /CA_TMP/.test(cn)
  // /ra-soat vòng 1 lỗi 3 (P7, P8): hai ca tệp tạm phải làm lượt HỎNG thật — so NGUYÊN dòng, không chỉ dò chữ CA_TMP
  && cn.includes(`[ "$tmp" = "tuquyduong-du-lieu-thu.json " ] || { ghi "- ✗ V2 12 tệp tạm không nằm ĐÚNG ở tmp/tqd_chia_se"; HONG=1; }`)
  && cn.includes(`[ -z "$tmp" ] || { ghi "- ✗ V2 12 tệp tạm sót sau khi mở lại"; HONG=1; }`)
  && !/Filesystem writeFile|Share share/.test(md), 'A2/A4 lượt Mac: luuTep tên "../x.json" → LOI, 2 MB + 1 byte → LOI, 700 000 "ệ" (2,1 MB byte UTF-8) → LOI, hợp lệ ~1 KB → bảng Chia sẻ (ảnh c12) + tệp nằm ở tmp/tqd_chia_se');
ok(/SourcePackages\/checkouts/.test(md) && /ion-ios-filesystem/.test(md) && md.includes("grep -q 'FilesystemPlugin\\|SharePlugin' ios/App/App/capacitor.config.json"),
  'A1/A4 lượt Mac: ghi gói Swift đã tải (không ion-ios-filesystem) + packageClassList do cap sync sinh không FilesystemPlugin / SharePlugin');

// ---- B1 / B2 — xinDanhGia
const tDG = than(swC, '@objc func xinDanhGia(');
ok(/^import StoreKit$/m.test(swC) && gon(tDG) === gon(`@objc func xinDanhGia(_ call: CAPPluginCall) {
        Task { @MainActor in
            guard let canh = UIApplication.shared.connectedScenes.compactMap({ $0 as? UIWindowScene }).first(where: { $0.activationState == .foregroundActive })
            else { return call.resolve(["ok": false, "ly_do": "KHONG_CO_CANH"]) }
            if #available(iOS 16.0, *) { AppStore.requestReview(in: canh) } else { SKStoreReviewController.requestReview(in: canh) }
            call.resolve(["ok": true])
        }
    }`), 'B1 xinDanhGia đúng NGUYÊN: luồng chính, cảnh foregroundActive, iOS 16+ AppStore.requestReview(in:) / 15 SKStoreReviewController; không cảnh → KHONG_CO_CANH; không hẹn, không lưu');
const dich = [...(doc('ios/App/App.xcodeproj/project.pbxproj') || '').matchAll(/IPHONEOS_DEPLOYMENT_TARGET = ([^;]+);/g)].map((m) => m[1]);
ok(dich.length > 0 && dich.every((d) => d === '15.0'), `B1 mục tiêu dựng iOS 15.0 (nhánh SKStoreReviewController còn cần) (${[...new Set(dich)].join(', ')})`);
ok(bamTep('ios/App/App/Info.plist') === 'ada3915708033086a8189ff72323a69eeb1b3715f2b4f700481d56da03768453' // IOS-9 A1: + câu micro (thu_IOS9); FACEID-3: + đúng khoá NSFaceIDUsageDescription (thu_FACEID1 A6)
  && bamTep('ios/App/App/App.entitlements') === '6f1b500bfaeda7ce675c905c72d7102d0b91b59b52bc7767999868fa9e0699c4', // IOS-FACEID 25.12: + đúng dòng webcredentials:tuquyduong.com (thu_IOS1 B5 / IOS4 A6 / IOS5 A3)
'B2 Info.plist (bản IOS-9: + câu micro, FACEID-3: + câu Face ID) + App.entitlements trùng byte (hàm 12, 15 không thêm quyền / khoá nào)');
ok(cn.includes('lenh 31 TQDKhung xinDanhGia; sleep 2; anh c15_danh_gia.png') && cn.indexOf('lenh 31 ') < cn.indexOf('lenh 6 ') && cn.indexOf('lenh 31 ') < cn.indexOf('lenh 16 '),
  'B2 lượt Mac: xinDanhGia (ảnh c15) chạy TRƯỚC các hộp hỏi quyền (hộp hệ thống làm cảnh không foregroundActive)');

// ---- C2 — nhật ký có mốc giờ; KHÔNG đổi 10 giây, KHÔNG đổi luật quay về
const HET_GIO_GOC = `func hetGio() {
        guard TQDKhung.dangThu else { return }
        if UIApplication.shared.applicationState != .active { NSLog("TQDKhung: hết 10 giây khi App không ở trước mặt — chờ quay lại"); return }
        TQDKhung.dangThu = false
        let t = TQDGoi.khiHetGio(TQDGoi.docTT())
        TQDGoi.ghiTT(t)
        let ve = t.tot.flatMap { TQDGoi.coGoi($0) ? $0 : nil }
        TQDKhung.dangChay = ve
        NSLog("TQDKhung: gói thử không báo sẵn sàng trong 10 giây — về gói %@", ve ?? "gốc")
        guard let thuMuc = ve.map({ TQDGoi.thuMucGoi.appendingPathComponent($0) }) ?? Bundle.main.url(forResource: "public", withExtension: nil) else { return }
        TQDKhung.thuMucChoPhep = thuMuc.standardizedFileURL.path
        setServerBasePath(path: thuMuc.path)
    }`;
ok((swC.match(/\bstatic let CHO_SAN_SANG\b[^\n]*/g) || []).join('|') === 'static let CHO_SAN_SANG: TimeInterval = 10' && gon(than(swC, 'func hetGio(')) === gon(HET_GIO_GOC),
  'C2 không đổi 10 giây (CHO_SAN_SANG) và không đổi luật quay về (thân hetGio trùng gốc)');
ok(['NSLog("TQDKhung: trang bắt đầu nạp")', 'NSLog("TQDKhung: trang nạp xong")', 'NSLog("TQDKhung: nhận goiSanSang%@", TQDKhung.dangThu ? " (đang thử)" : "")'].every((s) => swC.includes(s))
  && /quanSatNap = webView\?\.observe\(\\\.isLoading, options: \[\.new\]\)/.test(swC),
'C2 khung ghi nhật ký có giờ: trang bắt đầu nạp / nạp xong (KVO isLoading), nhận goiSanSang');

// ---- C1 (+C2 trang) — chạy THẬT đoạn tiêm của tao_goi_thu.js (vm, Capacitor giả), rồi "App web" gọi Plugins.TQDKhung.goiSanSang() như bản dựng abb7168
const wGia = path.join(tamGoc, 'www');
fs.mkdirSync(wGia, { recursive: true });
fs.writeFileSync(path.join(wGia, 'index.html'), '<!doctype html><html><head><title>x</title></head><body></body></html>');
const taoGoi = (che) => spawnSync(process.execPath, [path.join(GOC, 'cong_cu/tao_goi_thu.js'), wGia, path.join(tamGoc, 'ra_' + che), 'THU', '1'.repeat(40), che], { encoding: 'utf8' });
const chayDoan = async (che) => {
  const r = taoGoi(che);
  const h = r.status === 0 ? fs.readFileSync(path.join(tamGoc, 'ra_' + che, 'index.html'), 'utf8') : '';
  const s = (/<head><script>([\s\S]*?)<\/script>/.exec(h) || [])[1];
  if (!s) return { loi: 'không có đoạn tiêm' };
  const toi = [], bao = [], hen = [];
  const T = { goiSanSang: () => { toi.push(1); return Promise.resolve({}); }, thongTin: () => Promise.resolve({ ma_goi_web: '1'.repeat(40) }), addListener: () => {} };
  const w = { Capacitor: { Plugins: { TQDKhung: T }, nativePromise: () => Promise.resolve({}) }, addEventListener: () => {} };
  const ctx = { window: w, document: { addEventListener: () => {}, createElement: () => ({ style: {} }), body: { appendChild: () => {} } },
    console: { error: () => {}, log: () => {}, warn: () => {} }, fetch: (u, o) => { try { bao.push(JSON.parse(o.body)); } catch {} return Promise.resolve(); },
    setTimeout: (f) => { hen.push(f); return 0; }, sessionStorage: { getItem: () => '1', setItem: () => {} }, Promise, JSON, String, Date, Number };
  try { vm.runInNewContext(s, ctx, { timeout: 2000 }); } catch (e) { return { loi: String(e) }; }
  for (let i = 0; i < 3; i++) { hen.splice(0).forEach((f) => f()); await new Promise((x) => setImmediate(x)); } // hẹn 1,5 s của gói `1`
  const tuGoi = toi.length;
  w.Capacitor.Plugins.TQDKhung.goiSanSang(); // lời gọi của App web (QM trong www/assets/index-*.js)
  await new Promise((x) => setImmediate(x));
  return { tuGoi, appToi: toi.length - tuGoi, bao };
};

// ---- C3 / C4 — hằng hạn chờ, bộ chấm Mac chạy thật
const HAN = tt.HAN_CHO_S;
ok(Number.isInteger(HAN) && HAN >= 50 && ttSrc.includes("setTimeout(() => j({ message: 'TREO_' + HAN_CHO_S + 'S' }), HAN_CHO_S * 1000)") && (ttSrc.match(/TREO_/g) || []).length === 1,
  `C3 trang thử: MỘT hằng HAN_CHO_S (${HAN}) ≥ 50 s, lệnh treo quá HAN_CHO_S giây → TREO_<HAN>S`);
const tCho = than(md, 'cho_ket() {');
ok(md.includes(`HAN=$(node -p "require('./cong_cu/trang_thu_cau_noi/thu.js').HAN_CHO_S"); CHO=$((HAN + 10))`) && tCho.includes('"$CHO"') && tCho.includes('KHONG_TRA_LOI_${CHO}S')
  && !/\d/.test(tCho.replace(/\$1|\$2|\$3|cut -c5-|grep -m1|" 0 "/g, '')), 'C3 ci/mac_dung.sh đọc HAN_CHO_S từ thu.js, mọi lệnh chờ CHO = HAN + 10 (không số riêng trong cho_ket)');
const cnq = /\n  quet_mat\n/.test(cn) ? cn + qm : cn; // FACEID-3
const seg = cnq.split(/\n|;|&&|\|\|/).map((s) => s.replace(/ #.*$/, '').trim()).filter((s) => /^(lenh|cho_ket) /.test(s));
const segLa = seg.filter((s) => !(/^lenh \d+ \w+ \w+( '[^']*'| "(?:[^"\\]|\\.)*")?$/.test(s) || /^cho_ket \d+ \w+ \w+$/.test(s)));
ok(seg.length >= 25 && segLa.length === 0, `C3 cau_noi_c: không lệnh nào tự đặt số chờ riêng (${seg.length} lệnh)` + (segLa.length ? ' — lạ: ' + segLa.slice(0, 2).join(' | ') : ''));
const idPhat = [...new Set([...cnq.matchAll(/\b(?:lenh|cho_ket) (\d+) /g), ...cnq.matchAll(/\{"id":(\d+),/g), ...cnq.matchAll(/\{id:(\d+),/g)].map((m) => Number(m[1])))].sort((a, b) => a - b);
const CT = nap('cong_cu/cham_trang_thu.js') || {};
const idCham = (Array.isArray(CT.ID) ? CT.ID : []).map(Number).sort((a, b) => a - b);
ok(idPhat.length >= 28 && cap(idPhat) === cap(idCham) && [6, 16, 29, 27, 28, 30, 31, 32].every((i) => idCham.includes(i)),
  `C3 bộ chấm chấm MỌI id trang thử nhận trên Mac (${idPhat.length} phát · ${idCham.length} chấm, gồm 6, 16, 29)`);
ok(/if \(moi\) e\.textContent = '';/.test(ttSrc) && ttSrc.includes("ghi('#' + l.id + ' ' + ten, true)"), 'C4 trang thử: mỗi lệnh mới XOÁ nhật ký trên màn (ảnh chỉ có lệnh vừa chạy)');

const ANH = { 20: 'c9a_quyen.png', 21: 'c9_dang_ky.png', 22: 'c11_dung.png', 23: 'c11_token_sai.png', 24: 'c11_chua_cai.png', 26: 'c14_cai_dat.png', 30: 'c12_chia_se.png', 31: 'c15_danh_gia.png' };
const TREO = { loi: { message: 'TREO_' + HAN + 'S', code: null } };
const DUNG = { 1: { kq: { cau_noi: 4, passkey: true } }, 2: { kq: {} }, 3: { kq: {} }, 4: { kq: { display: 'prompt' } }, 5: { kq: { notifications: [] } }, 7: { kq: null },
  8: { kq: { location: 'prompt' } }, 9: { kq: { location: 'granted' } }, 10: { kq: { location: 'granted' } }, 11: { kq: { coords: { latitude: 21.0285, longitude: 105.8542 } } },
  12: { kq: { completed: true } }, 13: { kq: { completed: false } }, 14: { kq: { location: 'denied' } }, 15: { loi: { message: 'Location permission request was denied.' } },
  20: { kq: { receive: 'prompt' } }, 21: { kq: null }, 22: { kq: { loi: 'LOI_TAI', ma: '' } }, 23: { kq: { loi: 'LOI_TAI', ma: 'KH_TOKEN_SAI' } },
  24: { kq: { loi: 'LOI_TAI', ma: 'THE_VI_CHUA_CAI' } }, 25: { kq: { loi: 'LOI_TAI', ma: '' } }, 26: { kq: { da_mo: true } }, 27: { kq: { loi: 'LOI' } }, 28: { kq: { loi: 'LOI' } }, 32: { kq: { loi: 'LOI' } },
  30: TREO, 31: { kq: { ok: true } }, 6: TREO, 16: TREO, 29: { kq: { receive: 'denied' } },
  // IOS-9 hàm 16 / 17 + hàm 4 có sound
  40: { kq: { am_thanh: 'tqd_tieng_d3a.caf', giay: 4.9 } }, 41: { kq: { am_thanh: 'tqd_tieng_d3b.caf', giay: 29 } }, 42: { kq: { loi: 'LOI' } }, 43: { kq: { loi: 'KHONG_HO_TRO' } },
  44: { kq: { loi: 'LOI' } }, 45: { kq: { loi: 'LOI' } }, 46: { kq: { am_thanh: 'tqd_tieng_d3a.caf', giay: 4.9 } }, 47: { kq: { da_xoa: 1 } }, 48: { kq: { da_xoa: 9 } },
  49: { kq: { loi: 'LOI' } }, 61: { kq: { am_thanh: 'tqd_tieng_d3w.caf', giay: 5 } }, 58: { kq: { am_thanh: 'tqd_tieng_d3n.caf', giay: 4.9 } }, 59: TREO, 60: { kq: { notifications: [] } },
  70: { kq: { loi: 'LOI' } }, 71: { kq: { loi: 'LOI' } }, 72: { kq: { loi: 'KHONG_HO_TRO' } }, 73: TREO,
  74: { kq: { credential: { id: 'x' } } }, 75: { kq: { loi: 'DA_CO' } }, 76: { kq: { assertion: { id: 'x' } } } }; // FACEID-3 hàm 18 / 19
const tamC = path.join(tamGoc, 'cham');
fs.mkdirSync(tamC, { recursive: true });
const cham = ({ sua = {}, bo = [], posLog = 'GET /api/kh/the-vi\n'.repeat(3), logApp = 'TQDKhung: thẻ Ví — POS trả 401\n', anh = (t) => 'anh ' + t } = {}) => {
  const kq = Object.assign({}, DUNG, sua);
  fs.writeFileSync(path.join(tamC, 'kq.jsonl'), Object.entries(kq).filter(([id]) => !bo.includes(Number(id)))
    .map(([id, v]) => JSON.stringify(Object.assign({ id: Number(id), ten: 'x' }, v))).join('\n') + '\n');
  fs.writeFileSync(path.join(tamC, 'pos.log'), posLog); fs.writeFileSync(path.join(tamC, 'log_trang_thu.txt'), logApp);
  for (const t of Object.values(ANH)) fs.writeFileSync(path.join(tamC, t), anh(t));
  return spawnSync(process.execPath, [path.join(GOC, 'cong_cu/cham_trang_thu.js'), path.join(tamC, 'kq.jsonl'), path.join(tamC, 'ra.json'), path.join(tamC, 'pos.log'), tamC], { encoding: 'utf8' }).status;
};
ok(cham() === 0 && cham({ sua: { 6: { kq: null }, 30: { kq: { da_chia_se: true } } } }) === 0, 'C3 bộ chấm (kết quả giả đúng phiếu, treo đúng TREO_<HAN>S hoặc có kết quả) → ĐẠT');
ok(cham({ sua: { 6: { loi: { message: 'KHONG_TRA_LOI_60S' } } } }) === 1 && cham({ bo: [6] }) === 1 && cham({ sua: { 16: { loi: { message: 'TREO_45S' } } } }) === 1
  && cham({ sua: { 29: { loi: { message: 'KHONG_CHO_PHEP' } } } }) === 1, 'C3 bộ chấm: id 6 / 16 / 29 máy Mac bỏ chờ, thiếu, treo khác hằng, bị chặn → HỎNG');
ok(cham({ sua: { 27: { kq: { da_chia_se: true } } } }) === 1 && cham({ sua: { 32: TREO } }) === 1 && cham({ sua: { 28: { loi: TREO.loi } } }) === 1 && cham({ sua: { 30: { kq: { loi: 'LOI' } } } }) === 1
  && cham({ sua: { 31: { kq: { ok: false, ly_do: 'KHONG_CO_CANH' } } } }) === 1, 'A4/B2 bộ chấm: tên sai / quá cỡ không LOI, bảng hợp lệ không mở, xinDanhGia không ok → HỎNG');
ok(cham({ anh: () => 'cung mot anh' }) === 1 && cham({ anh: (t) => (t === 'c11_token_sai.png' ? 'anh c11_dung.png' : 'anh ' + t) }) === 1,
  'C4 bộ chấm: 2 ảnh lệnh trùng băm → HỎNG (ảnh phải chứng minh từng lệnh)');
ok([{ 1: { kq: { cau_noi: 1, passkey: true } } }, { 1: { kq: { cau_noi: 4 } } }, { 70: TREO }, { 72: { kq: { assertion: {} } } }, { 74: { kq: { loi: 'KHONG_HO_TRO' } } }, { 75: { kq: { credential: {} } } }, { 76: { kq: { loi: 'LOI' } } }, { 23: { kq: { loi: 'LOI_TAI', ma: '' } } }, { 22: { kq: { loi: 'KHONG_HO_TRO' } } }, { 26: { kq: { da_mo: false } } }, { 9: { kq: { location: 'denied' } } }]
  .every((s) => cham({ sua: s }) === 1) && cham({ posLog: 'GET /api/kh/the-vi\n'.repeat(4) }) === 1 && cham({ logApp: 'Authorization: Bearer the-vi-thu' }) === 1,
'C3 bộ chấm (ca IOS-5 giữ): cau_noi 1 / ma sai / KHONG_HO_TRO / không mở Cài đặt / vị trí sai / địa chỉ đầy đủ lọt tới POS / token trong nhật ký → HỎNG');

(async () => {
  try {
    const k0 = await chayDoan('0'), k1 = await chayDoan('1');
    const dau = (k) => (k.bao || []).find((b) => b.nhat_ky === 'THU' && b.su === 'dau');
    ok(k0.tuGoi === 0 && k0.appToi === 0 && !!dau(k0) && dau(k0).chi && dau(k0).chi.chan === true,
      'C1 gói "không báo" (0): đoạn tiêm thay Plugins.TQDKhung.goiSanSang TRƯỚC App web → lời gọi của App web KHÔNG tới khung (chạy thật, vm)');
    ok(k1.tuGoi === 1 && k1.appToi === 1, 'C1 gói "có báo" (1): gói tự gọi + lời gọi của App web vẫn tới khung (không chặn nhầm)');
    ok(taoGoi('2').status !== 0 && taoGoi('').status !== 0, 'C1 tao_goi_thu.js: tham số báo sẵn sàng chỉ nhận 0 / 1');
    const goiThu = [...md.matchAll(/tao_goi_thu\.js www "\$TAM2\/\w+" ([A-Z0-9]+) \S+ ([01])\b/g)].map((m) => [m[1], m[2]]);
    const tap = (c) => goiThu.filter(([, x]) => x === c).map(([n]) => n).sort().join(',');
    ok(goiThu.length === 13 && tap('0') === 'NEN,TAT,THU2' && md.includes(`CA_CHAN=$(grep '^BAO {"nhat_ky":"\\(THU2\\|NEN\\|TAT\\)","su":"dau"' "$LOGT")`) // mẫu grep BRE — \( \| giữ nguyên chữ
      // /ra-soat vòng 1 lỗi 3 (P10): ca C1 so NGUYÊN dòng — có dòng dau của gói không báo, và KHÔNG dòng nào thiếu "chan":true
      && md.includes(`ca "C1 gói không báo (THU2, NEN, TAT) chặn goiSanSang của chính App web" test -n "$CA_CHAN" -a "$(echo "$CA_CHAN" | grep -vc '"chan":true')" = 0`),
      `C1 ci/mac_dung.sh: gói "không báo" ĐÚNG THU2, NEN, TAT (chặn), còn lại báo; Mac chấm "chan": true của 3 gói (${goiThu.length} gói; 0: ${tap('0')})`);
    const t1 = (k1.bao || []).filter((b) => b.nhat_ky === 'THU').map((b) => b.su);
    ok(['dau', 'co_T', 'thongTin', 'goi_goiSanSang'].every((x) => t1.includes(x)) && (k1.bao || []).filter((b) => b.nhat_ky).every((b) => typeof b.t === 'number')
      && (k1.bao || []).some((b) => b.goi === 'THU' && b.ma === '1'.repeat(40)),
    'C2 trang gói thử gửi nhật ký có mốc giờ (dau, co_T, thongTin, goi_goiSanSang — khoá nhat_ky, không lẫn bộ đếm {"goi"}) + vẫn báo { goi, ma }');
    // POS giả --thu: tệp lệnh lớn (luuTep 2 MB) máy Mac còn đang ghi → KHÔNG trả nửa tệp, KHÔNG xoá (lượt Mac 2: lệnh 28 / 32 mất) — chạy thật
    const tepL = path.join(tamGoc, 'lenh.json'), cong = 19090 + Math.floor(Math.random() * 200);
    const pos = spawn(process.execPath, [path.join(GOC, 'cong_cu/pos_gia.js'), String(cong), '--thu', tepL], { stdio: ['ignore', 'pipe', 'pipe'] });
    let plog = ''; pos.stdout.on('data', (c) => { plog += c; }); pos.stderr.on('data', (c) => { plog += c; });
    for (let i = 0; i < 50 && !/POS giả http/.test(plog); i++) await new Promise((r) => setTimeout(r, 100));
    const hoi = () => new Promise((r) => { const q = http.get({ host: '127.0.0.1', port: cong, path: '/thu/lenh' }, (res) => { let b = ''; res.on('data', (c) => { b += c; }); res.on('end', () => r(b)); });
      q.on('error', () => r(null)); q.setTimeout(5000, () => q.destroy()); });
    const day = JSON.stringify({ id: 28, ten: 'TQDKhung.luuTep', tham: { ten: 'a.json', noi_dung: 'x'.repeat(4096) } });
    fs.writeFileSync(tepL, day.slice(0, 1000)); const r1 = await hoi(), con1 = fs.existsSync(tepL);
    fs.writeFileSync(tepL, day); const r2 = await hoi(), con2 = fs.existsSync(tepL);
    const r3 = await hoi();
    pos.kill();
    ok(r1 === '{}' && con1 && r2 === day && !con2 && r3 === '{}',
      `POS giả --thu: tệp lệnh dở (JSON hỏng) → trả {} và GIỮ tệp; tệp đủ → trả nguyên rồi xoá; hết lệnh → {} (${(r1 || '').length} b, còn ${con1}; ${(r2 || '').length} b, còn ${con2})`);
  } finally { fs.rmSync(tamGoc, { recursive: true, force: true }); }
  console.log(`${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
