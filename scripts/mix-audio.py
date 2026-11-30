"""Trộn tiếng cho tập kênh 3 từ plan.json (lời đọc + tiếng pop/whoosh/boing + nhạc nền), ra một file WAV.
Thay cho trộn tiếng của Remotion: với ~1.700 đoạn tiếng, Remotion bung từng đoạn thành WAV dài cả tập và làm đầy ổ C.
Dùng: python scripts/mix-audio.py <ep> <ra.wav>   rồi ghép: ffmpeg -i video.mp4 -i ra.wav -c:v copy ...
"""
import json, subprocess, sys
import numpy as np
ep, dst = sys.argv[1], sys.argv[2]
SR = 44100
plan = json.load(open(f'assets/{ep}/plan.json'))
fps, total = plan['fps'], plan['total']
out = np.zeros(int(total / fps * SR) + SR, np.float32)
cache = {}
def load(p):
    if p not in cache:
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'assets/{p}', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
        cache[p] = np.frombuffer(raw, np.float32)
    return cache[p]
def add(p, frame, vol):
    a = load(p) * vol; i = int(frame / fps * SR)
    n = min(len(a), len(out) - i)
    if n > 0: out[i:i + n] += a[:n]
for v in plan['vo']: add(v['src'], v['from'], 1.0)
for k, s in enumerate(plan['shots']):
    if k > 0: add(f'{ep}/whoosh.mp3', s['from'], 0.35)
    for e in s['events']:
        if e['f'] >= 0 and e['f'] < s['dur'] and (e.get('pop') or e.get('sprite') or e.get('crowd') or e.get('pin') or e.get('dots') or e.get('sfx')):
            add(f"{ep}/{e.get('sfx') or 'pop'}.mp3", s['from'] + e['f'], 0.5 if e.get('sfx') else 0.4)
m = load(plan['music'])
loop = np.tile(m, len(out) // len(m) + 1)[:len(out)] * 0.1
fade = np.ones(len(out), np.float32); f1, f2 = SR // 2, int(SR * 1.5)
fade[:f1] = np.linspace(0, 1, f1); fade[-f2:] = np.linspace(1, 0, f2)
out += loop * fade
peak = np.abs(out).max()
if peak > 0.98: out *= 0.98 / peak
pcm = (out * 32767).astype(np.int16).tobytes()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', dst], input=pcm, check=True)
print(dst, f'{len(out) / SR / 60:.1f} phút, {len(cache)} file tiếng')
