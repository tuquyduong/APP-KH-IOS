#!/usr/bin/env node
// IOS-2 D1 — nơi đặt gói THỬ trên máy Mac (không phải nơi đặt gói thật — IOS-3). https (khung chỉ nhận https:) bằng chứng chỉ tự ký cho localhost
// tạo lúc chạy trong thư mục tạm (ci/mac_dung.sh), iPhone ảo tin qua `simctl keychain add-root-cert`. Phục vụ tĩnh <thư_mục>: tệp thiếu → 404 (không trả index.html thay).
// node cong_cu/may_goi_thu.js <cổng> <thư_mục> <chứng_chỉ.pem> <khoá_chứng_chỉ.pem>   — mỗi lời gọi in một dòng "<mã> GET <đường dẫn>".
'use strict';
const https = require('https');
const fs = require('fs');
const path = require('path');
const [cong, thuMuc, chungChi, khoa] = process.argv.slice(2);
const GOC = path.resolve(thuMuc);
https.createServer({ cert: fs.readFileSync(chungChi), key: fs.readFileSync(khoa) }, (req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'https://x').pathname);
  const f = path.join(GOC, p);
  const co = req.method === 'GET' && f.startsWith(GOC + path.sep) && fs.existsSync(f) && fs.statSync(f).isFile();
  console.log(`${co ? 200 : 404} ${req.method} ${p}`);
  if (!co) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': 'application/octet-stream', 'cache-control': 'no-store' });
  res.on('close', () => { if (!res.writableFinished) console.log(`NGAT ${p} — App bỏ tải giữa chừng`); }); // IOS-2 ca D9: tệp lớn hơn co
  fs.createReadStream(f).pipe(res);
}).listen(Number(cong), '127.0.0.1', () => console.log(`nơi đặt gói THỬ https://localhost:${cong} → ${GOC}`));
