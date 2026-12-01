# IOS-2 — trạng thái

## Đối chiếu bản chụp (bước 1) — 01.12 12:05 (giờ máy)
- Nhánh: viec/IOS-2. Cây sạch. `git fetch origin viec/IOS-2` đạt.
- HEAD ba98ec6 · FETCH_HEAD ba98ec6 — bằng nhau, không kéo.
- `git log --oneline -3`:
  - ba98ec6 PHIEU: IOS-2
  - fc26504 SO VIEC: IOS-1 xong (gop 1ee98dd), mo IOS-2 (Opus) — chu quan duyet 01.12 19:14
  - 1ee98dd GOP: IOS-1 vao main (cong xanh, ra-soat vong 3 dat, mac luot 3 dat) — chu quan duyet 01.12 19:08
- Ghi chú giờ: đồng hồ máy chạy giờ UTC (01.12 ~12:05) — phiếu viết giờ Việt Nam (19:30 = 12:30 UTC). Các mục dưới ghi giờ máy (UTC).

## Máy Mac — lượt 1/6 — 01.12 ~13:40 UTC
Lý do: xong khối A + B (Swift) + C1 + D1 trên Linux (Node: thu_IOS2 26/27 — chỉ còn ca "bản Mac ĐẠT"; POS giả `/thu/*` thử bằng curl; gói web thật dựng
trên Linux: 40 tệp, mọi tên hợp luật, không CSP). Lượt này lần đầu dịch Swift mới + chạy véc-tơ Swift + C2 + D1. Giữ commit cục bộ trong lúc chờ (mac.yml huỷ lượt khi push).
