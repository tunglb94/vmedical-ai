"""Hạ tốc độ đọc về mức kinh dị (mặc định 150 từ/phút) mà không kéo giãn giọng: kéo dài các khoảng lặng tự nhiên
giữa câu/cụm trong từng đoạn, cộng một lần chậm nhẹ atempo (giữ cao độ). Chatterbox tự đọc khoảng 200-250 từ/phút.
Bản gốc giữ ở <vo>-raw/, chạy lại được nhiều lần.

Dùng: python scripts/stretch-pauses.py episodes/<ep>/beats.json assets/<ep>/vo [wpm=150] [atempo=0.92]
"""
import json, os, re, shutil, subprocess, sys
import numpy as np, soundfile as sf

spec, vo = sys.argv[1], sys.argv[2]
TARGET = float(sys.argv[3]) if len(sys.argv) > 3 else 150
TEMPO = float(sys.argv[4]) if len(sys.argv) > 4 else 0.92
MAXP, TAIL = 1.3, 0.8  # khoảng nghỉ dài nhất trong đoạn; nghỉ thêm cuối đoạn tối đa (câu ngắn kịch tính)
raw = vo.rstrip('/') + '-raw'
if not os.path.isdir(raw): shutil.copytree(vo, raw)
beats = json.load(open(spec, encoding='utf-8'))['beats']
for i, b in enumerate(beats):
    wav = os.path.join(vo, f'b{i}.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(raw, f'b{i}.mp3'), '-af', f'atempo={TEMPO}', '-ar', '24000', '-ac', '1', wav], check=True)
    a, sr = sf.read(wav, dtype='float32')
    env = np.convolve(np.abs(a), np.ones(240) / 240, 'same') > 0.006  # có tiếng theo cửa sổ 10 ms
    # Các quãng lặng bên trong (≥ 120 ms), không tính đầu và cuối
    edges = np.flatnonzero(np.diff(env.astype(int)))
    gaps = [(edges[k] + 1, edges[k + 1] + 1) for k in range(len(edges) - 1) if not env[edges[k] + 1] and edges[k + 1] - edges[k] >= 0.12 * sr]
    words = len(b['text'].split())
    need = max(0.0, words / TARGET * 60 - len(a) / sr)  # số giây nghỉ cần thêm để đạt tốc độ mục tiêu
    have = sum(e - s for s, e in gaps) / sr
    cut = max(0.0, len(a) / sr - words / 125 * 60)  # đoạn chậm hơn 125 từ/phút: rút bớt khoảng lặng, mỗi quãng giữ ≥ 0,25 s
    out, last = [], 0
    for s, e in gaps:
        g = (e - s) / sr
        if cut > 0:
            keep = max(0.25, g - cut * g / have)
            out.append(a[last:s + int(keep * sr)]); last = e; continue
        if g > MAXP:  # quãng lặng sẵn quá dài (máy ngập ngừng): cắt về MAXP
            out.append(a[last:s + int(MAXP * sr)]); last = e; continue
        add = min(need * g / have if have else 0, MAXP - g)
        out += [a[last:e], np.zeros(int(max(add, 0) * sr), np.float32)]
        last = e
    out.append(a[last:])
    y = np.concatenate(out)
    left = words / TARGET * 60 - len(y) / sr
    if left > 0: y = np.concatenate([y, np.zeros(int(min(left, TAIL) * sr), np.float32)])
    sf.write(wav, y, sr)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-b:a', '192k', os.path.join(vo, f'b{i}.mp3')], check=True)
    os.remove(wav)
print('xong', len(beats), 'đoạn')
