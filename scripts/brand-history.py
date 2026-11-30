"""Avatar 800x800 và banner 2560x1440 cho kênh 3 (History in a Hoodie), cùng bảng màu và font với thumbnail.
Dùng: python scripts/brand-history.py <ep-lấy-hình> <thư-mục-ra>
"""
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont
ep, out = sys.argv[1], sys.argv[2]
TEAL, RED, INK, YEL = '#13a89e', '#e63b2e', '#1d140c', '#ffd23f'
img = lambda n: Image.open(f'assets/{ep}/img/{n}.png').convert('RGBA')
font = lambda sz: ImageFont.truetype('assets/fonts/anton.woff2', sz)
def sticker(sp, h, edge=10):
    sp = sp.resize((int(sp.width * h / sp.height), h), Image.LANCZOS); pad = edge * 3
    a = Image.new('L', (sp.width + pad * 2, sp.height + pad * 2)); a.paste(sp.getchannel('A'), (pad, pad))
    ring = a.filter(ImageFilter.MaxFilter(edge * 2 + 1)); o = Image.new('RGBA', a.size, (0, 0, 0, 0))
    o.paste((0, 0, 0, 100), (8, 12), ring.filter(ImageFilter.GaussianBlur(10))); o.paste((255, 255, 255, 255), (0, 0), ring); o.alpha_composite(sp, (pad, pad))
    return o
# Avatar: mặt người kể trên vòng đỏ, nền xanh ngọc (đọc được ở cỡ 48 px).
av = Image.new('RGBA', (800, 800), TEAL); d = ImageDraw.Draw(av)
d.ellipse((90, 90, 710, 710), fill=RED)
n = img('narrator_1'); head = n.crop((0, 0, n.width, int(n.height * 0.42)))
s = sticker(head, 640, 12); av.alpha_composite(s, (400 - s.width // 2, 800 - s.height + 40))
av.convert('RGB').save(f'{out}/avatar.png')
# Banner: YouTube chỉ hiện dải giữa y 508-931 trên máy tính, và khung 1546x423 ở giữa trên mọi thiết bị.
# Chữ nằm trọn trong khung mọi thiết bị; người kể và nhân vật nằm trong dải máy tính, hai bên chữ.
W, H = 2560, 1440
bn = Image.new('RGBA', (W, H), TEAL); d = ImageDraw.Draw(bn)
d.ellipse((2080, 512, 2496, 928), fill=RED)
d.text((W // 2, 650), 'HISTORY IN A HOODIE', font=font(140), fill=YEL, stroke_width=12, stroke_fill=INK, anchor='mm')
d.text((W // 2, 790), 'WHOLE COUNTRIES. THE LONG VERSION. WITH JOKES.', font=font(52), fill='#ffffff', stroke_width=6, stroke_fill=INK, anchor='mm')
for i, c in enumerate(['himiko_1', 'nobunaga_2', 'perry_1', 'moga_2']):
    put = sticker(img(c), 290, 8); bn.alpha_composite(put, (2140 + i * 115 - put.width // 2, 935 - put.height))
nar = sticker(img('narrator_2'), 360, 10); bn.alpha_composite(nar, (330 - nar.width // 2, 945 - nar.height))
bn.convert('RGB').save(f'{out}/banner.png')
# Ảnh kiểm vùng an toàn
chk = bn.convert('RGB').copy(); dc = ImageDraw.Draw(chk); dc.rectangle(((W - 1546) // 2, 508, (W + 1546) // 2, 931), outline='red', width=6); dc.rectangle((0, 508, W - 1, 931), outline='blue', width=6)
chk.resize((1280, 720)).save(f'{out}/banner-safe-check.jpg')
print('xong')
