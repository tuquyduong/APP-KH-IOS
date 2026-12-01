#!/usr/bin/env bash
# ci/mac_dung.sh <thư_mục_kết_quả> — IOS-1 C1. Chạy trên macos-15 của .github/workflows/mac.yml: KHÔNG bí mật, KHÔNG ký.
# npm ci → POS giả (cong_cu/pos_gia.js) → gói web (ci/lay_goi_web.sh --pos-gia) → cap sync ios → xcodebuild iPhone ảo (không ký)
# → bật iPhone ảo → cài + mở App → chụp trang_chu_390.png → dừng POS giả → mở lại App → chụp mat_mang.png. Ghi tom_tat.md. Bước nào hỏng → thoát ≠ 0.
set -uo pipefail
[ -n "${1:-}" ] || { echo "✗ thiếu thư mục kết quả"; exit 1; }
KQ=$(mkdir -p "$1" && cd "$1" && pwd)
cd "$(dirname "$0")/.."
CONG=8790; POS="http://localhost:$CONG"; APP_ID=com.tuquyduong.app; DD="$PWD/build_mac"
TT="$KQ/tom_tat.md"; HONG=0; BAT=$(date +%s)
echo "# Máy Mac — IOS-1 C1 ($(git rev-parse --short HEAD), $(date -u '+%d.%m.%Y %H:%M UTC'))" > "$TT"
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
# Cấu hình THẬT mà App đọc (cap sync sinh) — không server.url, không CapacitorHttp; gói có goi_web.txt
khong_server_url() { [ -f ios/App/App/public/goi_web.txt ] && node -e '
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
buoc "mo App" xcrun simctl launch "$UDID" "$APP_ID" && cho_ve
buoc "chup trang_chu_390" chup trang_chu_390.png
ghi "- POS giả nhận $(grep -c ' /api/' "$KQ/pos_gia.log") lời gọi /api"

# Mất mạng: iPhone ảo dùng mạng máy Mac, không tắt riêng được → dừng POS giả (App không gọi được máy chủ nào) rồi mở lại App.
kill $POS_PID 2>/dev/null; wait $POS_PID 2>/dev/null
xcrun simctl terminate "$UDID" "$APP_ID" > /dev/null 2>&1
buoc "mo lai App khi mat POS" xcrun simctl launch "$UDID" "$APP_ID" && sleep 20
buoc "chup mat_mang" chup mat_mang.png

xcrun simctl spawn "$UDID" log show --last 3m --predicate 'process == "App"' --style compact > "$KQ/log_app.txt" 2>&1 || true
ghi "- Tổng: $(( $(date +%s) - BAT )) s · $([ $HONG = 0 ] && echo 'ĐẠT' || echo 'HỎNG')"
exit $HONG
