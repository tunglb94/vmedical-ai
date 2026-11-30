"""Thumbnail kênh 3 theo khuôn đã duyệt (bản A tập Nhật, 23/11/2026): tên nước thật to (Anton, vàng viền đậm), dải đỏ "IN N MINUTES",
cờ nước đó bên phải, 2 nhân vật chính + người kể bên trái/giữa, hàng 5 nhân vật nhỏ dưới cờ, nhân vật viền trắng không chồng nhau.
Không dùng con số dễ hiểu nhầm là năm. Kiểm cỡ nhỏ 168x94 theo docs/THUMBNAIL.md.

Dùng: python scripts/thumb-history.py <ep> <ra.png> <TÊN NƯỚC> <số phút> <cờ.png|JPN> <nv chính 1,nv chính 2> <5 nv nhỏ, cách nhau dấu phẩy>
Cờ "JPN": vẽ cờ Nhật (vòng đỏ, có hình nước Nhật bên trong). Nước khác: ảnh cờ chuẩn (assets/flags/<mã>.png), không tự vẽ.
"""
import json, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont
ep, dst, name, minutes, flag, heroes, crowd = sys.argv[1:8]
W, H = 1920, 1080
TEAL, RED, INK, YEL = '#13a89e', '#e63b2e', '#1d140c', '#ffd23f'
img = lambda n: Image.open(f'assets/{ep}/img/{n}.png').convert('RGBA')
font = lambda sz: ImageFont.truetype('assets/fonts/anton.woff2', sz)

def sticker(sp, h, edge=12):
    sp = sp.resize((int(sp.width * h / sp.height), h), Image.LANCZOS); pad = edge * 3
    a = Image.new('L', (sp.width + pad * 2, sp.height + pad * 2)); a.paste(sp.getchannel('A'), (pad, pad))
    ring = a.filter(ImageFilter.MaxFilter(edge * 2 + 1)); o = Image.new('RGBA', a.size, (0, 0, 0, 0))
    o.paste((0, 0, 0, 110), (10, 14), ring.filter(ImageFilter.GaussianBlur(10))); o.paste((255, 255, 255, 255), (0, 0), ring); o.alpha_composite(sp, (pad, pad))
    return o

def put(base, sp, cx, bottom): base.alpha_composite(sp, (int(cx - sp.width / 2), int(bottom - sp.height)))

def japan(size):
    m = json.load(open(f'assets/{ep}/map-ea.json'))
    rings = [[tuple(map(float, p.split(','))) for p in r.replace('Z', '').split('L')] for r in m['countries']['JPN'].split('M') if r]
    rings = [r for r in rings if len(r) > 25]
    xs = [x for r in rings for x, _ in r]; ys = [y for r in rings for _, y in r]; s = size / (max(ys) - min(ys))
    im = Image.new('RGBA', (int((max(xs) - min(xs)) * s) + 20, size + 20), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for r in rings: d.polygon([(10 + (x - min(xs)) * s, 10 + (y - min(ys)) * s) for x, y in r], fill='#fff6e6', outline=INK, width=6)
    return im

A = Image.new('RGBA', (W, H), TEAL); d = ImageDraw.Draw(A)
box = (910, 40, 1870, 680)  # cờ 3:2
if flag == 'JPN':
    d.rectangle(box, fill='#ffffff', outline=INK, width=10); d.ellipse((1190, 160, 1590, 560), fill=RED)
    jp = japan(330); A.alpha_composite(jp, (1390 - jp.width // 2, 360 - jp.height // 2))
else:
    f = Image.open(flag).convert('RGBA').resize((box[2] - box[0], box[3] - box[1]), Image.LANCZOS)
    A.alpha_composite(f, box[:2]); d.rectangle(box, outline=INK, width=10)
size = 330 if len(name) <= 6 else int(330 * 6 / len(name))
d.text((60, -10), name, font=font(size), fill=YEL, stroke_width=16, stroke_fill=INK)
d.rounded_rectangle((70, 350, 640, 460), 18, fill=RED, outline=INK, width=8)
d.text((355, 405), f'IN {minutes} MINUTES', font=font(80), fill='#ffffff', stroke_width=6, stroke_fill=INK, anchor='mm')
h1, h2 = heroes.split(',')
put(A, sticker(img(h1), 500), 220, 1085)
put(A, sticker(img(h2), 640, 14), 600, 1095)
put(A, sticker(img('narrator_2'), 560), 1000, 1110)
for i, c in enumerate(crowd.split(',')[:5]):
    put(A, sticker(img(c), 300, 8), 1240 + i * 150, 1075)
A.convert('RGB').save(dst)
chk = Image.new('RGB', (640 + 178, 360), 'white'); t = Image.open(dst)
chk.paste(t.resize((640, 360)), (0, 0)); chk.paste(t.resize((168, 94)), (650, 10)); chk.save(dst[:-4] + '-check.jpg', quality=85)
print(dst)
