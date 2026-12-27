#!/usr/bin/env node
// FACEID-3 C2 — đột biến tay: chép tệp vào thư mục tạm, làm hỏng một chỗ, chạy cong_cu/thu_FACEID1.js → phải ĐỎ. Đối chứng (chưa đột biến) phải XANH.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const GOC = path.resolve(__dirname, '..', '..');
const K = 'ios/App/App/TQDKhung.swift', P = 'ios/App/App/TQDPasskey.swift', M = 'ci/mac_dung.sh', I = 'ios/App/App/Info.plist', V = 'cong_cu/kiem_passkey_swift/kiem.js';
const TEP = [K, P, M, I, V, 'ci/doc_plist.js', 'ios/App/App.xcodeproj/project.pbxproj', 'ios/App/App/App.entitlements', 'thiet_ke/HOP_DONG_CAU_NOI_IOS.md', 'cong_cu/doc_swift.js', 'cong_cu/thu_FACEID1.js'];
const DB = [
  ['VS-nhan-ten-mien-la-tao', P, '?["id"] as? String == MIEN', '?["id"] as? String != nil'],
  ['VS-nhan-ten-mien-la-dung', P, 't["rpId"] as? String == MIEN', 't["rpId"] as? String != nil'],
  ['VS-ky-khong-can-quet', P, '[.privateKeyUsage, .userPresence]', '[.privateKeyUsage ]'],
  ['VS-khoa-di-may-khac', P, 'kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly, [.privateKeyUsage, .userPresence]', 'kSecAttrAccessibleWhenUnlocked, [.privateKeyUsage, .userPresence]'],
  ['VS-quet-hong-van-lam', P, 'guard dat else {', 'guard dat || true else {'],
  ['VS-khoa-phan-mem', P, 'let k = try SecureEnclave.P256.Signing.PrivateKey(accessControl: ac, authenticationContext: ctx)', 'let k = P256.Signing.PrivateKey()'],
  ['VS-dung-khoa-khach-khac', P, 'ds.last(where: { y.ds.contains($0.id) })', 'ds.last'],
  ['BV-da-co-quet-thua', P, 'if y.nguoi != nil, doc().contains', 'if false, doc().contains'],
  ['VS-huy-bao-loi', P, '.appCancel: return "HUY"', '.appCancel: return "LOI"'],
  ['VS-khoa-chet-giu-mai', P, 'if TQDPasskey.tamThoi(error) { throw error }', 'throw error'],
  ['VS-xoa-khoa-khi-huy', P, 'e is LAError || ', ''],
  ['BV-khoa-chet-don', P, 'doc().filter { $0.nguoi != nguoi } + [', 'doc() + ['],
  ['VS-sao-luu-khoa', P, 'v.isExcludedFromBackup = true', 'v.isExcludedFromBackup = false'],
  ['VS-ghi-nhat-ky-khoa', P, 'NSLog("TQDKhung: mở quét Face ID")', 'NSLog("TQDKhung: mở quét Face ID %@", b64u(y.thach))'],
  ['VS-trang-la-goi-duoc', K, 'guard let self, self.trangCuaKhung() else { return call.resolve(["loi": "LOI"]) }\n            guard !self.dangQuet', 'guard let self else { return call.resolve(["loi": "LOI"]) }\n            guard !self.dangQuet'],
  ['VS-hai-luot-cung-luc', K, 'guard !self.dangQuet, let yc', 'guard let yc'],
  ['VS-khong-nha-luot', K, '                self?.dangQuet = false\n', ''],
  ['BV-cau-xin-quyen', I, 'không gửi đi đâu.</string>\n\t<key>NSMicrophone', 'không gửi.</string>\n\t<key>NSMicrophone'],
  ['VS-mac-khong-HONG', M, 'mà vẫn mở quét ($n0 lần)"; HONG=1; fi', 'mà vẫn mở quét ($n0 lần)"; fi'],
  ['VS-kiem-bo-chu-ky', V, "can(dung, 'đăng nhập: chữ ký đúng khoá đã bật')", "can(true, 'đăng nhập: chữ ký đúng khoá đã bật')"],
  ['VS-may-that-quet-long', P, '#if targetEnvironment(simulator)\n        ctx', '#if os(iOS)\n        ctx'],
  ['VS-may-that-khoa-khong-doi-quet', P, '#if targetEnvironment(simulator)\n        SecAccess', '#if os(iOS)\n        SecAccess'],
  ['VS-mac-khong-chip-van-dat', M, 'không thử được bật / đăng nhập"; HONG=1;', 'không thử được bật / đăng nhập";'],
  ['BV-cho-tai-40', M, 'seq 1 180', 'seq 1 40'],
];
const chay = (db) => { const t = fs.mkdtempSync(path.join(os.tmpdir(), 'fd3-'));
  for (const p of TEP) { fs.mkdirSync(path.dirname(path.join(t, p)), { recursive: true }); fs.copyFileSync(path.join(GOC, p), path.join(t, p)); }
  if (db) { const f = path.join(t, db[1]), s = fs.readFileSync(f, 'utf8'); if (s.split(db[2]).length !== 2) return { lac: true }; fs.writeFileSync(f, s.replace(db[2], () => db[3])); }
  const r = spawnSync(process.execPath, [path.join(t, 'cong_cu/thu_FACEID1.js')], { encoding: 'utf8' }); fs.rmSync(t, { recursive: true, force: true });
  return { st: r.status, tong: /\d+ đạt · \d+ hỏng/.test(r.stdout), do: (r.stdout.match(/^✗ .*/m) || [''])[0] }; };
const dc = chay(); if (dc.st !== 0 || !dc.tong) { console.log('✗ đối chứng đỏ: ' + dc.do); process.exit(1); }
console.log('✓ đối chứng xanh');
const chon = process.argv[2]; let bat = 0, lot = 0;
for (const d of DB.filter((x) => !chon || x[0] === chon)) { const r = chay(d); const b = !r.lac && r.st !== 0 && r.tong && r.do; if (b) bat++; else lot++; console.log(`${b ? '✓' : '✗'} ${d[0]} — ${r.lac ? 'MẪU LẠC' : r.do || 'LỌT'}`); }
console.log(`${bat} bị bắt · ${lot} lọt`); process.exit(lot ? 1 : 0);
