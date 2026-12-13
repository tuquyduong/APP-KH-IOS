#!/usr/bin/env python3
# Chat iPhone 12.12.2026 — lấy MENU CÔNG KHAI của quán (GET /api/kh/menu, không token, không dữ liệu khách) + ảnh món,
# ghi viec/IOS-4/menu_that.json + viec/IOS-4/anh_mon/*.jpg đúng khuôn cong_cu/anh_app_store/menu.js (IOS-4 B1–B3)
# để lượt Mac chụp ảnh App Store có tên, giá, ảnh món THẬT. Chạy trên máy Ubuntu của GitHub (có mạng), không chạy trên máy khách.
import io, json, os, re, sys, unicodedata, urllib.request
from PIL import Image

POS = os.environ.get('POS', 'https://www.pos-tuquyduong.io.vn')
RA = 'viec/IOS-4'
ANH = os.path.join(RA, 'anh_mon')
os.makedirs(ANH, exist_ok=True)

def tai(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'tqd-anh-app-store/1'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()

def ma_hop_le(s):
    s = unicodedata.normalize('NFD', str(s)).replace('đ', 'd').replace('Đ', 'D')
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn').lower()
    s = re.sub(r'[^a-z0-9]+', '-', s).strip('-')[:40].strip('-')
    return s or 'x'

j = json.loads(tai(POS + '/api/kh/menu'))
ds = [m for m in j.get('data', []) if m.get('con_hang') is not False and isinstance(m.get('gia'), (int, float))]
if not ds:
    sys.exit('✗ menu rỗng')

nhom, mon, da_ma = {}, [], set()
for m in ds:
    mn = ma_hop_le(m.get('nhom') or m.get('nhom_ten') or 'khac')
    if mn not in nhom:
        nhom[mn] = {'ma': mn, 'ten': (m.get('nhom_ten') or m.get('nhom') or 'Khác').strip(), 'thu_tu': int(m.get('nhom_thu_tu') or 0)}
    ma = ma_hop_le(m.get('ma'))
    while ma in da_ma:
        ma = (ma[:36] + '-' + str(len(da_ma)))[:40]
    da_ma.add(ma)
    tep = None
    if m.get('anh'):
        try:
            im = Image.open(io.BytesIO(tai(POS + m['anh']))).convert('RGB')
            w, h = im.size; c = min(w, h)
            im = im.crop(((w - c) // 2, (h - c) // 2, (w - c) // 2 + c, (h - c) // 2 + c)).resize((640, 640), Image.LANCZOS)
            tep = ma + '.jpg'
            im.save(os.path.join(ANH, tep), 'JPEG', quality=86)
        except Exception as e:
            print('! không tải được ảnh', m.get('ten'), e)
    mon.append({'ma': ma, 'ten': str(m.get('ten')).strip(), 'nhom': mn, 'gia': int(m['gia']),
                'mo_ta': (m.get('mo_ta') or m.get('cong_dung') or '').strip(), 'anh': tep})

# Món có ảnh + mô tả đứng trước trong nhóm → ảnh 3 (món đầu nhóm đầu) là món có ảnh đẹp nhất
mon.sort(key=lambda x: (nhom[x['nhom']]['thu_tu'], x['anh'] is None, not x['mo_ta']))
ra = {'nhom': sorted(nhom.values(), key=lambda n: n['thu_tu']), 'mon': mon}
with open(os.path.join(RA, 'menu_that.json'), 'w', encoding='utf-8') as f:
    json.dump(ra, f, ensure_ascii=False, indent=1)
    f.write('\n')
print(f"✓ {len(ra['nhom'])} nhóm · {len(mon)} món · {sum(1 for x in mon if x['anh'])} ảnh")

# ── 12.12 21:55 (chủ quán: nhóm phải có hình thật, Trang chủ đủ như bản đang dùng) ──
# Chụp NGUYÊN các cửa công khai không token của /api/kh + mọi ảnh chúng trỏ tới → viec/IOS-ANH/pos_that/
# (api/<cửa>.json giữ nguyên byte POS trả; tep/<đường dẫn ảnh> giữ nguyên đường dẫn). POS giả --that phục vụ lại y hệt.
import hashlib
THAT = 'viec/IOS-ANH/pos_that'
CUA = ['menu', 'quan', 'gio-vang', 'chuong-trinh', 'quang-cao', 'giao/cai-dat', 'hang', 'goi-nap', 'gift-card',
       'gio-hoat-dong', 'ma-san-sale', 'thong-bao/chung']
anh_ds, ngoai = set(), {}
def gom(x):
    if isinstance(x, dict):
        for v in x.values(): gom(v)
    elif isinstance(x, list):
        for v in x: gom(v)
    elif isinstance(x, str):
        s = x.strip()
        if s.startswith('/') and ('/anh' in s or re.search(r'\.(jpe?g|png|webp|gif|svg)(\?|$)', s, re.I)):
            anh_ds.add(s)
        elif re.match(r'^https?://', s) and re.search(r'\.(jpe?g|png|webp|gif|svg)(\?|$)', s, re.I):
            ngoai[s] = None
for c in CUA:
    try:
        b = tai(POS + '/api/kh/' + c)
    except Exception as e:
        print('! cửa', c, e); continue
    p = os.path.join(THAT, 'api', c + '.json'); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'wb').write(b)
    try: gom(json.loads(b))
    except Exception: pass
# 13.12: kho nội dung (chữ / ảnh chủ quán sửa ở /admin) — POS giả --that trả nguyên tệp nd/ban-dang-chay.json
try:
    b = tai(POS + '/api/nd/ban-dang-chay')
    p = os.path.join(THAT, 'nd', 'ban-dang-chay.json'); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'wb').write(b); gom(json.loads(b))
except Exception as e:
    print('! nd/ban-dang-chay', e)
so = 0
for s in sorted(anh_ds):
    try:
        b = tai(POS + s)
        p = os.path.join(THAT, 'tep', s.lstrip('/').split('?')[0]); os.makedirs(os.path.dirname(p), exist_ok=True)
        open(p, 'wb').write(b); so += 1
    except Exception as e:
        print('! ảnh', s, e)
bang = {}
for u in sorted(ngoai):
    try:
        b = tai(u); ten = hashlib.sha256(u.encode()).hexdigest()[:16] + os.path.splitext(u.split('?')[0])[1][:5]
        p = os.path.join(THAT, 'ngoai', ten); os.makedirs(os.path.dirname(p), exist_ok=True)
        open(p, 'wb').write(b); bang[u] = 'ngoai/' + ten
    except Exception as e:
        print('! ảnh ngoài', u, e)
json.dump({'pos': POS, 'cua': CUA, 'anh': sorted(anh_ds), 'ngoai': bang}, open(os.path.join(THAT, 'muc_luc.json'), 'w'), ensure_ascii=False, indent=1)
print(f'✓ pos_that: {len(CUA)} cửa · {so}/{len(anh_ds)} ảnh trong POS · {len(bang)}/{len(ngoai)} ảnh ngoài')
