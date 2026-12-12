#!/usr/bin/env node
// IOS-9 D2 — đột biến tay: chép các tệp bài thử đọc vào thư mục tạm, làm hỏng từng chỗ vá, chạy cong_cu/thu_IOS9.js (+ thu_IOS7 cho vế loi == nil) trên bản hỏng → phải ĐỎ.
// node viec/IOS-9/dot_bien_tay.js  → mỗi đột biến một dòng ✓ (bị bắt, kèm ca đỏ đầu tiên) / ✗ (lọt); dòng cuối "n bị bắt · m lọt".
// Đối chứng (bản chép chưa đột biến) phải XANH trọn; đột biến chỉ tính "bị bắt" khi bài thoát khác 0 và có dòng ✗. node_modules: liên kết tới bản của kho.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const GOC = path.resolve(__dirname, '..', '..');
const SW = 'ios/App/App/TQDKhung.swift', PL = 'ios/App/App/Info.plist', PV = 'ios/App/App/PrivacyInfo.xcprivacy', MD = 'ci/mac_dung.sh', CT = 'cong_cu/cham_trang_thu.js';
const TEP = [SW, 'ios/App/App/AppDelegate.swift', 'ios/App/App/SceneDelegate.swift', 'ios/App/App/TQDGoi.swift', PL, PV, MD, 'ci/doc_plist.js', 'capacitor.config.json',
  'cong_cu/doc_swift.js', CT, 'cong_cu/trang_thu_cau_noi/thu.js', 'cong_cu/hop_dong_v2.js', 'cong_cu/vec_thu_goi.json', 'cong_cu/thu_IOS9.js', 'cong_cu/thu_IOS7.js',
  'thiet_ke/HOP_DONG_CAU_NOI_IOS.md'];
