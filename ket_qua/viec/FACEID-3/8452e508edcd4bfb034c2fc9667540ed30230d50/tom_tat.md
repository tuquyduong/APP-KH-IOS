# Máy Mac — IOS-1 C1 (8452e50, 27.12.2026 01:12 UTC) · phần: goi
- Xcode: Xcode 26.6 Build version 17F113 
- Node: v22.24.0
- ✓ npm ci (2 s)
- ✓ goi web (43 s)
- Gói web: f5ebc2f91315b88dfa52ef094038f8c129926c75 · 2.8M · POS giả http://localhost:8790
- ✓ cap sync ios (1 s)
- ✓ cau hinh sau cap sync (0 s)
- iPhone ảo: iPhone 16e · iOS-26-2 (9BCEBB3C-0C28-41F3-AB47-A863C2F4A483)
- ✓ xcodebuild (76 s)
- Gói Swift đã tải (SourcePackages/checkouts): capacitor-swift-pm ion-ios-geolocation 
- ✓ A4 không còn ion-ios-filesystem, packageClassList không FilesystemPlugin / SharePlugin
- ✓ bat iPhone ao (121 s)
- ✓ cai App (23 s)
- ✓ mo App (36 s)
  · trang_chu_390.png: có nội dung ở lần chụp 1
- ✓ chup trang_chu_390 (22 s)
- POS giả nhận 17 lời gọi /api
- ✓ mo lai App khi mat POS (10 s)
  · mat_mang.png: có nội dung ở lần chụp 1
- ✓ chup mat_mang (128 s)
## IOS-2
- ✓ swift vec (77 s)
  · Swift véc-tơ: 89 đạt · 0 hỏng
- ✓ swift passkey (41 s)
  · Swift Face ID: ✓ câu trả lời WebAuthn đúng, chữ ký khớp
- Số gói gốc (www/goi_so.txt): 1798333969 · gói thử ký từ 1798334594
- ✓ D chuan bi (khoa thu, https thu, 17 goi thu) (36 s)
    · mở App → gói GOC (f5ebc2f91315b88dfa52ef094038f8c129926c75)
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
    · quay về sau 28 s kể từ lúc mở
- ✓ D 2b ~10 giây sau tự quay về THỬ 1
  · d2_ve_thu1.png: có nội dung ở lần chụp 1
- ✓ D 2b2 màn CÓ NỘI DUNG sau khi quay về (ảnh > 1 MB, như chup IOS-1)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 2c mở lại → THỬ 1
- ✓ D 2d không tải lại gói THỬ 2 (gói hỏng)
    · thư mục gói trên máy: 1111111111111111111111111111111111111111-1798334594 
- ✓ D 2e dọn gói: chỉ còn gói THỬ 1 (gói hỏng THỬ 2 đã xoá)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · gói báo từ lúc mở: NEN THU1 
    · nhật ký D8 (giây từ lúc mở gói NEN): vào nền 1.8 · quay lại 20.6 · hết giờ 31.2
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
    · 11b: nơi đặt gói thấy App ngắt sau 16 s kể từ lúc App chạy
- ✓ D 11b goi.json nhả chậm ĐẦU trả lời: khung NGẮT trong ≤ 30 s kể từ lúc App chạy (hạn tổng 15 s)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 11c sau khi ngắt, App vẫn chạy THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói KY (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 5 / số cũ): không nhận, vẫn THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói THIEU (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 5 / số cũ): không nhận, vẫn THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói BAM (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 5 / số cũ): không nhận, vẫn THỬ 1
- ✓ D 3 BAM: khung CÓ tải index.html (bị loại ở phép so băm, không ở cỡ)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói CAUNOI (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 5 / số cũ): không nhận, vẫn THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói CU (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 5 / số cũ): không nhận, vẫn THỬ 1
- ✓ D 3 CU: số 1 ≤ gói đang chạy → không tải tệp nào
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói GOC (f5ebc2f91315b88dfa52ef094038f8c129926c75)
- ✓ D 4a dung: true → mở lại lần 1 về gói gốc
    · mở App → gói GOC (f5ebc2f91315b88dfa52ef094038f8c129926c75)
