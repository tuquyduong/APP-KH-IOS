#!/usr/bin/env node
// IOS-7 C1 — bảng Chia sẻ (TQDKhung.luuTep) chỉ dọn tệp khi bảng THẬT SỰ đóng (A1–A4) + dấu hiệu dương tính cho 2 ca Mac (B1 ca V2 30, B2 ca D C1).
// node cong_cu/thu_IOS7.js [thư_mục_gốc]  (mặc định: thư mục đang đứng). Dòng cuối "n đạt · m hỏng".
// Swift không dịch được trên Linux → đọc mã đã bỏ chú thích (cong_cu/doc_swift.js), so từng câu của hàm báo; hai dòng mới của ci/mac_dung.sh
// chạy THẬT bằng bash với nhật ký giả (xcrun / LOGT giả). Chạy thật trên iPhone ảo ở lượt Mac.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const GOC = path.resolve(process.argv.slice(2).find((a) => !a.startsWith('--')) || '.');
let dat = 0, hong = 0;
const ok = (dk, ten) => { if (dk) { dat++; console.log('✓ ' + ten); } else { hong++; console.log('✗ ' + ten); } };
const doc = (p) => { try { return fs.readFileSync(path.join(GOC, p), 'utf8'); } catch { return ''; } };
const bamTep = (p) => { try { return crypto.createHash('sha256').update(fs.readFileSync(path.join(GOC, p))).digest('hex'); } catch { return ''; } };
const DS = (() => { try { return require(path.join(GOC, 'cong_cu/doc_swift.js')); } catch { return { boCT: (s) => s, than: () => '' }; } })();
const { boCT, than } = DS;
const swC = boCT(doc('ios/App/App/TQDKhung.swift'));
const md = doc('ci/mac_dung.sh');
const tLT = than(swC, '@objc func luuTep(');
const tXong = than(tLT, 'vc.completionWithItemsHandler');
const cau = tXong.split('\n').map((s) => s.trim()).filter(Boolean); // câu của hàm báo: [0] đầu closure … [n-1] "}"

// ---- A1 — khách huỷ một lựa chọn BÊN TRONG bảng (Mail, Lưu vào Tệp…) → bảng còn mở: bỏ qua, không xoá, không trả, giữ choTep
ok(cau[0] === 'vc.completionWithItemsHandler = { [weak self, weak vc] loai, xong, _, loi in',
  'A1 hàm báo nhận (loai, xong, _, loi); giữ vc YẾU (không vòng giữ nhau bảng ↔ hàm báo)');
const mBo = /^if (.+) \{ return \}$/.exec(cau[1] || '');
const ve = mBo ? mBo[1].split('&&').map((s) => s.trim()) : [];
// IOS-9 C1: bỏ vế `loi == nil` (huỷ trong Zalo báo kèm lỗi mà bảng còn mở → vẫn chờ) — còn ĐÚNG 3 vế
for (const v of ['loai != nil', '!xong', 'vc?.presentingViewController != nil']) ok(ve.includes(v), `A1 câu ĐẦU của hàm báo bỏ qua khi có vế \`${v}\``);
ok(ve.length === 3 && !ve.includes('loi == nil'), `A1 câu bỏ qua đủ ĐÚNG 3 vế nối bằng && (không vế loi == nil — IOS-9 C1) và chỉ return (${ve.length} vế)`);
const sau = cau.slice(2);
ok(sau[0] === 'TQDKhung.xoaTepTam()' && sau[1] === 'guard self?.choTep === call else { return }' && sau[2] === 'self?.choTep = nil' && sau.length === 5 && sau[4] === '}'
  && cau.slice(0, 2).every((c) => !/xoaTepTam|choTep|resolve/.test(c)),
'A1/A2 xoá tệp, nhả choTep, trả lời đều nằm SAU câu bỏ qua (bỏ qua = không xoá, không trả, giữ chỗ)');

// ---- A2 — mọi trường hợp khác: dọn + 3 nhánh trả
ok(sau[3] === 'call.resolve(xong ? ["da_chia_se": true] : loi != nil ? ["loi": "LOI"] : ["loi": "HUY"])',
  'A2 trả đúng 3 nhánh: xong → { da_chia_se: true }; có lỗi → { loi: LOI }; còn lại (bảng đóng, không xong) → { loi: HUY }');

