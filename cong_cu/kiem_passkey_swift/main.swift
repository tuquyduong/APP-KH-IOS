import Foundation
import CryptoKit
import LocalAuthentication

// FACEID-3 — chạy trên máy Mac (ci/mac_dung.sh): swiftc ios/App/App/TQDPasskey.swift + tệp này. Thử phần ĐỌC YÊU CẦU, ĐÓNG GÓI WebAuthn, chọn khoá, lưu tệp, mã lỗi (không mở quét).
// Ghi một cặp bật + đăng nhập ký bằng khoá phần mềm ra tệp $1 → kiem.js kiểm chữ ký. Dòng cuối "n đạt · m hỏng"; có hỏng → thoát 1.
var dat = 0, hong = 0
func ok(_ dk: Bool, _ ten: String) { if dk { dat += 1; print("✓ " + ten) } else { hong += 1; print("✗ " + ten) } }
func j(_ s: String) -> [String: Any] { try! JSONSerialization.jsonObject(with: Data(s.utf8)) as! [String: Any] }

let tho = Data([0xfb, 0xef, 0xff, 0x00, 0x01]) // base64 "++//AAE=" → base64url "--__AAE"
ok(TQDPasskey.b64u(tho) == "--__AAE", "b64u: - _ và không dấu =")
ok(TQDPasskey.giai("--__AAE") == tho && TQDPasskey.giai("") == nil && TQDPasskey.giai(nil) == nil && TQDPasskey.giai("%%%") == nil, "giai: đọc lại đúng; rỗng / lạ → nil")
for n in 0..<8 { let d = Data((0..<(n + 1)).map { UInt8($0 * 31 % 256) }); ok(TQDPasskey.giai(TQDPasskey.b64u(d)) == d, "đi về \(n + 1) byte") }

let TAO = "{\"challenge\":\"--__AAE\",\"rp\":{\"id\":\"tuquyduong.com\",\"name\":\"Tứ Quý Đường\"},\"user\":{\"id\":\"AQID\",\"name\":\"090 xxx 3456\"},\"pubKeyCredParams\":[{\"alg\":-7,\"type\":\"public-key\"},{\"alg\":-257,\"type\":\"public-key\"}],\"excludeCredentials\":[{\"id\":\"BAUG\",\"type\":\"public-key\"}]}"
let y = TQDPasskey.yeuCauTao(j(TAO))
ok(y?.thach == tho && y?.nguoi == Data([1, 2, 3]) && y?.ds == [Data([4, 5, 6])], "tạo: thử thách, mã người, khoá đã có đúng")
ok(TQDPasskey.yeuCauTao(j(TAO.replacingOccurrences(of: "\"id\":\"tuquyduong.com\"", with: "\"id\":\"tuquyduong.com.la.vn\""))) == nil, "tạo: tên miền khác → từ chối")
ok(TQDPasskey.yeuCauTao(j(TAO.replacingOccurrences(of: "\"alg\":-7,", with: "\"alg\":-8,"))) == nil, "tạo: POS không nhận ES256 → từ chối")
ok(TQDPasskey.yeuCauTao(j(TAO.replacingOccurrences(of: "--__AAE", with: ""))) == nil && TQDPasskey.yeuCauTao([:]) == nil, "tạo: thiếu thử thách / rỗng → từ chối")
let DUNG = "{\"challenge\":\"--__AAE\",\"rpId\":\"tuquyduong.com\",\"allowCredentials\":[{\"id\":\"BAUG\",\"type\":\"public-key\"}]}"
let d = TQDPasskey.yeuCauDung(j(DUNG))
ok(d?.thach == tho && d?.nguoi == nil && d?.ds == [Data([4, 5, 6])], "đăng nhập: thử thách, khoá được dùng đúng")
ok(TQDPasskey.yeuCauDung(j(DUNG.replacingOccurrences(of: "tuquyduong.com", with: "la.vn"))) == nil && TQDPasskey.yeuCauDung(["rpId": "tuquyduong.com"]) == nil, "đăng nhập: tên miền khác / thiếu thử thách → từ chối")

