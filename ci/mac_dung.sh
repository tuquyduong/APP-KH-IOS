#!/usr/bin/env bash
# ci/mac_dung.sh <thư_mục_kết_quả> — IOS-1 C1 + IOS-2 (véc-tơ Swift, C2 trang thử cầu nối, D1 tự cập nhật). Chạy trên macos-15 của .github/workflows/mac.yml: KHÔNG bí mật, KHÔNG ký.
# npm ci → POS giả (cong_cu/pos_gia.js) → gói web (ci/lay_goi_web.sh --pos-gia) → cap sync ios → xcodebuild iPhone ảo (không ký)
# → bật iPhone ảo → cài + mở App → chụp trang_chu_390.png → dừng POS giả → mở lại App → chụp mat_mang.png. Ghi tom_tat.md. Bước nào hỏng → thoát ≠ 0.
# FACEID-3: "[mac] quet" = dựng + CHỈ phần Face ID (ngắn, để thử trước khi chạy lượt goi đủ; không tính là lượt ĐẠT cho cổng — thiếu ca bắt buộc).
# IOS-3: chọn PHẦN theo dòng đầu commit (máy Mac ~45 phút / lượt): "[mac] goi" = IOS-1 + tự cập nhật (IOS-2 + IOS-3 A1/A2/A4) · "[mac] nop" = IOS-1 (chỉ dựng) +
# bản nộp + ảnh App Store (ci/mac_nop.sh, IOS-3 C3/E) · không chữ nào → cả hai. Cổng (cong_cu/cong_mac.js) gộp các lần chạy cùng băm tệp.
set -uo pipefail
[ -n "${1:-}" ] || { echo "✗ thiếu thư mục kết quả"; exit 1; }
KQ=$(mkdir -p "$1" && cd "$1" && pwd)
cd "$(dirname "$0")/.."
CONG=8790; POS="http://localhost:$CONG"; APP_ID=com.tuquyduong.app; DD="$PWD/build_mac"
TT="$KQ/tom_tat.md"; HONG=0; BAT=$(date +%s)
DONG=$(git log -1 --format=%s); PHAN="ca hai"; case "$DONG" in *"[mac] goi"*) PHAN=goi;; *"[mac] nop"*) PHAN=nop;; *"[mac] quet"*) PHAN=quet;; esac
echo "# Máy Mac — IOS-1 C1 ($(git rev-parse --short HEAD), $(date -u '+%d.%m.%Y %H:%M UTC')) · phần: $PHAN" > "$TT"
ghi() { echo "$1" | tee -a "$TT"; }
buoc() { # buoc "<tên>" <lệnh…> — chạy, ghi ✓ / ✗ + số giây; hỏng thì đánh dấu.
  local ten=$1; shift; local t0; t0=$(date +%s)
  if "$@" > "$KQ/buoc_${ten// /_}.log" 2>&1; then ghi "- ✓ $ten ($(( $(date +%s) - t0 )) s)"; return 0; fi
  ghi "- ✗ $ten ($(( $(date +%s) - t0 )) s) — log: buoc_${ten// /_}.log"; tail -25 "$KQ/buoc_${ten// /_}.log"; HONG=1; return 1
}
ghi "- Xcode: $(xcodebuild -version | tr '\n' ' ')"
ghi "- Node: $(node -v)"

