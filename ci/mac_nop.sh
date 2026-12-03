# ci/mac_nop.sh — IOS-3 phần "nop" của ci/mac_dung.sh (nạp bằng `source`, dùng chung ghi / buoc / HONG / KQ / TT / APP / APP_ID của mac_dung.sh).
# E3: ảnh App Store — 6 màn × 2 cỡ (1206×2622: iPhone 17 Pro / 17 / 16 Pro · 1320×2868: iPhone 17 Pro Max / 16 Pro Max), thanh trạng thái 9:41 pin đầy,
#     App web cùng gói (POS giả --anh: dữ liệu mẫu từ bản demo, khách mẫu 0900 000 000). Mỗi màn = BẢN CHÉP App.app (Debug, phần IOS-1) có:
#     public/anh_may_mau.js nạp đầu <head> (cong_cu/anh_app_store/hat_giong.js: nạp localStorage máy mẫu, đổi đường dẫn sang màn cần chụp, bấm hộ nút nếu cần).
#     Ảnh → cong_cu/anh_app_store/png_rgb.js (RGB không alpha, đúng cỡ) → $KQ/anh/<cỡ>/<số>_<tên>.png. Không sửa ảnh.
# C3: ci/dung_ban_nop.sh --khong-ky với khoá THỬ ghi TẠM vào ci/goi_that.json (tạo lúc chạy, KHÔNG commit, chép lại bản gốc khi xong) → kiem ĐẠT;
#     4 bản chép hỏng (public/pos_gia.txt · TQDGoiKhoa rỗng · câu vị trí sai một chữ · bản như bản chép chụp ảnh: anh_may_mau.js + server.appStartPath)
#     → kiem HỎNG; liệt kê *.xcprivacy trong App.
ghi "## IOS-3 bản nộp + ảnh App Store"
kill ${POS_PID:-} ${POS2_PID:-} ${GOI_PID:-} 2>/dev/null; sleep 2 # POS giả IOS-1 còn chạy ở phần nop (bỏ bước "mất POS") → nhả cổng $CONG cho POS giả --anh
TAM3=$(mktemp -d)
LOGA="$KQ/pos_gia_anh.log"
node cong_cu/pos_gia.js "$CONG" --anh > "$LOGA" 2>&1 & POS3_PID=$!
sleep 1
nop_ca() { local ten=$1; shift; if "$@"; then ghi "- ✓ N $ten"; else ghi "- ✗ N $ten"; HONG=1; fi; }
han() { # han <giây> <lệnh…> — chạy lệnh, quá hạn thì giết (macOS không có `timeout`); trả mã của lệnh (bị giết: ≠ 0)
  local g=$1; shift; "$@" & local p=$!; ( sleep "$g"; kill "$p" 2> /dev/null ) & local w=$!
  wait "$p"; local r=$?; kill "$w" 2> /dev/null; return $r; }
con_gio() { [ $(( $(date +%s) - BAT )) -lt 2340 ]; } # 39 phút từ đầu script: một ảnh ≤ ~90 s → còn chỗ cho dòng Tổng + chép kết quả (job 45 phút)

# ---------- E3 ảnh App Store ----------
MAN=("1_trang_chu|trangchu|" "2_menu|menu|" "3_mon|mon/tra-pho-nhi-minh-muc|" "4_trac_nghiem|trangchu|Xem kết" "5_ke_hoach|kehoach|" "6_tai_khoan|mathanhvien|")
chon_may() { # chon_may <tên ưu tiên…> → "udid tên"
  node -e '
    const j = require(process.argv[1]); const ds = [];
    for (const [rt, l] of Object.entries(j.devices)) if (/iOS/.test(rt)) for (const d of l) ds.push({ ...d, rt });
    ds.sort((a, b) => a.rt.localeCompare(b.rt, undefined, { numeric: true }));
    const d = process.argv.slice(2).map((n) => ds.filter((x) => x.name === n).pop()).find(Boolean);
    if (d) console.log(d.udid, d.name + " · " + d.rt.split(".").pop());' "$KQ/may_ao.json" "$@"
}
ban_chep() { # ban_chep <đường dẫn màn> <chữ nút> → $TAM3/m/App.app — chỉ THÊM public/anh_may_mau.js + một dòng nạp nó đầu <head>; cấu hình Capacitor giữ nguyên
  # (lượt 2: server.appStartPath = "trangchu" → Capacitor đòi TỆP public/trangchu, không có → App tắt ngay, CAPBridgeViewController.swift:172)
  rm -rf "$TAM3/m"; mkdir -p "$TAM3/m"; cp -R "$APP" "$TAM3/m/App.app"; local P="$TAM3/m/App.app/public"
  node cong_cu/anh_app_store/hat_giong.js "$P/anh_may_mau.js" "$1" "$2" || return 1
  node -e '
    const fs = require("fs"); const p = process.argv[1];
    const h = fs.readFileSync(p + "/index.html", "utf8"); if (!/<head>/.test(h)) process.exit(1);
    fs.writeFileSync(p + "/index.html", h.replace("<head>", "<head><script src=\"/anh_may_mau.js\"></script>"));' "$P"
}
thanh_trang_thai() { # 9:41 pin đầy; lượt 2: bộ cờ dài không ăn (ảnh 2:09) → thử lại đúng bộ cờ phần IOS-1 (ảnh trang_chu_390 có 9:41)
  han 30 xcrun simctl status_bar "$1" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 --wifiBars 3 > /dev/null 2>&1 && return 0
  han 30 xcrun simctl status_bar "$1" override --time 9:41 --batteryLevel 100 --cellularBars 4 > /dev/null 2>&1; }
