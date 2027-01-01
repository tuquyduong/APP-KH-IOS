#!/usr/bin/env node
// IOS-9 D1 — ghi âm nhắc việc trong App iPhone: micro (A1–A3), hàm khung v3 luuTieng / xoaTieng + hàm 4 có sound + cau_noi 3 (B1–B5),
// bảng Chia sẻ huỷ trong Zalo không mất tệp (C1), ca Mac D3, PrivacyInfo không đổi (D7), plugin LocalNotifications khi App đang mở (E4).
// node cong_cu/thu_IOS9.js [thư_mục_gốc]  (mặc định: thư mục đang đứng). Dòng cuối "n đạt · m hỏng".
// Swift không dịch được trên Linux → đọc mã đã bỏ chú thích (cong_cu/doc_swift.js) + mã plugin trong node_modules (sau npm ci); đoạn chấm của ci/mac_dung.sh
// chạy THẬT bằng bash với afinfo giả. Chạy thật (đổi âm thanh, Library/Sounds, cắt 29 giây, 10 tệp, xoá) trên iPhone ảo ở lượt Mac.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const GOC = path.resolve(process.argv.slice(2).find((a) => !a.startsWith('--')) || '.');
let dat = 0, hong = 0;
const ok = (dk, ten) => { if (dk) { dat++; console.log('✓ ' + ten); } else { hong++; console.log('✗ ' + ten); } };
const doc = (p) => { try { return fs.readFileSync(path.join(GOC, p), 'utf8'); } catch { return ''; } };
const nap = (p) => { try { return require(path.join(GOC, p)); } catch { return null; } };
const bam = (s) => crypto.createHash('sha256').update(s).digest('hex');
const DS = nap('cong_cu/doc_swift.js') || { boCT: (s) => s, than: () => '', gon: (s) => s };
const { boCT, than, gon } = DS;
const swC = boCT(doc('ios/App/App/TQDKhung.swift'));
const swKhung = fs.existsSync(path.join(GOC, 'ios/App/App')) ? fs.readdirSync(path.join(GOC, 'ios/App/App')).filter((t) => t.endsWith('.swift'))
  .map((t) => boCT(doc('ios/App/App/' + t))).join('\n') : '';
let pl = null; try { pl = nap('ci/doc_plist.js').docPlist(doc('ios/App/App/Info.plist')); } catch {}
const md = doc('ci/mac_dung.sh');

// ---- A1 — câu xin micro NGUYÊN VĂN chủ quán chốt 11.12 (phiếu A1); không bản dịch nào đè
const CAU_MIC = 'Micro chỉ dùng khi bạn tự ghi âm lời nhắc. Tiếng ghi âm chỉ lưu trên máy này, không gửi đi đâu.';
ok(!!pl && pl.NSMicrophoneUsageDescription === CAU_MIC, 'A1 Info.plist NSMicrophoneUsageDescription = NGUYÊN VĂN câu chủ quán chốt');
const tim = (d) => { const r = []; try { for (const e of fs.readdirSync(path.join(GOC, d), { withFileTypes: true })) { const p = d + '/' + e.name; if (e.isDirectory()) r.push(...tim(p)); else r.push(p); } } catch {} return r; };
ok(!tim('ios').some((p) => p.endsWith('InfoPlist.strings') && /NSMicrophone/.test(doc(p))), 'A1 không InfoPlist.strings nào đè câu micro');