const CAU = '\t<key>NSMicrophoneUsageDescription</key>\n\t<string>Micro chỉ dùng khi bạn tự ghi âm lời nhắc. Tiếng ghi âm chỉ lưu trên máy này, không gửi đi đâu.</string>\n';
const DOT_BIEN = [
  // phiếu D2 (8) — "không kiểm tệp có trước khi gắn sound": khung KHÔNG chen hàm 4 (B3 nhánh hai) → đột biến tương ứng = khung chen vào gắn sound không kiểm
  ['VS-bo-cau-micro', PL, CAU, ''],
  ['VS-grant-ca-camera', PL, CAU, CAU + '\t<key>NSCameraUsageDescription</key>\n\t<string>Camera</string>\n'],
  ['VS-khong-cat-29-giay', SW, '            rb.frameLength = min(rb.frameLength, toiDa - daGhi) // CẮT: không ghi quá 29 giây\n', ''],
  ['VS-ghi-thang-khong-qua-tep-tam', SW, 'guard let giay = doiSangCaf(vao, ra) ?? docAsset(vao, ra) else', 'guard let giay = doiSangCaf(vao, dich) ?? docAsset(vao, dich) else'],
  ['VS-khung-gan-sound-khong-kiem-tep', SW, '    static let TIEN_TO_TIENG = "tqd_tieng_"\n',
    '    static let TIEN_TO_TIENG = "tqd_tieng_"\n    static func chuong(_ t: String) -> UNNotificationSound { UNNotificationSound(named: UNNotificationSoundName(t)) }\n'],
  ['VS-xoaTieng-khong-id-xoa-ca-tep-khac', SW, '.filter { $0.lastPathComponent.hasPrefix(TIEN_TO_TIENG) && $0.pathExtension == "caf" }', '.filter { $0.pathExtension == "caf" }'],
  ['VS-bo-gioi-han-10-tep', SW, 'guard fm.fileExists(atPath: dich.path) || tepTieng().count < SO_TIENG_TOI_DA else', 'guard true else'],
  ['VS-giu-ve-loi-nil', SW, 'if loai != nil && !xong && vc?.presentingViewController', 'if loai != nil && !xong && loi == nil && vc?.presentingViewController'],
  // thêm (mỗi chỗ vá khác)
  ['VS-khung-tu-grant-media', SW, '    /// B4 — hàm v2 chỉ chạy khi trang trong khung là của App',
    '    func webView(_ w: WKWebView, requestMediaCapturePermissionFor o: WKSecurityOrigin, initiatedByFrame f: WKFrameInfo, type: WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision) -> Void) { decisionHandler(.grant) }\n    /// B4 — hàm v2 chỉ chạy khi trang trong khung là của App'],
  ['VS-xin-micro-luc-mo', SW, '    override func capacitorDidLoad() {\n', '    override func capacitorDidLoad() {\n        AVAudioSession.sharedInstance().requestRecordPermission { _ in }\n'],
  ['VS-audio-nen', PL, CAU, CAU + '\t<key>UIBackgroundModes</key>\n\t<array>\n\t\t<string>audio</string>\n\t</array>\n'],
  ['VS-cau-noi-van-2', SW, 'static let CAU_NOI = 3', 'static let CAU_NOI = 2'],
  ['VS-id-khong-chuoi-xoa-het', SW, 'coId = call.options["id"] != nil', 'coId = false'],
  ['VS-qua-2MB-sau-giai-ma', SW, 'du.count <= TIENG_TOI_DA\n', 'du.count <= TIENG_TOI_DA * 2\n'],
  ['VS-luuTieng-trang-la', SW, 'guard let self, self.trangCuaKhung() else { return call.resolve(["loi": "LOI"]) }\n            TQDKhung.hangTieng.async { call.resolve(TQDKhung.ghiTieng',
    'guard let self else { return call.resolve(["loi": "LOI"]) }\n            TQDKhung.hangTieng.async { call.resolve(TQDKhung.ghiTieng'],
  ['VS-mac-41b-khong-HONG', MD, 'không cắt còn ≤ 29 giây (\'$gia\')"; HONG=1; fi', 'không cắt còn ≤ 29 giây (\'$gia\')"; fi'],
  ['VS-mac-xoa-khong-kiem-tep-khac', MD, '[ "$con" = "khac.caf tqd_tieng_x.aiff " ]', '[ -n "$con" ]'],
  ['VS-cham-41-nhan-40-giay', CT, "k.giay >= 28 && k.giay <= 29]", "k.giay >= 28 && k.giay <= 40]"],
  ['VS-privacy-them-loai', PV, '<key>NSPrivacyTracking</key>', '<key>NSPrivacyTracking</key><!-- x -->'],
  // vòng sửa 1 (ra-soát vòng 1)
  ['BV-bo-du-phong-fMP4', SW, 'guard let giay = doiSangCaf(vao, ra) ?? docAsset(vao, ra) else', 'guard let giay = doiSangCaf(vao, ra) else'],
  ['VS-du-phong-khong-cat-29-giay', SW, 'let n = min(AVAudioFrameCount(CMSampleBufferGetNumSamples(mau)), toiDa - daGhi)', 'let n = AVAudioFrameCount(CMSampleBufferGetNumSamples(mau))'],
  ['BV-bo-co-khong-sao-luu', SW, '            var tepDich = dich; try tepDich.setResourceValues(gt)\n', ''],
  ['VS-co-sao-luu-hong-van-giu-tep', SW, '} catch { try? fm.removeItem(at: dich); return ["loi": "LOI"] }', '} catch { return ["loi": "LOI"] }'],
  ['BV-khong-don-tep-tam-luc-mo', SW, '        TQDKhung.hangTieng.async { TQDKhung.xoaTiengTam() } // IOS-9 vòng sửa 1: tệp tạm đổi tiếng sót lại\n', ''],
  ['VS-gioi-han-base64-chat-qua', SW, 'b64.utf8.count <= TIENG_TOI_DA / 3 * 4 + 8', 'b64.utf8.count <= TIENG_TOI_DA / 3 * 4'],
  ['VS-mac-E3-khong-HONG', MD, '[ "${ms41:-99999}" -lt 5000 ] || { ghi "- ✗ V3 E3 luuTieng tệp 40 giây ≥ 5000 ms ($ms41)"; HONG=1; }', '[ "${ms41:-99999}" -lt 5000 ] || { ghi "- ✗ V3 E3 luuTieng tệp 40 giây ≥ 5000 ms ($ms41)"; }'],
  ['VS-mac-dung-tep-afconvert-thay-MediaRecorder', 'cong_cu/trang_thu_cau_noi/thu.js', 'const r = new MR(d.stream)', 'const r = { start() {}, stop() {} }'],
  // vòng sửa 2 (ra-soát vòng 2)
  ['VS-du-phong-tieng-cut-bao-thanh-cong', SW, '        guard doc.status == .completed || daGhi >= toiDa else { return nil }', '        guard true else { return nil }'],
  ['VS-mac-icloud46-khong-HONG', MD, '{ ghi "- ✗ V3 icloud46 tệp ghi đè cùng id THIẾU cờ không sao lưu"; HONG=1; }', '{ ghi "- ✗ V3 icloud46 tệp ghi đè cùng id THIẾU cờ không sao lưu"; }'],
  ['BV-go-kiem-icloud46', MD, '  [ "$(xattr "$SND/tqd_tieng_d3a.caf" 2>/dev/null', '  : [ "$(xattr "$SND/tqd_tieng_d3a.caf" 2>/dev/null'],
  ['BV-go-luuTieng', SW, '        CAPPluginMethod(name: "luuTieng", returnType: CAPPluginReturnPromise),\n', ''],
];
const chep = () => {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ios9-db-'));
  for (const t of TEP) { fs.mkdirSync(path.dirname(path.join(tam, t)), { recursive: true }); fs.copyFileSync(path.join(GOC, t), path.join(tam, t)); }
  fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(tam, 'node_modules'));
  return tam;
};
const chay = (tam) => ['thu_IOS9.js', 'thu_IOS7.js'].map((b) => spawnSync(process.execPath, [path.join(tam, 'cong_cu', b), tam], { cwd: tam, encoding: 'utf8', timeout: 120000 }));
const dc = chep();
const r0 = chay(dc);
fs.rmSync(dc, { recursive: true, force: true });
if (r0.some((r) => r.status !== 0)) { console.log('✗ ĐỐI CHỨNG ĐỎ:\n' + r0.map((r) => r.stdout.split('\n').filter((d) => d.startsWith('✗')).join('\n')).join('\n')); process.exit(1); }
console.log('✓ đối chứng: bản chép chưa đột biến XANH (thu_IOS9 ' + r0[0].stdout.trim().split('\n').pop() + ' · thu_IOS7 ' + r0[1].stdout.trim().split('\n').pop() + ')');
let bat = 0, lot = 0;
for (const [ten, tep, cu, moi] of DOT_BIEN) {
  const tam = chep();
  const f = path.join(tam, tep);
  const s = fs.readFileSync(f, 'utf8');
  if (s.split(cu).length !== 2) { console.log(`✗ ${ten}: chỗ đột biến không có đúng 1 lần trong ${tep}`); lot++; fs.rmSync(tam, { recursive: true, force: true }); continue; }
  fs.writeFileSync(f, s.replace(cu, moi));
  const rs = chay(tam);
  fs.rmSync(tam, { recursive: true, force: true });
  const doDong = rs.flatMap((r) => r.stdout.split('\n').filter((d) => d.startsWith('✗')));
  if (rs.some((r) => r.status !== 0) && doDong.length) { bat++; console.log(`✓ ${ten} bị bắt — ${doDong[0].slice(0, 110)}`); }
  else { lot++; console.log(`✗ ${ten} LỌT`); }
}
console.log(`${bat} bị bắt · ${lot} lọt`);
process.exit(lot ? 1 : 0);
