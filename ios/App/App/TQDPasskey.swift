import Foundation
import CryptoKit
import LocalAuthentication

// FACEID-3 — đăng nhập bằng Face ID / Touch ID kiểu app ngân hàng: gạt bật là quét ngay, KHÔNG qua hộp "Lưu mã khoá?" của Apple (chủ quán chốt 27.12 03:39).
// Hợp đồng cầu nối mục 2d hàm 18 `taoPasskey`, 19 `dungPasskey` (tên, tham số, dạng trả về giữ nguyên FACEID-1) → App web và POS không phải đổi.
// Khoá riêng sinh và nằm trong chip bảo mật (Secure Enclave) của đúng iPhone này: không xuất ra được, không lên iCloud, mỗi lần ký đều phải quét mặt / vân tay hoặc mã máy.
// Tệp này tự đóng gói câu trả lời dạng WebAuthn (attestation "none") mà POS kiểm bằng @simplewebauthn/server.
// Chỉ dùng Foundation + CryptoKit + LocalAuthentication (không UIKit / Capacitor) → ci/mac_dung.sh biên dịch thẳng trên macOS (cong_cu/kiem_passkey_swift).
final class TQDPasskey {
    static let MIEN = "tuquyduong.com" // khung chỉ nhận đúng tên miền này
    static let NGUON = "https://tuquyduong.com" // địa chỉ App mà POS đòi trong câu trả lời
    static let ES256 = -7
    static let LY_DO = "Đăng nhập nhanh vào App" // dòng iPhone hiện khi hỏi vân tay / mã máy; câu xin quyền Face ID ở Info.plist
    static let TOI_DA = 5 // số khoá giữ trên máy (nhiều khách dùng chung một iPhone); quá thì bỏ khoá cũ nhất

    // MARK: Dạng dữ liệu
    static func b64u(_ d: Data) -> String {
        d.base64EncodedString().replacingOccurrences(of: "+", with: "-").replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
    }
    static func giai(_ v: Any?) -> Data? {
        guard let s = v as? String, !s.isEmpty else { return nil }
        let t = s.replacingOccurrences(of: "-", with: "+").replacingOccurrences(of: "_", with: "/")
        return Data(base64Encoded: t + String(repeating: "=", count: (4 - t.count % 4) % 4))
    }

    /// Yêu cầu đã đọc từ `tuy_chon` của POS. `nguoi` nil = đăng nhập. `ds` = mã khoá POS nêu: tạo → khoá khách đã có; đăng nhập → khoá được dùng (rỗng = khoá mới nhất trên máy).
    struct YeuCau { let thach: Data; let nguoi: Data?; let ds: [Data] }
    /// Sai tên miền / thiếu trường / POS không nhận ES256 (thuật toán duy nhất của Secure Enclave) → nil.
    static func yeuCauTao(_ t: [String: Any]) -> YeuCau? {
        guard (t["rp"] as? [String: Any])?["id"] as? String == MIEN, let ma = giai((t["user"] as? [String: Any])?["id"]), let thach = giai(t["challenge"]),
              (t["pubKeyCredParams"] as? [[String: Any]] ?? []).contains(where: { ($0["alg"] as? NSNumber)?.intValue == ES256 }) else { return nil }
        return YeuCau(thach: thach, nguoi: ma, ds: dsMa(t["excludeCredentials"]))
    }
    static func yeuCauDung(_ t: [String: Any]) -> YeuCau? {
        guard t["rpId"] as? String == MIEN, let thach = giai(t["challenge"]) else { return nil }
        return YeuCau(thach: thach, nguoi: nil, ds: dsMa(t["allowCredentials"]))
    }
    static func dsMa(_ v: Any?) -> [Data] { (v as? [[String: Any]] ?? []).compactMap { giai($0["id"]) } }

