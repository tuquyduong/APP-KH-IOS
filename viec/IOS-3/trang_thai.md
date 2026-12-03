# IOS-3 — trạng thái

## Bước 1 — đối chiếu bản chụp (03.12 ~00:10 UTC)
- Nhánh: `viec/IOS-3` · `git status --short`: sạch.
- `git rev-parse --short HEAD FETCH_HEAD`: `eacce59` · `eacce59` (bằng nhau — không kéo).
- `git log --oneline -3`:
  - `eacce59 PHIEU: IOS-3`
  - `ace181b SO VIEC: IOS-2 xong (gop fe3105c), mo IOS-3 (Opus) — chu quan duyet 03.12 06:58`
  - `fe3105c Merge pull request #2 from tuquyduong/viec/IOS-2`

## Ghi chú người gác (bước 2)
- `git clone --depth 1 <APP-KH>` vào nháp bị chặn (GIT-LENH). Không lách: đọc APP-KH qua (a) gói web dựng bằng `bash ci/lay_goi_web.sh` (được phép, chỉ đọc),
  (b) agent đọc trang công khai raw.githubusercontent.com (như IOS-1).
