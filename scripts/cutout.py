"""Tách nền trắng của ảnh đồ vật Flux thành PNG trong suốt, cắt sát mép.

Dùng: python scripts/cutout.py <vào.png> <ra.png> [ngưỡng=60]
Chỉ xoá vùng trắng nối với mép ảnh, nên phần trắng bên trong đồ vật được giữ.
Ảnh phải sinh với prompt "isolated on a pure white background, no shadow".
"""
import sys
from PIL import Image, ImageDraw

src, dst = sys.argv[1], sys.argv[2]
thresh = int(sys.argv[3]) if len(sys.argv) > 3 else 60
im = Image.open(src).convert('RGB')
w, h = im.size
mark = im.copy()
for p in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, h - 1), (w // 2, 0)]:
    ImageDraw.floodfill(mark, p, (255, 0, 255), thresh=thresh)
out = im.convert('RGBA')
px, mp = out.load(), mark.load()
for y in range(h):
    for x in range(w):
        if mp[x, y] == (255, 0, 255):
            px[x, y] = (0, 0, 0, 0)
box = out.getbbox()
assert box, 'ảnh trắng hoàn toàn, prompt sai'
out.crop(box).save(dst)
print(dst, out.crop(box).size)
