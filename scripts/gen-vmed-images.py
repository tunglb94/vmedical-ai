"""Sinh hình minh hoạ cho một tập V Medical bằng Qwen-Image (scripts/gen-qwen.py), cùng phong cách 3D đất sét với mascot Rose.

Dùng: python scripts/gen-vmed-images.py episodes/<ep>/images.json assets/<ep>/img
images.json: [{"id": "face", "prompt": "...", "w": 1024, "h": 1280, "seed": 11, "cutout": false}, ...]
Có sẵn thì bỏ qua. "cutout": true thì tách nền bằng rembg isnet (Python313, xem memory tach-nen-rembg) ra <id>.png trong suốt.
GPU phải rảnh (AGENTS.md luật 4).
"""
import json
import os
import subprocess
import sys

STYLE = ('stylized 3D clay render, soft glossy Pixar-like materials, warm studio lighting, soft shadows, '
         'pastel cream and peach palette with rose red accents, clean composition, high detail, '
         'no text, no letters, no watermark')
PY313 = r'C:\Users\PC\AppData\Local\Programs\Python\Python313\python.exe'
CUT = ('import sys\nfrom rembg import remove,new_session\nfrom PIL import Image\n'
       's=new_session("isnet-general-use",providers=["CPUExecutionProvider"])\n'
       'o=remove(Image.open(sys.argv[1]).convert("RGB"),session=s,post_process_mask=True)\n'
       'o.crop(o.getbbox()).save(sys.argv[2])\n')

spec, out = json.load(open(sys.argv[1], encoding='utf-8-sig')), sys.argv[2]  # -sig: chịu được file PowerShell ghi kèm BOM
os.makedirs(out, exist_ok=True)
for im in spec:
    dst = os.path.join(out, f"{im['id']}.png")
    if os.path.exists(dst):
        continue
    raw = dst[:-4] + '_raw.png' if im.get('cutout') else dst
    prompt = f"{im['prompt']}, {STYLE}" + (', isolated on a pure white background, centered, no ground' if im.get('cutout') else '')
    if not os.path.exists(raw):
        subprocess.run([sys.executable, 'scripts/gen-qwen.py', prompt, str(im.get('seed', 7)), raw,
                        str(im.get('w', 1024)), str(im.get('h', 1280))], check=True)
    if im.get('cutout'):
        subprocess.run([PY313, '-c', CUT, raw, dst], check=True, capture_output=True)
    print('xong', im['id'], flush=True)
