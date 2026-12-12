# ci/mac_nop.sh — IOS-3 phần "nop" của ci/mac_dung.sh (nạp bằng `source`, dùng chung ghi / buoc / HONG / KQ / TT / APP / APP_ID của mac_dung.sh).
# E3: ảnh App Store — 6 màn × 2 cỡ (1206×2622: iPhone 17 Pro / 17 / 16 Pro · 1320×2868: iPhone 17 Pro Max / 16 Pro Max), thanh trạng thái 9:41 pin đầy,
#     App web cùng gói (POS giả --anh: dữ liệu mẫu từ bản demo, khách mẫu 0900 000 000). Mỗi màn = BẢN CHÉP App.app (Debug, phần IOS-1) có:
#     public/anh_may_mau.js nạp đầu <head> (cong_cu/anh_app_store/hat_giong.js: nạp localStorage máy mẫu, đổi đường dẫn sang màn cần chụp, bấm hộ nút nếu cần).
#     Ảnh → cong_cu/anh_app_store/png_rgb.js (RGB không alpha, đúng cỡ) → $KQ/anh/<cỡ>/<số>_<tên>.png. Không sửa ảnh.
# C3: ci/dung_ban_nop.sh --khong-ky với khoá THỬ ghi TẠM vào ci/goi_that.json (tạo lúc chạy, KHÔNG commit, chép lại bản gốc khi xong) → kiem ĐẠT;
#     4 bản chép hỏng (public/pos_gia.txt · TQDGoiKhoa rỗng · câu vị trí sai một chữ · bản như bản chép chụp ảnh: anh_may_mau.js + server.appStartPath)
#     → kiem HỎNG; liệt kê *.xcprivacy trong App. IOS-4: xem chú thích C3 dưới (6 bản hỏng trên bản ĐỦ, mỗi bước `|| exit 1`, "khong anh").
ghi "## IOS-3 bản nộp + ảnh App Store"
kill ${POS_PID:-} ${POS2_PID:-} ${GOI_PID:-} 2>/dev/null; sleep 2 # POS giả IOS-1 còn chạy ở phần nop (bỏ bước "mất POS") → nhả cổng $CONG cho POS giả --anh
TAM3=$(mktemp -d)
LOGA="$KQ/pos_gia_anh.log"
# IOS-ANH: có dữ liệu công khai thật của quán (chat lấy bằng menu_that.yml) → POS giả trả NGUYÊN byte các cửa công khai + ảnh thật; khách mẫu khớp hạng thật
THAT=; [ -d viec/IOS-ANH/pos_that/api ] && THAT=viec/IOS-ANH/pos_that
node cong_cu/pos_gia.js "$CONG" --anh ${THAT:+--that "$THAT"} > "$LOGA" 2>&1 & POS3_PID=$!
sleep 1
nop_ca() { local ten=$1; shift; if "$@"; then ghi "- ✓ N $ten"; else ghi "- ✗ N $ten"; HONG=1; fi; }
han() { # han <giây> <lệnh…> — chạy lệnh, quá hạn thì giết (macOS không có `timeout`); trả mã của lệnh (bị giết: ≠ 0)
  local g=$1; shift; "$@" & local p=$!; ( sleep "$g"; kill "$p" 2> /dev/null ) & local w=$!
  wait "$p"; local r=$?; kill "$w" 2> /dev/null; return $r; }
con_gio() { [ $(( $(date +%s) - BAT )) -lt 2340 ]; } # 39 phút từ đầu script: một ảnh ≤ ~90 s → còn chỗ cho dòng Tổng + chép kết quả (job 45 phút)

