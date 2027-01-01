#!/usr/bin/env node
// POS giả cho IOS-1 (A3, C1, C3) — APP-KH chưa có POS giả trong cong_cu/ (đọc danh sách tệp main 01.12). KHÔNG gọi POS thật, KHÔNG dữ liệu khách.
// node cong_cu/pos_gia.js [cổng=8790] [--phuc-vu <thư_mục_gói_web>] [--thu <tệp_lệnh_trang_thử>] [--anh [--that <thư mục dữ liệu thật>]]
//   /api/kh/*, /api/nd/* → 404 { loi: 'POS_GIA' } (App web hiện chữ mặc định, như khi POS chưa mở CORS cho capacitor://localhost)
//   --phuc-vu: phục vụ thêm gói web tĩnh ở cùng cổng (để chụp ảnh App web trên Linux, cùng gói, cùng POS giả).
// CORS mở cho capacitor://localhost + http://localhost:* (giống POS thật sẽ mở, hợp đồng cầu nối mục 4).
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const a = process.argv.slice(2);
const CONG = Number(a.find((x) => /^\d+$/.test(x)) || 8790);
const i = a.indexOf('--phuc-vu');
const WWW = i >= 0 ? path.resolve(a[i + 1]) : null;
const j = a.indexOf('--thu');
const LENH = j >= 0 ? path.resolve(a[j + 1]) : null;
// IOS-3 E3 --anh: dữ liệu MẪU cho ảnh App Store, theo hợp đồng /api/kh (APP-KH thiet_ke/HOP_DONG_API_KH.md v26 — chỉ đọc). Món, giá, nhóm lấy từ
// APP-KH thiet_ke/app_kh_demo.html (bản demo chủ quán đã duyệt: CATS, PRODUCTS — giá size đầu). Khách mẫu "Khách Tứ Quý" 0900 000 000 — KHÔNG dữ liệu khách thật.
const ANH = a.includes('--anh');
// IOS-4 B1/B2 --anh [--menu <tệp>]: có menu thật (mặc định viec/IOS-4/menu_that.json — chat điền) → /api/kh/menu + ảnh món theo menu đó; menu sai → DỪNG.
const k = a.indexOf('--menu');
let MENU = null;
if (ANH) try { MENU = require('./anh_app_store/menu.js').docMenu(k >= 0 ? path.resolve(a[k + 1]) : undefined); } catch (e) { console.error('✗ menu thật sai — ' + e.message); process.exit(1); }
// IOS-ANH A1/A2 --that <thư mục> (vd viec/IOS-ANH/pos_that — chat lấy bằng .github/workflows/menu_that.yml): GET /api/kh/<cửa> có tệp api/<cửa>.json → NGUYÊN byte tệp;
// GET trùng đường dẫn một tệp trong tep/ → ảnh (loại theo byte đầu). Đọc thư mục MỖI lần gọi (chat lấy lại dữ liệu → không phải sửa mã). Không gọi mạng ngoài.
// Cửa khác: như --anh, khách mẫu khớp dữ liệu thật (hạng = hạng thu_bac cao thứ hai trong hang.json, bỏ hạng tên "TEST"; 120 điểm; ví 250.000đ; 2 voucher; không đơn).
const t = a.indexOf('--that');
const THAT = t >= 0 ? path.resolve(a[t + 1] || '.') : null;
if (THAT && !fs.existsSync(path.join(THAT, 'api'))) { console.error('✗ --that: không có thư mục ' + path.join(THAT, 'api')); process.exit(1); }
function tepTrong(goc, duong) { // tệp thường nằm TRONG goc (chặn ../), không có → null
  const f = path.resolve(goc, '.' + duong);
  return f.startsWith(goc + path.sep) && fs.existsSync(f) && fs.statSync(f).isFile() ? f : null;
}
function kieuAnh(b) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length > 8 && b.toString('latin1', 1, 4) === 'PNG') return 'image/png';
  if (b.length > 12 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'image/webp';
  return 'application/octet-stream';
}
const laTest = (h) => /test/i.test(String((h && h.ten) || ''));
function hangMau() { // hạng thu_bac cao thứ hai (chỉ một hạng → hạng đó), bỏ hạng tên có chữ "test"; không đọc được → null (App ẩn thẻ — K3, không bịa)
  let ds = []; try { ds = JSON.parse(fs.readFileSync(path.join(THAT, 'api', 'hang.json'), 'utf8')).data || []; } catch { return null; }
  ds = ds.filter((h) => h && Number.isInteger(h.id) && !laTest(h)).sort((x, y) => (y.thu_bac || 0) - (x.thu_bac || 0));
  const h = ds[1] || ds[0];
  return h ? { id: h.id, ten: h.ten, phan_tram: h.phan_tram, phan_tram_nhom_dac_biet: h.phan_tram_nhom_dac_biet, het_han: null } : null;
}
// dong_y_phien_ban 4 = PHIEN_BAN_CHINH_SACH của App web 8e9b4e4 (src/chinhSach.js:6; trước là 2 ở cec6887) → App không bật màn hỏi đồng ý lại. App web tăng bản → sửa số này.
const khachThat = () => ({ ...KHACH, email: null, gioi_tinh: null, hang: hangMau(), so_du_vi: 250000, qua_chao_mung: null, dong_y_phien_ban: 4, the_vi: false, dia_chi_ds: [] });
const VOUCHER_MAU = [
  { id: 1, code: 'TQDMAU10', reward_name: 'Giảm 10% đồ uống', discount_type: 'percent', discount_value: 10, expires_at: '2027-01-31T23:59:59', status: 'active', min_order: 0, giam_ship: false, mo_ta: '', nguon: null },
  { id: 2, code: 'TQDMAU20K', reward_name: 'Giảm 20.000đ cho đơn từ 100.000đ', discount_type: 'fixed', discount_value: 20000, expires_at: '2027-01-31T23:59:59', status: 'active', min_order: 100000, giam_ship: false, mo_ta: '', nguon: null }];
