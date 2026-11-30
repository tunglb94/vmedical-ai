// Dựng plan.json cho kênh lịch sử (kiểu Văn Vở): ghép lời đọc, cảnh (bản đồ / bàn người kể / nhân vật) và các sự kiện
// canh theo từng từ trong lời đọc. Cần có: assets/<ep>/vo/b*.mp3 (tts-kokoro.py), assets/<ep>/words.json (word-times.py).
// Dùng: npx tsx scripts/build-history.ts ep03-demo
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { audioDuration } from '../src/proc';

const ep = process.argv[2];
if (!ep) throw new Error('thiếu tên tập, ví dụ ep03-demo');
const FPS = 30;
const beats = JSON.parse(readFileSync(`episodes/${ep}/beats.json`, 'utf-8')).beats as { text: string; pause?: number }[];
// Tập dài: storyboard (board.json + sections.json) dịch ra shots ở scripts/board.ts; demo: shots.json viết tay.
const BOARD = existsSync(`episodes/${ep}/board.json`);
const spec = BOARD ? JSON.parse(readFileSync(`episodes/${ep}/board-config.json`, 'utf-8')) : JSON.parse(readFileSync(`episodes/${ep}/shots.json`, 'utf-8'));
const words: Record<string, [string, number, number][]> = JSON.parse(readFileSync(`assets/${ep}/words.json`, 'utf-8'));
const map = JSON.parse(readFileSync(`assets/${ep}/${spec.map}`, 'utf-8'));
if (!map.countries.JPN && map.regions) map.countries.JPN = Object.entries(map.regions).filter(([k]) => k.startsWith('JP-')).map(([, v]) => v).join('');
const gap: number = spec.gap ?? 0.15;

const durs = await Promise.all(beats.map((_, i) => audioDuration(`assets/${ep}/vo/b${i}.mp3`)));
const starts: number[] = [];
durs.reduce((t, d, i) => ((starts[i] = t), t + d + (beats[i]!.pause ?? gap)), 0.3);
const end = starts.at(-1)! + durs.at(-1)! + 0.8;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
// "b3:snack" -> giây tuyệt đối khi từ "snack" bắt đầu trong đoạn b3. Sai từ thì dừng ngay, không đoán.
function cue(c: string): number {
  const [b, w] = c.split(':');
  const i = Number(b!.slice(1));
  const hit = (words[b!] ?? []).find(([x]) => norm(x).startsWith(norm(w!)));
  if (!hit) throw new Error(`không thấy từ "${w}" trong ${b}: ${(words[b!] ?? []).map((x) => x[0]).join(' ')}`);
  return starts[i]! + hit[1];
}

// Chấm "trăm nước nhỏ": điểm ngẫu nhiên (có hạt giống) nằm trong đường bờ biển Nhật.
const merc = (lat: number) => (180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const toWorld = (lon: number, lat: number) => [(lon - map.lon0) * map.k, (map.ymax - merc(lat)) * map.k] as const;
const rings: number[][][] = (map.countries.JPN as string).split('M').filter(Boolean).map((r) => r.replace('Z', '').split('L').map((p) => p.split(',').map(Number)));
const inside = (x: number, y: number) => rings.some((r) => {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i]!, [xj, yj] = r[j]!;
    if (yi! > y !== yj! > y && x < ((xj! - xi!) * (y - yi!)) / (yj! - yi!) + xi!) c = !c;
  }
  return c;
});
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function dots(n: number, [lo0, la0, lo1, la1]: number[]) {
  const [x0, y1] = toWorld(lo0!, la0!), [x1, y0] = toWorld(lo1!, la1!);
  const out: number[][] = [];
  for (let k = 0; out.length < n && k < n * 400; k++) {
    const x = x0 + rand() * (x1 - x0), y = y0 + rand() * (y1 - y0);
    if (inside(x, y) && out.every(([a, b]) => Math.hypot(a! - x, b! - y) > 9)) out.push([Math.round(x), Math.round(y)]);
  }
  if (out.length < n) throw new Error(`chỉ đặt được ${out.length}/${n} chấm trong khung ${lo0},${la0},${lo1},${la1}`);
  return out;
}

let lastDots: unknown;
const shots = BOARD ? (await import('./board')).compile({ ep, beats, starts, durs, words, cue, dots, end, FPS }) : spec.shots.map((s: any, i: number) => {
  const from = i === 0 ? 0 : starts[s.beats[0]]! - gap / 2;
  const nextBeat = spec.shots[i + 1]?.beats[0];
  const to = nextBeat === undefined ? end : starts[nextBeat]! - gap / 2;
  const events = (s.events ?? []).map((e: any) => {
    const t = cue(e.at) + (e.delay ?? 0);
    const out: any = { ...e, f: Math.round((t - from) * FPS) };
    if (e.until) out.untilF = Math.round((cue(e.until) - from) * FPS);
    if (e.dots) lastDots = out.pts = dots(e.dots, e.box);
    return out;
  });
  if (s.keepDots) events.unshift({ dots: true, pts: lastDots, f: -999 });
  return { ...s, from: Math.round(from * FPS), dur: Math.round((to - from) * FPS), events };
});

const plan = {
  fps: FPS, total: Math.round(end * FPS), music: `${ep}/${spec.music}`, map: `${ep}/${spec.map}`, colors: spec.colors,
  poster: spec.poster,
  maps: Object.fromEntries(Object.entries(spec.maps ?? {}).map(([k, v]) => [k, `${ep}/${v}`])),
  vo: durs.map((d, i) => ({ src: `${ep}/vo/b${i}.mp3`, from: Math.round(starts[i]! * FPS), dur: Math.round(d * FPS) })),
  shots,
};
writeFileSync(`assets/${ep}/plan.json`, JSON.stringify(plan));
const words_ = beats.reduce((n, b) => n + b.text.split(/\s+/).length, 0);
const talk = durs.reduce((a, b) => a + b, 0);
console.log(`${shots.length} cảnh, ${end.toFixed(1)} giây, ${(words_ / talk * 60).toFixed(0)} từ/phút, cảnh trung bình ${(end / shots.length).toFixed(1)} giây`);
