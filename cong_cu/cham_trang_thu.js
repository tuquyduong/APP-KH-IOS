#!/usr/bin/env node
// IOS-5 C3/C5 — chấm kết quả trang thử cầu nối trên iPhone ảo (ci/mac_dung.sh cau_noi_c gọi; thu_IOS5 thử trên Linux bằng kết quả giả).
// node cong_cu/cham_trang_thu.js <kq.jsonl> <ra.json> <pos_gia_thu.log> <thư_mục_kq>
//   ghi <ra.json> (mảng kết quả thô), in mỗi ca một dòng "- ✓ V2 …" / "- ✗ V2 …" (vào tom_tat.md), thoát 0 khi mọi ca đạt.
// Mong đợi theo phiếu IOS-5: iPhone ảo KHÔNG có APNs (9: registrationError / hết giờ là đúng); thẻ mẫu không ký → LOI_TAI; bảng Chia sẻ không bấm được.
'use strict';
const fs = require('fs');
const path = require('path');
const [vao, ra, logPos, thuMuc] = process.argv.slice(2);
const l = fs.readFileSync(vao, 'utf8').split('\n').filter(Boolean).map((s) => { try { return JSON.parse(s); } catch { return { tho: s }; } });
fs.writeFileSync(ra, JSON.stringify(l, null, 1));
const kq = (id) => { const x = l.find((y) => y.id === id); return x ? (x.kq || { loi_plugin: x.loi }) : {}; };
const doc = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };
const anh = (t) => { try { return fs.statSync(path.join(thuMuc, t)).size > 0; } catch { return false; } };
const pos = doc(logPos), logApp = doc(path.join(thuMuc, 'log_trang_thu.txt'));
const nghe = l.filter((x) => typeof x.nghe === 'string' && x.nghe.startsWith('PushNotifications.registration')).map((x) => x.nghe.split('.')[1]);
let hong = 0;
const ca = (dk, ten, chi) => { if (!dk) hong++; console.log(`- ${dk ? '✓' : '✗'} V2 ${ten} (${JSON.stringify(chi).slice(0, 140)})`); };
ca((kq(1) || {}).cau_noi === 2, '1 thongTin cau_noi 2', kq(1));
ca(['prompt', 'granted', 'denied'].includes(kq(20).receive) && anh('c9a_quyen.png'), '9a PushNotifications.checkPermissions → receive', kq(20));
ca(l.some((x) => x.id === 21 && x.kq !== undefined) && anh('c9_dang_ky.png'), '9 register chạy; sự kiện: ' + (nghe.join(',') || 'không (hết giờ — đúng)'), kq(21));
ca(kq(22).loi === 'LOI_TAI' || kq(22).da_them === true, '11 token đúng → thẻ mẫu không ký: LOI_TAI', kq(22));
ca(kq(23).loi === 'LOI_TAI' && kq(23).ma === 'KH_TOKEN_SAI', '11 token sai → LOI_TAI ma KH_TOKEN_SAI', kq(23));
ca(kq(24).loi === 'LOI_TAI' && kq(24).ma === 'THE_VI_CHUA_CAI', '11 chưa cài → LOI_TAI ma THE_VI_CHUA_CAI', kq(24));
const soGoi = (pos.match(/^GET \/api\/kh\/the-vi$/gm) || []).length;
ca(kq(25).loi === 'LOI_TAI' && kq(25).ma === '' && soGoi === 3, `11 địa chỉ đầy đủ → LOI_TAI, không gửi (POS giả nhận ${soGoi}/3 lời)`, kq(25));
ca(kq(26).da_mo === true && anh('c14_cai_dat.png'), '14 moCaiDat → da_mo true', kq(26));
ca(typeof kq(27).uri === 'string' && kq(27).uri.endsWith('tuquyduong-du-lieu-thu.json'), '12 writeFile Cache → uri', kq(27));
ca(l.some((x) => x.id === 28) && anh('c12_chia_se.png'), '12 Share.share mở bảng (ảnh c12_chia_se.png)', kq(28));
ca(!!logApp && !logApp.includes('the-vi-thu') && !/Bearer/.test(logApp), '11 nhật ký App không có token', { dong: logApp.split('\n').length });
process.exit(hong ? 1 : 0);