function traThat(p) { // cửa cần đăng nhập của khách mẫu --that; null → như --anh
  const d = p.replace(/^\/api\/kh/, '');
  if (p === '/api/nd/ban-dang-chay') { // kho nội dung: có tệp nd/ban-dang-chay.json → nguyên tệp; chưa có → chỉ bật Kiểu Highlands (chủ quán chọn ở /admin 09–10.12)
    const f = tepTrong(path.join(THAT, 'nd'), '/ban-dang-chay.json');
    const nd = f ? JSON.parse(fs.readFileSync(f, 'utf8')) : { success: true, khong_doi: false, so_ban: 0, gia_tri: { 'menu.kieuHL': true } };
    // Ảnh App Store (chat iPhone 01.01.2027): KHÔNG mặc áo dịp lễ theo ngày chụp (Hồ Gươm 30/12–02/01, Tết…) — ảnh nộp Apple dùng quanh năm.
    nd.gia_tri = { ...(nd.gia_tri || {}), 'dip.macNgay': '', 'hien.dip.duongLich': false, 'hien.dip.tet': false, 'dip.tet.batNgay': false };
    return nd;
  }
  if (d === '/dang-nhap/mat-khau' || d === '/dang-nhap/xac-minh') return { token: 'anh-app-store', khach: khachThat() };
  if (d === '/toi') return { khach: khachThat() };
  if (d === '/diem') return { points: 120, history: [] };
  if (d === '/voucher') return { data: VOUCHER_MAU, ma_khach_moi: [] };
  if (d === '/vi') return { trang: 1, con_nua: false, qua_chao_mung: null, data: [] };
  if (d === '/don') return { trang: 1, con_nua: false, data: [] };
  if (d === '/qua') return { diem: 120, data: [] };
  if (d === '/qua-da-doi' || d === '/gift-card/da-mua') return { data: [] };
  return null;
}
const NHOM = [['tra', 'Trà Đông Y'], ['ep', 'Nước ép Rau Củ Quả Thực Dưỡng'], ['cf', 'Cà phê'], ['ds', 'Dưỡng Sinh – Dưỡng Thể'], ['hq', 'Hoa quả']];
const MON = [['tra-duong-nhan', 'Trà Dưỡng Nhan', 39000, 'tra', ['Đẹp da']], ['tra-ngoc-thanh', 'Trà Ngọc Thanh Thơm Người', 39000, 'tra', ['Đẹp da', 'Giải nhiệt']],
  ['tra-pho-nhi', 'Trà Phổ Nhĩ Minh mục', 45000, 'tra', ['Tỉnh táo', 'Ấm bụng'], 'Phổ Nhĩ chín ủ lâu năm, vị êm, hậu ngọt. Thêm cúc hoa và kỷ tử, uống ấm sau bữa ăn.', 'Trà Phổ Nhĩ chín, cúc hoa, kỷ tử'],
  ['tra-luc-bao', 'Trà Lục Bảo', 39000, 'tra', ['Giải nhiệt']], ['ep-hong-tan-sinh', 'Hồng Tân Sinh', 45000, 'ep', ['Đẹp da', 'Bổ khí']],
  ['ep-thanh-tan-duong', 'Thanh Tân Dưỡng', 45000, 'ep', ['Giải nhiệt']], ['cf-den', 'Cà phê Đen', 25000, 'cf', ['Tỉnh táo']], ['cf-nau', 'Cà phê Nâu', 29000, 'cf', ['Tỉnh táo']],
  ['cf-muoi', 'Cà phê Muối', 35000, 'cf', ['Tỉnh táo']], ['ds-tau-hu', 'Tàu hũ Mộc Quế Hoa', 35000, 'ds', ['Giải nhiệt']], ['ds-nep-cam', 'Nếp Cẩm Xoài', 39000, 'ds', ['Ấm bụng']],
  ['ds-canh-dai-bo', 'Canh Đại Bổ', 69000, 'ds', ['Bổ khí', 'Ấm bụng']], ['ds-sup-le', 'Súp lê Thanh Phế', 45000, 'ds', ['Giải nhiệt']],
  ['ds-linh-chi', 'Linh Chi', 35000, 'ds', ['Ngủ ngon', 'Bổ khí']], ['hq-theo-ngay', 'Hoa quả theo ngày', 35000, 'hq', [], 'Hoa quả tươi theo ngày, đã cắt sẵn đóng hộp.']];
