import Foundation
import CryptoKit

// Tự cập nhật gói web (IOS-2) — phần THUẦN (chỉ Foundation + CryptoKit, không UIKit / Capacitor: máy Mac dịch riêng tệp này để chạy bộ véc-tơ chung).
// Định dạng + luật: viec/IOS-3/dinh_dang_goi.md (bản hiện hành). Bên Node làm y hệt: ci/ky_goi.js kiemGoi. Nhật ký (NSLog) chỉ ghi mã lỗi, mã gói (sha-số), số đã ký — không dữ liệu khách.
enum TQDGoi {
    static let CO_GOI_JSON = 256 * 1024
    static let CO_TOI_DA = 30 * 1024 * 1024
    static let SO_LON = 9_007_199_254_740_991 // 2^53 − 1: Node đọc số nguyên chính xác tới đây

    struct Tep: Decodable { let duong_dan: String; let bam_sha256: String; let co: Int }
    struct Goi: Decodable { let dinh_dang: Int; let so: Int; let sha: String; let cau_noi: Int; let dung: Bool; let tep: [Tep]; let chu_ky: String }

    static func hex(_ s: String, _ n: Int) -> Bool { s.count == n && s.allSatisfy { "0123456789abcdef".contains($0) } }
    static let KY_TU = Set("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789._~@+-")
    static let B64 = Set("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/")

    static func duongDanHopLe(_ p: String) -> Bool {
        p.count <= 512 && p.split(separator: "/", omittingEmptySubsequences: false)
            .allSatisfy { d in !d.isEmpty && d != "." && d != ".." && d.allSatisfy { KY_TU.contains($0) } }
    }

    static func chuoiKy(_ g: Goi) -> Data {
        var s = "TQD-GOI\ndinh_dang=\(g.dinh_dang)\nso=\(g.so)\nsha=\(g.sha)\ncau_noi=\(g.cau_noi)\ndung=\(g.dung ? 1 : 0)\ntep=\(g.tep.count)\n"
        for t in g.tep { s += "\(t.bam_sha256) \(t.co) \(t.duong_dan)\n" }
        return Data(s.utf8)
    }

    /// Kiểm goi.json → (gói, "OK") hoặc (nil, mã lỗi). Thứ tự + mã y hệt kiemGoi() của ci/ky_goi.js.
    static func kiem(_ du: Data, khoa: String, cauNoi: Int) -> (Goi?, String) {
        guard du.count <= CO_GOI_JSON else { return (nil, "QUA_LON") }
        guard let g = try? JSONDecoder().decode(Goi.self, from: du), g.dinh_dang == 2, g.so >= 1, g.so <= SO_LON, hex(g.sha, 40), g.cau_noi >= 1, g.cau_noi <= SO_LON,
              g.tep.allSatisfy({ hex($0.bam_sha256, 64) && $0.co >= 0 && $0.co <= SO_LON }),
              g.chu_ky.count == 88, g.chu_ky.hasSuffix("=="), g.chu_ky.dropLast(2).allSatisfy({ B64.contains($0) }),
              let ky = Data(base64Encoded: g.chu_ky), ky.count == 64 else { return (nil, "DINH_DANG") }
        guard g.tep.allSatisfy({ duongDanHopLe($0.duong_dan) }), Set(g.tep.map { $0.duong_dan.lowercased() }).count == g.tep.count
        else { return (nil, "DUONG_DAN") }
        guard let k = Data(base64Encoded: khoa), k.count == 32, let pk = try? Curve25519.Signing.PublicKey(rawRepresentation: k),
              pk.isValidSignature(ky, for: chuoiKy(g)) else { return (nil, "CHU_KY") }
        if g.dung { return (g, "OK") }
        guard g.cau_noi <= cauNoi else { return (nil, "CAU_NOI") }
        guard g.tep.allSatisfy({ $0.co <= CO_TOI_DA }), g.tep.reduce(0, { $0 + $1.co }) <= CO_TOI_DA else { return (nil, "QUA_CO") }
        guard g.tep.contains(where: { $0.duong_dan == "index.html" }) else { return (nil, "THIEU_INDEX") }
        return (g, "OK")
    }

    // MARK: Mã gói = "<sha>-<so>" (vòng sửa 4): tên thư mục gói + mọi ô trạng thái. Ký lại cùng sha với số mới = gói mới (gỡ được khỏi danh sách hỏng).
    static func maGoi(_ g: Goi) -> String { "\(g.sha)-\(g.so)" }
    static func shaCua(_ ma: String) -> String { String(ma.prefix(40)) }
    static func soCua(_ ma: String) -> Int { Int(ma.dropFirst(41)) ?? 0 }
    static func laMaGoi(_ ma: String) -> Bool {
        hex(shaCua(ma), 40) && ma.dropFirst(40).first == "-" && ma.count > 41 && ma.count <= 57 && ma.dropFirst(41).allSatisfy { "0123456789".contains($0) }
    }
    /// goi.json ĐÃ qua luật → "CU" (số ≤ số gói đang chạy hoặc số gói gốc — bỏ hẳn, kể cả công tắc dung) · "BO_QUA" (đã có / đang chờ / đã hỏng) · "MOI".
    /// dangChay = mã gói đang chạy (gói gốc: "<sha gốc>-<số gốc>").
    static func xet(_ g: Goi, _ t: TrangThai, dangChay: String, soGoc: Int) -> String {
        if g.so <= max(soCua(dangChay), soGoc) { return "CU" }
        if g.dung { return "MOI" }
        return g.sha == shaCua(dangChay) || maGoi(g) == t.cho || t.hong.contains(maGoi(g)) ? "BO_QUA" : "MOI"
    }

