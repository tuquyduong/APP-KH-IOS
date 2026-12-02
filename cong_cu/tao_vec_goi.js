#!/usr/bin/env node
// IOS-2 E1 — ký bộ véc-tơ chung cong_cu/vec_thu_goi.json bằng cặp khoá Ed25519 THỬ tạo lúc chạy (phiếu B0: chỉ trong bộ nhớ, không in, không commit).
// node cong_cu/tao_vec_goi.js <tệp_ra.json>   → ghi { khoa, cau_noi_toi_da, ca: [{ ten, mong, du_b64 }] } (tệp ra phải NGOÀI kho — thư mục tạm).
// Dùng làm thư viện: require(...).taoVec() → cùng đối tượng (bài thử Node), không ghi tệp.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { chuoiKy, khoaCongKhai } = require(path.join(__dirname, '..', 'ci', 'ky_goi.js'));

function taoVec(vecTep = path.join(__dirname, 'vec_thu_goi.json')) {
  const v = JSON.parse(fs.readFileSync(vecTep, 'utf8'));
  const { privateKey, publicKey } = crypto.generateKeyPairSync('ed25519');
  const khac = crypto.generateKeyPairSync('ed25519').privateKey;
  const ky = (g, k) => { try { return crypto.sign(null, chuoiKy(g), k).toString('base64'); } catch { return crypto.sign(null, chuoiKy(v.mau), k).toString('base64'); } };
  const tron = (g, them) => { const o = { ...g }; for (const [k, x] of Object.entries(them || {})) if (x === null) delete o[k]; else o[k] = x; return o; };
  const ca = v.ca.map((c) => {
    let s;
    if (c.tho != null) s = c.tho;
    else {
      const g = tron(v.mau, c.truoc);
      let chuKy = ky(g, c.ky === 'khoa_khac' ? khac : privateKey);
      if (c.ky === 'lat_byte') { const b = Buffer.from(chuKy, 'base64'); b[10] ^= 1; chuKy = b.toString('base64'); }
      if (c.chu_ky_dau) chuKy = c.chu_ky_dau + chuKy.slice(1);
      const o = tron({ ...g, chu_ky: chuKy }, c.sau);
      if (c.dem) o.x = 'a'.repeat(c.dem);
      s = JSON.stringify(o);
      if (c.thay) { if (!s.includes(c.thay[0])) throw new Error(`véc-tơ ${c.ten}: không thấy "${c.thay[0]}"`); s = s.replace(c.thay[0], c.thay[1]); }
    }
    return { ten: c.ten, mong: c.mong, du_b64: Buffer.from(s, 'utf8').toString('base64') };
  });
  return { khoa: khoaCongKhai(publicKey), cau_noi_toi_da: v.cau_noi_toi_da, ca };
}

if (require.main === module) {
  const ra = process.argv[2];
  if (!ra) { console.error('✗ thiếu tệp ra'); process.exit(1); }
  fs.writeFileSync(ra, JSON.stringify(taoVec()));
  console.log('✓ đã ký bộ véc-tơ → ' + ra);
}
module.exports = { taoVec };
