#!/usr/bin/env node
// FACEID-1 C2 — đột biến tay: chép tệp vào thư mục tạm, làm hỏng một chỗ, chạy cong_cu/thu_FACEID1.js → phải ĐỎ. Đối chứng (chưa đột biến) phải XANH.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const GOC = path.resolve(__dirname, '..', '..');
const K = 'ios/App/App/TQDKhung.swift', P = 'ios/App/App/TQDPasskey.swift', M = 'ci/mac_dung.sh';
const TEP = [K, P, M, 'ios/App/App.xcodeproj/project.pbxproj', 'ios/App/App/App.entitlements', 'thiet_ke/HOP_DONG_CAU_NOI_IOS.md', 'cong_cu/doc_swift.js', 'cong_cu/thu_FACEID1.js'];
const DB = [
  ['VS-nhan-ten-mien-la-tao', P, '?["id"] as? String == MIEN', '?["id"] as? String != nil'],
  ['VS-nhan-ten-mien-la-dung', P, 't["rpId"] as? String == MIEN', 't["rpId"] as? String != nil'],
  ['VS-khong-bat-xac-minh', P, 'y.userVerificationPreference = .required\n        return y', 'y.userVerificationPreference = .preferred\n        return y'],
  ['VS-bo-loai-khoa-da-co', P, 'y.excludedCredentials = (t["excludeCredentials"]', 'y.excludedCredentials = (t["la"]'],
  ['VS-trang-la-goi-duoc', K, 'guard let self, self.trangCuaKhung() else { return call.resolve(["loi": "LOI"]) }\n            guard #available', 'guard let self else { return call.resolve(["loi": "LOI"]) }\n            guard #available'],
  ['VS-hai-hop-cung-luc', K, 'guard self.hopPasskey == nil, let neo', 'guard let neo'],
  ['VS-hop-khong-nha', K, '                self?.hopPasskey = nil\n', ''],
  ['VS-huy-bao-loi', P, '.canceled ? "HUY"', '.canceled ? "LOI"'],
  ['VS-da-co-sai-so', P, 'TRUNG_KHOA = 1006', 'TRUNG_KHOA = 1005'],
  ['BV-trung-khoa-ios17', P, 'return "DA_CO" }\n', 'return "LOI" }\n'],
  ['VS-mac-cong-don', M, '[ "$t72" -ge 1 ] && [ "$t73" -ge 1 ]', '[ $((t72 + t73)) -ge 2 ]'],
  ['VS-ghi-nhat-ky-khoa', P, '        hop = h\n', '        hop = h\n        NSLog("passkey %@", yeuCau)\n'],
  ['VS-thieu-ma-nguoi', P, ', "userHandle": b64u(nguoi)', ''],
  ['VS-ios-cu-bao-co', K, '{ return true } else { return false }', '{ return true } else { return true }'],
  ['VS-mac-khong-HONG', M, 'tên miền lạ $f0, 72: $t72, 73: $t73"; HONG=1; fi', 'tên miền lạ $f0, 72: $t72, 73: $t73"; fi'],
  ['BV-khong-dang-ky-ham', K, 'CAPPluginMethod(name: "dungPasskey", returnType: CAPPluginReturnPromise)', ''],
  ['BV-so-cau-noi-3', K, 'static let CAU_NOI = 4', 'static let CAU_NOI = 3'],
  ['BV-tep-ngoai-ban-dung', 'ios/App/App.xcodeproj/project.pbxproj', '\t\t\t\t7A0C00F12F0E000100A1B201 /* TQDPasskey.swift in Sources */,\n', ''],
];
const chay = (db) => { const t = fs.mkdtempSync(path.join(os.tmpdir(), 'fd1-'));
  for (const p of TEP) { fs.mkdirSync(path.dirname(path.join(t, p)), { recursive: true }); fs.copyFileSync(path.join(GOC, p), path.join(t, p)); }
  if (db) { const f = path.join(t, db[1]), s = fs.readFileSync(f, 'utf8'); if (s.split(db[2]).length !== 2) return { lac: true }; fs.writeFileSync(f, s.replace(db[2], () => db[3])); }
  const r = spawnSync(process.execPath, [path.join(t, 'cong_cu/thu_FACEID1.js')], { encoding: 'utf8' }); fs.rmSync(t, { recursive: true, force: true });
  return { st: r.status, tong: /\d+ đạt · \d+ hỏng/.test(r.stdout), do: (r.stdout.match(/^✗ .*/m) || [''])[0] }; };
const dc = chay(); if (dc.st !== 0 || !dc.tong) { console.log('✗ đối chứng đỏ: ' + dc.do); process.exit(1); }
console.log('✓ đối chứng xanh');
const chon = process.argv[2]; let bat = 0, lot = 0;
for (const d of DB.filter((x) => !chon || x[0] === chon)) { const r = chay(d); const b = !r.lac && r.st !== 0 && r.tong && r.do; if (b) bat++; else lot++; console.log(`${b ? '✓' : '✗'} ${d[0]} — ${r.lac ? 'MẪU LẠC' : r.do || 'LỌT'}`); }
console.log(`${bat} bị bắt · ${lot} lọt`); process.exit(lot ? 1 : 0);