    // MARK: Trạng thái (mã gói) — tot: gói tốt đang dùng · truoc: gói tốt liền trước · cho: tải xong chờ lần mở sau · thu: đang thử (chưa goiSanSang)
    // hong: mã gói không bao giờ tải / dùng lại · ve_goc: nhận công tắc dung → lần mở sau về gói gốc. nil = gói gốc mang sẵn.
    struct TrangThai: Codable, Equatable {
        var tot: String? = nil, truoc: String? = nil, cho: String? = nil, thu: String? = nil
        var hong: [String] = [], ve_goc: Bool = false
    }

    /// Lúc mở App → (trạng thái mới, gói sẽ chạy). coGoi(mã gói) = thư mục gói còn và có index.html.
    static func chonKhiMo(_ t0: TrangThai, banMoi: Bool, coGoi: (String) -> Bool) -> (TrangThai, String?) {
        // Bản App mới từ Store / công tắc dừng → chạy gốc, xoá trạng thái + gói đã tải (phiếu B4, B5); GIỮ danh sách hỏng (chỉ gói THẬT hỏng — soát vòng 1
        // lỗi 4, vòng 2 L2). Lần mở sau khung theo goi.json: chỉ nhận số đã ký LỚN HƠN số gói gốc mới (xet) → gốc mới thắng.
        if banMoi || t0.ve_goc { return (TrangThai(hong: t0.hong), nil) }
        var t = t0
        if let s = t.thu { t.hong.append(s); t.thu = nil } // lần trước đang thử mà App tắt trước khi báo sẵn sàng → coi là hỏng
        if let s = t.cho {
            t.cho = nil
            if !t.hong.contains(s) && coGoi(s) { t.thu = s; return (t, s) }
        }
        if let s = t.tot, !coGoi(s) { t.tot = t.truoc.flatMap { coGoi($0) ? $0 : nil }; t.truoc = nil }
        return (t, t.tot)
    }
    static func khiSanSang(_ t0: TrangThai) -> TrangThai {
        var t = t0
        if let s = t.thu { t.truoc = t.tot; t.tot = s; t.thu = nil }
        return t
    }
    static func khiHetGio(_ t0: TrangThai) -> TrangThai {
        var t = t0
        if let s = t.thu { t.hong.append(s); t.thu = nil }
        return t
    }

    // MARK: Tệp — Library/NoCloud (không sao lưu iCloud); gói ở NoCloud/ionic_built_snapshots/<sha>-<so> (mã gói) = chỗ Capacitor đọc khoá serverBasePath
    static let noCloud: URL = {
        var u = FileManager.default.urls(for: .libraryDirectory, in: .userDomainMask)[0].appendingPathComponent("NoCloud", isDirectory: true)
        try? FileManager.default.createDirectory(at: u, withIntermediateDirectories: true)
        var v = URLResourceValues(); v.isExcludedFromBackup = true; try? u.setResourceValues(v)
        return u
    }()
    static var thuMucGoi: URL { noCloud.appendingPathComponent("ionic_built_snapshots", isDirectory: true) }
    static var tepTrangThai: URL { noCloud.appendingPathComponent("tqd_goi.json") }
    static func coGoi(_ ma: String) -> Bool {
        laMaGoi(ma) && FileManager.default.fileExists(atPath: thuMucGoi.appendingPathComponent(ma).appendingPathComponent("index.html").path)
    }
    static func docTT() -> TrangThai { (try? JSONDecoder().decode(TrangThai.self, from: Data(contentsOf: tepTrangThai))) ?? TrangThai() }
    static func ghiTT(_ t: TrangThai) { try? JSONEncoder().encode(t).write(to: tepTrangThai, options: .atomic) }
    /// Xoá mọi gói tải + thư mục tạm không nằm trong `giu`.
    static func donGoi(giu: [String?]) {
        let fm = FileManager.default
        for d in (try? fm.contentsOfDirectory(atPath: thuMucGoi.path)) ?? [] where !giu.contains(d) { try? fm.removeItem(at: thuMucGoi.appendingPathComponent(d)) }
        for d in (try? fm.contentsOfDirectory(atPath: noCloud.path)) ?? [] where d.hasPrefix("tqd_tam_") { try? fm.removeItem(at: noCloud.appendingPathComponent(d)) }
    }

