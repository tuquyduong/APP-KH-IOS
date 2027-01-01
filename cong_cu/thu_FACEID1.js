#!/usr/bin/env node
// FACEID-1, sửa ở FACEID-3 (hành vi đổi theo chủ quán 27.12 03:39: gạt là quét ngay, không qua hộp mã khoá của Apple) — hợp đồng cầu nối mục 2d, hàm 18 / 19.
// Swift không dịch được trên Linux → đọc mã đã bỏ chú thích; phần đóng gói chạy thật ở máy Mac (cong_cu/kiem_passkey_swift), lời gọi thật ở trang thử (id 70–76). Dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs'), path = require('path'), c = require('crypto');
const GOC = path.resolve(__dirname, '..');
const { boCT, than, gon } = require('./doc_swift.js');
const doc = (p) => { try { return fs.readFileSync(path.join(GOC, p), 'utf8'); } catch { return ''; } };
let dat = 0, hong = 0;
const ok = (dk, ten) => { if (dk) { dat++; console.log('✓ ' + ten); } else { hong++; console.log('✗ ' + ten); } };
const co = (s, ...ds) => ds.every((x) => s.includes(x));
const K = boCT(doc('ios/App/App/TQDKhung.swift')), P = boCT(doc('ios/App/App/TQDPasskey.swift'));
const pbx = doc('ios/App/App.xcodeproj/project.pbxproj'), md = doc('ci/mac_dung.sh'), hd = doc('thiet_ke/HOP_DONG_CAU_NOI_IOS.md');
const ham = (t) => gon(than(P, t));

ok(/"passkey": TQDKhung\.coPasskey\b/.test(than(K, '@objc func thongTin(')) && gon(K).includes('static var coPasskey: Bool { TQDPasskey.dungDuoc }')
  && P.includes('static var dungDuoc: Bool { SecureEnclave.isAvailable && LAContext().canEvaluatePolicy(.deviceOwnerAuthentication, error: nil) }'), 'A1 thongTin trả passkey = có chip bảo mật + máy đã đặt mã khoá màn hình');
ok(/^\s*static let CAU_NOI = 4$/m.test(K.replace(/[ \t]+$/gm, '')), 'A1 CAU_NOI = 4');
const mo = gon(than(K, 'func moPasskey('));
ok(co(K, 'CAPPluginMethod(name: "taoPasskey", returnType: CAPPluginReturnPromise)', 'CAPPluginMethod(name: "dungPasskey", returnType: CAPPluginReturnPromise)',
  '@objc func taoPasskey(_ call: CAPPluginCall) { moPasskey(call, tao: true) }', '@objc func dungPasskey(_ call: CAPPluginCall) { moPasskey(call, tao: false) }')
  && mo.includes('tao ? TQDPasskey.yeuCauTao(t) : TQDPasskey.yeuCauDung(t)') && mo.includes('call.getObject("tuy_chon")'), 'A2/A3 hàm 18, 19 đăng ký + nối đúng yêu cầu');
