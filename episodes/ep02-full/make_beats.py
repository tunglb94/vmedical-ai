"""Late Shift Logs 01, bản đầy đủ: The Last Train. Truyện hư cấu gốc, viết theo docs/RULES-KINH-DI.md.
Chạy từ gốc repo: python episodes/ep02-full/make_beats.py  (rồi tts-kokoro, build-episode, pace-shots, build-episode, qa)"""
import json, os

R, K, W, AM = '#e3261c', '#000', '#fff', '#e7b54a'


def chip(t, bg=K, c=W, at=None, s=None):
    d = {'type': 'chip', 't': t, 'bg': bg, 'c': c}
    if at is not None: d['at'] = at
    if s: d['s'] = s
    return d


def big(t, sub=None, c=W, at=None, s=None):
    d = {'type': 'big', 't': t, 'c': c}
    if sub: d['sub'] = sub
    if at is not None: d['at'] = at
    if s: d['s'] = s
    return d


def rule(n, text):
    return {'type': 'card', 'kind': 'article', 'source': f'RULE {n}', 'title': text}


# (đoạn văn, trạm, các shot viết tay). Shot cận cảnh được scripts/pace-shots.py tự chèn để giữ nhịp 6 tới 12 giây.
S = [
    # ---- Log header, mascot chào ----
    ("Log number one. Sent in by a train operator in Chicago. He asked us to read it exactly as he wrote it.", 'central', [{'type': 'card', 'kind': 'article', 'source': 'LATE SHIFT LOGS · LOG #001', 'title': 'Train operator, night service, Chicago.'}], 'MASCOT'),
    # ---- Mở: tên, nơi, vết thương ----
    ("My name is Marcus Bell. I drive the last train on the Lakeview line, the one that leaves the Loop at one thirteen in the morning and runs north under the city until it gives up at Howard.", 'central', [chip('MARCUS BELL · LAKEVIEW LINE · CHICAGO', at=0.3)]),
    ("Most people never think about who drives that train. You get on, you put your head against the window, and somebody up front gets you home. That somebody is me.", 'central', []),
    ("The cab smells like brake dust and old coffee. The seat has a dip in it shaped like the man who drove it before me. At that hour the cars are mostly empty, and the whole train hums like it's talking to itself.", 'tunnel', []),
    ("I took the night shift two years ago, after my wife died.", 'tunnel', [big('TWO YEARS AGO', s=120, at=0.3)]),
    ("Dana was driving home from her sister's place on a Tuesday. It was raining. A truck crossed the center line on Lake Shore Drive at fourteen minutes past two.", 'tunnel', []),
    ("She called me at two thirteen. I was in the middle of a double shift on the day trains, and operators can't touch their phones while the train is moving. So I let it ring.", 'tunnel', [big('2:13 AM', sub='ONE MISSED CALL', c=AM, at=0.4)]),
    ("I have listened to that voicemail maybe four hundred times. It's eleven seconds of rain and wipers, and then her saying my name like she's about to tell me something, and then nothing.", 'tunnel', []),
    ("After the funeral I couldn't sleep at night anyway, so I asked for nights. My daughter Lily stays with my sister during the week. She's nine. She thinks I work nights because the trains need me. I let her think that.", 'central', [chip('LILY, 9', at=0.4)]),
    ("Every morning at seven, when the train is put away in the yard, I call her before school. She tells me about her dreams, which are mostly about horses. Sometimes she asks if I saw anything cool down in the tunnels. I always say no. I always say it's just dark down there.", 'depot', []),
    ("I never told her about the voicemail. I never told anybody. It's the one thing of Dana's I didn't have to share.", 'depot', []),
    # ---- Nhận việc ----
    ("The man who had the last train before me was Earl Haines. Twenty two years on nights. He was retiring, and he spent my first week riding up front with me, teaching me the line.", 'central', [chip('EARL HAINES · 22 YEARS ON NIGHTS', at=0.3)]),
    ("Earl was a slow talker with big hands and a thermos he never let anybody else touch. He knew every curve by the sound the wheels made. He could tell you which station you were under with his eyes closed.", 'tunnel', []),
    ("His thermos was dented and green, with the letter R scratched into the lid with a key. I asked him once what the R was for. He said it was for regular, which is not a word anybody scratches into a thermos.", 'tunnel', [{'type': 'zoom', 'focus': 0}]),
    ("He had one piece of advice he repeated every single night. The train knows where it wants to stop, he said. Your job is to not let it.", 'tunnel', []),
    ("He showed me the dead man's switch, the door chime, the platform cameras at every stop, the little black phone in the cab that connects straight to dispatch. He tapped that phone twice every time we passed it, like you'd knock on wood.", 'tunnel', []),
    ("On our last night together, the train was empty except for car seven. Nobody was in car seven. Earl looked back through the cab window at it anyway, and said, quiet, Evening, Ruth.", 'tunnel', [{'type': 'zoom', 'focus': 1}]),
    ("I asked him who Ruth was. He said, nobody you need to worry about, and he poured himself some coffee and didn't say anything else until Howard.", 'depot', []),
    ("When we pulled into the yard, he took a laminated card out of his jacket and taped it above the controls, right where your eyes go when you're tired.", 'depot', [{'type': 'card', 'kind': 'article', 'source': 'TAPED ABOVE THE CONTROLS', 'title': 'Five rules. Handwritten. Laminated.', 'at': 0.5}]),
    ("Five rules, he said. Not in the manual. Not from the union. Don't call anybody about them and don't ask me why. Just do them. Every night.", 'depot', []),
    ("Then he shook my hand, walked out across the tracks toward the parking lot, and I never saw Earl Haines again.", 'depot', []),
    # ---- Luật 1 ----
    ("The first rule was about Halden Street.", 'tunnel', [rule(1, 'Never stop at Halden Street. If the signal at Halden is green, it is lying. Run it.')]),
    ("Halden Street is a station between Fullerton and Belmont that closed in nineteen eighty seven. They bricked up the stairs and left the platform down there in the dark. You pass it every night. Most riders don't even notice it.", 'halden', [big('HALDEN STREET', sub='CLOSED 1987', c=AM, at=0.3)]),
    ("The signals at Halden are supposed to stay dark. There's nothing there to protect.", 'halden', []),
    ("On my ninth night alone, I came around the curve before Halden and the signal was green.", 'tunnel', [big('GREEN', c='#33d17a', at=0.6)]),
    ("Green means the track ahead is clear and you're cleared into the station. My hand actually went for the brake. It's training. Thousands of hours of training.", 'tunnel', []),
    ("Then I looked up at the card, and I took my hand off the brake and ran it at thirty five.", 'tunnel', []),
    ("The platform was lit. That's the part I can't get past. A platform that's been dark since nineteen eighty seven, lit up warm and yellow, with people standing on it.", 'halden', [{'type': 'zoom', 'focus': 0}]),
    ("Maybe a dozen of them. Coats too heavy for September. A woman holding a paper shopping bag. A boy in a Cubs jacket that hadn't been that color since I was a kid. All of them looking at my train like it was late.", 'halden', [{'type': 'zoom', 'focus': 1}]),
    ("I watched them in the side window as I went by. None of them waved. None of them looked angry. They just looked tired, the way you look when you've been waiting a very long time for a ride home.", 'halden', []),
    ("At Belmont I checked the signal log. The Halden signal never changed that night. According to the system, it was dark the whole time.", 'tunnel', []),
    ("It happened again four nights later. And again the week after. Same platform, same warm light, same people. And every time, the boy in the Cubs jacket was standing a little closer to the edge.", 'halden', [{'type': 'zoom', 'focus': 1}]),
    ("The last time, he had one hand raised. Not waving. Just raised, the way a kid holds his hand up in class when he's sure he knows the answer and nobody will call on him.", 'halden', []),
    # ---- Luật 2 ----
    ("The second rule was about Howard.", 'depot', [rule(2, 'At Howard, count your passengers on the platform camera. If the camera and the cars do not match, do not open the doors. Drive to the yard.')]),
    ("Howard is the end of the line. At the last stop, you wait for everybody to get off, you walk the train, and you take it out of service into the yard.", 'depot', []),
    ("The platform camera at Howard shows you everybody standing at the doors, waiting to step off. Most nights it's two or three people. A nurse coming off a shift. A kid asleep against a pole.", 'depot', []),
    ("Three weeks in, the camera showed three people at the doors of car four. Three. I counted twice.", 'depot', [big('3 ON CAMERA', c=AM, at=0.4)]),
    ("Then I looked down the length of the train through the cab window, and car four had four shapes in it. Four heads above the seats. One of them was sitting very straight, very still, in the seat closest to my cab.", 'depot', [big('4 IN THE CAR', c=R, at=0.4)]),
    ("I didn't open the doors. I sat there with my hand on the door switch while the three people on the camera turned and looked up at the camera, like they knew I was watching. Then I pulled the train into the yard with all of them still inside.", 'depot', []),
    ("When I walked the cars in the yard, car four was empty. All four of them were gone. But the seat closest to the cab was warm, and the window next to it was fogged on the inside, like someone had been breathing on it for a long time.", 'depot', [{'type': 'zoom', 'focus': 0}]),
    ("Written in the fog, in letters a child would make, was one word. Home.", 'depot', [big('HOME', c=AM, s=180, at=0.4)]),
    # ---- Luật 3 ----
    ("The third rule was about the phone.", 'tunnel', [rule(3, 'If the cab phone rings between 2 and 3 a.m., let it ring. Dispatch never calls between 2 and 3.')]),
    ("The cab phone is a hard line to dispatch. It's old. It doesn't show a number, just a little red light when it rings.", 'tunnel', []),
    ("The first time it rang, it was two fourteen in the morning. Fourteen minutes past two.", 'tunnel', [big('2:14 AM', c=R, at=0.5)]),
    ("I want you to understand that I knew that time. I had read it on a police report. I had read it on a death certificate. I had heard it in my head every night for two years.", 'tunnel', []),
    ("I let it ring. Eleven rings. Then it stopped.", 'tunnel', []),
    ("It rang at two fourteen the next night, and the night after that. Every night, eleven rings. Eleven seconds of a voicemail I know by heart.", 'tunnel', []),
    ("I called dispatch from the yard one night and asked who'd been trying to reach the last train. The supervisor laughed and said nobody calls the last train between two and three. Those lines aren't even staffed. That's when the night crew takes lunch.", 'depot', []),
    ("I started taping a piece of cardboard over the red light so I wouldn't have to see it.", 'tunnel', []),
    ("One night in early October, I took the cardboard off. The light came on at two fourteen. I put my hand on the receiver. I could feel it vibrating, every ring, all the way up my arm.", 'tunnel', [big('2:14 AM', c=R, at=0.3)]),
    ("I thought about Lily. I thought about how I would explain to a nine year old that her father had driven a train off the end of the line because he picked up a phone. I took my hand away. Eleven rings.", 'tunnel', []),
    # ---- Luật 4 ----
    ("The fourth rule was about car seven.", 'tunnel', [rule(4, 'Car 7 is not in service. If its lights come on, do not walk back to check it.')]),
    ("Car seven is the second to last car. It has a cracked window and a broken heater, and it's been marked out of service for as long as anybody can remember. The lights in it should never come on. There's no power going to it.", 'tunnel', []),
    ("In October, on a night when it was raining hard enough that the water came down the station stairs, the lights in car seven came on. Warm, the same yellow as the platform at Halden.", 'tunnel', [{'type': 'zoom', 'focus': 1}]),
    ("And through the cab window, through all those cars, I could see people in it. Sitting. Talking. I swear to you I heard laughing.", 'tunnel', []),
    ("I didn't go back. I kept my hands on the controls all the way to Howard, and I didn't look at that car again until we were in the yard and every light on the train was off.", 'depot', []),
    ("The next morning I went to the depot office and pulled the old operator files. I wanted to know who Ruth was.", 'depot', []),
    ("Ruth Haines. Earl's wife. She took the last train home from her job at the hospital every night for nine years. In nineteen ninety eight she fell asleep in her seat and missed her stop, and she was killed walking home from Howard in the snow.", 'depot', [chip('RUTH HAINES · 1998', bg=R, at=0.5)]),
    ("Earl asked for the last train a month after the funeral. He drove it for twenty two years.", 'depot', []),
    ("That Sunday I drove up to my sister's place to see Lily. We made pancakes, badly. She showed me a drawing she'd made at school. It was a train, long and blue, going through a tunnel. Every window was yellow.", 'central', []),
    ("In the second to last car, she'd drawn a woman with long dark hair, in a yellow raincoat, waving.", 'central', [chip('THE SECOND TO LAST CAR', bg=R, at=0.5)]),
    ("I asked her who that was. She said, that's Mommy. She rides your train home. And she went back to eating her pancakes like she'd told me what color the sky was.", 'central', []),
    ("I asked her where she got that idea. She said Mommy told her. In a dream. She said Mommy said I always let it ring.", 'central', []),
    # ---- Luật 5: mặt sau tấm thẻ ----
    ("I only found the fifth rule because the tape came loose. It was written on the back of the card, in smaller letters, in different ink, like Earl had added it later.", 'central', [rule(5, 'If you hear someone you lost, they are not on your train. Keep your hands on the controls.')]),
    ("I read it standing in the empty cab at the yard, and I understood something about Earl that I hadn't understood before. He wasn't protecting himself with those rules. He'd written them because every one of them was something he had wanted to do.", 'central', []),
    # ---- Phá luật ----
    ("Last night, at one forty one, the train started slowing down on its own.", 'tunnel', [big('1:41 AM', c=R, at=0.3)]),
    ("I hadn't touched the brake. The speed just bled away, thirty, twenty, ten, like the train had decided something without me.", 'tunnel', []),
    ("The signal at Halden was green. The platform was lit. And the train stopped. Right at the platform. Doors lined up perfectly, the way you only get when you've done it ten thousand times.", 'halden', [{'type': 'zoom', 'focus': 0}]),
    ("The lights in car seven came on.", 'halden', [{'type': 'zoom', 'focus': 1}]),
    ("And then, at two fourteen exactly, I heard it. Not the phone. The intercom. The one passengers use to talk to the operator. From car seven.", 'halden', [big('2:14 AM', sub='INTERCOM · CAR 7', c=R, at=0.4)]),
    ("Rain. Wipers. And Dana's voice. Marcus, she said. You didn't pick up.", 'halden', []),
    ("I knew the rule. I had read it on the back of that card a hundred times. Keep your hands on the controls.", 'halden', []),
    ("I took my hands off the controls.", 'halden', []),
    ("I opened the cab door and walked back through the train. Car one. Car two. The floor was wet in car five, like people had come in out of the rain.", 'halden', []),
    ("Car seven was full. The woman with the paper shopping bag. The boy in the Cubs jacket. A nurse with her shoes in her lap. And in the seat closest to the door, an old man with big hands and a thermos.", 'halden', [{'type': 'zoom', 'focus': 1}]),
    ("Earl looked up at me and smiled, and he didn't look surprised at all.", 'halden', []),
    # ---- Twist ----
    ("Earl didn't retire, Marcus, he said. Earl's heart gave out in the parking lot at Howard the morning he handed you that card. You didn't see it because you'd already pulled out.", 'halden', [big('EARL NEVER RETIRED', c=AM, s=120, at=0.6)]),
    ("Everybody on this car missed a ride home once. Fell asleep, got off at the wrong stop, waited for a train that never came. Halden is where they wait. And the last train is the only thing that ever comes.", 'halden', []),
    ("The rules aren't to keep you safe from them. They're to keep the train moving. Every night you don't stop, they get a little closer to home. Every night somebody stops, they have to start waiting all over again.", 'halden', [chip('THE RULES PROTECT THEM, NOT YOU', bg=R, at=0.5)]),
    ("Ruth got home in two thousand and nineteen, Earl said. It took me twenty one years of never stopping. I only stayed on so I could see the next man through his first month.", 'halden', []),
    ("And then she was there. In the seat next to him, where the light was warmest. Wet hair. Her yellow raincoat. The phone still in her hand.", 'halden', []),
    ("You didn't pick up, Dana said again. But she was smiling when she said it.", 'halden', []),
    ("I told her I was sorry. I told her I was driving. I told her that I had listened to those eleven seconds every night for two years, trying to hear the end of what she was going to say.", 'halden', []),
    ("She said, I was going to say, I'm almost home, babe. Go to bed.", 'halden', []),
    ("That's all it was. That's all it ever was. I'm almost home. Go to bed.", 'halden', [big("I'M ALMOST HOME", c=AM, s=130, at=0.5)]),
    ("She told me Lily needs a father who's awake in the daytime. She told me to stop driving her home every night, because she was almost there, and I was the one who wasn't.", 'halden', []),
    ("Then Earl stood up and walked me back to the cab, one hand on my shoulder, the way he did that first week. He said, now drive, son. Don't stop again.", 'halden', []),
    ("I drove. Belmont, Addison, all the way to Howard. I didn't look back at car seven. When I walked the train in the yard, it was dark and cold and empty, and on the seat where Dana had been, the vinyl was still warm.", 'depot', []),
    # ---- Kết: văn bản chính thức ----
    ("This is the incident note the transit authority filed this morning. We were given a copy along with his log.", 'depot', [{'type': 'card', 'kind': 'article', 'source': 'LAKEVIEW TRANSIT · INCIDENT NOTE', 'title': 'Train 113, unscheduled stop at Halden Street (closed), 1:41 a.m.', 'at': 0.4}]),
    ("Train one thirteen made an unscheduled stop at the closed Halden Street platform at one forty one a.m. Signal logs show no signal activity at Halden. No passengers were reported on board.", 'depot', []),
    ("Operator Bell was found seated in car seven, which is out of service and has no power. He was uninjured and cooperative. He has requested a transfer to day service, effective immediately. The request has been approved.", 'depot', [chip('TRANSFER TO DAY SERVICE · APPROVED', at=0.5)]),
    ("Note for maintenance. The cab phone on train one thirteen has a piece of cardboard taped over its light. Please remove it. Note for the incoming night operator. A handwritten card will be found above the controls. It now lists six rules.", 'depot', []),
    ("The sixth rule is in Marcus's handwriting. It says, if they ask you to stop, let them say goodbye first.", 'depot', [rule(6, 'If they ask you to stop, let them say goodbye first.')]),
    # ---- Mascot kết ----
    ("That was log number one. If you've ever fallen asleep on the last train home, you know someone up front was keeping it moving. Tell us your night shift stories in the comments. We read every one.", 'central', [big('LOG #001', sub='THE LAST TRAIN', s=140)], 'MASCOT'),
]

