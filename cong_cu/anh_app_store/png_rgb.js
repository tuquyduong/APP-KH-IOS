#!/usr/bin/env node
// IOS-3 E — node cong_cu/anh_app_store/png_rgb.js <vào.png> <ra.png> [rộng cao]
// Ảnh chụp iPhone ảo (simctl, có thể RGBA) → PNG RGB 8 bit KHÔNG kênh trong suốt (App Store từ chối ảnh có alpha). Chỉ BỎ kênh alpha — từ chối nếu có điểm
// ảnh không đục hoàn toàn (alpha < 255: bỏ đi sẽ đổi hình). Không sửa, không cắt, không co ảnh. [rộng cao]: sai cỡ → từ chối. Giữ các khối màu (iCCP, sRGB, gAMA, cHRM, pHYs).
'use strict';
const fs = require('fs');
const zlib = require('zlib');
const [vao, ra, rong, cao] = process.argv.slice(2);
const loi = (s) => { console.error('✗ ' + s); process.exit(1); };
if (!vao || !ra) loi('cách dùng: png_rgb.js <vào.png> <ra.png> [rộng cao]');
const b = fs.readFileSync(vao);
if (!b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) loi(vao + ' không phải PNG');
const khoi = []; let o = 8;
while (o < b.length) { const n = b.readUInt32BE(o); khoi.push({ loai: b.toString('latin1', o + 4, o + 8), du: b.subarray(o + 8, o + 8 + n) }); o += 12 + n; }
const ih = khoi.find((k) => k.loai === 'IHDR').du;
const W = ih.readUInt32BE(0), H = ih.readUInt32BE(4), sau = ih[8], kieu = ih[9];
if (rong && (W !== Number(rong) || H !== Number(cao))) loi(`${vao}: cỡ ${W}×${H}, cần ${rong}×${cao}`);
if (sau !== 8 || ih[12] !== 0 || ![2, 6].includes(kieu)) loi(`${vao}: chỉ nhận PNG 8 bit, không xen kẽ, RGB / RGBA (đang: ${sau} bit, kiểu ${kieu}, xen kẽ ${ih[12]})`);
if (khoi.some((k) => k.loai === 'tRNS')) loi(vao + ' có khối tRNS (trong suốt)');
const bpp = kieu === 6 ? 4 : 3, dong = W * bpp;
const tho = zlib.inflateSync(Buffer.concat(khoi.filter((k) => k.loai === 'IDAT').map((k) => k.du)));
if (tho.length !== H * (dong + 1)) loi(vao + ' dữ liệu ảnh sai độ dài');
const paeth = (a, c, d) => { const p = a + c - d, pa = Math.abs(p - a), pb = Math.abs(p - c), pc = Math.abs(p - d); return pa <= pb && pa <= pc ? a : pb <= pc ? c : d; };
// 1. giải bộ lọc → điểm ảnh
const px = Buffer.alloc(H * dong);
for (let y = 0; y < H; y++) {
  const f = tho[y * (dong + 1)], s = y * (dong + 1) + 1, d = y * dong;
  for (let x = 0; x < dong; x++) {
    const a = x >= bpp ? px[d + x - bpp] : 0, c = y ? px[d - dong + x] : 0, e = y && x >= bpp ? px[d - dong + x - bpp] : 0;
    const v = tho[s + x];
    px[d + x] = (f === 0 ? v : f === 1 ? v + a : f === 2 ? v + c : f === 3 ? v + ((a + c) >> 1) : f === 4 ? v + paeth(a, c, e) : loi('bộ lọc lạ ' + f)) & 255;
  }
}
// 2. RGB (alpha phải 255 mọi điểm)
const R = W * 3, rgb = Buffer.alloc(H * R);
for (let i = 0, j = 0; i < px.length; i += bpp, j += 3) {
  if (bpp === 4 && px[i + 3] !== 255) loi(`${vao}: có điểm ảnh không đục (alpha ${px[i + 3]}) — không bỏ alpha được mà giữ nguyên hình`);
  rgb[j] = px[i]; rgb[j + 1] = px[i + 1]; rgb[j + 2] = px[i + 2];
}
// 3. lọc lại từng dòng (chọn bộ lọc 0/1/2/4 tổng nhỏ nhất) → nén
const ra2 = Buffer.alloc(H * (R + 1)), thu = Buffer.alloc(R);
for (let y = 0; y < H; y++) {
  const d = y * R; let tot = null, best = 0;
  for (const f of [0, 1, 2, 4]) {
    let tong = 0;
    for (let x = 0; x < R; x++) {
      const v = rgb[d + x], a = x >= 3 ? rgb[d + x - 3] : 0, c = y ? rgb[d - R + x] : 0, e = y && x >= 3 ? rgb[d - R + x - 3] : 0;
      const z = (v - (f === 0 ? 0 : f === 1 ? a : f === 2 ? c : paeth(a, c, e))) & 255; thu[x] = z; tong += z < 128 ? z : 256 - z;
    }
    if (tot === null || tong < tot) { tot = tong; best = f; thu.copy(ra2, y * (R + 1) + 1); }
  }
  ra2[y * (R + 1)] = best;
}
const crcBang = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (buf) => { let c = 0xffffffff; for (const x of buf) c = crcBang[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (loai, du) => { const l = Buffer.alloc(4); l.writeUInt32BE(du.length); const t = Buffer.concat([Buffer.from(loai, 'latin1'), du]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(t)); return Buffer.concat([l, t, c]); };
const ih2 = Buffer.from(ih); ih2[9] = 2;
const giu = khoi.filter((k) => ['iCCP', 'sRGB', 'gAMA', 'cHRM', 'pHYs'].includes(k.loai)).map((k) => chunk(k.loai, k.du));
fs.writeFileSync(ra, Buffer.concat([b.subarray(0, 8), chunk('IHDR', ih2), ...giu, chunk('IDAT', zlib.deflateSync(ra2, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
console.log(`✓ ${ra}: ${W}×${H} RGB (từ ${bpp === 4 ? 'RGBA, alpha 255 mọi điểm' : 'RGB'}) · ${fs.statSync(ra).size} byte`);
