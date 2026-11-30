"""Chuyển kịch bản V Medical (docs/scripts/vmed-*.md, bảng 6 cột) thành episodes/<ep>/beats.json.

Dùng: python scripts/vmed-script-to-beats.py docs/scripts/vmed-<slug>.md episodes/<ep> "<tiêu đề>"
Mỗi câu lời đọc thành một beat (TTS từng câu, phụ đề khớp câu). Câu đầu của mỗi đoạn mang shot, nguồn, claim.
`text` là chữ cho TTS (số viết bằng chữ theo bảng SAY); `sub` là phụ đề hiện trên hình (giữ chữ số).
"""
import json
import re
import sys
from pathlib import Path

src, ep_dir, title = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]
md = src.read_text(encoding='utf-8')

# Nguồn S1..Sn lấy từ bảng mục 1 của kịch bản: | S1 | <nguồn> | <dùng cho> |
SRC = {m[0]: m[1].replace('*', '').strip() for m in re.findall(r'^\| ([A-Z]{1,2}\d+) \| ([^|]+) \|', md, re.M)}  # S1, U1, N1...

# Lời đọc cho TTS: chữ số, viết tắt và từ ngoại đọc sai thì phiên âm. Phụ đề giữ nguyên. Thứ tự quan trọng.
SAY = [
    ('298', 'hai trăm chín mươi tám'), ('903', 'chín trăm linh ba'), ('2006', 'hai nghìn không trăm linh sáu'),
    ('2015', 'hai nghìn không trăm mười lăm'), ('SPF 15', 'chỉ số chống nắng mười lăm'), ('80%', 'tám mươi phần trăm'),
    ('WHO', 'Tổ chức Y tế Thế giới'), ('type hai', 'típ hai'), ('topping', 'tốp pinh'),
    ('95%', 'chín mươi lăm phần trăm'), ('900', 'chín trăm'), ('"Burn"', 'bơn'), ('"Aging"', 'ây dinh'),
    ('DNA', 'a đê nờ'), ('ADN', 'a đê nờ'), ('UVA', 'u vê a'), ('UVB', 'u vê bê'), ('electron-vôn', 'e lếch trôn vôn'),
    ('electron', 'e lếch trôn'), ('collagen', 'cô la gien'), ('melanin', 'mê la nin'), ('enzyme', 'en zim'),
    ('photon', 'phô tông'), ('Ultherapy', 'un thê ra pi'), ('PRIME', 'praim'), ('Nambour', 'Nam bua'), ('V Medical', 'Vi Mé đi cồ'), ('Rose', 'Rô dơ'),
    ('A, T, G, C', 'a, tê, giê, xê'), ('chữ T', 'chữ tê'), ('cặp T', 'cặp tê'),
    ('corticoid', 'coóc ti cốt'), ('clobetasol', 'clô bê ta xon'), ('ppm', 'phần triệu'),
    ('ASEAN', 'a xê an'), ('hydroquinone', 'hy đrô ki nôn'),
]
# Nhấn nhá viết thẳng trong kịch bản, đầu câu: {nhanh} {chậm} {cao} {trầm} (cộng dồn được).
MARK = {'nhanh': ('speed', 1.08), 'chậm': ('speed', 0.9), 'cao': ('pitch', 1.0), 'trầm': ('pitch', -1.0)}
POSE = ('cry', 'magnifier', 'sparkle', 'arms-crossed', 'skeptical', 'megaphone', 'celebrate', 'thumbs-up', 'peace', 'peek', 'phone')

