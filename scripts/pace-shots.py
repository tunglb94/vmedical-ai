"""Chèn shot cận cảnh ("zoom") vào những quãng một hình đứng quá lâu, để đạt luật nhịp (≤ 3,2 giây một hình).
Chỉ chèn vào khoảng trống giữa các shot đã có, không đụng shot viết tay. Chạy lại được nhiều lần (xoá zoom cũ trước).

Dùng: python scripts/pace-shots.py <ep> [max_giây=3.2]   (cần assets/<ep>/plan.json đã có độ dài lời đọc)
"""
import json, sys

ep = sys.argv[1]
MAX = float(sys.argv[2]) if len(sys.argv) > 2 else 3.2
p = f'episodes/{ep}/beats.json'
spec = json.load(open(p, encoding='utf-8'))
plan = json.load(open(f'assets/{ep}/plan.json', encoding='utf-8'))['beats']
gap = float(spec.get('gap', 0.1))
added = 0
for b, x in zip(spec['beats'], plan):
    shots = [s for s in b['shots'] if not s.get('auto')]  # chỉ xoá zoom do script này thêm
    if not shots: shots = [{'type': 'zoom', 'at': 0, 'focus': 0, 'auto': True}]  # đoạn chưa có shot viết tay: mở bằng một cảnh cận
    n0 = len(shots)
    for k, s in enumerate(shots):
        s.setdefault('at', round(k / n0, 3))
    dur = x['dur'] + gap
    while True:
        cuts = sorted(s['at'] for s in shots) + [1.0]
        segs = [(cuts[i + 1] - cuts[i], cuts[i]) for i in range(len(cuts) - 1)]
        longest, start = max(segs)
        if longest * dur <= MAX: break
        shots.append({'type': 'zoom', 'at': round(start + longest / 2, 3), 'focus': len(shots), 'auto': True})
        added += 1
    b['shots'] = sorted(shots, key=lambda s: s['at'])
    b['changes'] = len(b['shots'])
json.dump(spec, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('them', added, 'shot can canh')
