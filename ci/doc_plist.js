'use strict';
// IOS-3 — đọc plist XML (Info.plist, PrivacyInfo.xcprivacy) thành giá trị JS; sai cú pháp → ném lỗi. Dùng chung: ci/kiem_ban_nop.sh, kiem_tra_truoc_khi_giao.js (K-RIENGTU),
// cong_cu/thu_IOS3.js. Plist nhị phân (bản dựng của Xcode) phải đổi sang XML trước (`plutil -convert xml1`, chỉ có trên Mac).
const THAY = { '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'", '&amp;': '&' };
const chu = (s) => s.replace(/&(lt|gt|quot|apos|amp);/g, (x) => THAY[x]);

function docPlist(xml) {
  const m = /^\s*(<\?xml[^>]*\?>\s*)?(<!DOCTYPE[^>]*>\s*)?<plist[^>]*>([\s\S]*)<\/plist>\s*$/.exec(String(xml));
  if (!m) throw new Error('không phải plist XML');
  const the = [...m[3].matchAll(/<(\/?)(\w+)(\s*\/)?>|([^<]+)/g)].filter((t) => t[4] === undefined || t[4].trim());
  let i = 0;
  const lay = () => { const t = the[i++]; if (!t) throw new Error('plist cụt'); return t; };
  const giaTri = () => {
    const t = lay();
    if (t[4] !== undefined || t[1]) throw new Error('plist sai: gặp "' + (t[0] || '').trim().slice(0, 30) + '"');
    const ten = t[2];
    if (t[3]) { if (ten === 'true') return true; if (ten === 'false') return false; if (ten === 'array') return []; if (ten === 'dict') return {}; if (ten === 'string') return ''; throw new Error('plist sai: <' + ten + '/>'); }
    if (ten === 'string' || ten === 'integer' || ten === 'real' || ten === 'date' || ten === 'data') {
      let s = ''; if (the[i] && the[i][4] !== undefined) s = the[i++][4];
      const d = lay(); if (!d[1] || d[2] !== ten) throw new Error('plist sai: thiếu </' + ten + '>');
      if (ten === 'integer') { if (!/^\s*-?\d+\s*$/.test(s)) throw new Error('plist sai: integer'); return Number(s); }
      return ten === 'string' ? chu(s) : s.trim();
    }
    if (ten === 'array') { const a = []; while (the[i] && !(the[i][1] && the[i][2] === 'array')) a.push(giaTri()); lay(); return a; }
    if (ten === 'dict') {
      const o = {};
      while (the[i] && !(the[i][1] && the[i][2] === 'dict')) {
        const k = lay(); if (k[2] !== 'key' || k[1]) throw new Error('plist sai: dict thiếu <key>');
        const s = the[i] && the[i][4] !== undefined ? chu(the[i++][4]) : ''; const d = lay(); if (!d[1] || d[2] !== 'key') throw new Error('plist sai: thiếu </key>');
        o[s] = giaTri();
      }
      lay(); return o;
    }
    throw new Error('plist sai: thẻ lạ <' + ten + '>');
  };
  const v = giaTri();
  if (i !== the.length) throw new Error('plist sai: thừa nội dung sau giá trị gốc');
  return v;
}
module.exports = { docPlist };
