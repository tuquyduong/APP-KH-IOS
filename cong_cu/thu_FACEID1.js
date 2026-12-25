#!/usr/bin/env node
// FACEID-1 — khung v4: hộp Face ID / Touch ID (hợp đồng cầu nối mục 2d, hàm 18 / 19). Swift không dịch được trên Linux → đọc mã đã bỏ chú thích;
// phần đổi dạng chạy thật ở máy Mac (cong_cu/kiem_passkey_swift), lời gọi thật ở trang thử (id 70–73). Dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const GOC = path.resolve(__dirname, '..');
const { boCT, than, gon } = require('./doc_swift.js');
const doc = (p) => { try { return fs.readFileSync(path.join(GOC, p), 'utf8'); } catch { return ''; } };
let dat = 0, hong = 0;
const ok = (dk, ten) => { if (dk) { dat++; console.log('✓ ' + ten); } else { hong++; console.log('✗ ' + ten); } };
const K = boCT(doc('ios/App/App/TQDKhung.swift')), P = boCT(doc('ios/App/App/TQDPasskey.swift'));
const pbx = doc('ios/App/App.xcodeproj/project.pbxproj'), md = doc('ci/mac_dung.sh'), hd = doc('thiet_ke/HOP_DONG_CAU_NOI_IOS.md');
const co = (s, ...ds) => ds.every((x) => s.includes(x));

ok(/"passkey": TQDKhung\.coPasskey\b/.test(than(K, '@objc func thongTin(')) && gon(K).includes('static var coPasskey: Bool { if #available(iOS 16.0, *) { return true } else { return false } }'), 'A1 thongTin trả passkey = iOS 16 trở lên');
ok(/^\s*static let CAU_NOI = 4$/m.test(K.replace(/[ \t]+$/gm, '')), 'A1 CAU_NOI = 4');
const mo = gon(than(K, 'func moPasskey('));
ok(co(K, 'CAPPluginMethod(name: "taoPasskey", returnType: CAPPluginReturnPromise)', 'CAPPluginMethod(name: "dungPasskey", returnType: CAPPluginReturnPromise)',
  '@objc func taoPasskey(_ call: CAPPluginCall) { moPasskey(call, tao: true) }', '@objc func dungPasskey(_ call: CAPPluginCall) { moPasskey(call, tao: false) }')
  && mo.includes('tao ? TQDPasskey.yeuCauTao(t) : TQDPasskey.yeuCauDung(t)') && mo.includes('call.getObject("tuy_chon")'), 'A2/A3 hàm 18, 19 đăng ký + nối đúng yêu cầu');
ok(mo.includes('guard let self, self.trangCuaKhung() else { return call.resolve(["loi": "LOI"]) }') && mo.indexOf('trangCuaKhung') < mo.indexOf('h.mo(yc)'), 'A4 chỉ trang của khung gọi được');
ok(mo.includes('guard #available(iOS 16.0, *) else { return call.resolve(["loi": "KHONG_HO_TRO"]) }'), 'A4 iOS < 16 → KHONG_HO_TRO');
ok(mo.includes('guard self.hopPasskey == nil,') && mo.includes('self.hopPasskey = h h.mo(yc)') && mo.includes('self?.hopPasskey = nil call.resolve(kq)'), 'A4 một lúc một hộp; đóng hộp thì mở lại được');
const yt = gon(than(P, 'static func yeuCauTao(')), yd = gon(than(P, 'static func yeuCauDung('));
ok(P.includes('static let MIEN = "tuquyduong.com"') && yt.includes('?["id"] as? String == MIEN') && yd.includes('t["rpId"] as? String == MIEN')
  && (P.match(/relyingPartyIdentifier: MIEN\)/g) || []).length === 2, 'A4 chỉ tên miền tuquyduong.com (cả tạo lẫn đăng nhập)');
