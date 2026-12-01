import UIKit
import Capacitor

// Plugin riêng của khung App iPhone — hợp đồng cầu nối v1 (thiet_ke/HOP_DONG_CAU_NOI_IOS.md) hàm 1 `thongTin`, hàm 2 `goiSanSang`.
// IOS-2: tự cập nhật gói web (phần thuần ở TQDGoi.swift) — gói mới đang THỬ không gọi goiSanSang trong 10 giây → về gói tốt trước / gói gốc.
@objc(TQDKhung)
public class TQDKhung: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "TQDKhung"
    public let jsName = "TQDKhung"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "thongTin", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "goiSanSang", returnType: CAPPluginReturnPromise)
    ]
    static let CAU_NOI = 1 // số phiên bản hợp đồng cầu nối khung hỗ trợ
    static let CHO_SAN_SANG: TimeInterval = 10
    // Ba cờ theo MỘT cầu nối (ManChinh.instanceDescriptor đặt lại — cảnh nối lại khi tiến trình còn sống, soát vòng 1).
    static var daSanSang = false
    static var dangThu = false
    static var daTai = false
    static var dangChay: String? // sha gói TẢI đang chạy; nil = gói gốc mang sẵn
    static let shaGoc = (Bundle.main.url(forResource: "goi_web.txt", withExtension: nil, subdirectory: "public")
        .flatMap { try? String(contentsOf: $0, encoding: .utf8) } ?? "").trimmingCharacters(in: .whitespacesAndNewlines)

    @objc func thongTin(_ call: CAPPluginCall) {
        let ma = TQDKhung.dangChay ?? TQDKhung.shaGoc
        call.resolve([
            "cau_noi": TQDKhung.CAU_NOI,
            "phien_ban_app": Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "",
            "ma_goi_web": ma
        ])
    }

    @objc func goiSanSang(_ call: CAPPluginCall) {
        call.resolve([:])
        DispatchQueue.main.async { TQDKhung.sanSang() }
    }

    static func sanSang() {
        guard !daSanSang else { return } // gọi lần 2 → bỏ qua
        daSanSang = true
        if dangThu {
            dangThu = false
            let t = TQDGoi.khiSanSang(TQDGoi.docTT())
            TQDGoi.ghiTT(t)
            TQDGoi.donGoi(giu: [t.tot, t.truoc, t.cho])
            NSLog("TQDKhung: gói %@ báo sẵn sàng — giữ", t.tot ?? "")
        }
        batDauTai()
    }

    /// Tải nền một lượt mỗi lần mở App — chỉ khi Info.plist có địa chỉ + khoá (bản trong kho để RỖNG → không tải gì).
    static func batDauTai() {
        guard !daTai else { return }
        daTai = true
        let i = Bundle.main.infoDictionary
        guard let dc = i?["TQDGoiDiaChi"] as? String, let k = i?["TQDGoiKhoa"] as? String, !dc.isEmpty, !k.isEmpty else { return }
        let chay = dangChay ?? shaGoc
        // .utility: mức .background bị iOS hãm gần như đứng (máy Mac lượt 1: chỉ tải 1 tệp rồi dừng).
        Task.detached(priority: .utility) { await TQDGoi.tai(diaChi: dc, khoa: k, dangChay: chay, cauNoi: TQDKhung.CAU_NOI) }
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

// Đè plugin có sẵn "WebView" của Capacitor (setServerBasePath / persistServerBasePath gọi được từ JS) bằng plugin RỖNG: App web không có cửa nào
// để đổi gói (IOS-2 B5). registerPluginInstance ghi đè theo jsName; handleJSCall còn nạp lớp theo TÊN LỚP (CapacitorBridge.swift:499-507:
// NSClassFromString(pluginId)) → đè cả tên "CAPWebViewPlugin" (soát vòng 1, lỗi 1).
@objc(TQDChanWebView)
public class TQDChanWebView: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "TQDChanWebView"
    public let jsName = "WebView"
    public let pluginMethods: [CAPPluginMethod] = []
}
@objc(TQDChanWebViewLop)
public class TQDChanWebViewLop: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "TQDChanWebViewLop"
    public let jsName = "CAPWebViewPlugin"
    public let pluginMethods: [CAPPluginMethod] = []
}

// Màn chính = cầu nối Capacitor + đăng ký plugin riêng TQDKhung (plugin trong App, không phải gói npm) + chọn gói web lúc mở.
class ManChinh: CAPBridgeViewController {
    // Gọi trong loadView TRƯỚC khi tạo cầu nối: khung đặt khoá serverBasePath của Capacitor theo trạng thái riêng (Library/NoCloud/tqd_goi.json).
    override func instanceDescriptor() -> InstanceDescriptor {
        let (t, chay) = TQDGoi.chonKhiMo(TQDGoi.docTT(), banMoi: isNewBinary, coGoi: TQDGoi.coGoi)
        TQDGoi.ghiTT(t)
        TQDGoi.donGoi(giu: [t.tot, t.truoc, t.cho, t.thu])
        KeyValueStore.standard["serverBasePath"] = chay
        TQDKhung.dangChay = chay
        TQDKhung.dangThu = chay != nil && chay == t.thu
        TQDKhung.daSanSang = false
        TQDKhung.daTai = false
        NSLog("TQDKhung: mở gói %@%@", chay ?? "gốc", TQDKhung.dangThu ? " (đang thử)" : "")
        return super.instanceDescriptor()
    }

    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(TQDKhung())
        bridge?.registerPluginInstance(TQDChanWebView())
        bridge?.registerPluginInstance(TQDChanWebViewLop())
        if TQDKhung.dangThu {
            henGio()
        } else if TQDKhung.dangChay == nil {
            TQDKhung.batDauTai() // gói gốc mang sẵn: tải nền ngay, không chờ goiSanSang
        }
    }

    func henGio() { DispatchQueue.main.asyncAfter(deadline: .now() + TQDKhung.CHO_SAN_SANG) { [weak self] in self?.hetGio() } }

    /// 10 giây mà gói đang thử chưa goiSanSang → sha vào danh sách hỏng, về gói tốt trước (hoặc gốc), tải lại màn.
    /// App đang ở nền lúc hết giờ (khách chuyển App khác) → hẹn lại 10 giây, không kết tội gói (soát vòng 1, nghi ngờ 1).
    func hetGio() {
        guard TQDKhung.dangThu else { return }
        guard UIApplication.shared.applicationState != .background else { henGio(); return } // .inactive (hộp hỏi quyền che) vẫn tính
        TQDKhung.dangThu = false
        let t = TQDGoi.khiHetGio(TQDGoi.docTT())
        TQDGoi.ghiTT(t)
        let ve = t.tot.flatMap { TQDGoi.coGoi($0) ? $0 : nil }
        KeyValueStore.standard["serverBasePath"] = ve
        TQDKhung.dangChay = ve
        NSLog("TQDKhung: gói thử không báo sẵn sàng trong 10 giây — về gói %@", ve ?? "gốc")
        let thuMuc = ve.map { TQDGoi.thuMucGoi.appendingPathComponent($0).path } ?? Bundle.main.url(forResource: "public", withExtension: nil)?.path
        if let thuMuc { setServerBasePath(path: thuMuc) }
    }
}