chup_anh() { # chup_anh <udid> <cỡ WxH> <tên> <đường dẫn> <chữ nút>
  local U=$1 W=${2%x*} H=${2#*x} ra="$KQ/anh/$2/$3.png" n
  ban_chep "$4" "$5" || return 1
  han 30 xcrun simctl terminate "$U" "$APP_ID" > /dev/null 2>&1; han 60 xcrun simctl uninstall "$U" "$APP_ID" > /dev/null 2>&1
  han 120 xcrun simctl install "$U" "$TAM3/m/App.app" || return 1
  n=$(grep -c ' /api/' "$LOGA" || true)
  for _ in $(seq 1 10); do han 30 xcrun simctl launch "$U" "$APP_ID" > /dev/null 2>&1 && break; sleep 2; done
  for _ in $(seq 1 45); do [ "$(grep -c ' /api/' "$LOGA" || true)" -gt "$n" ] && break; sleep 1; done
  # lượt 2: POS giả nhận 0 lời gọi = App không chạy (ảnh ra màn hình chính iPhone) → hỏng, không chụp
  [ "$(grep -c ' /api/' "$LOGA" || true)" -gt "$n" ] || { echo "    · $2/$3: App không gọi POS giả trong 45 s (App không chạy?)" >> "$TT"; return 1; }
  thanh_trang_thai "$U" || echo "    · $2/$3: không đặt được thanh trạng thái 9:41" >> "$TT"
  sleep 10
  rm -f "$TAM3/tho.png"
  for lan in 1 2 3; do
    han 60 xcrun simctl io "$U" screenshot --type=png --mask=ignored "$TAM3/tho.png" > /dev/null 2>&1 && [ "$(stat -f %z "$TAM3/tho.png")" -gt 300000 ] && break; sleep 8
  done
  [ -f "$TAM3/tho.png" ] || return 1
  mkdir -p "$(dirname "$ra")"
  node cong_cu/anh_app_store/png_rgb.js "$TAM3/tho.png" "$ra" "$W" "$H" >> "$KQ/anh_png.log" 2>&1 || { cp "$TAM3/tho.png" "$KQ/anh/$2/HONG_$3.png"; return 1; }
  [ "$(stat -f %z "$ra")" -gt 300000 ] || return 1
  echo "    · $2/$3.png: $(stat -f %z "$ra") byte · POS giả nhận $(( $(grep -c ' /api/' "$LOGA" || true) - n )) lời gọi" >> "$TT"
}
e3() { # lượt 1 (dadf04f): kẹt ở bước bật iPhone 17 Pro Max tới hết 45 phút → mỗi lệnh máy ảo có hạn (han), bật xong mới chụp, hết giờ thì bỏ phần còn lại
  xcrun simctl shutdown "$UDID" > /dev/null 2>&1 || true # máy ảo phần IOS-1 không dùng nữa
  for CO in "1206x2622|iPhone 17 Pro|iPhone 17|iPhone 16 Pro" "1320x2868|iPhone 17 Pro Max|iPhone 16 Pro Max"; do
    IFS='|' read -r KC M1 M2 M3 <<< "$CO"
    if ! con_gio; then ghi "- ✗ N ảnh $KC: bỏ qua — sắp hết 45 phút máy Mac"; HONG=1; continue; fi
    U3=; TEN3=; read -r U3 TEN3 < <(chon_may "$M1" "$M2" ${M3:+"$M3"})
    if [ -z "${U3:-}" ]; then ghi "- ✗ N ảnh $KC: không có iPhone ảo ($M1 / $M2 ${M3:-})"; HONG=1; continue; fi
    local t0; t0=$(date +%s)
    han 60 xcrun simctl boot "$U3" > /dev/null 2>&1
    if ! han 300 xcrun simctl bootstatus "$U3" -b > /dev/null 2>&1; then ghi "- ✗ N ảnh $KC: $TEN3 không bật xong trong 300 s"; HONG=1
      han 60 xcrun simctl shutdown "$U3" > /dev/null 2>&1; continue; fi
    ghi "- iPhone ảo ảnh $KC: $TEN3 ($U3) · bật $(( $(date +%s) - t0 )) s"
    for m in "${MAN[@]}"; do
      IFS='|' read -r TEN DUONG BAM <<< "$m"
      if ! con_gio; then ghi "- ✗ N ảnh $KC $TEN: bỏ qua — sắp hết 45 phút máy Mac"; HONG=1; continue; fi
      nop_ca "ảnh $KC $TEN (/$DUONG${BAM:+ → bấm \"$BAM\"})" chup_anh "$U3" "$KC" "$TEN" "$DUONG" "$BAM"
    done
    han 60 xcrun simctl shutdown "$U3" > /dev/null 2>&1 || true
  done
}

# ---------- C3 bản nộp KHÔNG ký với khoá THỬ ----------
c3() ( # chạy trong vỏ con: ci/goi_that.json luôn được chép lại bản gốc khi ra
  set -e
  cp ci/goi_that.json "$TAM3/goi_that.goc"; trap 'cp "$TAM3/goi_that.goc" ci/goi_that.json' EXIT
  node -e '
    const c = require("crypto"); const fs = require("fs"); const g = JSON.parse(fs.readFileSync("ci/goi_that.json", "utf8"));
    g.khoa_cong_khai = Buffer.from(c.generateKeyPairSync("ed25519").publicKey.export({ format: "jwk" }).x, "base64url").toString("base64"); // khoá THỬ
    fs.writeFileSync("ci/goi_that.json", JSON.stringify(g, null, 2) + "\n");'
  SO_BAN_DUNG=1 bash ci/dung_ban_nop.sh "$TAM3/nop" --khong-ky > "$KQ/c3_dung_ban_nop.log" 2>&1 || { tail -30 "$KQ/c3_dung_ban_nop.log"; exit 1; }
  A="$TAM3/nop/App.xcarchive/Products/Applications/App.app"
  { echo "CFBundleVersion $(/usr/libexec/PlistBuddy -c 'Print :CFBundleVersion' "$A/Info.plist") · CFBundleShortVersionString $(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$A/Info.plist")"
    echo "TQDGoiDiaChi $(/usr/libexec/PlistBuddy -c 'Print :TQDGoiDiaChi' "$A/Info.plist")"
    echo "xcprivacy:"; (cd "$A" && find . -name '*.xcprivacy' | sort); } > "$KQ/c3_ban_nop.txt"
  grep -q '^./PrivacyInfo.xcprivacy$' "$KQ/c3_ban_nop.txt"
  hong_ban() { # hong_ban <tên> <lệnh sửa bản chép…> — bản chép sửa một chỗ → kiem phải HỎNG
    local ten=$1; shift; rm -rf "$TAM3/h"; mkdir -p "$TAM3/h"; cp -R "$A" "$TAM3/h/App.app"; "$@" "$TAM3/h/App.app"
    if bash ci/kiem_ban_nop.sh "$TAM3/h/App.app" > "$KQ/c3_hong_$ten.log" 2>&1; then echo "✗ bản hỏng '$ten' lại ĐẠT"; return 1; fi
    grep -q '✗' "$KQ/c3_hong_$ten.log"
  }
  them_pos_gia() { echo http://localhost:8790 > "$1/public/pos_gia.txt"; }
  khoa_rong() { plutil -replace TQDGoiKhoa -string "" "$1/Info.plist"; }
  cau_sai() { local v; v=$(/usr/libexec/PlistBuddy -c 'Print :NSLocationWhenInUseUsageDescription' "$1/Info.plist"); [ "${v/đúng phí/đúng giá}" != "$v" ]
    plutil -replace NSLocationWhenInUseUsageDescription -string "${v/đúng phí/đúng giá}" "$1/Info.plist"; }
  ban_chup_anh() { # như bản chép chụp ảnh E3: anh_may_mau.js + server.appStartPath ở capacitor.config.json gốc App (chủ quán 03.12)
    node cong_cu/anh_app_store/hat_giong.js "$1/public/anh_may_mau.js" ""
    node -e 'const fs = require("fs"); const f = process.argv[1]; const c = JSON.parse(fs.readFileSync(f, "utf8"));
      c.server = Object.assign({}, c.server, { appStartPath: "menu" }); fs.writeFileSync(f, JSON.stringify(c));' "$1/capacitor.config.json"; }
  hong_ban pos_gia them_pos_gia
  hong_ban khoa_rong khoa_rong
  hong_ban cau_vi_tri cau_sai
  hong_ban ban_chup_anh ban_chup_anh
  grep -q '✗ không có tệp nạp máy mẫu' "$KQ/c3_hong_ban_chup_anh.log"; grep -q '✗ capacitor.config.json (gốc App)' "$KQ/c3_hong_ban_chup_anh.log"
)
buoc "C3 ban nop khong ky + kiem (dat) + 4 ban hong" c3
[ -f "$KQ/c3_ban_nop.txt" ] && sed 's/^/    · /' "$KQ/c3_ban_nop.txt" >> "$TT"

# ---------- E3 sau C3 (lượt 1: E3 kẹt máy ảo tới hết giờ → C3 không kịp chạy) ----------
e3
kill $POS3_PID 2>/dev/null
rm -rf "$TAM3"