func khoa(_ n: UInt8) -> TQDPasskey.Khoa { .init(id: Data([n]), nguoi: Data([n]), khoa: Data([n, n])) }
func dung(_ ds: [UInt8]) -> TQDPasskey.YeuCau { .init(thach: tho, nguoi: nil, ds: ds.map { Data([$0]) }) }
let ba = [khoa(1), khoa(2), khoa(3)]
ok(TQDPasskey.chon(ba, dung([]))?.id == Data([3]), "chọn khoá: POS không nêu → khoá mới nhất")
ok(TQDPasskey.chon(ba, dung([1]))?.id == Data([1]) && TQDPasskey.chon(ba, dung([9])) == nil && TQDPasskey.chon([], dung([])) == nil, "chọn khoá: đúng khoá được nêu; không có → không dùng khoá khác")
let tep = FileManager.default.temporaryDirectory.appendingPathComponent("tqd_\(UUID().uuidString).json")
let kho = TQDPasskey(tep: tep)
ok(kho.doc().isEmpty, "chưa có tệp → không khoá")
do { try kho.ghi((1...7).map { khoa(UInt8($0)) }) } catch { print("ghi lỗi: \(error)") }
ok(kho.doc().map(\.id) == (3...7).map { Data([UInt8($0)]) }, "giữ 5 khoá mới nhất")
try? Data("rac".utf8).write(to: tep); ok(kho.doc().isEmpty, "tệp hỏng → coi như không khoá")
try? FileManager.default.removeItem(at: tep)

let loi = { (m: LAError.Code) in TQDPasskey.maLoi(LAError(m)) }
ok(loi(.userCancel) == "HUY" && loi(.systemCancel) == "HUY" && loi(.appCancel) == "HUY" && loi(.passcodeNotSet) == "KHONG_HO_TRO" && loi(.authenticationFailed) == "LOI"
   && TQDPasskey.maLoi(nil) == "LOI" && TQDPasskey.maLoi(NSError(domain: "x", code: -2)) == "LOI", "mã lỗi: đóng hộp HUY · chưa đặt mã máy KHONG_HO_TRO · khác LOI")

ok(TQDPasskey.tamThoi(LAError(.userCancel)) && TQDPasskey.tamThoi(NSError(domain: NSOSStatusErrorDomain, code: -25308)) && !TQDPasskey.tamThoi(NSError(domain: NSOSStatusErrorDomain, code: -25300)), "lỗi tạm thời giữ khoá, khoá chết thì bỏ")

let rieng = P256.Signing.PrivateKey(), id = Data((0..<32).map { UInt8($0) })
let taoY = TQDPasskey.YeuCau(thach: Data([1, 2, 3, 4]), nguoi: Data([1, 2, 3]), ds: []), dungY = TQDPasskey.YeuCau(thach: Data([5, 6, 7, 8]), nguoi: nil, ds: [])
let t1 = TQDPasskey.dangTao(taoY, id: id, congKhai: rieng.publicKey)
let t2 = try TQDPasskey.dangDung(dungY, id: id, nguoi: Data([1, 2, 3])) { try rieng.signature(for: $0).derRepresentation }
ok(JSONSerialization.isValidJSONObject(t1) && JSONSerialization.isValidJSONObject(t2), "câu trả lời là JSON")
if CommandLine.arguments.count > 1 { try JSONSerialization.data(withJSONObject: ["credential": t1, "assertion": t2]).write(to: URL(fileURLWithPath: CommandLine.arguments[1])) }
print("  · máy này có chip bảo mật: \(SecureEnclave.isAvailable) · dungDuoc: \(TQDPasskey.dungDuoc) · quyen: \(TQDPasskey.quyen() != nil)")
print("\(dat) đạt · \(hong) hỏng")
exit(hong == 0 ? 0 : 1)
