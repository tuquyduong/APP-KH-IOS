# Máy Mac — IOS-1 C1 (684944c, 01.12.2026 12:37 UTC)
- Xcode: Xcode 26.3 Build version 17C529 
- Node: v22.23.5
- ✓ npm ci (2 s)
- ✓ goi web (16 s)
- Gói web: ab973852aee0d93be492e25ae0b41ed9acc526bd · 1.8M · POS giả http://localhost:8790
- ✓ cap sync ios (1 s)
- ✓ cau hinh sau cap sync (0 s)
- iPhone ảo: iPhone 16e · iOS-26-2 (D29C2212-332C-43C6-9AD2-286FFED853EB)
- ✓ xcodebuild (57 s)
- ✓ bat iPhone ao (92 s)
- ✓ cai App (65 s)
- ✓ mo App (7 s)
  · trang_chu_390.png: có nội dung ở lần chụp 1
- ✓ chup trang_chu_390 (13 s)
- POS giả nhận 13 lời gọi /api
- ✓ mo lai App khi mat POS (48 s)
  · mat_mang.png: có nội dung ở lần chụp 1
- ✓ chup mat_mang (6 s)
## IOS-2
- ✓ swift vec (71 s)
  · Swift véc-tơ: 63 đạt · 0 hỏng
- ✓ C2 trang thu cau noi (209 s)
  · ket_qua_cau_noi.json: 16 lời gọi có kết quả
- ✓ D chuan bi (khoa thu, https thu, 7 goi thu) (11 s)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✓ D 1a lần đầu chạy gói gốc
- ✗ D 1b tải gói THỬ 1 nền (goi.json + tệp) (gói GOC)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✗ D 1c mở lại → gói THỬ 1, ma_goi_web = sha THỬ 1 (gói GOC)
- ✓ D 1d sau 15 giây vẫn THỬ 1 (không tải lại màn, không quay về)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✗ D 2a mở lại → chạy THỬ 2 (không gọi goiSanSang) (gói GOC)
    · quay về sau 37 s kể từ lúc mở
- ✗ D 2b ~10 giây sau tự quay về THỬ 1 (gói KHONG_BAO)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✗ D 2c mở lại → THỬ 1 (gói GOC)
- ✓ D 2d không tải lại gói THỬ 2 (gói hỏng)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✗ D 3 gói KY (sai chữ ký / thiếu tệp / sai băm / cau_noi 2): không nhận, vẫn THỬ 1 (gói GOC)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✗ D 3 gói THIEU (sai chữ ký / thiếu tệp / sai băm / cau_noi 2): không nhận, vẫn THỬ 1 (gói GOC)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✗ D 3 gói BAM (sai chữ ký / thiếu tệp / sai băm / cau_noi 2): không nhận, vẫn THỬ 1 (gói GOC)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✗ D 3 gói CAUNOI (sai chữ ký / thiếu tệp / sai băm / cau_noi 2): không nhận, vẫn THỬ 1 (gói GOC)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✓ D 4a dung: true → mở lại lần 1 về gói gốc
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✓ D 4b mở lại lần 2 vẫn gói gốc
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✗ D 5a (chuẩn bị) lại chạy THỬ 1 (gói GOC)
    · mở App → gói GOC (ab973852aee0d93be492e25ae0b41ed9acc526bd)
- ✓ D 5b bản App mới từ Store → chạy gói gốc
- Tổng: 1076 s · HỎNG
