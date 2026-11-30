"""Đóng gói một video đã xong vào out/<slug>/: video.mp4, thumbnail.jpg (YouTube tối đa 2 MB), subtitles.<lang>.srt, upload.txt
(tiêu đề dòng đầu, mô tả kèm chương và nguồn, tag, danh sách phát). Dashboard chỉ hiện các thư mục con của out/; file lẻ trong out/ là bản thử.

Dùng: python scripts/package-episode.py <ep> <slug> <video.mp4> <thumbnail.png>
"""
import json, re, shutil, subprocess, sys
from pathlib import Path

ep, slug, video, thumb = sys.argv[1:5]
spec = json.loads(Path(f'episodes/{ep}/beats.json').read_text(encoding='utf-8'))
raw = json.loads(Path(f'assets/{ep}/plan.json').read_text(encoding='utf-8'))
# Kênh 3 (plan có "vo"): mốc từng câu lấy thẳng từ plan, không cộng dồn gap.
plan = [dict(b, dur=v['dur'] / raw['fps'], start=v['from'] / raw['fps']) for b, v in zip(spec['beats'], raw['vo'])] if 'vo' in raw else raw['beats']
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

# Kênh 4 đặt khoảng nghỉ riêng từng câu ("pause") và bắt đầu từ 0; dùng "gap" chung sẽ làm phụ đề lệch dần.
per_beat_pause = any('pause' in b for b in plan)
cues, chapters, t = [], [], 0.0 if per_beat_pause else 0.2
for b in plan:
    t = b.get('start', t)
    if b.get('ch'): chapters.append((0 if not chapters else t, b['ch']))
    # "sub" là chữ thật hiện trên màn (kênh 4 phiên âm số và thuật ngữ cho TTS trong "text"); phụ đề phải lấy chữ thật.
    sents = [x for x in re.split(r'(?<=[.?!])\s+', b.get('sub') or b['text']) if x]
    tot, u = sum(len(x) for x in sents), t
    for x in sents:
        d = b['dur'] * len(x) / tot
        cues.append(f'{len(cues) + 1}\n{ts(u)} --> {ts(u + d)}\n{x}\n')
        u += d
    t += b['dur'] + (b['pause'] if per_beat_pause else gap)
(out / f'subtitles.{spec.get("lang", "en")}.srt').write_text('\n'.join(cues), encoding='utf-8')

src = Path(spec['script']).read_text(encoding='utf-8') if spec.get('script') else ''
links = sorted(set(re.findall(r'\]\((https?://[^)]+)\)', src.split('## Nguồn')[-1] if '## Nguồn' in src else '')))
desc = spec.get('description', '').strip()
lines = [spec['title'], '', '=== DESCRIPTION (dán nguyên phần dưới vào ô Mô tả) ===', desc, '', 'Chapters:'] + [f'{ts(a, False)} {c}' for a, c in chapters]     + (['', 'Sources:'] + links if links else []) + (['', '=== TIÊU ĐỀ THỨ 2 (thử A/B bằng Test & Compare) ===', spec['title_alt']] if spec.get('title_alt') else []) + ['', '=== TAGS ===', ', '.join(spec.get('tags', [])), '', '=== PLAYLIST ===', spec.get('playlist', '')]
(out / 'upload.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')

# Caption Facebook cho kênh 4: tiếng Việt trước, tiếng Anh dưới, footer phòng khám cố định.
FB_FOOTER = """---------------------------------------------------------
👉 V-MEDICAL CLINIC – Since 2006 – 20 NĂM SỨ MỆNH TINH HOA
Làm đẹp dựa trên nền tảng khoa học
 Hotline: 0902777269 - 0938127026
📍 HN: 64 Lê Văn Hưu, P. Cửa Nam
📍 TP.HCM: 57A Trần Quốc Thảo, P. Xuân Hòa"""
if spec.get('profile') == 'vmed':
    # Caption sửa được mà không phải dựng lại beats.json: đọc thẳng meta.json.
    meta = Path(f'episodes/{ep}/meta.json')
    m = json.loads(meta.read_text(encoding='utf-8-sig')) if meta.is_file() else {}
    vi = (m.get('caption_vi') or spec.get('caption_vi') or desc).strip()
    en = (m.get('caption_en') or spec.get('caption_en') or '').strip()
    tag = ' '.join('#' + re.sub(r'[^0-9A-Za-zÀ-ỹ]', '', t) for t in spec.get('tags', [])[:6])
    cap = [vi] + ([''] + [tag] if tag else []) + (['', '👇 ENGLISH BELOW 👇', '', en] if en else []) + ['', FB_FOOTER]
    (out / 'caption-fb.txt').write_text('\n'.join(cap) + '\n', encoding='utf-8')
    if not en: print('⚠ thiếu "caption_en" trong meta.json, caption Facebook không có phần tiếng Anh', file=sys.stderr)

# Gate đóng gói: title phải có hook/twist, không được nhạt (RULES-KINH-DI mục 9, lỗi ep02 23/11/2026)
warns = []
title = spec['title']
title_words = title.lower()
if len(title) < 30: warns.append(f'Title quá ngắn ({len(title)} ký tự), thiếu hook?')
for cliche in ['strange rules', 'weird rules', 'creepy rules', 'scary rules']:
    if cliche in title_words: warns.append(f'Title chứa "{cliche}" — miêu tả thay vì hook. Cần twist hoặc câu hỏi mở.')
if not any(c in title for c in '.!?'): warns.append('Title không có câu thứ hai (twist/hook).')
if desc and len(desc.split('\n')[0]) > 120: warns.append('Dòng đầu description quá dài, cắt ngắn thành tagline.')
if warns:
    print('⚠ CẢNH BÁO ĐÓNG GÓI:', file=sys.stderr)
    for w in warns: print(f'  - {w}', file=sys.stderr)
    print('  Xem checklist: docs/RULES-KINH-DI.md mục 9', file=sys.stderr)

print(out, [p.name for p in out.iterdir()], f'{len(chapters)} chương, {len(links)} nguồn')
