# Máy Mac — IOS-1 C1 (a4c940b, 25.12.2026 06:07 UTC) · phần: ca hai
- Xcode: Xcode 26.3 Build version 17C529 
- Node: v22.24.0
- ✓ npm ci (1 s)
- ✓ goi web (24 s)
- Gói web: ff075c06b61e0bf3b5f390c0044863cca6399754 · 2.6M · POS giả http://localhost:8790
- ✓ cap sync ios (0 s)
- ✓ cau hinh sau cap sync (0 s)
- iPhone ảo: iPhone 16e · iOS-26-2 (5C93EBEC-7E39-449D-9332-247DC56EA30E)
- ✓ xcodebuild (35 s)
- Gói Swift đã tải (SourcePackages/checkouts): capacitor-swift-pm ion-ios-geolocation 
- ✓ A4 không còn ion-ios-filesystem, packageClassList không FilesystemPlugin / SharePlugin
- ✓ bat iPhone ao (57 s)
- ✓ cai App (15 s)
- ✓ mo App (5 s)
  · trang_chu_390.png: có nội dung ở lần chụp 1
- ✓ chup trang_chu_390 (98 s)
- POS giả nhận 25 lời gọi /api
- ✓ mo lai App khi mat POS (1 s)
  · mat_mang.png: có nội dung ở lần chụp 1
- ✓ chup mat_mang (7 s)
## IOS-2
- ✓ swift vec (48 s)
  · Swift véc-tơ: 88 đạt · 0 hỏng
- Số gói gốc (www/goi_so.txt): 1798178885 · gói thử ký từ 1798179231
- ✓ D chuan bi (khoa thu, https thu, 17 goi thu) (19 s)
    · mở App → gói GOC (ff075c06b61e0bf3b5f390c0044863cca6399754)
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
    · quay về sau 26 s kể từ lúc mở
- ✓ D 2b ~10 giây sau tự quay về THỬ 1
  · d2_ve_thu1.png: có nội dung ở lần chụp 1
- ✓ D 2b2 màn CÓ NỘI DUNG sau khi quay về (ảnh > 1 MB, như chup IOS-1)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 2c mở lại → THỬ 1
- ✓ D 2d không tải lại gói THỬ 2 (gói hỏng)
    · thư mục gói trên máy: 1111111111111111111111111111111111111111-1798179231 
- ✓ D 2e dọn gói: chỉ còn gói THỬ 1 (gói hỏng THỬ 2 đã xoá)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · gói báo từ lúc mở: NEN THU1 
    · nhật ký D8 (giây từ lúc mở gói NEN): vào nền 1.7 · quay lại 19.2 · hết giờ 29.7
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
    · 11b: nơi đặt gói thấy App ngắt sau 15 s kể từ lúc App chạy
- ✓ D 11b goi.json nhả chậm ĐẦU trả lời: khung NGẮT trong ≤ 30 s kể từ lúc App chạy (hạn tổng 15 s)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 11c sau khi ngắt, App vẫn chạy THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói KY (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 4 / số cũ): không nhận, vẫn THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói THIEU (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 4 / số cũ): không nhận, vẫn THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói BAM (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 4 / số cũ): không nhận, vẫn THỬ 1
- ✓ D 3 BAM: khung CÓ tải index.html (bị loại ở phép so băm, không ở cỡ)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói CAUNOI (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 4 / số cũ): không nhận, vẫn THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói CU (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 4 / số cũ): không nhận, vẫn THỬ 1
- ✓ D 3 CU: số 1 ≤ gói đang chạy → không tải tệp nào
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói GOC (ff075c06b61e0bf3b5f390c0044863cca6399754)
- ✓ D 4a dung: true → mở lại lần 1 về gói gốc
    · mở App → gói GOC (ff075c06b61e0bf3b5f390c0044863cca6399754)
- ✓ D 4b mở lại lần 2 vẫn gói gốc
    · mở App → gói GOC (ff075c06b61e0bf3b5f390c0044863cca6399754)
    · mở App → gói CUA (8888888888888888888888888888888888888888)