// ---- A2 — getUserMedia({ audio }) trong khung: Capacitor 8.6.3 ĐÃ trả .grant cho WebKit (không hộp thứ hai theo nguồn) → khung KHÔNG viết thêm;
// camera: Info.plist KHÔNG NSCameraUsageDescription → iOS không cho camera dù WebKit .grant. Không xin micro lúc mở App.
const nm = (p) => { try { return fs.readFileSync(path.join(GOC, 'node_modules', p), 'utf8'); } catch { return ''; } };
const wvd = boCT(nm('@capacitor/ios/Capacitor/Capacitor/WebViewDelegationHandler.swift'));
const capBVC = boCT(nm('@capacitor/ios/Capacitor/Capacitor/CAPBridgeViewController.swift'));
const capVer = (() => { try { return JSON.parse(nm('@capacitor/ios/package.json')).version; } catch { return ''; } })();
ok(capVer === '8.6.3' && gon(than(wvd, 'requestMediaCapturePermissionFor origin')).endsWith('decisionHandler: @escaping (WKPermissionDecision) -> Void ) { decisionHandler(.grant) }')
  && /aWebView\.uiDelegate = delegationHandler/.test(capBVC),
'A2 Capacitor 8.6.3 WebViewDelegationHandler trả .grant cho requestMediaCapturePermissionFor và là uiDelegate của WebView (WebKit không hỏi thêm hộp theo nguồn)');
ok(!/requestMediaCapturePermissionFor|uiDelegate|WKUIDelegate/.test(swKhung), 'A2 khung KHÔNG viết lại uiDelegate / requestMediaCapturePermissionFor (dùng bản Capacitor)');
ok(!!pl && !('NSCameraUsageDescription' in pl), 'A2 Info.plist KHÔNG NSCameraUsageDescription — camera không bao giờ được iOS cho (chỉ micro)');
ok(!/AVAudioSession|AVCaptureDevice|requestRecordPermission|requestAccess\(for: \.audio/.test(swKhung), 'A2 khung không tự xin micro (không AVAudioSession / AVCaptureDevice) — chỉ hỏi khi App web ghi âm');

// ---- A3 — không ghi âm nền
ok(!!pl && !('UIBackgroundModes' in pl), 'A3 Info.plist không UIBackgroundModes (không audio nền)');

// ---- B1 — TQDKhung.luuTieng({ id, du_lieu }) (hợp đồng 2c hàm 16)
const tLT = than(swC, '@objc func luuTieng(');
const tGT = than(swC, 'static func ghiTieng(');
const tDC = than(swC, 'static func doiSangCaf(');
const tXT = than(swC, '@objc func xoaTieng(');
const tTT = than(swC, 'static func tepTieng(');
const coDong = (t, ...ds) => ds.every((d) => t.includes(d));
ok(/CAPPluginMethod\(name: "luuTieng", returnType: CAPPluginReturnPromise\)/.test(swC) && /CAPPluginMethod\(name: "xoaTieng", returnType: CAPPluginReturnPromise\)/.test(swC)
  && !!tLT && !!tXT, 'B1/B2 khung khai hàm luuTieng + xoaTieng (pluginMethods + @objc func)');
ok(coDong(swC, 'static let MAU_ID_TIENG = #"^[A-Za-z0-9_-]{1,40}$"#', 'static let TIENG_TOI_DA = 2 * 1024 * 1024', 'static let GIAY_TOI_DA: Double = 29',
  'static let SO_TIENG_TOI_DA = 10', 'static let TIEN_TO_TIENG = "tqd_tieng_"')
  && (swC.match(/\bstatic let (MAU_ID_TIENG|TIENG_TOI_DA|GIAY_TOI_DA|SO_TIENG_TOI_DA|TIEN_TO_TIENG)\b/g) || []).length === 5,
'B1 hằng: id ^[A-Za-z0-9_-]{1,40}$, ≤ 2 MB, ≤ 29 giây, ≤ 10 tệp, tiền tố tqd_tieng_ (mỗi hằng khai một chỗ)');
ok(swC.includes('static var thuMucChuong: URL { FileManager.default.urls(for: .libraryDirectory, in: .userDomainMask)[0].appendingPathComponent("Sounds", isDirectory: true) }'),
  'B1 thư mục chuông = <App>/Library/Sounds (nơi iOS tìm `sound` của thông báo)');
ok(coDong(tLT, 'let id = call.getString("id") ?? "", b64 = call.getString("du_lieu") ?? ""', 'guard let self, self.trangCuaKhung() else { return call.resolve(["loi": "LOI"]) }',
  'TQDKhung.hangTieng.async { call.resolve(TQDKhung.ghiTieng(id, b64)) }'), 'B1 luuTieng: chỉ trang của App (như hàm v2), việc tệp trên hàng nối tiếp hangTieng');
ok(/guard khop\(id, MAU_ID_TIENG\), b64\.utf8\.count <= TIENG_TOI_DA \/ 3 \* 4 \+ 8, let du = Data\(base64Encoded: b64\), !du\.isEmpty, du\.count <= TIENG_TOI_DA\s*else \{ return \["loi": "LOI"\] \}/.test(tGT),
  'B1 sai id / không base64 / rỗng / quá 2 MB SAU giải mã → { loi: LOI }');
ok(tGT.includes('ten = TIEN_TO_TIENG + id + ".caf", dich = thuMucChuong.appendingPathComponent(ten)')
  && tGT.includes('guard fm.fileExists(atPath: dich.path) || tepTieng().count < SO_TIENG_TOI_DA else { return ["loi": "LOI"] }')
  && gon(tTT).includes('.filter { $0.lastPathComponent.hasPrefix(TIEN_TO_TIENG) && $0.pathExtension == "caf" }'),
'B1 tối đa 10 tệp tqd_tieng_*.caf CÓ THẬT trong Library/Sounds (thứ 11 → LOI; ghi đè cùng id không tính là thêm)');
// vòng sửa 1 (K5): ca SÁT giới hạn — base64 hợp lệ của ĐÚNG 2 MB phải QUA phép chặn chuỗi (số học nguyên như Swift, hằng + biểu thức đọc từ mã), 2 MB + 1 byte bị chặn sau giải mã
const mGH = /guard khop\(id, MAU_ID_TIENG\), b64\.utf8\.count <= (TIENG_TOI_DA \/ \d+ \* \d+ \+ \d+),/.exec(tGT);
const T = Number(((/static let TIENG_TOI_DA = (\d+) \* (\d+) \* (\d+)/.exec(swC) || []).slice(1).reduce((a, b) => a * b, 1)));
const gioiHan = mGH ? (() => { const [, a, b, c] = /\/ (\d+) \* (\d+) \+ (\d+)/.exec(mGH[1]).map(Number); return Math.floor(T / a) * b + c; })() : -1;
const b64Sat = Buffer.alloc(2 * 1024 * 1024).toString('base64').length, b64Qua = Buffer.alloc(2 * 1024 * 1024 + 1).toString('base64').length;
ok(T === 2097152 && gioiHan >= b64Sat && 2 * 1024 * 1024 <= T && 2 * 1024 * 1024 + 1 > T && gioiHan < b64Sat + 16,
  `B1 sát giới hạn: base64 của ĐÚNG 2 MB (${b64Sat} ký tự ≤ ${gioiHan}) được nhận; 2 MB + 1 byte (${b64Qua} ký tự) bị chặn ở du.count ≤ 2 MB`);
const iDoi = tGT.indexOf('guard let giay = doiSangCaf(vao, ra) ?? docAsset(vao, ra) else { return ["loi": "KHONG_HO_TRO"] }');
ok(tGT.includes('let tam = fm.temporaryDirectory.appendingPathComponent(') && /, ra = tam\.appendingPathComponent\("ra\.caf"\)/.test(tGT) && iDoi > 0
  && tGT.indexOf('if fm.fileExists(atPath: dich.path) { _ = try fm.replaceItemAt(dich, withItemAt: ra) } else { try fm.moveItem(at: ra, to: dich) }') > iDoi
  && tGT.includes('defer { try? fm.removeItem(at: tam) }') && !/(doiSangCaf|docAsset)\([^)]*dich/.test(tGT),
'B1 đổi âm thanh vào tệp tạm ở tmp/ rồi MỚI chuyển (đổi tên) vào Library/Sounds; không đọc được → KHONG_HO_TRO; tệp tạm luôn dọn');
ok(tGT.includes('return ["am_thanh": ten, "giay": giay]') && (tGT.match(/\["loi": "(\w+)"\]/g) || []).every((x) => /"(LOI|KHONG_HO_TRO)"/.test(x)),
  'B1 trả { am_thanh: "tqd_tieng_<id>.caf", giay } hoặc { loi: LOI | KHONG_HO_TRO }');
ok(coDong(gon(tDC), 'AVFormatIDKey: kAudioFormatLinearPCM, AVSampleRateKey: hz, AVNumberOfChannelsKey: 1,', 'AVLinearPCMBitDepthKey: 16, AVLinearPCMIsFloatKey: false',
  'let hz: Double = 22_050') && /AVAudioFile\(forWriting: ra,/.test(tDC) && /AVAudioFile\(forReading: vao\)/.test(tDC) && /^import AVFoundation$/m.test(swC),
'B1 AVFoundation (không thư viện ngoài): caf Linear PCM 16-bit mono 22 050 Hz');
ok(coDong(tDC, 'let toiDa = AVAudioFrameCount(GIAY_TOI_DA * hz)', 'while daGhi < toiDa {', 'rb.frameLength = min(rb.frameLength, toiDa - daGhi)')
  && tDC.indexOf('rb.frameLength = min(rb.frameLength, toiDa - daGhi)') < tDC.indexOf('tepRa.write(from: rb)'),
'B1 CẮT ≤ 29 giây: không bao giờ ghi quá GIAY_TOI_DA × 22 050 khung (cắt khối cuối TRƯỚC khi ghi)');

// ---- Vòng sửa 1 — mp4 phân mảnh của MediaRecorder WebKit: AVAudioFile mở lỗi / 0 khung → AVAssetReader (LPCM Int16 mono 22 050 Hz), vẫn cắt ≤ 29 giây, vẫn ghi `ra`
const tDA = than(swC, 'static func docAsset(');
ok(/^import CoreMedia$/m.test(swC) && coDong(gon(tDA), 'asset = AVURLAsset(url: vao)', 'let ray = asset.tracks(withMediaType: .audio).first, let doc = try? AVAssetReader(asset: asset)',
  'AVAssetReaderTrackOutput(track: ray, outputSettings: [AVFormatIDKey: kAudioFormatLinearPCM, AVSampleRateKey: hz, AVNumberOfChannelsKey: 1, AVLinearPCMBitDepthKey: 16, AVLinearPCMIsFloatKey: false',
  'AVAudioFile(forWriting: ra, settings: dang.settings, commonFormat: .pcmFormatInt16, interleaved: true)', 'let toiDa = AVAudioFrameCount(GIAY_TOI_DA * hz)',
  'while daGhi < toiDa, let mau = out.copyNextSampleBuffer()', 'let n = min(AVAudioFrameCount(CMSampleBufferGetNumSamples(mau)), toiDa - daGhi)', 'defer { doc.cancelReading() }')
  && tDA.indexOf('let n = min(') < tDA.indexOf('tepRa.write(from: rb)') && tDA.includes('let hz: Double = 22_050'),
'B1 (vòng sửa 1) dự phòng AVAssetReader cho mp4 phân mảnh: LPCM 16-bit mono 22 050 Hz, cắt ≤ 29 giây trước khi ghi, ghi vào tệp tạm `ra`, luôn dừng đọc');
ok(/\n\s*guard doc\.status == \.completed \|\| daGhi >= toiDa else \{ return nil \}\s*\n\s*return daGhi > 0 \?/.test(tDA),
  'B1 (vòng sửa 2) dự phòng: đọc hỏng / dừng giữa chừng (status khác .completed mà chưa đủ 29 giây) → nil (KHONG_HO_TRO), không báo thành công với tiếng cụt');
// iCloud: sau khi đổi tên, tệp tiếng mang cờ không sao lưu; đặt cờ hỏng → xoá tệp, LOI
const iMove = tGT.indexOf('try fm.moveItem(at: ra, to: dich) }'), iCo = tGT.indexOf('var gt = URLResourceValues(); gt.isExcludedFromBackup = true');
ok(iMove > 0 && iCo > iMove && tGT.includes('var tepDich = dich; try tepDich.setResourceValues(gt)') && tGT.indexOf('var tepDich = dich; try tepDich.setResourceValues(gt)') < tGT.indexOf('} catch { try? fm.removeItem(at: dich); return ["loi": "LOI"] }'),
  'B1 (vòng sửa 1) tệp tiếng trong Library/Sounds đặt isExcludedFromBackup = true SAU khi đổi tên, trong cùng khối do; lỗi → xoá tệp + LOI (không lọt vào sao lưu)');
// tệp tạm sót khi App bị tắt giữa lúc đổi → dọn lúc mở App (cùng chỗ dọn tqd_chia_se), trên hàng tiếng
const tCDL = than(swC, 'override func capacitorDidLoad()');
ok(/^override func capacitorDidLoad\(\) \{\s*TQDKhung\.xoaTepTam\(\)[ \t]*\n\s*TQDKhung\.hangTieng\.async \{ TQDKhung\.xoaTiengTam\(\) \}/.test(tCDL)
  && gon(than(swC, 'static func xoaTiengTam(')).includes('.filter { $0.lastPathComponent.hasPrefix("tqd_tieng_tam_") }.forEach { try? fm.removeItem(at: $0) }')
  && tGT.includes('appendingPathComponent("tqd_tieng_tam_" + UUID().uuidString'),
'B1 (vòng sửa 1) mở App dọn tmp/tqd_tieng_tam_* (cùng chỗ dọn tqd_chia_se, trên hàng tiếng — không đụng lượt đang đổi)');

// ---- B2 — TQDKhung.xoaTieng({ id? })
ok(coDong(tXT, 'let id = call.getString("id"), coId = call.options["id"] != nil', 'guard let self, self.trangCuaKhung() else { return call.resolve(["loi": "LOI"]) }',
  'TQDKhung.hangTieng.async {', 'if coId && !(id.map { TQDKhung.khop($0, TQDKhung.MAU_ID_TIENG) } ?? false) { return call.resolve(["loi": "LOI"]) }',
  'let ds = id.map { [TQDKhung.thuMucChuong.appendingPathComponent(TQDKhung.TIEN_TO_TIENG + $0 + ".caf")] } ?? TQDKhung.tepTieng()',
  'call.resolve(["da_xoa": ds.filter { (try? FileManager.default.removeItem(at: $0)) != nil }.count])'),
'B2 xoaTieng: có id (đúng mẫu) → xoá ĐÚNG tqd_tieng_<id>.caf; không id → mọi tqd_tieng_*.caf (tepTieng — không đụng tệp khác); id sai → LOI; trả { da_xoa: n }');

// ---- B3 / E1 — hàm 4 đi thẳng App web → plugin LocalNotifications (khung không chen): plugin 8.3.1 nhận `sound` (tên tệp) + `on.second`
const lnV = (() => { try { return JSON.parse(nm('@capacitor/local-notifications/package.json')).version; } catch { return ''; } })();
const lnP = boCT(nm('@capacitor/local-notifications/ios/Sources/LocalNotificationsPlugin/LocalNotificationsPlugin.swift'));
const lnH = boCT(nm('@capacitor/local-notifications/ios/Sources/LocalNotificationsPlugin/LocalNotificationsHandler.swift'));
ok(!/LocalNotifications|UNUserNotificationCenter|UNNotificationSound|UNMutableNotificationContent/.test(swKhung),
  'B3 khung KHÔNG chen vào hàm 4 (không đụng UNUserNotificationCenter / UNNotificationSound) — nhánh "plugin nhận thẳng" của phiếu');
ok(lnV === '8.3.1' && gon(lnP).includes('if let sound = notification["sound"] as? String, !sound.isEmpty { content.sound = resolveSound(sound) }')
  && gon(than(lnP, 'private func resolveSound(')).endsWith('return UNNotificationSound(named: UNNotificationSoundName(path)) }')
  && gon(than(lnP, 'func getDateComponents(')).includes('if let second = at["second"] as? Int { dateInfo.second = second }'),
'B3/E1 plugin 8.3.1: `sound` (tên tệp) → UNNotificationSound(named:) (iOS tìm trong Library/Sounds); `on.second` → DateComponents.second');

// ---- B4 — thongTin cau_noi (FACEID-1: 4); khung nhận gói cau_noi ≤ 4
const cnDs = [...swC.matchAll(/\bstatic let CAU_NOI\b[^\n]*/g)].map((m) => m[0].trim());
const V2 = nap('cong_cu/hop_dong_v2.js') || {};
let vj = null; try { vj = JSON.parse(doc('cong_cu/vec_thu_goi.json')); } catch {}
const caVec = (n) => ((vj && vj.ca) || []).find((c) => c.truoc && c.truoc.cau_noi === n && Object.keys(c.truoc).length === 1);
ok(cnDs.length === 1 && cnDs[0] === 'static let CAU_NOI = 4' && /"cau_noi": TQDKhung\.CAU_NOI,/.test(swC) && /cauNoi: TQDKhung\.CAU_NOI\)/.test(swC)
  && V2.CAU_NOI === 4 && !!vj && vj.cau_noi_toi_da === 4 && (caVec(3) || {}).mong === 'OK' && (caVec(4) || {}).mong === 'OK' && (caVec(5) || {}).mong === 'CAU_NOI'
  && /tao_goi_thu\.js www "\$TAM2\/w6" CAUNOI \$S6 1 5\b/.test(md),
'B4 CAU_NOI = 4 (thongTin trả, tự cập nhật nhận gói ≤ 4); véc-tơ chung + gói thử Mac: cau_noi 3, 4 nhận, 5 không');

// ---- B5 — hàm 1–15 khác không đổi (tên, tham số, trả về, mã lỗi): thân hàm (bỏ chú thích, gộp khoảng trắng) trùng băm bản gốc 6c70ca4
const pm = [...swC.matchAll(/CAPPluginMethod\(name: "(\w+)"/g)].map((m) => m[1]);
ok(JSON.stringify(pm) === JSON.stringify(['thongTin', 'goiSanSang', 'themTheVi', 'moCaiDat', 'luuTep', 'xinDanhGia', 'luuTieng', 'xoaTieng', 'taoPasskey', 'dungPasskey']),
  `B5 pluginMethods = 6 hàm cũ (giữ thứ tự) + luuTieng, xoaTieng + taoPasskey, dungPasskey (${pm.join(', ')})`);
const GOC_THAN = { // băm gon(than(…)) ở 6c70ca4 — luuTep: băm bản gốc SAU khi bỏ ĐÚNG vế `loi == nil` (C1, mọi câu khác giữ)
  // thongTin: FACEID-1 thêm đúng khoá "passkey"
  '@objc func thongTin(': '424c6ed8cd9fffaeaca14759a01d668b065f75f6b0401055db86d27c97320b20',
  '@objc func goiSanSang(': '849a38f010ee980021092cfdab988d0f3038cd9b4659baedc0c48f98b3898fcb',
  '@objc func themTheVi(': 'd0db658c1ce9814f41f39d4d4526440d29eb29fb01685cadbcf97cb9793b6d77',
  '@objc func moCaiDat(': '56852b677dffd20a92ee49bd34e616a50b1cf5c3c685292b39899e3abde51e6d',
  '@objc func luuTep(': 'f0fe5e804cc1e4a6d92d25305e91ff09afba1cf1f36edad09329db4752818899',
  '@objc func xinDanhGia(': '4730a41f4e1f0bff846e9053e30a44d9d329f8a175ea2168c743a6a3fe7b58d6',
  'func moBangVi(': '27cda6bacd38424ba266b194d7670c1d47fa75b446d7d49061fd1ace8895038f',
  'public func addPassesViewControllerDidFinish(': 'bc8fccfb81c947d23aad9da3dc09d95db33805e386eaf015f2a18d75a83e837a',
};
const lech = Object.entries(GOC_THAN).filter(([d, h]) => bam(gon(than(swC, d))) !== h).map(([d]) => d.replace(/^.* func |\($/g, ''));
ok(lech.length === 0, 'B5 thân thongTin, goiSanSang, themTheVi, moBangVi, moCaiDat, luuTep (trừ C1), xinDanhGia trùng bản gốc' + (lech.length ? ' — khác: ' + lech.join(', ') : ''));

// ---- C1 — hàm báo của luuTep: bỏ vế `loi == nil` (bảng còn mở thì dù hoạt động báo lỗi vẫn chờ lần báo khi bảng đóng)
const cau = than(than(swC, '@objc func luuTep('), 'vc.completionWithItemsHandler').split('\n').map((s) => s.trim()).filter(Boolean);
ok(cau[1] === 'if loai != nil && !xong && vc?.presentingViewController != nil { return }', 'C1 câu bỏ qua ĐÚNG 3 vế: loai != nil && !xong && vc?.presentingViewController != nil');
ok(!/loi == nil/.test(than(swC, '@objc func luuTep(')) && cau[cau.length - 2] === 'call.resolve(xong ? ["da_chia_se": true] : loi != nil ? ["loi": "LOI"] : ["loi": "HUY"])',
  'C1 không còn vế loi == nil; bảng đã đóng mà có lỗi vẫn → LOI (nhánh trả giữ như IOS-7)');

// ---- D3 — ca Mac mới (ci/mac_dung.sh, trang thử gọi như App web) + bộ chấm
const tC = (md.match(/^cau_noi_c\(\) \{\n[\s\S]*?\n\}\n/m) || [''])[0];
ok(coDong(tC, 'say -o "$TAM2/t5.aiff"', 'afconvert -f m4af -d aac "$TAM2/t5.aiff" "$TAM2/t5.m4a"', 'afconvert -f m4af -d aac "$TAM2/t40.wav" "$TAM2/t40.m4a"',
  '/Library/Sounds"', 'afinfo "$SND/tqd_tieng_d3a.caf"', 'afinfo "$SND/tqd_tieng_d3b.caf"', 'E3 thời gian luuTieng tệp 40 giây')
  && tC.indexOf('cho_ket 40 TQDKhung luuTieng') > 0 && tC.indexOf('cho_ket 40 TQDKhung luuTieng') < tC.indexOf('lenh 31 TQDKhung xinDanhGia'),
'D3 tiếng thật trên Mac: say → afconvert m4a ~5 giây + tệp 40 giây → luuTieng → afinfo tệp caf trong Library/Sounds; in thời gian (E3); trước các hộp hỏi quyền');
const CT = nap('cong_cu/cham_trang_thu.js') || {};
const caCT = (id) => (CT.CA || []).find((c) => c[0] === id) || [id, '', () => false];
const thu = (id, k) => { try { return !!caCT(id)[2](k); } catch { return false; } };
ok(thu(1, { cau_noi: 4, passkey: true }) && !thu(1, { cau_noi: 3, passkey: true }) && thu(40, { am_thanh: 'tqd_tieng_d3a.caf', giay: 5 }) && !thu(40, { am_thanh: 'tqd_tieng_d3a.caf', giay: 31 })
  && thu(41, { am_thanh: 'tqd_tieng_d3b.caf', giay: 29 }) && !thu(41, { am_thanh: 'tqd_tieng_d3b.caf', giay: 40 }) && thu(43, { loi: 'KHONG_HO_TRO' }) && !thu(43, { loi: 'LOI' })
  && thu(45, { loi: 'LOI' }) && !thu(45, { am_thanh: 'tqd_tieng_d3k.caf', giay: 5 }) && thu(48, { da_xoa: 9 }) && !thu(48, { da_xoa: 11 }) && thu(47, { da_xoa: 1 })
  && [42, 44, 49].every((i) => thu(i, { loi: 'LOI' }) && !thu(i, { am_thanh: 'x', da_xoa: 0 })) && thu(46, { am_thanh: 'tqd_tieng_d3a.caf', giay: 5 }) && caCT(59)[3] === true,
'D3 bộ chấm: cau_noi 4; tệp ~5 giây đạt / > 29 hỏng; 40 giây phải cắt; không phải âm thanh → KHONG_HO_TRO; thứ 11 → LOI; ghi đè được; xoá 1 / 9; schedule có quyền hoặc treo');
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ios9-'));
try { // chạy THẬT 2 đoạn chấm của mac_dung với afinfo giả: tệp 40 giây không cắt / caf không có → ✗ HONG=1
  const d = tC.split('\n');
  const i41 = d.findIndex((s) => s.includes('afinfo "$SND/tqd_tieng_d3b.caf"'));
  const i40 = d.findIndex((s) => s.includes('local ai; ai=$(afinfo "$SND/tqd_tieng_d3a.caf"'));
  const chay = (doan, ra) => (spawnSync('bash', ['-c', `set -uo pipefail; afinfo() { printf '%s\\n' "$RA"; }; ghi() { echo "$1"; }; HONG=0; SND=/x; KQ="$TMPK"\nf() {\n${doan}\n}; f; echo "HONG=$HONG"`],
    { encoding: 'utf8', env: Object.assign({}, process.env, { RA: ra, TMPK: tam }) }).stdout || '').trim();
  const d41 = i41 > 0 ? d.slice(i41, i41 + 2).join('\n') : 'false', d40 = i40 > 0 ? d.slice(i40, i40 + 5).join('\n') : 'false';
  const a = chay(d41, 'estimated duration: 29.000 sec'), b = chay(d41, 'estimated duration: 40.000 sec'), c = chay(d41, 'Error: no such file');
  const e = chay(d40, "File type ID:   caff\nData format:     1 ch,  22050 Hz, 'lpcm' (0x0000000C) 16-bit little-endian signed integer\nestimated duration: 4.950 sec");
  const g = chay(d40, 'AudioFileOpen failed'), h = chay(d40, "Data format: 1 ch, 22050 Hz, 'aac '\nestimated duration: 4.950 sec");
  const e2 = chay(d40, 'File type ID:   caff\nData format:     1 ch,  22050 Hz, Int16\nestimated duration: 3.924082 sec'); // NGUYÊN dạng afinfo Xcode 26 (lượt Mac 1)
  const h2 = chay(d40, 'Data format:     2 ch,  44100 Hz, Int16\nestimated duration: 3.924082 sec');
  ok(/- ✓ V3 41b/.test(a) && /HONG=0$/.test(a) && /- ✗ V3 41b/.test(b) && /HONG=1$/.test(b) && /HONG=1$/.test(c)
    && /- ✓ V3 40b/.test(e) && /HONG=0$/.test(e) && /- ✓ V3 40b/.test(e2) && /HONG=0$/.test(e2) && /HONG=1$/.test(g) && /HONG=1$/.test(h) && /HONG=1$/.test(h2),
  `D3 chạy thật đoạn chấm Mac (afinfo giả): 29 giây ✓, 40 giây / không có tệp ✗ HONG=1; caf 1 kênh 22 050 Hz Int16 / lpcm ✓, không đọc được / AAC / 2 kênh 44 100 Hz ✗ (${[a, b, c, e, e2, g, h, h2].map((s) => s.split('\n').pop()).join(' ')})`);
} finally { fs.rmSync(tam, { recursive: true, force: true }); }
ok(tC.includes('[ "$con" = "khac.caf tqd_tieng_x.aiff " ] && ghi "- ✓ V3 17') && /cp "\$SND\/tqd_tieng_d3a\.caf" "\$SND\/khac\.caf"/.test(tC) && /HONG=1; \}$/m.test(tC.split('\n').find((s) => s.includes('- ✗ V3 17')) || '')
  && tC.includes('ls "$TAMA" 2>/dev/null | grep -c \'^tqd_tieng_tam_\''),
'D3 Mac: xoaTieng({}) phải để lại ĐÚNG tệp khác tiền tố / đuôi; không sót tệp tạm tqd_tieng_tam_* (hỏng → HONG=1)');

// ---- Vòng sửa 1 — ca Mac: tiếng do CHÍNH WebKit ghi (MediaRecorder trong khung) + cờ iCloud + dọn tệp tạm + E3 > 5000 ms → HỎNG
const ttSrc = doc('cong_cu/trang_thu_cau_noi/thu.js');
ok(coDong(ttSrc, "AC.createOscillator(), d = AC.createMediaStreamDestination()", 'const r = new MR(d.stream)', "mp4: !!MR && MR.isTypeSupported('audio/mp4')", 'isSecureContext: window.isSecureContext',
  "gum: typeof (navigator.mediaDevices && navigator.mediaDevices.getUserMedia)", 'P().TQDKhung.luuTieng({ id: a.id, du_lieu: btoa(s) })', "moof: s.includes('moof')")
  && tC.includes(`lenh 61 TRANG ghiAm '{"id":"d3w","giay":5}'`) && tC.includes("awk -v g=\"$gw\" 'BEGIN{exit !(g>=4 && g<=6)}'") && thu(61, { am_thanh: 'tqd_tieng_d3w.caf', giay: 5 })
  && !thu(61, { loi: 'KHONG_HO_TRO' }) && !thu(61, { am_thanh: 'tqd_tieng_d3w.caf', giay: 0.2 }),
'D3 (vòng sửa 1) trang thử: Web Audio → MediaRecorder của WebKit ghi 5 giây → luuTieng; Mac: caf ≈ 5 giây (4–6), bộ chấm id 61; in secure context / mp4 / moof');
ok(/\[ "\$bk" = 111 \] && ghi "- ✓ V3 icloud/.test(tC) && /grep -c 'com_apple_backup_excludeItem'/.test(tC) && /\{ ghi "- ✗ V3 icloud[^}]*HONG=1; \}/.test(tC)
  && /mkdir -p "\$TAMA\/tqd_tieng_tam_sot"/.test(tC) && /\{ ghi "- ✗ V3 tam [^}]*HONG=1; \}/.test(tC)
  && /\[ "\$\{ms41:-99999\}" -lt 5000 \] \|\| \{ ghi "- ✗ V3 E3[^}]*HONG=1; \}/.test(tC) && /\[ "\$\{ms61:-99999\}" -lt 5000 \] \|\| \{ ghi "- ✗ V3 E3[^}]*HONG=1; \}/.test(tC),
'D3 (vòng sửa 1) Mac: 3 tệp tiếng mang cờ không sao lưu (xattr), tệp tạm sót được dọn lúc mở App, E3 ≥ 5000 ms → HONG=1');
{ const d = tC.split('\n'), i46 = d.findIndex((s) => s.includes('cho_ket 46 TQDKhung luuTieng'));
  ok(i46 > 0 && /^\s*\[ "\$\(xattr "\$SND\/tqd_tieng_d3a\.caf" 2>\/dev\/null \| grep -c 'com_apple_backup_excludeItem'\)" = 1 \] && ghi "- ✓ V3 icloud46 .*\{ ghi "- ✗ V3 icloud46 [^}]*HONG=1; \}/.test(d[i46 + 1] || ''),
    'D3 (vòng sửa 2) Mac: NGAY sau ca 46 (ghi đè cùng id — replaceItemAt) kiểm lại cờ không sao lưu của tqd_tieng_d3a.caf; thiếu → HONG=1'); }

