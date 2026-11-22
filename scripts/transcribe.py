"""Nhận dạng lời đọc của một file âm thanh bằng faster-whisper trên GPU, xuất JSON [[giây, câu], ...].
Dùng khi YouTube chặn tải phụ đề (lỗi 429): tải âm thanh bằng yt-dlp rồi tự nhận dạng tại máy.

Dùng: python scripts/transcribe.py <âm_thanh> <ra.json> [model=small.en]
"""
import json, os, site, sys

# CUDA của ctranslate2 cần DLL cuBLAS/cuDNN từ gói pip nvidia-*; thêm thư mục bin vào PATH của tiến trình.
for sp in site.getsitepackages():
    for sub in ('nvidia/cublas/bin', 'nvidia/cudnn/bin'):
        d = os.path.join(sp, sub)
        if os.path.isdir(d):
            os.add_dll_directory(d)
            os.environ['PATH'] = d + os.pathsep + os.environ['PATH']

from faster_whisper import WhisperModel

src, out = sys.argv[1], sys.argv[2]
name = sys.argv[3] if len(sys.argv) > 3 else 'small.en'
model = WhisperModel(name, device='cuda', compute_type='float16')
segs, info = model.transcribe(src, vad_filter=True, beam_size=1)
rows = [[round(s.start, 1), s.text.strip()] for s in segs]
json.dump(rows, open(out, 'w', encoding='utf-8'), ensure_ascii=False)
words = sum(len(t.split()) for _, t in rows)
print(out, f'{info.duration / 60:.1f} phút', f'{words / info.duration * 60:.0f} từ/phút')
