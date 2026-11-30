"""Giọng vui có tiếng cười bằng Chatterbox Turbo (GPU). Mỗi beat thành <out>/b<i>.mp3; đọc "tts" (có thẻ [laugh], [chuckle]) nếu có.
Dùng: .venv-cb/Scripts/python.exe scripts/tts-turbo.py episodes/<ep>/beats.json assets/<ep>/vo
beats.json: "voice": "chatterbox:turbo-<tên>" lấy giọng mồi tổng hợp assets/voices/ref-<tên>.wav (Kokoro, không nhân bản giọng người thật).
Tuỳ chọn cấp tập: "exaggeration" (0.7), "temperature" (0.8). Có sẵn thì bỏ qua.
"""
import json, os, subprocess, sys
import soundfile as sf
from chatterbox.tts_turbo import ChatterboxTurboTTS
spec, out = json.load(open(sys.argv[1], encoding='utf-8')), sys.argv[2]
ref = f"assets/voices/ref-{spec['voice'].split(':', 1)[1].removeprefix('turbo-')}.wav"
os.makedirs(out, exist_ok=True)
m = ChatterboxTurboTTS.from_pretrained(device='cuda')
trim = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
for i, b in enumerate(spec['beats']):
    mp3 = os.path.join(out, f'b{i}.mp3')
    if os.path.exists(mp3): continue
    w = m.generate(b.get('tts', b['text']), audio_prompt_path=ref, exaggeration=float(spec.get('exaggeration', 0.7)), temperature=float(spec.get('temperature', 0.8)))
    wav = mp3[:-4] + '.wav'
    sf.write(wav, w.squeeze().cpu().numpy(), m.sr)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', trim, '-b:a', '192k', mp3], check=True)
    os.remove(wav)
    print(f'b{i}', flush=True)
