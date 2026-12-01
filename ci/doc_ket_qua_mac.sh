#!/usr/bin/env bash
# ci/doc_ket_qua_mac.sh <nhanh> <sha_day_du> [<thu_muc_ra>] — đọc kết quả máy Mac (nhánh ket-qua-mac, do mac.yml ghi). Chat viết 01.12.
# In tom_tat.md + 40 dòng cuối log; có <thu_muc_ra> thì chép cả thư mục kết quả (ảnh) ra đó. Không có kết quả → thoát 2 (máy Mac chưa chạy xong).
set -euo pipefail
# Không tham số (người gác chỉ cho `bash <tệp>` trơn): nhánh đang đứng, SHA = commit [mac] gần nhất, ra viec/<MÃ>/so_anh/mac (máy sửa 01.12, IOS-1).
NHANH=${1:-$(git branch --show-current)}; SHA=${2:-$(git log -1 --format=%H --grep='\[mac\]')}; RA=${3:-}
if [ $# -eq 0 ] && [[ "$NHANH" == viec/* ]]; then RA="$NHANH/so_anh/mac"; fi
git fetch -q origin ket-qua-mac
D="ket_qua/$NHANH/$SHA"
if ! git cat-file -e "FETCH_HEAD:$D" 2>/dev/null; then echo "· chưa có kết quả máy Mac cho $NHANH $SHA"; exit 2; fi
echo "== kết quả job: $(git show "FETCH_HEAD:$D/ket_qua_job.txt" 2>/dev/null || echo '?') · mã thoát script: $(git show "FETCH_HEAD:$D/ma_thoat.txt" 2>/dev/null || echo '?')"
git show "FETCH_HEAD:$D/tom_tat.md" 2>/dev/null || echo "(không có tom_tat.md)"
echo "== 40 dòng cuối log"; git show "FETCH_HEAD:$D/log.txt" 2>/dev/null | tail -40 || true
if [ -n "$RA" ]; then mkdir -p "$RA"; git archive FETCH_HEAD "$D" | tar -x -C "$RA" --strip-components=4; echo "✓ đã chép kết quả ra $RA"; fi
