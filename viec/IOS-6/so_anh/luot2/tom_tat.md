# Máy Mac — IOS-1 C1 (31e965e, 09.12.2026 09:53 UTC) · phần: goi
- Xcode: Xcode 26.3 Build version 17C529 
- Node: v22.23.5
- ✓ npm ci (2 s)
- ✓ goi web (17 s)
- Gói web: abb716838933c1096474d403251b365d2b471225 · 2.0M · POS giả http://localhost:8790
- ✓ cap sync ios (1 s)
- ✓ cau hinh sau cap sync (0 s)
- iPhone ảo: iPhone 16e · iOS-26-2 (BE90A0DD-4E58-45F4-8BB6-C93A3D1E28AF)
- ✓ xcodebuild (64 s)
- Gói Swift đã tải (SourcePackages/checkouts): capacitor-swift-pm ion-ios-geolocation 
- ✓ A4 không còn ion-ios-filesystem, packageClassList không FilesystemPlugin / SharePlugin
- ✓ bat iPhone ao (99 s)
- ✓ cai App (54 s)
- ✓ mo App (8 s)
  · trang_chu_390.png: có nội dung ở lần chụp 1
- ✓ chup trang_chu_390 (46 s)
- POS giả nhận 19 lời gọi /api
- ✓ mo lai App khi mat POS (2 s)
  · mat_mang.png: có nội dung ở lần chụp 1
- ✓ chup mat_mang (16 s)
## IOS-2
- ✓ swift vec (163 s)
  · Swift véc-tơ: 87 đạt · 0 hỏng
- Số gói gốc (www/goi_so.txt): 1796810001 · gói thử ký từ 1796810611
- ✓ D chuan bi (khoa thu, https thu, 17 goi thu) (27 s)
    · mở App → gói GOC (abb716838933c1096474d403251b365d2b471225)
- ✓ D 1a lần đầu chạy gói gốc
    · 1a: nơi đặt gói đã nhận lời gọi goi.json — không mở lại
- ✓ D 1b tải gói THỬ 1 nền (goi.json + tệp)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 1c mở lại → gói THỬ 1, ma_goi_web = sha THỬ 1
    · 1c nhật ký trang THU1: dau co_T thongTin goi_goiSanSang goi_goiSanSang 
- ✓ D 1d sau 15 giây vẫn THỬ 1 (không tải lại màn, không quay về)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU2 (2222222222222222222222222222222222222222)
- ✓ D 2a mở lại → chạy THỬ 2 (không gọi goiSanSang)
    · quay về sau 49 s kể từ lúc mở
- ✓ D 2b ~10 giây sau tự quay về THỬ 1
  · d2_ve_thu1.png: có nội dung ở lần chụp 1
- ✓ D 2b2 màn CÓ NỘI DUNG sau khi quay về (ảnh > 1 MB, như chup IOS-1)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 2c mở lại → THỬ 1
- ✓ D 2d không tải lại gói THỬ 2 (gói hỏng)
    · thư mục gói trên máy: 1111111111111111111111111111111111111111-1796810611 
- ✓ D 2e dọn gói: chỉ còn gói THỬ 1 (gói hỏng THỬ 2 đã xoá)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · gói báo từ lúc mở: NEN THU1 
    · nhật ký D8 (giây từ lúc mở gói NEN): vào nền 1.9 · quay lại 19.9 · hết giờ 30.4
