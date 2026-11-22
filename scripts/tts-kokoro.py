"""Giọng đọc tại máy bằng Kokoro (Apache-2.0). Mỗi đoạn trong beats.json thành <out>/b<i>.mp3. Có sẵn thì bỏ qua.

Dùng: python scripts/tts-kokoro.py episodes/<ep>/beats.json assets/<ep>/vo [voice=bm_lewis] [speed=1.12]
Giọng nam trầm hợp ngách tài liệu: bm_lewis (Anh, 81 Hz), am_onyx (Mỹ, 86 Hz), am_michael (Mỹ, 115 Hz).
"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from kokoro import KPipeline

spec, out = sys.argv[1], sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else 'bm_lewis'
speed = float(sys.argv[4]) if len(sys.argv) > 4 else float(json.load(open(spec, encoding="utf-8")).get("speed", 1.12))
os.makedirs(out, exist_ok=True)
pipe = KPipeline(lang_code=voice[0])
for i, b in enumerate(json.load(open(spec, encoding='utf-8'))['beats']):
    mp3 = os.path.join(out, f'b{i}.mp3')
    if os.path.exists(mp3): continue
    audio = np.concatenate([a for _, _, a in pipe(b['text'], voice=voice, speed=float(b.get('speed', speed)))])
    wav = mp3[:-4] + '.wav'
    sf.write(wav, audio, 24000)
    # Cắt lặng đầu và cuối: Kokoro để lại khoảng lặng làm tụt tốc độ đọc đo được (cổng QA yêu cầu ≥ 160 từ/phút mỗi đoạn).
    trim = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', trim, '-b:a', '192k', mp3], check=True)
    os.remove(wav)
    print(f'b{i} {len(audio)/24000:.1f}s', flush=True)
