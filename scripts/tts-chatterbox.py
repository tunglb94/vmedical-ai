"""Giọng đọc có cảm xúc bằng Chatterbox (MIT), chạy GPU. Mỗi đoạn beats.json thành <out>/b<i>.mp3. Có sẵn thì bỏ qua.
Đọc từng câu ở tốc độ tự nhiên; nhịp chậm của truyện kinh dị đến từ khoảng nghỉ giữa câu, không kéo giãn giọng
(Kokoro speed < 0,85 nghe như tua chậm, người dùng chê 22/11/2026).

Dùng: .venv-cb/Scripts/python.exe scripts/tts-chatterbox.py episodes/<ep>/beats.json assets/<ep>/vo
beats.json: "voice": "chatterbox:<tên>" lấy giọng mồi assets/voices/<tên>.wav (giọng tổng hợp, không dùng giọng người thật).
Tuỳ chọn cấp tập: "exaggeration" (0.6), "cfg" (0.35). Cài: docs/GPU-RENDER.md, mục Chatterbox.
"""
import json, os, re, subprocess, sys
import numpy as np, soundfile as sf, torch
from chatterbox.tts import ChatterboxTTS

spec_path, out = sys.argv[1], sys.argv[2]
spec = json.load(open(spec_path, encoding='utf-8'))
ref = f"assets/voices/{spec['voice'].split(':', 1)[1]}.wav"
exag, cfg = float(spec.get('exaggeration', 0.6)), float(spec.get('cfg', 0.35))
os.makedirs(out, exist_ok=True)
m = ChatterboxTTS.from_pretrained(device='cuda')
m.prepare_conditionals(ref, exaggeration=exag)
sil = lambda s: np.zeros(int(m.sr * s), dtype=np.float32)
for i, b in enumerate(spec['beats']):
    mp3 = os.path.join(out, f'b{i}.mp3')
    if os.path.exists(mp3): continue
    torch.manual_seed(1000 + i)
    parts = []
    sents = re.split(r'(?<=[.!?])\s+', b['text'].strip())
    for k in range(len(sents) - 2, -1, -1):  # câu 1-2 từ ("Rain.") đọc riêng bị méo: gộp vào câu sau bằng dấu phẩy
        if len(sents[k].split()) <= 2: sents[k:k + 2] = [sents[k][:-1] + ', ' + sents[k + 1][0].lower() + sents[k + 1][1:]]
    for k, s in enumerate(sents):
        a = m.generate(s, exaggeration=exag, cfg_weight=cfg).squeeze(0).cpu().numpy()
        nz = np.where(np.abs(a) > 0.01)[0]
        parts.append(a[max(nz[0] - 600, 0):nz[-1] + 1200] if len(nz) else a)
        if k < len(sents) - 1: parts.append(sil(0.7 if len(s.split()) <= 5 else 0.4))  # câu ngắn nghỉ lâu để nhấn
    wav = mp3[:-4] + '.wav'
    sf.write(wav, np.concatenate(parts), m.sr)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-b:a', '192k', mp3], check=True)
    os.remove(wav)
    print(f'b{i}', flush=True)
