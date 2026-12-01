import UIKit
import Capacitor

// Plugin riêng của khung App iPhone — hợp đồng cầu nối v1 (thiet_ke/HOP_DONG_CAU_NOI_IOS.md) hàm 1 `thongTin`, hàm 2 `goiSanSang`.
// IOS-1: goiSanSang chỉ ghi nhận lần gọi đầu; hẹn 10 giây + quay về gói trước là IOS-2.
@objc(TQDKhung)
public class TQDKhung: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "TQDKhung"
    public let jsName = "TQDKhung"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "thongTin", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "goiSanSang", returnType: CAPPluginReturnPromise)
    ]
    static let CAU_NOI = 1 // số phiên bản hợp đồng cầu nối khung hỗ trợ
    private(set) static var daSanSang = false

    @objc func thongTin(_ call: CAPPluginCall) {
        let tep = Bundle.main.url(forResource: "goi_web.txt", withExtension: nil, subdirectory: "public")
        let ma = tep.flatMap { try? String(contentsOf: $0, encoding: .utf8) }?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
        call.resolve([
            "cau_noi": TQDKhung.CAU_NOI,
            "phien_ban_app": Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "",
            "ma_goi_web": ma
        ])
    }

    @objc func goiSanSang(_ call: CAPPluginCall) {
        TQDKhung.daSanSang = true // gọi lần 2 → bỏ qua (không đổi gì)
        call.resolve([:])
    }

    // Lối tắt bấm giữ biểu tượng (Info.plist UIApplicationShortcutItems) → sự kiện `appUrlOpen` của plugin App (hợp đồng hàm 7).
    static let LOI_TAT = ["com.tuquyduong.app.mathanhvien": "https://tuquyduong.com/mathanhvien"]

    static func moLoiTat(_ muc: UIApplicationShortcutItem, khoiDongLanh: Bool) -> Bool {
        guard let dc = LOI_TAT[muc.type], let url = URL(string: dc) else { return false }
        let ban = { _ = ApplicationDelegateProxy.shared.application(UIApplication.shared, open: url, options: [:]) }
        if !khoiDongLanh { ban(); return true }
        // Mở lạnh: plugin chưa nạp — chờ màn web hiện lần đầu (như SceneDelegateProxy của Capacitor).
        var tho: NSObjectProtocol?
        tho = NotificationCenter.default.addObserver(forName: .capacitorViewDidAppear, object: nil, queue: .main) { _ in
            if let tho { NotificationCenter.default.removeObserver(tho) }
            ban()
        }
        return true
    }
}

// Màn chính = cầu nối Capacitor + đăng ký plugin riêng TQDKhung (plugin trong App, không phải gói npm).
class ManChinh: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(TQDKhung())
    }
}