// ---- A3 — present có khối hoàn tất NSLog. Phương án A (chủ quán 10.12, Câu hỏi 1): KHÔNG kiểm presentedViewController ngay sau present —
// iOS 26 gắn bảng trễ (lượt Mac 1 4aa2f59: kiểm đồng bộ → LOI + xoá tệp trong khi bảng vẫn hiện, ảnh c12).
const PRESENT = 'man.present(vc, animated: true) { NSLog("TQDKhung: bảng Chia sẻ đã hiện") }';
const iP = tLT.indexOf(PRESENT);
const dongSau = iP < 0 ? [] : tLT.slice(iP).split('\n').map((s) => s.trim()).filter(Boolean); // câu kế tiếp (chú thích đã bỏ)
ok(iP > 0 && (tLT.match(/\.present\(/g) || []).length === 1 && (swC.match(/bảng Chia sẻ đã hiện/g) || []).length === 1,
  'A3 man.present(vc, animated: true) có khối hoàn tất NSLog "TQDKhung: bảng Chia sẻ đã hiện" (một chỗ duy nhất — chỉ in khi bảng hiện thật)');
ok(iP > 0 && dongSau[1] === '}' && dongSau[2] === '}' && dongSau.length === 3 && !/presentedViewController\s*!==|isBeingPresented/.test(tLT)
  && tLT.indexOf('self.choTep = call') > 0 && tLT.indexOf('self.choTep = call') < iP,
'A3 (phương án A) present là câu CUỐI của luuTep: không kiểm đồng bộ presentedViewController sau present (iOS 26 gắn bảng trễ → LOI oan); giữ choTep TRƯỚC present');

// ---- A4 — hợp đồng giữ như IOS-6
const gs = [...tLT.matchAll(/call\.get\w+\("([^"]*)"\)/g)].map((m) => m[1]);
const dungCall = [...tLT.matchAll(/\bcall\s*(\.\s*\w+|\[)/g)].map((m) => m[1].replace(/\s/g, ''));
const ma = [...new Set([...tLT.matchAll(/\["(\w+)": ([^\]]+)\]/g)].map((m) => m[1] + ':' + m[2]))].sort();
ok(/@objc func luuTep\(_ call: CAPPluginCall\)/.test(swC) && JSON.stringify(gs) === '["ten","noi_dung"]' && dungCall.every((x) => x === '.getString' || x === '.resolve')
  && JSON.stringify(ma) === '["da_chia_se:true","loi:\\"HUY\\"","loi:\\"LOI\\""]',
`A4 hàm luuTep(ten, noi_dung) giữ tên + tham số; chỉ trả da_chia_se / LOI / HUY (${ma.join(', ')})`);
// IOS-9: hợp đồng = bản App KH chép ở commit PHIEU: IOS-9 (3ab6a0a, mục 2c v3); hop_dong_v2.js chỉ đổi CAU_NOI 2 → 3
ok(bamTep('thiet_ke/HOP_DONG_CAU_NOI_IOS.md') === '95fe38ebaa8d933dfa0caf1e10f9709d2f82da7ed989eb1e898023ae8d8bfb06'
  && bamTep('cong_cu/hop_dong_v2.js') === 'a99805454b4be9192d4d0d1590e02dc99a55988587d82fb29cadf540fe1d55f2',
'A4 hợp đồng cầu nối (thiet_ke/HOP_DONG_CAU_NOI_IOS.md, bản main 38e7793b kho APP-KH, mục 2d v4 — FACEID-3) + bản máy đọc (cong_cu/hop_dong_v2.js, CAU_NOI 4) trùng byte');

// ---- B1 — ca V2 30: ngoài "treo đến hết giờ" phải thấy dòng NSLog "đã hiện" của khung trong nhật ký hệ thống
const tC = (md.match(/^cau_noi_c\(\) \{\n[\s\S]*?\n\}\n/m) || [''])[0]; // như thu_IOS6 (bash: ngoặc trong chuỗi không cân → không dùng than)
const d = tC.split('\n').map((s) => s.trim());
const i30 = d.findIndex((s) => s.startsWith('lenh 30 TQDKhung luuTep '));
const nsl = (/NSLog\("(TQDKhung: bảng Chia sẻ đã hiện)"\)/.exec(swC) || [])[1];
const B1 = [`local hien; hien=$(xcrun simctl spawn "$UDID" log show --last 3m --predicate 'process == "App"' --style compact 2>/dev/null | grep -c '${nsl}')`,
  'if [ "${hien:-0}" -ge 1 ]; then ghi "- ✓ V2 30b bảng Chia sẻ đã hiện (nhật ký khung: $hien dòng)"; else ghi "- ✗ V2 30b bảng Chia sẻ KHÔNG hiện (nhật ký khung thiếu dòng đã hiện)"; HONG=1; fi'];
ok(!!nsl && i30 > 0 && d[i30 + 1] === B1[0] && d[i30 + 2] === B1[1],
  'B1 mac_dung: NGAY sau lệnh 30 đếm dòng NSLog của khung (chuỗi trùng Swift) trong nhật ký hệ thống App; thiếu → ✗ + HONG=1');
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ios7-'));
const chayB1 = (nk) => { // chạy THẬT 2 dòng của mac_dung với xcrun giả (in nhật ký giả từ tệp)
  const f = path.join(tam, 'nk.txt'); fs.writeFileSync(f, nk);
  const r = spawnSync('bash', ['-c', `set -uo pipefail; NKF="$1"; xcrun() { cat "$NKF"; }; ghi() { echo "$1"; }; HONG=0; UDID=x\nf() {\n${d[i30 + 1]}\n${d[i30 + 2]}\n}; f; echo "HONG=$HONG"`, '_', f],
    { encoding: 'utf8' });
  return (r.stdout || '').trim();
};
const coHien = chayB1('2026-12-10 App[1:2] TQDKhung: trang nạp xong\n2026-12-10 App[1:2] TQDKhung: bảng Chia sẻ đã hiện\n');
const khongHien = chayB1('2026-12-10 App[1:2] TQDKhung: trang nạp xong\n'), rong = chayB1('');
ok(i30 > 0 && /- ✓ V2 30b .*1 dòng/.test(coHien) && /HONG=0$/.test(coHien) && /- ✗ V2 30b/.test(khongHien) && /HONG=1$/.test(khongHien) && /HONG=1$/.test(rong),
  `B1 chạy thật: có dòng "đã hiện" → ✓ (HONG=0); chỉ treo, không dòng / nhật ký rỗng → ✗ HONG=1 (${coHien.split('\n').pop()}, ${khongHien.split('\n').pop()}, ${rong.split('\n').pop()})`);

// ---- B2 — ca D C1: chấm SỐ lời goiSanSang của App web bị đoạn tiêm chặn ≥ 1 (không chỉ cờ "chan" gói tự khai ở dòng dau)
const dm = md.split('\n');
const SO = `SO_CHAN=$(grep '^BAO {"nhat_ky":"\\(THU2\\|NEN\\|TAT\\)","su":"goi_goiSanSang"' "$LOGT" | grep -c '"chan":true')`;
const C1 = `ca "C1 gói không báo (THU2, NEN, TAT) chặn goiSanSang của chính App web" test -n "$CA_CHAN" -a "$(echo "$CA_CHAN" | grep -vc '"chan":true')" = 0 -a "\${SO_CHAN:-0}" -ge 1`;
const iSo = dm.indexOf(SO), iC1 = dm.indexOf(C1);
ok(iSo > 0 && iC1 > iSo && dm.filter((s) => s.startsWith('ca "C1 ')).length === 1 && dm.some((s, i) => i > iSo && i < iC1 && s.includes('lời gọi goiSanSang bị chặn: $SO_CHAN')),
  'B2 mac_dung: SO_CHAN = số lời goi_goiSanSang của THU2 / NEN / TAT bị chặn; ca C1 đòi thêm SO_CHAN ≥ 1 (một ca C1)');
try {
  const chayB2 = (dong) => { // chạy THẬT dòng SO_CHAN + ca C1 của mac_dung với LOGT giả
    const f = path.join(tam, 'pos.log'); fs.writeFileSync(f, dong.join('\n') + '\n');
    const r = spawnSync('bash', ['-c', `set -uo pipefail; LOGT="$1"; HONG=0; GOI=x; ghi() { echo "$1"; }\n${dm.find((s) => s.startsWith('ca() {')) || ''}\n`
      + `CA_CHAN=$(grep '^BAO {"nhat_ky":"\\(THU2\\|NEN\\|TAT\\)","su":"dau"' "$LOGT")\n${iSo > 0 ? SO : ''}\n${iC1 > 0 ? C1 : 'false'}\necho "HONG=$HONG"`, '_', f], { encoding: 'utf8' });
    return (r.stdout || '').trim();
  };
  const dau = ['BAO {"nhat_ky":"THU2","su":"dau","t":1,"chi":{"chan":true}}', 'BAO {"nhat_ky":"NEN","su":"dau","t":2,"chi":{"chan":true}}'];
  const chan = 'BAO {"nhat_ky":"THU2","su":"goi_goiSanSang","t":3,"chi":{"chan":true}}';
  const a = chayB2(dau.concat(chan)), b = chayB2(dau), c = chayB2(dau.concat('BAO {"nhat_ky":"THU1","su":"goi_goiSanSang","t":4,"chi":{"chan":false}}'));
  ok(/- ✓ D C1/.test(a) && /HONG=0$/.test(a) && /- ✗ D C1/.test(b) && /HONG=1$/.test(b) && /HONG=1$/.test(c),
    'B2 chạy thật: có ≥ 1 lời goiSanSang của App web bị chặn → ✓; chỉ có cờ "chan" tự khai (0 lời) / lời của gói CÓ báo → ✗ HONG=1');
} finally { fs.rmSync(tam, { recursive: true, force: true }); }

console.log(`${dat} đạt · ${hong} hỏng`);
process.exit(hong ? 1 : 0);
