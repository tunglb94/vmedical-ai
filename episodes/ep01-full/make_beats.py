"""Sinh episodes/ep01-full/beats.json: 9 đoạn hook đã duyệt (ep01-c1) + thân bài (ep01-efishery đoạn 5..63),
mỗi đoạn có trạm máy quay, nét mặt mascot và danh sách shot phủ lên. Chạy từ gốc repo: python episodes/ep01-full/make_beats.py"""
import json, os

old = json.load(open('episodes/ep01-efishery/beats.json', encoding='utf-8'))['beats']
hook = json.load(open('episodes/ep01-c1/beats.json', encoding='utf-8'))['beats']
R, P, G, AM, K, W = '#e3261c', '#8e44ad', '#2fbf6a', '#e7b54a', '#000', '#fff'


def ch(t, bg=None, c=None, at=None, **k):
    d = {'type': 'chip', 't': t, **k}
    if bg: d['bg'] = bg
    if c: d['c'] = c
    if at is not None: d['at'] = at
    return d


def big(t=None, at=None, **k):
    d = {'type': 'big', **k}
    if t is not None: d['t'] = t
    if at is not None: d['at'] = at
    return d


BLOOMBERG = {'type': 'card', 'kind': 'video', 'source': 'BLOOMBERG ORIGINALS · OCT 2022', 'title': 'The Indonesian App That Can Grow More Fish', 'views': 2929086}
H = [
    dict(station='farm', mood='point', point=-45, receipt=True, shots=[BLOOMBERG, {'type': 'name', 'name': 'eFISHERY', 'role': 'Founded 2013 · Bandung, Indonesia', 'at': 0.6}]),
    dict(station='farm', mood='sly', shots=[ch('THE FUTURE OF FISH FARMING?'), big('AQUACULTURE TECH', sub='FEEDERS · FEED · FISH · LOANS', s=120, at=0.55)]),
    dict(station='farm', mood='point', point=-5, shots=[{'type': 'chips', 'title': 'BACKERS', 'items': ['SOFTBANK', 'TEMASEK', 'SEQUOIA']}, big('$1.3B+', over='VALUATION, 2023', sub='UNICORN', bg=P, at=0.6)]),
    dict(station='farm', mood='surprised', shots=[{'type': 'split', 'left': {'top': '2023', 'big': '$1.3B', 'chip': 'UNICORN'}, 'right': {'top': '2026', 'big': 'PRISON'}}]),
    dict(station='court', shots=[{'type': 'verdict', 't': '9 YEARS', 'sub': 'BANDUNG DISTRICT COURT · APR 2026'}, {'type': 'verdict', 'strike': '9 YEARS', 't': '6 YEARS', 'c': AM, 'sub': 'ON APPEAL · HIGH COURT · JUL 2026', 'at': 0.6}]),
    dict(station='office', mood='sly', shots=[big('2018 → 2024', sub='TWO SETS OF BOOKS', bg=R, s=130), {'type': 'chips', 'items': ['FOR THE TEAM', 'FOR INVESTORS'], 'at': 0.45}, ch('SIX YEARS', bg=R, c=W, at=0.8)]),
    dict(station='office', mood='surprised', shots=[ch('SALES, JAN TO SEP 2024', bg=K, c=W), {'type': 'bars', 'a': 752, 'b': 157, 'la': 'TOLD INVESTORS', 'lb': 'REAL (DRAFT PROBE)', 'title': 'SALES, JAN TO SEP 2024', 'delay': 60, 'at': 0.2}, big('$595M GAP', c=R, s=150, at=0.82)]),
    dict(station='office', mood='surprised', shots=[{'type': 'question', 't': '$600M ?'}, {'type': 'chips', 'title': 'HOW DID THEY MISS IT?', 'items': ['SOFTBANK', 'TEMASEK', 'SEQUOIA'], 'at': 0.5}]),
    dict(station='farm', mood='point', point=-20, shots=[ch('WEST JAVA, INDONESIA', bg=K, c=W), ch('A STUDENT. A CATFISH POND.', at=0.5)]),
]

