'use strict';
// Đọc mã Swift trong bài thử (Linux không dịch được Swift) — MỘT chỗ cho thu_IOS5 / thu_IOS6 (IOS-5 Phát hiện 26: hai bộ bỏ chú thích khác nhau).
// boCT: bỏ chú thích // và /* */, giữ chuỗi "…" và #"…"# — mọi phép so trên mã Swift đi qua đây, chú thích không làm bài xanh (/ra-soat IOS-5 vòng 1–2).
const boCT = (s) => { let r = '', i = 0; const n = s.length;
  while (i < n) {
    if (s.startsWith('//', i)) { while (i < n && s[i] !== '\n') i++; continue; }
    if (s.startsWith('/*', i)) { const j = s.indexOf('*/', i + 2); i = j < 0 ? n : j + 2; continue; }
    if (s.startsWith('#"', i)) { const j = s.indexOf('"#', i + 2); const k = j < 0 ? n : j + 2; r += s.slice(i, k); i = k; continue; }
    if (s[i] === '"') { let j = i + 1; while (j < n && s[j] !== '"' && s[j] !== '\n') j += s[j] === '\\' ? 2 : 1; r += s.slice(i, j + 1); i = j + 1; continue; }
    r += s[i++];
  }
  return r; };
// than: thân một hàm Swift / bash từ `dau` tới dấu } đóng khớp (đếm ngoặc) — rỗng nếu không thấy
const than = (s, dau) => { const i = (s || '').indexOf(dau); if (i < 0) return ''; const j = s.indexOf('{', i); let d = 0;
  for (let k = j; k >= 0 && k < s.length; k++) { if (s[k] === '{') d++; else if (s[k] === '}' && --d === 0) return s.slice(i, k + 1); } return ''; };
const gon = (s) => s.replace(/\s+/g, ' ').trim();
module.exports = { boCT, than, gon };