ok([yt, yd].every((s) => s.includes('y.userVerificationPreference = .required')), 'A4 bắt buộc xác minh người dùng (cả hai)');
ok(yt.includes('$0["alg"] as? NSNumber)?.intValue == ES256') && P.includes('static let ES256 = -7'), 'A2 chỉ tạo khi POS nhận ES256');
ok(yt.includes('if #available(iOS 17.4, macOS 14.4, *) { y.excludedCredentials = (t["excludeCredentials"]'), 'A2 loại khoá đã có của khách');
ok(co(gon(than(P, 'static func dangTao(')), '"clientDataJSON": b64u(khach)', '"attestationObject": b64u(chungThuc)')
  && co(gon(than(P, 'static func dangDung(')), '"clientDataJSON": b64u(khach)', '"authenticatorData": b64u(duLieu)', '"signature": b64u(chuKy)', '"userHandle": b64u(nguoi)'), 'A2/A3 đủ trường JSON WebAuthn');
ok(gon(than(P, 'static func maLoi(')).includes('l.code == .canceled ? "HUY" : l.errorCode == TRUNG_KHOA ? "DA_CO" : "LOI"') && P.includes('static let TRUNG_KHOA = 1006'), 'A4 mã lỗi HUY / DA_CO / LOI');
ok(gon(than(P, 'static func maLoi(')).includes('if [n, n.userInfo[NSUnderlyingErrorKey] as? NSError].contains(where: { $0?.domain == "WKErrorDomain" && $0?.code == 8 }) { return "DA_CO" }'), 'A2 trùng khoá trên iOS 17.4 – 17.x (chưa có mã 1006) → DA_CO');
ok(gon(P).includes('let x = xong; xong = nil; hop = nil; x?(kq)'), 'A4 trả lời đúng một lần');
const nl = [...(K + P).matchAll(/NSLog\(([^\n]*)/g)].map((m) => m[1]).filter((s) => /passkey|Face ID/i.test(s));
ok(nl.length === 1 && nl[0].startsWith('"TQDKhung: hộp Face ID đóng — mã %ld", (error as NSError).code)') && !/\bprint\(|os_log|Logger\(/.test(P), 'A5 nhật ký chỉ ghi mã số lỗi, không nội dung khoá');
ok(P !== '' && !/URLSession|UserDefaults|FileManager|Keychain|SecItem/.test(P) && /^import Foundation\nimport AuthenticationServices$/m.test(P), 'A5 không gọi mạng, không lưu');
ok((pbx.match(/TQDPasskey\.swift/g) || []).length === 6 && /7A0C00F12F0E000100A1B201 \/\* TQDPasskey\.swift in Sources \*\/,/.test(pbx), 'B1 TQDPasskey.swift nằm trong bản dựng');
ok(/webcredentials:tuquyduong\.com</.test(doc('ios/App/App/App.entitlements')), 'B1 webcredentials:tuquyduong.com còn nguyên');
let j = null; try { j = JSON.parse(hd.match(/<!-- HOP_DONG_CAU_NOI_MAY_DOC -->\s*```json\s*([\s\S]*?)```/)[1]); } catch {}
ok(!!j && [[18, 'taoPasskey'], [19, 'dungPasskey']].every(([so, t]) => j.ham.some((h) => h.so === so && h.ten === t && h.tu_ban === 4 && h.goi[0][1] === t)) && j.ma_loi.includes('DA_CO'), 'C1 hợp đồng có hàm 18 / 19 (v4) + DA_CO');
ok(co(md, 'buoc "swift passkey" passkey_swift', 'lenh 70 TQDKhung dungPasskey', 'lenh 71 TQDKhung taoPasskey', 'lenh 72 TQDKhung dungPasskey', 'lenh 73 TQDKhung taoPasskey')
  && /if \[ "\$f0" = 0 \] && \[ "\$t72" -ge 1 \] && \[ "\$t73" -ge 1 \]; then .*✓ V4 70b.*; else .*✗ V4 70b.*; HONG=1; fi/.test(md), 'C1 lượt Mac: véc-tơ Swift + bốn lời gọi hàm 18 / 19');
console.log(`${dat} đạt · ${hong} hỏng`);
process.exit(hong ? 1 : 0);