    static func duLieuKhach(_ loai: String, _ thach: Data) -> Data {
        Data("{\"type\":\"\(loai)\",\"challenge\":\"\(b64u(thach))\",\"origin\":\"\(NGUON)\",\"crossOrigin\":false}".utf8)
    }
    /// authenticatorData: băm tên miền · cờ (0x01 có người, 0x04 đã xác minh, 0x40 kèm khoá) · bộ đếm 0 (khoá trong chip không đếm) · phần kèm.
    static func duLieuMay(_ kem: Data = Data()) -> Data {
        var d = Data(SHA256.hash(data: Data(MIEN.utf8)))
        d.append(contentsOf: [kem.isEmpty ? 0x05 : 0x45, 0, 0, 0, 0])
        d.append(kem)
        return d
    }
    /// Phần kèm khi tạo: AAGUID 0 · độ dài + mã khoá (32 byte) · khoá công khai dạng COSE (EC2, ES256, P-256, x, y).
    static func kemKhoa(_ id: Data, _ congKhai: P256.Signing.PublicKey) -> Data {
        let xy = congKhai.rawRepresentation
        var d = Data(count: 16)
        d.append(contentsOf: [UInt8(id.count >> 8), UInt8(id.count & 255)])
        d.append(id)
        d.append(contentsOf: [0xa5, 0x01, 0x02, 0x03, 0x26, 0x20, 0x01, 0x21, 0x58, 0x20])
        d.append(xy.prefix(32))
        d.append(contentsOf: [0x22, 0x58, 0x20])
        d.append(xy.suffix(32))
        return d
    }
    /// CBOR { "fmt": "none", "attStmt": {}, "authData": bytes } — authData ở đây luôn 164 byte (1 byte độ dài).
    static func chungThuc(_ may: Data) -> Data {
        var d = Data([0xa3])
        d.append(contentsOf: [0x63]); d.append(contentsOf: "fmt".utf8); d.append(contentsOf: [0x64]); d.append(contentsOf: "none".utf8)
        d.append(contentsOf: [0x67]); d.append(contentsOf: "attStmt".utf8); d.append(contentsOf: [0xa0])
        d.append(contentsOf: [0x68]); d.append(contentsOf: "authData".utf8); d.append(contentsOf: [0x58, UInt8(may.count)]); d.append(may)
        return d
    }
    static func vo(_ id: Data, _ response: [String: Any]) -> [String: Any] {
        ["id": b64u(id), "rawId": b64u(id), "type": "public-key", "authenticatorAttachment": "platform", "clientExtensionResults": [String: Any](), "response": response]
    }
    static func dangTao(_ y: YeuCau, id: Data, congKhai: P256.Signing.PublicKey) -> [String: Any] {
        vo(id, ["clientDataJSON": b64u(duLieuKhach("webauthn.create", y.thach)), "attestationObject": b64u(chungThuc(duLieuMay(kemKhoa(id, congKhai)))), "transports": ["internal"]])
    }
    /// `ky` nhận dữ liệu cần ký (Secure Enclave tự băm SHA-256) → chữ ký DER.
    static func dangDung(_ y: YeuCau, id: Data, nguoi: Data, ky: (Data) throws -> Data) rethrows -> [String: Any] {
        let khach = duLieuKhach("webauthn.get", y.thach), may = duLieuMay()
        let chuKy = try ky(may + Data(SHA256.hash(data: khach)))
        return vo(id, ["clientDataJSON": b64u(khach), "authenticatorData": b64u(may), "signature": b64u(chuKy), "userHandle": b64u(nguoi)])
    }
    /// Khách đóng hộp quét → HUY; máy chưa đặt mã khoá màn hình → KHONG_HO_TRO; còn lại → LOI.
    static func maLoi(_ e: Error?) -> String {
        guard let l = e as? LAError else { return "LOI" }
        switch l.code {
        case .userCancel, .systemCancel, .appCancel: return "HUY"
        case .passcodeNotSet: return "KHONG_HO_TRO"
        default: return "LOI"
        }
    }

    static func tamThoi(_ e: Error) -> Bool { e is LAError || (e as NSError).code == Int(errSecInteractionNotAllowed) }

    // MARK: Khoá trên máy — `khoa` là gói đã mã hoá bởi chính chip của máy này: chép sang máy khác hay đọc trộm tệp đều vô dụng.
    struct Khoa: Codable { let id: Data; let nguoi: Data; let khoa: Data }
    private let tep: URL
    init(tep: URL) { self.tep = tep }
    func doc() -> [Khoa] { (try? JSONDecoder().decode([Khoa].self, from: Data(contentsOf: tep))) ?? [] }
    func ghi(_ ds: [Khoa]) throws {
        try JSONEncoder().encode(Array(ds.suffix(TQDPasskey.TOI_DA))).write(to: tep, options: [.atomic, .completeFileProtection])
        var u = tep, v = URLResourceValues(); v.isExcludedFromBackup = true; try? u.setResourceValues(v)
    }
    static func chon(_ ds: [Khoa], _ y: YeuCau) -> Khoa? { y.ds.isEmpty ? ds.last : ds.last(where: { y.ds.contains($0.id) }) }

