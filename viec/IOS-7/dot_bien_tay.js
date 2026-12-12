#!/usr/bin/env node
// IOS-7 C2 — đột biến tay: chép các tệp bài thử đọc vào thư mục tạm, làm hỏng từng chỗ vá, chạy cong_cu/thu_IOS7.js trên bản hỏng → phải ĐỎ.
// node viec/IOS-7/dot_bien_tay.js  → mỗi đột biến một dòng ✓ (bị bắt, kèm ca đỏ đầu tiên) / ✗ (lọt); dòng cuối "n bị bắt · m lọt".
// Đối chứng (bản chép chưa đột biến) phải XANH trọn; đột biến chỉ tính "bị bắt" khi bài thoát khác 0 và có dòng ✗.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const GOC = path.resolve(__dirname, '..', '..');
const SW = 'ios/App/App/TQDKhung.swift', MD = 'ci/mac_dung.sh';
const TEP = [SW, MD, 'cong_cu/thu_IOS7.js', 'cong_cu/doc_swift.js', 'cong_cu/hop_dong_v2.js', 'thiet_ke/HOP_DONG_CAU_NOI_IOS.md'];
const DOT_BIEN = [
  // phiếu C2 (5)
  ['VS-bo-ve-presentingViewController', SW, '&& loi == nil && vc?.presentingViewController != nil { return }', '&& loi == nil { return }'],
  ['VS-bo-ve-loi-nil', SW, '&& !xong && loi == nil && vc?', '&& !xong && vc?'],
  ['VS-xoa-tep-truoc-khi-bo-qua', SW, 'loai, xong, _, loi in\n                if loai != nil', 'loai, xong, _, loi in\n                TQDKhung.xoaTepTam()\n                if loai != nil'],
  ['VS-bo-NSLog-da-hien', SW, 'man.present(vc, animated: true) { NSLog("TQDKhung: bảng Chia sẻ đã hiện") }', 'man.present(vc, animated: true)'],
  ['VS-ca30-khong-doi-dong-da-hien', MD, '(nhật ký khung thiếu dòng đã hiện)"; HONG=1; fi', '(nhật ký khung thiếu dòng đã hiện)"; fi'],
  // thêm (mỗi vế / nhánh / chỗ vá khác)
  ['VS-bo-ve-loai-nil', SW, 'if loai != nil && !xong &&', 'if !xong &&'],
  ['VS-bo-ve-xong', SW, '&& !xong && loi == nil', '&& loi == nil'],
  ['VS-loi-tra-HUY', SW, 'loi != nil ? ["loi": "LOI"] : ["loi": "HUY"]', '["loi": "HUY"]'],
  ['VS-vc-giu-manh', SW, '{ [weak self, weak vc] loai,', '{ [weak self] loai,'],
  // phương án A (Câu hỏi 1): kiểm đồng bộ sau present quay lại → LOI oan trên iOS 26 (lượt Mac 1) — bài thử phải bắt
  ['VS-kiem-dong-bo-sau-present', SW, 'man.present(vc, animated: true) { NSLog("TQDKhung: bảng Chia sẻ đã hiện") }\n',
    'man.present(vc, animated: true) { NSLog("TQDKhung: bảng Chia sẻ đã hiện") }\n            if man.presentedViewController !== vc { TQDKhung.xoaTepTam(); self.choTep = nil; call.resolve(["loi": "LOI"]) }\n'],
  ['VS-choTep-sau-present', SW, '            self.choTep = call\n', ''],
  ['VS-ca30-dem-moi-dong-khung', MD, "grep -c 'TQDKhung: bảng Chia sẻ đã hiện')", "grep -c 'TQDKhung')"],
  ['VS-C1-bo-ve-SO_CHAN', MD, ' -a "${SO_CHAN:-0}" -ge 1', ''],
  ['VS-SO_CHAN-dem-dong-dau', MD, '"su":"goi_goiSanSang"\' "$LOGT" | grep -c', '"su":"dau"\' "$LOGT" | grep -c'],
  ['BV-go-ca-30b', MD, '  local hien; hien=$(xcrun simctl spawn', '  : ; hien=$(xcrun simctl spawn'],
];
const chep = () => {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ios7-db-'));
  for (const t of TEP) { fs.mkdirSync(path.dirname(path.join(tam, t)), { recursive: true }); fs.copyFileSync(path.join(GOC, t), path.join(tam, t)); }
  return tam;
};
const chay = (tam) => spawnSync(process.execPath, [path.join(tam, 'cong_cu', 'thu_IOS7.js'), tam], { cwd: tam, encoding: 'utf8', timeout: 120000 });
const dc = chep();
const r0 = chay(dc);
fs.rmSync(dc, { recursive: true, force: true });
if (r0.status !== 0) { console.log('✗ ĐỐI CHỨNG ĐỎ:\n' + r0.stdout.split('\n').filter((d) => d.startsWith('✗')).join('\n')); process.exit(1); }
console.log('✓ đối chứng: bản chép chưa đột biến XANH (' + r0.stdout.trim().split('\n').pop() + ')');
let bat = 0, lot = 0;
for (const [ten, tep, cu, moi] of DOT_BIEN) {
  const tam = chep();
  const f = path.join(tam, tep);
  const s = fs.readFileSync(f, 'utf8');
  if (s.split(cu).length !== 2) { console.log(`✗ ${ten}: chỗ đột biến không có đúng 1 lần trong ${tep}`); lot++; fs.rmSync(tam, { recursive: true, force: true }); continue; }
  fs.writeFileSync(f, s.replace(cu, moi));
  const r = chay(tam);
  fs.rmSync(tam, { recursive: true, force: true });
  const doDong = r.stdout.split('\n').filter((d) => d.startsWith('✗'));
  if (r.status !== 0 && doDong.length) { bat++; console.log(`✓ ${ten} bị bắt — ${doDong[0].slice(0, 110)}`); }
  else { lot++; console.log(`✗ ${ten} LỌT`); }
}
console.log(`${bat} bị bắt · ${lot} lọt`);
process.exit(lot ? 1 : 0);
