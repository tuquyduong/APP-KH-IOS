#!/usr/bin/env node
// IOS-2 E2 — đột biến tay: chép tệp bài thử đọc vào thư mục tạm, làm hỏng từng chỗ, chạy cong_cu/thu_IOS2.js trên bản hỏng → phải ĐỎ.
// node viec/IOS-2/dot_bien_tay.js  → mỗi đột biến một dòng ✓ (bị bắt, kèm ca đỏ đầu tiên) / ✗ (lọt); dòng cuối "n bị bắt · m lọt".
// Đột biến Swift bị bắt bởi cổng băm "bản máy Mac ĐẠT" (mã native: kiểm bằng chạy thật trên Mac — véc-tơ Swift + kịch bản D1 — rồi khoá bằng băm).
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const GOC = path.resolve(__dirname, '..', '..');
const TEP = ['kiem_tra_truoc_khi_giao.js', 'thiet_ke/HOP_DONG_CAU_NOI_IOS.md', 'viec/IOS-2/bieu_tuong_1024.png', 'viec/IOS-2/dinh_dang_goi.md',
  'capacitor.config.json', 'package.json', 'package-lock.json']
  .concat(spawnSync('git', ['ls-files', 'ios', 'ci', 'cong_cu', 'viec/IOS-2/so_anh/*tom_tat.md', 'viec/IOS-2/so_anh/*/tom_tat.md'], { cwd: GOC, encoding: 'utf8' })
    .stdout.split('\n').filter(Boolean));
