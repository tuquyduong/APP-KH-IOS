#!/usr/bin/env node
// IOS-4 D2 — đột biến tay: chép các tệp bài thử đọc vào thư mục tạm, làm hỏng từng chỗ, chạy cong_cu/thu_IOS4.js trên bản hỏng → phải ĐỎ.
// node viec/IOS-4/dot_bien_tay.js  → mỗi đột biến một dòng ✓ (bị bắt, kèm ca đỏ đầu tiên) / ✗ (lọt); dòng cuối "n bị bắt · m lọt".
// Chỉ tính "bị bắt" khi có ca ✗ NGOÀI cổng Mac A5 (như IOS-3 sau rà soát): cổng A5 so băm tệp với lượt Mac → sửa chữ nào cũng đỏ, không chứng minh bài riêng.
// Đối chứng (bản chép chưa đột biến) chỉ được đỏ ở cổng A5 (chưa có lượt A5 thì cổng đó đỏ sẵn).
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const GOC = path.resolve(__dirname, '..', '..');
const TEP = ['kiem_tra_truoc_khi_giao.js', 'capacitor.config.json', 'package.json', 'package-lock.json', 'goi_web.json']
  .concat(spawnSync('git', ['ls-files', 'ios', 'ci', 'cong_cu'], { cwd: GOC, encoding: 'utf8' }).stdout.split('\n').filter(Boolean));
const KB = 'ci/kiem_ban_nop.sh', MN = 'ci/mac_nop.sh', PV = 'ios/App/App/PrivacyInfo.xcprivacy', ME = 'cong_cu/anh_app_store/menu.js', HG = 'cong_cu/anh_app_store/hat_giong.js';
const khoi = (t) => `\t\t<dict>\n\t\t\t<key>NSPrivacyCollectedDataType</key>\n\t\t\t<string>NSPrivacyCollectedDataType${t}</string>\n\t\t\t<key>NSPrivacyCollectedDataTypeLinked</key>\n`
  + '\t\t\t<true/>\n\t\t\t<key>NSPrivacyCollectedDataTypeTracking</key>\n\t\t\t<false/>\n\t\t\t<key>NSPrivacyCollectedDataTypePurposes</key>\n\t\t\t<array>\n'
  + '\t\t\t\t<string>NSPrivacyCollectedDataTypePurposeAppFunctionality</string>\n\t\t\t</array>\n\t\t</dict>\n';
