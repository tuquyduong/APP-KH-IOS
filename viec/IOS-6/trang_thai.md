# IOS-6 — trạng thái

## Bước 1 — đối chiếu bản chụp (09.12)
- Nhánh: `viec/IOS-6`. `git status --short`: sạch (không tệp đang sửa dở).
- `git fetch origin viec/IOS-6` → HEAD `47fbd6c` · FETCH_HEAD `47fbd6c` (bằng nhau — không kéo).
- `git log --oneline -3`:
```
47fbd6c PHIEU: IOS-6
355d718 IOS-5: trang_thai — Câu hỏi 5 (hết 3 vòng sửa), cổng cuối, báo cáo 7 mục, Bài học, HEAD ĐÃ KIỂM
a304c5c IOS-5 ra-soat 3: trang_thai — báo cáo soát vòng 3 chép nguyên, sửa vòng 3, Câu hỏi 3 bỏ phương án B, Câu hỏi 4 (src/api.js), Phát hiện 23–27
```
- Có commit `PHIEU: IOS-6` (47fbd6c) → mốc cổng tự động.