const G = 'ios/App/App/TQDGoi.swift', K = 'ios/App/App/TQDKhung.swift', KY = 'ci/ky_goi.js', PL = 'ios/App/App/Info.plist';
const PBX = 'ios/App/App.xcodeproj/project.pbxproj', ICON = 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png';
const DOT_BIEN = [
  // B — Swift (phiếu E2: bỏ kiểm chữ ký · nhận http: · bỏ kiểm băm · nhận cau_noi 2 · bỏ hẹn 10 giây · thử lại gói hỏng · dung không về gốc · ..)
  ['VS-bo-kiem-chu-ky', G, 'pk.isValidSignature(ky, for: chuoiKy(g))', 'true'],
  ['VS-nhan-http', G, 'url.scheme == "https", url.host != nil', '(url.scheme == "https" || url.scheme == "http"), url.host != nil'],
  ['VS-bo-kiem-bam', G, 'SHA256.hash(data: d).map({ String(format: "%02x", $0) }).joined() == f.bam_sha256', 'true'],
  // vòng sửa 1 (/ra-soat vòng 1)
  ['VS-router-nhan-moi', K, 'if URL(fileURLWithPath: newValue).standardizedFileURL.path == TQDKhung.thuMucChoPhep { goc.basePath = newValue }', 'goc.basePath = newValue; if false {}'],
  ['VS-bo-router', K, 'override func router() -> Router { TQDRouter() }', ''],
  ['VS-ban-moi-ket-toi-goi-tot', G, 'if banMoi || t0.ve_goc { return (TrangThai(hong: t0.hong), nil) }', 'if banMoi || t0.ve_goc { return (TrangThai(hong: t0.hong + [t0.tot].compactMap { $0 }), nil) }'],
  ['VS-dung-xoa-hong', G, 'if banMoi || t0.ve_goc { return (TrangThai(hong: t0.hong), nil) }', 'if banMoi || t0.ve_goc { return (TrangThai(), nil) }'],
  ['VS-tai-khong-chan-co', G, 'if du.count > toiDa || Date() > han { return nil }', '_ = toiDa; _ = han'],
  ['VS-het-gio-khi-o-nen', K, 'self?.lanHen += 1; NSLog("TQDKhung: App vào nền', 'NSLog("TQDKhung: App vào nền'],
  ['VS-het-gio-bo-kiem-truoc-mat', K, 'if UIApplication.shared.applicationState != .active {', 'if false {'],
  ['VS-nghe-thong-bao-app-cu', K, 'UIScene.willDeactivateNotification', 'UIApplication.didEnterBackgroundNotification'],
  ['VS-co-khong-dat-lai', K, '        TQDKhung.daSanSang = false\n', ''],
  ['VS-nhan-cau-noi-2', G, 'guard g.cau_noi <= cauNoi else', 'guard g.cau_noi <= cauNoi + 1 else'],
  ['VS-bo-hen-10-giay', K, 'DispatchQueue.main.asyncAfter(deadline: .now() + TQDKhung.CHO_SAN_SANG) { [weak self] in if self?.lanHen == l { self?.hetGio() } }', '_ = l'],
  ['VS-thu-lai-goi-hong', G, 'if !t.hong.contains(s) && coGoi(s)', 'if coGoi(s)'],
  ['VS-dung-khong-ve-goc', G, 'if banMoi || t0.ve_goc {', 'if banMoi {'],
  ['VS-duong-dan-cham-cham-swift', G, 'd != "." && d != ".."', 'd != "."'],
  // vòng sửa 4 (Câu hỏi 3) — Swift: ca Mac bắt ghi ở trang_thai.md
  ['VS-han-tong-64KB', G, 'if du.count > toiDa || Date() > han { return nil }', 'if du.count > toiDa || (du.count % 65536 == 0 && Date() > han) { return nil }'],
  ['VS-nhan-so-bang', G, 'if g.so <= max(soCua(dangChay), soGoc) { return "CU" }', 'if g.so < max(soCua(dangChay), soGoc) { return "CU" }'],
  ['VS-bo-so-goc', G, 'if g.so <= max(soCua(dangChay), soGoc) { return "CU" }', 'if g.so <= soCua(dangChay) { return "CU" }'],
  ['VS-dung-khong-xet-so', G, 'if g.so <= max(soCua(dangChay), soGoc) { return "CU" }\n        if g.dung { return "MOI" }', 'if g.dung { return "MOI" }\n        if g.so <= max(soCua(dangChay), soGoc) { return "CU" }'],
  ['VS-hong-theo-sha', G, 't.hong.contains(maGoi(g))', 't.hong.contains { shaCua($0) == g.sha }'],
  ['VS-so-khong-ky-swift', G, 'dinh_dang=\\(g.dinh_dang)\\nso=\\(g.so)\\n', 'dinh_dang=\\(g.dinh_dang)\\n'],
  ['VS-ma-goi-web-kem-so', K, 'TQDKhung.dangChay.map(TQDGoi.shaCua) ?? TQDKhung.shaGoc', 'TQDKhung.dangChay ?? TQDKhung.shaGoc'],
  // B — Node (cùng luật, bộ véc-tơ chung bắt)
  ['VS-node-so-khong-ky', KY, 'dinh_dang=${g.dinh_dang}\\nso=${g.so}\\n', 'dinh_dang=${g.dinh_dang}\\n'],
  ['VS-node-nhan-dinh-dang-1', KY, 'g.dinh_dang !== 2 ||', '(g.dinh_dang !== 2 && g.dinh_dang !== 1) ||'],
  ['VS-node-bo-kiem-so', KY, ' || !so(g.so) || g.so < 1', ''],
  ['VS-ky-goi-doan-so', KY, 'if (!so(soKy) || soKy < 1) throw', 'if (false) throw'],
  ['VS-node-bo-chu-ky', KY, "if (!dung) return { ma: 'CHU_KY' };", ''],
  ['VS-node-duong-dan-cham-cham', KY, "d !== '.' && d !== '..'", "d !== '.'"],
  ['VS-node-nhan-cau-noi-2', KY, 'if (g.cau_noi > cauNoi)', 'if (g.cau_noi > cauNoi + 1)'],
  ['VS-node-bo-kiem-co', KY, "if (!g.tep.every((t) => t.co <= CO_TOI_DA) || g.tep.reduce((a, t) => a + t.co, 0) > CO_TOI_DA) return { ma: 'QUA_CO' };", ''],
  ['VS-ky-goi-doan-cau-noi', KY, 'if (!so(cauNoi) || cauNoi < 1) throw', 'if (!so(cauNoi)) cauNoi = 1; if (false) throw'],
  ['VS-ky-goi-in-khoa-rieng', KY, 'console.log(`  khoá CÔNG KHAI', 'console.log(b64); console.log(`  khoá CÔNG KHAI'],
  // B0 — địa chỉ / khoá khác rỗng trong kho
  ['VS-dia-chi-khac-rong', PL, '<key>TQDGoiDiaChi</key>\n\t<string></string>', '<key>TQDGoiDiaChi</key>\n\t<string>https://tuquyduong.com/goi.json</string>'],
  ['VS-khoa-khac-rong', PL, '<key>TQDGoiKhoa</key>\n\t<string></string>', '<key>TQDGoiKhoa</key>\n\t<string>AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=</string>'],
  // A — chỉ iPhone, dọc, arm64, biểu tượng, khoá khác giữ nguyên
  ['VS-family-1-2', PBX, 'TARGETED_DEVICE_FAMILY = 1;', 'TARGETED_DEVICE_FAMILY = "1,2";'],
  ['VS-xoay-ngang', PL, '<string>UIInterfaceOrientationPortrait</string>\n\t</array>', '<string>UIInterfaceOrientationPortrait</string>\n\t\t<string>UIInterfaceOrientationLandscapeLeft</string>\n\t</array>'],
  ['VS-armv7', PL, '<string>arm64</string>', '<string>armv7</string>'],
  ['VS-ipad-tro-lai', PL, '<key>TQDGoiDiaChi</key>', '<key>UISupportedInterfaceOrientations~ipad</key>\n\t<array>\n\t\t<string>UIInterfaceOrientationPortrait</string>\n\t</array>\n\t<key>TQDGoiDiaChi</key>'],
  ['VS-doi-cau-vi-tri', PL, 'đúng nơi, đúng phí.', 'đúng nơi.'],
  ['VS-icon-khac', ICON, null, 'khong phai anh png'],
  // C1 — trang thử
  ['VS-trang-thu-lot-www', 'www/thu.js', null, '// TRANG_THU_CAU_NOI\n'],
  ['VS-trang-thu-ham-la', 'cong_cu/trang_thu_cau_noi/thu.js', "['Geolocation', 'getCurrentPosition'],\n];", "['Geolocation', 'getCurrentPosition'], ['WebView', 'setServerBasePath'],\n];"],
];
const chep = () => {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ios2-db-'));
  for (const t of TEP) { fs.mkdirSync(path.dirname(path.join(tam, t)), { recursive: true }); fs.copyFileSync(path.join(GOC, t), path.join(tam, t)); }
  return tam;
};
const chay = (tam) => spawnSync(process.execPath, [path.join(GOC, 'cong_cu', 'thu_IOS2.js'), tam], { encoding: 'utf8', timeout: 300000 });
// Đối chứng: bản chép CHƯA đột biến phải xanh — nếu không, "bị bắt" bên dưới là giả (thiếu tệp chép).
const dc = chep();
const r0 = chay(dc);
fs.rmSync(dc, { recursive: true, force: true });
if (r0.status !== 0) { console.log('✗ ĐỐI CHỨNG ĐỎ — bản chép chưa đột biến không xanh:\n' + r0.stdout.split('\n').filter((d) => d.startsWith('✗')).join('\n')); process.exit(1); }
console.log('✓ đối chứng: bản chép chưa đột biến XANH (' + r0.stdout.trim().split('\n').pop() + ')');
let bat = 0, lot = 0;
for (const [ten, tep, cu, moi] of DOT_BIEN) {
  const tam = chep();
  const f = path.join(tam, tep);
  let s = cu === null ? null : fs.readFileSync(f, 'utf8');
  if (cu !== null && !s.includes(cu)) { console.log(`✗ ${ten}: không thấy chỗ đột biến trong ${tep}`); lot++; fs.rmSync(tam, { recursive: true, force: true }); continue; }
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, cu === null ? moi : s.replace(cu, moi));
  const r = chay(tam);
  fs.rmSync(tam, { recursive: true, force: true });
  if (r.status !== 0) { bat++; console.log(`✓ ${ten} bị bắt — ${(r.stdout.split('\n').find((d) => d.startsWith('✗')) || '?').slice(0, 110)}`); }
  else { lot++; console.log(`✗ ${ten} LỌT`); }
}
console.log(`${bat} bị bắt · ${lot} lọt`);
process.exit(lot ? 1 : 0);
