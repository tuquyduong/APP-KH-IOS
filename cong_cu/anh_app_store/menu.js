#!/usr/bin/env node
// IOS-4 B1–B3 — menu THẬT cho ảnh App Store (chat điền viec/IOS-4/menu_that.json + viec/IOS-4/anh_mon/ từ danh sách chủ quán; máy không điền).
// Dùng chung: cong_cu/pos_gia.js --anh (trả /api/kh/menu + ảnh), anh_app_store/hat_giong.js (máy mẫu), ci/mac_nop.sh (đường dẫn màn 2 / 3).
// node cong_cu/anh_app_store/menu.js [--menu <tệp> | --that <thư mục pos_that>]  → in "<màn 2> <màn 3>" (vd "menu/tra mon/tra-sen"); menu sai → ✗ + dòng sai, thoát 1.
// Không có tệp → null: POS giả dùng mẫu IOS-3 nguyên, màn "menu" + "mon/tra-pho-nhi-minh-muc" như IOS-3.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const MAC_DINH = path.join(__dirname, '..', '..', 'viec', 'IOS-4', 'menu_that.json');
const MA = /^[a-z0-9-]{1,40}$/;
// slug như App web (bản dựng ab97385: `eh`, `Z1`, `mv` — route /mon/:slug; /menu/:nhom so eh(nhom)) — B4 thử trên gói web thật
const eh = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const slug = (m, ds) => { const c = eh(m.ten) || eh(m.ma); return ds.some((o) => o.ma !== m.ma && (eh(o.ten) || eh(o.ma)) === c) ? `${c}-${eh(m.ma)}` : c; };
function coAnh(b) { // [rộng, cao] của JPEG / WebP, không đọc được → null
  if (b[0] === 0xff && b[1] === 0xd8) for (let i = 2; i + 8 < b.length; i += 2 + b.readUInt16BE(i + 2)) {
    if (b[i] !== 0xff) return null;
    if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(b[i + 1])) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
  }
  if (b.length >= 30 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') {
    const c = b.toString('latin1', 12, 16);
    if (c === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (c === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >>> 14) & 0x3fff) + 1]; }
    if (c === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  }
  return null;
}
function docMenu(tep = MAC_DINH) {
  if (!fs.existsSync(tep)) return null;
  const s = fs.readFileSync(tep, 'utf8'), dong = s.split('\n');
  let j; try { j = JSON.parse(s); } catch (e) { throw new Error(`${tep}: không phải JSON — ${e.message}`); }
  const sai = (muc, x, vi) => { // dòng = dòng đầu có mã của mục (tính từ đầu mảng của mục)
    const ma = x && typeof x.ma === 'string' ? JSON.stringify(x.ma) : null, tu = Math.max(0, dong.findIndex((d) => d.includes(`"${muc.split('[')[0]}"`)));
    const n = ma ? dong.findIndex((d, i) => i >= tu && d.includes(ma)) : -1;
    throw new Error(`${tep} dòng ${(n >= 0 ? n : tu) + 1}: ${muc}${ma ? ` (ma ${ma})` : ''} — ${vi}`);
  };
  if (!j || typeof j !== 'object' || Array.isArray(j) || Object.keys(j).sort().join() !== 'mon,nhom') sai('nhom', null, 'tệp phải đúng dạng { "nhom": [...], "mon": [...] }');
  for (const k of ['nhom', 'mon']) if (!Array.isArray(j[k]) || !j[k].length) sai(k, null, `"${k}" phải là mảng có ít nhất một mục`);
  const thuMuc = path.join(path.dirname(tep), 'anh_mon'), daCo = new Set();
  const kiem = (muc, x, khoa, can) => {
    if (!x || typeof x !== 'object' || Array.isArray(x)) sai(muc, null, 'phải là một đối tượng { … }');
    const la = Object.keys(x).filter((k) => !khoa.includes(k)); if (la.length) sai(muc, x, `khoá lạ: ${la.join(', ')} (chỉ ${khoa.join(', ')})`);
    for (const k of can) if (!(k in x)) sai(muc, x, `thiếu ${k}`);
    if (typeof x.ma !== 'string' || !MA.test(x.ma)) sai(muc, x, 'ma phải khớp ^[a-z0-9-]{1,40}$');
    if (daCo.has(muc[0] + x.ma)) sai(muc, x, 'ma trùng mục khác'); daCo.add(muc[0] + x.ma);
    if (typeof x.ten !== 'string' || !x.ten.trim()) sai(muc, x, 'ten phải là chữ, không rỗng');
  };
  j.nhom.forEach((n, i) => { kiem(`nhom[${i}]`, n, ['ma', 'ten', 'thu_tu'], ['ma', 'ten', 'thu_tu']);
    if (!Number.isInteger(n.thu_tu) || n.thu_tu < 0) sai(`nhom[${i}]`, n, 'thu_tu phải là số nguyên ≥ 0'); });
  const mon = j.mon.map((m, i) => {
    const muc = `mon[${i}]`;
    kiem(muc, m, ['ma', 'ten', 'nhom', 'gia', 'mo_ta', 'anh'], ['ma', 'ten', 'nhom', 'gia']);
    if (!j.nhom.some((n) => n.ma === m.nhom)) sai(muc, m, `nhom "${m.nhom}" không có trong "nhom"`);
    if (!Number.isInteger(m.gia) || m.gia < 0) sai(muc, m, 'gia phải là số nguyên ≥ 0 (đồng)');
    if (m.mo_ta != null && typeof m.mo_ta !== 'string') sai(muc, m, 'mo_ta phải là chữ');
    let duong = null, tepAnh = null;
    if (m.anh != null) {
      if (typeof m.anh !== 'string' || !/^[A-Za-z0-9._-]+\.(jpe?g|webp)$/i.test(m.anh)) sai(muc, m, 'anh phải là tên tệp .jpg / .webp trong anh_mon/ hoặc null');
      tepAnh = path.join(thuMuc, m.anh);
      if (!fs.existsSync(tepAnh)) sai(muc, m, `anh: không có tệp ${tepAnh}`);
      const b = fs.readFileSync(tepAnh), c = coAnh(b);
      if (!c || c[0] !== c[1]) sai(muc, m, `anh ${m.anh}: phải là ảnh JPEG / WebP vuông (đọc được ${c ? c.join('×') : 'không rõ cỡ'})`);
      duong = `/api/pos/products/anh/${m.ma}/${crypto.createHash('sha256').update(b).digest('hex').slice(0, 8)}`; // hợp đồng /api/kh v21: tương đối, có phiên bản
    }
    return { ma: m.ma, ten: m.ten, nhom: m.nhom, gia: m.gia, mo_ta: m.mo_ta || '', duong_anh: duong, tep_anh: tepAnh };
  });
  return { nhom: j.nhom, mon };
}
function chon(menu) { // nhóm đầu (thu_tu nhỏ nhất có món; bằng nhau → nhóm có món đứng trước, như App web `k1`) + món đầu của nhóm đó
  const dau = (n) => menu.mon.findIndex((m) => m.nhom === n.ma);
  const nhom = menu.nhom.filter((n) => dau(n) >= 0).sort((a, b) => a.thu_tu - b.thu_tu || dau(a) - dau(b))[0];
  return { nhom, mon: menu.mon[dau(nhom)] };
}
const man = (menu) => { if (!menu) return ['menu', 'mon/tra-pho-nhi-minh-muc']; const c = chon(menu); return ['menu/' + eh(c.nhom.ma), 'mon/' + slug(c.mon, menu.mon)]; };
// IOS-ANH — menu THẬT nguyên byte POS (viec/IOS-ANH/pos_that/api/menu.json, đọc lúc chạy). Màn 2 = "menu" (Kiểu Highlands: mở hộp "Chọn nhóm món" bằng nút);
// màn 3 = món đầu của nhóm đầu (nhom_ds theo thu_tu, nhóm có món) ưu tiên món có ảnh + mô tả, rồi món có ảnh, rồi món đầu. Sai dạng → lỗi.
function chonThat(thuMuc) {
  const j = JSON.parse(fs.readFileSync(path.join(thuMuc, 'api', 'menu.json'), 'utf8'));
  const ds = Array.isArray(j && j.data) ? j.data.filter((m) => m && typeof m.ma === 'string' && typeof m.ten === 'string') : [];
  if (!ds.length) throw new Error(`${thuMuc}/api/menu.json: không có món`);
  const nhomDs = (Array.isArray(j.nhom_ds) && j.nhom_ds.length ? j.nhom_ds.map((n) => ({ ma: n.ma, thu_tu: n.thu_tu }))
    : [...new Map(ds.map((m) => [m.nhom, { ma: m.nhom, thu_tu: m.nhom_thu_tu }])).values()]).filter((n) => ds.some((m) => m.nhom === n.ma));
  const dau = (n) => ds.findIndex((m) => m.nhom === n.ma);
  const nhom = nhomDs.sort((a, b) => (a.thu_tu ?? 1e9) - (b.thu_tu ?? 1e9) || dau(a) - dau(b))[0];
  const trong = ds.filter((m) => m.nhom === nhom.ma);
  const mon = trong.find((m) => m.anh && (m.mo_ta || m.gioi_thieu || m.cong_dung)) || trong.find((m) => m.anh) || trong[0];
  return { nhom, mon, ds };
}
const manThat = (thuMuc) => { const c = chonThat(thuMuc); return ['menu', 'mon/' + slug(c.mon, c.ds)]; };
module.exports = { docMenu, chon, man, slug, MAC_DINH, chonThat, manThat };
if (require.main === module) {
  const k = process.argv.indexOf('--menu'), th = process.argv.indexOf('--that');
  if (th > 0) try { console.log(manThat(path.resolve(process.argv[th + 1] || '.')).join(' ')); process.exit(0); } catch (e) { console.error('✗ ' + e.message); process.exit(1); }
  try { console.log(man(docMenu(k > 0 ? path.resolve(process.argv[k + 1]) : MAC_DINH)).join(' ')); } catch (e) { console.error('✗ ' + e.message); process.exit(1); }
}
