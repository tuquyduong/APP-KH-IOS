'use strict';
// Hợp đồng cầu nối v2 — máy đọc. CHÉP từ viec/IOS-5/phieu.md mục "Hợp đồng v2" (bản chốt theo thư App KH 07.12b), sửa theo viec/IOS-6/phieu.md
// (câu 3 = C': hàm 12 do khung tự làm TQDKhung.luuTep, bỏ gói Filesystem / Share; + hàm 15 TQDKhung.xinDanhGia). thiet_ke/HOP_DONG_CAU_NOI_IOS.md (chủ App KH,
// máy không sửa) chưa có khối máy đọc v2 — khi App KH gửi bản v2, thay danh sách này bằng khối đó. Một chỗ (K4) cho: kiem_tra_truoc_khi_giao.js (K-PLUGIN, K-TQD),
// cong_cu/thu_IOS2.js C1 (trang thử), cong_cu/thu_IOS5.js, cong_cu/thu_IOS6.js.
const GOI = [
  ['PushNotifications', 'checkPermissions'], ['PushNotifications', 'requestPermissions'], ['PushNotifications', 'register'], // 9a, 9
  ['TQDKhung', 'themTheVi'], // 11
  ['TQDKhung', 'luuTep'], // 12 (IOS-6: khung ghi tmp/tqd_chia_se, mở bảng Chia sẻ, tự xoá tệp tạm)
  ['TQDKhung', 'moCaiDat'], // 14
  ['TQDKhung', 'xinDanhGia'], // 15 (IOS-6)
];
const NGHE = [['PushNotifications', 'registration'], ['PushNotifications', 'registrationError'], ['PushNotifications', 'pushNotificationActionPerformed']]; // 9, 10
const GOI_NPM = { PushNotifications: '@capacitor/push-notifications' };
// IOS-9: khung nhận tới cau_noi 4 (FACEID-1; IOS-9: 3) — hàm v3 (16 luuTieng, 17 xoaTieng) nằm trong khối máy đọc của thiet_ke/HOP_DONG_CAU_NOI_IOS.md ("tu_ban": 3), v4 (18 taoPasskey, 19 dungPasskey — "tu_ban": 4), không chép lại ở đây.
module.exports = { CAU_NOI: 4, GOI, NGHE, CAP: GOI.concat(NGHE), GOI_NPM };
