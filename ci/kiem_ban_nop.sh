#!/usr/bin/env bash
# ci/kiem_ban_nop.sh <App.app | App.xcarchive> — IOS-3 C2: soát BẢN NỘP trước khi gửi Apple. In từng dòng ✓ / ✗; có ✗ → thoát 1.
# Gói web bên trong: không POS giả, không trang thử cầu nối, không localhost (trừ đúng capacitor://localhost) / 127.0.0.1 / localhost:879x / pos_gia, không .map; CÓ cầu nối (cau_noi.json ≤ TQDKhung.CAU_NOI + goiSanSang — IOS-4); goi_web.txt = sha goi_web.json; có địa chỉ POS thật
# (goi_web.json vite_pos_api); goi_so.txt là số nguyên. Info.plist: TQDGoiDiaChi / TQDGoiKhoa = ci/goi_that.json (khoá khác rỗng), mã định danh, tên hiển thị,
# câu xin vị trí (CLAUDE.md §8, nguyên văn; khoá AlwaysAndWhenInUse trùng từng byte — ITMS-90683), không vị trí nền, chỉ iPhone, chỉ màn dọc. Có PrivacyInfo.xcprivacy. Không phải bản chép chụp ảnh App Store
# (không anh_may_mau.js; capacitor.config.json ở gốc App không có server.appStartPath / server.url).
# Chạy được trên Linux (Info.plist XML) và Mac (plist nhị phân → đổi sang XML bằng plutil vào thư mục tạm). Đọc ci/goi_that.json + goi_web.json cạnh script.
set -euo pipefail
GOC=$(cd "$(dirname "$0")/.." && pwd)
[ -n "${1:-}" ] || { echo "✗ thiếu đường dẫn: bash ci/kiem_ban_nop.sh <App.app | App.xcarchive>"; exit 1; }
VAO=${1%/}; APP=$VAO
case "$VAO" in *.xcarchive) APP=$(ls -d "$VAO"/Products/Applications/*.app 2>/dev/null | head -1 || true);; esac
[ -n "$APP" ] && [ -d "$APP" ] || { echo "✗ không thấy App.app trong $VAO"; exit 1; }
TAM=$(mktemp -d); trap 'rm -rf "$TAM"' EXIT
for f in Info.plist PrivacyInfo.xcprivacy; do
  [ -f "$APP/$f" ] || continue
  cp "$APP/$f" "$TAM/$f"
  if command -v plutil > /dev/null; then plutil -convert xml1 "$TAM/$f" > /dev/null || true; fi
done
node - "$GOC" "$APP" "$TAM" <<'JS'
const fs = require('fs'); const path = require('path');
const [GOC, APP, TAM] = process.argv.slice(2);
const { docPlist } = require(path.join(GOC, 'ci/doc_plist.js'));
const CAU = 'Vị trí chỉ dùng để giao hàng — hãy bấm khi bạn đang ở nơi nhận hàng. Định vị chính xác giúp đơn được giao đúng nơi, đúng phí.';
let hong = 0;
const ok = (dk, ten) => { console.log((dk ? '✓ ' : '✗ ') + ten); if (!dk) hong++; };
const json = (p) => { try { return JSON.parse(fs.readFileSync(path.join(GOC, p), 'utf8')); } catch { return {}; } };
const gw = json('goi_web.json'), gt = json('ci/goi_that.json');
const PUB = path.join(APP, 'public');
const tep = (d) => { try { return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? tep(path.join(d, e.name)) : [path.join(d, e.name)]); } catch { return []; } };
const ds = tep(PUB);
const chu = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };
const VAN = ds.filter((p) => /\.(html|js|mjs|css|json|txt|map|webmanifest|svg)$/i.test(p));
const rel = (p) => path.relative(APP, p);

ok(ds.length > 0 && fs.existsSync(path.join(PUB, 'index.html')), 'có gói web (public/index.html)');
ok(!fs.existsSync(path.join(PUB, 'pos_gia.txt')), 'không có public/pos_gia.txt (gói POS giả)');
const thu = VAN.filter((p) => chu(p).includes('TRANG_THU_CAU_NOI'));
ok(thu.length === 0, 'không có trang thử cầu nối' + (thu.length ? ' — ' + thu.map(rel).join(', ') : ''));
// IOS-4 A1: số 8791 TRẦN khớp mọi đoạn 4 chữ số trong js / css đã nén (chặn oan) → chỉ khớp đủ ngữ cảnh localhost:879x (POS giả 8790, nơi đặt gói thử 8791)
// chat + chủ quán 04.12: cho phép RIÊNG nguồn trang của khung `capacitor://localhost` (đúng chuỗi, không cổng / đường dẫn dính liền) — mọi localhost khác vẫn chặn
const boCap = (x) => x.replace(/capacitor:\/\/localhost(?![\w:.-])/g, '');
for (const [s, m] of [['localhost', /localhost/], ['127.0.0.1', /127\.0\.0\.1/], ['localhost:879x', /localhost:879[0-9]/], ['pos_gia', /pos_gia/]]) {
  const co = VAN.filter((p) => m.test(boCap(chu(p))));
  ok(co.length === 0, `gói web không chứa "${s}"` + (co.length ? ' — ' + co.slice(0, 3).map(rel).join(', ') : ''));
}
const map = ds.filter((p) => /\.map$/i.test(p));
ok(map.length === 0, 'không mang sourcemap (.map) vào bản nộp' + (map.length ? ' — ' + map.slice(0, 3).map(rel).join(', ') : ''));
// IOS-4 A2: BẮT BUỘC App web có cầu nối iPhone (hợp đồng cầu nối: cau_noi.json + goiSanSang)
const CN = ' — App web chưa có cầu nối iPhone — chờ App KH gộp KH-IOS-WEB-1';
let cn = null; try { cn = JSON.parse(chu(path.join(PUB, 'cau_noi.json'))); } catch {}
const coCn = !!cn && Number.isInteger(cn.cau_noi) && cn.cau_noi >= 1;
ok(coCn, 'public/cau_noi.json có { "cau_noi": <số nguyên ≥ 1> }' + (coCn ? '' : CN));
// chat + chủ quán 04.12 (CLAUDE.md §3 d): cau_noi của gói ≤ số cầu nối khung hỗ trợ — đọc từ khung (TQDKhung.swift `static let CAU_NOI`); không đọc được → hỏng
const khung = Number((/^\s*static let CAU_NOI = (\d+)\b/m.exec(chu(path.join(GOC, 'ios/App/App/TQDKhung.swift'))) || [])[1]);
ok(Number.isInteger(khung) && khung >= 1 && (!coCn || cn.cau_noi <= khung), // thiếu / sai dạng cau_noi.json đã hỏng ở dòng trên — không đếm hai lần
  `cau_noi của gói (${cn && cn.cau_noi}) ≤ số cầu nối khung hỗ trợ (${Number.isInteger(khung) ? khung : 'không đọc được TQDKhung.swift'})`);
const coGoi = ds.some((p) => /\.js$/i.test(p) && chu(p).includes('goiSanSang'));
ok(coGoi, 'gói web có goiSanSang trong một tệp .js' + (coGoi ? '' : CN));
ok(/^[0-9a-f]{40}$/.test(gw.sha || '') && chu(path.join(PUB, 'goi_web.txt')).trim() === gw.sha, 'goi_web.txt = sha goi_web.json (' + String(gw.sha || '?').slice(0, 7) + ')');
ok(!!gw.vite_pos_api && /^https:\/\//.test(gw.vite_pos_api) && VAN.some((p) => chu(p).includes(gw.vite_pos_api)), 'gói web có địa chỉ POS thật ' + (gw.vite_pos_api || '(goi_web.json thiếu vite_pos_api)'));
ok(/^[1-9][0-9]*$/.test(chu(path.join(PUB, 'goi_so.txt')).trim()), 'goi_so.txt là số nguyên (số đã ký của gói gốc)');
// IOS-3 (chủ quán 03.12): bản chép CHỤP ẢNH App Store (ci/mac_nop.sh) không được lọt thành bản nộp
const anh = ds.filter((p) => path.basename(p) === 'anh_may_mau.js' || (VAN.includes(p) && chu(p).includes('anh_may_mau')));
ok(anh.length === 0, 'không có tệp nạp máy mẫu chụp ảnh (anh_may_mau.js)' + (anh.length ? ' — ' + anh.map(rel).join(', ') : ''));
const CF = [path.join(APP, 'capacitor.config.json'), path.join(PUB, 'capacitor.config.json')].filter((p) => fs.existsSync(p)); // Capacitor đọc ở gốc App
const cf = CF.map((p) => { try { return JSON.parse(chu(p)); } catch { return null; } });
const sv = cf.map((c) => (c && c.server) || {});
ok(fs.existsSync(CF[0] || '') && CF[0] === path.join(APP, 'capacitor.config.json') && cf.every(Boolean) && !sv.some((s) => 'appStartPath' in s || 'url' in s),
  'capacitor.config.json (gốc App) đọc được, không có server.appStartPath / server.url');
ok(CF.length > 0 && !cf.some((c) => c && c.plugins && c.plugins.CapacitorHttp && c.plugins.CapacitorHttp.enabled), 'capacitor.config.json không bật CapacitorHttp (CLAUDE.md §3)');

let info = null; try { info = docPlist(chu(path.join(TAM, 'Info.plist'))); } catch (e) { console.log('  (Info.plist: ' + e.message + ')'); }
info = info || {};
const k32 = (k) => typeof k === 'string' && /^[A-Za-z0-9+/]{43}=$/.test(k) && Buffer.from(k, 'base64').length === 32;
ok(k32(gt.khoa_cong_khai), 'ci/goi_that.json có khoá công khai thật (base64 32 byte) — chưa có: chủ quán tạo khoá theo hướng dẫn chat iPhone');
ok(!!gt.dia_chi && info.TQDGoiDiaChi === gt.dia_chi, 'Info.plist TQDGoiDiaChi = ci/goi_that.json dia_chi');
ok(k32(info.TQDGoiKhoa) && info.TQDGoiKhoa === gt.khoa_cong_khai, 'Info.plist TQDGoiKhoa = ci/goi_that.json khoa_cong_khai (khác rỗng)');
const so = process.env.SO_BAN_DUNG; // IOS-4 A1: ci/dung_ban_nop.sh (và c3 máy Mac) chạy kiem với SO_BAN_DUNG của bản dựng
if (so) ok(String(info.CFBundleVersion) === so, `CFBundleVersion = SO_BAN_DUNG (${info.CFBundleVersion} / ${so})`); else console.log('· không có SO_BAN_DUNG — bỏ kiểm số bản dựng');
ok(info.CFBundleIdentifier === 'com.tuquyduong.app', 'mã định danh com.tuquyduong.app');
ok(info.CFBundleDisplayName === 'Tứ Quý Đường', 'tên hiển thị "Tứ Quý Đường"');
ok(info.NSLocationWhenInUseUsageDescription === CAU, 'câu xin vị trí đúng nguyên văn CLAUDE.md §8');
// chủ quán 04.12 13:13 (ITMS-90683, bản TestFlight 7): khai NSLocationAlwaysAndWhenInUseUsageDescription = câu §8 TRÙNG TỪNG BYTE — App vẫn KHÔNG xin Always
// so riêng với §8 (dòng trên đã đòi WhenInUse = §8 → hai câu trùng nhau từng byte); một khoá lệch = đúng 1 điều kiện sai (c3 hong_ban cau_vi_tri đếm 1)
ok(info.NSLocationAlwaysAndWhenInUseUsageDescription === CAU,
  'NSLocationAlwaysAndWhenInUseUsageDescription có, trùng từng byte câu WhenInUse + CLAUDE.md §8 (ITMS-90683)');
ok(!('NSLocationAlwaysUsageDescription' in info) && !(info.UIBackgroundModes || []).includes('location'),
  'không xin vị trí nền (không NSLocationAlwaysUsageDescription, không UIBackgroundModes location)');
ok(JSON.stringify(info.UIDeviceFamily) === '[1]', 'chỉ iPhone (UIDeviceFamily = [1])');
const huong = [].concat(info.UISupportedInterfaceOrientations || [], info['UISupportedInterfaceOrientations~iphone'] || []);
ok(huong.length > 0 && huong.every((h) => h === 'UIInterfaceOrientationPortrait'), 'chỉ màn dọc');
ok(fs.existsSync(path.join(APP, 'PrivacyInfo.xcprivacy')), 'có PrivacyInfo.xcprivacy');
// IOS-5 C5: thông báo "đơn sẵn sàng" cần entitlement aps-environment = production — ở App.entitlements của kho (bản không ký không mang entitlement), và ở
// archived-expanded-entitlements.xcent của bản ĐÃ ký nếu có
const aps = (s) => { try { return (docPlist(s) || {})['aps-environment']; } catch { return undefined; } };
const xcent = path.join(APP, 'archived-expanded-entitlements.xcent');
ok(aps(chu(path.join(GOC, 'ios/App/App/App.entitlements'))) === 'production' && (!fs.existsSync(xcent) || aps(chu(xcent)) === 'production'),
  'entitlement aps-environment = production (thông báo đẩy — App.entitlements' + (fs.existsSync(xcent) ? ' + bản ký' : '') + ')');
console.log(hong ? `✗ BẢN NỘP HỎNG — ${hong} điều kiện sai` : '✓ BẢN NỘP ĐẠT');
process.exit(hong ? 1 : 0);
JS
