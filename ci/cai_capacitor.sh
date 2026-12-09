#!/usr/bin/env bash
# ci/cai_capacitor.sh — cài ĐÚNG 8 gói Capacitor 8 (phiên bản ghim, chat chốt 01.12 — trả lời Câu hỏi 3 IOS-1) + sinh ios/ (một lần).
# Capacitor 8: CLI chạy Node ≥ 22 (khớp mac.yml node 22). Capacitor 9 KHÔNG dùng lúc này (geolocation chưa có bản 9; CLI 9 đòi Node 24).
# Đổi phiên bản / thêm gói = việc của chat (Câu hỏi), máy KHÔNG sửa danh sách này.
# IOS-5 (phiếu, chủ quán 07.12 21:50): + push-notifications, filesystem, share — bản 8.x khớp core 8.6.3 (hợp đồng cầu nối v2 hàm 9, 10, 12).
# IOS-6 (phiếu, câu 3 = C'): BỎ hai gói tệp + chia sẻ — khung tự làm TQDKhung.luuTep (hàm 12). Không cài lại.
set -euo pipefail
cd "$(dirname "$0")/.."
npm install --save-exact --no-audit --no-fund \
  @capacitor/core@8.6.3 @capacitor/cli@8.6.3 @capacitor/ios@8.6.3 \
  @capacitor/app@8.1.2 @capacitor/local-notifications@8.3.1 @capacitor/app-launcher@8.0.1 @capacitor/geolocation@8.2.6 \
  @capacitor/push-notifications@8.1.3
if [ ! -d ios ]; then
  [ -f www/index.html ] || { mkdir -p www; echo '<!doctype html><title>tam</title>' > www/index.html; }
  npx cap add ios
fi
if grep -q 'replit.internal' package-lock.json; then echo "✗ package-lock.json có địa chỉ nội bộ Replit (K2)"; exit 1; fi
echo "✓ Capacitor 8 + ios/ sẵn sàng"
