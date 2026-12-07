#!/usr/bin/env bash
# .github/scripts/phat_goi.sh <che_do> [sha_thu] — chat iPhone viết 03.12 (IOS-GOI). Máy KHÔNG sửa (.github/** là file cấm). Chạy trong .github/workflows/goi.yml (có bí mật).
# Phát gói tự cập nhật cho App iPhone lên https://goi.tuquyduong.com (Cloudflare Pages, dự án tqd-goi) — CLAUDE.md §3:
#   (a) chỉ dựng từ main APP-KH (riêng chế độ `thu` được chỉ một SHA khác để kiểm khoá, KHÔNG BAO GIỜ phát),
#   (b) qua kiểm: gói thật (không POS giả, không localhost), có index.html + cau_noi.json + lời gọi goiSanSang (App web báo sẵn sàng — thiếu thì khung quay về sau 10 s),
#   (c) ký bằng khoá riêng TQD_GOI_KHOA_RIENG và KIỂM LẠI bằng khoá công khai trong ci/goi_that.json (lệch cặp khoá → dừng),
#   (d) cau_noi ≤ KHUNG_CAU_NOI (số cầu nối mọi bản App đang lưu hành hỗ trợ — nâng khi bản App mới lên Store và bản cũ đủ ít).
# che_do: tu_dong (theo giờ: chỉ phát khi main APP-KH khác gói đang phát) · phat (phát ngay main) · thu (dựng + ký + kiểm, KHÔNG phát) · dung (công tắc dừng: khung về gói gốc).
# Không in khoá. Kết quả tóm tắt → $RA/tom_tat.txt (job sau chép vào nhánh ket-qua-mac/ket_qua/goi/).
set -euo pipefail
CHE_DO=${1:?thiếu chế độ}; SHA_THU=${2:-}
KHUNG_CAU_NOI=${KHUNG_CAU_NOI:?}; DIA=https://goi.tuquyduong.com/goi.json
RA=${RA:-ket_qua}; mkdir -p "$RA"; TT="$RA/tom_tat.txt"; : > "$TT"
ghi() { echo "$*" | tee -a "$TT"; }
dung() { ghi "✗ $*"; exit 1; }
KHOA_CK=$(node -p "require('./ci/goi_that.json').khoa_cong_khai")
ghi "chế độ: $CHE_DO · giờ: $(date -u +%FT%TZ)"

