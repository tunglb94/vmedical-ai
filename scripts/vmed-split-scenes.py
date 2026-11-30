"""Tách những cảnh dài quá ngưỡng trong episodes/<ep>/scenes.json.

Dùng: python scripts/vmed-split-scenes.py <ep> [ngưỡng=4.4]
Cảnh nào dài hơn ngưỡng thì chèn thêm một cảnh ở giữa, dùng lại hình của cảnh trước nhưng máy quay đi tiếp
(nửa sau của đường máy quay). Đổi góc máy chứ không thêm ý mới, nên không phải viết lại kịch bản.
Chạy lại `build-episode.ts` rồi `qa-episode.py` sau khi tách.
"""
import json
import sys
from pathlib import Path

ep = sys.argv[1]
limit = float(sys.argv[2]) if len(sys.argv) > 2 else 4.4

scenes = json.loads(Path(f'episodes/{ep}/scenes.json').read_text(encoding='utf-8'))
pb = json.loads(Path(f'assets/{ep}/plan.json').read_text(encoding='utf-8'))['beats']
st, t = [], 0.0
for b in pb:
    st.append(t)
    t += b['dur'] + b['pause']


def t0(s):
    return st[s['beat']] + s.get('at', 0) * pb[s['beat']]['dur']


added = 0
while True:
    order = sorted(scenes, key=t0)
    marks = [t0(s) for s in order] + [t]
    gap = [(marks[i + 1] - marks[i], i) for i in range(len(order))]
    worst, idx = max(gap)
    if worst <= limit:
        break
    src = order[idx]
    mid = marks[idx] + worst / 2
    # Mốc giữa rơi vào câu nào, và rơi ở phần trăm nào của câu đó
    bi = max(i for i, s in enumerate(st) if s <= mid)
    at = round((mid - st[bi]) / pb[bi]['dur'], 3)
    new = {'beat': bi, 'at': min(max(at, 0.01), 0.99)}
    if src.get('img'):  # dùng lại hình, máy quay đi tiếp nửa sau
        mv = src.get('move') or [[0.5, 0.5, 1.05], [0.5, 0.45, 1.2]]
        a, b = mv[0], mv[1]
        nxt = [round(b[k] + (b[k] - a[k]) * 0.5, 3) for k in range(3)]
        new.update(img=src['img'], move=[list(b), nxt])
        for k in ('flip', 'rays', 'dim'):
            if src.get(k):
                new[k] = src[k]
    else:
        new['mascot'] = True  # cảnh chữ không có hình thì chen mascot cho đổi khung
    scenes.append(new)
    added += 1
    if added > 40:
        sys.exit('tách quá nhiều, xem lại scenes.json')

Path(f'episodes/{ep}/scenes.json').write_text(json.dumps(scenes, ensure_ascii=False, indent=1), encoding='utf-8')
order = sorted(scenes, key=t0)
marks = [t0(s) for s in order] + [t]
print(f'{ep}: chèn {added} cảnh, giờ {len(scenes)} cảnh, dài nhất {max(marks[i+1]-marks[i] for i in range(len(order))):.2f}s')
