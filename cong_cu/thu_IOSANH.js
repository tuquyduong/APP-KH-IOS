#!/usr/bin/env node
// IOS-ANH A5 — ảnh App Store với dữ liệu công khai THẬT: POS giả --that (nguyên byte cửa + ảnh, cửa thiếu tệp → hành vi cũ, không gọi mạng ngoài),
// khách mẫu khớp hạng thật (không hạng "TEST"), máy mẫu (giỏ trống, 2 việc hôm nay), mac_nop.sh 6 màn đúng tên.
// node cong_cu/thu_IOSANH.js [thư_mục_gốc]  → dòng cuối "n đạt · m hỏng". Đọc dữ liệu ở viec/IOS-ANH/pos_that lúc chạy (chat lấy lại → bài vẫn đúng).
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { spawn, spawnSync } = require('child_process');
const GOC = path.resolve(process.argv.slice(2).find((a) => !a.startsWith('--')) || '.');
const THAT = path.join(GOC, 'viec/IOS-ANH/pos_that');
let dat = 0, hong = 0;
const ok = (dk, ten) => { if (dk) { dat++; console.log('✓ ' + ten); } else { hong++; console.log('✗ ' + ten); } };
const doc = (p) => { try { return fs.readFileSync(path.join(GOC, p), 'utf8'); } catch { return null; } };
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'iosanh-'));
const lay = (url) => new Promise((xong) => http.get(url, (r) => { const c = []; r.on('data', (x) => c.push(x)); r.on('end', () => xong({ st: r.statusCode, kieu: r.headers['content-type'] || '', b: Buffer.concat(c) })); })
  .on('error', () => xong({ st: 0, kieu: '', b: Buffer.alloc(0) })));
const posGia = (cong, ...a) => new Promise((xong) => {
  const p = spawn(process.execPath, [path.join(GOC, 'cong_cu/pos_gia.js'), String(cong), ...a], { cwd: GOC });
  let ra = ''; p.stdout.on('data', (x) => { ra += x; if (/POS giả http/.test(ra)) xong({ p, song: true }); }); p.stderr.on('data', (x) => { ra += x; });
  p.on('exit', () => xong({ p, song: false })); setTimeout(() => xong({ p, song: false }), 5000);
});
const json = (r) => { try { return JSON.parse(r.b.toString('utf8')); } catch { return null; } };

