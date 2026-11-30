"""Cắt một ảnh bảng nhân vật (đã tách nền, PNG trong suốt) thành từng tư thế theo các cột trống.
Dùng: python scripts/split-sheet.py <bảng.png> <tiền-tố-ra>   -> <tiền-tố>_1.png, _2.png ... (trái sang phải)
"""
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA')
a = im.getchannel('A')
w, h = im.size
cols = [any(a.getpixel((x, y)) > 20 for y in range(0, h, 2)) for x in range(w)]
spans, start = [], None
for x, filled in enumerate(cols + [False]):
    if filled and start is None: start = x
    if not filled and start is not None:
        if x - start > w * 0.05: spans.append((start, x))  # bỏ vụn nhỏ
        start = None
assert spans, 'không tìm thấy tư thế nào'
for i, (x0, x1) in enumerate(spans, 1):
    part = im.crop((x0, 0, x1, h))
    part = part.crop(part.getbbox())
    part.save(f'{sys.argv[2]}_{i}.png'); print(f'{sys.argv[2]}_{i}.png', part.size)