const DOT_BIEN = [
  // phiếu D2 (9)
  ['VS-bo-kiem-cau-noi-json', KB, 'ok(coCn, ', 'ok(true || coCn, '],
  ['VS-bo-kiem-goiSanSang', KB, 'ok(coGoi, ', 'ok(true || coGoi, '],
  ['VS-8791-tran', KB, "['localhost:879x', /localhost:879[0-9]/]", "['8791', /8791/]"],
  ['VS-bo-OtherDataTypes', PV, khoi('OtherDataTypes'), ''],
  ['VS-bo-OtherFinancialInfo', PV, khoi('OtherFinancialInfo'), ''],
  ['VS-them-Health', PV, '<string>NSPrivacyCollectedDataTypeOtherFinancialInfo</string>', '<string>NSPrivacyCollectedDataTypeHealth</string>'],
  ['VS-bo-exit-1-mot-buoc-c3', MN, '  c3_tom_tat "$A" > "$KQ/c3_ban_nop.txt" || exit 1\n', '  c3_tom_tat "$A" > "$KQ/c3_ban_nop.txt"\n'],
  ['VS-pos-gia-nhan-gia-am', ME, '!Number.isInteger(m.gia) || m.gia < 0', '!Number.isInteger(m.gia)'],
  ['VS-pos-gia-bo-qua-nhom-khong-ton-tai', ME, 'if (!j.nhom.some((n) => n.ma === m.nhom)) sai(', 'if (false) sai('],
  // thêm (chỗ vá khác của IOS-4)
  ['VS-kiem-bo-map', KB, 'ok(map.length === 0,', 'ok(true,'],
  ['VS-bo-kiem-cau-noi-toi-da', KB, '(!coCn || cn.cau_noi <= khung)', 'true'], // 04.12 (2)
  ['VS-khung-khong-doc-duoc-van-dat', KB, 'Number.isInteger(khung) && khung >= 1 && (!coCn || cn.cau_noi <= khung)', '(isNaN(khung) || (khung >= 1 && (!coCn || cn.cau_noi <= khung)))'],
  ['VS-bo-dong-CODE_SIGN_ENTITLEMENTS', 'ios/App/App.xcodeproj/project.pbxproj', '\t\t\t\tCODE_SIGN_ENTITLEMENTS = App/App.entitlements;\n', ''], // 04.12 10:15 (A6): bỏ ở Debug
  ['VS-cau-Always-lech-mot-chu', 'ios/App/App/Info.plist', '<key>NSLocationAlwaysAndWhenInUseUsageDescription</key>\n\t<string>Vị trí chỉ dùng để giao hàng — hãy bấm khi bạn đang ở nơi nhận hàng. Định vị chính xác giúp đơn được giao đúng nơi, đúng phí.',
    '<key>NSLocationAlwaysAndWhenInUseUsageDescription</key>\n\t<string>Vị trí chỉ dùng để giao hàng — hãy bấm khi bạn đang ở nơi nhận hàng. Định vị chính xác giúp đơn được giao đúng nơi, đúng giá.'], // 04.12 13:20 (A7)
  ['VS-chup-khong-mo-lai', MN, `  if [ "$(grep -c ' /api/' "$LOGA" || true)" -le "$n" ]; then\n`, '  if false; then\n'], // 06.12 11:40 (C2b)
  ['VS-mo-app-nuot-loi', MN, `  echo "    · $2: simctl launch hỏng 10 lần — $(tail -1 "$TAM3/mo_app.loi" 2> /dev/null | cut -c1-160)" >> "$TT"; return 1; }`, '  return 1; }'],
  ['VS-cho-moi-localhost', KB, "/capacitor:\\/\\/localhost(?![\\w:.-])/g", "/[a-z]+:\\/\\/localhost/g"], // 04.12 (1): mở rộng quá đà
  ['VS-kiem-bo-CapacitorHttp', KB, 'c.plugins.CapacitorHttp.enabled)', 'false)'],
  ['VS-kiem-bo-so-ban-dung', KB, 'if (so) ok(', 'if (false) ok('],
  ['VS-k-riengtu-bo-qua-khi-thieu-plist', 'kiem_tra_truoc_khi_giao.js', "const loi = plist == null ? ['thiếu ' + plistTen] : [];", 'const loi = [];'],
  ['VS-c3-lai-dua-set-e', MN, '  cp ci/goi_that.json "$TAM3/goi_that.goc" || exit 1\n', '  set -e\n  cp ci/goi_that.json "$TAM3/goi_that.goc" || exit 1\n'],
  ['VS-man-mon-viet-cung', MN, '"3_mon|$MAN_MON|"', '"3_mon|mon/tra-pho-nhi-minh-muc|"'],
  ['VS-slug-khong-bo-dau', ME, ".normalize('NFD')", ".normalize('NFC')"],
  ['VS-hat-giong-giu-menu-cu', HG, 'delete may.kh_menu; ', ''],
  ['VS-anh-khong-kiem-vuong', ME, 'if (!c || c[0] !== c[1]) sai(', 'if (!c) sai('],
  ['VS-nhom-dau-theo-thu-tu-tep', ME, '.sort((a, b) => a.thu_tu - b.thu_tu || dau(a) - dau(b))[0]', '[0]'],
];
const chep = () => {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ios4-db-'));
  for (const t of TEP) { fs.mkdirSync(path.dirname(path.join(tam, t)), { recursive: true }); fs.copyFileSync(path.join(GOC, t), path.join(tam, t)); }
  fs.writeFileSync(path.join(tam, '.git'), 'gitdir: ' + path.join(GOC, '.git') + '\n');
  return tam;
};
const chay = (tam) => spawnSync(process.execPath, [path.join(GOC, 'cong_cu', 'thu_IOS4.js'), tam], { cwd: tam, encoding: 'utf8', timeout: 600000 });
const CONG_MAC = /^✗ A5 lượt Mac /;
const dc = chep();
const r0 = chay(dc);
fs.rmSync(dc, { recursive: true, force: true });
const do0 = r0.stdout.split('\n').filter((d) => d.startsWith('✗') && !CONG_MAC.test(d));
if (do0.length || !/ đạt · \d+ hỏng$/.test(r0.stdout.trim())) { console.log('✗ ĐỐI CHỨNG ĐỎ ngoài cổng Mac A5:\n' + do0.join('\n')); process.exit(1); }
console.log('✓ đối chứng: bản chép chưa đột biến chỉ đỏ (nếu có) ở cổng Mac A5 (' + r0.stdout.trim().split('\n').pop() + ')');
let bat = 0, lot = 0;
for (const [ten, tep, cu, moi] of DOT_BIEN) {
  const tam = chep();
  const f = path.join(tam, tep);
  const s = fs.readFileSync(f, 'utf8');
  if (!s.includes(cu)) { console.log(`✗ ${ten}: không thấy chỗ đột biến trong ${tep}`); lot++; fs.rmSync(tam, { recursive: true, force: true }); continue; }
  fs.writeFileSync(f, s.replace(cu, moi));
  const r = chay(tam);
  fs.rmSync(tam, { recursive: true, force: true });
  const doRieng = r.stdout.split('\n').filter((d) => d.startsWith('✗') && !CONG_MAC.test(d));
  if (r.status !== 0 && doRieng.length) { bat++; console.log(`✓ ${ten} bị bắt — ${doRieng[0].slice(0, 110)}`); }
  else { lot++; console.log(`✗ ${ten} LỌT${r.status !== 0 ? ' (chỉ cổng Mac A5 đỏ — bài riêng không bắt)' : ''}`); }
}
console.log(`${bat} bị bắt · ${lot} lọt`);
process.exit(lot ? 1 : 0);
