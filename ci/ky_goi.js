#!/usr/bin/env node
// IOS-2 B2 — ký gói web cho tự cập nhật. Định dạng + luật: viec/IOS-3/dinh_dang_goi.md (bản hiện hành). Bên Swift làm y hệt: ios/App/App/TQDGoi.swift (bộ véc-tơ chung cong_cu/vec_thu_goi.json).
// node ci/ky_goi.js --so <số> [--dung] <thư_mục_www> <thư_mục_ra>   (số đã ký: PHẢI > giờ Unix lúc dựng mọi bản App đang lưu hành và tăng mỗi lần ký — dùng --so $(date +%s) SAU khi dựng; ký lại cùng gói với số mới = gói mới với khung)
//   Khoá riêng Ed25519: biến môi trường TQD_GOI_KHOA_RIENG (base64 PKCS8 DER). KHÔNG đọc tệp khoá, KHÔNG in khoá riêng. IOS-3 chạy trong workflow có bí mật.
//   Ghi <ra>/goi.json + chép mọi tệp của www (cùng đường dẫn). --dung: goi.json công tắc (dung: true, không tệp) — khung quay về gói gốc.
// Dùng làm thư viện: chuoiKy, kiemGoi, khoaCongKhai, duongDanHopLe (bài thử + bộ véc-tơ).
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const CO_GOI_JSON = 256 * 1024, CO_TOI_DA = 30 * 1024 * 1024;
const KY_TU = /^[A-Za-z0-9._~@+-]$/;

const duongDanHopLe = (p) => typeof p === 'string' && p.length <= 512
  && p.split('/').every((d) => d !== '' && d !== '.' && d !== '..' && [...d].every((c) => KY_TU.test(c)));
const chuoiKy = (g) => Buffer.from(`TQD-GOI\ndinh_dang=${g.dinh_dang}\nso=${g.so}\nsha=${g.sha}\ncau_noi=${g.cau_noi}\ndung=${g.dung ? 1 : 0}\ntep=${g.tep.length}\n`
  + g.tep.map((t) => `${t.bam_sha256} ${t.co} ${t.duong_dan}\n`).join(''), 'utf8');
const khoaCongKhai = (k) => Buffer.from(k.export({ format: 'jwk' }).x, 'base64url').toString('base64');
const hex = (s, n) => typeof s === 'string' && new RegExp(`^[0-9a-f]{${n}}$`).test(s);
const so = (x) => Number.isSafeInteger(x);

// Kiểm goi.json (byte) → { ma, goi }. Thứ tự + mã y hệt TQDGoi.kiem (Swift).
function kiemGoi(du, khoa, cauNoi) {
  if (du.length > CO_GOI_JSON) return { ma: 'QUA_LON' };
  let g; try { g = JSON.parse(du.toString('utf8')); } catch { return { ma: 'DINH_DANG' }; }
  if (!g || typeof g !== 'object' || Array.isArray(g) || g.dinh_dang !== 2 || !so(g.so) || g.so < 1 || !hex(g.sha, 40) || !so(g.cau_noi) || g.cau_noi < 1 || typeof g.dung !== 'boolean'
    || !Array.isArray(g.tep) || !g.tep.every((t) => t && typeof t === 'object' && typeof t.duong_dan === 'string' && hex(t.bam_sha256, 64) && so(t.co) && t.co >= 0)
    || typeof g.chu_ky !== 'string' || !/^[A-Za-z0-9+/]{86}==$/.test(g.chu_ky)) return { ma: 'DINH_DANG' };
  if (!g.tep.every((t) => duongDanHopLe(t.duong_dan)) || new Set(g.tep.map((t) => t.duong_dan.toLowerCase())).size !== g.tep.length) return { ma: 'DUONG_DAN' };
  let dung = false;
  try {
    const k = Buffer.from(khoa, 'base64');
    const pk = crypto.createPublicKey({ key: { kty: 'OKP', crv: 'Ed25519', x: k.toString('base64url') }, format: 'jwk' });
    dung = k.length === 32 && crypto.verify(null, chuoiKy(g), pk, Buffer.from(g.chu_ky, 'base64'));
  } catch {}
  if (!dung) return { ma: 'CHU_KY' };
  if (g.dung) return { ma: 'OK', goi: g };
  if (g.cau_noi > cauNoi) return { ma: 'CAU_NOI' };
  if (!g.tep.every((t) => t.co <= CO_TOI_DA) || g.tep.reduce((a, t) => a + t.co, 0) > CO_TOI_DA) return { ma: 'QUA_CO' };
  if (!g.tep.some((t) => t.duong_dan === 'index.html')) return { ma: 'THIEU_INDEX' };
  return { ma: 'OK', goi: g };
}