ok(mo.includes('guard let self, self.trangCuaKhung() else { return call.resolve(["loi": "LOI"]) }') && mo.indexOf('trangCuaKhung') < mo.indexOf('.mo(yc)'), 'A4 chỉ trang của khung gọi được');
ok(mo.includes('guard !self.dangQuet, let yc') && mo.includes('self.dangQuet = true TQDPasskey(') && mo.includes('self?.dangQuet = false call.resolve(kq)'), 'A4 một lúc một lượt quét; xong thì quét lại được');
const yt = ham('static func yeuCauTao('), yd = ham('static func yeuCauDung('), qt = ham('func mo(');
ok(P.includes('static let MIEN = "tuquyduong.com"') && P.includes('static let NGUON = "https://tuquyduong.com"') && yt.includes('?["id"] as? String == MIEN') && yd.includes('t["rpId"] as? String == MIEN'), 'A4 chỉ tên miền tuquyduong.com (cả tạo lẫn đăng nhập)');
ok(yt.includes('$0["alg"] as? NSNumber)?.intValue == ES256') && P.includes('static let ES256 = -7'), 'A2 chỉ tạo khi POS nhận ES256');
ok(ham('static func quyen()').includes('#if targetEnvironment(simulator) SecAccessControlCreateWithFlags(nil, kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly, [.privateKeyUsage], nil) #else SecAccessControlCreateWithFlags(nil, kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly, [.privateKeyUsage, .userPresence], nil) #endif'), 'A4/A5 khoá chỉ trên máy này, mỗi lần ký phải quét hoặc nhập mã máy');
ok((P.match(/SecureEnclave\.P256\.Signing\.PrivateKey\(/g) || []).length === 2 && ham('private func tao(').includes('PrivateKey(accessControl: ac, authenticationContext: ctx)')
  && ham('private func ky(').includes('PrivateKey(dataRepresentation: k.khoa, authenticationContext: ctx)') && !/[^e]\.?P256\.Signing\.PrivateKey\(\)|rawRepresentation:/.test(P), 'A5 khoá sinh + dùng trong Secure Enclave, không khoá phần mềm');
ok(qt.includes('#if targetEnvironment(simulator) ctx.evaluatePolicy(.deviceOwnerAuthentication, localizedReason: TQDPasskey.LY_DO, reply: quetXong)') && qt.includes('#else ctx.evaluateAccessControl(ac, operation: co == nil ? .createKey : .useKeySign, localizedReason: TQDPasskey.LY_DO, reply: quetXong)')
  && (qt.match(/quetXong/g) || []).length === 3 && qt.indexOf('guard dat else') < qt.indexOf('self.tao(')
  && qt.indexOf('guard dat else') < qt.indexOf('self.ky(') && qt.indexOf('guard dat else') > 0, 'A2/A3 quét ĐẠT rồi mới tạo khoá / ký');
ok(!/ASAuthorization|AuthenticationServices/.test(P + K), 'A2 không còn hộp mã khoá của Apple');
ok(qt.includes('if y.nguoi != nil, doc().contains(where: { y.ds.contains($0.id) }) { return tra(["loi": "DA_CO"]) }') && qt.indexOf('"DA_CO"') < qt.indexOf('LAContext()'), 'A2 máy còn khoá của khách → DA_CO, không quét thừa');
ok(qt.includes('if y.nguoi == nil, co == nil { return tra(["loi": "KHONG_HO_TRO"]) }') && P.includes('y.ds.isEmpty ? ds.last : ds.last(where: { y.ds.contains($0.id) })'), 'A3 POS nêu khoá → chỉ dùng đúng khoá đó; không có → KHONG_HO_TRO, không quét');
ok(ham('static func maLoi(').includes('case .userCancel, .systemCancel, .appCancel: return "HUY" case .passcodeNotSet: return "KHONG_HO_TRO" default: return "LOI"'), 'A4 mã lỗi HUY / KHONG_HO_TRO / LOI');
ok(ham('private func ky(').includes('if TQDPasskey.tamThoi(error) { throw error }') && ham('private func ky(').includes('try? ghi(doc().filter { $0.id != k.id }) return ["loi": "KHONG_HO_TRO"]')
  && P.includes('static func tamThoi(_ e: Error) -> Bool { e is LAError || (e as NSError).code == Int(errSecInteractionNotAllowed) }'), 'A3 khoá chết thì bỏ (lần gạt sau tạo mới); khách đóng hộp / máy vừa khoá màn hình thì giữ');
ok(ham('private func tao(').includes('doc().filter { $0.nguoi != nguoi } + [Khoa('), 'A2 bật lại → thay khoá cũ của chính khách đó, không đẩy khoá của khách khác');
ok(ham('func ghi(').includes('options: [.atomic, .completeFileProtection]') && ham('func ghi(').includes('v.isExcludedFromBackup = true') && mo.includes('TQDGoi.noCloud.appendingPathComponent("tqd_khoa_dang_nhap.json")'), 'A5 tệp khoá: khoá theo màn hình, không sao lưu');
const nl = [...(P + than(K, 'func moPasskey(')).matchAll(/NSLog\(([^\n]*)/g)].map((m) => m[1]);
ok(nl.length === 4 && nl.every((s) => /^"TQDKhung: [^"%]*(%ld)?"/.test(s)) && !/\bprint\(|os_log|Logger\(/.test(P), 'A5 nhật ký chỉ ghi mã số lỗi, không nội dung khoá');
ok(P !== '' && !/URLSession|UserDefaults|import UIKit|import Capacitor/.test(P), 'A5 không gọi mạng');
let pl = null; try { pl = require('../ci/doc_plist.js').docPlist(doc('ios/App/App/Info.plist')); } catch {}
ok(!!pl && pl.NSFaceIDUsageDescription === 'Face ID dùng để đăng nhập nhanh vào App. Khuôn mặt của bạn chỉ nằm trong máy này, không gửi đi đâu.', 'A6 câu xin quyền Face ID = NGUYÊN VĂN câu chủ quán duyệt');
ok((pbx.match(/TQDPasskey\.swift/g) || []).length === 6 && /7A0C00F12F0E000100A1B201 \/\* TQDPasskey\.swift in Sources \*\/,/.test(pbx), 'B1 TQDPasskey.swift nằm trong bản dựng');
ok(/webcredentials:tuquyduong\.com</.test(doc('ios/App/App/App.entitlements')), 'B1 webcredentials:tuquyduong.com còn nguyên');
let j = null; try { j = JSON.parse(hd.match(/<!-- HOP_DONG_CAU_NOI_MAY_DOC -->\s*```json\s*([\s\S]*?)```/)[1]); } catch {}
ok(!!j && [[18, 'taoPasskey'], [19, 'dungPasskey']].every(([so, t]) => j.ham.some((h) => h.so === so && h.ten === t && h.tu_ban === 4 && h.goi[0][1] === t)) && j.ma_loi.includes('DA_CO'), 'C1 hợp đồng có hàm 18 / 19 (v4) + DA_CO');
ok(co(md, 'buoc "swift passkey" passkey_swift', 'node cong_cu/kiem_passkey_swift/kiem.js "$KQ/vec_passkey.json"', 'buoc "V4 quet that" node cong_cu/kiem_passkey_swift/kiem.js --trang-thu "$KQC"')
  && /if \[ "\$sl" = 2 \]; then ghi "- ✓ V4 quet mo [^"]*"; else ghi "- ✗ V4 quet mo [^"]*"; HONG=1; fi/.test(md) && /iPhone ảo không báo có chip bảo mật[^"]*"; HONG=1;/.test(md)
  && /if \[ "\$n0" = 0 \]; then ghi "- ✓ V4 70b [^"]*"; else ghi "- ✗ V4 70b [^"]*"; HONG=1; fi/.test(md), 'C1 lượt Mac: véc-tơ Swift có chữ ký + bật / đăng nhập thật trên iPhone ảo');
ok(/cho_tai\(\) \{[^\n]*\n[^\n]*\n  for _ in \$\(seq 1 180\)/.test(md), 'C4 cho_tai chờ tới 180 giây');

// Bộ kiểm kiem.js: cặp đúng → đạt; hỏng một chỗ → bắt.
let kiem = null; try { ({ kiem } = require('./kiem_passkey_swift/kiem.js')); } catch {}
const b = (x) => Buffer.from(x).toString('base64url'), sha = (x) => c.createHash('sha256').update(x).digest();
const cap = ({ co1 = 0x45, co2 = 0x05, nguon = 'https://tuquyduong.com', mien = 'tuquyduong.com', khoaKy = null } = {}) => {
  const { publicKey, privateKey } = c.generateKeyPairSync('ec', { namedCurve: 'P-256' }), w = publicKey.export({ format: 'jwk' }), id = c.randomBytes(32);
  const cd = (loai, th) => Buffer.from(JSON.stringify({ type: loai, challenge: th, origin: nguon, crossOrigin: false }));
  const m = Buffer.concat([sha(mien), Buffer.from([co1, 0, 0, 0, 0]), Buffer.alloc(16), Buffer.from([0, 32]), id, Buffer.from('a5010203262001215820', 'hex'), Buffer.from(w.x, 'base64url'), Buffer.from('225820', 'hex'), Buffer.from(w.y, 'base64url')]);
  const vo = (r) => ({ id: b(id), rawId: b(id), type: 'public-key', response: r }), am = Buffer.concat([sha(mien), Buffer.from([co2, 0, 0, 0, 0])]), g = cd('webauthn.get', 'BQYHCA');
  return { credential: vo({ clientDataJSON: b(cd('webauthn.create', 'AQIDBA')), attestationObject: b(Buffer.concat([Buffer.from('a363666d74646e6f6e656761747453746d74a068617574684461746158a4', 'hex'), m])) }),
    assertion: vo({ clientDataJSON: b(g), authenticatorData: b(am), signature: b(c.sign('sha256', Buffer.concat([am, sha(g)]), khoaKy || privateKey)), userHandle: 'AQID' }) };
};
ok(!!kiem && kiem(cap()).length === 0, 'C1 kiem.js: cặp đúng → đạt');
ok(!!kiem && [{ co1: 0x41 }, { co2: 0x01 }, { nguon: 'https://la.vn' }, { mien: 'la.vn' }, { khoaKy: c.generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey }].every((x) => kiem(cap(x)).length > 0) && kiem({}).length > 0,
  'C1 kiem.js: chưa xác minh / địa chỉ lạ / tên miền lạ / chữ ký khoá khác / thiếu → bắt');
console.log(`${dat} đạt · ${hong} hỏng`);
process.exit(hong ? 1 : 0);
