# Checklist code — App iPhone (file luật)

## A. Mọi việc
- A1 Chỉ sửa tệp trong `## Phạm vi`; không sửa APP-KH / POS.
- A2 Bài thử mới đỏ trên gốc, xanh sau vá; đột biến tay ≥ 1 VS-… mỗi chỗ vá.
- A3 Không bí mật trong kho / log / báo cáo (bộ kiểm B1, B2).
- A4 Không `server.url`, không CapacitorHttp (C1, C2). appId `com.tuquyduong.app` (C3).
- A5 Khung chỉ làm đúng hàm trong hợp đồng cầu nối; mã lỗi đúng bảng.
- A6 Quyền máy chỉ xin khi khách bấm; câu Info.plist đúng nguyên văn (C4); không vị trí nền (C5).
- A7 Đẩy `[mac]` chỉ khi có khối cần thử trên Mac; đọc kết quả ở nhánh `ket-qua-mac`.
- A8 `npm test` xanh, `HEAD ĐÃ KIỂM`, `/ra-soat` trước khi báo xong.
