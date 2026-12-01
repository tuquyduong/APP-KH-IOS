#!/usr/bin/env node
// Bộ kiểm kho APP-KH-IOS (file luật — máy chỉ sửa khi phiếu ghi ĐÚNG TÊN tệp này ở ## Phạm vi).
// node kiem_tra_truoc_khi_giao.js [--day-du]  → in từng dòng ✓ / ✗, dòng cuối "n đạt · m hỏng", thoát 1 nếu có hỏng.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const GOC = __dirname;
const DAY_DU = process.argv.includes('--day-du');
let dat = 0, hong = 0;
const ok = (dk, ten, chiTiet = '') => { if (dk) { dat++; console.log('✓ ' + ten); } else { hong++; console.log('✗ ' + ten + (chiTiet ? ' — ' + chiTiet : '')); } };
const doc = (p) => { try { return fs.readFileSync(path.join(GOC, p), 'utf8'); } catch { return null; } };
const tepTheoDoi = () => {
  const r = spawnSync('git', ['ls-files', '-z'], { cwd: GOC, encoding: 'utf8' });
  return r.status === 0 ? r.stdout.split('\0').filter(Boolean) : [];
};

// B1 — không bí mật Apple trong kho
const tep = tepTheoDoi();
const DUOI_CAM = /\.(p8|p12|mobileprovision|cer|pem|key)$/i;
ok(!tep.some((p) => DUOI_CAM.test(p)), 'B1 không tệp khoá / chứng chỉ trong kho', tep.filter((p) => DUOI_CAM.test(p)).join(', '));
const CHU_BI_MAT = /-----BEGIN (EC |RSA )?PRIVATE KEY-----/;
const coKhoa = tep.filter((p) => !p.startsWith('tu_chay/') && !p.startsWith('.claude/') && p !== 'kiem_tra_truoc_khi_giao.js'
  && (() => { const s = doc(p); return s != null && CHU_BI_MAT.test(s); })());
ok(coKhoa.length === 0, 'B2 không khoá riêng dạng chữ trong tệp nào', coKhoa.join(', '));

// H1 — hợp đồng cầu nối có khối máy đọc, phiên bản là số
const hd = doc('thiet_ke/HOP_DONG_CAU_NOI_IOS.md') || '';
const m = hd.match(/<!-- HOP_DONG_CAU_NOI_MAY_DOC -->\s*```json\s*([\s\S]*?)```/);
let hop = null; try { hop = m && JSON.parse(m[1]); } catch {}
ok(!!hop && Number.isInteger(hop.phien_ban), 'H1 hợp đồng cầu nối đọc được (khối HOP_DONG_CAU_NOI_MAY_DOC)');

// C1–C3 — cấu hình Capacitor (chỉ kiểm khi đã có)
const cauHinhTen = ['capacitor.config.json', 'capacitor.config.ts', 'capacitor.config.js'].find((p) => doc(p) != null);
if (cauHinhTen) {
  const ch = doc(cauHinhTen);
  ok(!/\bserver\s*["']?\s*:\s*\{[^}]*\burl\s*["']?\s*:/s.test(ch), 'C1 KHÔNG dùng server.url (App tự chứa nội dung)');
  ok(!/CapacitorHttp\s*["']?\s*:\s*\{[^}]*enabled\s*["']?\s*:\s*true/s.test(ch), 'C2 KHÔNG bật CapacitorHttp');
  ok(/com\.tuquyduong\.app/.test(ch), 'C3 appId = com.tuquyduong.app');
}
// C4 — câu xin quyền vị trí đúng nguyên văn chủ quán chốt (khi đã có Info.plist)
const plistTen = 'ios/App/App/Info.plist';
const plist = doc(plistTen);
if (plist != null) {
  const CAU = 'Vị trí chỉ dùng để giao hàng — hãy bấm khi bạn đang ở nơi nhận hàng. Định vị chính xác giúp đơn được giao đúng nơi, đúng phí.';
  const mm = plist.match(/<key>NSLocationWhenInUseUsageDescription<\/key>\s*<string>([\s\S]*?)<\/string>/);
  ok(!!mm && mm[1] === CAU, 'C4 NSLocationWhenInUseUsageDescription đúng nguyên văn');
  ok(!/NSLocationAlways/.test(plist), 'C5 KHÔNG xin vị trí nền');
}

// T — mọi bài thử cong_cu/thu_*.js
for (const f of fs.readdirSync(path.join(GOC, 'cong_cu')).filter((f) => /^thu_.*\.js$/.test(f)).sort()) {
  const r = spawnSync(process.execPath, [path.join('cong_cu', f)].concat(DAY_DU ? ['--day-du'] : []), { cwd: GOC, encoding: 'utf8', timeout: 600000 });
  const cuoi = String(r.stdout || '').trim().split('\n').pop() || '';
  ok(r.status === 0, `T ${f} (${cuoi})`, r.status === 0 ? '' : String(r.stderr || r.stdout || '').split('\n').filter((d) => d.includes('✗')).slice(0, 5).join(' | '));
}

console.log(`${dat} đạt · ${hong} hỏng`);
process.exit(hong ? 1 : 0);
