#!/usr/bin/env node
// IOS-5 C3/C5, IOS-6 C3/C4 — chấm kết quả trang thử cầu nối trên iPhone ảo (ci/mac_dung.sh cau_noi_c gọi; thu_IOS6 thử trên Linux bằng kết quả giả).
// node cong_cu/cham_trang_thu.js <kq.jsonl> <ra.json> <pos_gia_thu.log> <thư_mục_kq>
//   ghi <ra.json> (mảng kết quả thô), in mỗi ca một dòng "- ✓ V2 …" / "- ✗ V2 …" (vào tom_tat.md), thoát 0 khi mọi ca đạt.
// IOS-6: chấm MỌI id mac_dung.sh phát (bảng CA — thu_IOS6 so tập id với ci/mac_dung.sh); thiếu id / máy Mac bỏ chờ → HỎNG. "Treo" chỉ ĐÚNG ở lệnh
// mà iPhone ảo để hộp / bảng hệ thống đứng (6, 16, 29 hộp hỏi quyền; 30 bảng Chia sẻ) và phải đúng TREO_<HAN_CHO_S>S của trang thử.
// IOS-9: + hàm 16 / 17 (id 40–49, 58) và hàm 4 có sound (59, 60).
// Mong đợi theo phiếu: iPhone ảo KHÔNG có APNs (9: registrationError / hết giờ là đúng); thẻ mẫu không ký → LOI_TAI.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { HAN_CHO_S } = require('./trang_thu_cau_noi/thu.js');
const TREO = 'TREO_' + HAN_CHO_S + 'S';
const gan = (c, a, b) => !!c && Math.abs(c.latitude - a) < 0.01 && Math.abs(c.longitude - b) < 0.01;
const chu = (x) => typeof x === 'string' && x.length > 0;
// [id, tên ca, điều kiện trên kết quả (k = giá trị trả, khi không lỗi), treo được nhận?, ảnh của lệnh]
const CA = [
  [1, '1 thongTin cau_noi 4, passkey true', (k) => k.cau_noi === 4 && k.passkey === true],
  [2, '2 goiSanSang trả', (k) => !!k], [3, '2 goiSanSang lần 2 trả', (k) => !!k],
  [4, '3 LocalNotifications.checkPermissions → display', (k) => chu(k.display)],
  [5, '3 getPending → mảng', (k) => Array.isArray(k.notifications)],
  [6, '3 schedule khi chưa có quyền (hộp hỏi quyền — treo được)', () => true, true],
  [7, '3 cancel trả', () => true],
  [8, '5 Geolocation.checkPermissions → location', (k) => chu(k.location)],
  [9, '5 sau khi cho quyền → granted', (k) => k.location === 'granted'], [10, '5 requestPermissions → granted', (k) => k.location === 'granted'],
  [11, '5 getCurrentPosition → đúng toạ độ đặt', (k) => gan(k.coords, 21.0285, 105.8542)],
  [12, '6 AppLauncher.openUrl https → completed', (k) => k.completed === true], [13, '6 openUrl tel: (iPhone ảo không gọi) → không completed', (k) => k.completed === false],
  [14, '5 thu hồi quyền → denied', (k) => k.location === 'denied'],
  [15, '5 getCurrentPosition khi bị từ chối → lỗi', null],
  [16, '3 requestPermissions (hộp hỏi quyền — treo được)', (k) => chu(k.display), true],
  [20, '9a PushNotifications.checkPermissions → receive', (k) => ['prompt', 'granted', 'denied'].includes(k.receive), false, 'c9a_quyen.png'],
  [21, '9 register chạy', () => true, false, 'c9_dang_ky.png'],
  [22, '11 token đúng → thẻ mẫu không ký: LOI_TAI', (k) => k.loi === 'LOI_TAI' || k.da_them === true, false, 'c11_dung.png'],
  [23, '11 token sai → LOI_TAI ma KH_TOKEN_SAI', (k) => k.loi === 'LOI_TAI' && k.ma === 'KH_TOKEN_SAI', false, 'c11_token_sai.png'],
  [24, '11 chưa cài → LOI_TAI ma THE_VI_CHUA_CAI', (k) => k.loi === 'LOI_TAI' && k.ma === 'THE_VI_CHUA_CAI', false, 'c11_chua_cai.png'],
  [25, '11 địa chỉ đầy đủ → LOI_TAI, không gửi', (k) => k.loi === 'LOI_TAI' && k.ma === ''],
  [26, '14 moCaiDat → da_mo true', (k) => k.da_mo === true, false, 'c14_cai_dat.png'],
  [27, '12 luuTep tên "../x.json" → LOI', (k) => k.loi === 'LOI'],
  [28, '12 luuTep 2 MB + 1 byte → LOI', (k) => k.loi === 'LOI'],
  [32, '12 luuTep 700 000 "ệ" (2,1 MB byte UTF-8) → LOI', (k) => k.loi === 'LOI'],
  [30, '12 luuTep hợp lệ → bảng Chia sẻ mở (treo được tới khi đóng) / da_chia_se', (k) => k.da_chia_se === true, true, 'c12_chia_se.png'],
  [31, '15 xinDanhGia → ok true', (k) => k.ok === true, false, 'c15_danh_gia.png'],
  [29, '9 requestPermissions (hộp hỏi quyền — treo được)', (k) => chu(k.receive), true],
  // IOS-9 v3 hàm 16 / 17 (D3): tệp thật trên Mac (say / afconvert m4a); tệp caf, afinfo, tệp tạm, xoá đúng tệp — ci/mac_dung.sh chấm thêm bằng dòng "V3 …"
  [40, '16 luuTieng tiếng ~5 giây → tqd_tieng_d3a.caf, 0 < giay ≤ 29', (k) => k.am_thanh === 'tqd_tieng_d3a.caf' && k.giay > 0 && k.giay <= 29],
  [41, '16 luuTieng tệp 40 giây → cắt: 28 ≤ giay ≤ 29', (k) => k.am_thanh === 'tqd_tieng_d3b.caf' && k.giay >= 28 && k.giay <= 29],
  [61, '16 luuTieng tiếng MediaRecorder CỦA WebKit ~5 giây (mp4 phân mảnh) → tqd_tieng_d3w.caf, 4 ≤ giay ≤ 6', (k) => k.am_thanh === 'tqd_tieng_d3w.caf' && k.giay >= 4 && k.giay <= 6],
  [42, '16 luuTieng id "../x" → LOI', (k) => k.loi === 'LOI'],
  [43, '16 luuTieng dữ liệu không phải âm thanh → KHONG_HO_TRO', (k) => k.loi === 'KHONG_HO_TRO'],
  [44, '16 luuTieng 2 MB + 1 byte (sau giải mã) → LOI', (k) => k.loi === 'LOI'],
  [45, '16 luuTieng tiếng thứ 11 (đã có 10 tệp) → LOI', (k) => k.loi === 'LOI'],
  [46, '16 luuTieng ghi đè cùng id khi đã 10 tệp → được (không tính là thêm)', (k) => k.am_thanh === 'tqd_tieng_d3a.caf' && k.giay > 0],
  [47, '17 xoaTieng { id } → da_xoa 1', (k) => k.da_xoa === 1],
  [49, '17 xoaTieng id "../x" → LOI', (k) => k.loi === 'LOI'],
  [48, '17 xoaTieng {} → xoá 9 tệp tqd_tieng_*.caf còn lại', (k) => k.da_xoa === 9],
  [58, '16 luuTieng tiếng cho 3 nhắc → tqd_tieng_d3n.caf', (k) => k.am_thanh === 'tqd_tieng_d3n.caf'],
  [59, '4 schedule 3 nhắc cách 30 giây có sound (chưa có quyền: hộp hỏi quyền — treo được)', (k) => Array.isArray(k.notifications) && k.notifications.length === 3, true],
  [60, '4 getPending → mảng', (k) => Array.isArray(k.notifications)],
  // FACEID-3 v4 hàm 18 / 19: iPhone ảo có chip bảo mật ảo → bật / đã có / đăng nhập thật (ci/mac_dung.sh "V4 quet that" kiểm chữ ký).
  [70, '19 dungPasskey tên miền lạ → LOI', (k) => k.loi === 'LOI'],
  [71, '18 taoPasskey tên miền lạ → LOI', (k) => k.loi === 'LOI'],
  [72, '19 dungPasskey khi máy chưa có khoá → từ chối, không quét', (k) => k.loi === 'KHONG_HO_TRO'],
  [73, '18 taoPasskey lần đầu (hộp xin quyền Face ID — treo được)', (k) => !!k.credential || ['LOI', 'HUY', 'KHONG_HO_TRO'].includes(k.loi), true],
  [74, '18 taoPasskey sau khi cho quyền → credential', (k) => !!k.credential],
  [75, '18 taoPasskey khi máy còn khoá của khách → DA_CO', (k) => k.loi === 'DA_CO'],
  [76, '19 dungPasskey → assertion', (k) => !!k.assertion],
];
const ID = CA.map((c) => c[0]);
if (require.main !== module) module.exports = { ID, CA };
else {
  const [vao, ra, logPos, thuMuc] = process.argv.slice(2);
  const l = fs.readFileSync(vao, 'utf8').split('\n').filter(Boolean).map((s) => { try { return JSON.parse(s); } catch { return { tho: s }; } });
  fs.writeFileSync(ra, JSON.stringify(l, null, 1));
  const doc = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };
  const bam = (t) => { try { const b = fs.readFileSync(path.join(thuMuc, t)); return b.length ? crypto.createHash('sha256').update(b).digest('hex') : ''; } catch { return ''; } };
  const pos = doc(logPos), logApp = doc(path.join(thuMuc, 'log_trang_thu.txt'));
  let hong = 0;
  const ca = (dk, ten, chi) => { if (!dk) hong++; console.log(`- ${dk ? '✓' : '✗'} V2 ${ten} (${JSON.stringify(chi === undefined ? 'thiếu' : chi).slice(0, 140)})`); };
  const soGoi = (pos.match(/^GET \/api\/kh\/the-vi$/gm) || []).length;
  for (const [id, ten, dk, treo, anh] of CA) {
    const x = l.find((y) => y.id === id);
    const coKq = !!x && 'kq' in x && !x.loi, k = coKq ? (x.kq || {}) : null;
    let d = dk === null ? !!x && !!x.loi && x.loi.message !== TREO && !/^KHONG_/.test(String(x.loi.message)) // lỗi thật của plugin (ca 15)
      : (coKq && dk(k)) || (!!treo && !!x && !!x.loi && x.loi.message === TREO);
    if (id === 25) d = d && soGoi === 3;
    if (anh) d = d && !!bam(anh);
    ca(d, `${id}: ${ten}${anh ? ' (ảnh ' + anh + ')' : ''}${id === 25 ? ` (POS giả nhận ${soGoi}/3 lời)` : ''}`, x && ('kq' in x ? x.kq : { loi: x.loi }));
  }
  const ANH = CA.filter((c) => c[4]).map((c) => [c[4], bam(c[4])]);
  const trung = ANH.filter(([t, b], i) => b && ANH.some(([t2, b2], j) => j !== i && b2 === b)).map(([t]) => t);
  ca(trung.length === 0, 'ảnh từng lệnh khác nhau (băm) — màn xoá nhật ký mỗi lệnh', trung);
  ca(!!logApp && !logApp.includes('the-vi-thu') && !/Bearer/.test(logApp), '11 nhật ký App không có token', { dong: logApp.split('\n').length });
  process.exit(hong ? 1 : 0);
}