    // MARK: Tải nền — chỉ GET goi.json + tệp gói, không cookie, không bộ nhớ đệm, không gửi gì khác.
    /// Phiên tải có hạn tổng `gio` giây cho MỖI lượt gọi trong phiên (IOS-3 A1): timeoutIntervalForResource tính riêng từng lượt, từ lúc gửi tới byte cuối,
    /// gồm cả lúc chờ đầu trả lời. MỘT phiên cho goi.json (15 s) + MỘT phiên dùng chung cho mọi tệp gói (60 s / tệp) — máy Mac lượt 4: phiên mới cho mỗi tệp
    /// (mở lại kết nối + bắt tay https ~40 lần) làm tải gói chậm 21 s → 94 s. Người gọi huỷ phiên (invalidateAndCancel) khi xong.
    static func phienHan(_ gio: TimeInterval) -> URLSession {
        let cf = URLSessionConfiguration.ephemeral
        cf.timeoutIntervalForResource = gio
        return URLSession(configuration: cf)
    }

    /// GET có chặn cỡ TRONG lúc tải (dừng ngay khi vượt `toiDa`), hạn tổng theo phiên (`phienHan`). nil = lỗi mạng / HTTP ≠ 200 / quá cỡ / quá giờ.
    static func layCoChan(_ u: URL, toiDa: Int, phien: URLSession) async -> Data? {
        var yc = URLRequest(url: u, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: phien.configuration.timeoutIntervalForResource)
        yc.httpShouldHandleCookies = false
        guard let kq = try? await phien.bytes(for: yc) else { return nil }
        defer { kq.0.task.cancel() } // rời vòng đọc (quá cỡ / quá hạn / HTTP ≠ 200) → huỷ hẳn lượt tải, không dựa vào hành vi ngầm
        guard (kq.1 as? HTTPURLResponse)?.statusCode == 200 else { return nil }
        var du = Data()
        do { for try await b in kq.0 { du.append(b); if du.count > toiDa { return nil } } } catch { return nil } // quá hạn tổng → task báo lỗi timedOut
        return du
    }

    static func tai(diaChi: String, khoa: String, dangChay: String, soGoc: Int, cauNoi: Int) async {
        guard let url = URL(string: diaChi), url.scheme == "https", url.host != nil, Data(base64Encoded: khoa)?.count == 32 else { return }
        let pJson = phienHan(15)
        defer { pJson.invalidateAndCancel() }
        guard let du = await layCoChan(url, toiDa: CO_GOI_JSON, phien: pJson) else { NSLog("TQDGoi: không tải được goi.json (mạng / HTTP / quá 256 KB)"); return }
        let (g0, ma) = kiem(du, khoa: khoa, cauNoi: cauNoi)
        guard let g = g0 else { NSLog("TQDGoi: từ chối goi.json — %@", ma); return }
        NSLog("TQDGoi: goi.json hợp lệ — gói %@%@", maGoi(g), g.dung ? " (công tắc dừng)" : "")
        let x: String = await MainActor.run {
            var t = docTT()
            let k = xet(g, t, dangChay: dangChay, soGoc: soGoc)
            if k == "CU" { return k } // bản cũ / phát lại: không đụng trạng thái (kể cả ve_goc)
            if g.dung { t.ve_goc = true; ghiTT(t); return "DUNG" }
            if t.ve_goc { t.ve_goc = false; ghiTT(t) }
            return k
        }
        if x == "CU" { NSLog("TQDGoi: bỏ qua goi.json — số đã ký %ld không lớn hơn số gói đang chạy / gói gốc (CU)", g.so); return }
        if x == "DUNG" { NSLog("TQDGoi: công tắc dừng — lần mở sau về gói gốc"); return }
        if x == "BO_QUA" { return }
        let fm = FileManager.default
        let tam = noCloud.appendingPathComponent("tqd_tam_" + UUID().uuidString, isDirectory: true)
        defer { try? fm.removeItem(at: tam) }
        let pTep = phienHan(60)
        defer { pTep.invalidateAndCancel() }
        for f in g.tep {
            guard let u = URL(string: f.duong_dan, relativeTo: url)?.absoluteURL, u.host == url.host, u.scheme == "https" else { return }
            guard let d = await layCoChan(u, toiDa: f.co, phien: pTep), d.count == f.co,
                  SHA256.hash(data: d).map({ String(format: "%02x", $0) }).joined() == f.bam_sha256
            else { NSLog("TQDGoi: tệp gói hỏng (thiếu / sai cỡ / sai băm) — bỏ gói %@", maGoi(g)); return }
            let dich = tam.appendingPathComponent(f.duong_dan)
            guard (try? fm.createDirectory(at: dich.deletingLastPathComponent(), withIntermediateDirectories: true)) != nil,
                  (try? d.write(to: dich)) != nil else { return }
        }
        let dich = thuMucGoi.appendingPathComponent(maGoi(g), isDirectory: true)
        try? fm.createDirectory(at: thuMucGoi, withIntermediateDirectories: true)
        try? fm.removeItem(at: dich)
        guard (try? fm.moveItem(at: tam, to: dich)) != nil else { return }
        await MainActor.run { var t = docTT(); t.cho = maGoi(g); ghiTT(t) }
        NSLog("TQDGoi: tải xong gói %@ — dùng ở lần mở App sau", maGoi(g))
    }
}
