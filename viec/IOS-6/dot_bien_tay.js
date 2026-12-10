#!/usr/bin/env node
// IOS-6 D2 — đột biến tay: chép các tệp bài thử đọc vào thư mục tạm, làm hỏng từng chỗ vá, chạy cong_cu/thu_IOS6.js trên bản hỏng → phải ĐỎ.
// node viec/IOS-6/dot_bien_tay.js  → mỗi đột biến một dòng ✓ (bị bắt, kèm ca đỏ đầu tiên) / ✗ (lọt); dòng cuối "n bị bắt · m lọt".
// thu_IOS6 không có cổng băm Mac → đối chứng (bản chép chưa đột biến) phải XANH trọn; đột biến chỉ tính "bị bắt" khi bài thoát khác 0 và có dòng ✗.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const GOC = path.resolve(__dirname, '..', '..');
const TEP = ['kiem_tra_truoc_khi_giao.js', 'capacitor.config.json', 'package.json', 'package-lock.json', 'goi_web.json']
  .concat(spawnSync('git', ['ls-files', 'ios', 'ci', 'cong_cu', 'thiet_ke'], { cwd: GOC, encoding: 'utf8' }).stdout.split('\n').filter(Boolean));
const SW = 'ios/App/App/TQDKhung.swift', TG = 'cong_cu/tao_goi_thu.js', MD = 'ci/mac_dung.sh', CT = 'cong_cu/cham_trang_thu.js';
const TT = 'cong_cu/trang_thu_cau_noi/thu.js', PV = 'ios/App/App/PrivacyInfo.xcprivacy';
const FT = '\t<array>\n\t\t<dict>\n\t\t\t<key>NSPrivacyAccessedAPIType</key>\n\t\t\t<string>NSPrivacyAccessedAPICategoryFileTimestamp</string>\n'
  + '\t\t\t<key>NSPrivacyAccessedAPITypeReasons</key>\n\t\t\t<array>\n\t\t\t\t<string>C617.1</string>\n\t\t\t</array>\n\t\t</dict>\n\t</array>\n';
