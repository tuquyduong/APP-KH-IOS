'use strict';
// IOS-3 A3 — cổng "bản Mac ĐẠT" DÙNG CHUNG cho thu_IOS1 / thu_IOS2 / thu_IOS3 (một chỗ, K4).
// Mỗi lần chạy Mac khai { nhanh, sha, ban }: `ban` = bản chép tom_tat.md trong kho, phải TRÙNG BYTE một phiên bản của
// `ket_qua/<nhanh>/<sha đủ>/tom_tat.md` trong lịch sử nhánh origin/ket-qua-mac (đọc sau `bash ci/doc_ket_qua_mac.sh`) — tệp viết tay / gộp tay không qua.
// Một lần chạy: dòng CUỐI phải là "- Tổng: … · ĐẠT". Nhiều lần chạy (cùng băm tệp): mỗi lần đủ dòng Tổng, và mọi ca "- ✗" của lần này phải "- ✓" ở lần khác.
// Mọi lần chạy: `git show <sha>:<tệp>` của danh sách `tep` = băm tệp hiện tại (tệp đã chạy trên Mac = tệp đang có).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const KQ = 'refs/remotes/origin/ket-qua-mac';
const bam = (b) => crypto.createHash('sha256').update(b).digest('hex');
const git = (GOC, a) => spawnSync('git', a, { cwd: GOC, maxBuffer: 1e8 });
const tenCa = (d) => d.replace(/^- [✓✗] /, '').replace(/ — log: .*$/, '').replace(/\s*\([^()]*\)$/, '').trim();

function bamGop(GOC, tep, sha) { // sha = null → tệp đang có
  return bam(tep.map((p) => {
    let b = null;
    if (sha) { const r = git(GOC, ['show', `${sha}:${p}`]); if (r.status === 0) b = r.stdout; } else { try { b = fs.readFileSync(path.join(GOC, p)); } catch {} }
    return p + ':' + (b ? bam(b) : 'THIEU');
  }).join('\n'));
}

// canCa (IOS-3 lượt 3): mẫu các ca BẮT BUỘC — mỗi mẫu phải khớp một dòng "- ✓ …" ở ít nhất một lần chạy (lượt `nop` ĐẠT nhưng không chạy ca IOS-2 / A →
// trước đây cổng vẫn qua chỉ nhờ dòng Tổng + băm tệp).
function kiemMac(GOC, lan, tep, canCa = []) {
  const loi = [];
  if (!Array.isArray(lan) || !lan.length) return { dat: false, loi: ['chưa có lượt Mac nào'] };
  if (!fs.existsSync(path.join(GOC, '.git'))) return { dat: false, loi: ['không phải kho git — không đối chiếu được ket-qua-mac'] };
  if (git(GOC, ['rev-parse', '-q', '--verify', KQ]).status !== 0) return { dat: false, loi: [`không có ${KQ} — chạy: bash ci/doc_ket_qua_mac.sh`] };
  const hienTai = bamGop(GOC, tep, null);
  const dongs = [];
  for (const l of lan) {
    const r = git(GOC, ['rev-parse', '-q', '--verify', `${l.sha}^{commit}`]);
    const du = r.status === 0 ? String(r.stdout).trim() : '';
    if (!du) { loi.push(`sha ${l.sha} không có trong kho`); continue; }
    let ban = null; try { ban = fs.readFileSync(path.join(GOC, l.ban)); } catch {}
    if (!ban) { loi.push(`thiếu ${l.ban}`); continue; }
    const p = `ket_qua/${l.nhanh}/${du}/tom_tat.md`;
    const cs = String(git(GOC, ['log', '--format=%H', KQ, '--', p]).stdout).split('\n').filter(Boolean);
    if (!cs.some((c) => { const x = git(GOC, ['show', `${c}:${p}`]); return x.status === 0 && Buffer.compare(x.stdout, ban) === 0; })) {
      loi.push(`${l.ban} không trùng byte bản nào của ${p} trên ket-qua-mac (${cs.length} bản)`); continue;
    }
    const d = String(ban).split('\n').filter((s) => s.trim());
    if (!d[0] || !d[0].includes(`(${l.sha.slice(0, 7)}`)) loi.push(`${l.ban}: dòng đầu không ghi sha ${l.sha.slice(0, 7)}`);
    const cuoi = d[d.length - 1] || '';
    if (lan.length === 1 ? !/^- Tổng: .* · ĐẠT$/.test(cuoi) : !/^- Tổng: .* · (ĐẠT|HỎNG)$/.test(cuoi)) loi.push(`${l.ban}: dòng cuối "${cuoi}" không phải "- Tổng: … · ĐẠT"`);
    const bs = bamGop(GOC, tep, du);
    if (bs !== hienTai) loi.push(`tệp ở ${l.sha.slice(0, 7)} khác tệp hiện tại (băm ${bs.slice(0, 12)} ≠ ${hienTai.slice(0, 12)})`);
    dongs.push(d);
  }
  if (dongs.length === lan.length) {
    const tick = dongs.flat().filter((s) => s.startsWith('- ✓ '));
    const thieu = canCa.filter((m) => !tick.some((s) => m.test(s)));
    if (thieu.length) loi.push(`ca bắt buộc chưa có "- ✓" ở lần chạy nào: ${thieu.slice(0, 4).map(String).join('; ')}${thieu.length > 4 ? ` (+${thieu.length - 4})` : ''}`);
  }
  if (lan.length > 1 && dongs.length === lan.length) {
    const dat = new Set(dongs.flat().filter((s) => s.startsWith('- ✓ ')).map(tenCa));
    const chua = [...new Set(dongs.flat().filter((s) => s.startsWith('- ✗ ')).map(tenCa))].filter((t) => !dat.has(t));
    if (chua.length) loi.push(`ca chưa lần nào đạt: ${chua.slice(0, 4).join('; ')}`);
  }
  return { dat: loi.length === 0, loi, bam: hienTai };
}
module.exports = { kiemMac, bamGop, tenCa };