- ✓ D 8a vào nền XA ngưỡng: ≤ 5 s sau khi mở gói thử
- ✓ D 8b ở nền ≥ 10 s (hẹn 10 s cũ đã quá hạn khi còn ở nền), nhật ký có 'quay lại'
- ✓ D 8c kết tội ≥ 9,5 s SAU khi quay lại (không kết tội ngay)
- ✓ D 8d rồi về THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 9a khung NGẮT tải tệp lớn hơn co (nơi đặt gói thấy App bỏ giữa chừng)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 9b không nhận gói LON, vẫn THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 11 goi.json nhả chậm: khung NGẮT trong ~15 s (App còn mở)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · 11b: nơi đặt gói thấy App ngắt sau 14 s kể từ lúc App chạy
- ✓ D 11b goi.json nhả chậm ĐẦU trả lời: khung NGẮT trong ≤ 30 s kể từ lúc App chạy (hạn tổng 15 s)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 11c sau khi ngắt, App vẫn chạy THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói KY (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 3 / số cũ): không nhận, vẫn THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói THIEU (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 3 / số cũ): không nhận, vẫn THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói BAM (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 3 / số cũ): không nhận, vẫn THỬ 1
- ✓ D 3 BAM: khung CÓ tải index.html (bị loại ở phép so băm, không ở cỡ)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói CAUNOI (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 3 / số cũ): không nhận, vẫn THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói CU (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 3 / số cũ): không nhận, vẫn THỬ 1
- ✓ D 3 CU: số 1 ≤ gói đang chạy → không tải tệp nào
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói GOC (abb716838933c1096474d403251b365d2b471225)
- ✓ D 4a dung: true → mở lại lần 1 về gói gốc
    · mở App → gói GOC (abb716838933c1096474d403251b365d2b471225)
- ✓ D 4b mở lại lần 2 vẫn gói gốc
    · mở App → gói GOC (abb716838933c1096474d403251b365d2b471225)
    · mở App → gói CUA (8888888888888888888888888888888888888888)
- ✓ D 6a (chuẩn bị) chạy gói CUA
    · thử đổi gói: {"cua":"CUA","thu_dat":"/Users/runner/Library/Developer/CoreSimulator/Devices/BE90A0DD-4E58-45F4-8BB6-C93A3D1E28AF/data/Containers/Data/Application/0BEAEBDE-FC78-4A2B-818E-47D7F17ECD3D/Library/NoCloud/ionic_built_snapshots/8888888888888888888888888888888888888888-1796810621/assets"}
- ✓ D 6b App web gọi setServerBasePath (WebView + tên lớp mã hoá): bị chặn, màn tải lại vẫn gói CUA (B5)
    · mở App → gói CUA (8888888888888888888888888888888888888888)
    · mở App → gói THU2B (2222222222222222222222222222222222222222)
- ✓ D 10 sha từng hỏng ký lại số mới → tải lại, chạy
    · mở App → gói THU2B (2222222222222222222222222222222222222222)
- ✓ D 12 (chuẩn bị) THU2B đã báo sẵn sàng → là gói tốt đang chạy trước gói TAT
- ✓ D 12a (chuẩn bị) mở App → gói TAT đang thử
    · mở App → gói THU2B (2222222222222222222222222222222222222222)
- ✓ D 12b tắt App khi đang thử → mở lại chạy gói tốt trước gói TAT
- ✓ D 12c gói TAT vào danh sách hỏng: không tải lại
    · mở App → gói THU2B (2222222222222222222222222222222222222222)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 5a (chuẩn bị) chạy THỬ 1 ký lại (số 1796810623)
    · mở App → gói GOC (abb716838933c1096474d403251b365d2b471225)
- ✓ D 5b bản App mới từ Store → chạy gói gốc
    · thư mục gói trên máy sau lần mở đầu của bản App mới: ''
    · mở App → gói GOC (abb716838933c1096474d403251b365d2b471225)
- ✓ D 5c goi.json ký trước gói gốc mới (số 1796810623 < 1796810630): không nhận, vẫn gốc (gốc mới thắng)
    · mở App → gói GOC (abb716838933c1096474d403251b365d2b471225)
    · mở App → gói GOC (abb716838933c1096474d403251b365d2b471225)
- ✓ D 7 địa chỉ http: → không tải gì, vẫn gói gốc (B3 chỉ https)
    · gói không báo: 3 dòng dau chặn · lời gọi goiSanSang bị chặn: 3
- ✓ D C1 gói không báo (THU2, NEN, TAT) chặn goiSanSang của chính App web
  · tệp tạm lúc bảng Chia sẻ mở: 'tuquyduong-du-lieu-thu.json '
  · tệp tạm sau khi tắt + mở lại App: '' (khung xoá lúc mở)
