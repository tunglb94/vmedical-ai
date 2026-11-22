"""Cổng kiểm bắt buộc trước khi render một tập. Ngưỡng lấy từ docs/16-mo-xe-video-doi-thu.md mục 7.

Dùng: python scripts/qa-episode.py <ep>          (đọc episodes/<ep>/beats.json và assets/<ep>/plan.json)
Không đạt thì thoát mã 1 và KHÔNG được render. Áp dụng cho mọi model (Claude, DeepSeek, GPT...).

Trong beats.json, mỗi đoạn có thể khai:
  "changes": n       số lần đổi hình trong đoạn (mặc định 1 + số cảnh phụ "broll")
  "receipt": true    đoạn có "biên lai" (logo, tiêu đề báo, người có nhãn tên, sản phẩm thật)
Cấp tập: "captions": true nếu mọi đoạn đều có phụ đề chữ to trên màn; "script": đường dẫn file kịch bản có mục nguồn.
"""
import json, re, sys
from pathlib import Path

ep = sys.argv[1]
spec = json.loads(Path(f'episodes/{ep}/beats.json').read_text(encoding='utf-8'))
plan = json.loads(Path(f'assets/{ep}/plan.json').read_text(encoding='utf-8'))['beats']
beats = spec['beats']
assert len(plan) == len(beats), 'plan.json cũ, chạy lại scripts/build-episode.ts'

GAP = float(spec.get('gap', 0.15))
TEXT_SCENES = {'number', 'shatter', 'timeline', 'donut', 'flow', 'round', 'counter', 'headline', 'word', 'cash', 'ledgers',
               'shells', 'quote', 'bars', 'coins', 'flip', 'grid', 'checks', 'people', 'list', 'verdict', 'tiger', 'pie', 'map', 'end'}
NUMW = r'\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|trillion|percent)\b'

words = sum(len(b['text'].split()) for b in beats)
talk = sum(p['dur'] for p in plan)
total = talk + GAP * len(plan)
minutes = total / 60
fails, rows = [], []

def check(name, ok, value, need):
    rows.append((name, 'ĐẠT' if ok else 'TRƯỢT', value, need))
    if not ok: fails.append(name)

# 1. tốc độ đọc
wpm = words / talk * 60
slow = [i for i, (b, p) in enumerate(zip(beats, plan)) if len(b['text'].split()) / p['dur'] * 60 < 160 and len(b['text'].split()) > 6]
check('Tốc độ đọc', 175 <= wpm <= 190 and not slow, f'{wpm:.0f} từ/phút, đoạn chậm: {slow[:5]}', '175-190, không đoạn nào < 160')

# 2. độ dài cảnh
shots, t, first15, longest = 0, 0.0, 0, 0.0
for b, p in zip(beats, plan):
    n = int(b.get('changes', 1 + len(b.get('broll', []))))
    d = p['dur'] + GAP
    shots += n
    longest = max(longest, d / n)
    for k in range(n):
        if t + d * k / n < 15: first15 += 1
    t += d
avg = total / shots
check('Độ dài cảnh trung bình', avg <= 3.5, f'{avg:.1f} giây', '≤ 3,5 giây')
check('Cảnh dài nhất', longest <= 6, f'{longest:.1f} giây', '≤ 6 giây')

# 3. mở đầu
check('Đổi hình trong 15 giây đầu', first15 >= 5, first15, '≥ 5')
check('Biên lai trong 5 giây đầu', bool(beats[0].get('receipt')), beats[0].get('receipt', False), 'đoạn đầu có receipt: true')

# 4. chữ trên màn
bare = [i for i, b in enumerate(beats) if not spec.get('captions') and b.get('scene', {}).get('type') not in TEXT_SCENES and not b.get('scene', {}).get('label')]
check('Đoạn nào cũng có chữ/biểu đồ', not bare, f'đoạn trơn: {bare[:8]}', 'không có ảnh trơn không chữ')

# 5. con số và nguồn
text = ' '.join(b['text'] for b in beats)
nums = len(re.findall(r'\d', text)) // 2 + len(re.findall(NUMW, text, re.I))
check('Con số mỗi phút', nums / minutes >= 3, f'{nums / minutes:.1f}', '≥ 3')
script = spec.get('script')
has_src = bool(script) and Path(script).exists() and 'Nguồn' in Path(script).read_text(encoding='utf-8')
check('File kịch bản có bảng nguồn', has_src, script, '"script" trỏ tới file có mục Nguồn')

# 6. câu hỏi bỏ lửng
q = text.count('?')
check('Câu hỏi bỏ lửng', q >= max(1, minutes / 3), q, f'≥ {max(1, minutes / 3):.0f}')

# 7, 8. nghỉ và giọng
check('Nghỉ giữa đoạn', GAP <= 0.15, f'{GAP} giây', '≤ 0,15')
check('Giọng tại máy (Kokoro)', str(spec.get('voice', '')).startswith('kokoro:'), spec.get('voice'), 'kokoro:<giọng>')

# 11. chương (chỉ bắt với tập dài trên 5 phút)
chs = sum(1 for b in beats if b.get('ch'))
check('Số chương', minutes < 5 or chs >= 8, chs, '≥ 8 nếu tập dài hơn 5 phút')

print(f'\nQA {ep}: {minutes:.1f} phút, {words} từ, {shots} cảnh\n')
for r in rows: print(f'  {r[1]:5}  {r[0]:30} {str(r[2]):40} cần {r[3]}')
if fails:
    print(f'\nKHÔNG ĐẠT ({len(fails)} mục). Không được render.')
    sys.exit(1)
print('\nĐẠT. Được render.')
