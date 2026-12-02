# Máy Mac — IOS-2 lượt 9 (0c57683, gộp lần chạy 1 07:34 UTC + lần chạy 2 08:19 UTC — chủ quán duyệt 02.12)
Nguồn: lần 1 = `so_anh/luot9/tom_tat.md` (1475 s, HỎNG 1 bước) · lần 2 = `so_anh/luot9b/tom_tat.md` (2241 s, HỎNG 1 ca). Cùng commit 0c57683, không đổi code giữa hai lần.
Gộp bằng cách đọc từng dòng "- ✓ / - ✗" của hai tệp; ca nào cũng ĐẠT ít nhất một lần (46 ca, 0 ca chưa lần nào đạt).

## Ca hỏng ở một lần
- `chup trang_chu_390` (IOS-1): **hỏng lần 1** — 4 lần chụp / 40 s đều màn trắng 65 KB (luot9/trang_chu_390.png; WebContent của lần mở đầu khởi động chậm, iPhone ảo ì —
  chủ quán 02.12) · **đạt lần 2** (có nội dung ở lần chụp 2).
- `D 8a vào nền XA ngưỡng: ≤ 5 s sau khi mở gói thử`: **đạt lần 1** (vào nền 3,1 s) · **hỏng lần 2** (vào nền 5,6 s > ngưỡng dàn cảnh 5 s; điều kiện dàn cảnh của kịch bản,
  không phải khung — D8b–8d vẫn đạt lần 2: quay lại 27,6 s, kết tội 38,1 s = 10,5 s sau quay lại).

## Ca đạt cả hai lần
- IOS-1: npm ci · goi web · cap sync ios · cau hinh sau cap sync · xcodebuild · bat iPhone ao · cai App · mo App · mo lai App khi mat POS · chup mat_mang
- swift vec (86 đạt · 0 hỏng cả hai lần) · D chuan bi
- D 1a, 1b, 1c, 1d (lần 1 và lần 2: "nơi đặt gói đã nhận lời gọi goi.json — không mở lại")
- D 2a, 2b, 2c, 2d, 2e
- D 8b, 8c, 8d
- D 9a, 9b · D 11
- D 3 KY, THIEU, BAM, BAM có tải index.html, CAUNOI, CU, CU không tải tệp nào
- D 4a, 4b · D 6a, 6b · D 10
- D 5a, 5b, 5c (số ký khác nhau mỗi lần chạy: lần 1 1796197463 < 1796197470, lần 2 1796200541 < 1796200548)
- D 7 · C2 trang thu cau noi (16 lời gọi có kết quả cả hai lần)

- Tổng: gộp 2 lần chạy · ĐẠT