// ---- D7 — PrivacyInfo KHÔNG thêm loại dữ liệu (tiếng chỉ trên máy, không thu): trùng byte bản IOS-6 (thu_IOS6 A3)
ok(bam(fs.existsSync(path.join(GOC, 'ios/App/App/PrivacyInfo.xcprivacy')) ? fs.readFileSync(path.join(GOC, 'ios/App/App/PrivacyInfo.xcprivacy')) : '')
  === '70cdc417c333427cc6ad8befaaa67eb3b8e8def09073930d2c555bc4ed5769c0', 'D7 PrivacyInfo.xcprivacy không đổi (không khai thêm loại dữ liệu cho tiếng ghi âm)');

// ---- E4 — nhắc cục bộ khi App ĐANG MỞ: plugin trả [.badge, .sound, .banner, .list] (App web không gửi foreground / silent; cấu hình không presentationOptions)
let ch = {}; try { ch = JSON.parse(doc('capacitor.config.json')); } catch {}
ok(gon(than(lnH, 'public func willPresent(')).endsWith('return [ .badge, .sound, .banner, .list ] }') && !((ch.plugins || {}).LocalNotifications || {}).presentationOptions,
  'E4 App đang mở: plugin hiện banner + KÊU sound (mặc định [.badge, .sound, .banner, .list]; capacitor.config.json không đặt LocalNotifications.presentationOptions)');

console.log(`${dat} đạt · ${hong} hỏng`);
process.exit(hong ? 1 : 0);
