"""Cổng kiểm bắt buộc trước khi render một tập. Hồ sơ "doc" (mặc định): ngưỡng docs/16-mo-xe-video-doi-thu.md mục 7.
Hồ sơ "horror" ("profile": "horror" trong beats.json): ngưỡng docs/RULES-KINH-DI.md.
Hồ sơ "history" ("profile": "history"): kênh 3, ngưỡng từ số đo Văn Vở (docs/CASE-3-LICH-SU-VAN-VO.md mục 6).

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
raw = json.loads(Path(f'assets/{ep}/plan.json').read_text(encoding='utf-8'))

if spec.get('profile') == 'vmed':
    # Kênh 4 V Medical (da liễu, YMYL), 3 luật cứng ở docs/CASE-4-V-MEDICAL.md mục 6 + nhịp cảnh theo Case 2.
    # Ngưỡng tốc độ đọc tiếng Việt CHƯA chốt (phải đo 5 kênh y khoa Việt trước), nên chưa kiểm.
    beats, pb = spec['beats'], raw['beats']
    assert len(pb) == len(beats), 'plan.json cũ, chạy lại scripts/build-episode.ts'
    rows, fails = [], []
    def check(name, ok, value, need):
        rows.append((name, 'ĐẠT' if ok else 'TRƯỢT', value, need))
        if not ok: fails.append(name)
    st, t = [], 0.0
    for p in pb:
        st.append(t); t += p['dur'] + p.get('pause', 0)
    total = t
    bad = [i for i, b in enumerate(beats) if b.get('claim') and not (b.get('source') and any(s.get('type') == 'cite' for s in b.get('shots', [])))]
    text = ' '.join(b['text'] for b in beats).lower()
    scenes = spec.get('scenes', [])
    t0 = sorted(st[s['beat']] + s.get('at', 0) * pb[s['beat']]['dur'] for s in scenes) + [total]
    longest = max((b - a for a, b in zip(t0, t0[1:])), default=total)
    script = Path(spec.get('script', ''))
    vref = spec.get('voice_ref')  # giọng nhân bản thì phải còn file mẫu, không thì thu ra giọng khác
    check('Giọng tại máy', bool(Path(vref).is_file()) if vref else bool(spec.get('voice_vn')),
          f'nhân bản từ {vref}' if vref else spec.get('voice_vn'), 'VieNeu "voice_vn" hoặc "voice_ref" còn file')
    # 90-150 giây: chủ dự án đổi định dạng kênh 4 ngày 29/11/2026 ("khoảng 2 phút ± 30 giây").
    # Ngưỡng cũ 180-300 đến từ spec 3-5 phút ở CASE-4 mục 2, không phải số đo đối thủ.
    check('Thời lượng', 90 <= total <= 150, f'{total:.0f} giây', '90-150 giây')
    check('Số liệu có nguồn + thẻ cite', not bad, f'đoạn thiếu: {bad[:8]}', 'mọi beat claim có source và shot cite')
    check('Disclaimer cuối video', spec.get('disclaimer') and 'không thay thế thăm khám' in text, 'có' if 'không thay thế thăm khám' in text else 'không', 'câu disclaimer CASE-4 luật 3')
    check('Kịch bản có bảng nguồn', script.is_file() and 'Nguồn' in script.read_text(encoding='utf-8'), str(script), 'file kịch bản có mục Nguồn')
    check('Cảnh dài nhất', bool(scenes) and longest <= 4.5, f'{longest:.1f} giây, {len(scenes)} cảnh', '≤ 4,5 giây (Case 2)')
    print(f'\nQA {ep} (V Medical): {total / 60:.1f} phút, {len(beats)} câu, {len(scenes)} cảnh\n')
    for r in rows: print(f'  {r[1]:5}  {r[0]:30} {str(r[2]):40} cần {r[3]}')
    if fails:
        print(f'\nKHÔNG ĐẠT ({len(fails)} mục). Không được render.'); sys.exit(1)
    print('\nĐẠT. Được render.'); sys.exit(0)

if spec.get('profile') == 'history':
    # Kênh 3 (lịch sử, nhịp Văn Vở). Ngưỡng: số đo video mẫu Văn Vở, docs/CASE-3-LICH-SU-VAN-VO.md mục 6
    # (cắt cảnh trung bình 6,9 giây, trung vị 5,9). Luật "không quá 6 giây không đổi hình" rút từ bản v2 hỏng (ảnh tĩnh 16-53 giây).
    fps, beats, vo, shots_ = raw['fps'], spec['beats'], raw['vo'], raw['shots']
    rows, fails = [], []
    def check(name, ok, value, need):
        rows.append((name, 'ĐẠT' if ok else 'TRƯỢT', value, need))
        if not ok: fails.append(name)
    talk = sum(v['dur'] for v in vo) / fps
    words = sum(len(b['text'].split()) for b in beats)
    wpm = words / talk * 60
    slow = [i for i, (b, v) in enumerate(zip(beats, vo)) if len(b['text'].split()) > 6 and len(b['text'].split()) / (v['dur'] / fps) * 60 < 160]
    total = raw['total'] / fps
    avg = total / len(shots_)
    longest = max(s['dur'] for s in shots_) / fps
    still = 0.0  # khoảng dài nhất không có gì đổi trên màn (cắt cảnh hoặc sự kiện trong cảnh)
    for s in shots_:
        marks = sorted({0, s['dur'], *[e['f'] for e in s['events'] if 0 <= e['f'] <= s['dur']]})
        still = max(still, max(b - a for a, b in zip(marks, marks[1:])) / fps)
    kinds = {s['type'] for s in shots_}
    src = Path(spec.get('sources', ''))
    check('Giọng tại máy', str(spec.get('voice', '')).startswith(('kokoro:', 'chatterbox:')), spec.get('voice'), 'kokoro:<giọng> hoặc chatterbox:<giọng mồi>')
    check('Tốc độ đọc', 175 <= wpm <= 190 and not slow, f'{wpm:.0f} từ/phút, đoạn chậm: {slow[:5]}', '175-190, không đoạn nào < 160')
    check('Độ dài cảnh trung bình', 4.5 <= avg <= 9, f'{avg:.1f} giây', '4,5-9 giây (Văn Vở 6,9)')
    check('Cảnh dài nhất', longest <= 15, f'{longest:.1f} giây', '≤ 15 giây')
    check('Không đứng hình', still <= 6, f'{still:.1f} giây', '≤ 6 giây không đổi gì trên màn')
    check('Đủ 3 kiểu cảnh', kinds >= {'map', 'desk', 'scene'} or total < 30, sorted(kinds), 'bản đồ, người kể, nhân vật')
    check('Có file nguồn', src.is_file() and 'Nguồn' in src.read_text(encoding='utf-8'), str(src), '"sources" trỏ tới facts.md có cột Nguồn')
    print(f'\nQA {ep} (lịch sử): {total / 60:.1f} phút, {words} từ, {len(shots_)} cảnh\n')
    for r in rows: print(f'  {r[1]:5}  {r[0]:30} {str(r[2]):40} cần {r[3]}')
    if fails:
        print(f'\nKHÔNG ĐẠT ({len(fails)} mục). Không được render.'); sys.exit(1)
    print('\nĐẠT. Được render.'); sys.exit(0)

plan = raw['beats']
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
