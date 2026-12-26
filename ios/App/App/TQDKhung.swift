import UIKit
import AVFoundation
import CoreMedia
import PassKit
import StoreKit
import Capacitor

// Plugin riêng của khung App iPhone — hợp đồng cầu nối v1 (thiet_ke/HOP_DONG_CAU_NOI_IOS.md) hàm 1 `thongTin`, hàm 2 `goiSanSang`;
// v2 (phiếu IOS-5, thư App KH 07.12b) hàm 11 `themTheVi`, hàm 14 `moCaiDat`; IOS-6 hàm 12 `luuTep`, hàm 15 `xinDanhGia`; v3 (IOS-9) hàm 16 `luuTieng`, 17 `xoaTieng`; v4 (FACEID-1) hàm 18 `taoPasskey`, 19 `dungPasskey`.
// Lỗi v2 trả bằng resolve `{ loi, ma? }` / `{ ok: false, ly_do }` (iphone.js trả nguyên đối tượng) — không reject.
// IOS-2: tự cập nhật gói web (phần thuần ở TQDGoi.swift) — gói mới đang THỬ không gọi goiSanSang trong 10 giây → về gói tốt trước / gói gốc.
@objc(TQDKhung)
public class TQDKhung: CAPPlugin, CAPBridgedPlugin, PKAddPassesViewControllerDelegate {
    public let identifier = "TQDKhung"
    public let jsName = "TQDKhung"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "thongTin", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "goiSanSang", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "themTheVi", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "moCaiDat", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "luuTep", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "xinDanhGia", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "luuTieng", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "xoaTieng", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "taoPasskey", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "dungPasskey", returnType: CAPPluginReturnPromise)
    ]
    static let CAU_NOI = 4 // số phiên bản hợp đồng cầu nối khung hỗ trợ — nhận gói cau_noi 1 tới 4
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
            "ma_goi_web": ma,
            "passkey": TQDKhung.coPasskey // v4
        ])
    }

    @objc func goiSanSang(_ call: CAPPluginCall) {
        NSLog("TQDKhung: nhận goiSanSang%@", TQDKhung.dangThu ? " (đang thử)" : "") // IOS-6 C2: mốc giờ (nhật ký hệ thống) để so với hết 10 giây
        call.resolve([:])
        DispatchQueue.main.async { TQDKhung.sanSang() }
    }

    // MARK: v2 hàm 11 — thẻ hội viên vào Ví Apple. Gốc POS = public/pos_goc.txt MANG SẴN trong App (ci/lay_goi_web.sh ghi vite_pos_api; POS giả khi thử),
    // đọc ở Bundle.main — KHÔNG ở thư mục gói đang chạy → gói web tải về không đổi được nơi token được gửi tới. Sai dạng / thiếu → rỗng → LOI_TAI.
    static let MAU_GOC = #"^(https://[a-z0-9.-]+(:[0-9]+)?|http://(localhost|127\.0\.0\.1):[0-9]+)$"#
    static let MAU_THE_VI = #"^/api/kh/the-vi([/?][A-Za-z0-9._~%&=/?+-]*)?$"#
    static func khop(_ s: String, _ mau: String) -> Bool { s.range(of: mau, options: .regularExpression) == s.startIndex..<s.endIndex } // trọn chuỗi
    static let posGoc: String = {
        let s = (Bundle.main.url(forResource: "pos_goc.txt", withExtension: nil, subdirectory: "public")
            .flatMap { try? String(contentsOf: $0, encoding: .utf8) } ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        return TQDKhung.khop(s, TQDKhung.MAU_GOC) ? s : ""
    }()
    static func urlTheVi(_ duongDan: String) -> URL? {
        guard !TQDKhung.posGoc.isEmpty, TQDKhung.khop(duongDan, TQDKhung.MAU_THE_VI), !duongDan.contains(".."), !duongDan.contains("//") else { return nil }
        return URL(string: TQDKhung.posGoc + duongDan)
    }
    var choVi: CAPPluginCall? // lời themTheVi đang chờ (đang tải hoặc bảng Ví đang mở) — một lúc MỘT lời
    var theCho: PKPass?

    @objc func themTheVi(_ call: CAPPluginCall) {
        let duongDan = call.getString("duong_dan") ?? "", token = call.getString("token") ?? ""
        DispatchQueue.main.async { [weak self] in
            guard let self, self.trangCuaKhung() else { return call.resolve(["loi": "LOI_TAI", "ma": ""]) }
            guard PKAddPassesViewController.canAddPasses() else { return call.resolve(["loi": "KHONG_HO_TRO"]) }
            guard self.choVi == nil, let url = TQDKhung.urlTheVi(duongDan), !token.isEmpty, token.count <= 4096,
                  token.unicodeScalars.allSatisfy({ $0.value > 0x20 && $0.value < 0x7f }) else { return call.resolve(["loi": "LOI_TAI", "ma": ""]) }
            self.choVi = call // giữ chỗ TRƯỚC khi tải: bấm lần 2 trong lúc tải / bảng mở → LOI_TAI ngay, không mở bảng thứ hai
            Task {
                let (the, loi) = await TQDKhung.taiThe(url, token: token)
                await MainActor.run { self.moBangVi(the, loi) }
            }
        }
    }

    func moBangVi(_ the: PKPass?, _ loi: [String: Any]?) {
        guard let call = choVi else { return }
        guard let the, let vc = PKAddPassesViewController(pass: the), let man = bridge?.viewController, man.presentedViewController == nil else {
            choVi = nil
            return call.resolve(loi ?? ["loi": "LOI_TAI", "ma": ""])
        }
        theCho = the
        vc.delegate = self
        man.present(vc, animated: true)
    }

    public func addPassesViewControllerDidFinish(_ controller: PKAddPassesViewController) {
        controller.dismiss(animated: true)
        guard let call = choVi, let the = theCho else { return }
        choVi = nil; theCho = nil
        call.resolve(PKPassLibrary().containsPass(the) ? ["da_them": true] : ["loi": "HUY"])
    }

    // Không đi theo chuyển hướng 3xx: token chỉ tới đúng gốc POS (3xx → khác 200 → LOI_TAI).
    final class KhongChuyen: NSObject, URLSessionTaskDelegate {
        func urlSession(_ session: URLSession, task: URLSessionTask, willPerformHTTPRedirection response: HTTPURLResponse,
                        newRequest request: URLRequest, completionHandler: @escaping (URLRequest?) -> Void) { completionHandler(nil) }
    }
    static let khongChuyen = KhongChuyen()

    /// GET thẻ: (thẻ, nil) khi 200 + application/vnd.apple.pkpass + PKPass đọc được; (nil, { loi: LOI_TAI, ma: code }) khi POS trả khác 200; (nil, nil) lỗi khác.
    static func taiThe(_ url: URL, token: String) async -> (PKPass?, [String: Any]?) {
        let cf = URLSessionConfiguration.ephemeral
        cf.timeoutIntervalForResource = 20
        let phien = URLSession(configuration: cf, delegate: TQDKhung.khongChuyen, delegateQueue: nil)
        defer { phien.finishTasksAndInvalidate() }
        var yc = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 20)
        yc.httpShouldHandleCookies = false
        yc.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization") // như App web gọi /api/kh (APP-KH main 5252318 src/api.js:78); KHÔNG ghi nhật ký
        yc.setValue("application/vnd.apple.pkpass", forHTTPHeaderField: "Accept")
        guard let kq = try? await phien.data(for: yc), let h = kq.1 as? HTTPURLResponse else {
            NSLog("TQDKhung: thẻ Ví — không tải được (mạng / quá 20 giây)"); return (nil, nil)
        }
        let du = kq.0
        guard h.statusCode == 200 else {
            NSLog("TQDKhung: thẻ Ví — POS trả %ld", h.statusCode)
            let ma = ((try? JSONSerialization.jsonObject(with: du)) as? [String: Any])?["code"] as? String ?? ""
            return (nil, ["loi": "LOI_TAI", "ma": ma])
        }
        guard (h.value(forHTTPHeaderField: "Content-Type") ?? "").lowercased().hasPrefix("application/vnd.apple.pkpass"), du.count <= 10_000_000,
              let the = try? PKPass(data: du) else { NSLog("TQDKhung: thẻ Ví — tệp tải về không phải thẻ hợp lệ"); return (nil, nil) }
        return (the, nil)
    }

    // MARK: v2 hàm 14 — mở trang Cài đặt của App (sau TU_CHOI). Không thêm thư viện.
    @objc func moCaiDat(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            guard let self, self.trangCuaKhung(), let u = URL(string: UIApplication.openSettingsURLString) else { return call.resolve(["da_mo": false]) }
            UIApplication.shared.open(u, options: [:]) { ok in call.resolve(["da_mo": ok]) }
        }
    }

    // MARK: v2 hàm 12 (IOS-6, thay gói Filesystem + Share) — ghi `noi_dung` vào tệp tạm `<ten>` rồi mở bảng Chia sẻ của iPhone.
    // Tên: chữ / số / _ / - đầu, tối đa 80 ký tự, đuôi .json (không "/", không ".." / "." đầu). Nội dung ≤ 2 MB tính theo byte UTF-8.
    // Tệp tạm ở tmp/ (KHÔNG Library/NoCloud — chỗ gói tự cập nhật), xoá khi bảng đóng và trước mỗi lần ghi. Một lúc MỘT bảng.
    static let MAU_TEN_TEP = #"^[A-Za-z0-9_-][A-Za-z0-9._-]{0,79}\.json$"#
    static let CO_TEP_TOI_DA = 2 * 1024 * 1024 // byte UTF-8
    static var thuMucChiaSe: URL { FileManager.default.temporaryDirectory.appendingPathComponent("tqd_chia_se", isDirectory: true) }
    static func xoaTepTam() { try? FileManager.default.removeItem(at: thuMucChiaSe) }
    var choTep: CAPPluginCall? // lời luuTep đang chờ bảng Chia sẻ đóng

    @objc func luuTep(_ call: CAPPluginCall) {
        let ten = call.getString("ten") ?? "", noiDung = call.getString("noi_dung")
        DispatchQueue.main.async { [weak self] in
            guard let self, self.trangCuaKhung(), self.choTep == nil, let man = self.bridge?.viewController, man.presentedViewController == nil,
                  TQDKhung.khop(ten, TQDKhung.MAU_TEN_TEP), let du = noiDung?.data(using: .utf8), du.count <= TQDKhung.CO_TEP_TOI_DA else { return call.resolve(["loi": "LOI"]) }
            TQDKhung.xoaTepTam()
            let tep = TQDKhung.thuMucChiaSe.appendingPathComponent(ten)
            guard (try? FileManager.default.createDirectory(at: TQDKhung.thuMucChiaSe, withIntermediateDirectories: true)) != nil,
                  (try? du.write(to: tep)) != nil else { TQDKhung.xoaTepTam(); return call.resolve(["loi": "LOI"]) }
            let vc = UIActivityViewController(activityItems: [tep], applicationActivities: nil)
            vc.popoverPresentationController?.sourceView = man.view
            // IOS-7: iOS 13+ gọi hàm báo cả khi khách huỷ một lựa chọn BÊN TRONG (Mail, Lưu vào Tệp…) mà bảng vẫn mở → bỏ qua, chờ lần báo khi bảng đóng.
            // IOS-9 C1: bỏ vế `loi == nil` — huỷ trong Zalo báo KÈM lỗi mà bảng vẫn mở → vẫn bỏ qua (không xoá tệp khi khách còn chọn nơi khác).
            // vc giữ YẾU: bảng giữ hàm báo, hàm báo giữ mạnh bảng = vòng giữ nhau (nếu vc đã giải phóng thì không còn bảng nào mở → dọn).
            vc.completionWithItemsHandler = { [weak self, weak vc] loai, xong, _, loi in
                if loai != nil && !xong && vc?.presentingViewController != nil { return }
                TQDKhung.xoaTepTam()
                guard self?.choTep === call else { return }
                self?.choTep = nil
                call.resolve(xong ? ["da_chia_se": true] : loi != nil ? ["loi": "LOI"] : ["loi": "HUY"])
            }
            self.choTep = call
            // dấu hiệu cho máy Mac (ca V2 30b). KHÔNG kiểm presentedViewController ngay sau present: iOS 26 gắn bảng trễ ~3 giây
            // (IOS-7 lượt Mac 1: kiểm đồng bộ → LOI + xoá tệp khi bảng vẫn hiện) — chủ quán chọn phương án A 10.12.
            man.present(vc, animated: true) { NSLog("TQDKhung: bảng Chia sẻ đã hiện") }
        }
    }

    // MARK: v2 hàm 15 (IOS-6) — xin iPhone hiện hộp chấm sao. Apple quyết có hiện hay không (tối đa 3 lần / năm) → ok:true chỉ nghĩa là đã xin.
    @objc func xinDanhGia(_ call: CAPPluginCall) {
        Task { @MainActor in
            guard let canh = UIApplication.shared.connectedScenes.compactMap({ $0 as? UIWindowScene }).first(where: { $0.activationState == .foregroundActive })
            else { return call.resolve(["ok": false, "ly_do": "KHONG_CO_CANH"]) }
            if #available(iOS 16.0, *) { AppStore.requestReview(in: canh) } else { SKStoreReviewController.requestReview(in: canh) }
            call.resolve(["ok": true])
        }
    }

    // MARK: v3 hàm 16 / 17 (IOS-9) — tiếng khách tự ghi (blob MediaRecorder) thành chuông thông báo `Library/Sounds/tqd_tieng_<id>.caf` (iOS tìm `sound` ở đây).
    // Linear PCM 16-bit mono 22 050 Hz, cắt ≤ 29 giây (chuông phải < 30 giây), tối đa 10 tệp. Đổi ở tmp/ rồi mới chuyển vào Library/Sounds — không để tệp dở.
    // Mọi việc với tệp tiếng chạy trên MỘT hàng nối tiếp: hai lời gọi cùng lúc không vượt 10 tệp, không xoá giữa lúc ghi. Hàm 4 (nhắc + `sound`) đi thẳng plugin.
    static let MAU_ID_TIENG = #"^[A-Za-z0-9_-]{1,40}$"#
    static let TIENG_TOI_DA = 2 * 1024 * 1024 // byte SAU giải mã base64
    static let GIAY_TOI_DA: Double = 29
    static let SO_TIENG_TOI_DA = 10
    static let TIEN_TO_TIENG = "tqd_tieng_"
    static let hangTieng = DispatchQueue(label: "com.tuquyduong.app.tieng")
    static var thuMucChuong: URL { FileManager.default.urls(for: .libraryDirectory, in: .userDomainMask)[0].appendingPathComponent("Sounds", isDirectory: true) }
    static func tepTieng() -> [URL] { // tệp tiếng CÓ THẬT trong Library/Sounds (phiếu E6: giới hạn 10 đếm theo đây)
        ((try? FileManager.default.contentsOfDirectory(at: thuMucChuong, includingPropertiesForKeys: nil)) ?? [])
            .filter { $0.lastPathComponent.hasPrefix(TIEN_TO_TIENG) && $0.pathExtension == "caf" }
    }

    @objc func luuTieng(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? "", b64 = call.getString("du_lieu") ?? ""
        DispatchQueue.main.async { [weak self] in
            guard let self, self.trangCuaKhung() else { return call.resolve(["loi": "LOI"]) }
            TQDKhung.hangTieng.async { call.resolve(TQDKhung.ghiTieng(id, b64)) }
        }
    }

    static func ghiTieng(_ id: String, _ b64: String) -> [String: Any] {
        guard khop(id, MAU_ID_TIENG), b64.utf8.count <= TIENG_TOI_DA / 3 * 4 + 8, let du = Data(base64Encoded: b64), !du.isEmpty, du.count <= TIENG_TOI_DA
        else { return ["loi": "LOI"] }
        let fm = FileManager.default, ten = TIEN_TO_TIENG + id + ".caf", dich = thuMucChuong.appendingPathComponent(ten)
        guard fm.fileExists(atPath: dich.path) || tepTieng().count < SO_TIENG_TOI_DA else { return ["loi": "LOI"] } // ghi đè cùng id không tính là thêm
        let tam = fm.temporaryDirectory.appendingPathComponent("tqd_tieng_tam_" + UUID().uuidString, isDirectory: true)
        defer { try? fm.removeItem(at: tam) }
        // Gợi ý loại tệp cho AudioToolbox: MediaRecorder của WebKit ghi mp4 ("ftyp" ở byte 4) → .m4a; khác → không đuôi (AudioToolbox tự dò)
        let vao = tam.appendingPathComponent(du.count > 8 && du[4..<8] == Data("ftyp".utf8) ? "vao.m4a" : "vao"), ra = tam.appendingPathComponent("ra.caf")
        guard (try? fm.createDirectory(at: tam, withIntermediateDirectories: true)) != nil, (try? du.write(to: vao)) != nil else { return ["loi": "LOI"] }
        guard let giay = doiSangCaf(vao, ra) ?? docAsset(vao, ra) else { return ["loi": "KHONG_HO_TRO"] }
        do {
            try fm.createDirectory(at: thuMucChuong, withIntermediateDirectories: true)
            if fm.fileExists(atPath: dich.path) { _ = try fm.replaceItemAt(dich, withItemAt: ra) } else { try fm.moveItem(at: ra, to: dich) }
            // Vòng sửa 1: tiếng KHÔNG vào sao lưu iCloud / máy tính (câu micro: "chỉ lưu trên máy này"); đặt cờ hỏng → xoá tệp, LOI
            var gt = URLResourceValues(); gt.isExcludedFromBackup = true
            var tepDich = dich; try tepDich.setResourceValues(gt)
        } catch { try? fm.removeItem(at: dich); return ["loi": "LOI"] }
        return ["am_thanh": ten, "giay": giay]
    }

    /// Mọi định dạng AVFoundation đọc được → caf Linear PCM 16-bit mono 22 050 Hz, cắt ở 29 giây. Trả số giây (1 số lẻ); không đọc được / rỗng → nil.
    static func doiSangCaf(_ vao: URL, _ ra: URL) -> Double? {
        let hz: Double = 22_050
        guard let tep = try? AVAudioFile(forReading: vao), tep.length > 0,
              let dang = AVAudioFormat(commonFormat: .pcmFormatFloat32, sampleRate: hz, channels: 1, interleaved: false),
              let doi = AVAudioConverter(from: tep.processingFormat, to: dang),
              let vb = AVAudioPCMBuffer(pcmFormat: tep.processingFormat, frameCapacity: 4096), let rb = AVAudioPCMBuffer(pcmFormat: dang, frameCapacity: 4096),
              let tepRa = try? AVAudioFile(forWriting: ra, settings: [AVFormatIDKey: kAudioFormatLinearPCM, AVSampleRateKey: hz, AVNumberOfChannelsKey: 1,
                  AVLinearPCMBitDepthKey: 16, AVLinearPCMIsFloatKey: false, AVLinearPCMIsBigEndianKey: false], commonFormat: .pcmFormatFloat32, interleaved: false)
        else { return nil }
        let toiDa = AVAudioFrameCount(GIAY_TOI_DA * hz)
        var daGhi: AVAudioFrameCount = 0, het = false
        while daGhi < toiDa {
            var loi: NSError?
            let tt = doi.convert(to: rb, error: &loi) { _, trangThai in
                if !het { vb.frameLength = 0; try? tep.read(into: vb); het = vb.frameLength == 0 }
                trangThai.pointee = het ? .endOfStream : .haveData
                return het ? nil : vb
            }
            if tt == .error { return nil }
            rb.frameLength = min(rb.frameLength, toiDa - daGhi) // CẮT: không ghi quá 29 giây
            if rb.frameLength > 0 { guard (try? tepRa.write(from: rb)) != nil else { return nil }; daGhi += rb.frameLength }
            if tt == .endOfStream || rb.frameLength == 0 { break }
        }
        return daGhi > 0 ? (Double(daGhi) / hz * 10).rounded() / 10 : nil
    }

    /// Dự phòng (vòng sửa 1): MediaRecorder của WebKit ghi mp4 PHÂN MẢNH (moov không ghi thời lượng) — AVAudioFile có thể mở lỗi / báo 0 khung.
    /// AVAssetReader giải mã thẳng ra LPCM Int16 mono 22 050 Hz, ghi caf bằng AVAudioFile, cắt ≤ 29 giây. Không đọc được → nil.
    static func docAsset(_ vao: URL, _ ra: URL) -> Double? {
        let hz: Double = 22_050, asset = AVURLAsset(url: vao)
        guard let ray = asset.tracks(withMediaType: .audio).first, let doc = try? AVAssetReader(asset: asset),
              let dang = AVAudioFormat(commonFormat: .pcmFormatInt16, sampleRate: hz, channels: 1, interleaved: true) else { return nil }
        let out = AVAssetReaderTrackOutput(track: ray, outputSettings: [AVFormatIDKey: kAudioFormatLinearPCM, AVSampleRateKey: hz, AVNumberOfChannelsKey: 1,
            AVLinearPCMBitDepthKey: 16, AVLinearPCMIsFloatKey: false, AVLinearPCMIsBigEndianKey: false, AVLinearPCMIsNonInterleaved: false])
        guard doc.canAdd(out) else { return nil }
        doc.add(out)
        guard doc.startReading(), let tepRa = try? AVAudioFile(forWriting: ra, settings: dang.settings, commonFormat: .pcmFormatInt16, interleaved: true) else { return nil }
        defer { doc.cancelReading() }
        NSLog("TQDKhung: tiếng đọc bằng AVAssetReader (dự phòng mp4 phân mảnh)")
        let toiDa = AVAudioFrameCount(GIAY_TOI_DA * hz)
        var daGhi: AVAudioFrameCount = 0
        while daGhi < toiDa, let mau = out.copyNextSampleBuffer(), let khoi = CMSampleBufferGetDataBuffer(mau) {
            let n = min(AVAudioFrameCount(CMSampleBufferGetNumSamples(mau)), toiDa - daGhi) // CẮT: không ghi quá 29 giây
            guard n > 0, let rb = AVAudioPCMBuffer(pcmFormat: dang, frameCapacity: n), let dich = rb.int16ChannelData?[0],
                  CMBlockBufferCopyDataBytes(khoi, atOffset: 0, dataLength: Int(n) * 2, destination: dich) == kCMBlockBufferNoErr else { break }
            rb.frameLength = n
            guard (try? tepRa.write(from: rb)) != nil else { return nil }
            daGhi += n
        }
        guard doc.status == .completed || daGhi >= toiDa else { return nil } // vòng sửa 2: đọc hỏng / dừng giữa chừng → KHÔNG báo thành công với tiếng cụt
        return daGhi > 0 ? (Double(daGhi) / hz * 10).rounded() / 10 : nil
    }

    /// Tệp tạm đổi tiếng sót lại khi App bị tắt giữa lúc đổi (defer không kịp chạy) — dọn lúc mở App, trên hàng tiếng (không đụng lượt đang đổi).
    static func xoaTiengTam() {
        let fm = FileManager.default
        ((try? fm.contentsOfDirectory(at: fm.temporaryDirectory, includingPropertiesForKeys: nil)) ?? [])
            .filter { $0.lastPathComponent.hasPrefix("tqd_tieng_tam_") }.forEach { try? fm.removeItem(at: $0) }
    }

    @objc func xoaTieng(_ call: CAPPluginCall) {
        let id = call.getString("id"), coId = call.options["id"] != nil // có khoá id mà không phải chuỗi hợp lệ → LOI (không xoá hết nhầm)
        DispatchQueue.main.async { [weak self] in
            guard let self, self.trangCuaKhung() else { return call.resolve(["loi": "LOI"]) }
            TQDKhung.hangTieng.async {
                if coId && !(id.map { TQDKhung.khop($0, TQDKhung.MAU_ID_TIENG) } ?? false) { return call.resolve(["loi": "LOI"]) }
                let ds = id.map { [TQDKhung.thuMucChuong.appendingPathComponent(TQDKhung.TIEN_TO_TIENG + $0 + ".caf")] } ?? TQDKhung.tepTieng()
                call.resolve(["da_xoa": ds.filter { (try? FileManager.default.removeItem(at: $0)) != nil }.count])
            }
        }
    }

    // MARK: v4 hàm 18 / 19 (FACEID-1) — Face ID / Touch ID để đăng nhập; phần gọi Apple ở TQDPasskey.swift. Một lúc MỘT hộp; iOS < 16 → KHONG_HO_TRO.
    static var coPasskey: Bool { if #available(iOS 16.0, *) { return true } else { return false } }
    var hopPasskey: AnyObject? // TQDPasskey đang mở hộp (AnyObject: lớp cần iOS 16)

    @objc func taoPasskey(_ call: CAPPluginCall) { moPasskey(call, tao: true) }
    @objc func dungPasskey(_ call: CAPPluginCall) { moPasskey(call, tao: false) }

    func moPasskey(_ call: CAPPluginCall, tao: Bool) {
        let t = call.getObject("tuy_chon") ?? [:]
        DispatchQueue.main.async { [weak self] in
            guard let self, self.trangCuaKhung() else { return call.resolve(["loi": "LOI"]) }
            guard #available(iOS 16.0, *) else { return call.resolve(["loi": "KHONG_HO_TRO"]) }
            guard self.hopPasskey == nil, let neo = self.bridge?.viewController?.view.window,
                  let yc = tao ? TQDPasskey.yeuCauTao(t) : TQDPasskey.yeuCauDung(t) else { return call.resolve(["loi": "LOI"]) }
            let h = TQDPasskey(neo: neo) { [weak self] kq in
                self?.hopPasskey = nil
                call.resolve(kq)
            }
            self.hopPasskey = h
            h.mo(yc)
        }
    }

    /// B4 — hàm v2 chỉ chạy khi trang trong khung là của App (capacitor://localhost — gói TQDRouter cho phép), như luật v1.
    func trangCuaKhung() -> Bool {
        guard let u = bridge?.webView?.url, let goc = bridge?.config.localURL else { return false }
        return u.scheme == goc.scheme && u.host == goc.host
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

    var quanSatNap: NSKeyValueObservation? // IOS-6 C2: mốc giờ nạp trang (so với "nhận goiSanSang" và hết 10 giây trong nhật ký hệ thống)

    override func capacitorDidLoad() {
        TQDKhung.xoaTepTam() // tệp chia sẻ sót lại khi App bị tắt lúc bảng Chia sẻ còn mở (bảng không kịp báo đóng)
        TQDKhung.hangTieng.async { TQDKhung.xoaTiengTam() } // IOS-9 vòng sửa 1: tệp tạm đổi tiếng sót lại
        quanSatNap = webView?.observe(\.isLoading, options: [.new]) { _, d in
            if d.newValue == true { NSLog("TQDKhung: trang bắt đầu nạp") } else { NSLog("TQDKhung: trang nạp xong") }
        }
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