beats = []
for i, row in enumerate(S):
    text, station, shots = row[0], row[1], row[2]
    b = {'text': text, 'station': station, 'shots': shots}
    if len(row) > 3: b['mascotOn'] = True
    beats.append(b)
beats[0]['mood'] = 'point'
beats[-1]['mood'] = 'creepy'
chapters = {'Log number one': 'Log #001', 'My name is Marcus': 'Marcus', 'The man who had the last train': 'Earl', 'The first rule': 'Rule 1',
            'The second rule': 'Rule 2', 'The third rule': 'Rule 3', 'The fourth rule': 'Rule 4', 'I only found the fifth rule': 'Rule 5',
            'Last night, at one forty one': 'Halden Street', "Earl didn't retire": 'Car 7', 'This is the incident note': 'Incident note'}
for b in beats:
    for k, c in chapters.items():
        if b['text'].startswith(k): b['ch'] = c
for b in beats:
    b['changes'] = max(1, len(b['shots']))

spec = {'title': 'I Drive the Last Train at Night. We Have 5 STRANGE Rules.', 'profile': 'horror', 'voice': 'kokoro:am_onyx', 'speed': 0.78,
        'captions': False, 'gap': 0.45, 'mascotMode': 'bookends', 'script': 'docs/scripts/lateshift-01-last-train.md',
        'worldType': 'train', 'mascot': 'watchman', 'ambient': 'rumble.mp3',
        'world': {},
        'description': "Marcus Bell drives the last train on Chicago's Lakeview line. The man who trained him left five handwritten rules above the controls and never explained them. Never stop at Halden Street. Count the passengers at Howard. Let the cab phone ring between two and three. Never check car seven. And a fifth rule, on the back of the card.\n\nThis is his log.\n\nThis is an original work of fiction. Names, places and events in the story are invented or used fictitiously.",
        'tags': ['horror stories', 'rules horror', 'night shift horror', 'train horror story', 'scary stories', 'creepypasta', 'original horror', 'Late Shift Logs'],
        'playlist': 'Night Shift Rules', 'beats': beats}
# Cờ thế giới theo câu: đèn Halden chập chờn từ luật 1, bóng người trong toa 7 từ lúc thấy sân ga sáng, toa 7 sáng đèn từ luật 4, người vẫy tay khi tàu dừng ở Halden.
for key, start in {'flicker': 'The first rule', 'ghosts': 'The platform was lit.', 'car7on': 'In October, on a night', 'figure': 'The signal at Halden was green. The platform'}.items():
    spec['world'][key] = next(i for i, b in enumerate(beats) if b['text'].startswith(start))
os.makedirs('episodes/ep02-full', exist_ok=True)
json.dump(spec, open('episodes/ep02-full/beats.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(beats), 'đoạn', sum(len(b['text'].split()) for b in beats), 'từ')
