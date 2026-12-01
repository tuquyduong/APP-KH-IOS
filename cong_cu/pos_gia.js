#!/usr/bin/env node
// POS giả cho IOS-1 (A3, C1, C3) — APP-KH chưa có POS giả trong cong_cu/ (đọc danh sách tệp main 01.12). KHÔNG gọi POS thật, KHÔNG dữ liệu khách.
// node cong_cu/pos_gia.js [cổng=8790] [--phuc-vu <thư_mục_gói_web>] [--thu <tệp_lệnh_trang_thử>]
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
const KIEU = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.txt': 'text/plain' };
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
    let s = '{}'; try { s = fs.readFileSync(LENH, 'utf8'); fs.rmSync(LENH); } catch {}
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); return res.end(s);
  }
  if (p === '/thu/bao' && req.method === 'POST') {
    let b = ''; req.on('data', (c) => { if (b.length < 65536) b += c; });
    return req.on('end', () => { console.log('BAO ' + b.replace(/\s*\n\s*/g, ' ')); res.writeHead(204); res.end(); });
  }
  if (p.startsWith('/api/') || !WWW) { res.writeHead(404, { 'content-type': 'application/json' }); return res.end('{"loi":"POS_GIA"}'); }
  let f = path.join(WWW, p);
  if (!f.startsWith(WWW) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(WWW, 'index.html');
  res.writeHead(200, { 'content-type': KIEU[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(CONG, '127.0.0.1', () => console.log(`POS giả http://localhost:${CONG}` + (WWW ? ` + gói web ${WWW}` : '')));
