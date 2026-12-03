#!/usr/bin/env bash
# ci/dung_ban_nop.sh <thư_mục_ra> [--khong-ky] — IOS-3 C1: dựng BẢN NỘP App Store (máy Mac).
#   gói web THẬT từ goi_web.json (POS thật, KHÔNG POS giả) → npx cap sync ios → đặt địa chỉ + khoá công khai gói tự cập nhật (ci/goi_that.json) vào Info.plist
#   của bản dựng (Info.plist trong kho giữ RỖNG — chép lại bản gốc khi xong) → xcodebuild archive Release cho iPhone thật → ci/kiem_ban_nop.sh.
# --khong-ky: CODE_SIGNING_ALLOWED=NO (thử trên Mac không bí mật). Mặc định: ký tự động bằng khoá App Store Connect — đọc TÊN biến môi trường
#   ASC_KEY_PATH, ASC_KEY_ID, ASC_ISSUER_ID, TEAM_ID (workflow của chat đặt từ GitHub Secrets). Script KHÔNG in, KHÔNG chép giá trị các biến này.
# SO_BAN_DUNG: số bản dựng (CFBundleVersion), số nguyên dương, tăng mỗi lần nộp. Phiên bản hiển thị (CFBundleShortVersionString): 1.0.0.
set -euo pipefail
GOC=$(cd "$(dirname "$0")/.." && pwd); cd "$GOC"
dung() { echo "✗ $*"; exit 1; }
[ -n "${1:-}" ] || dung "thiếu thư mục ra: bash ci/dung_ban_nop.sh <thư_mục_ra> [--khong-ky]"
RA=$1; KY=1; [ "${2:-}" = "--khong-ky" ] && KY=0
doc_that() { node -e "let j={};try{j=require(process.argv[1])}catch(e){};process.stdout.write(typeof j[process.argv[2]]==='string'?j[process.argv[2]]:'')" "$GOC/ci/goi_that.json" "$1"; }

# 1. ci/goi_that.json — dừng TRƯỚC khi dựng nếu thiếu
DIA=$(doc_that dia_chi); KHOA=$(doc_that khoa_cong_khai)
[[ "$DIA" =~ ^https://[a-z0-9.-]+/[^[:space:]]*$ ]] || dung "ci/goi_that.json: dia_chi phải là địa chỉ https:// (đang: '$DIA')"
node -e "const k=process.argv[1];process.exit(/^[A-Za-z0-9+\/]{43}=$/.test(k)&&Buffer.from(k,'base64').length===32?0:1)" "$KHOA" \
  || dung "chưa có khoá công khai thật — chủ quán tạo khoá theo hướng dẫn chat iPhone (ci/goi_that.json khoa_cong_khai: base64 của khoá Ed25519 32 byte)"

# 2. số bản dựng + biến ký (chỉ kiểm có / không — không in giá trị)
SO=${SO_BAN_DUNG:-}
[[ "$SO" =~ ^[1-9][0-9]{0,8}$ ]] || dung "SO_BAN_DUNG phải là số nguyên dương (số bản dựng, tăng mỗi lần nộp)"
if [ "$KY" = 1 ]; then
  THIEU=""; for v in ASC_KEY_PATH ASC_KEY_ID ASC_ISSUER_ID TEAM_ID; do [ -n "${!v:-}" ] || THIEU="$THIEU $v"; done
  [ -z "$THIEU" ] || dung "chế độ ký thiếu biến môi trường:$THIEU (workflow đặt từ GitHub Secrets) — hoặc chạy --khong-ky"
  [ -f "$ASC_KEY_PATH" ] || dung "ASC_KEY_PATH không trỏ tới tệp khoá App Store Connect"
fi
command -v xcodebuild > /dev/null || dung "cần máy Mac có Xcode (không thấy xcodebuild)"

# 3. gói web thật + cap sync
bash ci/lay_goi_web.sh www
[ ! -f www/pos_gia.txt ] || dung "gói web là bản POS giả (www/pos_gia.txt) — bản nộp phải dựng với POS thật"
npx cap sync ios

# 4. địa chỉ + khoá vào Info.plist của bản dựng (bản kho chép lại khi xong, kể cả khi hỏng)
PL=ios/App/App/Info.plist; TAM=$(mktemp -d); cp "$PL" "$TAM/Info.plist"
trap 'cp "$TAM/Info.plist" "$GOC/$PL"; rm -rf "$TAM"' EXIT
/usr/libexec/PlistBuddy -c "Set :TQDGoiDiaChi $DIA" -c "Set :TQDGoiKhoa $KHOA" "$PL"

# 5. archive Release cho iPhone thật
mkdir -p "$RA"; ARCH="$(cd "$RA" && pwd)/App.xcarchive"; rm -rf "$ARCH"
CHUNG=(-project ios/App/App.xcodeproj -scheme App -configuration Release -destination generic/platform=iOS -archivePath "$ARCH"
  CURRENT_PROJECT_VERSION="$SO" MARKETING_VERSION=1.0.0)
if [ "$KY" = 0 ]; then
  xcodebuild archive "${CHUNG[@]}" CODE_SIGNING_ALLOWED=NO > "$RA/xcodebuild.log" 2>&1 || { tail -40 "$RA/xcodebuild.log"; dung "xcodebuild archive (không ký) hỏng — log: $RA/xcodebuild.log"; }
else
  LOG="$TAM/xcodebuild.log" # log thô có thể chứa mã khoá / Team ID → để trong thư mục tạm (xoá khi xong); chỉ in bản đã che
  xcodebuild archive "${CHUNG[@]}" -allowProvisioningUpdates -authenticationKeyPath "$ASC_KEY_PATH" -authenticationKeyID "$ASC_KEY_ID" \
    -authenticationKeyIssuerID "$ASC_ISSUER_ID" DEVELOPMENT_TEAM="$TEAM_ID" CODE_SIGN_STYLE=Automatic > "$LOG" 2>&1 || {
    node -e "let s=require('fs').readFileSync(process.argv[1],'utf8');for(const v of ['ASC_KEY_PATH','ASC_KEY_ID','ASC_ISSUER_ID','TEAM_ID'])if(process.env[v])s=s.split(process.env[v]).join('<'+v+'>');
      process.stdout.write(s.split('\n').slice(-40).join('\n')+'\n')" "$LOG"; dung "xcodebuild archive (ký) hỏng (40 dòng cuối log ở trên, đã che biến ký)"; }
fi

# 6. kiểm bản nộp
bash ci/kiem_ban_nop.sh "$ARCH"
echo "✓ bản nộp: $ARCH (số bản dựng $SO, phiên bản 1.0.0, $([ "$KY" = 1 ] && echo 'đã ký' || echo 'KHÔNG ký'))"
