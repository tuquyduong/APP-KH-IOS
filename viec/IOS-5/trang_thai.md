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

## Gốc trước khi sửa — `npm test` trên b852ae0 + phiếu: 22 đạt · 4 hỏng (đều có SẴN, không do việc này)
- `✗ B2 … .github/workflows/testflight.yml` — tệp chat viết (`.github/**` máy không sửa), xem `## Phát hiện` 1.
- `✗ T thu_IOS1 / thu_IOS2 / thu_IOS3` — cổng máy Mac (lượt 3–4 IOS-4 hỏng D 1c; ngoại lệ chat duyệt tay 05.12, viec/IOS-4/trang_thai.md:232).

## Người gác
- `npm view` / `npm install` trực tiếp bị chặn (NPM-LENH) → cài 3 gói bằng `bash ci/cai_capacitor.sh` (tep_bash_them; ci/** trong Phạm vi; phiếu cho đúng 3 gói).
