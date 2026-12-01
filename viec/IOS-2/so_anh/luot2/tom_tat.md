# Máy Mac — IOS-1 C1 (6cc42ae, 01.12.2026 13:24 UTC)
- Xcode: Xcode 26.3 Build version 17C529 
- Node: v22.23.5
- ✓ npm ci (2 s)
- ✓ goi web (33 s)
- Gói web: ab973852aee0d93be492e25ae0b41ed9acc526bd · 1.8M · POS giả http://localhost:8790
- ✓ cap sync ios (1 s)
- ✓ cau hinh sau cap sync (0 s)
- iPhone ảo: iPhone 16e · iOS-26-2 (D29C2212-332C-43C6-9AD2-286FFED853EB)
- ✓ xcodebuild (64 s)
- ✓ bat iPhone ao (109 s)
- ✓ cai App (89 s)
- ✓ mo App (16 s)
  · trang_chu_390.png: có nội dung ở lần chụp 1
- ✓ chup trang_chu_390 (46 s)
- POS giả nhận 18 lời gọi /api
- ✓ mo lai App khi mat POS (2 s)
  · mat_mang.png: có nội dung ở lần chụp 1
- ✓ chup mat_mang (40 s)
## IOS-2
- ✓ swift vec (304 s)
  · Swift véc-tơ: 63 đạt · 0 hỏng
- ✓ C2 trang thu cau noi (181 s)
  · ket_qua_cau_noi.json: 16 lời gọi có kết quả
- ✓ D chuan bi (khoa thu, https thu, 7 goi thu) (15 s)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✓ D 1a lần đầu chạy gói gốc
- ✓ D 1b tải gói THỬ 1 nền (goi.json + tệp)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 1c mở lại → gói THỬ 1, ma_goi_web = sha THỬ 1
- ✓ D 1d sau 15 giây vẫn THỬ 1 (không tải lại màn, không quay về)
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
    · mở App → gói THU2 (2222222222222222222222222222222222222222)
- ✓ D 2a mở lại → chạy THỬ 2 (không gọi goiSanSang)
    · quay về sau 19 s kể từ lúc mở
- ✓ D 2b ~10 giây sau tự quay về THỬ 1
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 2c mở lại → THỬ 1
- ✓ D 2d không tải lại gói THỬ 2 (gói hỏng)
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
    · mở App → gói THU1 (1111111111111111111111111111111111111111)
- ✓ D 5a (chuẩn bị) lại chạy THỬ 1
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✓ D 5b bản App mới từ Store → chạy gói gốc
- Tổng: 1454 s · ĐẠT
