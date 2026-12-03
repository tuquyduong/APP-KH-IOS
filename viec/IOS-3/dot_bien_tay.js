#!/usr/bin/env node
// IOS-3 F2 — đột biến tay: chép các tệp bài thử đọc vào thư mục tạm, làm hỏng từng chỗ, chạy cong_cu/thu_IOS3.js trên bản hỏng → phải ĐỎ.
// node viec/IOS-3/dot_bien_tay.js  → mỗi đột biến một dòng ✓ (bị bắt, kèm ca đỏ đầu tiên) / ✗ (lọt); dòng cuối "n bị bắt · m lọt".
// Bản chép có `.git` = tệp "gitdir: <kho thật>/.git" → cổng Mac (cong_cu/cong_mac.js) đọc được nhánh ket-qua-mac + băm tệp ở sha đã chạy Mac.
// Đột biến Swift bị bắt bởi bài tĩnh thu_IOS3 (A1/A2) VÀ cổng băm "bản máy Mac ĐẠT".
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const GOC = path.resolve(__dirname, '..', '..');
const TEP = ['kiem_tra_truoc_khi_giao.js', 'thiet_ke/HOP_DONG_CAU_NOI_IOS.md', 'viec/IOS-2/bieu_tuong_1024.png', 'viec/IOS-3/dinh_dang_goi.md', 'viec/IOS-3/ke_hoach.md',
  'capacitor.config.json', 'package.json', 'package-lock.json', 'goi_web.json']
  .concat(spawnSync('git', ['ls-files', 'ios', 'ci', 'cong_cu', 'viec/IOS-3/anh_app_store', 'viec/IOS-3/so_anh'], { cwd: GOC, encoding: 'utf8' }).stdout.split('\n').filter(Boolean));