# 1. SHA cần dựng
MAIN=$(git ls-remote https://github.com/tuquyduong/APP-KH refs/heads/main | cut -f1)
[[ "$MAIN" =~ ^[0-9a-f]{40}$ ]] || dung "không đọc được main APP-KH"
SHA=$MAIN
if [ "$CHE_DO" = thu ] && [ -n "$SHA_THU" ]; then
  SHA=$(git ls-remote https://github.com/tuquyduong/APP-KH | awk -v s="$SHA_THU" 'index($1,s)==1 && !f {print $1; f=1}')
  [[ "$SHA" =~ ^[0-9a-f]{40}$ ]] || dung "không thấy SHA $SHA_THU trong APP-KH"
fi
DANG=$(curl -fsS --max-time 20 "$DIA" 2>/dev/null | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{try{const g=JSON.parse(s);process.stdout.write((g.dung?'DUNG ':'')+g.sha)}catch{}})" || true)
ghi "main APP-KH: $MAIN · đang phát: ${DANG:-(chưa có)} · dựng: $SHA"
if [ "$CHE_DO" = tu_dong ] && [ "$DANG" = "$MAIN" ]; then ghi "✓ không có gì mới"; exit 0; fi
if [ "$CHE_DO" = tu_dong ] && [[ "$DANG" == DUNG* ]]; then ghi "⏸ đang bật công tắc dừng — tự động KHÔNG phát (bỏ dừng bằng commit [goi])"; exit 0; fi

# 2. dựng gói web THẬT (POS thật) từ SHA
node -e "const f='goi_web.json',j=require('./'+f);j.sha=process.argv[1];require('fs').writeFileSync(f,JSON.stringify(j,null,2)+'\n')" "$SHA"
bash ci/lay_goi_web.sh www
# Cloudflare Pages đọc _headers / _redirects làm CẤU HÌNH, KHÔNG phục vụ như tệp (→ 404) — App iPhone tải đủ từng tệp trong goi.json và bỏ cả gói nếu thiếu một tệp
# (lỗi thật 05–07.12: bản TestFlight không nhận gói nào). Hai tệp này chỉ dùng cho Cloudflare của App web, vô dụng trong App → bỏ khỏi gói TRƯỚC khi ký.
rm -f www/_headers www/_redirects
OUT=$(mktemp -d)/ra

if [ "$CHE_DO" = dung ]; then
  node ci/ky_goi.js --so "$(date +%s)" --dung www "$OUT" | tee "$OUT.log"
else
  # 3. kiểm gói
  [ ! -e www/pos_gia.txt ] || dung "gói là bản POS giả"
  [ -f www/index.html ] || dung "thiếu index.html"
  CN=$(node -p "try{require('./www/cau_noi.json').cau_noi}catch(e){0}")
  # Theo giờ: App web chưa sẵn sàng cho App iPhone (chưa có cầu nối, hoặc cần khung mới hơn) = CHỜ, không phải lỗi → thoát êm, không gửi thư báo hỏng mỗi giờ.
  if [ "$CHE_DO" = tu_dong ] && ! [[ "$CN" =~ ^[1-9][0-9]*$ ]]; then ghi "⏸ chờ: main APP-KH chưa có cau_noi.json (KH-IOS-WEB-1) — chưa phát"; exit 0; fi
  if [ "$CHE_DO" = tu_dong ] && [ "$CN" -gt "$KHUNG_CAU_NOI" ]; then ghi "⏸ chờ: gói cần cầu nối $CN > khung $KHUNG_CAU_NOI — chờ bản App mới, chưa phát"; exit 0; fi
  [[ "$CN" =~ ^[1-9][0-9]*$ ]] || dung "thiếu www/cau_noi.json (App web chưa có cầu nối iPhone — KH-IOS-WEB-1)"
  [ "$CN" -le "$KHUNG_CAU_NOI" ] || dung "gói cần cầu nối $CN > khung đang lưu hành hỗ trợ $KHUNG_CAU_NOI — chờ bản App mới"
  grep -rqs "goiSanSang" www --include='*.js' || dung "gói không gọi goiSanSang — khung sẽ quay về sau 10 giây"
  ! grep -rqsE "localhost:879[0-9]" www --include='*.js' --include='*.html' || dung "gói có địa chỉ máy thử (localhost)"
  # 4. ký
  node ci/ky_goi.js --so "$(date +%s)" www "$OUT" | tee "$OUT.log"
fi
# 5. khoá riêng (Secrets) phải đúng cặp với khoá công khai trong App (ci/goi_that.json)
grep -q "khoá CÔNG KHAI (Info.plist TQDGoiKhoa): $KHOA_CK\$" "$OUT.log" || dung "khoá riêng TQD_GOI_KHOA_RIENG KHÔNG cùng cặp với khoá công khai ci/goi_that.json — App sẽ bỏ mọi gói"
node -e "const {kiemGoi}=require('./ci/ky_goi.js');const r=kiemGoi(require('fs').readFileSync(process.argv[1]+'/goi.json'),process.argv[2],Number(process.argv[3]));
  if(r.ma!=='OK'){console.error('✗ kiểm lại bằng khoá công khai: '+r.ma);process.exit(1)}" "$OUT" "$KHOA_CK" "$KHUNG_CAU_NOI" || dung "goi.json không qua kiểm bằng khoá công khai"
ghi "✓ ký + kiểm đạt: $(tail -n +1 "$OUT.log" | head -1)"
printf '/goi.json\n  Cache-Control: no-cache, max-age=0\n/*\n  X-Robots-Tag: noindex, nofollow\n' > "$OUT/_headers"
printf 'User-agent: *\nDisallow: /\n' > "$OUT/robots.txt" # goi.tuquyduong.com chỉ để App iPhone tải gói — không cho máy tìm kiếm ghi nhận (ngoài goi.json, App không tải tệp này)
printf 'không có\n' > "$OUT/404.html" # tắt trả index.html cho đường dẫn lạ (Pages)

# 6. dự án Cloudflare Pages tqd-goi (tạo một lần, chạy lại vô hại) — cả chế độ thử, để chủ quán gắn tên miền goi.tuquyduong.com trước ngày phát
if [ -n "${CLOUDFLARE_API_TOKEN:-}" ] && [ -n "${CLOUDFLARE_ACCOUNT_ID:-}" ]; then
  if npx --yes wrangler@4 pages project list 2>/dev/null | grep -q "tqd-goi"; then ghi "✓ Cloudflare: dự án tqd-goi đã có"
  else npx --yes wrangler@4 pages project create tqd-goi --production-branch main > "$OUT.tao.log" 2>&1 && ghi "✓ Cloudflare: đã tạo dự án tqd-goi" \
    || { tail -8 "$OUT.tao.log"; dung "Cloudflare: không tạo được dự án tqd-goi (xem quyền API token: Account › Cloudflare Pages › Edit)"; }; fi
else ghi "· chưa có CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID"; fi
# 7. phát
if [ "$CHE_DO" = thu ]; then ghi "✓ chế độ thử: KHÔNG phát"; exit 0; fi
[ -n "${CLOUDFLARE_API_TOKEN:-}" ] && [ -n "${CLOUDFLARE_ACCOUNT_ID:-}" ] || dung "chưa có CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID trong GitHub Secrets — chưa phát"
npx --yes wrangler@4 pages deploy "$OUT" --project-name tqd-goi --branch main --commit-dirty=true > "$OUT.phat.log" 2>&1 || { tail -20 "$OUT.phat.log"; dung "phát lên Cloudflare hỏng"; }
sleep 20
MOI=$(curl -fsS --max-time 20 "$DIA" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{try{const g=JSON.parse(s);process.stdout.write((g.dung?'DUNG ':'')+g.sha)}catch{}})" || true)
ghi "✓ đã phát · goi.tuquyduong.com trả: ${MOI:-(chưa đọc được — có thể bộ nhớ đệm)}"
# 8. kiểm như App iPhone: tải TỪNG tệp trong goi.json từ chính địa chỉ thật, so cỡ + băm (bắt lỗi kiểu tệp không được phục vụ)
node -e "
const crypto=require('crypto');const goc=process.argv[1];
(async()=>{const g=await (await fetch(goc,{cache:'no-store'})).json();const hong=[];
for(const f of g.tep){try{const r=await fetch(new URL(f.duong_dan,goc),{cache:'no-store'});const b=Buffer.from(await r.arrayBuffer());
 if(!r.ok||b.length!==f.co||crypto.createHash('sha256').update(b).digest('hex')!==f.bam_sha256)hong.push(f.duong_dan+' ('+r.status+', '+b.length+'/'+f.co+')')}catch(e){hong.push(f.duong_dan+' ('+e.message+')')}}
if(hong.length){console.error('✗ App sẽ bỏ gói — tệp tải về sai: '+hong.join(', '));process.exit(1)}
console.log('✓ kiểm như App: '+g.tep.length+' tệp đúng cỡ + băm ('+g.sha.slice(0,7)+'-'+g.so+')')})().catch(e=>{console.error('✗ '+e.message);process.exit(1)})" "$DIA" | tee -a "$OUT.kiem.log" || dung "gói đã phát nhưng App iPhone sẽ KHÔNG nhận (xem dòng ✗ trên)"
ghi "$(tail -1 "$OUT.kiem.log")"
