#!/usr/bin/env node
// IOS-1 C3 — so ảnh iPhone ảo ↔ App web cùng gói (www/), cùng POS giả. Playwright có sẵn trên máy thử (KHÔNG thêm vào package.json).
//   node cong_cu/so_anh.js chup <ra.png> [rộng=390] [cao=844]   — chụp App web ở http://localhost:8790 (cần `node cong_cu/pos_gia.js 8790 --phuc-vu www`)
//   node cong_cu/so_anh.js so <web.png> <iphone.png> <lech.png>  — tô đỏ chỗ lệch; bỏ vùng thanh trạng thái / tai thỏ (trên) và thanh dưới
// Trình duyệt: WebKit nếu cài được, không thì Chromium (in ra dòng đầu).
'use strict';
const path = require('path');
const pw = require('playwright');
const [lenh, a, b, c] = process.argv.slice(2);
const TREN = 59, DUOI = 34; // điểm (pt) — vùng an toàn iPhone 16e/16: thanh trạng thái + tai thỏ ~47–59, thanh dưới 34

async function trinhDuyet() {
  try { const t = await pw.webkit.launch(); console.log('trình duyệt: WebKit'); return t; } catch { console.log('trình duyệt: Chromium (máy này không có WebKit)'); return pw.chromium.launch(); }
}

async function chup(ra, rong = 390, cao = 844) {
  const t = await trinhDuyet();
  const p = await t.newPage({ viewport: { width: +rong, height: +cao }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await p.goto('http://localhost:8790/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(12000); // như máy Mac: chờ màn mở + vẽ xong
  await p.screenshot({ path: ra });
  await t.close();
  console.log('✓ chụp App web → ' + ra);
}

async function so(web, iphone, lech) {
  const fs = require('fs');
  const t = await trinhDuyet();
  const p = await t.newPage();
  const url = (f) => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
  const kq = await p.evaluate(async ([u1, u2, tren, duoi]) => {
    const nap = (u) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = u; });
    const [i1, i2] = await Promise.all([nap(u1), nap(u2)]);
    const w = i2.width, h = i2.height, k = w / 390; // theo cỡ ảnh iPhone; khác cỡ (vd iPhone 16 rộng 393) → co ảnh web về cùng cỡ
    const ve = (i) => { const x = new OffscreenCanvas(w, h).getContext('2d'); x.drawImage(i, 0, 0, w, h); return x; };
    const d1 = ve(i1).getImageData(0, 0, w, h), ox = ve(i2), d2 = ox.getImageData(0, 0, w, h), od = ox.getImageData(0, 0, w, h), out = ox.canvas;
    const y0 = Math.round(tren * k), y1 = h - Math.round(duoi * k); let lechDiem = 0, tong = 0;
    for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) {
      const j = (y * w + x) * 4; tong++;
      const dd = Math.abs(d1.data[j] - d2.data[j]) + Math.abs(d1.data[j + 1] - d2.data[j + 1]) + Math.abs(d1.data[j + 2] - d2.data[j + 2]);
      if (dd > 60) { lechDiem++; od.data[j] = 255; od.data[j + 1] = 0; od.data[j + 2] = 0; }
    }
    ox.putImageData(od, 0, 0);
    const blob = await out.convertToBlob({ type: 'image/png' });
    const buf = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (const v of buf) s += String.fromCharCode(v);
    return { w, h: h, w1: i1.width, h1: i1.height, w2: i2.width, h2: i2.height, ti_le: lechDiem / tong, anh: btoa(s) };
  }, [url(web), url(iphone), TREN, DUOI]);
  fs.writeFileSync(lech, Buffer.from(kq.anh, 'base64'));
  await t.close();
  console.log(`web ${kq.w1}×${kq.h1} · iPhone ${kq.w2}×${kq.h2} · lệch ${(kq.ti_le * 100).toFixed(2)}% điểm ảnh (bỏ ${TREN} pt trên, ${DUOI} pt dưới) → ${lech}`);
}

(lenh === 'chup' ? chup(a, b, c) : lenh === 'so' ? so(a, b, c) : Promise.reject(new Error('lệnh: chup | so')))
  .catch((e) => { console.error('✗ ' + e.message); process.exit(1); });
