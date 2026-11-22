"""Bản 1 phút mở đầu tập Late Shift Logs 01 (tàu đêm). Chạy từ gốc repo: python episodes/ep02-c1/make_beats.py"""
import json, os

R, K, W, AM = '#e3261c', '#000', '#fff', '#e7b54a'


def ch(t, bg=None, c=None, at=None, **k):
    d = {'type': 'chip', 't': t, **k}
    if bg: d['bg'] = bg
    if c: d['c'] = c
    if at is not None: d['at'] = at
    return d


def big(t, at=None, **k):
    d = {'type': 'big', 't': t, **k}
    if at is not None: d['at'] = at
    return d


def rule(n, text, at=None):
    d = {'type': 'list', 'items': [text], 'marks': [str(n)]}
    if at is not None: d['at'] = at
    return d


beats = [
    dict(text="You've ridden the last train home. I drive it.", station='central', mood='point', point=-35, receipt=True, ch='Log #001',
         shots=[{'type': 'card', 'kind': 'article', 'source': 'LATE SHIFT LOGS · LOG #001', 'title': 'Night train driver. Eleven months on the job.'}, ch('THE LAST TRAIN HOME', bg=K, c=W, at=0.55)]),
    dict(text="There's a station on my line that closed in 1987. Why did my train stop there last night?", station='tunnel', mood='creepy',
         shots=[big('1987', sub='A STATION THAT CLOSED', c=AM), {'type': 'question', 't': 'WHY DID IT STOP THERE?', 's': 120, 'at': 0.55}]),
    dict(text="It leaves Central at one thirteen a.m. Taped above my controls is a card with five rules.", station='central', mood='neutral',
         shots=[big('1:13 AM', sub='LAST TRAIN OUT OF CENTRAL'), {'type': 'card', 'kind': 'article', 'source': 'TAPED ABOVE THE CONTROLS', 'title': 'Rules for the last train. Read them every night.', 'hl': 'rules', 'at': 0.5}]),
    dict(text="Rule one. Never stop at Halden Street.", station='tunnel', mood='shh', shots=[rule(1, 'NEVER STOP AT HALDEN STREET')]),
    dict(text="Rule two. If someone is still on board after the last stop, don't look in the mirror. Drive straight to the depot.", station='tunnel', mood='creepy',
         shots=[rule(2, "SOMEONE STILL ON BOARD?"), ch("DON'T LOOK IN THE MIRROR", bg=R, c=W, at=0.45), ch('DRIVE STRAIGHT TO THE DEPOT', bg=K, c=W, at=0.75)]),
    dict(text="Rule three. If the lights in car seven go out, count to ten before you open the doors.", station='central', mood='scared',
         shots=[rule(3, 'CAR 7 LIGHTS GO OUT?'), big('COUNT TO 10', c=AM, at=0.55)]),
    dict(text="There are two more rules. I'll get to those. For eleven months, I never needed any of them.", station='central', mood='sly' if False else 'neutral',
         shots=[ch('RULES 4 AND 5: LATER', bg=K, c=W), big('11 MONTHS', sub='NOTHING HAPPENED', at=0.5)]),
    dict(text="Last night, at one forty-one, the train started slowing down on its own.", station='tunnel', mood='scared',
         shots=[big('1:41 AM', c=R), ch('SLOWING DOWN ON ITS OWN', bg=R, c=W, at=0.5)]),
    dict(text="The sign on the platform said Halden Street.", station='halden', mood='scared', shots=[{'type': 'zoom', 'focus': 0}, big('HALDEN STREET', sub='CLOSED SINCE 1987', c=R, s=130, at=0.5)]),
    dict(text="And someone on that platform was waving at me.", station='halden', mood='scared', shots=[{'type': 'zoom', 'focus': 1}, {'type': 'question', 't': 'WHO IS WAVING?', 'at': 0.55}]),
    dict(text="This is what happened next, and why I broke rule two.", station='halden', mood='creepy', shots=[ch('I BROKE RULE TWO', bg=R, c=W, s=70), big('LOG #001', sub='THE LAST TRAIN', at=0.55)]),
]
for b in beats:
    b['changes'] = len(b['shots'])
spec = {'title': 'I Drive the Last Train at Night. We Have 5 STRANGE Rules.', 'voice': 'kokoro:am_onyx', 'speed': 0.86, 'captions': True, 'gap': 0.1,
        'script': 'docs/scripts/lateshift-01-last-train.md', 'worldType': 'train', 'mascot': 'watchman', 'ambient': 'rumble.mp3',
        'world': {'car7dark': 5, 'car7lit': 6, 'flicker': 8, 'figure': 9}, 'beats': beats}
os.makedirs('episodes/ep02-c1', exist_ok=True)
json.dump(spec, open('episodes/ep02-c1/beats.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(beats), 'beats', sum(len(b['text'].split()) for b in beats), 'words')
