import Foundation

// IOS-2 E1 — chạy trên máy Mac (ci/mac_dung.sh): xcrun swiftc ios/App/App/TQDGoi.swift cong_cu/kiem_vec_swift/main.swift → <tệp chạy> <véc-tơ đã ký>.
// Véc-tơ đã ký do cong_cu/tao_vec_goi.js tạo lúc chạy (khoá THỬ, thư mục tạm). Swift phải ra ĐÚNG mã như Node. Thêm ca trạng thái (chọn gói lúc mở).
// Dòng cuối "n đạt · m hỏng"; có hỏng → thoát 1.
struct Ca: Decodable { let ten: String; let mong: String; let du_b64: String }
struct Bo: Decodable { let khoa: String; let cau_noi_toi_da: Int; let ca: [Ca] }
var dat = 0, hong = 0
func ok(_ dk: Bool, _ ten: String) { if dk { dat += 1; print("✓ " + ten) } else { hong += 1; print("✗ " + ten) } }

let bo = try! JSONDecoder().decode(Bo.self, from: Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1])))
for c in bo.ca {
    let (_, ma) = TQDGoi.kiem(Data(base64Encoded: c.du_b64)!, khoa: bo.khoa, cauNoi: bo.cau_noi_toi_da)
    ok(ma == c.mong, "véc-tơ \(c.ten): \(ma)" + (ma == c.mong ? "" : " ≠ mong \(c.mong)"))
}

typealias T = TQDGoi.TrangThai
let A = String(repeating: "a", count: 40), B = String(repeating: "b", count: 40)
let mat: (String) -> Bool = { _ in false }
func chon(_ t: T, ban: Bool = false, co: ((String) -> Bool)? = nil) -> (T, String?) { TQDGoi.chonKhiMo(t, banMoi: ban, coGoi: co ?? { _ in true }) }
var r = chon(T()); ok(r.0 == T() && r.1 == nil, "trạng thái rỗng → gói gốc")
r = chon(T(tot: B, cho: A)); ok(r.1 == A && r.0.thu == A && r.0.cho == nil && r.0.tot == B, "có gói chờ → chạy THỬ gói đó, giữ gói tốt cũ")
r = chon(T(tot: B, thu: A)); ok(r.1 == B && r.0.hong == [A] && r.0.thu == nil, "lần trước đang thử chưa báo sẵn sàng → gói đó HỎNG, chạy gói tốt")
r = chon(T(tot: B, cho: A, hong: [A])); ok(r.1 == B && r.0.thu == nil, "gói chờ nằm trong danh sách hỏng → không thử lại")
r = chon(T(tot: B, cho: A), co: { $0 == B }); ok(r.1 == B && r.0.cho == nil, "gói chờ mất thư mục → bỏ, chạy gói tốt")
r = chon(T(tot: A, cho: B), ban: true)
ok(r.1 == nil && r.0.tot == nil && r.0.cho == nil && r.0.hong == [A, B], "bản App mới từ Store → chạy gốc, gói đã tải vào danh sách hỏng (không tải lại gói cũ)")
r = chon(T(tot: A, ve_goc: true)); ok(r.0 == T() && r.1 == nil, "công tắc dung → lần mở sau về gốc, xoá gói tải")
r = chon(T(tot: A, hong: [B], ve_goc: true)); ok(r.1 == nil && r.0 == T(hong: [B]), "công tắc dung GIỮ danh sách hỏng")
r = chon(T(tot: A, truoc: B), co: { $0 == B }); ok(r.1 == B && r.0.tot == B, "gói tốt mất thư mục → về gói tốt liền trước")
r = chon(T(tot: A), co: mat); ok(r.1 == nil && r.0.tot == nil, "gói tốt mất, không còn gói trước → gốc")
let s = TQDGoi.khiSanSang(T(tot: B, thu: A)); ok(s.tot == A && s.truoc == B && s.thu == nil, "goiSanSang khi đang thử → gói thử thành tốt, gói cũ thành liền trước")
let h = TQDGoi.khiHetGio(T(tot: B, thu: A)); ok(h.tot == B && h.hong == [A] && h.thu == nil, "hết 10 giây → gói thử vào danh sách hỏng, giữ gói tốt")
ok(TQDGoi.khiSanSang(T(tot: B)) == T(tot: B), "goiSanSang khi không thử (lần 2 / gói dự phòng) → không đổi gì")

print("\(dat) đạt · \(hong) hỏng")
exit(hong == 0 ? 0 : 1)
