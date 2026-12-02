# Máy Mac — IOS-1 C1 (1b3310f, 02.12.2026 05:41 UTC)
- Xcode: Xcode 26.3 Build version 17C529 
- Node: v22.23.5
- ✓ npm ci (1 s)
- ✓ goi web (12 s)
- Gói web: ab973852aee0d93be492e25ae0b41ed9acc526bd · 1.8M · POS giả http://localhost:8790
- ✓ cap sync ios (1 s)
- ✓ cau hinh sau cap sync (0 s)
- iPhone ảo: iPhone 16e · iOS-26-2 (D29C2212-332C-43C6-9AD2-286FFED853EB)
- ✓ xcodebuild (80 s)
- ✓ bat iPhone ao (134 s)
- ✓ cai App (30 s)
- ✓ mo App (272 s)
  · trang_chu_390.png: có nội dung ở lần chụp 1
- ✓ chup trang_chu_390 (39 s)
- POS giả nhận 19 lời gọi /api
- ✓ mo lai App khi mat POS (2 s)
  · mat_mang.png: có nội dung ở lần chụp 2
- ✓ chup mat_mang (36 s)
## IOS-2
- ✓ swift vec (86 s)
  · Swift véc-tơ: 86 đạt · 0 hỏng
- Số gói gốc (www/goi_so.txt): 1796190124 · gói thử ký từ 1796190957
- ✓ D chuan bi (khoa thu, https thu, 15 goi thu) (27 s)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✓ D 1a lần đầu chạy gói gốc
- ✗ D 1b tải gói THỬ 1 nền (goi.json + tệp) (gói GOC)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✗ D 1c mở lại → gói THỬ 1, ma_goi_web = sha THỬ 1 (gói GOC)
- ✓ D 1d sau 15 giây vẫn THỬ 1 (không tải lại màn, không quay về)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU2 (2222222222222222222222222222222222222222)
- ✓ D 2a mở lại → chạy THỬ 2 (không gọi goiSanSang)
    · quay về sau 18 s kể từ lúc mở
- ✓ D 2b ~10 giây sau tự quay về THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 2c mở lại → THỬ 1
- ✓ D 2d không tải lại gói THỬ 2 (gói hỏng)
    · thư mục gói trên máy: 1111111111111111111111111111111111111111-1796190957 
- ✓ D 2e dọn gói: chỉ còn gói THỬ 1 (gói hỏng THỬ 2 đã xoá)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · gói báo từ lúc mở: NEN THU1 
    · nhật ký D8 (giây từ lúc mở gói NEN): vào nền 3.9 · quay lại 21.3 · hết giờ 31.8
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
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói KY (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 2 / số cũ): không nhận, vẫn THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói THIEU (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 2 / số cũ): không nhận, vẫn THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói BAM (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 2 / số cũ): không nhận, vẫn THỬ 1
- ✓ D 3 BAM: khung CÓ tải index.html (bị loại ở phép so băm, không ở cỡ)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói CAUNOI (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 2 / số cũ): không nhận, vẫn THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói CU (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 2 / số cũ): không nhận, vẫn THỬ 1
- ✓ D 3 CU: số 1 ≤ gói đang chạy → không tải tệp nào
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✓ D 4a dung: true → mở lại lần 1 về gói gốc
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✓ D 4b mở lại lần 2 vẫn gói gốc
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
    · mở App → gói CUA (8888888888888888888888888888888888888888)
- ✓ D 6a (chuẩn bị) chạy gói CUA
    · thử đổi gói: {"cua":"CUA","thu_dat":"/Users/runner/Library/Developer/CoreSimulator/Devices/D29C2212-332C-43C6-9AD2-286FFED853EB/data/Containers/Data/Application/9DA7C6CF-6A42-44BA-B3D9-413DC0E9A192/Library/NoCloud/ionic_built_snapshots/8888888888888888888888888888888888888888-1796190967/assets"}
- ✓ D 6b App web gọi setServerBasePath (WebView + tên lớp mã hoá): bị chặn, màn tải lại vẫn gói CUA (B5)
    · mở App → gói CUA (8888888888888888888888888888888888888888)
    · mở App → gói THU2B (2222222222222222222222222222222222222222)
- ✓ D 10 sha từng hỏng ký lại số mới → tải lại, chạy
    · mở App → gói CUA (8888888888888888888888888888888888888888)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 5a (chuẩn bị) chạy THỬ 1 ký lại (số 1796190969)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✓ D 5b bản App mới từ Store → chạy gói gốc
    · thư mục gói trên máy sau lần mở đầu của bản App mới: ''
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✓ D 5c goi.json ký trước gói gốc mới (số 1796190969 < 1796190976): không nhận, vẫn gốc (gốc mới thắng)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✓ D 7 địa chỉ http: → không tải gì, vẫn gói gốc (B3 chỉ https)
- ✓ C2 trang thu cau noi (154 s)
  · ket_qua_cau_noi.json: 16 lời gọi có kết quả
- Tổng: 1954 s · HỎNG