rows = [r.split('|')[1:-1] for r in md.splitlines() if re.match(r'^\| \d+ \|', r)]
assert rows, 'không thấy bảng kịch bản'
beats, chapter = [], None
# Chương (mốc giờ trên YouTube): episodes/<ep>/chapters.json, dạng {"<số đoạn>": "<tên chương>"}; không có thì chỉ "Mở đầu".
_chf = ep_dir / 'chapters.json'
CH = {int(k): v for k, v in json.loads(_chf.read_text(encoding='utf-8-sig')).items()} if _chf.exists() else {1: 'Mở đầu'}
rows = [r if len(r) == 4 else [r[0], *r[2:]] for r in rows]  # bảng cũ có thêm cột "Giây" (ước lượng), bỏ qua
for num, vo, visual, ref in rows:
    n = int(num)
    minihook = '⚑' in vo
    vo = vo.replace('⚑', '').strip()
    sents = [s.strip() for s in re.split(r'(?<=[.?!])\s+', vo) if s.strip()]
    ids = [k for k in re.findall(r'\b[A-Z]{1,2}\d+\b', ref) if k in SRC]
    pose = next((p for p in POSE if f'`{p}`' in visual), None)
    at = 0  # thẻ nguồn gắn câu đầu và hiện suốt cả đoạn (seg), nên câu nào đọc con số cũng có nguồn trên hình
    for i, s in enumerate(sents):
        style = {}
        for k in re.findall(r'\{(\w+)\}', s):
            key, v = MARK[k]
            style[key] = round(style.get(key, 1.0 if key == 'speed' else 0) * v if key == 'speed' else style.get(key, 0) + v, 3)
        s = re.sub(r'\{\w+\}\s*', '', s).strip()
        s = s.replace('**', '')  # bỏ dấu in đậm Markdown: TTS đọc thành ký tự, phụ đề cũng hiện ra
        say = s
        for a, b in SAY:
            say = say.replace(a, b)
        sub = re.sub(r'\[[^\]]+\]\s*', '', s).strip()  # thẻ cảm xúc chỉ cho TTS, không hiện phụ đề
        beat = {'text': say, 'pause': 0.16 if i == len(sents) - 1 else 0.06, **style}
        if say != sub:
            beat['sub'] = sub
        if i == 0:
            beat['seg'] = n
            if n in CH:
                beat['ch'] = CH[n]
            beat['visual'] = visual.strip()
            if pose:
                beat['pose'] = pose
            if minihook:
                beat['minihook'] = True
            if n == 1:
                beat['hook'] = True
        if i == at:
            if ids:
                beat['source'] = '; '.join(f'{k}: {SRC[k]}' for k in ids)
                beat['shots'] = [{'type': 'cite', 'text': ' · '.join(SRC[k] for k in ids)}]
            if '`claim`' in ref:
                beat['claim'] = True
        beats.append(beat)

for b in beats:  # claim mà thiếu nguồn hoặc cite thì dừng ngay, khỏi đợi tới cổng QA
    if b.get('claim'):
        assert b.get('source') and any(s['type'] == 'cite' for s in b['shots']), b['text']

ep_dir.mkdir(parents=True, exist_ok=True)
scenes = ep_dir / 'scenes.json'  # phân cảnh hình (remotion/VMed.tsx), viết tay theo cột "Hình" của kịch bản
spec = {
    # Giọng kênh: nhân bản từ file mẫu của chủ dự án (chốt 30/11/2026). "voice_vn" chỉ còn là dự phòng
    # khi file mẫu mất; muốn dùng giọng dựng sẵn thì đặt "voice_ref": null trong episodes/<ep>/meta.json.
    'title': title, 'profile': 'vmed', 'lang': 'vi', 'voice_ref': 'assets/vmed/voice-ref/goc.mp3',
    'voice_vn': 'Ngọc Huyền', 'speed': 1.15, 'temp': 0.9,
    'aspect': '9:16', 'disclaimer': True, 'mascot': 'rose',
    'script': src.as_posix(), 'sources': src.as_posix(), 'beats': beats,
}
if scenes.exists():
    spec['scenes'] = json.loads(scenes.read_text(encoding='utf-8'))
meta = ep_dir / 'meta.json'  # description, tags, playlist cho upload.txt (scripts/package-episode.py)
if meta.exists():
    spec.update(json.loads(meta.read_text(encoding='utf-8-sig')))
(ep_dir / 'beats.json').write_text(json.dumps(spec, ensure_ascii=False, indent=1), encoding='utf-8')
print(f'{len(rows)} đoạn -> {len(beats)} beat, {sum(1 for b in beats if b.get("claim"))} claim, {len(SRC)} nguồn')
