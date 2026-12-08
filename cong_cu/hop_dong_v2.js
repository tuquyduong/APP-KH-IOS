'use strict';
// Hợp đồng cầu nối v2 — máy đọc. CHÉP từ viec/IOS-5/phieu.md mục "Hợp đồng v2" (bản chốt theo thư App KH 07.12b). thiet_ke/HOP_DONG_CAU_NOI_IOS.md (chủ App KH,
// máy không sửa) chưa có khối máy đọc v2 — khi App KH gửi bản v2, thay danh sách này bằng khối đó. Một chỗ (K4) cho: kiem_tra_truoc_khi_giao.js (K-PLUGIN, K-TQD),
// cong_cu/thu_IOS2.js C1 (trang thử), cong_cu/thu_IOS5.js.
const GOI = [
  ['PushNotifications', 'checkPermissions'], ['PushNotifications', 'requestPermissions'], ['PushNotifications', 'register'], // 9a, 9
  ['TQDKhung', 'themTheVi'], // 11
  ['Filesystem', 'writeFile'], ['Share', 'share'], // 12 (phiếu: "App web xoá tệp tạm sau" — Filesystem.deleteFile CHƯA có trong bảng → Phát hiện IOS-5)
  ['TQDKhung', 'moCaiDat'], // 14
];
const NGHE = [['PushNotifications', 'registration'], ['PushNotifications', 'registrationError'], ['PushNotifications', 'pushNotificationActionPerformed']]; // 9, 10
const GOI_NPM = { PushNotifications: '@capacitor/push-notifications', Filesystem: '@capacitor/filesystem', Share: '@capacitor/share' };
module.exports = { CAU_NOI: 2, GOI, NGHE, CAP: GOI.concat(NGHE), GOI_NPM };
