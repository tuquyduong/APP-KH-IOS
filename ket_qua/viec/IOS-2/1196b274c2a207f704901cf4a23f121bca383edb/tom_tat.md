# Máy Mac — IOS-1 C1 (1196b27, 02.12.2026 00:20 UTC)
- Xcode: Xcode 26.3 Build version 17C529 
- Node: v22.23.5
- ✓ npm ci (3 s)
- ✓ goi web (29 s)
- Gói web: ab973852aee0d93be492e25ae0b41ed9acc526bd · 1.8M · POS giả http://localhost:8790
- ✓ cap sync ios (2 s)
- ✓ cau hinh sau cap sync (0 s)
- iPhone ảo: iPhone 16e · iOS-26-2 (D29C2212-332C-43C6-9AD2-286FFED853EB)
- ✓ xcodebuild (76 s)
- ✓ bat iPhone ao (123 s)
- ✓ cai App (44 s)
- ✓ mo App (13 s)
  · trang_chu_390.png: có nội dung ở lần chụp 1
- ✓ chup trang_chu_390 (25 s)
- POS giả nhận 13 lời gọi /api
- ✓ mo lai App khi mat POS (19 s)
  · mat_mang.png: có nội dung ở lần chụp 1
- ✓ chup mat_mang (9 s)
## IOS-2
- ✓ swift vec (88 s)
  · Swift véc-tơ: 64 đạt · 0 hỏng
- ✓ D chuan bi (khoa thu, https thu, 10 goi thu) (24 s)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✓ D 1a lần đầu chạy gói gốc
- ✓ D 1b tải gói THỬ 1 nền (goi.json + tệp)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 1c mở lại → gói THỬ 1, ma_goi_web = sha THỬ 1
- ✓ D 1d sau 15 giây vẫn THỬ 1 (không tải lại màn, không quay về)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU2 (2222222222222222222222222222222222222222)
- ✓ D 2a mở lại → chạy THỬ 2 (không gọi goiSanSang)
    · quay về sau 16 s kể từ lúc mở
- ✓ D 2b ~10 giây sau tự quay về THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 2c mở lại → THỬ 1
- ✓ D 2d không tải lại gói THỬ 2 (gói hỏng)
    · thư mục gói trên máy: 1111111111111111111111111111111111111111 
- ✓ D 2e dọn gói: chỉ còn gói THỬ 1 (gói hỏng THỬ 2 đã xoá)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · gói báo từ lúc mở tới 5 s sau khi quay lại: NEN 
- ✓ D 8a gói thử NEN đã chạy (đang thử)
- ✓ D 8b quay lại sau ~15 s ở nền: CHƯA bị kết tội ngay (chưa về THỬ 1 trong 5 s)
- ✓ D 8c ~10 s ở trước mặt (sau khi quay lại) mà không goiSanSang → về THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 9a khung NGẮT tải tệp lớn hơn co (nơi đặt gói thấy App bỏ giữa chừng)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 9b không nhận gói LON, vẫn THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói KY (sai chữ ký / thiếu tệp / sai băm / cau_noi 2): không nhận, vẫn THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói THIEU (sai chữ ký / thiếu tệp / sai băm / cau_noi 2): không nhận, vẫn THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói BAM (sai chữ ký / thiếu tệp / sai băm / cau_noi 2): không nhận, vẫn THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 3 gói CAUNOI (sai chữ ký / thiếu tệp / sai băm / cau_noi 2): không nhận, vẫn THỬ 1
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✓ D 4a dung: true → mở lại lần 1 về gói gốc
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✓ D 4b mở lại lần 2 vẫn gói gốc
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
    · mở App → gói CUA (8888888888888888888888888888888888888888)
- ✓ D 6a (chuẩn bị) chạy gói CUA
    · thử đổi gói: {"cua":"CUA","thu_dat":"/Users/runner/Library/Developer/CoreSimulator/Devices/D29C2212-332C-43C6-9AD2-286FFED853EB/data/Containers/Data/Application/A8FC29E5-4324-4254-82A6-D79DFC3530BA/Library/NoCloud/ionic_built_snapshots/8888888888888888888888888888888888888888/assets"}
- ✓ D 6b App web gọi setServerBasePath (WebView + tên lớp mã hoá): bị chặn, màn tải lại vẫn gói CUA (B5)
    · mở App → gói CUA (8888888888888888888888888888888888888888)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 5a (chuẩn bị) lại chạy THỬ 1
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✓ D 5b bản App mới từ Store → chạy gói gốc
    · thư mục gói trên máy sau lần mở đầu của bản App mới (gốc tải lại ngay theo goi.json — có thể đã có lại THỬ 1): ''
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 5c lần mở sau theo goi.json: tải lại THỬ 1 (gói tốt không bị kết tội — Câu hỏi IOS-3 về thứ tự)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✓ D 7 địa chỉ http: → không tải gì, vẫn gói gốc (B3 chỉ https)
- ✓ C2 trang thu cau noi (152 s)
  · ket_qua_cau_noi.json: 16 lời gọi có kết quả
- Tổng: 1486 s · ĐẠT
