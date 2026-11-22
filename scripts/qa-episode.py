"""Cổng kiểm bắt buộc trước khi render một tập. Hồ sơ "doc" (mặc định): ngưỡng docs/16-mo-xe-video-doi-thu.md mục 7.
Hồ sơ "horror" ("profile": "horror" trong beats.json): ngưỡng docs/RULES-KINH-DI.md.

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

PROFILE = spec.get('profile', 'doc')  # 'doc' = kênh tài liệu (docs/16), 'horror' = kênh kinh dị (docs/RULES-KINH-DI.md)
text = ' '.join(b['text'] for b in beats)
wpm = words / talk * 60
per_beat = [(i, len(b['text'].split()) / p['dur'] * 60) for i, (b, p) in enumerate(zip(beats, plan)) if len(b['text'].split()) > 6]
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
script = spec.get('script')
script_text = Path(script).read_text(encoding='utf-8') if script and Path(script).exists() else ''
check('Giọng tại máy', str(spec.get('voice', '')).startswith(('kokoro:', 'chatterbox:')), spec.get('voice'), 'kokoro:<giọng> hoặc chatterbox:<giọng mồi>')
chs = sum(1 for b in beats if b.get('ch'))

if PROFILE == 'horror':
    slow = [i for i, w in per_beat if w < 120 or w > 175]
    check('Tốc độ đọc (kinh dị)', 135 <= wpm <= 160 and not slow, f'{wpm:.0f} từ/phút, đoạn lệch: {slow[:5]}', '135-160, không đoạn nào < 120 hay > 175')
    check('Độ dài cảnh trung bình (kinh dị)', 6 <= avg <= 15, f'{avg:.1f} giây', '6-15 giây, chậm và đắm chìm')
    check('Cảnh dài nhất', longest <= 20, f'{longest:.1f} giây', '≤ 20 giây')
    opening = ' '.join(b['text'] for b in beats[:3]).lower()
    check('Người kể có tên ở đầu', 'my name is' in opening, '"my name is" trong 3 đoạn đầu' if 'my name is' in opening else 'không thấy', 'giới thiệu tên trong 3 đoạn đầu')
    cut = 0.15 * total
    early, t = [], 0.0
    for b, p in zip(beats, plan):
        if t < cut: early.append(b['text'])
        t += p['dur'] + GAP
    wound = re.search(r'\b(died|passed away|lost|debt|owe|daughter|son|wife|husband|mother|father|dad|mom|alone|divorce|sick|hospital|funeral)\b', ' '.join(early), re.I)
    check('Vết thương nhân vật trong 15 % đầu', bool(wound), wound.group(0) if wound else 'không thấy', 'nêu mất mát hoặc nhu cầu của nhân vật')
    first_rule, t = None, 0.0
    for b, p in zip(beats, plan):
        if first_rule is None and re.search(r'\brule (one|1)\b|\bfirst rule\b', b['text'], re.I): first_rule = t
        t += p['dur'] + GAP
    ok = minutes < 5 or (first_rule is not None and first_rule >= 0.15 * total)
    check('Luật 1 không lộ quá sớm', ok, f'{first_rule / total * 100:.0f} % thời lượng' if first_rule is not None else 'chưa có', '≥ 15 % thời lượng (tập trên 5 phút)')
    banned = [w for w in ("mirror", "count to ten", "don't turn around", "calls your name") if w in text.lower()]
    check('Không dùng mô típ sáo', not banned, banned or 'không có', 'không gương, đếm đến mười, quay lại, gọi tên')
    check('Kịch bản ghi rõ hư cấu', 'hư cấu' in script_text, script, 'file kịch bản ghi "hư cấu"')
    check('Nghỉ giữa đoạn', GAP <= 0.6, f'{GAP} giây', '≤ 0,6 (kinh dị được ngắt lâu hơn)')
else:
    slow = [i for i, w in per_beat if w < 160]
    check('Tốc độ đọc', 175 <= wpm <= 190 and not slow, f'{wpm:.0f} từ/phút, đoạn chậm: {slow[:5]}', '175-190, không đoạn nào < 160')
    check('Độ dài cảnh trung bình', avg <= 3.5, f'{avg:.1f} giây', '≤ 3,5 giây')
    check('Cảnh dài nhất', longest <= 6, f'{longest:.1f} giây', '≤ 6 giây')
    check('Đổi hình trong 15 giây đầu', first15 >= 5, first15, '≥ 5')
    check('Biên lai trong 5 giây đầu', bool(beats[0].get('receipt')), beats[0].get('receipt', False), 'đoạn đầu có receipt: true')
    bare = [i for i, b in enumerate(beats) if not spec.get('captions') and b.get('scene', {}).get('type') not in TEXT_SCENES and not b.get('scene', {}).get('label')]
    check('Đoạn nào cũng có chữ/biểu đồ', not bare, f'đoạn trơn: {bare[:8]}', 'không có ảnh trơn không chữ')
    nums = len(re.findall(r'\d', text)) // 2 + len(re.findall(NUMW, text, re.I))
    check('Con số mỗi phút', nums / minutes >= 3, f'{nums / minutes:.1f}', '≥ 3')
    check('File kịch bản có bảng nguồn', 'Nguồn' in script_text, script, '"script" trỏ tới file có mục Nguồn')
    q = text.count('?')
    check('Câu hỏi bỏ lửng', q >= max(1, minutes / 3), q, f'≥ {max(1, minutes / 3):.0f}')
    check('Nghỉ giữa đoạn', GAP <= 0.15, f'{GAP} giây', '≤ 0,15')
    check('Số chương', minutes < 5 or chs >= 8, chs, '≥ 8 nếu tập dài hơn 5 phút')

print(f'\nQA {ep}: {minutes:.1f} phút, {words} từ, {shots} cảnh\n')
for r in rows: print(f'  {r[1]:5}  {r[0]:30} {str(r[2]):40} cần {r[3]}')
if fails:
    print(f'\nKHÔNG ĐẠT ({len(fails)} mục). Không được render.')
    sys.exit(1)
print('\nĐẠT. Được render.')
