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
    static var dangChay: String? // mã gói TẢI đang chạy ("<sha>-<so>"); nil = gói gốc mang sẵn
    static var thuMucChoPhep = "" // thư mục gói duy nhất TQDRouter nhận (khung đặt lúc mở / lúc quay về)
    static let shaGoc = (Bundle.main.url(forResource: "goi_web.txt", withExtension: nil, subdirectory: "public")
        .flatMap { try? String(contentsOf: $0, encoding: .utf8) } ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
    // Số đã ký của gói gốc (ci/lay_goi_web.sh ghi giờ Unix lúc dựng) — goi.json phải có số LỚN HƠN mới được nhận. Thiếu → 0.
    static let soGoc = Bundle.main.url(forResource: "goi_so.txt", withExtension: nil, subdirectory: "public")
        .flatMap { try? String(contentsOf: $0, encoding: .utf8) }.flatMap { Int($0.trimmingCharacters(in: .whitespacesAndNewlines)) } ?? 0

    @objc func thongTin(_ call: CAPPluginCall) {
        let ma = TQDKhung.dangChay.map(TQDGoi.shaCua) ?? TQDKhung.shaGoc // hợp đồng: ma_goi_web = sha (không kèm số)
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
        let chay = dangChay ?? "\(shaGoc)-\(soGoc)"
        // .utility: mức .background bị iOS hãm gần như đứng (máy Mac lượt 1: chỉ tải 1 tệp rồi dừng).
        Task.detached(priority: .utility) { await TQDGoi.tai(diaChi: dc, khoa: k, dangChay: chay, soGoc: TQDKhung.soGoc, cauNoi: TQDKhung.CAU_NOI) }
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

// Khoá thư mục gói ở ĐIỂM CUỐI (IOS-2 B5, soát vòng 2 lỗi L1): mọi đường đổi gói của Capacitor (plugin có sẵn `WebView` gọi được từ JS — kể cả nạp
// theo tên lớp bất kỳ qua handleJSCall) đều đi qua WebViewAssetHandler.setAssetPath → router.basePath (WebViewAssetHandler.swift:16-17).
// Router này CHỈ nhận thư mục khung tự chọn (TQDKhung.thuMucChoPhep); giá trị khác bị bỏ qua → màn tải lại vẫn là gói đang chạy.
struct TQDRouter: Router {
    private var goc = CapacitorRouter()
    var basePath: String {
        get { goc.basePath }
        set {
            if URL(fileURLWithPath: newValue).standardizedFileURL.path == TQDKhung.thuMucChoPhep { goc.basePath = newValue }
            else { NSLog("TQDKhung: chặn đổi thư mục gói từ ngoài khung") }
        }
    }
    func route(for path: String) -> String { goc.route(for: path) }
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
        let d = super.instanceDescriptor()
        TQDKhung.thuMucChoPhep = d.appLocation.standardizedFileURL.path // đúng thư mục Capacitor sẽ đặt cho router lúc dựng màn
        return d
    }

    override func router() -> Router { TQDRouter() }

    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(TQDKhung())
        if TQDKhung.dangThu {
            // Đếm 10 giây LIÊN TỤC ở trước mặt (soát vòng 2–3): rời trước mặt → hẹn đang chờ mất hiệu lực; quay lại → đếm lại từ đầu.
            // App dùng cảnh (UIScene): nghe thông báo của CẢNH — lượt Mac 7 thông báo UIApplication.didEnterBackground không tới kịp.
            // IOS-3 A2: giữ token, gỡ bộ nghe cũ trước khi thêm lại và khi màn bị huỷ (deinit) — không tích dần khi màn tạo lại.
            let nc = NotificationCenter.default
            boNghe.forEach { nc.removeObserver($0) }
            boNghe = [nc.addObserver(forName: UIScene.willDeactivateNotification, object: nil, queue: .main) { [weak self] _ in
                guard TQDKhung.dangThu else { return }
                self?.lanHen += 1; NSLog("TQDKhung: App vào nền khi đang thử — dừng đếm")
            }, nc.addObserver(forName: UIScene.didActivateNotification, object: nil, queue: .main) { [weak self] _ in
                guard TQDKhung.dangThu else { return }
                NSLog("TQDKhung: App quay lại khi đang thử — đếm lại 10 giây"); self?.henGio()
            }]
            henGio()
        } else if TQDKhung.dangChay == nil {
            TQDKhung.batDauTai() // gói gốc mang sẵn: tải nền ngay, không chờ goiSanSang
        }
    }

    var boNghe: [NSObjectProtocol] = []
    deinit { boNghe.forEach { NotificationCenter.default.removeObserver($0) } }
    var lanHen = 0 // chỉ hẹn MỚI NHẤT được chạy
    func henGio() {
        lanHen += 1; let l = lanHen
        DispatchQueue.main.asyncAfter(deadline: .now() + TQDKhung.CHO_SAN_SANG) { [weak self] in if self?.lanHen == l { self?.hetGio() } }
    }

    /// 10 giây liên tục ở trước mặt mà gói đang thử chưa goiSanSang → mã gói vào danh sách hỏng, về gói tốt trước (hoặc gốc), tải lại màn.
    func hetGio() {
        guard TQDKhung.dangThu else { return }
        // Lớp thứ hai: hết giờ mà App không ở trước mặt (thông báo rời trước mặt tới trễ) → không kết tội; didActivate sẽ đếm lại.
        if UIApplication.shared.applicationState != .active { NSLog("TQDKhung: hết 10 giây khi App không ở trước mặt — chờ quay lại"); return }
        TQDKhung.dangThu = false
        let t = TQDGoi.khiHetGio(TQDGoi.docTT())
        TQDGoi.ghiTT(t)
        let ve = t.tot.flatMap { TQDGoi.coGoi($0) ? $0 : nil }
        TQDKhung.dangChay = ve // lần mở sau instanceDescriptor tự đặt khoá serverBasePath theo trạng thái
        NSLog("TQDKhung: gói thử không báo sẵn sàng trong 10 giây — về gói %@", ve ?? "gốc")
        guard let thuMuc = ve.map({ TQDGoi.thuMucGoi.appendingPathComponent($0) }) ?? Bundle.main.url(forResource: "public", withExtension: nil) else { return }
        TQDKhung.thuMucChoPhep = thuMuc.standardizedFileURL.path
        setServerBasePath(path: thuMuc.path)
    }
}