    // MARK: Quét rồi tạo / ký
    static var dungDuoc: Bool { SecureEnclave.isAvailable && LAContext().canEvaluatePolicy(.deviceOwnerAuthentication, error: nil) }
    /// Chỉ dùng khi máy đang mở khoá, chỉ trên máy này, và phải quét mặt / vân tay hoặc nhập mã máy cho MỖI lần ký.
    static func quyen() -> SecAccessControl? {
        #if targetEnvironment(simulator)
        SecAccessControlCreateWithFlags(nil, kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly, [.privateKeyUsage], nil) // iPhone ảo không dùng được khoá đòi quét (mã -1020) — chỉ để thử
        #else
        SecAccessControlCreateWithFlags(nil, kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly, [.privateKeyUsage, .userPresence], nil)
        #endif
    }

    /// Mở quét. `xong` gọi đúng MỘT lần, trên luồng chính. DA_CO: máy còn khoá mà khách này đã đăng ký → App web tự chuyển sang xác nhận bằng khoá đó (một lần quét).
    func mo(_ y: YeuCau, xong: @escaping ([String: Any]) -> Void) {
        let tra = { (kq: [String: Any]) in DispatchQueue.main.async { xong(kq) } }
        guard TQDPasskey.dungDuoc, let ac = TQDPasskey.quyen() else { return tra(["loi": "KHONG_HO_TRO"]) }
        if y.nguoi != nil, doc().contains(where: { y.ds.contains($0.id) }) { return tra(["loi": "DA_CO"]) }
        let co = y.nguoi == nil ? TQDPasskey.chon(doc(), y) : nil
        if y.nguoi == nil, co == nil { return tra(["loi": "KHONG_HO_TRO"]) } // máy không còn khoá (đổi máy từ bản sao lưu…) → App web quên dấu máy, ẩn nút
        let ctx = LAContext()
        NSLog("TQDKhung: mở quét Face ID")
        let quetXong = { (dat: Bool, loi: Error?) -> Void in
            guard dat else {
                NSLog("TQDKhung: quét Face ID không đạt — mã %ld", (loi as NSError?)?.code ?? 0)
                return tra(["loi": TQDPasskey.maLoi(loi)])
            }
            do {
                if let co { tra(try self.ky(y, co, ctx)) } else { tra(try self.tao(y, ac, ctx)) }
            } catch {
                NSLog("TQDKhung: khoá Face ID lỗi — mã %ld", (error as NSError).code)
                tra(["loi": TQDPasskey.maLoi(error)])
            }
        }
        #if targetEnvironment(simulator)
        ctx.evaluatePolicy(.deviceOwnerAuthentication, localizedReason: TQDPasskey.LY_DO, reply: quetXong) // iPhone ảo không có evaluateAccessControl (mã -1020, lượt Mac 1)
        #else
        ctx.evaluateAccessControl(ac, operation: co == nil ? .createKey : .useKeySign, localizedReason: TQDPasskey.LY_DO, reply: quetXong) // quét MỘT lần, việc tạo / ký ngay sau dùng lại kết quả này
        #endif
    }
    private func tao(_ y: YeuCau, _ ac: SecAccessControl, _ ctx: LAContext) throws -> [String: Any] {
        let k = try SecureEnclave.P256.Signing.PrivateKey(accessControl: ac, authenticationContext: ctx)
        let id = SymmetricKey(size: .bits256).withUnsafeBytes { Data($0) } // 32 byte ngẫu nhiên
        let nguoi = y.nguoi ?? Data()
        try ghi(doc().filter { $0.nguoi != nguoi } + [Khoa(id: id, nguoi: nguoi, khoa: k.dataRepresentation)]) // khoá cũ của khách này đã hết dùng (còn dùng thì đã DA_CO)
        return ["credential": TQDPasskey.dangTao(y, id: id, congKhai: k.publicKey)]
    }
    private func ky(_ y: YeuCau, _ k: Khoa, _ ctx: LAContext) throws -> [String: Any] {
        do {
            let rieng = try SecureEnclave.P256.Signing.PrivateKey(dataRepresentation: k.khoa, authenticationContext: ctx)
            return ["assertion": try TQDPasskey.dangDung(y, id: k.id, nguoi: k.nguoi) { try rieng.signature(for: $0).derRepresentation }]
        } catch {
            // Khách đóng hộp, hoặc máy vừa khoá màn hình đúng lúc ký → giữ khoá. Còn lại = khoá chết (vd tắt mã khoá màn hình rồi đặt lại) → bỏ, lần gạt sau tạo khoá mới.
            if TQDPasskey.tamThoi(error) { throw error }
            NSLog("TQDKhung: bỏ khoá Face ID chết — mã %ld", (error as NSError).code)
            try? ghi(doc().filter { $0.id != k.id })
            return ["loi": "KHONG_HO_TRO"]
        }
    }
}
