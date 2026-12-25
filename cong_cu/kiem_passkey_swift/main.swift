import Foundation
import AuthenticationServices

// FACEID-1 — chạy trên máy Mac (ci/mac_dung.sh): swiftc ios/App/App/TQDPasskey.swift + tệp này. Thử phần ĐỔI DẠNG (không mở hộp Face ID): yêu cầu gửi Apple, JSON trả App web, mã lỗi.
// Dòng cuối "n đạt · m hỏng"; có hỏng → thoát 1.
var dat = 0, hong = 0
func ok(_ dk: Bool, _ ten: String) { if dk { dat += 1; print("✓ " + ten) } else { hong += 1; print("✗ " + ten) } }
func j(_ s: String) -> [String: Any] { try! JSONSerialization.jsonObject(with: Data(s.utf8)) as! [String: Any] }
guard #available(macOS 14.4, *) else { print("cần macOS 14.4"); exit(1) }

let tho = Data([0xfb, 0xef, 0xff, 0x00, 0x01]) // base64 "++//AAE=" → base64url "--__AAE"
ok(TQDPasskey.b64u(tho) == "--__AAE", "b64u: - _ và không dấu =")
ok(TQDPasskey.giai("--__AAE") == tho && TQDPasskey.giai("") == nil && TQDPasskey.giai(nil) == nil && TQDPasskey.giai("%%%") == nil, "giai: đọc lại đúng; rỗng / lạ → nil")
for n in 0..<8 { let d = Data((0..<(n + 1)).map { UInt8($0 * 31 % 256) }); ok(TQDPasskey.giai(TQDPasskey.b64u(d)) == d, "đi về \(n + 1) byte") }

let TAO = "{\"challenge\":\"--__AAE\",\"rp\":{\"id\":\"tuquyduong.com\",\"name\":\"Tứ Quý Đường\"},\"user\":{\"id\":\"AQID\",\"name\":\"090 xxx 3456\",\"displayName\":\"Chị Thử\"},\"pubKeyCredParams\":[{\"alg\":-7,\"type\":\"public-key\"},{\"alg\":-257,\"type\":\"public-key\"}],\"excludeCredentials\":[{\"id\":\"BAUG\",\"type\":\"public-key\"}]}"
let y = TQDPasskey.yeuCauTao(j(TAO)) as? ASAuthorizationPlatformPublicKeyCredentialRegistrationRequest
ok(y != nil && y!.challenge == tho && y!.userID == Data([1, 2, 3]) && y!.name == "090 xxx 3456" && y!.displayName == "Chị Thử", "tạo: thử thách, mã người, tên đúng")
ok(y?.relyingPartyIdentifier == "tuquyduong.com" && y?.userVerificationPreference == .required, "tạo: tên miền + bắt buộc xác minh người dùng")
ok(y?.excludedCredentials?.map { $0.credentialID } == [Data([4, 5, 6])], "tạo: loại khoá đã có của khách")
ok(TQDPasskey.yeuCauTao(j(TAO.replacingOccurrences(of: "\"id\":\"tuquyduong.com\"", with: "\"id\":\"tuquyduong.com.la.vn\""))) == nil, "tạo: tên miền khác → từ chối")
ok(TQDPasskey.yeuCauTao(j(TAO.replacingOccurrences(of: "\"alg\":-7,", with: "\"alg\":-8,"))) == nil, "tạo: POS không nhận ES256 → từ chối")
ok(TQDPasskey.yeuCauTao(j(TAO.replacingOccurrences(of: "--__AAE", with: ""))) == nil && TQDPasskey.yeuCauTao([:]) == nil, "tạo: thiếu thử thách / rỗng → từ chối")

let DUNG = "{\"challenge\":\"--__AAE\",\"rpId\":\"tuquyduong.com\",\"userVerification\":\"required\"}"
let d = TQDPasskey.yeuCauDung(j(DUNG)) as? ASAuthorizationPlatformPublicKeyCredentialAssertionRequest
ok(d != nil && d!.challenge == tho && d!.relyingPartyIdentifier == "tuquyduong.com" && d!.userVerificationPreference == .required, "đăng nhập: thử thách, tên miền, bắt buộc xác minh")
ok(TQDPasskey.yeuCauDung(j(DUNG.replacingOccurrences(of: "tuquyduong.com", with: "la.vn"))) == nil && TQDPasskey.yeuCauDung(["rpId": "tuquyduong.com"]) == nil, "đăng nhập: tên miền khác / thiếu thử thách → từ chối")

let a = Data([1]), b = Data([2]), c = Data([3]), k = Data([4]), u = Data([5])
let t1 = TQDPasskey.dangTao(id: a, khach: b, chungThuc: c), r1 = t1["response"] as! [String: Any]
ok(t1["id"] as? String == "AQ" && t1["rawId"] as? String == "AQ" && t1["type"] as? String == "public-key" && r1["clientDataJSON"] as? String == "Ag" && r1["attestationObject"] as? String == "Aw"
   && r1["transports"] as? [String] == ["internal"] && t1["clientExtensionResults"] is [String: Any] && JSONSerialization.isValidJSONObject(t1), "JSON tạo đúng dạng RegistrationResponseJSON")
let t2 = TQDPasskey.dangDung(id: a, khach: b, duLieu: c, chuKy: k, nguoi: u), r2 = t2["response"] as! [String: Any]
ok(t2["id"] as? String == "AQ" && r2["clientDataJSON"] as? String == "Ag" && r2["authenticatorData"] as? String == "Aw" && r2["signature"] as? String == "BA" && r2["userHandle"] as? String == "BQ"
   && JSONSerialization.isValidJSONObject(t2), "JSON đăng nhập đúng dạng AuthenticationResponseJSON")

let loi = { (m: Int) in TQDPasskey.maLoi(NSError(domain: ASAuthorizationError.errorDomain, code: m)) }
ok(loi(1001) == "HUY" && loi(1006) == "DA_CO" && loi(1004) == "LOI" && loi(1000) == "LOI" && TQDPasskey.maLoi(NSError(domain: "x", code: 1001)) == "LOI", "mã lỗi: 1001 HUY · 1006 DA_CO · khác LOI")
let trungCu = NSError(domain: "WKErrorDomain", code: 8)
ok(TQDPasskey.maLoi(trungCu) == "DA_CO" && TQDPasskey.maLoi(NSError(domain: ASAuthorizationError.errorDomain, code: 1004, userInfo: [NSUnderlyingErrorKey: trungCu])) == "DA_CO"
   && TQDPasskey.maLoi(NSError(domain: "WKErrorDomain", code: 1)) == "LOI", "trùng khoá trên iOS 17 (WKErrorDomain 8, trần hoặc bọc trong 1004) → DA_CO")

print("\(dat) đạt · \(hong) hỏng")
exit(hong == 0 ? 0 : 1)
