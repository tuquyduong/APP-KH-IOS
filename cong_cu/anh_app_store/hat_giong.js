#!/usr/bin/env node
// IOS-3 E — sinh `anh_may_mau.js` cho BẢN CHÉP App chụp ảnh App Store (ci/mac_nop.sh): đặt localStorage "máy mẫu" (cong_cu/anh_app_store/may_mau.json — tạo bằng
// viec/IOS-3/tao_may_mau.js: khách mẫu đã đăng nhập, đã làm trắc nghiệm, giỏ 1 món) TRƯỚC khi App web chạy. Không đổi giao diện; chỉ nạp trạng thái.
// node cong_cu/anh_app_store/hat_giong.js <ra.js> <đường dẫn màn> [chữ nút]   — `kh_ngay_man_dau` = ngày hôm nay giờ Việt Nam lúc mở (màn chào đầu ngày không che ảnh).
// <đường dẫn màn> (vd "menu"): App web chọn màn theo location.pathname → đổi bằng history.replaceState TRƯỚC khi App web chạy (tệp này nạp đầu <head>).
//   KHÔNG dùng server.appStartPath của Capacitor: nó đòi một TỆP có thật trong public/ (CAPBridgeViewController.swift:172 → fatalLoadError, App tắt — lượt Mac 2).
// [chữ nút]: bấm hộ khách MỘT lần phần tử nhỏ nhất có chữ bắt đầu bằng chữ này (vd "Xem kết" ở Trang chủ → màn Kết quả thể trạng: màn này không mở
// thẳng bằng đường dẫn — App web chỉ mở sau khi bấm, đọc App web: `tracnghiemketqua` cần `H.hien` do `xemBanLuu()` đặt).
'use strict';
const fs = require('fs');
const path = require('path');
const may = JSON.parse(fs.readFileSync(path.join(__dirname, 'may_mau.json'), 'utf8'));
const [ra, duong = '', bam = ''] = process.argv.slice(2);
if (!ra || /[^a-z0-9/_-]/i.test(duong)) { console.error('✗ cách dùng: hat_giong.js <ra.js> <đường dẫn màn: chữ, số, / _ -> [chữ nút]'); process.exit(1); }
fs.writeFileSync(ra, `(function(){var m=${JSON.stringify(may)};m.kh_ngay_man_dau=new Date(Date.now()+7*3600e3).toISOString().slice(0,10);`
  + 'for(var k in m)localStorage.setItem(k,m[k]);'
  + (duong ? `var d=${JSON.stringify('/' + duong.replace(/^\/+/, ''))};if(location.pathname!==d)history.replaceState(null,'',d);` : '')
  + (bam ? `var c=${JSON.stringify(bam)},n=0,t=setInterval(function(){if(++n>160)return clearInterval(t);var l=document.querySelectorAll('body *'),x=null;`
    + 'for(var i=0;i<l.length;i++){var s=(l[i].innerText||"").trim();if(s.indexOf(c)===0&&(!x||x.contains(l[i])))x=l[i];}'
    + 'if(x){clearInterval(t);x.click();}},250);' : '')
  + '})();\n');