const DOT_BIEN = [
  // phiếu D2 (9)
  ['VS-con-goi-filesystem', 'package.json', '"@capacitor/push-notifications": "8.1.3"', '"@capacitor/push-notifications": "8.1.3",\n    "@capacitor/filesystem": "8.1.6"'],
  ['VS-ten-cho-gach-cheo', SW, '[A-Za-z0-9._-]{0,79}', '[A-Za-z0-9._/-]{0,79}'],
  ['VS-ten-cho-hai-cham', SW, '#"^[A-Za-z0-9_-]', '#"^[A-Za-z0-9._-]'],
  ['VS-bo-gioi-han-2MB', SW, ', du.count <= TQDKhung.CO_TEP_TOI_DA else', ' else'],
  ['VS-khong-xoa-tep-tam', SW, '{ [weak self] _, xong, _, _ in\n                TQDKhung.xoaTepTam()\n', '{ [weak self] _, xong, _, _ in\n'],
  ['VS-ghi-vao-NoCloud', SW, 'FileManager.default.temporaryDirectory.appendingPathComponent("tqd_chia_se", isDirectory: true)',
    'FileManager.default.urls(for: .libraryDirectory, in: .userDomainMask)[0].appendingPathComponent("NoCloud/tqd_chia_se", isDirectory: true)'],
  ['VS-goi-khong-bao-van-goi', TG, 'return s?o.call(T,a):Promise.resolve({})', 'return o.call(T,a)'],
  ['VS-han-cho-hai-dau-lech', MD, 'cho_dong "^BAO .\\"id\\":$1," 0 "$CHO"', 'cho_dong "^BAO .\\"id\\":$1," 0 "30"'],
  ['VS-danh-gia-ok-khi-khong-canh', SW, 'else { return call.resolve(["ok": false, "ly_do": "KHONG_CO_CANH"]) }', 'else { return call.resolve(["ok": true]) }'],
  // thêm (chỗ vá khác của IOS-6)
  ['VS-luuTep-bo-kiem-trang', SW, 'guard let self, self.trangCuaKhung(), self.choTep == nil,', 'guard let self, self.choTep == nil,'],
  ['VS-luuTep-mo-hai-bang', SW, 'guard let self, self.trangCuaKhung(), self.choTep == nil,', 'guard let self, self.trangCuaKhung(),'],
  ['VS-dem-ky-tu-khong-dem-byte', SW, 'let du = noiDung?.data(using: .utf8), du.count <= TQDKhung.CO_TEP_TOI_DA', 'let du = noiDung?.data(using: .utf8), (noiDung?.count ?? 0) <= TQDKhung.CO_TEP_TOI_DA'],
  ['VS-huy-van-da-chia-se', SW, 'call.resolve(xong ? ["da_chia_se": true] : ["loi": "HUY"])', 'call.resolve(["da_chia_se": true])'],
  ['VS-doi-10-giay', SW, 'static let CHO_SAN_SANG: TimeInterval = 10', 'static let CHO_SAN_SANG: TimeInterval = 30'],
  ['VS-privacy-giu-FileTimestamp', PV, '\t<array/>\n', FT],
  ['VS-kiem-bo-dong-cam', 'kiem_tra_truoc_khi_giao.js', 'ok(conBo.length === 0,', 'ok(true || conBo.length === 0,'],
  ['VS-trang-khong-xoa-man', TT, "if (moi) e.textContent = '';", ''],
  ['VS-cham-nhan-treo-moi-id', CT, '(!!treo && !!x && !!x.loi', '(!!x && !!x.loi'],
  ['VS-cham-bo-id-6', CT, "  [6, '3 schedule khi chưa có quyền (hộp hỏi quyền — treo được)', () => true, true],\n", ''],
  ['VS-cham-anh-trung-van-dat', CT, 'ca(trung.length === 0,', 'ca(true || trung.length === 0,'],
  // /ra-soat vòng 1 lỗi 3 (P1, P9, P7, P8, P10)
  ['VS-khop-khong-tron-chuoi', SW, 'options: .regularExpression) == s.startIndex..<s.endIndex }', 'options: .regularExpression) != nil }'],
  ['VS-mo-App-khong-xoa-tep-tam', SW, 'override func capacitorDidLoad() {\n        TQDKhung.xoaTepTam()', 'override func capacitorDidLoad() {\n'],
  ['VS-mac-tep-tam-sai-cho-van-dat', MD, 'tmp/tqd_chia_se"; HONG=1; }', 'tmp/tqd_chia_se"; }'],
  ['VS-mac-tep-tam-sot-van-dat', MD, 'tệp tạm sót sau khi mở lại"; HONG=1; }', 'tệp tạm sót sau khi mở lại"; }'],
  ['VS-mac-C1-luon-dung', MD, 'test -n "$CA_CHAN" -a "$(echo "$CA_CHAN" | grep -vc \'"chan":true\')" = 0', 'true'],
  ['VS-pos-gia-tra-nua-tep','cong_cu/pos_gia.js', 'JSON.parse(t); s = t;', 's = t;'],
  ['VS-mac-GOC-khong-bao', MD, 'tao_goi_thu.js www "$TAM2/w_goc" GOC "$SHA_GOC" 1', 'tao_goi_thu.js www "$TAM2/w_goc" GOC "$SHA_GOC" 0'],
];
const chep = () => {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ios6-db-'));
  for (const t of TEP) { fs.mkdirSync(path.dirname(path.join(tam, t)), { recursive: true }); fs.copyFileSync(path.join(GOC, t), path.join(tam, t)); }
  if (fs.existsSync(path.join(GOC, 'node_modules'))) fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(tam, 'node_modules'));
  fs.writeFileSync(path.join(tam, '.git'), 'gitdir: ' + path.join(GOC, '.git') + '\n');
  return tam;
};
const chay = (tam) => spawnSync(process.execPath, [path.join(tam, 'cong_cu', 'thu_IOS6.js'), tam], { cwd: tam, encoding: 'utf8', timeout: 600000 });
const dc = chep();
const r0 = chay(dc);
fs.rmSync(dc, { recursive: true, force: true });
if (r0.status !== 0) { console.log('✗ ĐỐI CHỨNG ĐỎ:\n' + r0.stdout.split('\n').filter((d) => d.startsWith('✗')).join('\n')); process.exit(1); }
console.log('✓ đối chứng: bản chép chưa đột biến XANH (' + r0.stdout.trim().split('\n').pop() + ')');
let bat = 0, lot = 0;
for (const [ten, tep, cu, moi] of DOT_BIEN) {
  const tam = chep();
  const f = path.join(tam, tep);
  const s = fs.readFileSync(f, 'utf8');
  if (!s.includes(cu)) { console.log(`✗ ${ten}: không thấy chỗ đột biến trong ${tep}`); lot++; fs.rmSync(tam, { recursive: true, force: true }); continue; }
  fs.writeFileSync(f, s.replace(cu, moi));
  const r = chay(tam);
  fs.rmSync(tam, { recursive: true, force: true });
  const doDong = r.stdout.split('\n').filter((d) => d.startsWith('✗'));
  if (r.status !== 0 && doDong.length) { bat++; console.log(`✓ ${ten} bị bắt — ${doDong[0].slice(0, 110)}`); }
  else { lot++; console.log(`✗ ${ten} LỌT`); }
}
console.log(`${bat} bị bắt · ${lot} lọt`);
process.exit(lot ? 1 : 0);