function chay(args) {
  const soKy = args[0] === '--so' ? Number(args[1]) : NaN; if (args[0] === '--so') args = args.slice(2);
  if (!so(soKy) || soKy < 1) throw new Error('thiếu --so <số> (số đã ký: nguyên, PHẢI > giờ Unix lúc dựng mọi bản App đang lưu hành và tăng mỗi lần ký — dùng $(date +%s) lúc ký; khung bỏ số ≤ gói đang chạy hoặc gói gốc)');
  const dungLai = args[0] === '--dung'; if (dungLai) args = args.slice(1);
  const [www, ra] = args;
  if (!www || !ra) throw new Error('cách dùng: node ci/ky_goi.js --so <số> [--dung] <thư_mục_www> <thư_mục_ra>');
  const b64 = process.env.TQD_GOI_KHOA_RIENG || '';
  if (!b64) throw new Error('thiếu biến môi trường TQD_GOI_KHOA_RIENG (khoá riêng Ed25519, base64 PKCS8 DER — đặt từ GitHub Secrets, không để trong tệp)');
  let rieng; try { rieng = crypto.createPrivateKey({ key: Buffer.from(b64, 'base64'), format: 'der', type: 'pkcs8' }); } catch { throw new Error('TQD_GOI_KHOA_RIENG không phải khoá riêng PKCS8 hợp lệ'); }
  if (rieng.asymmetricKeyType !== 'ed25519') throw new Error('TQD_GOI_KHOA_RIENG phải là khoá Ed25519');
  const doc = (p) => { try { return fs.readFileSync(path.join(www, p), 'utf8'); } catch { return null; } };
  const sha = (doc('goi_web.txt') || '').trim();
  if (!hex(sha, 40)) throw new Error(`${www}/goi_web.txt phải là SHA 40 ký tự của main APP-KH (ci/lay_goi_web.sh ghi)`);
  let cauNoi; try { cauNoi = JSON.parse(doc('cau_noi.json')).cau_noi; } catch {}
  if (!so(cauNoi) || cauNoi < 1) throw new Error(`${www}/cau_noi.json thiếu hoặc sai ({ "cau_noi": <số> } — hợp đồng cầu nối §1)`);
  const liet = (d) => fs.readdirSync(path.join(www, d), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? liet(path.posix.join(d, e.name)) : [path.posix.join(d, e.name)]);
  const tep = dungLai ? [] : liet('').sort().map((p) => { const b = fs.readFileSync(path.join(www, p)); return { duong_dan: p, bam_sha256: crypto.createHash('sha256').update(b).digest('hex'), co: b.length }; });
  const g = { dinh_dang: 2, so: soKy, sha, cau_noi: cauNoi, dung: dungLai, tep };
  g.chu_ky = crypto.sign(null, chuoiKy(g), rieng).toString('base64');
  const r = kiemGoi(Buffer.from(JSON.stringify(g)), khoaCongKhai(crypto.createPublicKey(rieng)), cauNoi);
  if (r.ma !== 'OK') throw new Error(`gói không qua luật của khung: ${r.ma}` + (r.ma === 'DUONG_DAN' ? ' (tên tệp chỉ được A-Z a-z 0-9 . _ ~ @ + - và /)' : ''));
  fs.mkdirSync(ra, { recursive: true });
  for (const t of tep) { fs.mkdirSync(path.dirname(path.join(ra, t.duong_dan)), { recursive: true }); fs.copyFileSync(path.join(www, t.duong_dan), path.join(ra, t.duong_dan)); }
  fs.writeFileSync(path.join(ra, 'goi.json'), JSON.stringify(g));
  console.log(`✓ goi.json ${dungLai ? 'CÔNG TẮC DỪNG' : tep.length + ' tệp'} · số ${soKy} · sha ${sha} · cau_noi ${cauNoi} → ${ra}`);
  console.log(`  khoá CÔNG KHAI (Info.plist TQDGoiKhoa): ${khoaCongKhai(crypto.createPublicKey(rieng))}`);
}

if (require.main === module) {
  try { chay(process.argv.slice(2)); } catch (e) { console.error('✗ ' + e.message); process.exit(1); }
}
module.exports = { chuoiKy, kiemGoi, khoaCongKhai, duongDanHopLe, CO_GOI_JSON, CO_TOI_DA };