- ✓ V2 1: 1 thongTin cau_noi 2 ({"phien_ban_app":"1.0.0","ma_goi_web":"abb716838933c1096474d403251b365d2b471225","cau_noi":2})
- ✓ V2 2: 2 goiSanSang trả ({})
- ✓ V2 3: 2 goiSanSang lần 2 trả ({})
- ✓ V2 4: 3 LocalNotifications.checkPermissions → display ({"display":"prompt"})
- ✓ V2 5: 3 getPending → mảng ({"notifications":[]})
- ✓ V2 6: 3 schedule khi chưa có quyền (hộp hỏi quyền — treo được) ({"loi":{"message":"TREO_50S","code":null}})
- ✓ V2 7: 3 cancel trả (null)
- ✓ V2 8: 5 Geolocation.checkPermissions → location ({"coarseLocation":"prompt","location":"prompt"})
- ✓ V2 9: 5 sau khi cho quyền → granted ({"coarseLocation":"granted","location":"granted"})
- ✓ V2 10: 5 requestPermissions → granted ({"coarseLocation":"granted","location":"granted"})
- ✓ V2 11: 5 getCurrentPosition → đúng toạ độ đặt ({"timestamp":1796811776768.7969,"coords":{"magneticHeading":null,"accuracy":5,"altitude":0,"altitudeAccuracy":-1,"latitude":21.0285,"trueHea)
- ✓ V2 12: 6 AppLauncher.openUrl https → completed ({"completed":true})
- ✓ V2 13: 6 openUrl tel: (iPhone ảo không gọi) → không completed ({"completed":false})
- ✓ V2 14: 5 thu hồi quyền → denied ({"coarseLocation":"denied","location":"denied"})
- ✓ V2 15: 5 getCurrentPosition khi bị từ chối → lỗi ({"loi":{"message":"Location permission request was denied.","code":"OS-PLUG-GLOC-0003"}})
- ✓ V2 16: 3 requestPermissions (hộp hỏi quyền — treo được) ({"loi":{"message":"TREO_50S","code":null}})
- ✓ V2 20: 9a PushNotifications.checkPermissions → receive (ảnh c9a_quyen.png) ({"receive":"prompt"})
- ✓ V2 21: 9 register chạy (ảnh c9_dang_ky.png) (null)
- ✓ V2 22: 11 token đúng → thẻ mẫu không ký: LOI_TAI (ảnh c11_dung.png) ({"ma":"","loi":"LOI_TAI"})
- ✓ V2 23: 11 token sai → LOI_TAI ma KH_TOKEN_SAI (ảnh c11_token_sai.png) ({"loi":"LOI_TAI","ma":"KH_TOKEN_SAI"})
- ✓ V2 24: 11 chưa cài → LOI_TAI ma THE_VI_CHUA_CAI (ảnh c11_chua_cai.png) ({"loi":"LOI_TAI","ma":"THE_VI_CHUA_CAI"})
- ✓ V2 25: 11 địa chỉ đầy đủ → LOI_TAI, không gửi (POS giả nhận 3/3 lời) ({"loi":"LOI_TAI","ma":""})
- ✓ V2 26: 14 moCaiDat → da_mo true (ảnh c14_cai_dat.png) ({"da_mo":true})
- ✓ V2 27: 12 luuTep tên "../x.json" → LOI ({"loi":"LOI"})
- ✗ V2 28: 12 luuTep 2 MB + 1 byte → LOI ({"loi":{"message":"KHONG_TRA_LOI_60S"}})
- ✗ V2 32: 12 luuTep 700 000 "ệ" (2,1 MB byte UTF-8) → LOI ({"loi":{"message":"KHONG_TRA_LOI_60S"}})
- ✓ V2 30: 12 luuTep hợp lệ → bảng Chia sẻ mở (treo được tới khi đóng) / da_chia_se (ảnh c12_chia_se.png) ({"loi":{"message":"TREO_50S","code":null}})
- ✓ V2 31: 15 xinDanhGia → ok true (ảnh c15_danh_gia.png) ({"ok":true})
- ✓ V2 29: 9 requestPermissions (hộp hỏi quyền — treo được) ({"loi":{"message":"TREO_50S","code":null}})
- ✓ V2 ảnh từng lệnh khác nhau (băm) — màn xoá nhật ký mỗi lệnh ([])
- ✓ V2 11 nhật ký App không có token ({"dong":59828})
- ✗ C2 trang thu cau noi (531 s) — log: buoc_C2_trang_thu_cau_noi.log
  · ket_qua_cau_noi.json: 29 lời gọi có kết quả
- Tổng: 2296 s · HỎNG