const KHACH = { sdt: '0900000000', ten: 'Khách Tứ Quý', ngay_tao: '2026-11-01 09:00', xung_ho: null, dia_chi: null, ngay_sinh: null, qr: 'TQD0900000000',
  hang: null, so_du_vi: 0, co_mat_khau: true, co_pin: false };
function traAnh(phuong, p) { // đường /api/kh/* và /api/nd/* — trả null → 404
  const d = p.replace(/^\/api\/kh/, '');
  if (p === '/api/nd/ban-dang-chay') return { success: true, khong_doi: false, so_ban: 0, gia_tri: {} };
  if (d === '/menu' && MENU) return { data: MENU.mon.map((m, i) => { const n = MENU.nhom.find((x) => x.ma === m.nhom);
    return { ma: m.ma, ten: m.ten, nhom: m.nhom, nhom_ten: n.ten, nhom_thu_tu: n.thu_tu, gia: m.gia, con_hang: true, gia_hang: [], nhu_cau: [], the_chat: [], mo_ta: m.mo_ta,
      cong_dung: '', thanh_phan: '', anh: m.duong_anh, thu_tu: i }; }) };
  if (d === '/menu') return { data: MON.map(([ma, ten, gia, nhom, nc, moTa, tp], i) => ({ ma, ten, nhom, nhom_ten: NHOM.find((n) => n[0] === nhom)[1],
    nhom_thu_tu: NHOM.findIndex((n) => n[0] === nhom), gia, con_hang: true, gia_hang: [], nhu_cau: nc, the_chat: [], mo_ta: moTa || '', cong_dung: '', thanh_phan: tp || '', anh: null, thu_tu: i })) };
  if (d === '/dang-nhap/mat-khau' || d === '/dang-nhap/xac-minh') return { token: 'anh-app-store', khach: KHACH };
  if (d === '/toi') return { khach: KHACH };
  if (d === '/gio-hoat-dong') return { bay_gio: null, dang_mo: true, nhan_don: true, hom_nay: { mo: '07:00', dong: '22:00' }, mo_lai_luc: null, thong_bao: '', lich_tuan: [], ngay_nghi: [] };
  if (['/hang', '/chuong-trinh', '/quang-cao', '/goi-nap', '/voucher', '/vi', '/don', '/kho-qua', '/qua-cua-toi'].includes(d.split('?')[0])) return { data: [], ma_khach_moi: [], trang: 1, con_nua: false };
  if (d === '/gio-vang') return { dang_chay: false, mon: [] };
  if (d === '/diem') return { points: 0, history: [] };
  return null;
}
// IOS-5 C2 — GET /api/kh/the-vi: Bearer đúng ('the-vi-thu', token THỬ — không phải token khách) → tệp .pkpass MẪU (ZIP chỉ-lưu có pass.json, KHÔNG ký:
// iPhone ảo báo không phải thẻ hợp lệ → khung trả LOI_TAI, phiếu chấp nhận) · sai / thiếu → 401 KH_TOKEN_SAI · ?loi=THE_VI_CHUA_CAI → 503 mã đó. Không in token.
function zipMau(ten, noiDung) {
  const d = Buffer.from(noiDung), t = Buffer.from(ten), crc = require('zlib').crc32(d);
  const dau = Buffer.alloc(30); dau.writeUInt32LE(0x04034b50, 0); dau.writeUInt16LE(10, 4); dau.writeUInt32LE(crc, 14); dau.writeUInt32LE(d.length, 18);
  dau.writeUInt32LE(d.length, 22); dau.writeUInt16LE(t.length, 26);
  const tt = Buffer.alloc(46); tt.writeUInt32LE(0x02014b50, 0); tt.writeUInt16LE(20, 4); tt.writeUInt16LE(10, 6); tt.writeUInt32LE(crc, 16); tt.writeUInt32LE(d.length, 20);
  tt.writeUInt32LE(d.length, 24); tt.writeUInt16LE(t.length, 28);
  const cuoi = Buffer.alloc(22); cuoi.writeUInt32LE(0x06054b50, 0); cuoi.writeUInt16LE(1, 8); cuoi.writeUInt16LE(1, 10); cuoi.writeUInt32LE(46 + t.length, 12);
  cuoi.writeUInt32LE(30 + t.length + d.length, 16);
  return Buffer.concat([dau, t, d, tt, t, cuoi]);
}
function theVi(req, res) {
  const loi = (st, code) => { res.writeHead(st, { 'content-type': 'application/json' }); res.end(JSON.stringify({ error: code, code })); };
  if (req.headers.authorization !== 'Bearer the-vi-thu') return loi(401, 'KH_TOKEN_SAI');
  if (new URL(req.url, 'http://x').searchParams.get('loi') === 'THE_VI_CHUA_CAI') return loi(503, 'THE_VI_CHUA_CAI');
  const pass = { formatVersion: 1, passTypeIdentifier: 'pass.com.tuquyduong.thu', serialNumber: 'THU-0900000000', teamIdentifier: 'THU', organizationName: 'Tứ Quý Đường (thử)',
    description: 'Thẻ hội viên MẪU — không ký', storeCard: {} };
  res.writeHead(200, { 'content-type': 'application/vnd.apple.pkpass' });
  res.end(zipMau('pass.json', JSON.stringify(pass)));
}
const KIEU = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.txt': 'text/plain' };
http.createServer((req, res) => {
  const nguon = req.headers.origin || '';
  if (/^capacitor:\/\/localhost$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(nguon)) {
    res.setHeader('Access-Control-Allow-Origin', nguon);
    res.setHeader('Access-Control-Allow-Headers', 'content-type, authorization');
  }
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  console.log(req.method, p);
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  // IOS-2 C2/D1 — điều khiển trang thử: GET /thu/lenh trả tệp lệnh (rồi xoá: mỗi lệnh một lần); POST /thu/bao ghi một dòng "BAO <json>" vào nhật ký.
  if (LENH && p === '/thu/lenh') {
    // IOS-6: tệp lệnh lớn (luuTep 2 MB) còn đang ghi → JSON dở: KHÔNG trả, KHÔNG xoá (lượt Mac 2: lệnh 28 / 32 mất vì trang nhận nửa tệp)
    let s = '{}'; try { const t = fs.readFileSync(LENH, 'utf8'); JSON.parse(t); s = t; fs.rmSync(LENH); } catch {}
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); return res.end(s);
  }
  if (p === '/thu/bao' && req.method === 'POST') {
    let b = ''; req.on('data', (c) => { if (b.length < 65536) b += c; });
    return req.on('end', () => { console.log('BAO ' + b.replace(/\s*\n\s*/g, ' ')); res.writeHead(204); res.end(); });
  }
  if (THAT && req.method === 'GET') { // IOS-ANH A1: dữ liệu công khai thật — nguyên byte
    const fj = p.startsWith('/api/kh/') ? tepTrong(path.join(THAT, 'api'), p.slice('/api/kh'.length) + '.json') : null;
    if (fj) { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(fs.readFileSync(fj)); }
    const fa = p.startsWith('/api/') ? tepTrong(path.join(THAT, 'tep'), p) : null;
    if (fa) { const b = fs.readFileSync(fa); res.writeHead(200, { 'content-type': kieuAnh(b), 'cache-control': 'public, max-age=31536000, immutable' }); return res.end(b); }
  }
  if (THAT && p.startsWith('/api/')) { const kq = traThat(p); if (kq) { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify(kq)); } }
  if (p === '/api/kh/the-vi') return theVi(req, res); // IOS-5 C2 — thẻ Ví (cả chế độ thường lẫn --anh)
  const anhMon = ANH && MENU && MENU.mon.find((m) => m.duong_anh === p); // hợp đồng /api/kh v21: ảnh ở /api/pos/products/anh/<id món>/<phiên bản>, không token
  if (anhMon) { res.writeHead(200, { 'content-type': KIEU[path.extname(anhMon.tep_anh).toLowerCase()], 'cache-control': 'public, max-age=31536000, immutable' });
    return fs.createReadStream(anhMon.tep_anh).pipe(res); }
  if ((ANH || THAT) && p.startsWith('/api/')) { const kq = traAnh(req.method, p); res.writeHead(kq ? 200 : 404, { 'content-type': 'application/json' }); return res.end(JSON.stringify(kq || { error: 'Không có', code: 'POS_GIA' })); }
  if (p.startsWith('/api/') || !WWW) { res.writeHead(404, { 'content-type': 'application/json' }); return res.end('{"loi":"POS_GIA"}'); }
  let f = path.join(WWW, p);
  if (!f.startsWith(WWW) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(WWW, 'index.html');
  res.writeHead(200, { 'content-type': KIEU[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(CONG, '127.0.0.1', () => console.log(`POS giả http://localhost:${CONG}` + (WWW ? ` + gói web ${WWW}` : '')));
