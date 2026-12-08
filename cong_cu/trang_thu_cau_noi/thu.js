// TRANG_THU_CAU_NOI — IOS-2 C1: trang thử hàm cầu nối trên iPhone ảo. KHÔNG vào gói web thật / bản nộp (bộ kiểm K-TRANG-THU).
// ci/mac_dung.sh chép trang này vào một BẢN CHÉP App.app, rồi điều khiển qua POS giả (cong_cu/pos_gia.js --thu <tệp lệnh>):
//   GET  /thu/lenh → { id, p, h, a } (mỗi lệnh trả một lần) — trang gọi window.Capacitor.Plugins[p][h](a)
//   POST /thu/bao  ← { id, ten, kq | loi: { message, code }, ms } · sự kiện nghe { nghe, du } · lúc mở { mo, nen_tang, native }
// Chỉ gọi ĐÚNG các cặp của khối HOP_DONG_CAU_NOI_MAY_DOC (hàm 1–8, 13) + hợp đồng v2 (cong_cu/hop_dong_v2.js: 9a, 9, 10, 11, 12, 14) — bài thu_IOS2 so CHO_PHEP.
// IOS-5: tham số có chuỗi "$KQ:<id>.<trường>" → thay bằng kết quả lệnh <id> trước đó (uri của Filesystem.writeFile → Share.share).
'use strict';
const CHO_PHEP = [
  ['TQDKhung', 'thongTin'], ['TQDKhung', 'goiSanSang'],
  ['LocalNotifications', 'checkPermissions'], ['LocalNotifications', 'requestPermissions'],
  ['LocalNotifications', 'getPending'], ['LocalNotifications', 'cancel'], ['LocalNotifications', 'schedule'],
  ['LocalNotifications', 'localNotificationActionPerformed'],
  ['AppLauncher', 'openUrl'], ['App', 'appUrlOpen'], ['App', 'appStateChange'],
  ['Geolocation', 'checkPermissions'], ['Geolocation', 'requestPermissions'], ['Geolocation', 'getCurrentPosition'],
  // v2 (IOS-5)
  ['PushNotifications', 'checkPermissions'], ['PushNotifications', 'requestPermissions'], ['PushNotifications', 'register'],
  ['PushNotifications', 'registration'], ['PushNotifications', 'registrationError'], ['PushNotifications', 'pushNotificationActionPerformed'],
  ['TQDKhung', 'themTheVi'], ['Filesystem', 'writeFile'], ['Share', 'share'], ['TQDKhung', 'moCaiDat'],
];
const NGHE = ['localNotificationActionPerformed', 'appUrlOpen', 'appStateChange', 'registration', 'registrationError', 'pushNotificationActionPerformed'];
const thay = (a, kq) => JSON.parse(JSON.stringify(a === undefined ? null : a), (_, v) => {
  const m = typeof v === 'string' && /^\$KQ:(\d+)\.(\w+)$/.exec(v);
  return m ? ((kq[m[1]] || {})[m[2]]) : v;
});

if (typeof window !== 'undefined') (async () => {
  const MAY = 'http://localhost:8790/thu';
  const P = () => (window.Capacitor && window.Capacitor.Plugins) || {};
  const bao = (o) => fetch(MAY + '/bao', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify(o) }).catch(() => {});
  const loi = (e) => ({ message: String(e && e.message), code: e && e.code !== undefined ? e.code : null });
  const ghi = (s) => { document.getElementById('nhat_ky').textContent += s + '\n'; };
  const KQ = {};
  for (const [p, h] of CHO_PHEP.filter(([, h]) => NGHE.includes(h))) {
    try { await P()[p].addListener(h, (du) => { bao({ nghe: p + '.' + h, du }); ghi('nghe ' + p + '.' + h); }); bao({ nghe_dang_ky: p + '.' + h, ok: true }); }
    catch (e) { bao({ nghe_dang_ky: p + '.' + h, loi: loi(e) }); }
  }
  const C = window.Capacitor || {};
  bao({ mo: true, nen_tang: C.getPlatform ? C.getPlatform() : null, native: C.isNativePlatform ? C.isNativePlatform() : null });
  for (;;) {
    try {
      const l = await (await fetch(MAY + '/lenh', { cache: 'no-store' })).json();
      if (l && l.id) {
        const ten = l.p + '.' + l.h, t0 = Date.now();
        ghi('#' + l.id + ' ' + ten);
        if (!CHO_PHEP.some(([p, h]) => p === l.p && h === l.h) || NGHE.includes(l.h)) bao({ id: l.id, ten, loi: { message: 'KHONG_CHO_PHEP' } });
        else {
          try { // IOS-5: 45 s — thẻ Ví tải tới 20 s rồi mới mở bảng
            const kq = await Promise.race([P()[l.p][l.h](thay(l.a, KQ)), new Promise((_, j) => setTimeout(() => j({ message: 'TREO_45S' }), 45000))]);
            KQ[l.id] = kq;
            bao({ id: l.id, ten, kq: kq === undefined ? null : kq, ms: Date.now() - t0 });
            ghi('  → ' + JSON.stringify(kq === undefined ? null : kq).slice(0, 160));
          } catch (e) { bao({ id: l.id, ten, loi: loi(e), ms: Date.now() - t0 }); ghi('  → lỗi ' + JSON.stringify(loi(e)).slice(0, 160)); }
        }
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 700));
  }
})();
if (typeof module !== 'undefined') module.exports = { CHO_PHEP, NGHE, thay };
