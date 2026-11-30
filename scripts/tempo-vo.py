"""Tăng tempo lời đọc từng câu (giữ cao độ) để đạt tốc độ đích; câu càng chậm tăng càng nhiều, tối đa 1,15.
Chỉ chạy một lần: bản gốc giữ ở <vo>/orig/. Dùng: python scripts/tempo-vo.py episodes/<ep>/beats.json assets/<ep>/vo [đích=181] [trần=1.15] [câu ngắn=1.07] [sàn=1.0]
"""
import json, os, shutil, subprocess, sys
spec, vo = json.load(open(sys.argv[1], encoding='utf-8')), sys.argv[2]
target = float(sys.argv[3]) if len(sys.argv) > 3 else 181
cap = float(sys.argv[4]) if len(sys.argv) > 4 else 1.15
short = float(sys.argv[5]) if len(sys.argv) > 5 else 1.07  # Kokoro: 1.07; Chatterbox Turbo: 1.0
floor = float(sys.argv[6]) if len(sys.argv) > 6 else 1.0  # < 1 thì làm chậm nhẹ câu quá nhanh
os.makedirs(f'{vo}/orig', exist_ok=True)
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
for i, b in enumerate(spec['beats']):
    src, dst = f'{vo}/orig/b{i}.mp3', f'{vo}/b{i}.mp3'
    if not os.path.exists(src): shutil.copy(dst, src)
    n = len(b['text'].split())
    wpm = n / dur(src) * 60
    k = min(cap, max(floor, target / wpm)) if n > 6 else short  # câu ngắn (thường có tiếng cười) giữ nguyên với Turbo
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', f'atempo={k:.3f}', '-b:a', '192k', dst], check=True)
print('xong', len(spec['beats']))
