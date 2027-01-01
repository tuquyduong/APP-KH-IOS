#!/usr/bin/env node
// FACEID-3 — kiểm một cặp { credential, assertion } do khung iPhone sinh, như @simplewebauthn/server của POS kiểm: tên miền, địa chỉ, thử thách, cờ đã xác minh, khoá, chữ ký.
//   node kiem.js <tệp JSON { credential, assertion }>            — cặp ký bằng khoá phần mềm (máy Mac)
//   node kiem.js --trang-thu <kq_cau_noi.jsonl>                  — lệnh 74 (bật), 76 (đăng nhập) của trang thử: khoá thật trong chip của iPhone ảo
// Thử thách cố định của bài thử: bật 01020304, đăng nhập 05060708. Không dùng thư viện (kho này không có @simplewebauthn).
'use strict';
const c = require('crypto'), fs = require('fs');
const b = (s) => Buffer.from(String(s), 'base64url');
const MIEN = 'tuquyduong.com', NGUON = 'https://tuquyduong.com';
const sha = (x) => c.createHash('sha256').update(x).digest();
/** → [] nếu đạt, hoặc danh sách lỗi. */
function kiem({ credential: t, assertion: d }) {
  const loi = [], can = (dk, ten) => { if (!dk) loi.push(ten); };
  if (!t || !t.response || !d || !d.response) return ['thiếu credential / assertion'];
  const kh = (r, loai, thach, ten) => { let j = {}; try { j = JSON.parse(b(r.clientDataJSON).toString('utf8')); } catch { /* báo dưới */ }
    can(j.type === loai && j.challenge === thach && j.origin === NGUON && j.crossOrigin === false, ten + ': clientDataJSON'); };
  kh(t.response, 'webauthn.create', 'AQIDBA', 'bật'); kh(d.response, 'webauthn.get', 'BQYHCA', 'đăng nhập');
  for (const [x, ten] of [[t, 'bật'], [d, 'đăng nhập']]) can(x.id === x.rawId && x.type === 'public-key' && /^[A-Za-z0-9_-]{43}$/.test(x.id), ten + ': mã khoá 32 byte');
  can(t.id === d.id, 'đăng nhập đúng khoá vừa bật');
  // attestationObject: CBOR cố định { fmt: none, attStmt: {}, authData: 164 byte }
  const a = b(t.response.attestationObject), DAU = Buffer.from('a363666d74646e6f6e656761747453746d74a068617574684461746158a4', 'hex');
  can(a.length === DAU.length + 164 && a.subarray(0, DAU.length).equals(DAU), 'bật: vỏ CBOR attestation none');
  const m = a.subarray(DAU.length), id = b(t.id);
  can(m.subarray(0, 32).equals(sha(MIEN)) && m[32] === 0x45 && m.readUInt32BE(33) === 0, 'bật: băm tên miền, cờ có người + đã xác minh + kèm khoá, bộ đếm 0');
  can(m.subarray(37, 53).equals(Buffer.alloc(16)) && m.readUInt16BE(53) === 32 && m.subarray(55, 87).equals(id), 'bật: AAGUID 0 + mã khoá');
  const k = m.subarray(87);
  can(k.subarray(0, 10).toString('hex') === 'a5010203262001215820' && k.subarray(42, 45).toString('hex') === '225820' && k.length === 77, 'bật: khoá công khai COSE ES256');
  const am = b(d.response.authenticatorData);
  can(am.length === 37 && am.subarray(0, 32).equals(sha(MIEN)) && am[32] === 0x05 && am.readUInt32BE(33) === 0, 'đăng nhập: băm tên miền, cờ có người + đã xác minh, bộ đếm 0');
  can(d.response.userHandle === 'AQID', 'đăng nhập: mã người');
  let dung = false;
  try { const pk = c.createPublicKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', x: k.subarray(10, 42).toString('base64url'), y: k.subarray(45, 77).toString('base64url') } });
    dung = c.verify('sha256', Buffer.concat([am, sha(b(d.response.clientDataJSON))]), pk, b(d.response.signature)); } catch { /* khoá không đọc được */ }
  can(dung, 'đăng nhập: chữ ký đúng khoá đã bật');
  return loi;
}
module.exports = { kiem };
if (require.main === module) {
  let v = {};
  if (process.argv[2] === '--trang-thu') {
    const l = fs.readFileSync(process.argv[3], 'utf8').split('\n').filter(Boolean).map((s) => { try { return JSON.parse(s); } catch { return {}; } });
    const kq = (id) => (l.find((x) => x.id === id) || {}).kq || {};
    v = { credential: kq(74).credential, assertion: kq(76).assertion };
    if (kq(75).loi !== 'DA_CO') { console.log('✗ lệnh 75 phải là DA_CO: ' + JSON.stringify(kq(75))); process.exit(1); }
  } else v = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const loi = kiem(v);
  console.log(loi.length ? '✗ ' + loi.join(' | ') : '✓ câu trả lời WebAuthn đúng, chữ ký khớp');
  process.exit(loi.length ? 1 : 0);
}
