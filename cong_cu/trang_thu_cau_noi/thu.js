// TRANG_THU_CAU_NOI — IOS-2 C1: trang thử hàm cầu nối trên iPhone ảo. KHÔNG vào gói web thật / bản nộp (bộ kiểm K-TRANG-THU).
// ci/mac_dung.sh chép trang này vào một BẢN CHÉP App.app, rồi điều khiển qua POS giả (cong_cu/pos_gia.js --thu <tệp lệnh>):
//   GET  /thu/lenh → { id, p, h, a } (mỗi lệnh trả một lần) — trang gọi window.Capacitor.Plugins[p][h](a)
//   POST /thu/bao  ← { id, ten, kq | loi: { message, code }, ms } · sự kiện nghe { nghe, du } · lúc mở { mo, nen_tang, native }
// Chỉ gọi ĐÚNG các cặp của khối HOP_DONG_CAU_NOI_MAY_DOC (hàm 1–8, 13; v3 16, 17; v4 18, 19) + hợp đồng v2 (cong_cu/hop_dong_v2.js: 9a, 9, 10, 11, 12, 14, 15) — bài thu_IOS2 so CHO_PHEP.
// IOS-6 C3: MỘT hằng hạn chờ HAN_CHO_S — ci/mac_dung.sh đọc chính hằng này (chờ HAN + 10 giây), cong_cu/cham_trang_thu.js chấm đúng chữ treo của hằng này.
// IOS-6 C4: mỗi lệnh mới xoá nhật ký trên màn → ảnh chụp sau lệnh nào chỉ có lệnh đó.
'use strict';
const HAN_CHO_S = 50; // thẻ Ví tải tới 20 s rồi mới mở bảng; bảng Chia sẻ / hộp quyền đứng tới khi máy Mac đóng
const CHO_PHEP = [
  ['TQDKhung', 'thongTin'], ['TQDKhung', 'goiSanSang'],
  ['LocalNotifications', 'checkPermissions'], ['LocalNotifications', 'requestPermissions'],
  ['LocalNotifications', 'getPending'], ['LocalNotifications', 'cancel'], ['LocalNotifications', 'schedule'],
  ['LocalNotifications', 'localNotificationActionPerformed'],
  ['AppLauncher', 'openUrl'], ['App', 'appUrlOpen'], ['App', 'appStateChange'],
  ['Geolocation', 'checkPermissions'], ['Geolocation', 'requestPermissions'], ['Geolocation', 'getCurrentPosition'],
  // v2 (IOS-5, IOS-6)
  ['PushNotifications', 'checkPermissions'], ['PushNotifications', 'requestPermissions'], ['PushNotifications', 'register'],
  ['PushNotifications', 'registration'], ['PushNotifications', 'registrationError'], ['PushNotifications', 'pushNotificationActionPerformed'],
  ['TQDKhung', 'themTheVi'], ['TQDKhung', 'luuTep'], ['TQDKhung', 'moCaiDat'], ['TQDKhung', 'xinDanhGia'],
  // v3 (IOS-9)
  ['TQDKhung', 'luuTieng'], ['TQDKhung', 'xoaTieng'],
  // v4 (FACEID-1)
  ['TQDKhung', 'taoPasskey'], ['TQDKhung', 'dungPasskey'],
];
const NGHE = ['localNotificationActionPerformed', 'appUrlOpen', 'appStateChange', 'registration', 'registrationError', 'pushNotificationActionPerformed'];

