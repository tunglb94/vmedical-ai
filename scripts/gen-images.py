"""Sinh hàng loạt ảnh Qwen từ một file JSON {style, white, items:[[tên, rộng, cao, prompt]]}. Có sẵn thì bỏ qua.
Tên bắt đầu bằng "bg_" là nền (không thêm câu nền trắng). Phần tử thứ 5 = "prop" thì dùng propStyle.
Dùng: python scripts/gen-images.py <images.json> <thư-mục-ra>
"""
import json, os, subprocess, sys
spec, out = json.load(open(sys.argv[1], encoding='utf-8')), sys.argv[2]
os.makedirs(out, exist_ok=True)
for i, (name, w, h, prompt, *kind) in enumerate(spec['items']):
    dst = os.path.join(out, name + '.png')
    if os.path.exists(dst): continue
    style = spec['propStyle'] if kind == ['prop'] else spec['style']  # đạo cụ không dùng phong cách chibi, kẻo mọc mặt và chân
    full = f"{prompt}. {style}" + ('' if name.startswith('bg_') else f", {spec['white']}")
    subprocess.run([sys.executable, 'scripts/gen-qwen.py', full, str(300 + i), dst, str(w), str(h)], check=True)