# ---------- E3 ảnh App Store ----------
# IOS-4 B3: màn 2 = nhóm đầu, màn 3 = món đầu nhóm đầu của menu thật (viec/IOS-4/menu_that.json); không có menu → "menu" + Phổ Nhĩ như IOS-3. Menu sai → rỗng → ảnh hỏng.
MAN_MENU=; MAN_MON=; read -r MAN_MENU MAN_MON < <(node cong_cu/anh_app_store/menu.js) || true
# IOS-ANH A4: dữ liệu thật → màn 2 = Menu đang mở hộp "Chọn nhóm món" (bấm nút .hl-chon), màn 3 = món đầu nhóm đầu có ảnh + mô tả, màn 6 = Ưu đãi (thay Mã thành viên)
BAM_MENU=; if [ -n "$THAT" ]; then MAN_MENU=; MAN_MON=; read -r MAN_MENU MAN_MON < <(node cong_cu/anh_app_store/menu.js --that "$THAT") || true; BAM_MENU="css:.hl-chon"; fi
MAN=("1_trang_chu|trangchu|" "2_menu|$MAN_MENU|$BAM_MENU" "3_mon|$MAN_MON|" "4_trac_nghiem|trangchu|Xem kết" "5_ke_hoach|kehoach|" "6_uu_dai|uudai|")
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
  node cong_cu/anh_app_store/hat_giong.js "$P/anh_may_mau.js" "$1" "$2" ${THAT:+--that "$THAT"} || return 1
  node -e '
    const fs = require("fs"); const p = process.argv[1];
    const h = fs.readFileSync(p + "/index.html", "utf8"); if (!/<head>/.test(h)) process.exit(1);
    fs.writeFileSync(p + "/index.html", h.replace("<head>", "<head><script src=\"/anh_may_mau.js\"></script>"));' "$P"
}
thanh_trang_thai() { # 9:41 pin đầy; lượt 2: bộ cờ dài không ăn (ảnh 2:09) → thử lại đúng bộ cờ phần IOS-1 (ảnh trang_chu_390 có 9:41)
  han 30 xcrun simctl status_bar "$1" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 --wifiBars 3 > /dev/null 2>&1 && return 0
  han 30 xcrun simctl status_bar "$1" override --time 9:41 --batteryLevel 100 --cellularBars 4 > /dev/null 2>&1; }
mo_app() { # mo_app <udid> <nhãn> — simctl launch ≤ 10 lần; hỏng cả 10 → ghi dòng lỗi cuối vào tom_tat (IOS-4: trước đây nuốt lỗi)
  # lỗi ra TỆP, không bọc `han` trong $(…): `sleep` canh giờ của han giữ ống → $(…) chờ đủ 30 s
  for _ in $(seq 1 10); do han 30 xcrun simctl launch "$1" "$APP_ID" > /dev/null 2> "$TAM3/mo_app.loi" && return 0; sleep 2; done
  echo "    · $2: simctl launch hỏng 10 lần — $(tail -1 "$TAM3/mo_app.loi" 2> /dev/null | cut -c1-160)" >> "$TT"; return 1; }
cho_goi() { # cho_goi <số lời gọi trước> — ≤ 45 s chờ App gọi POS giả
  for _ in $(seq 1 45); do [ "$(grep -c ' /api/' "$LOGA" || true)" -gt "$1" ] && return 0; sleep 1; done; return 1; }
