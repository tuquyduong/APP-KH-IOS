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
let SA = String(repeating: "a", count: 40), SB = String(repeating: "b", count: 40)
let A = SA + "-5", B = SB + "-4" // mã gói = "<sha>-<số đã ký>"
let mat: (String) -> Bool = { _ in false }
func chon(_ t: T, ban: Bool = false, co: ((String) -> Bool)? = nil) -> (T, String?) { TQDGoi.chonKhiMo(t, banMoi: ban, coGoi: co ?? { _ in true }) }
var r = chon(T()); ok(r.0 == T() && r.1 == nil, "trạng thái rỗng → gói gốc")
r = chon(T(tot: B, cho: A)); ok(r.1 == A && r.0.thu == A && r.0.cho == nil && r.0.tot == B, "có gói chờ → chạy THỬ gói đó, giữ gói tốt cũ")
r = chon(T(tot: B, thu: A)); ok(r.1 == B && r.0.hong == [A] && r.0.thu == nil, "lần trước đang thử chưa báo sẵn sàng → gói đó HỎNG, chạy gói tốt")
r = chon(T(tot: B, cho: A, hong: [A])); ok(r.1 == B && r.0.thu == nil, "gói chờ nằm trong danh sách hỏng → không thử lại")
r = chon(T(tot: B, cho: A), co: { $0 == B }); ok(r.1 == B && r.0.cho == nil, "gói chờ mất thư mục → bỏ, chạy gói tốt")
r = chon(T(tot: A, cho: B, hong: [B]), ban: true)
ok(r.1 == nil && r.0 == T(hong: [B]), "bản App mới từ Store → chạy gốc, xoá trạng thái + gói tải, GIỮ danh sách hỏng (gói tốt KHÔNG bị kết tội)")
r = chon(T(tot: A, ve_goc: true)); ok(r.0 == T() && r.1 == nil, "công tắc dung → lần mở sau về gốc, xoá gói tải")
r = chon(T(tot: A, hong: [B], ve_goc: true)); ok(r.1 == nil && r.0 == T(hong: [B]), "công tắc dung GIỮ danh sách hỏng")
r = chon(T(tot: A, truoc: B), co: { $0 == B }); ok(r.1 == B && r.0.tot == B, "gói tốt mất thư mục → về gói tốt liền trước")
r = chon(T(tot: A), co: mat); ok(r.1 == nil && r.0.tot == nil, "gói tốt mất, không còn gói trước → gốc")
let s = TQDGoi.khiSanSang(T(tot: B, thu: A)); ok(s.tot == A && s.truoc == B && s.thu == nil, "goiSanSang khi đang thử → gói thử thành tốt, gói cũ thành liền trước")
let h = TQDGoi.khiHetGio(T(tot: B, thu: A)); ok(h.tot == B && h.hong == [A] && h.thu == nil, "hết 10 giây → gói thử vào danh sách hỏng, giữ gói tốt")
ok(TQDGoi.khiSanSang(T(tot: B)) == T(tot: B), "goiSanSang khi không thử (lần 2 / gói dự phòng) → không đổi gì")

// Vòng sửa 4 — số đã ký: xet(goi, trạng thái, gói đang chạy, số gốc)
func g(_ sha: String, _ so: Int, dung: Bool = false) -> TQDGoi.Goi { TQDGoi.Goi(dinh_dang: 2, so: so, sha: sha, cau_noi: 1, dung: dung, tep: [], chu_ky: "") }
let GOC = String(repeating: "c", count: 40) + "-3"
ok(TQDGoi.xet(g(SA, 6), T(), dangChay: B, soGoc: 3) == "MOI", "số 6 > gói đang chạy 4 và gốc 3 → nhận")
ok(TQDGoi.xet(g(SA, 4), T(), dangChay: B, soGoc: 3) == "CU", "số 4 = số gói đang chạy → CU (không nhận bản cũ / phát lại)")
ok(TQDGoi.xet(g(SA, 2), T(), dangChay: GOC, soGoc: 3) == "CU", "số 2 < số gói gốc 3 → CU (gói gốc mới thắng)")
ok(TQDGoi.xet(g(SA, 3), T(), dangChay: GOC, soGoc: 3) == "CU", "số 3 = số gói gốc → CU")
ok(TQDGoi.xet(g(SA, 9), T(), dangChay: SB + "-10", soGoc: 3) == "CU", "số 9 > gốc nhưng < gói đang chạy 10 → CU")
ok(TQDGoi.xet(g(SA, 2, dung: true), T(), dangChay: B, soGoc: 3) == "CU", "công tắc dung số cũ → CU (không phát lại được)")
ok(TQDGoi.xet(g(SA, 7, dung: true), T(hong: [SA + "-7"]), dangChay: B, soGoc: 3) == "MOI", "công tắc dung số mới → nhận")
ok(TQDGoi.xet(g(SB, 7), T(), dangChay: B, soGoc: 3) == "BO_QUA", "cùng sha gói đang chạy, số mới → bỏ qua (không tải lại)")
ok(TQDGoi.xet(g(SA, 7), T(cho: SA + "-7"), dangChay: B, soGoc: 3) == "BO_QUA", "đúng gói đang chờ dùng → bỏ qua")
ok(TQDGoi.xet(g(SA, 7), T(hong: [SA + "-7"]), dangChay: B, soGoc: 3) == "BO_QUA", "mã gói trong danh sách hỏng → bỏ qua")
ok(TQDGoi.xet(g(SA, 8), T(hong: [SA + "-7"]), dangChay: B, soGoc: 3) == "MOI", "cùng sha từng HỎNG, ký lại số mới → nhận lại (danh sách hỏng theo (sha, số))")
ok(TQDGoi.laMaGoi(A) && !TQDGoi.laMaGoi(SA) && !TQDGoi.laMaGoi(SA + "-") && !TQDGoi.laMaGoi(SA + "-../x") && !TQDGoi.laMaGoi("../" + SA + "-1"),
   "mã gói hợp lệ chỉ dạng <40 hex>-<chữ số> (tên thư mục an toàn)")
ok(TQDGoi.shaCua(A) == SA && TQDGoi.soCua(A) == 5 && TQDGoi.soCua(GOC) == 3, "tách sha / số từ mã gói")

print("\(dat) đạt · \(hong) hỏng")
exit(hong == 0 ? 0 : 1)
