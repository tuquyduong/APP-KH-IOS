# Máy Mac — IOS-1 C1 (de50d56, 02.12.2026 04:50 UTC)
- Xcode: Xcode 26.3 Build version 17C529 
- Node: v22.23.5
- ✓ npm ci (4 s)
- ✓ goi web (17 s)
- Gói web: ab973852aee0d93be492e25ae0b41ed9acc526bd · 1.8M · POS giả http://localhost:8790
- ✓ cap sync ios (0 s)
- ✓ cau hinh sau cap sync (0 s)
- iPhone ảo: iPhone 16e · iOS-26-2 (BE90A0DD-4E58-45F4-8BB6-C93A3D1E28AF)
- ✓ xcodebuild (52 s)
- ✓ bat iPhone ao (97 s)
- ✓ cai App (44 s)
- ✓ mo App (38 s)
  · trang_chu_390.png: có nội dung ở lần chụp 1
- ✓ chup trang_chu_390 (55 s)
- POS giả nhận 19 lời gọi /api
- ✓ mo lai App khi mat POS (3 s)
  · mat_mang.png: có nội dung ở lần chụp 1
- ✓ chup mat_mang (18 s)
## IOS-2
- ✓ swift vec (129 s)
  · Swift véc-tơ: 86 đạt · 0 hỏng
- Số gói gốc (www/goi_so.txt): 1796187061 · gói thử ký từ 1796187645
- ✓ D chuan bi (khoa thu, https thu, 15 goi thu) (55 s)
    · mở App → gói KHONG_BAO ()
- ✗ D 1a lần đầu chạy gói gốc (gói KHONG_BAO)
- ✗ D 1b tải gói THỬ 1 nền (goi.json + tệp) (gói KHONG_BAO)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✗ D 1c mở lại → gói THỬ 1, ma_goi_web = sha THỬ 1 (gói GOC)
- ✓ D 1d sau 15 giây vẫn THỬ 1 (không tải lại màn, không quay về)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU2 (2222222222222222222222222222222222222222)
- ✓ D 2a mở lại → chạy THỬ 2 (không gọi goiSanSang)
    · quay về sau 23 s kể từ lúc mở
- ✓ D 2b ~10 giây sau tự quay về THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 2c mở lại → THỬ 1
- ✓ D 2d không tải lại gói THỬ 2 (gói hỏng)
    · thư mục gói trên máy: 1111111111111111111111111111111111111111-1796187645 
- ✓ D 2e dọn gói: chỉ còn gói THỬ 1 (gói hỏng THỬ 2 đã xoá)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · gói báo từ lúc mở: NEN THU1 
    · nhật ký D8 (giây từ lúc mở gói NEN): vào nền -1 · quay lại -1 · hết giờ 10.7
- ✗ D 8a vào nền XA ngưỡng: ≤ 5 s sau khi mở gói thử (gói THU1)
- ✗ D 8b ở nền ≥ 10 s (hẹn 10 s cũ đã quá hạn khi còn ở nền), nhật ký có 'quay lại' (gói THU1)
- ✗ D 8c kết tội ≥ 9,5 s SAU khi quay lại (không kết tội ngay) (gói THU1)
- ✓ D 8d rồi về THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 9a khung NGẮT tải tệp lớn hơn co (nơi đặt gói thấy App bỏ giữa chừng)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 9b không nhận gói LON, vẫn THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✗ D 11 goi.json nhả chậm: khung NGẮT trong ~15 s (App còn mở) (gói THU1)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói KY (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 2 / số cũ): không nhận, vẫn THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói THIEU (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 2 / số cũ): không nhận, vẫn THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói BAM (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 2 / số cũ): không nhận, vẫn THỬ 1
- ✗ D 3 BAM: khung CÓ tải index.html (bị loại ở phép so băm, không ở cỡ) (gói THU1)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói CAUNOI (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 2 / số cũ): không nhận, vẫn THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói CU (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 2 / số cũ): không nhận, vẫn THỬ 1
- ✓ D 3 CU: số 1 ≤ gói đang chạy → không tải tệp nào
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✗ D 4a dung: true → mở lại lần 1 về gói gốc (gói THU1)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✗ D 4b mở lại lần 2 vẫn gói gốc (gói THU1)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✗ D 6a (chuẩn bị) chạy gói CUA (gói THU1)
    · thử đổi gói: 
- ✗ D 6b App web gọi setServerBasePath (WebView + tên lớp mã hoá): bị chặn, màn tải lại vẫn gói CUA (B5) (gói THU1)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✗ D 10 sha từng hỏng ký lại số mới → tải lại, chạy (gói THU1)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 5a (chuẩn bị) chạy THỬ 1 ký lại (số 1796187657)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✓ D 5b bản App mới từ Store → chạy gói gốc
    · thư mục gói trên máy sau lần mở đầu của bản App mới: ''
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✓ D 5c goi.json ký trước gói gốc mới (số 1796187657 < 1796187664): không nhận, vẫn gốc (gốc mới thắng)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✓ D 7 địa chỉ http: → không tải gì, vẫn gói gốc (B3 chỉ https)
- ✓ C2 trang thu cau noi (145 s)
  · ket_qua_cau_noi.json: 16 lời gọi có kết quả
- Tổng: 1792 s · HỎNG