(async () => {
  const CONG = 18830 + Math.floor(Math.random() * 500);
  // ---- A1 — nguyên byte 3 cửa + 2 ảnh
  const p1 = await posGia(CONG, '--anh', '--that', THAT);
  ok(p1.song, 'A1 POS giả chạy với --anh --that viec/IOS-ANH/pos_that');
  const cua = ['menu', 'hang', 'giao/cai-dat'], saiCua = [];
  for (const c of cua) {
    const r = await lay(`http://127.0.0.1:${CONG}/api/kh/${c}`), goc = fs.readFileSync(path.join(THAT, 'api', c + '.json'));
    if (r.st !== 200 || !/application\/json/.test(r.kieu) || !r.b.equals(goc)) saiCua.push(`${c}: ${r.st} ${r.b.length}/${goc.length} byte`);
  }
  ok(saiCua.length === 0, 'A1 GET /api/kh/menu · hang · giao/cai-dat = NGUYÊN byte tệp pos_that/api' + (saiCua.length ? ' — ' + saiCua.join('; ') : ''));
  const mucLuc = JSON.parse(fs.readFileSync(path.join(THAT, 'muc_luc.json'), 'utf8'));
  const anh = [mucLuc.anh.find((x) => x.includes('/nhom/')), mucLuc.anh.find((x) => x.includes('/products/anh/'))].filter(Boolean), saiAnh = [];
  for (const a of anh) {
    const r = await lay(`http://127.0.0.1:${CONG}${a}`), b = fs.readFileSync(path.join(THAT, 'tep', a));
    const kieu = b[0] === 0xff && b[1] === 0xd8 ? 'image/jpeg' : b.toString('latin1', 8, 12) === 'WEBP' ? 'image/webp' : b.toString('latin1', 1, 4) === 'PNG' ? 'image/png' : '?';
    if (r.st !== 200 || r.kieu !== kieu || !r.b.equals(b)) saiAnh.push(`${a}: ${r.st} ${r.kieu} (cần ${kieu})`);
  }
  ok(anh.length === 2 && saiAnh.length === 0, 'A1 2 ảnh mẫu (ảnh nhóm + ảnh món) = nguyên byte, đúng loại theo byte đầu' + (saiAnh.length ? ' — ' + saiAnh.join('; ') : ''));

  // ---- A2 — khách mẫu khớp dữ liệu thật
  const hangDs = JSON.parse(fs.readFileSync(path.join(THAT, 'api/hang.json'), 'utf8')).data;
  const hopLe = hangDs.filter((h) => !/test/i.test(h.ten)).sort((x, y) => y.thu_bac - x.thu_bac), canHang = hopLe[1] || hopLe[0];
  const toi = json(await lay(`http://127.0.0.1:${CONG}/api/kh/toi`)), k = toi && toi.khach;
  const diem = json(await lay(`http://127.0.0.1:${CONG}/api/kh/diem`)), vc = json(await lay(`http://127.0.0.1:${CONG}/api/kh/voucher`));
  const don = json(await lay(`http://127.0.0.1:${CONG}/api/kh/don?trang=1`));
  ok(!!k && !!k.hang && hangDs.some((h) => h.id === k.hang.id) && !/test/i.test(k.hang.ten) && k.hang.id === canHang.id,
    `A2 khách mẫu: hạng = một id trong hang.json, thu_bac cao thứ hai, KHÔNG hạng tên "TEST" (cần "${canHang && canHang.ten}", được "${k && k.hang && k.hang.ten}")`);
  // 01.01.2027: trước đây không có bản App web thì lặng lẽ lấy 2 → ảnh lượt 4 dính màn "Cập nhật điều khoản" (App web đã lên bản 4). Nay thiếu bản → HỎNG, không đoán.
  // Chỉ tin bản App web ĐÚNG SHA goi_web.json (bản sẽ nằm trong ảnh); bản chép cũ ở /tmp thì bỏ qua.
  const shaWeb = JSON.parse(fs.readFileSync('goi_web.json', 'utf8')).sha;
  let banCS = NaN; for (const d of [process.env.APPKH_DOC, '/tmp/appkh-anh'].filter(Boolean)) { try {
    if (require('child_process').execFileSync('git', ['-C', d, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim() !== shaWeb) continue;
    banCS = Number(/PHIEN_BAN_CHINH_SACH = (\d+)/.exec(fs.readFileSync(d + '/src/chinhSach.js', 'utf8'))[1]); break; } catch {} }
  ok(!!k && k.so_du_vi === 250000 && diem && diem.points === 120 && vc && Array.isArray(vc.data) && vc.data.length === 2 && vc.data.every((v) => v.status === 'active' && v.expires_at > '2026-12-31')
    && don && Array.isArray(don.data) && don.data.length === 0 && k.dong_y_phien_ban >= banCS,
  `A2 khách mẫu: 120 điểm, ví 250.000đ, 2 voucher còn hạn, không đơn dở, đã đồng ý chính sách bản ${banCS}`);
  const noi = json(await lay(`http://127.0.0.1:${CONG}/api/nd/ban-dang-chay?co=0`));
  ok(!!noi && noi.gia_tri && noi.gia_tri['menu.kieuHL'] === true, 'A4 kho nội dung POS giả: Kiểu Menu Highlands (có hộp "Chọn nhóm món")');
  p1.p.kill();

  // ---- A1 — cửa không có tệp → hành vi POS giả cũ (--anh)
  const thieu = path.join(tam, 'thieu'); fs.mkdirSync(path.join(thieu, 'api'), { recursive: true });
  fs.copyFileSync(path.join(THAT, 'api/hang.json'), path.join(thieu, 'api/hang.json'));
  const p2 = await posGia(CONG + 1, '--anh', '--that', thieu), p3 = await posGia(CONG + 2, '--anh');
  const m2 = await lay(`http://127.0.0.1:${CONG + 1}/api/kh/menu`), m3 = await lay(`http://127.0.0.1:${CONG + 2}/api/kh/menu`);
  const tb = await lay(`http://127.0.0.1:${CONG + 1}/api/kh/thong-bao/chung`);
  ok(p2.song && p3.song && m2.st === 200 && m2.b.equals(m3.b) && tb.st === 404 && /POS_GIA/.test(tb.b.toString()),
    'A1 cửa không có tệp (menu, thong-bao/chung) → như POS giả --anh cũ');
  // hạng "TEST" thu_bac cao nhất / thứ hai vẫn không được chọn
  fs.writeFileSync(path.join(thieu, 'api/hang.json'), JSON.stringify({ success: true, data: [{ id: 9, ten: 'TEST', thu_bac: 5 }, { id: 8, ten: 'test 2', thu_bac: 4 }, { id: 2, ten: 'Bạc', thu_bac: 1 }, { id: 1, ten: 'Vàng', thu_bac: 2 }] }));
  const p4 = await posGia(CONG + 3, '--anh', '--that', thieu), t4 = json(await lay(`http://127.0.0.1:${CONG + 3}/api/kh/toi`));
  ok(!!t4 && t4.khach && t4.khach.hang && t4.khach.hang.id === 2, 'A2 hạng tên có "TEST" xếp cao nhất → vẫn bỏ, chọn hạng cao thứ hai còn lại');
  [p2, p3, p4].forEach((x) => x.p.kill());

  // ---- A1 — không gọi mạng ngoài trong pos_gia.js
  const pg = (doc('cong_cu/pos_gia.js') || '').replace(/\/\/[^\n]*/g, '');
  ok(!!pg && !/require\(['"]https['"]\)|http\.(get|request)\(|fetch\(|net\.connect|https?:\/\/(?!x['"]|localhost|127\.0\.0\.1|\(localhost)/.test(pg), 'A1 pos_gia.js không có địa chỉ http(s):// ra ngoài, không gọi mạng');

  // ---- A3 — máy mẫu: giỏ trống, 2 việc hôm nay, bỏ menu cũ
  const f = path.join(tam, 'hg.js');
  const r = spawnSync(process.execPath, [path.join(GOC, 'cong_cu/anh_app_store/hat_giong.js'), f, 'kehoach', '', '--that', THAT], { encoding: 'utf8' });
  const ls = {}; try { new Function('localStorage', 'location', 'history', fs.readFileSync(f, 'utf8'))({ setItem: (x, v) => { ls[x] = v; } }, { pathname: '/kehoach' }, {}); } catch {}
  let kh = null; try { kh = JSON.parse(ls.kh_kehoach); } catch {}
  const homNay = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
  ok(r.status === 0 && ls.kh_gio === '[]' && !('kh_menu' in ls) && !!kh && kh.v === 1 && kh.viec.length === 2 && kh.viec.every((v) => v.ngay === homNay && /^\d\d:\d\d$/.test(v.gio) && v.tieu && v.xong === false),
    'A3 hat_giong --that: giỏ trống, bỏ menu đã nhớ, Kế hoạch 2 việc HÔM NAY (giờ VN)');
  const f2 = path.join(tam, 'hg2.js');
  spawnSync(process.execPath, [path.join(GOC, 'cong_cu/anh_app_store/hat_giong.js'), f2, 'menu', 'css:.hl-chon', '--that', THAT]);
  ok(/querySelector\(c\.slice\(4\)\)/.test(fs.existsSync(f2) ? fs.readFileSync(f2, 'utf8') : ''), 'A4 hat_giong bấm hộ theo bộ chọn "css:…" (nút "Chọn nhóm món")');

  // ---- A4 — màn 3 = món đầu nhóm đầu có ảnh; mac_nop.sh 6 màn đúng tên
  const c = spawnSync(process.execPath, [path.join(GOC, 'cong_cu/anh_app_store/menu.js'), '--that', THAT], { encoding: 'utf8' });
  const menu = JSON.parse(fs.readFileSync(path.join(THAT, 'api/menu.json'), 'utf8'));
  const nhomDau = [...menu.nhom_ds].filter((n) => menu.data.some((m) => m.nhom === n.ma)).sort((a, b) => a.thu_tu - b.thu_tu)[0];
  const [m2s, m3s] = c.stdout.trim().split(' ');
  const eh = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const mon = menu.data.find((m) => 'mon/' + eh(m.ten) === m3s || ('mon/' + eh(m.ten) + '-' + eh(m.ma)) === m3s);
  ok(c.status === 0 && m2s === 'menu' && !!mon && mon.nhom === nhomDau.ma && !!mon.anh, `A4 menu.js --that: màn 2 "menu", màn 3 = món có ảnh của nhóm đầu (${c.stdout.trim()})`);
  const mn = doc('ci/mac_nop.sh') || '';
  const dong = (mn.match(/^MAN=\((.*)\)$/m) || [, ''])[1], ten = [...dong.matchAll(/"([^"|]+)\|/g)].map((x) => x[1]);
  ok(ten.join() === '1_trang_chu,2_menu,3_mon,4_trac_nghiem,5_ke_hoach,6_uu_dai' && /"2_menu\|\$MAN_MENU\|\$BAM_MENU"/.test(dong) && /"6_uu_dai\|uudai\|"/.test(dong)
    && /BAM_MENU="css:\.hl-chon"/.test(mn) && /pos_gia\.js "\$CONG" --anh \$\{THAT:\+--that "\$THAT"\}/.test(mn) && /menu\.js --that "\$THAT"/.test(mn)
    && /hat_giong\.js "\$P\/anh_may_mau\.js" "\$1" "\$2" \$\{THAT:\+--that "\$THAT"\}/.test(mn),
  'A4 mac_nop.sh: 6 màn đúng tên (2 Menu mở "Chọn nhóm món", 6 Ưu đãi), POS giả + máy mẫu dùng dữ liệu thật — ' + ten.join(' '));

  fs.rmSync(tam, { recursive: true, force: true });
  console.log(`${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
