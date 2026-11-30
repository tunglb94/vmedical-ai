"""Tách kịch bản kênh 3 (script.md) thành các đoạn theo thẻ cảnh [..] và từng câu.
Dùng: python scripts/split-script.py episodes/<ep>/script.md episodes/<ep>/sections.json [beats.json giọng]
Có beats.json: ghi luôn mỗi câu một beat; thẻ cười [laugh]/[chuckle] giữ ở "tts" (giọng đọc), bỏ khỏi "text" (phụ đề, đếm từ).
"""
import json, re, sys
s = open(sys.argv[1], encoding='utf-8').read().split('## Ghi chú')[0]
secs, ch, cur = [], None, None
for line in s.splitlines():
    line = line.strip()
    if not line or line == '---': continue
    m = re.match(r'^## (\d+)\. (.*?)(\s*\(F.*\))?$', line)
    if m: ch = (int(m.group(1)), m.group(2)); cur = None; continue
    if line.startswith('#') or ch is None: continue
    if line.startswith('['):
        cur = {'ch': ch[0], 'chTitle': ch[1], 'tag': line.strip('[]'), 'paras': []}; secs.append(cur); continue
    if cur is None:
        cur = {'ch': ch[0], 'chTitle': ch[1], 'tag': '(none)', 'paras': []}; secs.append(cur)
    cur['paras'].append(line)
for i, x in enumerate(secs):
    x['id'] = i
    # Mỗi câu một mảnh lời; câu cuối của đoạn văn đánh dấu để nghỉ lâu hơn.
    x['sents'] = []
    for p in x['paras']:
        parts = re.split(r'(?<=[.!?\]])\s+(?=[A-Z"0-9])', p)
        x['sents'] += [{'t': t, 'end': k == len(parts) - 1} for k, t in enumerate(parts)]
beats = []
for x in secs:
    x['b0'] = len(beats)
    for t in x['sents']:
        clean = re.sub(r'\s*\[[a-z ]+\]\s*', ' ', t['t']).strip()
        beats.append({'text': clean, 'pause': 0.4 if t['end'] else 0.12, **({'tts': t['t']} if clean != t['t'] else {})})
    x['b1'] = len(beats) - 1
json.dump(secs, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
if len(sys.argv) > 4:
    json.dump({'title': '', 'profile': 'history', 'voice': sys.argv[4], 'beats': beats}, open(sys.argv[3], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(secs), 'đoạn cảnh', sum(len(x['sents']) for x in secs), 'câu')
