#!/usr/bin/env node
// Bài thử khung kho: bộ kiểm tự đọc được hợp đồng cầu nối; câu xin quyền vị trí có trong CLAUDE.md đúng nguyên văn.
'use strict';
const fs = require('fs');
let dat = 0, hong = 0;
const ok = (dk, ten) => { if (dk) { dat++; console.log('✓ ' + ten); } else { hong++; console.log('✗ ' + ten); } };
const hd = fs.readFileSync('thiet_ke/HOP_DONG_CAU_NOI_IOS.md', 'utf8');
const m = hd.match(/<!-- HOP_DONG_CAU_NOI_MAY_DOC -->\s*```json\s*([\s\S]*?)```/);
const j = JSON.parse(m[1]);
// IOS-9: hợp đồng v2 + mục 2c v3 (hàm 16 / 17 "tu_ban": 3 — số PHIEN_BAN tăng 2 → 3 ở commit gộp, hợp đồng mục 1)
ok([2, 3].includes(j.phien_ban) && ['luuTiengNhac', 'xoaTiengNhac'].every((t) => j.ham.some((h) => h.ten === t && h.tu_ban === 3)), 'hợp đồng cầu nối v2 + mục 2c v3 (hàm 16, 17)');
ok(j.ham.some((h) => h.ten === 'layViTri'), 'có hàm 13 layViTri');
const cm = fs.readFileSync('CLAUDE.md', 'utf8');
ok(cm.includes('Vị trí chỉ dùng để giao hàng — hãy bấm khi bạn đang ở nơi nhận hàng. Định vị chính xác giúp đơn được giao đúng nơi, đúng phí.'), 'câu vị trí trong CLAUDE.md');
console.log(`${dat} đạt · ${hong} hỏng`);
process.exit(hong ? 1 : 0);