if (typeof window !== 'undefined') (async () => {
  const MAY = 'http://localhost:8790/thu';
  const P = () => (window.Capacitor && window.Capacitor.Plugins) || {};
  const bao = (o) => fetch(MAY + '/bao', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify(o) }).catch(() => {});
  const loi = (e) => ({ message: String(e && e.message), code: e && e.code !== undefined ? e.code : null });
  const ghi = (s, moi) => { const e = document.getElementById('nhat_ky'); if (moi) e.textContent = ''; e.textContent += s + '\n'; };
  for (const [p, h] of CHO_PHEP.filter(([, h]) => NGHE.includes(h))) {
    try { await P()[p].addListener(h, (du) => { bao({ nghe: p + '.' + h, du }); ghi('nghe ' + p + '.' + h); }); bao({ nghe_dang_ky: p + '.' + h, ok: true }); }
    catch (e) { bao({ nghe_dang_ky: p + '.' + h, loi: loi(e) }); }
  }
  // IOS-9 vòng sửa 1: lệnh TRANG.ghiAm — tiếng do CHÍNH WebKit ghi (như App web): Web Audio dao động 440 Hz → MediaStreamAudioDestinationNode → MediaRecorder
  // ghi a.giay giây → base64 → TQDKhung.luuTieng (cặp hợp đồng hàm 16). Trả kết quả luuTieng + tt (mime, cỡ, có 'moof' = mp4 phân mảnh, secure context…).
  const ghiAm = async (a) => {
    const MR = window.MediaRecorder;
    const tt = { isSecureContext: window.isSecureContext, mr: typeof MR, mp4: !!MR && MR.isTypeSupported('audio/mp4'),
      gum: typeof (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) };
    const AC = new (window.AudioContext || window.webkitAudioContext)(); await AC.resume(); tt.ac = AC.state;
    const o = AC.createOscillator(), d = AC.createMediaStreamDestination(); o.frequency.value = 440; o.connect(d); o.start();
    const r = new MR(d.stream), phan = [], xong = new Promise((ok) => { r.onstop = ok; });
    r.ondataavailable = (e) => { if (e.data && e.data.size) phan.push(e.data); };
    r.start(); await new Promise((ok) => setTimeout(ok, a.giay * 1000)); r.stop(); await xong; o.stop(); AC.close();
    const u = new Uint8Array(await new Blob(phan, { type: r.mimeType }).arrayBuffer());
    let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    Object.assign(tt, { mime: r.mimeType, co: u.length, ftyp: s.slice(4, 8), moof: s.includes('moof') });
    const t1 = Date.now(), kq = await P().TQDKhung.luuTieng({ id: a.id, du_lieu: btoa(s) });
    tt.ms_luu = Date.now() - t1;
    return Object.assign({}, kq, { tt });
  };
  const C = window.Capacitor || {};
  bao({ mo: true, nen_tang: C.getPlatform ? C.getPlatform() : null, native: C.isNativePlatform ? C.isNativePlatform() : null });
  for (;;) {
    try {
      const l = await (await fetch(MAY + '/lenh', { cache: 'no-store' })).json();
      if (l && l.id) {
        const ten = l.p + '.' + l.h, t0 = Date.now();
        ghi('#' + l.id + ' ' + ten, true);
        if (!(l.p === 'TRANG' && l.h === 'ghiAm') && (!CHO_PHEP.some(([p, h]) => p === l.p && h === l.h) || NGHE.includes(l.h))) bao({ id: l.id, ten, loi: { message: 'KHONG_CHO_PHEP' } });
        else {
          try {
            const goiL = l.p === 'TRANG' ? ghiAm(l.a) : P()[l.p][l.h](l.a === undefined ? null : l.a);
            const kq = await Promise.race([goiL, new Promise((_, j) => setTimeout(() => j({ message: 'TREO_' + HAN_CHO_S + 'S' }), HAN_CHO_S * 1000))]);
            bao({ id: l.id, ten, kq: kq === undefined ? null : kq, ms: Date.now() - t0 });
            ghi('  → ' + JSON.stringify(kq === undefined ? null : kq).slice(0, 160));
          } catch (e) { bao({ id: l.id, ten, loi: loi(e), ms: Date.now() - t0 }); ghi('  → lỗi ' + JSON.stringify(loi(e)).slice(0, 160)); }
        }
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 700));
  }
})();
if (typeof module !== 'undefined') module.exports = { CHO_PHEP, NGHE, HAN_CHO_S };
