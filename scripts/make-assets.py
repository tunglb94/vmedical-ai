"""Sinh trọn bộ hình cho một tập kênh 3: Qwen -> phóng x2 -> tách nền -> cắt bảng tư thế. Có sẵn thì bỏ qua.
Dùng: python scripts/make-assets.py episodes/<ep>/images.json assets/<ep>
Bảng nhân vật (prompt bắt đầu "character sheet") ra <tên>_1.png, <tên>_2.png; nền (bg_) giữ nguyên khung; còn lại tách nền.
"""
import json, os, subprocess, sys
spec, out = sys.argv[1], sys.argv[2]
raw, img = f'{out}/raw', f'{out}/img'
os.makedirs(f'{raw}/up', exist_ok=True); os.makedirs(img, exist_ok=True)
py = lambda *a: subprocess.run([sys.executable, *a], check=True, stdout=subprocess.DEVNULL)
names = [i[0] for i in json.load(open(spec, encoding='utf-8'))['items']]
dup = {n for n in names if names.count(n) > 1}
assert not dup, f'trùng tên hình (đạo cụ và nhân vật dùng chung file thô): {dup}'
subprocess.run([sys.executable, 'scripts/gen-images.py', spec, raw], check=True)
for name, w, h, prompt, *kind in json.load(open(spec, encoding='utf-8'))['items']:
    sheet = prompt.startswith('character sheet')
    done = f'{img}/{name}_1.png' if sheet else f'{img}/{name}.png'
    if os.path.exists(done): continue
    up = f'{raw}/up/{name}.png'
    py('scripts/upscale.py', f'{raw}/{name}.png', up, '2')
    if name.startswith('bg_'): os.replace(up, done)
    elif sheet:
        py('scripts/cutout.py', up, f'{raw}/up/{name}_cut.png', '40'); py('scripts/split-sheet.py', f'{raw}/up/{name}_cut.png', f'{img}/{name}')
    else: py('scripts/cutout.py', up, done, '40')
    print('xong', name, flush=True)
