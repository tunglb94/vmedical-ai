"""Ảnh lưới soát cảnh: trích một khung GIỮA mỗi cảnh trong scenes.json, ghép thành một ảnh để xem hết.
Dùng: python scripts/scene-grid.py <ep> [video.mp4]   -> out/grid-<ep>.png  (mặc định video: out/<ep>-full.mp4)
Mục 8 của docs/PROMPT-LAM-VIDEO-VMED.md gọi script này. Luật 4: chưa xem lưới này thì chưa được báo xong.
"""
import json, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw

ep = sys.argv[1]
video = Path(sys.argv[2] if len(sys.argv) > 2 else f'out/{ep}-full.mp4')
assert video.is_file(), f'không thấy video {video}'
spec = json.loads(Path(f'episodes/{ep}/scenes.json').read_text(encoding='utf-8'))
plan = json.loads(Path(f'assets/{ep}/plan.json').read_text(encoding='utf-8'))
beats = plan['beats']

# Mốc bắt đầu từng cảnh, cùng công thức với qa-episode.py (dùng cho cảnh dài nhất).
starts, t = [], 0.0
for b in beats:
    starts.append(t)
    t += b['dur'] + b.get('pause', 0)
total = t
scenes = sorted(spec, key=lambda s: starts[s['beat']] + s.get('at', 0) * beats[s['beat']]['dur'])
times = [starts[s['beat']] + s.get('at', 0) * beats[s['beat']]['dur'] for s in scenes] + [total]
mids = [(a + b) / 2 for a, b in zip(times, times[1:])]

tmp = Path(tempfile.mkdtemp())
thumbs = []
for i, (m, s) in enumerate(zip(mids, scenes), 1):
    f = tmp / f'{i:02d}.png'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{m:.2f}', '-i', str(video), '-frames:v', '1',
                    '-vf', 'scale=360:-2', str(f)], check=True)
    im = Image.open(f).convert('RGB')
    d = ImageDraw.Draw(im)
    label = f'#{i}  {m:.1f}s  ' + ' '.join(k for k in ('img', 'headline', 'stat', 'bars', 'compare', 'mascot', 'disclaimer') if s.get(k))
    d.rectangle([0, 0, 360, 26], fill=(0, 0, 0))
    d.text((6, 6), label[:44], fill=(255, 255, 0))
    thumbs.append(im)

cols = 5
w, h = thumbs[0].size
rows = (len(thumbs) + cols - 1) // cols
grid = Image.new('RGB', (cols * w, rows * h), (24, 24, 24))
for i, im in enumerate(thumbs):
    grid.paste(im, ((i % cols) * w, (i // cols) * h))
out = Path('out') / f'grid-{ep}.png'
grid.save(out)
print(f'{out}  ({len(thumbs)} cảnh, {total:.0f} giây)')