- ✓ D 4b mở lại lần 2 vẫn gói gốc
    · mở App → gói GOC (f5ebc2f91315b88dfa52ef094038f8c129926c75)
    · mở App → gói CUA (8888888888888888888888888888888888888888)
- ✓ D 6a (chuẩn bị) chạy gói CUA
    · thử đổi gói: {"cua":"CUA","thu_dat":"/Users/runner/Library/Developer/CoreSimulator/Devices/9BCEBB3C-0C28-41F3-AB47-A863C2F4A483/data/Containers/Data/Application/2C47F827-C5C2-4295-A04E-12E9CAA61C1E/Library/NoCloud/ionic_built_snapshots/8888888888888888888888888888888888888888-1798334604/assets"}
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
- ✓ D 5a (chuẩn bị) chạy THỬ 1 ký lại (số 1798334606)
    · mở App → gói GOC (f5ebc2f91315b88dfa52ef094038f8c129926c75)
- ✓ D 5b bản App mới từ Store → chạy gói gốc
    · thư mục gói trên máy sau lần mở đầu của bản App mới: ''
    · mở App → gói GOC (f5ebc2f91315b88dfa52ef094038f8c129926c75)
- ✓ D 5c goi.json ký trước gói gốc mới (số 1798334606 < 1798334613): không nhận, vẫn gốc (gốc mới thắng)
    · mở App → gói GOC (f5ebc2f91315b88dfa52ef094038f8c129926c75)
    · mở App → gói GOC (f5ebc2f91315b88dfa52ef094038f8c129926c75)
- ✓ D 7 địa chỉ http: → không tải gì, vẫn gói gốc (B3 chỉ https)
    · gói không báo: 3 dòng dau chặn · lời gọi goiSanSang bị chặn: 3
- ✓ D C1 gói không báo (THU2, NEN, TAT) chặn goiSanSang của chính App web
- ✓ V2 30b bảng Chia sẻ đã hiện (nhật ký khung: 1 dòng)
  · tệp tạm lúc bảng Chia sẻ mở: 'tuquyduong-du-lieu-thu.json '
  · tệp tạm sau khi tắt + mở lại App: '' (khung xoá lúc mở)
  · tệp thử: t5.m4a estimated duration: 3.710113 sec · t40.m4a estimated duration: 40.000000 sec
  · afinfo tqd_tieng_d3a.caf: File type ID: caff Data format: 1 ch, 22050 Hz, Int16 estimated duration: 3.710113 sec 
- ✓ V3 40b tệp caf có trong Library/Sounds, afinfo đọc được (Linear PCM, 3.710113 giây ≤ 29)
- ✓ V3 41b tệp 40 giây → caf CẮT còn 29.000000 giây (≤ 29)
  · E3 thời gian luuTieng tệp 40 giây (đổi 29 giây): 22 ms (phải < 5000 — App hẹn 20 giây)
  · V3 61 MediaRecorder: "tt":{"isSecureContext":true,"mr":"function","mp4":true,"gum":"function","ac":"running","mime":"audio/mp4; codecs=mp4a.40.2","co":30902,"ftyp":"ftyp","moof":true,"ms_luu":34}
- ✓ V3 61b tiếng MediaRecorder của WebKit → caf 4.990658 giây (≈ 5)
  · E3 thời gian luuTieng tệp MediaRecorder ~5 giây: 34 ms
  · nhật ký khung: dự phòng AVAssetReader 0 lần
- ✓ V3 icloud 3 tệp tiếng mang cờ không sao lưu (xattr com.apple.metadata:com_apple_backup_excludeItem)
- ✓ V3 16 không sót tệp tạm (tmp/tqd_tieng_tam_*) / tệp dở trong Library/Sounds
- ✓ V3 icloud46 tệp ghi đè cùng id (replaceItemAt) vẫn mang cờ không sao lưu
  · Library/Sounds sau xoaTieng({}): 'khac.caf tqd_tieng_x.aiff '
- ✓ V3 17 xoaTieng({}) xoá hết tqd_tieng_*.caf, giữ tệp khác
- ✓ V3 tam mở App dọn tệp tạm đổi tiếng sót (tmp/tqd_tieng_tam_*)
- ✓ V4 70b tên miền lạ / máy chưa có khoá → không mở quét
  · iPhone ảo: "passkey":true
  · đã cho quyền Face ID trên iPhone ảo
