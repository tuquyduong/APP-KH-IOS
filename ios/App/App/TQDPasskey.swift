import Foundation
import AuthenticationServices

// FACEID-1 — hộp Face ID / Touch ID của Apple cho đăng nhập App (passkey), hợp đồng cầu nối mục 2d hàm 18 `taoPasskey`, 19 `dungPasskey`.
// Trang trong App ở capacitor://localhost nên iPhone không cho trang dùng khoá của tuquyduong.com; khung gọi thẳng AuthenticationServices (quyền webcredentials có từ bản dựng 28).
// Khoá riêng nằm trong iPhone (Apple giữ); tệp này chỉ đổi dạng dữ liệu giữa App web (JSON WebAuthn, base64url) và Apple. Không lưu, không gọi mạng, không ghi nhật ký nội dung khoá.
// Chỉ dùng Foundation + AuthenticationServices (không UIKit / Capacitor) → ci/mac_dung.sh biên dịch thẳng trên macOS để chạy véc-tơ (cong_cu/kiem_passkey_swift).
@available(iOS 16.0, macOS 13.3, *)
final class TQDPasskey: NSObject, ASAuthorizationControllerDelegate, ASAuthorizationControllerPresentationContextProviding {
    static let MIEN = "tuquyduong.com" // khung chỉ nhận đúng tên miền này
    static let ES256 = -7
    static let TRUNG_KHOA = 1006 // ASAuthorizationError.matchedExcludedCredential (iOS 18) — so số để dựng được với hệ cũ

    static func b64u(_ d: Data) -> String {
        d.base64EncodedString().replacingOccurrences(of: "+", with: "-").replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
    }
    static func giai(_ v: Any?) -> Data? {
        guard let s = v as? String, !s.isEmpty else { return nil }
        let t = s.replacingOccurrences(of: "-", with: "+").replacingOccurrences(of: "_", with: "/")
        return Data(base64Encoded: t + String(repeating: "=", count: (4 - t.count % 4) % 4))
    }

    /// `tuy_chon` của POST /passkey/dang-ky/bat-dau → yêu cầu tạo khoá; sai tên miền / thiếu trường / POS không nhận ES256 (thuật toán duy nhất của Apple) → nil.
    static func yeuCauTao(_ t: [String: Any]) -> ASAuthorizationRequest? {
        guard (t["rp"] as? [String: Any])?["id"] as? String == MIEN, let nguoi = t["user"] as? [String: Any], let ten = nguoi["name"] as? String, !ten.isEmpty,
              let ma = giai(nguoi["id"]), let thach = giai(t["challenge"]),
              (t["pubKeyCredParams"] as? [[String: Any]] ?? []).contains(where: { ($0["alg"] as? NSNumber)?.intValue == ES256 }) else { return nil }
        let y = ASAuthorizationPlatformPublicKeyCredentialProvider(relyingPartyIdentifier: MIEN).createCredentialRegistrationRequest(challenge: thach, name: ten, userID: ma)
        y.userVerificationPreference = .required
        y.displayName = nguoi["displayName"] as? String ?? ten
        if #available(iOS 17.4, macOS 14.4, *) {
            y.excludedCredentials = (t["excludeCredentials"] as? [[String: Any]] ?? []).compactMap { giai($0["id"]) }.map { ASAuthorizationPlatformPublicKeyCredentialDescriptor(credentialID: $0) }
        }
        return y
    }

    /// `tuy_chon` của POST /dang-nhap/passkey/bat-dau → yêu cầu đăng nhập bằng khoá có sẵn trong máy.
    static func yeuCauDung(_ t: [String: Any]) -> ASAuthorizationRequest? {
        guard t["rpId"] as? String == MIEN, let thach = giai(t["challenge"]) else { return nil }
        let y = ASAuthorizationPlatformPublicKeyCredentialProvider(relyingPartyIdentifier: MIEN).createCredentialAssertionRequest(challenge: thach)
        y.userVerificationPreference = .required
        return y
    }

    static func vo(_ id: Data, _ response: [String: Any]) -> [String: Any] {
        ["id": b64u(id), "rawId": b64u(id), "type": "public-key", "authenticatorAttachment": "platform", "clientExtensionResults": [String: Any](), "response": response]
    }
    static func dangTao(id: Data, khach: Data, chungThuc: Data) -> [String: Any] {
        vo(id, ["clientDataJSON": b64u(khach), "attestationObject": b64u(chungThuc), "transports": ["internal"]])
    }
    static func dangDung(id: Data, khach: Data, duLieu: Data, chuKy: Data, nguoi: Data) -> [String: Any] {
        vo(id, ["clientDataJSON": b64u(khach), "authenticatorData": b64u(duLieu), "signature": b64u(chuKy), "userHandle": b64u(nguoi)])
    }
    /// Lỗi của Apple → mã hợp đồng: khách đóng hộp → HUY; máy đã có khoá của khách → DA_CO; còn lại → LOI.
    /// Trước iOS 18 Apple chưa có mã 1006: trùng khoá về dạng WKErrorDomain 8, ở ngoài hoặc bọc trong lỗi 1004 (soát vòng 1).
    static func maLoi(_ e: Error) -> String {
        let n = e as NSError
        if [n, n.userInfo[NSUnderlyingErrorKey] as? NSError].contains(where: { $0?.domain == "WKErrorDomain" && $0?.code == 8 }) { return "DA_CO" }
        guard let l = e as? ASAuthorizationError else { return "LOI" }
        return l.code == .canceled ? "HUY" : l.errorCode == TRUNG_KHOA ? "DA_CO" : "LOI"
    }

    private let neo: ASPresentationAnchor
    private var xong: (([String: Any]) -> Void)?
    private var hop: ASAuthorizationController? // giữ tới khi hộp đóng

    init(neo: ASPresentationAnchor, xong: @escaping ([String: Any]) -> Void) { self.neo = neo; self.xong = xong }

    func mo(_ yeuCau: ASAuthorizationRequest) {
        let h = ASAuthorizationController(authorizationRequests: [yeuCau])
        h.delegate = self
        h.presentationContextProvider = self
        hop = h
        h.performRequests()
    }
    private func tra(_ kq: [String: Any]) { let x = xong; xong = nil; hop = nil; x?(kq) } // đúng MỘT lần

    func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor { neo }

    func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        switch authorization.credential {
        case let c as ASAuthorizationPlatformPublicKeyCredentialRegistration:
            guard let ct = c.rawAttestationObject else { return tra(["loi": "LOI"]) }
            tra(["credential": TQDPasskey.dangTao(id: c.credentialID, khach: c.rawClientDataJSON, chungThuc: ct)])
        case let c as ASAuthorizationPlatformPublicKeyCredentialAssertion:
            guard let dl = c.rawAuthenticatorData, let ck = c.signature, let ng = c.userID else { return tra(["loi": "LOI"]) }
            tra(["assertion": TQDPasskey.dangDung(id: c.credentialID, khach: c.rawClientDataJSON, duLieu: dl, chuKy: ck, nguoi: ng)])
        default: tra(["loi": "LOI"])
        }
    }

    func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        NSLog("TQDKhung: hộp Face ID đóng — mã %ld", (error as NSError).code)
        tra(["loi": TQDPasskey.maLoi(error)])
    }
}