- ✓ D 6a (chuẩn bị) chạy gói CUA
    · thử đổi gói: {"cua":"CUA","thu_dat":"/Users/runner/Library/Developer/CoreSimulator/Devices/5C93EBEC-7E39-449D-9332-247DC56EA30E/data/Containers/Data/Application/7234F50B-802B-4759-BD39-9C70D689B132/Library/NoCloud/ionic_built_snapshots/8888888888888888888888888888888888888888-1798179241/assets"}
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
- ✓ D 5a (chuẩn bị) chạy THỬ 1 ký lại (số 1798179243)
    · mở App → gói GOC (ff075c06b61e0bf3b5f390c0044863cca6399754)
- ✓ D 5b bản App mới từ Store → chạy gói gốc
    · thư mục gói trên máy sau lần mở đầu của bản App mới: ''
    · mở App → gói GOC (ff075c06b61e0bf3b5f390c0044863cca6399754)
- ✓ D 5c goi.json ký trước gói gốc mới (số 1798179243 < 1798179250): không nhận, vẫn gốc (gốc mới thắng)
    · mở App → gói GOC (ff075c06b61e0bf3b5f390c0044863cca6399754)
    · mở App → gói GOC (ff075c06b61e0bf3b5f390c0044863cca6399754)
- ✓ D 7 địa chỉ http: → không tải gì, vẫn gói gốc (B3 chỉ https)
    · gói không báo: 3 dòng dau chặn · lời gọi goiSanSang bị chặn: 3
- ✓ D C1 gói không báo (THU2, NEN, TAT) chặn goiSanSang của chính App web
- ✓ V2 30b bảng Chia sẻ đã hiện (nhật ký khung: 1 dòng)
  · tệp tạm lúc bảng Chia sẻ mở: 'tuquyduong-du-lieu-thu.json '
  · tệp tạm sau khi tắt + mở lại App: '' (khung xoá lúc mở)
  · tệp thử: t5.m4a estimated duration: 3.924082 sec · t40.m4a estimated duration: 40.000000 sec
  · afinfo tqd_tieng_d3a.caf: File type ID: caff Data format: 1 ch, 22050 Hz, Int16 estimated duration: 3.924082 sec 
- ✓ V3 40b tệp caf có trong Library/Sounds, afinfo đọc được (Linear PCM, 3.924082 giây ≤ 29)
- ✓ V3 41b tệp 40 giây → caf CẮT còn 29.000000 giây (≤ 29)
  · E3 thời gian luuTieng tệp 40 giây (đổi 29 giây): 13 ms (phải < 5000 — App hẹn 20 giây)
  · V3 61 MediaRecorder: "tt":{"isSecureContext":true,"mr":"function","mp4":true,"gum":"function","ac":"running","mime":"audio/mp4; codecs=mp4a.40.2","co":30738,"ftyp":"ftyp","moof":true,"ms_luu":11}
- ✓ V3 61b tiếng MediaRecorder của WebKit → caf 4.969342 giây (≈ 5)
  · E3 thời gian luuTieng tệp MediaRecorder ~5 giây: 11 ms
  · nhật ký khung: dự phòng AVAssetReader 0 lần
- ✓ V3 icloud 3 tệp tiếng mang cờ không sao lưu (xattr com.apple.metadata:com_apple_backup_excludeItem)
- ✓ V3 16 không sót tệp tạm (tmp/tqd_tieng_tam_*) / tệp dở trong Library/Sounds
- ✓ V3 icloud46 tệp ghi đè cùng id (replaceItemAt) vẫn mang cờ không sao lưu
  · Library/Sounds sau xoaTieng({}): 'khac.caf tqd_tieng_x.aiff '
- ✓ V3 17 xoaTieng({}) xoá hết tqd_tieng_*.caf, giữ tệp khác
- ✓ V3 tam mở App dọn tệp tạm đổi tiếng sót (tmp/tqd_tieng_tam_*)
  · V3 4 CHƯA KIỂM: iPhone ảo chưa có quyền nhắc (quyền lúc đầu: 'prompt'; hộp hỏi quyền không bấm được) — getPending thấy 0/3
