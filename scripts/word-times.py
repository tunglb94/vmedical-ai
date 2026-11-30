"""Mốc thời gian từng từ của các file lời đọc (faster-whisper, GPU), để canh hình theo đúng chữ.
Dùng: python scripts/word-times.py <thư-mục-vo> <ra.json>   -> {"b0": [[từ, bắt_đầu, kết_thúc], ...], ...}
"""
import glob, json, os, site, sys
for sp in site.getsitepackages():
    for sub in ('nvidia/cublas/bin', 'nvidia/cudnn/bin'):
        d = os.path.join(sp, sub)
        if os.path.isdir(d):
            os.add_dll_directory(d); os.environ['PATH'] = d + os.pathsep + os.environ['PATH']
from faster_whisper import WhisperModel
model = WhisperModel('small.en', device='cuda', compute_type='float16')
out = {}
for f in sorted(glob.glob(os.path.join(sys.argv[1], 'b*.mp3')), key=lambda p: int(os.path.basename(p)[1:-4])):
    segs, _ = model.transcribe(f, word_timestamps=True, beam_size=1)
    out[os.path.basename(f)[:-4]] = [[w.word.strip(), round(w.start, 2), round(w.end, 2)] for s in segs for w in s.words]
json.dump(out, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False)
print({k: ' '.join(w for w, _, _ in v)[:60] for k, v in out.items()})