- ✓ V4 quet mo bật + đăng nhập: mỗi việc đúng một lần quét
- ✓ V4 quet that (1 s)
  · V3 4 CHƯA KIỂM: iPhone ảo chưa có quyền nhắc (quyền lúc đầu: 'prompt'; hộp hỏi quyền không bấm được) — getPending thấy 0/3
- ✓ V2 1: 1 thongTin cau_noi 4, passkey true ({"ma_goi_web":"f5ebc2f91315b88dfa52ef094038f8c129926c75","cau_noi":4,"passkey":true,"phien_ban_app":"1.0.0"})
- ✓ V2 2: 2 goiSanSang trả ({})
- ✓ V2 3: 2 goiSanSang lần 2 trả ({})
- ✓ V2 4: 3 LocalNotifications.checkPermissions → display ({"display":"prompt"})
- ✓ V2 5: 3 getPending → mảng ({"notifications":[]})
- ✓ V2 6: 3 schedule khi chưa có quyền (hộp hỏi quyền — treo được) ({"loi":{"message":"TREO_50S","code":null}})
- ✓ V2 7: 3 cancel trả (null)
- ✓ V2 8: 5 Geolocation.checkPermissions → location ({"location":"prompt","coarseLocation":"prompt"})
- ✓ V2 9: 5 sau khi cho quyền → granted ({"coarseLocation":"granted","location":"granted"})
- ✓ V2 10: 5 requestPermissions → granted ({"location":"granted","coarseLocation":"granted"})
- ✓ V2 11: 5 getCurrentPosition → đúng toạ độ đặt ({"timestamp":1798335821031.307,"coords":{"magneticHeading":null,"heading":null,"accuracy":5,"trueHeading":null,"altitudeAccuracy":-1,"speed")
- ✓ V2 12: 6 AppLauncher.openUrl https → completed ({"completed":true})
- ✓ V2 13: 6 openUrl tel: (iPhone ảo không gọi) → không completed ({"completed":false})
- ✓ V2 14: 5 thu hồi quyền → denied ({"location":"denied","coarseLocation":"denied"})
- ✓ V2 15: 5 getCurrentPosition khi bị từ chối → lỗi ({"loi":{"message":"Location permission request was denied.","code":"OS-PLUG-GLOC-0003"}})
- ✓ V2 16: 3 requestPermissions (hộp hỏi quyền — treo được) ({"loi":{"message":"TREO_50S","code":null}})
- ✓ V2 20: 9a PushNotifications.checkPermissions → receive (ảnh c9a_quyen.png) ({"receive":"prompt"})
- ✓ V2 21: 9 register chạy (ảnh c9_dang_ky.png) (null)
- ✓ V2 22: 11 token đúng → thẻ mẫu không ký: LOI_TAI (ảnh c11_dung.png) ({"ma":"","loi":"LOI_TAI"})
- ✓ V2 23: 11 token sai → LOI_TAI ma KH_TOKEN_SAI (ảnh c11_token_sai.png) ({"ma":"KH_TOKEN_SAI","loi":"LOI_TAI"})
- ✓ V2 24: 11 chưa cài → LOI_TAI ma THE_VI_CHUA_CAI (ảnh c11_chua_cai.png) ({"ma":"THE_VI_CHUA_CAI","loi":"LOI_TAI"})
- ✓ V2 25: 11 địa chỉ đầy đủ → LOI_TAI, không gửi (POS giả nhận 3/3 lời) ({"ma":"","loi":"LOI_TAI"})
- ✓ V2 26: 14 moCaiDat → da_mo true (ảnh c14_cai_dat.png) ({"da_mo":true})
- ✓ V2 27: 12 luuTep tên "../x.json" → LOI ({"loi":"LOI"})
- ✓ V2 28: 12 luuTep 2 MB + 1 byte → LOI ({"loi":"LOI"})
- ✓ V2 32: 12 luuTep 700 000 "ệ" (2,1 MB byte UTF-8) → LOI ({"loi":"LOI"})
- ✓ V2 30: 12 luuTep hợp lệ → bảng Chia sẻ mở (treo được tới khi đóng) / da_chia_se (ảnh c12_chia_se.png) ({"loi":{"message":"TREO_50S","code":null}})
- ✓ V2 31: 15 xinDanhGia → ok true (ảnh c15_danh_gia.png) ({"ok":true})
- ✓ V2 29: 9 requestPermissions (hộp hỏi quyền — treo được) ({"loi":{"message":"TREO_50S","code":null}})
- ✓ V2 40: 16 luuTieng tiếng ~5 giây → tqd_tieng_d3a.caf, 0 < giay ≤ 29 ({"am_thanh":"tqd_tieng_d3a.caf","giay":3.7})
- ✓ V2 41: 16 luuTieng tệp 40 giây → cắt: 28 ≤ giay ≤ 29 ({"am_thanh":"tqd_tieng_d3b.caf","giay":29})
- ✓ V2 61: 16 luuTieng tiếng MediaRecorder CỦA WebKit ~5 giây (mp4 phân mảnh) → tqd_tieng_d3w.caf, 4 ≤ giay ≤ 6 ({"am_thanh":"tqd_tieng_d3w.caf","giay":5,"tt":{"isSecureContext":true,"mr":"function","mp4":true,"gum":"function","ac":"running","mime":"aud)
- ✓ V2 42: 16 luuTieng id "../x" → LOI ({"loi":"LOI"})
- ✓ V2 43: 16 luuTieng dữ liệu không phải âm thanh → KHONG_HO_TRO ({"loi":"KHONG_HO_TRO"})
- ✓ V2 44: 16 luuTieng 2 MB + 1 byte (sau giải mã) → LOI ({"loi":"LOI"})
- ✓ V2 45: 16 luuTieng tiếng thứ 11 (đã có 10 tệp) → LOI ({"loi":"LOI"})
- ✓ V2 46: 16 luuTieng ghi đè cùng id khi đã 10 tệp → được (không tính là thêm) ({"am_thanh":"tqd_tieng_d3a.caf","giay":3.7})
- ✓ V2 47: 17 xoaTieng { id } → da_xoa 1 ({"da_xoa":1})
- ✓ V2 49: 17 xoaTieng id "../x" → LOI ({"loi":"LOI"})
- ✓ V2 48: 17 xoaTieng {} → xoá 9 tệp tqd_tieng_*.caf còn lại ({"da_xoa":9})
- ✓ V2 58: 16 luuTieng tiếng cho 3 nhắc → tqd_tieng_d3n.caf ({"giay":3.7,"am_thanh":"tqd_tieng_d3n.caf"})
- ✓ V2 59: 4 schedule 3 nhắc cách 30 giây có sound (chưa có quyền: hộp hỏi quyền — treo được) ({"loi":{"message":"TREO_50S","code":null}})
- ✓ V2 60: 4 getPending → mảng ({"notifications":[]})
- ✓ V2 70: 19 dungPasskey tên miền lạ → LOI ({"loi":"LOI"})
- ✓ V2 71: 18 taoPasskey tên miền lạ → LOI ({"loi":"LOI"})
- ✓ V2 72: 19 dungPasskey khi máy chưa có khoá → từ chối, không quét ({"loi":"KHONG_HO_TRO"})
- ✓ V2 73: 18 taoPasskey lần đầu (hộp xin quyền Face ID — treo được) ({"loi":{"message":"TREO_50S","code":null}})
- ✓ V2 74: 18 taoPasskey sau khi cho quyền → credential ({"credential":{"type":"public-key","response":{"attestationObject":"o2NmbXRkbm9uZWdhdHRTdG10oGhhdXRoRGF0YVikGk8wasFW8y_n4uWWw0s_ui5d4qVkozW9)
- ✓ V2 75: 18 taoPasskey khi máy còn khoá của khách → DA_CO ({"loi":"DA_CO"})
- ✓ V2 76: 19 dungPasskey → assertion ({"assertion":{"clientExtensionResults":{},"authenticatorAttachment":"platform","response":{"authenticatorData":"Gk8wasFW8y_n4uWWw0s_ui5d4qVk)
- ✓ V2 ảnh từng lệnh khác nhau (băm) — màn xoá nhật ký mỗi lệnh ([])
- ✓ V2 11 nhật ký App không có token ({"dong":58583})
- ✓ C2 trang thu cau noi (711 s)
  · ket_qua_cau_noi.json: 52 lời gọi có kết quả
- Tổng: 2567 s · ĐẠT
