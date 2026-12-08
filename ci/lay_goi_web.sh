#!/usr/bin/env bash
# ci/lay_goi_web.sh <thu_muc_ra> [--pos-gia <dia_chi>] — dựng gói web App KH từ goi_web.json (SHA ghi rõ) rồi chép dist/ → <thu_muc_ra>.
# Chỉ ĐỌC APP-KH (clone nông vào thư mục tạm, xoá khi xong). --pos-gia: dựng với POS giả (VITE_ND_API để trống → App tự dùng <POS>/api/nd).
# Chat viết 01.12 (trả lời Câu hỏi 1 IOS-1); máy được sửa (ci/** trong Phạm vi) — sửa xong commit rồi mới chạy.
# Không tham số (người gác chỉ cho `bash <tệp>` trơn): ra www/ với POS giả cong_cu/pos_gia.js (localhost:8790), ghi www/pos_gia.txt — kể cả khi goi_web.json đã có
# vite_pos_api (IOS-3: bản thử trên Linux không bao giờ gọi POS thật). Bản thật CHỈ khi ghi rõ thư mục ra: `bash ci/lay_goi_web.sh www` (ci/dung_ban_nop.sh).
set -euo pipefail
GOC=$(cd "$(dirname "$0")/.." && pwd)
doc() { node -e "const j=require(process.argv[1]); process.stdout.write(String(j[process.argv[2]]||''))" "$GOC/goi_web.json" "$1"; }
TRON=$#; RA=${1:-$GOC/www}; [ $# -eq 0 ] || shift
case "$RA" in *..*) RA=;; www|*/www) ;; *) RA=;; esac # danh sách CHO PHÉP (thư mục ra bị xoá rồi ghi lại): chỉ `www` / `…/www`
[ -n "$RA" ] || { echo "✗ thư mục ra phải là www hoặc …/www (không ..)"; exit 1; }
POS_GIA=""
if [ "${1:-}" = "--pos-gia" ]; then POS_GIA=${2:?thiếu địa chỉ POS giả}; fi
if [ -z "$POS_GIA" ] && [ "$TRON" -eq 0 ]; then POS_GIA=http://localhost:8790; echo "⚠ chạy trơn (thử trên Linux) → LUÔN dựng với POS giả $POS_GIA, không bao giờ POS thật (IOS-3)"; fi
SHA=$(doc sha); [ -n "$SHA" ] || { echo "✗ goi_web.json thiếu sha"; exit 1; }
if [ -n "$POS_GIA" ]; then POS=$POS_GIA; ND=""; else POS=$(doc vite_pos_api); ND=$(doc vite_nd_api); [ -n "$POS" ] || { echo "✗ goi_web.json thiếu vite_pos_api (bản thật)"; exit 1; }; fi
TAM=$(mktemp -d); trap 'rm -rf "$TAM"' EXIT
git init -q "$TAM/app"
git -C "$TAM/app" fetch -q --depth 1 https://github.com/tuquyduong/APP-KH "$SHA"
git -C "$TAM/app" checkout -q FETCH_HEAD
( cd "$TAM/app" && npm ci --no-audit --no-fund >/dev/null && VITE_POS_API="$POS" VITE_ND_API="$ND" npm run build >/dev/null )
[ -f "$TAM/app/dist/index.html" ] || { echo "✗ dựng xong nhưng không có dist/index.html"; exit 1; }
rm -rf "$RA"; mkdir -p "$(dirname "$RA")"; cp -r "$TAM/app/dist" "$RA"
echo "$SHA" > "$RA/goi_web.txt"
date +%s > "$RA/goi_so.txt" # số đã ký của gói gốc (IOS-2 vòng sửa 4): goi.json tự cập nhật phải ký số LỚN HƠN mới được nhận
echo "$POS" > "$RA/pos_goc.txt" # IOS-5 B2: gốc POS MANG SẴN cho thẻ Ví (khung đọc ở Bundle.main — gói tải về không đổi được); POS giả khi thử
if [ -n "$POS_GIA" ]; then echo "$POS_GIA" > "$RA/pos_gia.txt"; fi
echo "✓ gói web $SHA → $RA ($(du -sh "$RA" | cut -f1))"
