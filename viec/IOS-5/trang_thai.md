# IOS-5 — trạng thái

## Bước 1 — đối chiếu bản chụp (08.12)
- Nhánh: `viec/IOS-5`. `git status --short`: sạch.
- `git fetch origin viec/IOS-5` → HEAD `c67171c` · FETCH_HEAD `c67171c` (bằng nhau — không kéo).
- `git log --oneline -3`:
  ```
  c67171c IOS-5: phiếu — gốc b852ae0
  f2eda7d IOS-5: phiếu khung cầu nối v2 (thông báo, thẻ Ví, lưu tệp, mở Cài đặt)
  b852ae0 Merge pull request #4 from tuquyduong/viec/IOS-4
  ```
- Mốc phiếu: commit `PHIEU`/phiếu `f2eda7d` (cha `b852ae0` = main gốc của phiếu).

## Câu hỏi 1 — 08.12 (KHÔNG chặn code; chặn bước cổng `tinh` / `chay` cuối việc)
**Lời thường:** skill bước 1.4 đòi một commit tên đúng `PHIEU: IOS-5` trong lịch sử. Nhánh này có hai commit phiếu nhưng tên là
`f2eda7d IOS-5: phiếu khung cầu nối v2 …` và `c67171c IOS-5: phiếu — gốc b852ae0` → `git log --grep="^PHIEU: IOS-5"` rỗng. Hệ quả:
cổng `tu_chay/cong.js` (A7, dòng 121–127) sẽ báo "phiếu đổi ở commit không phải PHIEU", và `/ra-soat` không tìm được mốc tự động.
Máy KHÔNG sửa phiếu, KHÔNG viết lại lịch sử. Phiếu có đủ, HEAD = origin (không phải bản chụp cũ) → máy làm tiếp phần code.
**Đề xuất:** máy chạy cổng với mốc ghi tay `b852ae0` (cha phiếu, chính phiếu ghi "gốc b852ae0"); chủ quán / chat xác nhận cách này, hoặc chọn cách khác
(vd lần sau đặt tên commit phiếu `PHIEU: <MÃ>`). Dòng ✗ A7 của cổng do tên commit phiếu sẽ chép nguyên vào báo cáo.

## Gốc trước khi sửa — `npm test` trên b852ae0 + phiếu: 22 đạt · 4 hỏng (đều có SẴN, không do việc này)
- `✗ B2 … .github/workflows/testflight.yml` — tệp chat viết (`.github/**` máy không sửa), xem `## Phát hiện` 1.
- `✗ T thu_IOS1 / thu_IOS2 / thu_IOS3` — cổng máy Mac (lượt 3–4 IOS-4 hỏng D 1c; ngoại lệ chat duyệt tay 05.12, viec/IOS-4/trang_thai.md:232).

## Người gác
- `npm view` / `npm install` trực tiếp bị chặn (NPM-LENH) → cài 3 gói bằng `bash ci/cai_capacitor.sh` (tep_bash_them; ci/** trong Phạm vi; phiếu cho đúng 3 gói).