buoc "npm ci" npm ci --no-audit --no-fund || { ghi "DỪNG"; exit 1; }
node cong_cu/pos_gia.js "$CONG" > "$KQ/pos_gia.log" 2>&1 & POS_PID=$!
trap 'kill $POS_PID 2>/dev/null; true' EXIT
buoc "goi web" bash ci/lay_goi_web.sh www --pos-gia "$POS" || { ghi "DỪNG"; exit 1; }
ghi "- Gói web: $(cat www/goi_web.txt) · $(du -sh www | cut -f1) · POS giả $POS"
buoc "cap sync ios" npx cap sync ios || { ghi "DỪNG"; exit 1; }
# Cấu hình THẬT mà App đọc (cap sync sinh) — không server.url, không CapacitorHttp; gói có goi_web.txt + goi_so.txt là số (thiếu → khung coi số gốc = 0)
khong_server_url() { [ -f ios/App/App/public/goi_web.txt ] && grep -Eq '^[1-9][0-9]*$' ios/App/App/public/goi_so.txt && node -e '
  const c = require(process.argv[1]); const h = (c.plugins || {}).CapacitorHttp || {};
  process.exit((c.server && c.server.url) || h.enabled || c.appId !== "com.tuquyduong.app" ? 1 : 0)' "$PWD/ios/App/App/capacitor.config.json"; }
buoc "cau hinh sau cap sync" khong_server_url || { ghi "DỪNG"; exit 1; }

# iPhone ảo: ưu tiên iPhone 16e (390×844 điểm — khớp cỡ so ảnh), rồi iPhone 16, rồi iPhone mới nhất có sẵn.
xcrun simctl list devices available -j > "$KQ/may_ao.json"
read -r UDID TEN < <(node -e '
  const j = require(process.argv[1]); const ds = [];
  for (const [rt, l] of Object.entries(j.devices)) if (/iOS/.test(rt)) for (const d of l) if (/^iPhone/.test(d.name)) ds.push({ ...d, rt });
  ds.sort((a, b) => a.rt.localeCompare(b.rt, undefined, { numeric: true }));
  const d = ["iPhone 16e", "iPhone 16"].map((n) => ds.filter((x) => x.name === n).pop()).find(Boolean) || ds.pop();
  if (d) console.log(d.udid, d.name + " · " + d.rt.split(".").pop());' "$KQ/may_ao.json")
[ -n "${UDID:-}" ] || { ghi "- ✗ không tìm thấy iPhone ảo"; exit 1; }
ghi "- iPhone ảo: $TEN ($UDID)"

buoc "xcodebuild" xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Debug -sdk iphonesimulator \
  -destination "id=$UDID" -derivedDataPath "$DD" CODE_SIGNING_ALLOWED=NO build || { ghi "DỪNG"; exit 1; }
APP="$DD/Build/Products/Debug-iphonesimulator/App.app"
# IOS-6 A1/A4: gói Swift Xcode đã tải không còn ion-ios-filesystem; packageClassList (cap sync sinh) không còn hai plugin đã bỏ
ghi "- Gói Swift đã tải (SourcePackages/checkouts): $(ls "$DD/SourcePackages/checkouts" 2>/dev/null | tr '\n' ' ')"
if ls "$DD/SourcePackages/checkouts" 2>/dev/null | grep -qi 'ion-ios-filesystem' || grep -q 'FilesystemPlugin\|SharePlugin' ios/App/App/capacitor.config.json; then
  ghi "- ✗ A4 còn dấu vết plugin tệp / chia sẻ (ion-ios-filesystem hoặc FilesystemPlugin / SharePlugin)"; HONG=1
else ghi "- ✓ A4 không còn ion-ios-filesystem, packageClassList không FilesystemPlugin / SharePlugin"; fi
if [ "$PHAN" = nop ]; then ghi "- (phần nop: bỏ mở / chụp App IOS-1 — phần goi chạy đủ; dành giờ cho 12 ảnh App Store + bản nộp, lượt 2 sát 39 phút)"; else
buoc "bat iPhone ao" xcrun simctl bootstatus "$UDID" -b || { ghi "DỪNG"; exit 1; }
xcrun simctl status_bar "$UDID" override --time 9:41 --batteryLevel 100 --cellularBars 4 > /dev/null 2>&1 || true
buoc "cai App" xcrun simctl install "$UDID" "$APP" || { ghi "DỪNG"; exit 1; }

cho_ve() { # chờ App gọi POS giả lần đầu (đã chạy JS), rồi chờ thêm cho xong vẽ / màn mở
  for _ in $(seq 1 45); do grep -q ' /api/' "$KQ/pos_gia.log" 2>/dev/null && break; sleep 1; done; sleep 12
}
chup() { # chup <tệp> — chụp + kiểm có nội dung. Ngưỡng 1 MB: Trang chủ thật 2,25 MB (lượt 1); ảnh màn khởi động gốc 0,34 MB (Splash.imageset) — ảnh chụp màn trắng chưa đo
  # Lượt 2: lần chụp đầu ra màn TRẮNG 52 KB (máy ảo vừa bật còn bận) → chụp lại tối đa 4 lần / 10 s, ghi số lần vào tom_tat (không nới ngưỡng).
  for lan in 1 2 3 4; do
    xcrun simctl io "$UDID" screenshot "$KQ/$1" && [ "$(stat -f %z "$KQ/$1")" -gt 1000000 ] && { echo "  · $1: có nội dung ở lần chụp $lan" >> "$TT"; return 0; }
    cp "$KQ/$1" "$KQ/trang_lan${lan}_$1" 2>/dev/null; sleep 10
  done; return 1
}
if [ "$PHAN" != quet ]; then # lượt ngắn: bỏ ảnh Trang chủ + mất mạng
buoc "mo App" xcrun simctl launch "$UDID" "$APP_ID" && cho_ve
buoc "chup trang_chu_390" chup trang_chu_390.png
ghi "- POS giả nhận $(grep -c ' /api/' "$KQ/pos_gia.log") lời gọi /api"

# Mất mạng: iPhone ảo dùng mạng máy Mac, không tắt riêng được → dừng POS giả (App không gọi được máy chủ nào) rồi mở lại App.
kill $POS_PID 2>/dev/null; wait $POS_PID 2>/dev/null
xcrun simctl terminate "$UDID" "$APP_ID" > /dev/null 2>&1
buoc "mo lai App khi mat POS" xcrun simctl launch "$UDID" "$APP_ID" && sleep 20
buoc "chup mat_mang" chup mat_mang.png
fi
[ "$PHAN" != quet ] || { kill $POS_PID 2>/dev/null; wait $POS_PID 2>/dev/null; } # lượt ngắn: nhả cổng cho POS giả --thu

xcrun simctl spawn "$UDID" log show --last 3m --predicate 'process == "App"' --style compact > "$KQ/log_app.txt" 2>&1 || true
fi

if [ "$PHAN" != nop ]; then
# ===================== IOS-2 (thêm; phần IOS-1 ở trên giữ nguyên) =====================
# Khoá THỬ (phiếu B0) + chứng chỉ https THỬ: tạo lúc chạy trong thư mục tạm NGOÀI kho, xoá khi xong, không in. Bản THỬ của App = BẢN CHÉP App.app
# (địa chỉ + khoá THỬ đặt bằng PlistBuddy vào bản chép) — Info.plist trong kho luôn rỗng.
TAM2=$(mktemp -d); POS2_PID=; GOI_PID=
trap 'kill $POS_PID $POS2_PID $GOI_PID 2>/dev/null; rm -rf "$TAM2"; true' EXIT
ghi "## IOS-2"

# E1 — Swift chạy bộ véc-tơ chung (cùng bộ Node chạy trong npm test) + ca trạng thái
node cong_cu/tao_vec_goi.js "$TAM2/vec.json" > /dev/null
vec_swift() { xcrun swiftc -O -target "$(uname -m)-apple-macos13.0" ios/App/App/TQDGoi.swift cong_cu/kiem_vec_swift/main.swift -o "$TAM2/kiem_vec" && "$TAM2/kiem_vec" "$TAM2/vec.json"; }
if [ "$PHAN" != quet ]; then buoc "swift vec" vec_swift
ghi "  · Swift véc-tơ: $(tail -1 "$KQ/buoc_swift_vec.log")"; fi
# FACEID-3 — phần đóng gói WebAuthn của TQDPasskey.swift chạy thật trên macOS (khoá phần mềm), Node kiểm chữ ký + từng trường (kiem.js)
passkey_swift() { xcrun swiftc -O -target "$(uname -m)-apple-macos13.0" ios/App/App/TQDPasskey.swift cong_cu/kiem_passkey_swift/main.swift -o "$TAM2/kiem_passkey" \
  && "$TAM2/kiem_passkey" "$KQ/vec_passkey.json" && node cong_cu/kiem_passkey_swift/kiem.js "$KQ/vec_passkey.json"; }
buoc "swift passkey" passkey_swift
ghi "  · Swift Face ID: $(tail -1 "$KQ/buoc_swift_passkey.log")"

LENH="$TAM2/lenh.json"; LOGT="$KQ/pos_gia_thu.log"
node cong_cu/pos_gia.js "$CONG" --thu "$LENH" > "$LOGT" 2>&1 & POS2_PID=$!
sleep 1
dem() { grep -c "$1" "$LOGT" 2>/dev/null || true; }
cho_dong() { # cho_dong <mẫu grep> <số dòng phải vượt> <giây>
  for _ in $(seq 1 "$3"); do [ "$(dem "$1")" -gt "$2" ] && return 0; sleep 1; done; return 1; }
cai_lai() { xcrun simctl terminate "$UDID" "$APP_ID" > /dev/null 2>&1; xcrun simctl uninstall "$UDID" "$APP_ID" > /dev/null 2>&1; xcrun simctl install "$UDID" "$1"; }
mo() { # lượt 7: mở ngay sau `simctl install` → "unknown to FrontBoard" (cài chưa xong) → thử lại ≤ 10 lần
  xcrun simctl terminate "$UDID" "$APP_ID" > /dev/null 2>&1; sleep 1
  for _ in $(seq 1 10); do xcrun simctl launch "$UDID" "$APP_ID" > /dev/null 2>&1 && return 0; sleep 2; done
  echo "✗ không mở được App sau 10 lần" >&2; return 1; }
anh() { xcrun simctl io "$UDID" screenshot "$KQ/$1" > /dev/null 2>&1 || true; }

# ---- C2: trang thử cầu nối (bản chép App.app, public/index.html = trang thử) ----
APP_C="$TAM2/c/App.app"; mkdir -p "$TAM2/c"; cp -R "$APP" "$APP_C"
# IOS-5: CHỈ bản chép trang thử — khung gọi POS giả http://localhost:8790 (thẻ Ví) bằng URLSession → cho mạng cục bộ (Info.plist kho không đổi)
/usr/libexec/PlistBuddy -c "Add :NSAppTransportSecurity dict" "$APP_C/Info.plist" > /dev/null 2>&1 || true
/usr/libexec/PlistBuddy -c "Add :NSAppTransportSecurity:NSAllowsLocalNetworking bool true" "$APP_C/Info.plist" > /dev/null 2>&1 || true
cp cong_cu/trang_thu_cau_noi/index.html cong_cu/trang_thu_cau_noi/thu.js "$APP_C/public/"
KQC="$TAM2/kq_cau_noi.jsonl"; : > "$KQC"
# IOS-6 C3: MỘT hằng hạn chờ — trang thử treo sau HAN_CHO_S giây (TREO_<HAN>S), máy Mac chờ HAN + 10 giây cho MỌI lệnh (không số riêng)
HAN=$(node -p "require('./cong_cu/trang_thu_cau_noi/thu.js').HAN_CHO_S"); CHO=$((HAN + 10))
lenh() { # lenh <id> <Plugin> <hàm> [tham số JSON] — trang thử chạy, kết quả thô (giá trị / lỗi message+code) vào $KQC
  printf '{"id":%s,"p":"%s","h":"%s","a":%s}' "$1" "$2" "$3" "${4:-null}" > "$LENH"; cho_ket "$1" "$2" "$3"; }
cho_ket() { # chỉ chờ kết quả lệnh <id> (lệnh đã ghi trước); dấu chấm sau "BAO" khớp dấu ngoặc mở (giữ ngoặc cân cho bài thử đọc thân hàm)
  if cho_dong "^BAO .\"id\":$1," 0 "$CHO"; then grep -m1 "^BAO .\"id\":$1," "$LOGT" | cut -c5- >> "$KQC"
  else echo "{\"id\":$1,\"ten\":\"$2.$3\",\"loi\":{\"message\":\"KHONG_TRA_LOI_${CHO}S\"}}" >> "$KQC"; fi; }
# ---- FACEID-3 — hàm 18 / 19: sai tên miền → từ chối, KHÔNG mở quét. Có chip bảo mật ảo → bật, "đã có", đăng nhập THẬT trên iPhone ảo (giả lập khớp mặt), Node kiểm chữ ký.
quet_san() { # iPhone ảo có sẵn khuôn mặt đã đăng ký
  xcrun simctl spawn "$UDID" notifyutil -s com.apple.BiometricKit.enrollmentChanged 1 > /dev/null 2>&1; xcrun simctl spawn "$UDID" notifyutil -p com.apple.BiometricKit.enrollmentChanged > /dev/null 2>&1; }
quet_khop() { sleep 4; xcrun simctl spawn "$UDID" notifyutil -p com.apple.BiometricKit_Sim.pearl.match > /dev/null 2>&1; xcrun simctl spawn "$UDID" notifyutil -p com.apple.BiometricKit_Sim.fingerTouch.match > /dev/null 2>&1; }
quet_lan() { xcrun simctl spawn "$UDID" log show --last 30m --predicate 'process == "App"' --style compact 2>/dev/null | grep -c 'TQDKhung: mở quét Face ID'; }
quet_cho_quyen() { # simctl privacy không có mục Face ID → ghi thẳng bảng quyền của iPhone ảo
  sqlite3 "$HOME/Library/Developer/CoreSimulator/Devices/$UDID/data/Library/TCC/TCC.db" "INSERT OR REPLACE INTO access (service,client,client_type,auth_value,auth_reason,auth_version,flags) VALUES ('kTCCServiceFaceID','$APP_ID',0,2,2,1,0)" \
    && ghi "  · đã cho quyền Face ID trên iPhone ảo" || ghi "  · KHÔNG ghi được quyền Face ID trên iPhone ảo"; }
quet_mat() {
  local PK='"pubKeyCredParams":[{"alg":-7,"type":"public-key"}],"user":{"id":"AQID","name":"090 xxx 3456","displayName":"Thu"}' n0 n1 sl co id mo3
  local TAO="\"challenge\":\"AQIDBA\",\"rp\":{\"id\":\"tuquyduong.com\"},$PK"
  lenh 70 TQDKhung dungPasskey '{"tuy_chon":{"challenge":"AQIDBA","rpId":"la.vn"}}'
  lenh 71 TQDKhung taoPasskey "{\"tuy_chon\":{\"challenge\":\"AQIDBA\",\"rp\":{\"id\":\"la.vn\"},$PK}}"
  lenh 72 TQDKhung dungPasskey '{"tuy_chon":{"challenge":"AQIDBA","rpId":"tuquyduong.com"}}' # máy chưa có khoá → từ chối ngay
  n0=$(quet_lan)
  if [ "$n0" = 0 ]; then ghi "- ✓ V4 70b tên miền lạ / máy chưa có khoá → không mở quét"; else ghi "- ✗ V4 70b tên miền lạ / chưa có khoá mà vẫn mở quét ($n0 lần)"; HONG=1; fi
  co=$(grep -m1 '"id":1,' "$KQC" | grep -o '"passkey":[a-z]*'); ghi "  · iPhone ảo: $co"
  [ "$co" = '"passkey":true' ] || { ghi "- ✗ V4 quet iPhone ảo không báo có chip bảo mật → không thử được bật / đăng nhập"; HONG=1; }
  printf '{"id":73,"p":"TQDKhung","h":"taoPasskey","a":{"tuy_chon":{%s}}}' "$TAO" > "$LENH"; sleep 6; anh c18_xin_quyen.png # lần đầu: iPhone xin quyền dùng Face ID
  cho_ket 73 TQDKhung taoPasskey
  xcrun simctl terminate "$UDID" "$APP_ID" > /dev/null 2>&1; quet_cho_quyen
  mo3=$(dem '^BAO {"mo":true'); mo; cho_dong '^BAO {"mo":true' "$mo3" 45; n1=$(quet_lan)
  printf '{"id":74,"p":"TQDKhung","h":"taoPasskey","a":{"tuy_chon":{%s}}}' "$TAO" > "$LENH"; sleep 3; anh c18_quet.png; quet_khop; cho_ket 74 TQDKhung taoPasskey
  id=$(grep -m1 '"id":74,' "$KQC" | grep -o '"rawId":"[A-Za-z0-9_-]*"' | cut -d'"' -f4)
  lenh 75 TQDKhung taoPasskey "{\"tuy_chon\":{$TAO,\"excludeCredentials\":[{\"id\":\"${id:-AA}\",\"type\":\"public-key\"}]}}"
  printf '{"id":76,"p":"TQDKhung","h":"dungPasskey","a":{"tuy_chon":{"challenge":"BQYHCA","rpId":"tuquyduong.com","allowCredentials":[{"id":"%s","type":"public-key"}]}}}' "${id:-AA}" > "$LENH"; quet_khop; cho_ket 76 TQDKhung dungPasskey
  sl=$(( $(quet_lan) - n1 )) # bật 1 + đăng nhập 1; "đã có khoá" không quét
  if [ "$sl" = 2 ]; then ghi "- ✓ V4 quet mo bật + đăng nhập: mỗi việc đúng một lần quét"; else ghi "- ✗ V4 quet mo số lần quét khi bật + đăng nhập: $sl (phải 2)"; HONG=1; fi
  buoc "V4 quet that" node cong_cu/kiem_passkey_swift/kiem.js --trang-thu "$KQC"
}
cau_noi_c() {
  cai_lai "$APP_C" || return 1
  xcrun simctl privacy "$UDID" reset all "$APP_ID" > /dev/null 2>&1
  quet_san; mo; cho_dong '^BAO {"mo":true' 0 45 || return 1
  lenh 1 TQDKhung thongTin; lenh 2 TQDKhung goiSanSang; lenh 3 TQDKhung goiSanSang
  lenh 4 LocalNotifications checkPermissions; lenh 5 LocalNotifications getPending
  lenh 7 LocalNotifications cancel '{"notifications":[{"id":1}]}'
  # #6 schedule khi chưa có quyền bật hộp hỏi quyền của iOS (lượt 1) → chạy CUỐI, để hộp không che các bước sau (appStateChange isActive true)
  lenh 8 Geolocation checkPermissions
  xcrun simctl privacy "$UDID" grant location "$APP_ID"; xcrun simctl location "$UDID" set 21.0285,105.8542; sleep 2
  lenh 9 Geolocation checkPermissions; lenh 10 Geolocation requestPermissions '{"permissions":["location"]}'
  lenh 11 Geolocation getCurrentPosition '{"enableHighAccuracy":true,"timeout":15000,"maximumAge":0}'
  anh c_trang_thu.png
  printf '{"id":12,"p":"AppLauncher","h":"openUrl","a":{"url":"https://zalo.me"}}' > "$LENH"; sleep 6
  xcrun simctl launch "$UDID" "$APP_ID" > /dev/null; cho_ket 12 AppLauncher openUrl
  lenh 13 AppLauncher openUrl '{"url":"tel:0900000000"}'; sleep 3; xcrun simctl launch "$UDID" "$APP_ID" > /dev/null; sleep 2
  local mo_truoc; mo_truoc=$(dem '^BAO {"mo":true')
  xcrun simctl privacy "$UDID" revoke location "$APP_ID"; sleep 2
  xcrun simctl launch "$UDID" "$APP_ID" > /dev/null; cho_dong '^BAO {"mo":true' "$mo_truoc" 30
  lenh 14 Geolocation checkPermissions
  lenh 15 Geolocation getCurrentPosition '{"enableHighAccuracy":true,"timeout":15000,"maximumAge":0}'
  # ---- IOS-5 / IOS-6 — hợp đồng v2 (9a, 9, 11, 12, 14, 15); ảnh từng lệnh c<số hàm>_*.png (màn xoá nhật ký mỗi lệnh). Chấm MỌI id: cong_cu/cham_trang_thu.js ----
  lenh 20 PushNotifications checkPermissions; anh c9a_quyen.png
  local nd; nd=$(dem '^BAO {"nghe":"PushNotifications.registration')
  lenh 21 PushNotifications register
  cho_dong '^BAO {"nghe":"PushNotifications.registration' "$nd" 10 || true # iPhone ảo không APNs: registrationError / hết giờ là ĐÚNG (phiếu C3)
  anh c9_dang_ky.png
  lenh 22 TQDKhung themTheVi '{"duong_dan":"/api/kh/the-vi","token":"the-vi-thu"}'; anh c11_dung.png
  lenh 23 TQDKhung themTheVi '{"duong_dan":"/api/kh/the-vi","token":"sai"}'; anh c11_token_sai.png
  lenh 24 TQDKhung themTheVi '{"duong_dan":"/api/kh/the-vi?loi=THE_VI_CHUA_CAI","token":"the-vi-thu"}'; anh c11_chua_cai.png
  lenh 25 TQDKhung themTheVi '{"duong_dan":"http://localhost:8790/api/kh/the-vi","token":"the-vi-thu"}' # địa chỉ đầy đủ → khung từ chối, không gửi
  printf '{"id":26,"p":"TQDKhung","h":"moCaiDat","a":null}' > "$LENH"; sleep 6; anh c14_cai_dat.png # App Cài đặt mở → App vào nền
  xcrun simctl launch "$UDID" "$APP_ID" > /dev/null; cho_ket 26 TQDKhung moCaiDat
  # IOS-6 hàm 12 luuTep: tên sai / quá 2 MB (đếm byte UTF-8) → LOI; hợp lệ → bảng Chia sẻ (không bấm được → TREO_<HAN>S là ĐÚNG) + tệp ở tmp/tqd_chia_se
  lenh 27 TQDKhung luuTep '{"ten":"../x.json","noi_dung":"{}"}'
  node -e 'process.stdout.write(JSON.stringify({id:28,p:"TQDKhung",h:"luuTep",a:{ten:"qua-co.json",noi_dung:"x".repeat(2 * 1024 * 1024 + 1)}}))' > "$LENH"; cho_ket 28 TQDKhung luuTep
  node -e 'process.stdout.write(JSON.stringify({id:32,p:"TQDKhung",h:"luuTep",a:{ten:"tieng-viet.json",noi_dung:"ệ".repeat(700000)}}))' > "$LENH"; cho_ket 32 TQDKhung luuTep
  local du; du=$(printf 'tqd%.0s' $(seq 1 342)) # 1026 ký tự (~1 KB)
  lenh 30 TQDKhung luuTep "{\"ten\":\"tuquyduong-du-lieu-thu.json\",\"noi_dung\":\"$du\"}"; anh c12_chia_se.png
  local hien; hien=$(xcrun simctl spawn "$UDID" log show --last 3m --predicate 'process == "App"' --style compact 2>/dev/null | grep -c 'TQDKhung: bảng Chia sẻ đã hiện')
  if [ "${hien:-0}" -ge 1 ]; then ghi "- ✓ V2 30b bảng Chia sẻ đã hiện (nhật ký khung: $hien dòng)"; else ghi "- ✗ V2 30b bảng Chia sẻ KHÔNG hiện (nhật ký khung thiếu dòng đã hiện)"; HONG=1; fi
  local tmp; tmp=$(ls "$(xcrun simctl get_app_container "$UDID" "$APP_ID" data)/tmp/tqd_chia_se" 2>/dev/null | tr '\n' ' ')
  CA_TMP="tệp tạm lúc bảng Chia sẻ mở: '$tmp'"; ghi "  · $CA_TMP"
  [ "$tmp" = "tuquyduong-du-lieu-thu.json " ] || { ghi "- ✗ V2 12 tệp tạm không nằm ĐÚNG ở tmp/tqd_chia_se"; HONG=1; }
  local mo2; mo2=$(dem '^BAO {"mo":true'); mo; cho_dong '^BAO {"mo":true' "$mo2" 45 # tắt + mở lại: đóng bảng Chia sẻ
  tmp=$(ls "$(xcrun simctl get_app_container "$UDID" "$APP_ID" data)/tmp/tqd_chia_se" 2>/dev/null | tr '\n' ' ')
  ghi "  · tệp tạm sau khi tắt + mở lại App: '$tmp' (khung xoá lúc mở)"; [ -z "$tmp" ] || { ghi "- ✗ V2 12 tệp tạm sót sau khi mở lại"; HONG=1; }
  # ---- IOS-9 D3 — hàm 16 / 17: tiếng thật (say → afconvert m4a, như MediaRecorder) → luuTieng → caf trong Library/Sounds của App; afinfo đọc được, ≤ 29 giây ----
  local SND TAMA; SND="$(xcrun simctl get_app_container "$UDID" "$APP_ID" data)/Library/Sounds"; TAMA="$(xcrun simctl get_app_container "$UDID" "$APP_ID" data)/tmp"
  tao_wav() { node -e 'const n=22050*Number(process.argv[2]),b=Buffer.alloc(44+n*2);b.write("RIFF",0);b.writeUInt32LE(36+n*2,4);b.write("WAVEfmt ",8);b.writeUInt32LE(16,16)
    b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(22050,24);b.writeUInt32LE(44100,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write("data",36);b.writeUInt32LE(n*2,40)
    for(let i=0;i<n;i++)b.writeInt16LE(Math.round(8000*Math.sin(i*2*Math.PI*440/22050)),44+i*2);require("fs").writeFileSync(process.argv[1],b)' "$1" "$2"; } # tao_wav <tệp> <giây>: sin 440 Hz
  say -o "$TAM2/t5.aiff" "Tu Quy Duong nhac ban uong mot tach tra duong sinh buoi sang" && afconvert -f m4af -d aac "$TAM2/t5.aiff" "$TAM2/t5.m4a" \
    || { tao_wav "$TAM2/t5.wav" 5 && afconvert -f m4af -d aac "$TAM2/t5.wav" "$TAM2/t5.m4a"; ghi "  · say hỏng → tiếng sin 5 giây"; }
  tao_wav "$TAM2/t40.wav" 40 && afconvert -f m4af -d aac "$TAM2/t40.wav" "$TAM2/t40.m4a"
  ghi "  · tệp thử: t5.m4a $(afinfo "$TAM2/t5.m4a" 2>/dev/null | grep -i 'estimated duration' | tr -s ' ') · t40.m4a $(afinfo "$TAM2/t40.m4a" 2>/dev/null | grep -i 'estimated duration' | tr -s ' ')"
  node -e 'process.stdout.write(JSON.stringify({id:40,p:"TQDKhung",h:"luuTieng",a:{id:"d3a",du_lieu:require("fs").readFileSync(process.argv[1]).toString("base64")}}))' "$TAM2/t5.m4a" > "$LENH"; cho_ket 40 TQDKhung luuTieng
  local ai; ai=$(afinfo "$SND/tqd_tieng_d3a.caf" 2>&1); echo "$ai" > "$KQ/afinfo_d3a.txt"
  local gia; gia=$(echo "$ai" | sed -n 's/.*estimated duration: *\([0-9.]*\).*/\1/p')
  ghi "  · afinfo tqd_tieng_d3a.caf: $(echo "$ai" | grep -iE 'file type|data format|estimated duration' | tr -s ' ' | tr '\n' ' ')"
  if [ -n "$gia" ] && awk -v g="$gia" 'BEGIN{exit !(g>0 && g<=29)}' && echo "$ai" | grep -qE "1 ch, +22050 Hz, (Int16|'lpcm')"; then ghi "- ✓ V3 40b tệp caf có trong Library/Sounds, afinfo đọc được (Linear PCM, $gia giây ≤ 29)"
  else ghi "- ✗ V3 40b tệp caf KHÔNG có / afinfo không đọc được / không phải Linear PCM ≤ 29 giây ('$gia')"; HONG=1; fi
  node -e 'process.stdout.write(JSON.stringify({id:41,p:"TQDKhung",h:"luuTieng",a:{id:"d3b",du_lieu:require("fs").readFileSync(process.argv[1]).toString("base64")}}))' "$TAM2/t40.m4a" > "$LENH"; cho_ket 41 TQDKhung luuTieng
  gia=$(afinfo "$SND/tqd_tieng_d3b.caf" 2>&1 | sed -n 's/.*estimated duration: *\([0-9.]*\).*/\1/p')
  if [ -n "$gia" ] && awk -v g="$gia" 'BEGIN{exit !(g>=28 && g<=29.05)}'; then ghi "- ✓ V3 41b tệp 40 giây → caf CẮT còn $gia giây (≤ 29)"; else ghi "- ✗ V3 41b tệp 40 giây không cắt còn ≤ 29 giây ('$gia')"; HONG=1; fi
  local ms41; ms41=$(grep -m1 '^BAO .\"id\":41,' "$LOGT" | sed -n 's/.*"ms":\([0-9]*\).*/\1/p')
  ghi "  · E3 thời gian luuTieng tệp 40 giây (đổi 29 giây): $ms41 ms (phải < 5000 — App hẹn 20 giây)"; [ "${ms41:-99999}" -lt 5000 ] || { ghi "- ✗ V3 E3 luuTieng tệp 40 giây ≥ 5000 ms ($ms41)"; HONG=1; }
  # ---- IOS-9 vòng sửa 1: tiếng do CHÍNH WebKit ghi (MediaRecorder trong khung — mp4 phân mảnh) → luuTieng; afinfo ≈ 5 giây; cờ không sao lưu; E3 thật ----
  lenh 61 TRANG ghiAm '{"id":"d3w","giay":5}'
  local l61 gw; l61=$(grep -m1 '^BAO .\"id\":61,' "$LOGT"); ghi "  · V3 61 MediaRecorder: $(echo "$l61" | grep -o '"tt":{[^}]*}')"
  gw=$(afinfo "$SND/tqd_tieng_d3w.caf" 2>&1 | sed -n 's/.*estimated duration: *\([0-9.]*\).*/\1/p'); afinfo "$SND/tqd_tieng_d3w.caf" > "$KQ/afinfo_d3w.txt" 2>&1
  if [ -n "$gw" ] && awk -v g="$gw" 'BEGIN{exit !(g>=4 && g<=6)}'; then ghi "- ✓ V3 61b tiếng MediaRecorder của WebKit → caf $gw giây (≈ 5)"; else ghi "- ✗ V3 61b tiếng MediaRecorder KHÔNG thành caf ≈ 5 giây ('$gw')"; HONG=1; fi
  local ms61; ms61=$(echo "$l61" | sed -n 's/.*"ms_luu":\([0-9]*\).*/\1/p'); ghi "  · E3 thời gian luuTieng tệp MediaRecorder ~5 giây: $ms61 ms"
  [ "${ms61:-99999}" -lt 5000 ] || { ghi "- ✗ V3 E3 luuTieng tệp MediaRecorder ≥ 5000 ms ($ms61)"; HONG=1; }
  ghi "  · nhật ký khung: dự phòng AVAssetReader $(xcrun simctl spawn "$UDID" log show --last 5m --predicate 'process == "App"' --style compact 2>/dev/null | grep -c 'tiếng đọc bằng AVAssetReader') lần"
  local bk; bk=$(for f in tqd_tieng_d3a.caf tqd_tieng_d3b.caf tqd_tieng_d3w.caf; do xattr "$SND/$f" 2>/dev/null | grep -c 'com_apple_backup_excludeItem'; done | tr -d '\n')
  [ "$bk" = 111 ] && ghi "- ✓ V3 icloud 3 tệp tiếng mang cờ không sao lưu (xattr com.apple.metadata:com_apple_backup_excludeItem)" || { ghi "- ✗ V3 icloud tệp tiếng thiếu cờ không sao lưu ($bk)"; HONG=1; }
  lenh 42 TQDKhung luuTieng '{"id":"../x","du_lieu":"AAAA"}'
  node -e 'process.stdout.write(JSON.stringify({id:43,p:"TQDKhung",h:"luuTieng",a:{id:"d3c",du_lieu:Buffer.from("khong phai am thanh ".repeat(50)).toString("base64")}}))' > "$LENH"; cho_ket 43 TQDKhung luuTieng
  node -e 'process.stdout.write(JSON.stringify({id:44,p:"TQDKhung",h:"luuTieng",a:{id:"d3d",du_lieu:Buffer.alloc(2 * 1024 * 1024 + 1).toString("base64")}}))' > "$LENH"; cho_ket 44 TQDKhung luuTieng
  local tamSot; tamSot=$(ls "$TAMA" 2>/dev/null | grep -c '^tqd_tieng_tam_')
  if [ "$tamSot" = 0 ] && [ -z "$(ls "$SND" | grep -v '^tqd_tieng_d3[abw]\.caf$')" ]; then ghi "- ✓ V3 16 không sót tệp tạm (tmp/tqd_tieng_tam_*) / tệp dở trong Library/Sounds"
  else ghi "- ✗ V3 16 sót tệp tạm ($tamSot) / tệp lạ trong Library/Sounds: $(ls "$SND" | tr '\n' ' ')"; HONG=1; fi
  local i; for i in 1 2 3 4 5 6 7; do cp "$SND/tqd_tieng_d3a.caf" "$SND/tqd_tieng_f$i.caf"; done # đủ 10 tệp CÓ THẬT (phiếu E6: đếm theo tệp trong Library/Sounds)
  cp "$SND/tqd_tieng_d3a.caf" "$SND/khac.caf"; cp "$SND/tqd_tieng_d3a.caf" "$SND/tqd_tieng_x.aiff" # tệp KHÁC tiền tố / đuôi — xoaTieng không được đụng
  node -e 'process.stdout.write(JSON.stringify({id:45,p:"TQDKhung",h:"luuTieng",a:{id:"d3k",du_lieu:require("fs").readFileSync(process.argv[1]).toString("base64")}}))' "$TAM2/t5.m4a" > "$LENH"; cho_ket 45 TQDKhung luuTieng
  node -e 'process.stdout.write(JSON.stringify({id:46,p:"TQDKhung",h:"luuTieng",a:{id:"d3a",du_lieu:require("fs").readFileSync(process.argv[1]).toString("base64")}}))' "$TAM2/t5.m4a" > "$LENH"; cho_ket 46 TQDKhung luuTieng
  [ "$(xattr "$SND/tqd_tieng_d3a.caf" 2>/dev/null | grep -c 'com_apple_backup_excludeItem')" = 1 ] && ghi "- ✓ V3 icloud46 tệp ghi đè cùng id (replaceItemAt) vẫn mang cờ không sao lưu" || { ghi "- ✗ V3 icloud46 tệp ghi đè cùng id THIẾU cờ không sao lưu"; HONG=1; } # vòng sửa 2
  lenh 47 TQDKhung xoaTieng '{"id":"d3b"}'
  lenh 49 TQDKhung xoaTieng '{"id":"../x"}'
  lenh 48 TQDKhung xoaTieng '{}'
  local con; con=$(ls "$SND" 2>/dev/null | tr '\n' ' '); ghi "  · Library/Sounds sau xoaTieng({}): '$con'"
  [ "$con" = "khac.caf tqd_tieng_x.aiff " ] && ghi "- ✓ V3 17 xoaTieng({}) xoá hết tqd_tieng_*.caf, giữ tệp khác" || { ghi "- ✗ V3 17 xoaTieng({}) còn tqd_tieng_*.caf hoặc xoá nhầm tệp khác"; HONG=1; }
  # IOS-6 hàm 15 xinDanhGia: chạy TRƯỚC các hộp hỏi quyền (hộp hệ thống làm cảnh không foregroundActive → KHONG_CO_CANH)
  lenh 31 TQDKhung xinDanhGia; sleep 2; anh c15_danh_gia.png
  mkdir -p "$TAMA/tqd_tieng_tam_sot" && echo x > "$TAMA/tqd_tieng_tam_sot/ra.caf" # vòng sửa 1: tệp tạm "sót" như App bị tắt giữa lúc đổi tiếng
  mo2=$(dem '^BAO {"mo":true'); mo; cho_dong '^BAO {"mo":true' "$mo2" 45 # tắt + mở lại: đóng hộp chấm sao (nếu iPhone ảo hiện)
  sleep 2; [ ! -e "$TAMA/tqd_tieng_tam_sot" ] && ghi "- ✓ V3 tam mở App dọn tệp tạm đổi tiếng sót (tmp/tqd_tieng_tam_*)" || { ghi "- ✗ V3 tam mở App KHÔNG dọn tmp/tqd_tieng_tam_sot"; HONG=1; }
  quet_mat
  mo2=$(dem '^BAO {"mo":true'); mo; cho_dong '^BAO {"mo":true' "$mo2" 45
  lenh 6 LocalNotifications schedule "{\"notifications\":[{\"id\":1,\"title\":\"Thu\",\"body\":\"Thu\",\"schedule\":{\"at\":\"$(date -u -v+1H +%Y-%m-%dT%H:%M:%S.000Z)\"}}]}"
  lenh 16 LocalNotifications requestPermissions # hộp hỏi quyền của iOS hiện lên — iPhone ảo không bấm được (CHƯA KIỂM)
  anh c_hoi_quyen_nhac.png
  lenh 29 PushNotifications requestPermissions # cùng quyền thông báo của App (hộp trên còn mở) — treo là ĐÚNG
  # IOS-9 D3 — hàm 4 mở rộng: 3 nhắc cách 30 giây có `sound` = tệp tiếng (như App web gửi). iPhone ảo không bấm được hộp hỏi quyền → schedule treo là ĐÚNG;
  # chỉ khi có quyền mới chấm getPending đủ 3 + tên âm thanh trong kho nhắc của iPhone ảo (không có quyền → CHƯA KIỂM, chủ quán thử TestFlight).
  local at1 at2 at3; at1=$(date -u -v+1H +%Y-%m-%dT%H:%M:00.000Z); at2=$(date -u -v+1H +%Y-%m-%dT%H:%M:30.000Z); at3=$(date -u -v+1H -v+1M +%Y-%m-%dT%H:%M:00.000Z)
  node -e 'process.stdout.write(JSON.stringify({id:58,p:"TQDKhung",h:"luuTieng",a:{id:"d3n",du_lieu:require("fs").readFileSync(process.argv[1]).toString("base64")}}))' "$TAM2/t5.m4a" > "$LENH"; cho_ket 58 TQDKhung luuTieng
  lenh 59 LocalNotifications schedule "{\"notifications\":[{\"id\":901,\"title\":\"Nhac\",\"body\":\"1\",\"sound\":\"tqd_tieng_d3n.caf\",\"schedule\":{\"at\":\"$at1\"}},{\"id\":902,\"title\":\"Nhac\",\"body\":\"2\",\"sound\":\"tqd_tieng_d3n.caf\",\"schedule\":{\"at\":\"$at2\"}},{\"id\":903,\"title\":\"Nhac\",\"body\":\"3\",\"sound\":\"tqd_tieng_d3n.caf\",\"schedule\":{\"at\":\"$at3\"}}]}"
  lenh 60 LocalNotifications getPending
  local dang quyen; dang=$(grep -m1 '^BAO .\"id\":60,' "$LOGT" | grep -o '"id":90[123]' | sort -u | wc -l | tr -d ' ')
  quyen=$(grep -m1 '^BAO .\"id\":4,' "$LOGT" | sed -n 's/.*"display":"\([a-z]*\)".*/\1/p')
  local kho; kho=$(grep -rl 'tqd_tieng_d3n.caf' "$(xcrun simctl get_app_container "$UDID" "$APP_ID" data | sed 's#/Containers/Data/Application/.*##')/Library/UserNotifications" 2>/dev/null | head -3 | tr '\n' ' ')
  if [ "$dang" = 3 ] && [ -n "$kho" ]; then ghi "- ✓ V3 4 getPending thấy đủ 3 nhắc (901–903) + tên âm thanh tqd_tieng_d3n.caf trong kho nhắc ($kho)"
  elif [ "$quyen" != granted ]; then ghi "  · V3 4 CHƯA KIỂM: iPhone ảo chưa có quyền nhắc (quyền lúc đầu: '$quyen'; hộp hỏi quyền không bấm được) — getPending thấy $dang/3"
  else ghi "- ✗ V3 4 có quyền mà getPending thấy $dang/3 nhắc hoặc kho nhắc không có tên âm thanh ('$kho')"; HONG=1; fi
  grep -E '^BAO \{"(mo|nghe|nghe_dang_ky)"' "$LOGT" | cut -c5- >> "$KQC"
  xcrun simctl spawn "$UDID" log show --last 25m --predicate 'process == "App"' --style compact > "$KQ/log_trang_thu.txt" 2>&1 || true
  node cong_cu/cham_trang_thu.js "$KQC" "$KQ/ket_qua_cau_noi.json" "$LOGT" "$KQ" | tee -a "$TT"
}
quet_rieng() { cai_lai "$APP_C" || return 1; quet_san; mo; cho_dong '^BAO {"mo":true' 0 180 || { ghi "- ✗ V4 quet trang thử không mở sau 180 s"; return 1; }; lenh 1 TQDKhung thongTin; quet_mat
  xcrun simctl spawn "$UDID" log show --last 10m --predicate 'process == "App"' --style compact 2>/dev/null | grep -E 'TQDKhung|Face|Biometric|LocalAuth' > "$KQ/log_quet.txt" || true; cp "$KQC" "$KQ/kq_quet.jsonl"; }
if [ "$PHAN" = quet ]; then quet_rieng || HONG=1; ghi "- Tổng: $(( $(date +%s) - BAT )) s · $([ $HONG = 0 ] && echo 'ĐẠT' || echo 'HỎNG')"; exit $HONG; fi
# C2 chạy SAU D (cuối script): bước C bật hộp hỏi quyền nhắc việc của iOS và hộp đó còn nằm trên màn hình (che các bước sau — lượt 5 ca D8).

# ---- D1: tự cập nhật thật (bản chép App.app có địa chỉ + khoá THỬ; nơi đặt gói https://localhost:8791) ----
GOI_CONG=8791; PV="$TAM2/phuc_vu"; LOGG="$KQ/may_goi.log"
SHA_GOC=$(cat www/goi_web.txt)
S1=1111111111111111111111111111111111111111; S2=2222222222222222222222222222222222222222; S3=3333333333333333333333333333333333333333
S4=4444444444444444444444444444444444444444; S5=5555555555555555555555555555555555555555; S6=6666666666666666666666666666666666666666
S7=7777777777777777777777777777777777777777; S8=8888888888888888888888888888888888888888; S9=9999999999999999999999999999999999999999
SA=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa; SB=bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
# Số đã ký (vòng sửa 4): gói gốc = www/goi_so.txt (giờ dựng); gói thử ký SO0+n theo ĐÚNG thứ tự dùng (khung chỉ nhận số lớn hơn gói đang chạy + gốc).
SOGOC=$(cat www/goi_so.txt); SO0=$(date +%s)
ghi "- Số gói gốc (www/goi_so.txt): $SOGOC · gói thử ký từ $((SO0 + 1))"
chuan_bi_d() {
  printf '[req]\ndistinguished_name=dn\nx509_extensions=ext\nprompt=no\n[dn]\nCN=localhost\n[ext]\nsubjectAltName=DNS:localhost,IP:127.0.0.1\nbasicConstraints=critical,CA:TRUE\nkeyUsage=critical,digitalSignature,keyCertSign,keyEncipherment\nextendedKeyUsage=serverAuth\n' > "$TAM2/tls.cnf"
  openssl req -x509 -newkey rsa:2048 -nodes -keyout "$TAM2/tls_khoa.pem" -out "$TAM2/tls.pem" -days 2 -config "$TAM2/tls.cnf" 2>/dev/null || return 1
  xcrun simctl keychain "$UDID" add-root-cert "$TAM2/tls.pem" || return 1
  node -e 'const c=require("crypto"),fs=require("fs");const k=c.generateKeyPairSync("ed25519");
    fs.writeFileSync(process.argv[1],k.privateKey.export({format:"der",type:"pkcs8"}).toString("base64"));
    fs.writeFileSync(process.argv[2],Buffer.from(k.publicKey.export({format:"jwk"}).x,"base64url").toString("base64"))' "$TAM2/rieng.b64" "$TAM2/cong.b64"
  ky() { TQD_GOI_KHOA_RIENG=$(cat "$TAM2/rieng.b64") node ci/ky_goi.js --so "$@" > /dev/null; } # ky <số> [--dung] <www> <ra>
  # IOS-6 C1: 0 = gói "không báo" CHẶN cả lời gọi goiSanSang của App web (chỉ THU2, NEN, TAT); GOC = gói gốc → 1 (lời gọi của App web tới khung)
  node cong_cu/tao_goi_thu.js www "$TAM2/w_goc" GOC "$SHA_GOC" 1 &&node cong_cu/tao_goi_thu.js www "$TAM2/w1" THU1 $S1 1 \
    && node cong_cu/tao_goi_thu.js www "$TAM2/w2" THU2 $S2 0 && node cong_cu/tao_goi_thu.js www "$TAM2/w3" KY $S3 1 \
    && node cong_cu/tao_goi_thu.js www "$TAM2/w4" THIEU $S4 1 && node cong_cu/tao_goi_thu.js www "$TAM2/w5" BAM $S5 1 \
    && node cong_cu/tao_goi_thu.js www "$TAM2/w6" CAUNOI $S6 1 5 &&node cong_cu/tao_goi_thu.js www "$TAM2/w7" NEN $S7 0 \
    && node cong_cu/tao_goi_thu.js www "$TAM2/w8" CUA $S8 1 && node cong_cu/tao_goi_thu.js www "$TAM2/w9" LON $S9 1 \
    && node cong_cu/tao_goi_thu.js www "$TAM2/wcu" CU $SA 1 \
    && node cong_cu/tao_goi_thu.js www "$TAM2/w2b" THU2B $S2 1 && node cong_cu/tao_goi_thu.js www "$TAM2/wtat" TAT $SB 0 || return 1
  ky $((SO0 + 1)) "$TAM2/w1" "$TAM2/g_THU1" && ky $((SO0 + 2)) "$TAM2/w2" "$TAM2/g_THU2" && ky $((SO0 + 3)) "$TAM2/w7" "$TAM2/g_NEN" \
    && ky $((SO0 + 4)) "$TAM2/w9" "$TAM2/g_LON" && ky $((SO0 + 5)) "$TAM2/w1" "$TAM2/g_CHAM" && ky $((SO0 + 6)) "$TAM2/w3" "$TAM2/g_KY" \
    && ky $((SO0 + 7)) "$TAM2/w4" "$TAM2/g_THIEU" && ky $((SO0 + 8)) "$TAM2/w5" "$TAM2/g_BAM" && ky $((SO0 + 9)) "$TAM2/w6" "$TAM2/g_CAUNOI" \
    && ky 1 "$TAM2/wcu" "$TAM2/g_CU" && ky $((SO0 + 10)) --dung "$TAM2/w1" "$TAM2/g_DUNG" && ky $((SO0 + 11)) "$TAM2/w8" "$TAM2/g_CUA" \
    && ky $((SO0 + 12)) "$TAM2/w2b" "$TAM2/g_THU2B" && ky $((SO0 + 13)) "$TAM2/w1" "$TAM2/g_THU1B" && ky $((SO0 + 14)) "$TAM2/wtat" "$TAM2/g_TAT" || return 1
  echo 1 > "$TAM2/g_CHAM/cham.txt"                      # ca D11: nơi đặt gói nhả 1 byte / giây
  mkdir -p "$TAM2/g_CHAMDAU" && cp "$TAM2/g_THU1/goi.json" "$TAM2/g_CHAMDAU/" && echo 1 > "$TAM2/g_CHAMDAU/cham_dau.txt" # ca D11b: nhả chậm ĐẦU trả lời
  head -c 52428800 /dev/zero > "$TAM2/g_LON/index.html"  # nơi đặt gói trả 50 MB cho tệp đã ký vài KB (khung phải ngắt sớm)
  node -e 'const fs=require("fs"),f=process.argv[1];const g=JSON.parse(fs.readFileSync(f));const b=Buffer.from(g.chu_ky,"base64");b[5]^=1;g.chu_ky=b.toString("base64");fs.writeFileSync(f,JSON.stringify(g))' "$TAM2/g_KY/goi.json"
  rm "$TAM2/g_THIEU/goi_web.txt"                        # thiếu một tệp (404)
  printf 'X' | dd of="$TAM2/g_BAM/index.html" bs=1 seek=0 count=1 conv=notrunc 2>/dev/null # sai băm, GIỮ cỡ (chỉ phép so băm từ chối — soát vòng 3 lỗi 3)
  APP_D="$TAM2/d/App.app"; mkdir -p "$TAM2/d"; cp -R "$APP" "$APP_D"
  cp "$TAM2/w_goc/index.html" "$APP_D/public/index.html"
  /usr/libexec/PlistBuddy -c "Set :TQDGoiDiaChi https://localhost:$GOI_CONG/goi.json" -c "Set :TQDGoiKhoa $(cat "$TAM2/cong.b64")" "$APP_D/Info.plist" || return 1
  mkdir -p "$PV"; node cong_cu/may_goi_thu.js "$GOI_CONG" "$PV" "$TAM2/tls.pem" "$TAM2/tls_khoa.pem" > "$LOGG" 2>&1 & GOI_PID=$!
  sleep 1; cai_lai "$APP_D"
}
buoc "D chuan bi (khoa thu, https thu, 17 goi thu)" chuan_bi_d || { ghi "DỪNG"; exit 1; }

phuc() { rm -rf "$PV.moi"; cp -R "$TAM2/g_$1" "$PV.moi" && rm -rf "$PV/"* && cp -R "$PV.moi/." "$PV/"; }
GOI=; MA=
mo_cho() { # mở lại App, chờ gói báo tên (≤ 40 s) → GOI, MA
  local n; n=$(dem '^BAO {"goi"'); mo
  if cho_dong '^BAO {"goi"' "$n" 40; then local d; d=$(grep '^BAO {"goi"' "$LOGT" | sed -n "$((n + 1))p")
    GOI=$(echo "$d" | sed 's/.*"goi":"\([A-Z0-9]*\)".*/\1/'); MA=$(echo "$d" | sed 's/.*"ma":"\([0-9a-f]*\)".*/\1/'); else GOI=KHONG_BAO; MA=; fi
  echo "    · mở App → gói $GOI ($MA)" >> "$TT"; }
ca() { local ten=$1; shift; if "$@"; then ghi "- ✓ D $ten"; else ghi "- ✗ D $ten (gói $GOI)"; HONG=1; fi; }
la() { [ "$GOI" = "$1" ]; }
tai_index() { grep -c '^200 GET /index.html' "$LOGG" || true; }
cho_tai() { # chờ App tải xong một gói (tệp cuối theo thứ tự tên là sw.js; ≤ 180 s — đo được 18–102 s trên máy Mac chậm) + 3 s ghi trạng thái
  local n; n=$(grep -c '^200 GET /sw.js' "$LOGG" || true)
  for _ in $(seq 1 180); do [ "$(grep -c '^200 GET /sw.js' "$LOGG" || true)" -gt "$n" ] && break; sleep 1; done; sleep 3; }

phuc THU1
# Lượt 8: lần mở đầu, lời gọi https goi.json không tới nơi đặt gói (chứng chỉ THỬ vừa cài) → làm nóng https bằng Safari trước (Câu hỏi 4 (a)).
xcrun simctl openurl "$UDID" "https://localhost:$GOI_CONG/" > /dev/null 2>&1; sleep 8
G0=$(grep -c 'GET /goi.json' "$LOGG" || true)
mo_cho; ca "1a lần đầu chạy gói gốc" la GOC
for _ in $(seq 1 25); do [ "$(grep -c 'GET /goi.json' "$LOGG" || true)" -gt "$G0" ] && break; sleep 1; done
if [ "$(grep -c 'GET /goi.json' "$LOGG" || true)" -le "$G0" ]; then # chỉ mở lại ĐÚNG 1 lần, ghi rõ
  ghi "    · 1a: nơi đặt gói không thấy lời gọi goi.json trong 25 s → MỞ LẠI App 1 lần (Câu hỏi 4 (a))"; mo_cho
else ghi "    · 1a: nơi đặt gói đã nhận lời gọi goi.json — không mở lại"; fi
cho_tai; ca "1b tải gói THỬ 1 nền (goi.json + tệp)" test "$(tai_index)" -ge 1
mo_cho; ca "1c mở lại → gói THỬ 1, ma_goi_web = sha THỬ 1" test "$GOI:$MA" = "THU1:$S1"
# IOS-6 C2: lượt IOS-5 1c hỏng không rõ vì sao — giữ nhật ký khung (nạp trang / nhận goiSanSang / hết giờ) + nhật ký trang THU1 để giải thích
xcrun simctl spawn "$UDID" log show --last 5m --predicate 'process == "App"' --style compact 2>/dev/null | grep 'TQDKhung' > "$KQ/log_1c.txt" || true
ghi "    · 1c nhật ký trang THU1: $(grep '^BAO {"nhat_ky":"THU1"' "$LOGT" | sed 's/.*"su":"\([a-zA-Z_]*\)".*/\1/' | tr '\n' ' ')"
anh d1_thu1.png
N=$(dem '^BAO {"goi"'); sleep 15
ca "1d sau 15 giây vẫn THỬ 1 (không tải lại màn, không quay về)" test "$(dem '^BAO {"goi"')" = "$N"
anh d1_sau_15s.png

phuc THU2
mo_cho; cho_tai # THỬ 1 gọi goiSanSang → tải THỬ 2
N=$(dem '^BAO {"goi"'); T0=$(date +%s); mo_cho; ca "2a mở lại → chạy THỬ 2 (không gọi goiSanSang)" la THU2
anh d2_thu2.png
if cho_dong '^BAO {"goi"' "$((N + 1))" 25; then GOI=$(grep '^BAO {"goi"' "$LOGT" | tail -1 | sed 's/.*"goi":"\([A-Z0-9]*\)".*/\1/'); else GOI=KHONG_BAO; fi
ghi "    · quay về sau $(( $(date +%s) - T0 )) s kể từ lúc mở"
ca "2b ~10 giây sau tự quay về THỬ 1" la THU1
ca "2b2 màn CÓ NỘI DUNG sau khi quay về (ảnh > 1 MB, như chup IOS-1)" chup d2_ve_thu1.png # IOS-3 A4
sleep 5; I=$(tai_index); mo_cho; ca "2c mở lại → THỬ 1" la THU1
sleep 8; ca "2d không tải lại gói THỬ 2 (gói hỏng)" test "$(tai_index)" = "$I"
goi_tren_may() { ls "$(xcrun simctl get_app_container "$UDID" "$APP_ID" data)/Library/NoCloud/ionic_built_snapshots" 2>/dev/null | tr '\n' ' '; }
ghi "    · thư mục gói trên máy: $(goi_tren_may)"
ca "2e dọn gói: chỉ còn gói THỬ 1 (gói hỏng THỬ 2 đã xoá)" test "$(goi_tren_may)" = "$S1-$((SO0 + 1)) "

# Gói thử NEN (không gọi goiSanSang): vào nền ~1–3 s sau khi mở (XA ngưỡng 10 s), ở nền ≥ 10 s, quay lại → chấm bằng NHẬT KÝ khung (soát vòng 3 lỗi 4):
# hẹn cũ không được kết tội gói; chỉ kết tội sau ≥ 10 s ở trước mặt kể từ "quay lại". Safari làm nóng trước (lượt 6: Safari mở lạnh mất ~7 s); không ra Internet.
xcrun simctl openurl "$UDID" "https://localhost:$GOI_CONG/" > /dev/null 2>&1; sleep 8
phuc NEN; mo_cho; cho_tai
bao_sau() { grep '^BAO {"goi"' "$LOGT" | tail -n +"$(( $1 + 1 ))" | sed 's/.*"goi":"\([A-Z0-9]*\)".*/\1/' | tr '\n' ' '; }
N=$(dem '^BAO {"goi"'); mo; sleep 1
( xcrun simctl openurl "$UDID" "https://localhost:$GOI_CONG/" > /dev/null 2>&1 & ); sleep 4; anh d8_o_nen.png; sleep 12
xcrun simctl launch "$UDID" "$APP_ID" > /dev/null
for _ in $(seq 1 30); do SAU=$(bao_sau "$N"); [ "${SAU#*THU1}" != "$SAU" ] && break; sleep 1; done
GOI=$(echo "$SAU" | awk '{print $NF}'); ghi "    · gói báo từ lúc mở: $SAU"
xcrun simctl spawn "$UDID" log show --last 5m --predicate 'process == "App"' --style compact 2>/dev/null | grep 'TQDKhung' > "$TAM2/log_d8.txt" || true
# giây tính từ dòng "mở gói <S7>-… (đang thử)": vào nền · quay lại (dòng ĐẦU SAU vào nền) · hết giờ; thiếu → -1
read -r NEN_S LAI_S HET_S < <(node -e 'const l=require("fs").readFileSync(process.argv[1],"utf8").split("\n");const t=(s)=>Date.parse(s.slice(0,23).replace(" ","T"));
  let i=-1;l.forEach((s,k)=>{if(s.includes("mở gói "+process.argv[2]+"-")&&s.includes("(đang thử)"))i=k});
  const tim=(tu,m)=>{for(let k=tu+1;k<l.length&&tu>=0;k++)if(l[k].includes(m))return k;return -1};
  const a=tim(i,"vào nền khi đang thử"),b=tim(a,"quay lại khi đang thử"),c=tim(i,"không báo sẵn sàng");
  const g=(k)=>k<0||i<0?-1:((t(l[k])-t(l[i]))/1000).toFixed(1);console.log(g(a),g(b),g(c))' "$TAM2/log_d8.txt" "$S7")
ghi "    · nhật ký D8 (giây từ lúc mở gói NEN): vào nền $NEN_S · quay lại $LAI_S · hết giờ $HET_S"
giua() { awk -v x="$1" -v a="$2" -v b="$3" 'BEGIN{exit !(x>=a && x<=b)}'; }
ca "8a vào nền XA ngưỡng: ≤ 5 s sau khi mở gói thử" giua "$NEN_S" 0 5
ca "8b ở nền ≥ 10 s (hẹn 10 s cũ đã quá hạn khi còn ở nền), nhật ký có 'quay lại'" awk -v n="$NEN_S" -v q="$LAI_S" 'BEGIN{exit !(n>=0 && q-n>=10)}'
ca "8c kết tội ≥ 9,5 s SAU khi quay lại (không kết tội ngay)" awk -v q="$LAI_S" -v h="$HET_S" 'BEGIN{exit !(q>=0 && h-q>=9.5 && h-q<=16)}'
ca "8d rồi về THỬ 1" la THU1

# Gói LON: nơi đặt gói trả 50 MB cho index.html đã ký vài KB → khung ngắt tải ngay khi vượt `co` (không đọc hết vào bộ nhớ), không nhận gói
phuc LON; mo_cho; sleep 12
ca "9a khung NGẮT tải tệp lớn hơn co (nơi đặt gói thấy App bỏ giữa chừng)" grep -q '^NGAT /index.html' "$LOGG"
mo_cho; ca "9b không nhận gói LON, vẫn THỬ 1" la THU1
sleep 12 # để lượt tải LON lần 2 kết thúc trước khi đổi thư mục phục vụ (lượt 7: đổi giữa chừng)

# Gói CHAM: nơi đặt gói nhả goi.json 1 byte / giây (mỗi lần nhận cách < 15 s chờ) → khung ngắt theo hạn tổng 15 s của cả lượt gọi (IOS-3 A1: timeoutIntervalForResource)
N=$(grep -c '^NGAT /goi.json' "$LOGG" || true); phuc CHAM; mo_cho; sleep 25
ca "11 goi.json nhả chậm: khung NGẮT trong ~15 s (App còn mở)" test "$(grep -c '^NGAT /goi.json' "$LOGG" || true)" -gt "$N"
# IOS-3 A1 — ca 11b: nơi đặt gói nhả ĐẦU trả lời 1 byte / giây (không bao giờ xong đầu) → khung ngắt theo hạn tổng 15 s (bản IOS-2: chờ mãi)
# Mốc = lúc App đã chạy (mo_cho xong) — lượt 4 đo từ TRƯỚC khi tắt / mở App nên 37 s dù App bỏ goi.json 19 s sau khi mở (nhật ký App). Bản IOS-2: chờ mãi.
N=$(grep -c '^NGAT /goi.json' "$LOGG" || true); phuc CHAMDAU; mo_cho; T0=$(date +%s)
for _ in $(seq 1 45); do [ "$(grep -c '^NGAT /goi.json' "$LOGG" || true)" -gt "$N" ] && break; sleep 1; done
T11B=$(( $(date +%s) - T0 )); ghi "    · 11b: nơi đặt gói thấy App ngắt sau $T11B s kể từ lúc App chạy"
ca "11b goi.json nhả chậm ĐẦU trả lời: khung NGẮT trong ≤ 30 s kể từ lúc App chạy (hạn tổng 15 s)" test "$(grep -c '^NGAT /goi.json' "$LOGG" || true)" -gt "$N" -a "$T11B" -le 30
mo_cho; ca "11c sau khi ngắt, App vẫn chạy THỬ 1" la THU1

for X in KY THIEU BAM CAUNOI CU; do # số ký KY…CAUNOI > gói đang chạy → bị loại đúng vì lỗi của nó; CU ký số 1
  I=$(tai_index); phuc "$X"; mo_cho; sleep 8; mo_cho
  ca "3 gói $X (sai chữ ký / thiếu tệp / sai băm giữ cỡ / cau_noi 5 / số cũ): không nhận, vẫn THỬ 1" la THU1
  case $X in BAM) ca "3 BAM: khung CÓ tải index.html (bị loại ở phép so băm, không ở cỡ)" test "$(tai_index)" -gt "$I";;
    CU) ca "3 CU: số 1 ≤ gói đang chạy → không tải tệp nào" test "$(tai_index)" = "$I";; esac
done

phuc DUNG
mo_cho; sleep 6; mo_cho; ca "4a dung: true → mở lại lần 1 về gói gốc" la GOC
mo_cho; ca "4b mở lại lần 2 vẫn gói gốc" la GOC
anh d4_goc.png

# B5: gói CUA (đã báo sẵn sàng) gọi WebView.setServerBasePath + tên lớp mã hoá → <gói>/assets. Khoá ở TQDRouter: màn tải lại VẪN gói CUA
# (báo lần 2); cửa mở → màn trắng (không báo lần 2).
phuc CUA; mo_cho; cho_tai
N=$(dem '^BAO {"goi":"CUA"'); mo_cho; ca "6a (chuẩn bị) chạy gói CUA" la CUA
cho_dong '^BAO {"cua"' 0 20; sleep 8
ghi "    · thử đổi gói: $(grep '^BAO {"cua"' "$LOGT" | tail -1 | cut -c5-)"
ca "6b App web gọi setServerBasePath (WebView + tên lớp mã hoá): bị chặn, màn tải lại vẫn gói CUA (B5)" test "$(dem '^BAO {"goi":"CUA"')" = "$((N + 2))"
anh d6_cua.png

# Gói THU2B = sha THỬ 2 (đã vào danh sách hỏng ở ca 2) ký lại SỐ MỚI, lần này báo sẵn sàng → khung tải + chạy (hỏng theo (sha, số) — soát vòng 3 lỗi 5)
phuc THU2B; mo_cho; cho_tai; mo_cho; ca "10 sha từng hỏng ký lại số mới → tải lại, chạy" test "$GOI:$MA" = "THU2B:$S2"

# IOS-3 A4 — ca 12: tắt App khi đang thử gói (gói TAT không goiSanSang) → lần mở sau gói vào danh sách hỏng, chạy gói tốt trước (THU2B)
# Lượt 4: sang ca 12 NGAY sau ca 10 → tắt App khi THU2B còn đang thử (chưa kịp goiSanSang; CUA báo sau 3,5 s) → THU2B vào danh sách hỏng (đúng luật D12),
# 12b thấy CUA. Chờ 8 s cho THU2B báo sẵn sàng, rồi xác nhận nó là gói tốt TRƯỚC khi thử gói TAT.
sleep 8
phuc TAT; mo_cho; TRUOC=$GOI; ca "12 (chuẩn bị) THU2B đã báo sẵn sàng → là gói tốt đang chạy trước gói TAT" la THU2B
cho_tai
I=$(tai_index); N=$(dem '^BAO {"goi":"TAT"'); mo
ca "12a (chuẩn bị) mở App → gói TAT đang thử" cho_dong '^BAO {"goi":"TAT"' "$N" 20
sleep 2; xcrun simctl terminate "$UDID" "$APP_ID" > /dev/null 2>&1 # tắt trước 10 giây
mo_cho; ca "12b tắt App khi đang thử → mở lại chạy gói tốt trước gói TAT" la "$TRUOC"
sleep 8; ca "12c gói TAT vào danh sách hỏng: không tải lại" test "$(tai_index)" = "$I"

phuc THU1B # B4: bản App mới (đổi số phiên bản + gốc MỚI số lớn hơn) → lần mở đầu chạy gói gốc, xoá gói đã tải; goi.json ký TRƯỚC gốc mới bị loại
mo_cho; cho_tai; mo_cho; ca "5a (chuẩn bị) chạy THỬ 1 ký lại (số $((SO0 + 13)))" la THU1
echo $((SO0 + 20)) > "$APP_D/public/goi_so.txt"
/usr/libexec/PlistBuddy -c "Set :CFBundleVersion 2" "$APP_D/Info.plist" && xcrun simctl install "$UDID" "$APP_D"
mo_cho; ca "5b bản App mới từ Store → chạy gói gốc" la GOC
ghi "    · thư mục gói trên máy sau lần mở đầu của bản App mới: '$(goi_tren_may)'"
sleep 8; mo_cho; ca "5c goi.json ký trước gói gốc mới (số $((SO0 + 13)) < $((SO0 + 20))): không nhận, vẫn gốc (gốc mới thắng)" la GOC

# B3: địa chỉ http: → khung không gọi tới (bản chép thứ 3, nơi đặt gói http cổng 8792 phục vụ cùng thư mục)
APP_H="$TAM2/h/App.app"; mkdir -p "$TAM2/h"; cp -R "$APP_D" "$APP_H"
/usr/libexec/PlistBuddy -c "Set :TQDGoiDiaChi http://localhost:8792/goi.json" "$APP_H/Info.plist"
node cong_cu/pos_gia.js 8792 --phuc-vu "$PV" > "$KQ/may_goi_http.log" 2>&1 & HTTP_PID=$!
phuc THU1; cai_lai "$APP_H"; mo_cho; sleep 8; mo_cho
ca "7 địa chỉ http: → không tải gì, vẫn gói gốc (B3 chỉ https)" test "$GOI:$(grep -c 'GET /goi.json' "$KQ/may_goi_http.log")" = "GOC:0"
kill $HTTP_PID 2>/dev/null

# IOS-6 C1: gói "không báo" chặn lời gọi goiSanSang của App web — dòng "dau" của THU2 / NEN / TAT phải mang "chan":true
CA_CHAN=$(grep '^BAO {"nhat_ky":"\(THU2\|NEN\|TAT\)","su":"dau"' "$LOGT")
# IOS-7 B2: dấu hiệu dương tính — SỐ lời goiSanSang THẬT của App web mà đoạn tiêm chặn (không chỉ cờ "chan" gói tự khai ở dòng dau) phải ≥ 1
SO_CHAN=$(grep '^BAO {"nhat_ky":"\(THU2\|NEN\|TAT\)","su":"goi_goiSanSang"' "$LOGT" | grep -c '"chan":true')
ghi "    · gói không báo: $(echo "$CA_CHAN" | grep -c '"chan":true') dòng dau chặn · lời gọi goiSanSang bị chặn: $SO_CHAN"
ca "C1 gói không báo (THU2, NEN, TAT) chặn goiSanSang của chính App web" test -n "$CA_CHAN" -a "$(echo "$CA_CHAN" | grep -vc '"chan":true')" = 0 -a "${SO_CHAN:-0}" -ge 1
grep '^BAO {"nhat_ky"' "$LOGT" | cut -c5- > "$KQ/nhat_ky_goi_thu.jsonl"
xcrun simctl spawn "$UDID" log show --last 90m --predicate 'process == "App"' --style compact 2>/dev/null | grep -E 'TQDGoi|TQDKhung' > "$KQ/log_tu_cap_nhat.txt" || true

buoc "C2 trang thu cau noi" cau_noi_c
ghi "  · ket_qua_cau_noi.json: $(grep -c '"id"' "$KQ/ket_qua_cau_noi.json" 2>/dev/null || echo 0) lời gọi có kết quả"
fi
# ===================== IOS-3 bản nộp + ảnh App Store =====================
if [ "$PHAN" != goi ]; then source ci/mac_nop.sh; fi
ghi "- Tổng: $(( $(date +%s) - BAT )) s · $([ $HONG = 0 ] && echo 'ĐẠT' || echo 'HỎNG')"
exit $HONG
