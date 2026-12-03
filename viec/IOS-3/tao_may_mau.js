#!/usr/bin/env node
// IOS-3 E3 — tạo "máy mẫu" cho ảnh App Store: bấm THẬT qua App web (gói www/ + POS giả --anh trên localhost:8790) bằng Playwright có sẵn trên máy mây
// (không phải thư viện của kho), rồi lưu localStorage → cong_cu/anh_app_store/may_mau.json. Máy Mac nạp lại trạng thái này vào bản chép App chụp ảnh.
// Chạy: node cong_cu/pos_gia.js 8790 --phuc-vu www --anh  (cửa sổ khác) rồi  node viec/IOS-3/tao_may_mau.js
// Việc làm: đăng nhập khách mẫu 0900 000 000 · làm trắc nghiệm thể trạng 60 câu (Nữ giới, chọn xen kẽ B / C) · thêm 1 món vào giỏ. Không mạng ngoài, không dữ liệu khách thật.
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const B = 'http://localhost:8790';
const RA = path.join(__dirname, '../../cong_cu/anh_app_store/may_mau.json');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  p.on('pageerror', (e) => console.log('LỖI TRANG', String(e).slice(0, 200)));
  await p.goto(B + '/dangnhap'); await p.waitForTimeout(2000);
  const bq = p.getByText('Bỏ qua'); if (await bq.count()) await bq.first().click().catch(() => {});
  await p.fill('input[type=tel], input[inputmode=tel], input[name=sdt]', '0900000000');
  await p.fill('input[type=password]', 'matkhau-mau');
  await p.getByRole('button', { name: 'Đăng nhập' }).last().click(); await p.waitForTimeout(1500);
  await p.goto(B + '/tracnghiem'); await p.waitForTimeout(1500);
  await p.getByText('Nữ giới').first().click(); await p.getByText('Bắt đầu làm bài').click(); await p.waitForTimeout(800);
  for (let i = 1; i <= 60 && /\/tracnghiem\/lam/.test(p.url()); i++) {
    await p.getByText(i % 2 ? 'B' : 'C', { exact: true }).first().click(); await p.waitForTimeout(350);
    const tiep = p.getByRole('button', { name: /Tiếp|Xem kết quả|Hoàn thành/ }); if (await tiep.count()) await tiep.first().click().catch(() => {});
    await p.waitForTimeout(250);
  }
  await p.waitForTimeout(1500); console.log('sau trắc nghiệm:', p.url());
  console.log('nút:', JSON.stringify(await p.$$eval('button', (l) => l.map((x) => x.innerText.trim().slice(0, 40)))));
  const luu = p.getByRole('button', { name: /Đồng ý lưu/ }); if (await luu.count()) { await luu.first().click(); await p.waitForTimeout(1000); console.log('đã bấm Lưu kết quả'); }
  await p.goto(B + '/mon/tra-pho-nhi-minh-muc'); await p.waitForTimeout(1500);
  await p.getByText('Thêm vào giỏ').first().click().catch((e) => console.log('giỏ', e.message.slice(0, 80))); await p.waitForTimeout(800);
  const ls = await p.evaluate(() => Object.fromEntries(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])));
  fs.mkdirSync(path.dirname(RA), { recursive: true });
  fs.writeFileSync(RA, JSON.stringify(ls, null, 1) + '\n');
  console.log('✓ ' + Object.keys(ls).length + ' khoá → ' + RA + ' : ' + Object.keys(ls).join(', '));
  await b.close();
})();
