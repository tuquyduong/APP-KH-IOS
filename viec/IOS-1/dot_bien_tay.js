#!/usr/bin/env node
// IOS-1 D2 — đột biến tay: chép tệp khung vào thư mục tạm, làm hỏng từng chỗ, chạy cong_cu/thu_IOS1.js trên bản hỏng → phải ĐỎ.
// node viec/IOS-1/dot_bien_tay.js  → mỗi đột biến một dòng ✓ (bị bắt) / ✗ (lọt); dòng cuối "n bị bắt · m lọt".
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const GOC = path.resolve(__dirname, '..', '..');
// Chép: tệp bài thử đọc + mọi tệp theo dõi dưới ios/ (băm gộp B4/C1)
const TEP = ['goi_web.json', 'capacitor.config.json', 'package.json', 'package-lock.json', '.gitignore', 'ci/lay_goi_web.sh', 'ci/mac_dung.sh']
  .concat(spawnSync('git', ['ls-files', 'ios'], { cwd: GOC, encoding: 'utf8' }).stdout.split('\n').filter(Boolean));
const PLIST = 'ios/App/App/Info.plist', SWIFT = 'ios/App/App/TQDKhung.swift';
const DOT_BIEN = [
  ['VS-server-url', 'capacitor.config.json', '"webDir": "www"', '"webDir": "www",\n  "server": { "url": "https://tuquyduong.com" }'],
  ['VS-capacitor-http', 'capacitor.config.json', '"webDir": "www"', '"webDir": "www",\n  "plugins": { "CapacitorHttp": { "enabled": true } }'],
  ['VS-cau-vi-tri-mot-chu', PLIST, 'đúng nơi, đúng phí.', 'đúng nơi, đúng phi.'],
  ['VS-vi-tri-nen', PLIST, '<key>UIApplicationShortcutItems</key>', '<key>NSLocationAlwaysAndWhenInUseUsageDescription</key>\n\t<string>x</string>\n\t<key>UIApplicationShortcutItems</key>'],
  ['VS-plugin-la', 'package.json', '"@capacitor/app": "8.1.2",', '"@capacitor/app": "8.1.2",\n    "@capacitor/camera": "8.0.0",'],
  ['VS-doi-ten-goiSanSang', SWIFT, 'func goiSanSang(', 'func goiSanSangX('],
  ['VS-phien-ban-mu', 'package.json', '"@capacitor/core": "8.6.3"', '"@capacitor/core": "^8.6.3"'],
  ['VS-thieu-khoa-ma-goi-web', SWIFT, '"ma_goi_web": ma', '"maGoiWeb": ma'],
  ['VS-khong-dang-ky-plugin', SWIFT, 'bridge?.registerPluginInstance(TQDKhung())', '// bỏ đăng ký'],
  ['VS-ten-hien-thi', PLIST, '<string>Tứ Quý Đường</string>', '<string>App</string>'],
  ['VS-loi-tat-dang-chay', 'ios/App/App/SceneDelegate.swift', 'completionHandler(TQDKhung.moLoiTat(shortcutItem, khoiDongLanh: false))', 'completionHandler(false)'],
  ['VS-man-chinh-goc', 'ios/App/App/SceneDelegate.swift', '= ManChinh()', '= CAPBridgeViewController()'],
  // Vòng sửa 1 (/ra-soat): chữ đánh dấu còn trong ghi chú / giá trị sai — bài thử cũ (tìm chuỗi) để LỌT cả 9
  ['VS-ghi-chu-khoa-cau-noi', SWIFT, '"cau_noi": TQDKhung.CAU_NOI,', '// "cau_noi": TQDKhung.CAU_NOI,'],
  ['VS-ghi-chu-dang-ky', SWIFT, 'bridge?.registerPluginInstance(TQDKhung())', '// bridge?.registerPluginInstance(TQDKhung())'],
  ['VS-loi-tat-lech-khoa', SWIFT, '"com.tuquyduong.app.mathanhvien": "https', '"com.tuquyduong.app.mtv": "https'],
  ['VS-loi-tat-rong', SWIFT, 'static let LOI_TAT = ["com.tuquyduong.app.mathanhvien": "https://tuquyduong.com/mathanhvien"]',
    'static let LOI_TAT: [String: String] = [:] // "com.tuquyduong.app.mathanhvien": "https://tuquyduong.com/mathanhvien"'],
  ['VS-cau-noi-2', SWIFT, 'static let CAU_NOI = 1', 'static let CAU_NOI = 2'],
  ['VS-goiSanSang-reject', SWIFT, 'call.resolve([:])', 'call.reject("chua")'],
  ['VS-goi-web-sai-thu-muc', SWIFT, 'subdirectory: "public"', 'subdirectory: "www"'],
  ['VS-config-ts-de', 'capacitor.config.ts', null, 'export default { appId: "com.tuquyduong.app", webDir: "www", server: { url: "https://tuquyduong.com" } };\n'],
  ['VS-cordova-plugin', 'package.json', '"@capacitor/app": "8.1.2",', '"@capacitor/app": "8.1.2",\n    "cordova-plugin-geolocation": "5.0.0",'],
  ['VS-universal-link', 'ios/App/App/App.entitlements', null, '<plist><dict><key>com.apple.developer.associated-domains</key><array><string>applinks:tuquyduong.com</string></array></dict></plist>\n'],
  // Vòng sửa 2 (/ra-soat vòng 2): 17 đột biến LỌT bộ đọc Swift tự viết + ca C1 tìm chữ → nay so băm bản đã chạy trên máy Mac
  ['VS-gach-cheo-thoat-ghi-chu', SWIFT, 'bridge?.registerPluginInstance(TQDKhung())', '_ = "\\\\" // bridge?.registerPluginInstance(TQDKhung())'],
  ['VS-ghi-chu-long', SWIFT, 'bridge?.registerPluginInstance(TQDKhung())', '/* tat /* tam */ bridge?.registerPluginInstance(TQDKhung()) */'],
  ['VS-ngoac-trong-chuoi', SWIFT, 'call.resolve([:])', 'call.resolve([:]); NSLog("}}"); call.reject("x")'],
  ['VS-ma-goi-rong', SWIFT, 'let ma = tep.flatMap', 'let ma = ""; _ = tep.flatMap'],
  ['VS-loi-tat-theo-tieu-de', SWIFT, 'LOI_TAT[muc.type]', 'LOI_TAT[muc.localizedTitle]'],
  ['VS-dao-mo-lanh', SWIFT, 'if !khoiDongLanh { ban(); return true }', 'if khoiDongLanh { ban(); return true }'],
  ['VS-bo-soat-cau-hinh-sync', 'ci/mac_dung.sh', 'buoc "cau hinh sau cap sync" khong_server_url || { ghi "DỪNG"; exit 1; }', 'true'],
  ['VS-bo-nguong-anh', 'ci/mac_dung.sh', '-gt 1000000 ]', '-gt 0 ]'],
  ['VS-bo-dung-pos', 'ci/mac_dung.sh', 'kill $POS_PID 2>/dev/null; wait $POS_PID 2>/dev/null', 'true'],
  ['VS-bo-chan-thu-muc-ra', 'ci/lay_goi_web.sh', '[ -n "$RA" ] || { echo', 'true || { echo'],
  ['VS-bo-kiem-index', 'ci/lay_goi_web.sh', '[ -f "$TAM/app/dist/index.html" ] ||', 'true ||'],
  ['VS-ma-dinh-danh-pbxproj', 'ios/App/App.xcodeproj/project.pbxproj', 'PRODUCT_BUNDLE_IDENTIFIER = com.tuquyduong.app;', 'PRODUCT_BUNDLE_IDENTIFIER = com.khac.app;'],
  ['VS-infoplist-strings', 'ios/App/App/vi.lproj/InfoPlist.strings', null, '"NSLocationWhenInUseUsageDescription" = "Cho phép vị trí";\n'],
];
const chep = () => {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ios1-db-'));
  for (const t of TEP) { fs.mkdirSync(path.dirname(path.join(tam, t)), { recursive: true }); fs.copyFileSync(path.join(GOC, t), path.join(tam, t)); }
  return tam;
};
const chay = (tam) => spawnSync(process.execPath, [path.join(GOC, 'cong_cu', 'thu_IOS1.js'), tam], { encoding: 'utf8' });
// Đối chứng: bản chép CHƯA đột biến phải xanh — nếu không, "bị bắt" bên dưới là giả (thiếu tệp chép).
{ const tam = chep(); const r = chay(tam); fs.rmSync(tam, { recursive: true, force: true });
  if (r.status !== 0) { console.log('✗ ĐỐI CHỨNG đỏ khi chưa đột biến — ' + String(r.stdout).split('\n').filter((d) => d.startsWith('✗')).join(' | ')); process.exit(1); }
  console.log('✓ đối chứng: bản chép chưa đột biến xanh'); }
let bat = 0, lot = 0;
for (const [ten, tep, cu, moi] of DOT_BIEN) {
  const tam = chep();
  const p = path.join(tam, tep);
  if (cu === null) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, moi); } // đột biến THÊM tệp mới
  else {
    const s = fs.readFileSync(p, 'utf8');
    if (!s.includes(cu)) { lot++; console.log(`✗ ${ten}: không tìm thấy chỗ đột biến trong ${tep}`); continue; }
    fs.writeFileSync(p, s.replace(cu, moi));
  }
  const r = chay(tam);
  const do_ = String(r.stdout).split('\n').filter((d) => d.startsWith('✗'));
  if (r.status !== 0) { bat++; console.log(`✓ ${ten} bị bắt — ${do_[0]}`); } else { lot++; console.log(`✗ ${ten} LỌT`); }
  fs.rmSync(tam, { recursive: true, force: true });
}
console.log(`${bat} bị bắt · ${lot} lọt`);
process.exit(lot ? 1 : 0);