chup_anh() { # chup_anh <udid> <cỡ WxH> <tên> <đường dẫn> <chữ nút>
  local U=$1 W=${2%x*} H=${2#*x} ra="$KQ/anh/$2/$3.png" n
  ban_chep "$4" "$5" || return 1
  han 30 xcrun simctl terminate "$U" "$APP_ID" > /dev/null 2>&1; han 60 xcrun simctl uninstall "$U" "$APP_ID" > /dev/null 2>&1
  han 120 xcrun simctl install "$U" "$TAM3/m/App.app" || return 1
  n=$(grep -c ' /api/' "$LOGA" || true)
  mo_app "$U" "$2/$3" || true
  cho_goi "$n" || true
  # IOS-4 lượt 5 (1206×2622: 5 màn "App không gọi POS giả trong 45 s", không lỗi nào được ghi) — chat 06.12 11:40 chọn (b): ghi lỗi + tắt, mở lại App 1 lần
  if [ "$(grep -c ' /api/' "$LOGA" || true)" -le "$n" ]; then
    echo "    · $2/$3: App không gọi POS giả trong 45 s — tắt + mở lại App 1 lần" >> "$TT"
    han 30 xcrun simctl terminate "$U" "$APP_ID" > /dev/null 2>&1; mo_app "$U" "$2/$3 (mở lại)" || true; cho_goi "$n" || true
  fi
  # lượt 2: POS giả nhận 0 lời gọi = App không chạy (ảnh ra màn hình chính iPhone) → hỏng, không chụp
  [ "$(grep -c ' /api/' "$LOGA" || true)" -gt "$n" ] || { echo "    · $2/$3: App không gọi POS giả trong 45 s, kể cả sau khi mở lại (App không chạy?)" >> "$TT"; return 1; }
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
  if [ -z "$MAN_MON" ]; then ghi "- ✗ N ảnh: menu_that.json sai — xem: node cong_cu/anh_app_store/menu.js"; HONG=1; return; fi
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
# IOS-4 A3: KHÔNG dựa `set -e` (bash tắt nó khi c3 chạy trong `if` của buoc — rà soát IOS-3 lỗi 1) → MỖI bước `|| exit 1`; hàm phụ c3_* ở ngoài c3.
# IOS-4 A5: bản thật chưa có cầu nối (gói main chưa gộp KH-IOS-WEB-1) → kiem HỎNG nhưng vẫn có App.app → vẫn thử 6 bản hỏng trên BẢN ĐỦ
# (bản chép bản thật + cầu nối GIẢ nếu thiếu — chỉ trong $TAM3, không phải bản nộp); kết luận bản thật (THAT) ở bước CUỐI.
c3_khoa_thu() { node -e '
  const c = require("crypto"); const fs = require("fs"); const g = JSON.parse(fs.readFileSync("ci/goi_that.json", "utf8"));
  g.khoa_cong_khai = Buffer.from(c.generateKeyPairSync("ed25519").publicKey.export({ format: "jwk" }).x, "base64url").toString("base64"); // khoá THỬ
  fs.writeFileSync("ci/goi_that.json", JSON.stringify(g, null, 2) + "\n");'; }
c3_tom_tat() { # c3_tom_tat <App.app> → số bản dựng, địa chỉ gói, *.xcprivacy trong App, loại dữ liệu PrivacyInfo
  echo "CFBundleVersion $(/usr/libexec/PlistBuddy -c 'Print :CFBundleVersion' "$1/Info.plist") · CFBundleShortVersionString $(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$1/Info.plist")"
  echo "TQDGoiDiaChi $(/usr/libexec/PlistBuddy -c 'Print :TQDGoiDiaChi' "$1/Info.plist")"
  echo "xcprivacy:"; (cd "$1" && find . -name '*.xcprivacy' | sort)
  echo "loại dữ liệu PrivacyInfo:"; plutil -p "$1/PrivacyInfo.xcprivacy" | grep -o 'NSPrivacyCollectedDataType[A-Z][A-Za-z]*' | sort -u
}
c3_ban_du() { # c3_ban_du <App.app thật> → $TAM3/du/App.app, kiem phải ĐẠT
  rm -rf "$TAM3/du" && mkdir -p "$TAM3/du" && cp -R "$1" "$TAM3/du/App.app" || return 1
  local P="$TAM3/du/App.app/public"
  [ -f "$P/cau_noi.json" ] || echo '{ "cau_noi": 1 }' > "$P/cau_noi.json" || return 1
  grep -rqs --include='*.js' goiSanSang "$P" || echo 'window.goiSanSang = function () {}; // cầu nối GIẢ — chỉ để thử bản hỏng' > "$P/cau_noi_gia.js" || return 1
  SO_BAN_DUNG=1 bash ci/kiem_ban_nop.sh "$TAM3/du/App.app" > "$KQ/c3_ban_du.log" 2>&1
}
hong_ban() { # hong_ban <tên> <số điều kiện sai> <chữ phải có ở dòng ✗> <lệnh sửa…> — bản chép bản ĐỦ sửa một chỗ → kiem HỎNG đúng số điều kiện, đúng chỗ
  local ten=$1 n=$2 dk=$3; shift 3
  rm -rf "$TAM3/h" && mkdir -p "$TAM3/h" && cp -R "$TAM3/du/App.app" "$TAM3/h/App.app" && "$@" "$TAM3/h/App.app" || return 1
  if SO_BAN_DUNG=1 bash ci/kiem_ban_nop.sh "$TAM3/h/App.app" > "$KQ/c3_hong_$ten.log" 2>&1; then echo "✗ bản hỏng '$ten' lại ĐẠT"; return 1; fi
  grep -q "^✗ BẢN NỘP HỎNG — $n điều kiện sai$" "$KQ/c3_hong_$ten.log" && grep '^✗ ' "$KQ/c3_hong_$ten.log" | grep -qF "$dk"
}
them_pos_gia() { echo http://localhost:8790 > "$1/public/pos_gia.txt"; }
khoa_rong() { plutil -replace TQDGoiKhoa -string "" "$1/Info.plist"; }
cau_sai() { local v; v=$(/usr/libexec/PlistBuddy -c 'Print :NSLocationWhenInUseUsageDescription' "$1/Info.plist") && [ "${v/đúng phí/đúng giá}" != "$v" ] \
  && plutil -replace NSLocationWhenInUseUsageDescription -string "${v/đúng phí/đúng giá}" "$1/Info.plist"; }
ban_chup_anh() { # như bản chép chụp ảnh E3: anh_may_mau.js + server.appStartPath ở capacitor.config.json gốc App (chủ quán 03.12)
  node cong_cu/anh_app_store/hat_giong.js "$1/public/anh_may_mau.js" "" && node -e 'const fs = require("fs"); const f = process.argv[1]; const c = JSON.parse(fs.readFileSync(f, "utf8"));
    c.server = Object.assign({}, c.server, { appStartPath: "menu" }); fs.writeFileSync(f, JSON.stringify(c));' "$1/capacitor.config.json"; }
co_map() { mkdir -p "$1/public/assets" && echo '{"version":3,"sources":[]}' > "$1/public/assets/index.js.map"; }
capacitor_http() { node -e 'const fs = require("fs"); const f = process.argv[1]; const c = JSON.parse(fs.readFileSync(f, "utf8"));
  c.plugins = Object.assign({}, c.plugins, { CapacitorHttp: { enabled: true } }); fs.writeFileSync(f, JSON.stringify(c));' "$1/capacitor.config.json"; }
c3() ( # vỏ con: ci/goi_that.json luôn được chép lại bản gốc khi ra
  cp ci/goi_that.json "$TAM3/goi_that.goc" || exit 1
  trap 'cp "$TAM3/goi_that.goc" ci/goi_that.json' EXIT
  c3_khoa_thu || exit 1
  THAT=0; SO_BAN_DUNG=1 bash ci/dung_ban_nop.sh "$TAM3/nop" --khong-ky > "$KQ/c3_dung_ban_nop.log" 2>&1 || THAT=$?
  A="$TAM3/nop/App.xcarchive/Products/Applications/App.app"; [ -f "$A/Info.plist" ] || { tail -30 "$KQ/c3_dung_ban_nop.log"; exit 1; }
  c3_tom_tat "$A" > "$KQ/c3_ban_nop.txt" || exit 1
  grep -q '^\./PrivacyInfo\.xcprivacy$' "$KQ/c3_ban_nop.txt" || exit 1
  grep -q 'NSPrivacyCollectedDataTypeOtherDataTypes' "$KQ/c3_ban_nop.txt" || exit 1
  grep -q 'NSPrivacyCollectedDataTypeOtherFinancialInfo' "$KQ/c3_ban_nop.txt" || exit 1
  c3_ban_du "$A" || exit 1
  hong_ban pos_gia 3 'không có public/pos_gia.txt' them_pos_gia || exit 1
  hong_ban khoa_rong 1 'Info.plist TQDGoiKhoa' khoa_rong || exit 1
  hong_ban cau_vi_tri 1 'câu xin vị trí' cau_sai || exit 1
  hong_ban ban_chup_anh 2 'anh_may_mau.js' ban_chup_anh || exit 1
  grep -q '^✗ capacitor.config.json (gốc App)' "$KQ/c3_hong_ban_chup_anh.log" || exit 1
  hong_ban co_map 1 '.map' co_map || exit 1
  hong_ban capacitor_http 1 'CapacitorHttp' capacitor_http || exit 1
  [ "$THAT" = 0 ] || exit 1
)
buoc "C3 ban nop khong ky + kiem (dat) + 6 ban hong" c3
[ -f "$KQ/c3_ban_nop.txt" ] && sed 's/^/    · /' "$KQ/c3_ban_nop.txt" >> "$TT"

# ---------- E3 sau C3 (lượt 1: E3 kẹt máy ảo tới hết giờ → C3 không kịp chạy) ----------
# IOS-4 A5: dòng đầu commit có "khong anh" ([mac] nop khong anh) → không chụp ảnh lượt này (chỉ bản nộp + bản hỏng)
case "$DONG" in *"khong anh"*) ghi "- (khong anh: bỏ chụp ảnh App Store lượt này)";; *) e3;; esac
kill $POS3_PID 2>/dev/null
rm -rf "$TAM3"
