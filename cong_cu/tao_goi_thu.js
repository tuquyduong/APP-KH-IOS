#!/usr/bin/env node
// IOS-2 D1 — tạo một gói web THỬ cho kịch bản tự cập nhật trên máy Mac (KHÔNG phải gói thật, không ký ở đây — ci/ky_goi.js ký).
// node cong_cu/tao_goi_thu.js <www_nguồn> <thư_mục_ra> <TÊN> <sha40> <goiSanSang 0|1> [cau_noi=1]
//   Chép www, ghi goi_web.txt = sha, cau_noi.json, gắn vào index.html một đoạn: dải chữ "GÓI THỬ <TÊN>" (nhìn thấy trên ảnh chụp)
//   + báo { goi: TÊN, ma: thongTin().ma_goi_web } về POS giả (http://localhost:8790/thu/bao) + (goiSanSang = 1) gọi TQDKhung.goiSanSang sau 1,5 giây
//   + dò cửa đổi gói (B5): Capacitor.nativePromise('WebView' | 'CAPWebViewPlugin', 'getServerBasePath') → báo { cua, webview, lop }: "TREO" / "LOI:…" = đã chặn, "MO:…" = cửa mở.
'use strict';
const fs = require('fs');
const path = require('path');
const [nguon, ra, ten, sha, sanSang, cauNoi = '1'] = process.argv.slice(2);
if (!/^[A-Z0-9]+$/.test(ten || '') || !/^[0-9a-f]{40}$/.test(sha || '')) { console.error('✗ cách dùng: <www> <ra> <TÊN> <sha40> <0|1> [cau_noi]'); process.exit(1); }
fs.rmSync(ra, { recursive: true, force: true });
fs.cpSync(nguon, ra, { recursive: true });
fs.writeFileSync(path.join(ra, 'goi_web.txt'), sha + '\n');
fs.writeFileSync(path.join(ra, 'cau_noi.json'), JSON.stringify({ cau_noi: Number(cauNoi) }));
const doan = `<script>(function(){var n=${JSON.stringify(ten)},s=${sanSang === '1' ? 1 : 0};
function b(){var T=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.TQDKhung;if(!T){return setTimeout(b,300)}
T.thongTin().then(function(i){fetch('http://localhost:8790/thu/bao',{method:'POST',headers:{'content-type':'text/plain'},body:JSON.stringify({goi:n,ma:i.ma_goi_web})})});
if(s){setTimeout(function(){T.goiSanSang()},1500)}
var C=window.Capacitor,d=function(p){return Promise.race([C.nativePromise(p,'getServerBasePath').then(function(r){return 'MO:'+JSON.stringify(r)},function(e){return 'LOI:'+(e&&e.message)}),new Promise(function(r){setTimeout(function(){r('TREO')},3000)})])};
Promise.all([d('WebView'),d('CAPWebViewPlugin')]).then(function(k){fetch('http://localhost:8790/thu/bao',{method:'POST',headers:{'content-type':'text/plain'},body:JSON.stringify({cua:n,webview:k[0],lop:k[1]})})})}b();
document.addEventListener('DOMContentLoaded',function(){var d=document.createElement('div');d.textContent='GÓI THỬ '+n;
d.style.cssText='position:fixed;top:70px;left:0;right:0;z-index:2147483647;background:#c00;color:#fff;font:bold 28px sans-serif;text-align:center;padding:8px';document.body.appendChild(d)})})();</script>`;
const f = path.join(ra, 'index.html');
const h = fs.readFileSync(f, 'utf8');
if (!h.includes('<head>')) { console.error('✗ index.html không có <head>'); process.exit(1); }
fs.writeFileSync(f, h.replace('<head>', '<head>' + doan));
console.log(`✓ gói thử ${ten} (${sha.slice(0, 7)}, goiSanSang ${sanSang}, cau_noi ${cauNoi}) → ${ra}`);