const G = 'ios/App/App/TQDGoi.swift', K = 'ios/App/App/TQDKhung.swift', PL = 'ios/App/App/Info.plist', PV = 'ios/App/App/PrivacyInfo.xcprivacy';
const KB = 'ci/kiem_ban_nop.sh', DB = 'ci/dung_ban_nop.sh', CM = 'cong_cu/cong_mac.js';
const DOT_BIEN = [
  // phiếu F2 (10)
  ['VS-bo-kiem-pos-gia', KB, "ok(!fs.existsSync(path.join(PUB, 'pos_gia.txt')), ", "ok(true || !fs.existsSync(path.join(PUB, 'pos_gia.txt')), "],
  ['VS-nhan-khoa-rong', DB, "process.exit(/^[A-Za-z0-9+\\/]{43}=$/.test(k)&&Buffer.from(k,'base64').length===32?0:1)", 'process.exit(0)'],
  ['VS-cau-vi-tri-khac', KB, 'đúng nơi, đúng phí.', 'đúng nơi, đúng giá.'],
  ['VS-bo-PreciseLocation', PV, 'NSPrivacyCollectedDataTypePreciseLocation', 'NSPrivacyCollectedDataTypeCoarseLocation'],
  ['VS-them-Health', PV, '<string>NSPrivacyCollectedDataTypeUserID</string>', '<string>NSPrivacyCollectedDataTypeHealth</string>'],
  ['VS-tracking-true', PV, '<key>NSPrivacyTracking</key>\n\t<false/>', '<key>NSPrivacyTracking</key>\n\t<true/>'],
  ['VS-cong-nhan-tom-tat-viet-tay', CM, 'return x.status === 0 && Buffer.compare(x.stdout, ban) === 0;', 'return x.status === 0 || ban.length > 0;'],
  ['VS-bo-han-tai-tong', G, '        cf.timeoutIntervalForResource = gio\n', ''],
  ['VS-phien-moi-moi-tep', G, 'guard let d = await layCoChan(u, toiDa: f.co, phien: pTep)', 'let pMoi = phienHan(60); defer { pMoi.invalidateAndCancel() }\n            guard let d = await layCoChan(u, toiDa: f.co, phien: pMoi)'],
  ['VS-khong-go-bo-nghe', K, '            boNghe.forEach { nc.removeObserver($0) }\n', ''],
  ['VS-go-bo-nghe-thanh-chu-thich', K, '            boNghe.forEach { nc.removeObserver($0) }\n', '            // boNghe.forEach { nc.removeObserver($0) }\n'],
  ['VS-deinit-thanh-chu-thich', K, '    deinit { boNghe.forEach', '    // deinit { boNghe.forEach'],
  ['VS-han-tong-thanh-chu-thich', G, '        cf.timeoutIntervalForResource = gio\n', '        // cf.timeoutIntervalForResource = gio\n'],
  ['VS-goi-that-khoa-khac', 'ci/goi_that.json', '"1LR4+EebzmTSa/h7jgWkdY4Omv883us3TgHkitraj1I="', '"2LR4+EebzmTSa/h7jgWkdY4Omv883us3TgHkitraj1I="'],
  ['VS-goi-that-khoa-rong', 'ci/goi_that.json', '"1LR4+EebzmTSa/h7jgWkdY4Omv883us3TgHkitraj1I="', '""'],
  ['VS-info-plist-dia-chi-that', PL, '<key>TQDGoiDiaChi</key>\n\t<string></string>', '<key>TQDGoiDiaChi</key>\n\t<string>https://goi.tuquyduong.com/goi.json</string>'],
  // thêm (chỗ vá khác của IOS-3)
  ['VS-lay-goi-web-tron-pos-that', 'ci/lay_goi_web.sh', 'if [ -z "$POS_GIA" ] && [ "$TRON" -eq 0 ]; then', 'if [ -z "$POS_GIA" ] && [ "$TRON" -eq 0 ] && [ -z "$(doc vite_pos_api)" ]; then'],
  ['VS-kiem-bo-so-khoa', KB, "ok(k32(info.TQDGoiKhoa) && info.TQDGoiKhoa === gt.khoa_cong_khai,", 'ok(true,'],
  ['VS-kiem-bo-localhost', KB, "for (const s of ['localhost', '127.0.0.1', '8791', 'pos_gia'])", "for (const s of ['127.0.0.1', '8791', 'pos_gia'])"],
  ['VS-dung-bo-kiem-bien-ky', DB, '[ -z "$THIEU" ] || dung', 'true || dung'],
  ['VS-dung-in-bien-ky', DB, 'command -v xcodebuild > /dev/null', 'echo "khoá: $ASC_KEY_ID $TEAM_ID"; command -v xcodebuild > /dev/null'],
  ['VS-dung-pos-gia', DB, 'bash ci/lay_goi_web.sh www\n', 'bash ci/lay_goi_web.sh www --pos-gia http://localhost:8790\n'],
  ['VS-cong-mac-co-m', CM, "!/^- Tổng: .* · ĐẠT$/.test(cuoi)", "!/· ĐẠT$/m.test(String(ban))"],
  ['VS-rieng-tu-ngoai-target', 'ios/App/App.xcodeproj/project.pbxproj', '\t\t\t\t7A0C00052F0E000100A1B201 /* PrivacyInfo.xcprivacy in Resources */,\n', ''],
  // chủ quán 03.12 — chặn bản chép chụp ảnh lọt thành bản nộp; E3 sửa cấu hình đúng chỗ Capacitor đọc
  ['VS-kiem-nhan-anh-may-mau', KB, 'ok(anh.length === 0,', 'ok(true,'],
  ['VS-kiem-nhan-appStartPath', KB, "!sv.some((s) => 'appStartPath' in s || 'url' in s)", "!sv.some((s) => 'url' in s)"],
  // lượt Mac 2: appStartPath làm App tắt, ảnh ra màn hình chính mà vẫn "đạt"
  ['VS-mac-nop-khong-chon-man', 'ci/mac_nop.sh', 'hat_giong.js "$P/anh_may_mau.js" "$1" "$2"', 'hat_giong.js "$P/anh_may_mau.js" "" "$2"'],
  ['VS-hat-giong-bo-doi-duong', 'cong_cu/anh_app_store/hat_giong.js', "if(location.pathname!==d)history.replaceState(null,'',d);", ''],
  ['VS-mac-nop-nhan-app-khong-chay', 'ci/mac_nop.sh', `[ "$(grep -c ' /api/' "$LOGA" || true)" -gt "$n" ] || {`, 'true || {'],
  ['VS-cong-mac-bo-ca-bat-buoc', CM, 'const thieu = canCa.filter((m) => !tick.some((s) => m.test(s)));', 'const thieu = [];'],
  ['VS-mac-nop-khoa-thu-khong-tra', 'ci/mac_nop.sh', `trap 'cp "$TAM3/goi_that.goc" ci/goi_that.json' EXIT`, 'true'],
];
const chep = () => {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ios3-db-'));
  for (const t of TEP) { fs.mkdirSync(path.dirname(path.join(tam, t)), { recursive: true }); fs.copyFileSync(path.join(GOC, t), path.join(tam, t)); }
  fs.writeFileSync(path.join(tam, '.git'), 'gitdir: ' + path.join(GOC, '.git') + '\n');
  return tam;
};
const chay = (tam) => spawnSync(process.execPath, [path.join(GOC, 'cong_cu', 'thu_IOS3.js'), tam], { cwd: tam, encoding: 'utf8', timeout: 600000 });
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
  const s = fs.readFileSync(f, 'utf8');
  if (!s.includes(cu)) { console.log(`✗ ${ten}: không thấy chỗ đột biến trong ${tep}`); lot++; fs.rmSync(tam, { recursive: true, force: true }); continue; }
  fs.writeFileSync(f, s.replace(cu, moi));
  const r = chay(tam);
  fs.rmSync(tam, { recursive: true, force: true });
  // rà soát vòng 1: sửa BẤT KỲ chữ nào ở tệp trong danh sách băm cũng làm cổng Mac đỏ → chỉ tính "bị bắt" khi có ca ✗ KHÁC cổng băm (bài riêng có giá trị)
  const doRieng = r.stdout.split('\n').filter((d) => d.startsWith('✗') && !/^✗ A1\/A2\/A4\/C3\/E \d+ tệp trùng bản máy Mac/.test(d));
  if (r.status !== 0 && doRieng.length) { bat++; console.log(`✓ ${ten} bị bắt — ${doRieng[0].slice(0, 110)}`); }
  else { lot++; console.log(`✗ ${ten} LỌT${r.status !== 0 ? ' (chỉ cổng băm Mac đỏ — bài riêng không bắt)' : ''}`); }
}
console.log(`${bat} bị bắt · ${lot} lọt`);
process.exit(lot ? 1 : 0);
