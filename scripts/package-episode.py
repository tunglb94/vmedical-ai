"""Đóng gói một video đã xong vào out/<slug>/: video.mp4, thumbnail.jpg (YouTube tối đa 2 MB), subtitles.en.srt, upload.txt
(tiêu đề dòng đầu, mô tả kèm chương và nguồn, tag, danh sách phát). Dashboard chỉ hiện các thư mục con của out/; file lẻ trong out/ là bản thử.

Dùng: python scripts/package-episode.py <ep> <slug> <video.mp4> <thumbnail.png>
"""
import json, re, shutil, subprocess, sys
from pathlib import Path

ep, slug, video, thumb = sys.argv[1:5]
spec = json.loads(Path(f'episodes/{ep}/beats.json').read_text(encoding='utf-8'))
plan = json.loads(Path(f'assets/{ep}/plan.json').read_text(encoding='utf-8'))['beats']
gap = float(spec.get('gap', 0.1))
out = Path('out') / slug
out.mkdir(parents=True, exist_ok=True)

shutil.move(video, out / 'video.mp4') if Path(video).resolve() != (out / 'video.mp4').resolve() else None
# Bản xem 720p nhẹ (~95 MB/18 phút) cho dashboard qua mạng; nén NVENC trên GPU, khoảng 1 phút. Không dùng để đăng.
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-hwaccel', 'cuda', '-i', str(out / 'video.mp4'), '-vf', 'scale=-2:720', '-c:v', 'h264_nvenc', '-preset', 'p6',
                '-b:v', '550k', '-maxrate', '900k', '-bufsize', '1800k', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', str(out / 'preview.mp4')], check=True)
# Thumbnail: JPG chất lượng cao, hạ dần nếu quá 2 MB.
for q in (2, 4, 6, 8):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', thumb, '-vf', 'scale=1280:720', '-q:v', str(q), str(out / 'thumbnail.jpg')], check=True)
    if (out / 'thumbnail.jpg').stat().st_size < 2 * 1024 * 1024: break

def ts(t, srt=True):
    h, m, s = int(t // 3600), int(t % 3600 // 60), t % 60
    return f'{h:02}:{m:02}:{int(s):02},{int((s % 1) * 1000):03}' if srt else (f'{h}:{m:02}:{int(s):02}' if h else f'{m}:{int(s):02}')

cues, chapters, t = [], [], 0.2
for b in plan:
    if b.get('ch'): chapters.append((0 if not chapters else t, b['ch']))
    sents = [x for x in re.split(r'(?<=[.?!])\s+', b['text']) if x]
    tot, u = sum(len(x) for x in sents), t
    for x in sents:
        d = b['dur'] * len(x) / tot
        cues.append(f'{len(cues) + 1}\n{ts(u)} --> {ts(u + d)}\n{x}\n')
        u += d
    t += b['dur'] + gap
(out / 'subtitles.en.srt').write_text('\n'.join(cues), encoding='utf-8')

src = Path(spec['script']).read_text(encoding='utf-8') if spec.get('script') else ''
links = sorted(set(re.findall(r'\]\((https?://[^)]+)\)', src.split('## Nguồn')[-1] if '## Nguồn' in src else '')))
desc = spec.get('description', '').strip()
lines = [spec['title'], '', '=== DESCRIPTION (dán nguyên phần dưới vào ô Mô tả) ===', desc, '', 'Chapters:'] + [f'{ts(a, False)} {c}' for a, c in chapters]     + (['', 'Sources:'] + links if links else []) + (['', '=== TIÊU ĐỀ THỨ 2 (thử A/B bằng Test & Compare) ===', spec['title_alt']] if spec.get('title_alt') else []) + ['', '=== TAGS ===', ', '.join(spec.get('tags', [])), '', '=== PLAYLIST ===', spec.get('playlist', '')]
(out / 'upload.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')
print(out, [p.name for p in out.iterdir()], f'{len(chapters)} chương, {len(links)} nguồn')