- ✓ V2 1: 1 thongTin cau_noi 3 ({"ma_goi_web":"ff075c06b61e0bf3b5f390c0044863cca6399754","phien_ban_app":"1.0.0","cau_noi":3})
- ✓ V2 2: 2 goiSanSang trả ({})
- ✓ V2 3: 2 goiSanSang lần 2 trả ({})
- ✓ V2 4: 3 LocalNotifications.checkPermissions → display ({"display":"prompt"})
- ✓ V2 5: 3 getPending → mảng ({"notifications":[]})
- ✓ V2 6: 3 schedule khi chưa có quyền (hộp hỏi quyền — treo được) ({"loi":{"message":"TREO_50S","code":null}})
- ✓ V2 7: 3 cancel trả (null)
- ✓ V2 8: 5 Geolocation.checkPermissions → location ({"location":"prompt","coarseLocation":"prompt"})
- ✓ V2 9: 5 sau khi cho quyền → granted ({"location":"granted","coarseLocation":"granted"})
- ✓ V2 10: 5 requestPermissions → granted ({"location":"granted","coarseLocation":"granted"})
- ✓ V2 11: 5 getCurrentPosition → đúng toạ độ đặt ({"coords":{"altitude":0,"longitude":105.8542,"heading":null,"speed":-1,"magneticHeading":null,"altitudeAccuracy":-1,"course":null,"trueHeadi)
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
- ✓ V2 40: 16 luuTieng tiếng ~5 giây → tqd_tieng_d3a.caf, 0 < giay ≤ 29 ({"am_thanh":"tqd_tieng_d3a.caf","giay":3.9})
- ✓ V2 41: 16 luuTieng tệp 40 giây → cắt: 28 ≤ giay ≤ 29 ({"am_thanh":"tqd_tieng_d3b.caf","giay":29})
- ✓ V2 61: 16 luuTieng tiếng MediaRecorder CỦA WebKit ~5 giây (mp4 phân mảnh) → tqd_tieng_d3w.caf, 4 ≤ giay ≤ 6 ({"am_thanh":"tqd_tieng_d3w.caf","giay":5,"tt":{"isSecureContext":true,"mr":"function","mp4":true,"gum":"function","ac":"running","mime":"aud)
- ✓ V2 42: 16 luuTieng id "../x" → LOI ({"loi":"LOI"})
- ✓ V2 43: 16 luuTieng dữ liệu không phải âm thanh → KHONG_HO_TRO ({"loi":"KHONG_HO_TRO"})
- ✓ V2 44: 16 luuTieng 2 MB + 1 byte (sau giải mã) → LOI ({"loi":"LOI"})
- ✓ V2 45: 16 luuTieng tiếng thứ 11 (đã có 10 tệp) → LOI ({"loi":"LOI"})
- ✓ V2 46: 16 luuTieng ghi đè cùng id khi đã 10 tệp → được (không tính là thêm) ({"giay":3.9,"am_thanh":"tqd_tieng_d3a.caf"})
- ✓ V2 47: 17 xoaTieng { id } → da_xoa 1 ({"da_xoa":1})
- ✓ V2 49: 17 xoaTieng id "../x" → LOI ({"loi":"LOI"})
- ✓ V2 48: 17 xoaTieng {} → xoá 9 tệp tqd_tieng_*.caf còn lại ({"da_xoa":9})
- ✓ V2 58: 16 luuTieng tiếng cho 3 nhắc → tqd_tieng_d3n.caf ({"am_thanh":"tqd_tieng_d3n.caf","giay":3.9})
- ✓ V2 59: 4 schedule 3 nhắc cách 30 giây có sound (chưa có quyền: hộp hỏi quyền — treo được) ({"loi":{"message":"TREO_50S","code":null}})
- ✓ V2 60: 4 getPending → mảng ({"notifications":[]})
- ✓ V2 ảnh từng lệnh khác nhau (băm) — màn xoá nhật ký mỗi lệnh ([])
- ✓ V2 11 nhật ký App không có token ({"dong":64212})
- ✓ C2 trang thu cau noi (420 s)
  · ket_qua_cau_noi.json: 43 lời gọi có kết quả
## IOS-3 bản nộp + ảnh App Store
- ✓ C3 ban nop khong ky + kiem (dat) + 6 ban hong (101 s)
    · CFBundleVersion 1 · CFBundleShortVersionString 1.0.0
    · TQDGoiDiaChi https://goi.tuquyduong.com/goi.json
    · xcprivacy:
    · ./Frameworks/Capacitor.framework/PrivacyInfo.xcprivacy
    · ./Frameworks/Cordova.framework/PrivacyInfo.xcprivacy
    · ./PrivacyInfo.xcprivacy
    · loại dữ liệu PrivacyInfo:
    · NSPrivacyCollectedDataTypeDeviceID
    · NSPrivacyCollectedDataTypeLinked
    · NSPrivacyCollectedDataTypeName
    · NSPrivacyCollectedDataTypeOtherDataTypes
    · NSPrivacyCollectedDataTypeOtherFinancialInfo
    · NSPrivacyCollectedDataTypeOtherUserContent
    · NSPrivacyCollectedDataTypePhoneNumber
    · NSPrivacyCollectedDataTypePhysicalAddress
    · NSPrivacyCollectedDataTypePreciseLocation
    · NSPrivacyCollectedDataTypePurchaseHistory
    · NSPrivacyCollectedDataTypePurposeAppFunctionality
    · NSPrivacyCollectedDataTypePurposes
    · NSPrivacyCollectedDataTypeTracking
    · NSPrivacyCollectedDataTypeUserID
- iPhone ảo ảnh 1206x2622: iPhone 17 Pro · iOS-26-2 (364BE462-64FB-4DF8-8207-68405537E436) · bật 53 s
    · 1206x2622/1_trang_chu.png: 1599106 byte · POS giả nhận 33 lời gọi
- ✓ N ảnh 1206x2622 1_trang_chu (/trangchu)
    · 1206x2622/2_menu.png: 737694 byte · POS giả nhận 25 lời gọi
- ✓ N ảnh 1206x2622 2_menu (/menu)
    · 1206x2622/3_mon.png: 612503 byte · POS giả nhận 19 lời gọi
- ✓ N ảnh 1206x2622 3_mon (/mon/tra-pho-nhi-minh-muc)
    · 1206x2622/4_trac_nghiem.png: 752612 byte · POS giả nhận 25 lời gọi
- ✓ N ảnh 1206x2622 4_trac_nghiem (/trangchu → bấm "Xem kết")
    · 1206x2622/5_ke_hoach.png: 952788 byte · POS giả nhận 23 lời gọi
- ✓ N ảnh 1206x2622 5_ke_hoach (/kehoach)
    · 1206x2622/6_tai_khoan.png: 467011 byte · POS giả nhận 19 lời gọi
- ✓ N ảnh 1206x2622 6_tai_khoan (/mathanhvien)
- iPhone ảo ảnh 1320x2868: iPhone 17 Pro Max · iOS-26-2 (8840226A-4221-483F-B96E-15FE0783427E) · bật 53 s
    · 1320x2868/1_trang_chu.png: 1709478 byte · POS giả nhận 33 lời gọi
- ✓ N ảnh 1320x2868 1_trang_chu (/trangchu)
    · 1320x2868/2_menu.png: 783523 byte · POS giả nhận 25 lời gọi
- ✓ N ảnh 1320x2868 2_menu (/menu)
    · 1320x2868/3_mon.png: 673041 byte · POS giả nhận 19 lời gọi
- ✓ N ảnh 1320x2868 3_mon (/mon/tra-pho-nhi-minh-muc)
    · 1320x2868/4_trac_nghiem.png: 812038 byte · POS giả nhận 25 lời gọi
- ✓ N ảnh 1320x2868 4_trac_nghiem (/trangchu → bấm "Xem kết")
    · 1320x2868/5_ke_hoach.png: 1018364 byte · POS giả nhận 23 lời gọi
- ✓ N ảnh 1320x2868 5_ke_hoach (/kehoach)
    · 1320x2868/6_tai_khoan.png: 491504 byte · POS giả nhận 19 lời gọi
- ✓ N ảnh 1320x2868 6_tai_khoan (/mathanhvien)
- Tổng: 2275 s · ĐẠT