B = {
    5: dict(station='farm', shots=[{'type': 'name', 'name': 'GIBRAN HUZAIFAH', 'role': 'Co-founder and former CEO, eFishery'}, ch('BANDUNG INSTITUTE OF TECHNOLOGY', bg=K, c=W, at=0.55)]),
    6: dict(station='farm', mood='surprised', shots=[ch('WHERE DOES THE MONEY GO?'), big('70 TO 90%', over='FEED, AS A SHARE OF COSTS', sub='BY ONE ACCOUNT', at=0.35)]),
    7: dict(station='farm', mood='sly', shots=[ch('FED BY HAND. BY GUESSWORK.'), big('WASTED', c=R, sub='FEED SINKS TO THE BOTTOM', at=0.55)]),
    8: dict(station='farm', mood='point', point=-30, shots=[big('PROTOTYPE', over='2012', sub='SCHEDULED FEEDER, PHONE-CONTROLLED', s=150), {'type': 'name', 'name': 'CHRISNA ADITYA', 'role': 'Co-founder', 'at': 0.55}, big('eFISHERY', over='2013', sub='COMPANY FOUNDED', at=0.8)]),
    9: dict(station='farm', shots=[{'type': 'chips', 'items': ['REAL COMPANY', 'REAL PRODUCT', 'REAL FARMERS']}, ch('REMEMBER THIS', bg=R, c=W, at=0.6)]),
    10: dict(station='bank', shots=[{'type': 'flow', 'center': 'eFishery', 'nodes': ['Feeders', 'Feed', 'Fish trading', 'Loans']}, ch('FROM GADGET TO PLATFORM', at=0.7)]),
    11: dict(station='bank', mood='surprised', shots=[big('$4M', over='NOV 2018 · SERIES A')]),
    12: dict(station='bank', shots=[big('$20M', over='2020 · SERIES B')]),
    13: dict(station='bank', mood='surprised', shots=[big('$90M', over='JAN 2022 · SERIES C'), {'type': 'chips', 'items': ['TEMASEK', 'SOFTBANK VISION FUND 2', 'SEQUOIA CAPITAL INDIA'], 'at': 0.4}]),
    14: dict(station='bank', shots=[ch('BANKS LENT TOO'), big('Rp500B', over='OCT 2022 · DBS BANK INDONESIA', sub='ABOUT $33M, SHORT-TERM LOAN', at=0.3)]),
    15: dict(station='bank', mood='surprised', shots=[big('$200M', over='JUL 2023 · SERIES D'), {'type': 'chips', 'items': ['42XFUND (ABU DHABI)', 'KWAP (MALAYSIA PENSION FUND)'], 'at': 0.45}]),
    16: dict(station='bank', mood='surprised', shots=[big('~$1.33B', over='VALUATION'), ch('UNICORN', bg=P, c=W, at=0.6)]),
    17: dict(station='bank', shots=[ch('WHAT DOES $1.3B MEAN?'), big('1 SLICE', sub='SETS THE PRICE OF THE WHOLE COMPANY', at=0.45)]),
    18: dict(station='bank', shots=[{'type': 'list', 'items': ['HOW FAST ARE SALES GROWING?', 'CAN IT MAKE MONEY?']}, ch('WRONG NUMBERS = WRONG VALUATION', bg=R, c=W, at=0.7)]),
    19: dict(station='bank', mood='sly', shots=[big('BOTH WERE WRONG', c=R, s=140)]),
    20: dict(station='farm', mood='point', point=-40, shots=[ch('GLOWING COVERAGE'), {**BLOOMBERG, 'at': 0.25}]),
    21: dict(station='farm', mood='point', point=-40, shots=[{'type': 'card', 'kind': 'article', 'source': 'CNBC · MARCH 2023', 'title': 'Tips from eFishery founder on running a profitable start-up', 'hl': 'profitable'}]),
    22: dict(station='farm', mood='sly', shots=[big('PROFITABLE', c=G), ch('REMEMBER THIS WORD', bg=R, c=W, at=0.55)]),
    23: dict(station='office', mood='surprised', shots=[ch('eFISHERY IS 5 YEARS OLD', bg=K, c=W), big('CASH RUNNING OUT', over='LATE 2018', c=R, s=120, at=0.5)]),
    24: dict(station='office', mood='sly', shots=[ch('HE TOLD BLOOMBERG'), big('2 REPORTS', sub='ONE COMPANY', at=0.5)]),
    25: dict(station='office', mood='sly', shots=[{'type': 'chips', 'items': ['FOR THE TEAM', 'FOR INVESTORS (BIGGER NUMBERS)']}, ch('TWO SETS OF BOOKS', bg=R, c=W, at=0.6)]),
    26: dict(station='office', shots=[big('SINCE SERIES A', over='ACCORDING TO THE INVESTIGATION', s=120), {'type': 'flow', 'center': 'eFishery', 'nodes': ['Shell co.', 'Shell co.', 'Shell co.', 'Shell co.'], 'grey': True, 'at': 0.5}]),
    27: dict(station='office', mood='sly', shots=[{'type': 'flow', 'center': 'eFishery', 'nodes': ['Fake invoice', 'Real payment', 'Shell company', 'Revenue on paper']}, ch('ON PAPER: BUSINESS AS USUAL', at=0.7)]),
    28: dict(station='office', shots=[ch('A FAKE SALE ALONE: NO CASH ARRIVES', bg=R, c=W), ch('A CHAIN OF COMPANIES: LOOKS LIKE TRADE', at=0.5)]),
    29: dict(station='office', shots=[ch('HIS EXPLANATION, 2025', bg=K, c=W)]),
    30: dict(station='office', mood='sly', shots=[{'type': 'quote', 't': 'I did it to survive.', 'src': 'GIBRAN HUZAIFAH, 2025'}]),
    31: dict(station='office', mood='surprised', shots=[ch("YOU CAN'T STOP"), big('EVERY ROUND NEEDS BIGGER NUMBERS', s=90, at=0.4)]),
    32: dict(station='office', mood='point', point=-40, shots=[{'type': 'card', 'kind': 'article', 'source': 'REPORTED BY BLOOMBERG · JAN 2025', 'title': 'What the draft internal investigation found', 'hl': 'draft'}, ch('JAN TO SEP 2024', bg=K, c=W, at=0.7)]),
    33: dict(station='office', mood='surprised', shots=[{'type': 'bars', 'a': 752, 'b': 157, 'la': 'REPORTED', 'lb': 'ACTUAL (DRAFT)', 'title': 'REVENUE, JAN TO SEP 2024', 'delay': 55}]),
    34: dict(station='office', mood='surprised', shots=[big('4 OUT OF 5', c=R, sub='SALES DOLLARS DID NOT EXIST')]),
    35: dict(station='office', mood='sly', shots=[big('+$16M', c=G, sub='REPORTED PROFIT'), {'type': 'verdict', 'strike': '+$16M', 't': '-$35M', 'sub': 'ESTIMATED ACTUAL LOSS', 'at': 0.5}]),
    36: dict(station='office', mood='surprised', shots=[{'type': 'grid', 'total': 400, 'real': 24, 'title': 'FEEDERS IN USE', 'la': 'CLAIMED 400,000+', 'lb': 'ESTIMATE ~24,000'}]),
    37: dict(station='office', shots=[ch('FIGURES COME FROM A DRAFT', bg=K, c=W), ch('THE FOUNDER ADMITS THE BASIC PICTURE', bg=R, c=W, at=0.5)]),
    38: dict(station='bank', mood='surprised', shots=[ch('THIS SHOULD WORRY INVESTORS', bg=R, c=W), {'type': 'chips', 'title': '6 YEARS · SEVERAL ROUNDS', 'items': ['SOFTBANK', 'TEMASEK', 'SEQUOIA', '42XFUND', 'KWAP'], 'at': 0.45}]),
    39: dict(station='bank', mood='surprised', shots=[{'type': 'list', 'items': ['PwC AUDIT', 'GRANT THORNTON AUDIT'], 'marks': ['✓', '✓']}, big('MISSED', c=R, at=0.6)]),
    40: dict(station='bank', shots=[ch('AN INVESTOR SEES WHAT THE COMPANY SHOWS'), {'type': 'flow', 'center': 'eFishery', 'nodes': ['Investor numbers', 'Separate books', 'Shell companies', 'Paperwork lines up'], 'at': 0.45}]),
    41: dict(station='bank', shots=[ch('THE STORY WAS EASY TO BELIEVE'), {'type': 'chips', 'items': ['FOUNDER WHO FARMED FISH', 'REAL PRODUCT', 'HUGE MARKET', 'GLOWING PRESS'], 'at': 0.35}, ch('NOBODY WANTED TO MISS IT', bg=R, c=W, at=0.8)]),
    42: dict(station='bank', mood='surprised', shots=[{'type': 'question', 't': 'WHO CAUGHT IT?'}]),
    43: dict(station='office', mood='point', point=-30, shots=[big('A WHISTLEBLOWER', over='LATE 2024', s=120), ch('EVIDENCE TO A BOARD MEMBER', at=0.55)]),
    44: dict(station='office', shots=[{'type': 'timeline', 'points': ['DEC 2024', '15 DEC 2024', 'LATER'], 'labels': ['FTI HIRED', 'FOUNDERS SUSPENDED', 'FTI RUNS COMPANY'], 'hot': 1}, {'type': 'name', 'name': 'FTI CONSULTING', 'role': 'Forensic investigators', 'at': 0.65}]),
    45: dict(station='office', mood='surprised', shots=[big('LEAKED', c=R, sub='FIRST NUMBERS IN THE PRESS'), ch('THE UNICORN COMES APART', at=0.6)]),
    46: dict(station='office', mood='surprised', shots=[{'type': 'people', 'cut': 90, 't': 'ABOUT 90% OF STAFF CUT · 1,000+ JOBS'}, ch('BACKERS WEIGH SHUTTING IT DOWN', bg=K, c=W, at=0.7)]),
    47: dict(station='office', shots=[big(over='BEFORE THE CUTS', count=1800, suf=' STAFF', s=130), {'type': 'chips', 'items': ['UNION PUSHED BACK', 'DEPUTY MINISTER: STOP THE LAYOFFS'], 'at': 0.45}]),
    48: dict(station='farm', shots=[ch('FARMERS HIT TOO', bg=R, c=W), {'type': 'list', 'items': ['FEED', 'BUYERS', 'LOANS'], 'at': 0.35}]),
    49: dict(station='bank', mood='surprised', shots=[big('~$300M', over='REPORTED INVESTOR LOSSES', c=R), ch('INCLUDING A PUBLIC PENSION FUND', at=0.6)]),
    50: dict(station='office', shots=[{'type': 'name', 'name': 'GIBRAN HUZAIFAH', 'role': 'Interview with Bloomberg, 2025'}, {'type': 'list', 'items': ['ADMITTED MANIPULATING THE ACCOUNTS', 'SAID IT BEGAN IN LATE 2018', 'DENIED STEALING MONEY'], 'at': 0.3}]),
    51: dict(station='office', mood='sly', shots=[ch('HE SUGGESTED OTHERS DID IT TOO'), ch('NO PROOF OFFERED', bg=R, c=W, at=0.6)]),
    52: dict(station='court', mood='surprised', shots=[big('DETAINED', over='AUGUST 2025', c=R), ch('WITH 2 OTHER FORMER EXECUTIVES', bg=K, c=W, at=0.55)]),
    53: dict(station='court', shots=[big('10 YEARS', over='15 APR 2026 · PROSECUTORS ASK FOR')]),
    54: dict(station='court', mood='surprised', shots=[ch('A DETAIL THAT SURPRISES PEOPLE'), {'type': 'bars', 'a': 600, 'b': 4, 'la': 'INFLATED SALES', 'lb': 'LOSSES IN THE CHARGES', 'title': 'WHAT THE COURT PUNISHED', 'delay': 30, 'at': 0.3}, ch('Rp69B ≈ $4M · EMBEZZLEMENT, MONEY LAUNDERING', bg=K, c=W, at=0.85)]),
    55: dict(station='court', shots=[ch('TAKING MONEY: EASIER TO PROVE'), ch('PRICING A LIE: HARDER', bg=R, c=W, at=0.5)]),
    56: dict(station='court', shots=[{'type': 'verdict', 't': '9 YEARS', 'sub': 'BANDUNG DISTRICT COURT · 29 APR 2026'}, ch('+ 2 FORMER MANAGERS CONVICTED', bg=K, c=W, at=0.65)]),
    57: dict(station='court', mood='surprised', shots=[ch('HE APPEALED'), {'type': 'verdict', 'strike': '9 YEARS', 't': '6 YEARS', 'c': AM, 'sub': 'BANDUNG HIGH COURT · 7 JUL 2026', 'at': 0.25}, ch('FINES RAISED TO Rp2B EACH', bg=K, c=W, at=0.75)]),
    58: dict(station='court', mood='sly', shots=[{'type': 'split', 'left': {'top': 'IN PUBLIC', 'big': 'PROFITABLE', 'chip': 'TIPS, CNBC 2023'}, 'right': {'top': 'IN REALITY', 'big': 'LOSS'}}]),
    59: dict(station='farm', mood='point', point=-30, shots=[big('A PAPER TIGER', s=170)]),
    60: dict(station='farm', shots=[{'type': 'bars', 'a': 752, 'b': 157, 'la': 'THE TIGER', 'lb': 'THE REAL BUSINESS', 'title': 'SALES, JAN TO SEP 2024', 'delay': 30}, ch('HOW MUCH OF THE TIGER WAS PAPER?', bg=R, c=W, at=0.7)]),
    61: dict(station='farm', mood='point', point=-30, shots=[{'type': 'list', 'items': ['COUNT THE MACHINES', 'VISIT THE PONDS', 'READ THE BORING DOCUMENTS']}]),
    62: dict(station='bank', shots=[{'type': 'chips', 'title': 'COMING UP ON PAPER TIGERS', 'items': ['WHOLE BANKS', 'PROPERTY EMPIRES', 'MONEY ACROSS THE WORLD']}]),
    63: dict(station='bank', mood='point', point=-30, shots=[big('MANILA', over='NEXT', sub='ABOUT €1.9 BILLION THAT WAS NEVER THERE'), ch('SUBSCRIBE', bg=R, c=W, s=80, at=0.7)]),
}

beats = []
for h, meta in zip(hook, H):
    beats.append({'text': h['text'], **({'speed': h['speed']} if 'speed' in h else {}), **meta, 'changes': len(meta['shots'])})
beats[0]['ch'] = 'Hook'
for i in range(5, 64):
    o, m = old[i], B[i]
    beats.append({'text': o['text'], **({'ch': o['ch']} if o.get('ch') else {}), **m, 'changes': len(m['shots'])})

spec = {'title': 'eFishery Was Worth $1 Billion. Most of It Was Fake.', 'voice': 'kokoro:bm_lewis', 'speed': 1.05, 'captions': True, 'gap': 0.1,
        'script': 'docs/scripts/papertigers-01-efishery.md',
        'world': {'bags': 2, 'feederOn': 1, 'student': 8, 'studentOff': 14, 'books': 5, 'night': 47, 'feederOff': 52}, 'beats': beats}
os.makedirs('episodes/ep01-full', exist_ok=True)
json.dump(spec, open('episodes/ep01-full/beats.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(beats), 'beats', sum(b['changes'] for b in beats), 'shots', sum(len(b['text'].split()) for b in beats), 'words')
