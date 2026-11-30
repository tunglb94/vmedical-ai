// Kênh 3 (lịch sử các nước, nhịp Văn Vở): 3 kiểu cảnh xen nhau — bản đồ phẳng, người kể ngồi bàn, nhân vật chibi.
// Dữ liệu: assets/<ep>/plan.json do scripts/build-history.ts dựng (mọi mốc đã đổi ra khung hình).
import { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, Easing, Img, interpolate, Sequence, spring, useCurrentFrame } from 'remotion';
import type { CalculateMetadataFunction } from 'remotion';
import { useAudioData, visualizeAudio } from '@remotion/media-utils';
import { asset } from './asset';

type Ev = Record<string, any> & { f: number; untilF?: number };
type Shot = { type: 'map' | 'desk' | 'scene'; from: number; dur: number; m?: string; cam?: number[][]; labels?: [string, number, number][]; bg?: string; zoom?: number[]; focus?: number[]; grey?: boolean; events: Ev[] };
type Plan = { fps: number; total: number; music: string; map: string; poster?: { codes: string[]; label: string; view: number[] }; maps?: Record<string, string>; colors: Record<string, string>; vo: { src: string; from: number; dur: number }[]; shots: Shot[] };
type MapData = { w: number; h: number; lon0: number; ymax: number; k: number; countries: Record<string, string>; regions?: Record<string, string> };
export type HistoryProps = { ep: string };

const FPS = 30;
const W = 1920, H = 1080;
const INK = '#33291f';
const FONT = 'Fredoka';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.inOut(Easing.cubic);
const img = (ep: string, n: string) => asset(`${ep}/img/${n}.png`);
const pop = (fr: number, f: number) => spring({ frame: fr - f, fps: FPS, config: { damping: 11, stiffness: 190 } });
const gone = (fr: number, e: Ev) => (e.untilF === undefined ? 1 : interpolate(fr, [e.untilF, e.untilF + 8], [1, 0], clamp));

// Toạ độ miệng (tỉ lệ theo ảnh) của từng tư thế người kể, đo trên ảnh lưới; null = tư thế đã há miệng sẵn.
const MOUTH: Record<string, [number, number, number] | null> = {
  narrator_1: [0.5, 0.262, 0.17], narrator_2: [0.607, 0.266, 0.125], narrator_3: [0.49, 0.263, 0.18], narrator_4: null,
};

export const historyMetadata: CalculateMetadataFunction<HistoryProps> = async ({ props }) => {
  const p: Plan = await fetch(asset(`${props.ep}/plan.json`)).then((r) => r.json());
  return { durationInFrames: p.total, fps: FPS, width: W, height: H };
};

// ---------- chữ ----------
const Scroll = ({ text, size = 40, style }: { text: string; size?: number; style?: React.CSSProperties }) => (
  <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: size, color: '#4a2f1a', background: '#fbefd0', border: `4px solid ${INK}`, borderRadius: 14, padding: '6px 22px', whiteSpace: 'nowrap', boxShadow: '0 5px 0 rgba(51,41,31,0.25)', letterSpacing: 1, ...style }}>{text}</div>
);

function Tags({ events, fr }: { events: Ev[]; fr: number }) {
  const shown = events.filter((e) => e.tag && fr >= e.f).at(-1);
  if (!shown) return null;
  const s = pop(fr, shown.f);
  return <div style={{ position: 'absolute', left: 50, top: 44, transform: `scale(${s})`, transformOrigin: 'left top' }}><Scroll text={shown.tag} size={44} /></div>;
}

// ---------- bản đồ ----------
function MapShot({ shot, plan, map, ep }: { shot: Shot; plan: Plan; map: MapData; ep: string }) {
  const fr = useCurrentFrame();
  const merc = (lat: number) => (180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
  const world = (lon: number, lat: number) => [(lon - map.lon0) * map.k, (map.ymax - merc(lat)) * map.k];
  const [a, b] = [shot.cam![0]!, shot.cam!.at(-1)!];
  const t = ease(interpolate(fr, [0, shot.dur], [0, 1], clamp));
  const [cx, cy] = world(a[0]! + (b[0]! - a[0]!) * t, a[1]! + (b[1]! - a[1]!) * t);
  const nudge = shot.events.filter((e) => e.nudge).reduce((s, e) => s + ease(interpolate(fr, [e.f, e.f + 20], [0, 1], clamp)), 0);
  const vw = (a[2]! + (b[2]! - a[2]!) * t) * map.k * Math.pow(0.95, nudge), vh = (vw * H) / W;
  const shake = shot.events.filter((e) => e.shake).reduce((s, e) => s + (fr >= e.f && fr < e.f + 22 ? e.shake * (1 - (fr - e.f) / 22) : 0), 0);
  const sx0 = cx! - vw / 2 + Math.sin(fr * 2.1) * shake * vw * 0.006, sy0 = cy! - vh / 2 + Math.cos(fr * 2.7) * shake * vw * 0.004;
  const screen = (lon: number, lat: number) => { const [x, y] = world(lon, lat); return [((x! - sx0) / vw) * W, ((y! - sy0) / vh) * H] as const; };
  const scr = (x: number, y: number) => [((x - sx0) / vw) * W, ((y - sy0) / vh) * H] as const;
  const wiggle = shot.events.find((e) => e.wiggle && fr >= e.f);
  // Màu vùng/nước đang được tô (sự kiện paint mới nhất thắng), chuyển màu trong 12 khung.
  const RND = ['#e5675e', '#f2a541', '#7bc96f', '#5aa9e6', '#b388eb', '#f78fb3', '#f9d56e', '#4ecdc4', '#c98b5b'];
  const paintOf = (code: string): string | undefined => {
    const e = shot.events.filter((x) => fr >= x.f && ((x.paint && x.paint.includes(code)) || (x.paintRandom && code.startsWith(x.paintRandom + '-')))).at(-1);
    if (!e) return undefined;
    const col = e.color ?? RND[[...code].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7) % RND.length];
    return fr - e.f >= 12 ? col : mix(plan.colors[code] ?? plan.colors[({ JP: 'JPN', CN: 'CHN', KR: 'KOR', KP: 'PRK' } as Record<string, string>)[code.slice(0, 2)] ?? 'CHN'] ?? '#f6ecd2', col, (fr - e.f) / 12);
  };
  const palette = ['#ff8a80', '#ffd166', '#06d6a0', '#7aa2ff', '#c792ea', '#ffb4e1', '#9be15d'];
  return (
    <AbsoluteFill style={{ background: plan.colors.sea }}>
      <svg width={W} height={H} viewBox={`${sx0} ${sy0} ${vw} ${vh}`} style={{ position: 'absolute', filter: shot.grey ? 'grayscale(0.85)' : undefined }}>
        {Object.entries(map.countries).map(([c, d]) => <path key={c} d={d} fill={paintOf(c) ?? plan.colors[c] ?? plan.colors.land ?? '#f6ecd2'} stroke={INK} strokeWidth={3.2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />)}
        {Object.entries(map.regions ?? {}).map(([c, d]) => { const col = paintOf(c); return col ? <path key={c} d={d} fill={col} stroke={INK} strokeOpacity={0.35} strokeWidth={1.4} vectorEffect="non-scaling-stroke" /> : null; })}
        {map.regions && ['JPN', 'CHN', 'KOR', 'PRK'].map((c) => map.countries[c] && <path key={c} d={map.countries[c]} fill="none" stroke={INK} strokeWidth={3.2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />)}
      </svg>
      {(shot.labels ?? []).map(([text, lon, lat], i) => {
        const [x, y] = screen(lon, lat);
        return <div key={i} style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', fontFamily: FONT, fontWeight: 600, fontSize: 48, letterSpacing: 5, color: '#2d3047', opacity: interpolate(fr, [4 + i * 4, 14 + i * 4], [0, 1], clamp), textShadow: '0 0 6px #fff8, 0 0 2px #fff' }}>{text}</div>;
      })}
      {shot.events.map((e, i) => {
        if (fr < e.f) return null;
        if (e.dots) return e.pts.map(([x, y]: number[], k: number) => {
          const [sx, sy] = scr(x!, y!);
          const s = e.f < 0 ? 1 : pop(fr, e.f + (k % 50) * 0.7);
          const jig = wiggle ? Math.sin(fr * 0.9 + k) * 4 : 0;
          return <div key={`${i}-${k}`} style={{ position: 'absolute', left: sx + jig, top: sy - Math.abs(jig), width: 28, height: 28, marginLeft: -14, marginTop: -14, borderRadius: 14, background: palette[k % palette.length], border: `3px solid ${INK}`, transform: `scale(${s})` }} />;
        });
        if (e.pop) {
          const mv = e.to ? ease(interpolate(fr, [e.f, e.f + 75], [0, 1], clamp)) : 0;
          const lon = e.lon + ((e.to?.[0] ?? e.lon) - e.lon) * mv, lat = e.lat + ((e.to?.[1] ?? e.lat) - e.lat) * mv;
          const [x, y] = screen(lon, lat);
          const sink = shot.events.find((s) => s.sink?.includes(e.id) && fr >= s.f);
          const sk = sink ? interpolate(fr, [sink.f, sink.f + 25], [0, 1], clamp) : 0;
          const bob = e.to ? Math.sin(fr * 0.25 + i) * 4 : 0;
          return <div key={i} style={{ position: 'absolute', left: x, top: y + bob + sk * 50, transform: `translate(-50%,-50%) scale(${pop(fr, e.f) * gone(fr, e)}) rotate(${sk * 25}deg)`, opacity: 1 - sk, textAlign: 'center' }}>
            <Img src={img(ep, e.pop)} style={{ height: e.h, display: 'block', margin: '0 auto' }} />
            {e.name && <Scroll text={e.name} size={28} style={{ marginTop: 6, display: 'inline-block' }} />}
          </div>;
        }
        if (e.pin) {
          const [x, y] = screen(e.lon, e.lat);
          return <div key={i} style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) scale(${pop(fr, e.f)})`, transformOrigin: '50% 100%', textAlign: 'center' }}>
            <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 26, color: '#fff', background: '#3b3b48', borderRadius: 8, padding: '2px 12px', marginBottom: 6 }}>{e.pin}</div>
            <div style={{ width: 22, height: 22, borderRadius: 11, background: '#e2574c', border: `4px solid ${INK}`, margin: '0 auto' }} />
          </div>;
        }
        if (e.arrow) {
          const pts: number[][] = e.arrow.map(([lo, la]: number[]) => [...screen(lo!, la!)]);
          const d = pts.length === 2 ? `M${pts[0]![0]},${pts[0]![1]} Q${(pts[0]![0]! + pts[1]![0]!) / 2},${Math.min(pts[0]![1]!, pts[1]![1]!) - 120} ${pts[1]![0]},${pts[1]![1]}` : 'M' + pts.map((q) => q.join(',')).join('L');
          const len = pts.slice(1).reduce((a, q, k) => a + Math.hypot(q[0]! - pts[k]![0]!, q[1]! - pts[k]![1]!), 0) * 1.3 + 10;
          const p = interpolate(fr, [e.f, e.f + 30 + pts.length * 6], [0, 1], clamp);
          const [x1, y1] = pts.at(-1)!;
          return <svg key={i} width={W} height={H} style={{ position: 'absolute', left: 0, top: 0 }}>
            <path d={d} fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
            <path d={d} fill="none" stroke="#c0392b" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
            {p >= 1 && <circle cx={x1} cy={y1} r={14} fill="#c0392b" stroke="#fff" strokeWidth={4} />}
          </svg>;
        }
        return null;
      })}
      <Tags events={shot.events} fr={fr} />
    </AbsoluteFill>
  );
}

// ---------- người kể ngồi bàn ----------
function Narrator({ ep, pose, amp, x, top, h }: { ep: string; pose: string; amp: number; x: number; top: number; h: number }) {
  const m = MOUTH[pose];
  const fr = useCurrentFrame();
  const breathe = 1 + Math.sin(fr / 18) * 0.006;
  return (
    <div style={{ position: 'absolute', left: x, top, height: h, transform: `translateX(-50%) scaleY(${breathe})`, transformOrigin: '50% 100%' }}>
      <Img src={img(ep, pose)} style={{ height: h, display: 'block' }} />
      {m && amp > 0.08 && (
        <div style={{ position: 'absolute', left: `${m[0] * 100}%`, top: `${m[1] * 100}%`, width: `${m[2] * 100}%`, aspectRatio: `${1 / (0.25 + Math.min(amp, 1) * 0.35)}`, transform: 'translate(-50%,-42%)', background: '#5b1f1f', border: `4px solid ${INK}`, borderRadius: '12% 12% 50% 50% / 20% 20% 80% 80%', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: '22%', right: '22%', bottom: -6, height: '45%', background: '#e8736d', borderRadius: '50% 50% 0 0' }} />
        </div>
      )}
    </div>
  );
}

function DeskShot({ shot, plan, map, ep }: { shot: Shot; plan: Plan; map: MapData; ep: string }) {
  const fr = useCurrentFrame();
  const pose = shot.events.filter((e) => e.pose && fr >= e.f).at(-1)?.pose ?? 'narrator_1';
  const changed = shot.events.filter((e) => e.pose && fr >= e.f).at(-1)?.f ?? -99;
  const squash = 1 - 0.04 * (1 - pop(fr, changed));
  const amp = useAmp(plan, shot, shot.from + fr);
  const punch = shot.events.filter((e) => e.punch && fr >= e.f && fr < e.f + 45).reduce((z, e) => Math.max(z, interpolate(fr - e.f, [0, 5, 35, 45], [0, 1, 1, 0], clamp)), 0);
  // Tranh treo tường: bản đồ Nhật thu nhỏ (cùng dữ liệu bản đồ), làm "biên lai" chủ đề tập.
  const merc = (lat: number) => (180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
  const P = plan.poster ?? { codes: ['JPN'], label: 'JAPAN', view: [128.5, 46, 18, 30] }; // [lon trái, lat trên, rộng độ, lat dưới]
  const vx = (P.view[0]! - map.lon0) * map.k, vy = (map.ymax - merc(P.view[1]!)) * map.k, vw2 = P.view[2]! * map.k, vh2 = (map.ymax - merc(P.view[3]!)) * map.k - vy;
  return (
    <AbsoluteFill style={{ background: '#bfe3dc', transform: `scale(${1 + punch * 0.12}) rotate(${punch * -1.5}deg)`, transformOrigin: '1230px 330px' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 250, background: '#a7d3cb', borderTop: `5px solid ${INK}` }} />
      <div style={{ position: 'absolute', left: 150, top: 110, width: 430, height: 520, background: '#fbefd0', border: `7px solid ${INK}`, borderRadius: 10, boxShadow: '8px 8px 0 rgba(51,41,31,0.18)', overflow: 'hidden' }}>
        <svg width="100%" height="100%" viewBox={`${vx} ${vy} ${vw2} ${vh2}`} preserveAspectRatio="xMidYMid meet" style={{ background: plan.colors.sea }}>
          {P.codes.map((c) => <path key={c} d={map.countries[c]} fill={plan.colors[c] ?? plan.colors.JPN} stroke={INK} strokeWidth={3} vectorEffect="non-scaling-stroke" />)}
        </svg>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 14, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 40, letterSpacing: 6, color: '#2d3047' }}>{P.label}</div>
      </div>
      <div style={{ transform: `scaleY(${squash})`, transformOrigin: '50% 100%', position: 'absolute', inset: 0 }}>
        <Narrator ep={ep} pose={pose} amp={amp} x={1230} top={95} h={1560} />
      </div>
      <Img src={img(ep, 'desk')} style={{ position: 'absolute', left: 520, top: 700, width: 1400 }} />
    </AbsoluteFill>
  );
}

// Độ to giọng tại khung hình (để mở miệng): lấy đoạn lời đang phát.
// Chỉ nạp các câu nằm trong shot (nạp cả 755 câu làm tràn bộ nhớ khi render tập dài).
function useAmp(plan: Plan, shot: Shot, abs: number) {
  const [vo] = useState(() => plan.vo.filter((v) => v.from < shot.from + shot.dur && v.from + v.dur > shot.from));
  const datas = vo.map((v) => useAudioData(asset(v.src)));
  const i = vo.findIndex((v) => abs >= v.from && abs < v.from + v.dur);
  const d = i >= 0 ? datas[i] : null;
  if (!d) return 0;
  return visualizeAudio({ fps: FPS, frame: abs - vo[i]!.from, audioData: d, numberOfSamples: 16 }).slice(0, 5).reduce((x, y) => x + y, 0) * 1.6;
}

// ---------- cảnh nhân vật ----------
function SceneShot({ shot, ep }: { shot: Shot; ep: string }) {
  const fr = useCurrentFrame();
  const [z0, z1] = shot.zoom ?? [1, 1.06];
  const nudge = shot.events.filter((e) => e.nudge).reduce((s, e) => s + ease(interpolate(fr, [e.f, e.f + 20], [0, 1], clamp)), 0);
  const z = (z0! + (z1! - z0!) * interpolate(fr, [0, shot.dur], [0, 1], clamp)) * Math.pow(1.05, nudge);
  const sprites = shot.events.filter((e) => e.sprite);
  // Cận nhân vật: đưa điểm focus về giữa khung, chặn để không lộ mép nền.
  const [fx, fy] = shot.focus ?? [W / 2, H * 0.6];
  const tx = Math.min(0, Math.max(W - W * z, W / 2 - fx! * z)), ty = Math.min(0, Math.max(H - H * z, H * 0.5 - fy! * z));
  const chart = shot.events.find((e) => e.chart && fr >= e.f);
  const shk = shot.events.filter((e) => e.shake && fr >= e.f && fr < e.f + 20).reduce((s, e) => s + e.shake * (1 - (fr - e.f) / 20), 0);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#f3e6c8' }}>
      <AbsoluteFill style={{ transform: `translate(${tx + Math.sin(fr * 2.3) * shk * 14}px,${ty + Math.cos(fr * 2.9) * shk * 10}px) scale(${z})`, transformOrigin: '0 0' }}>
        <Img src={img(ep, shot.bg!)} style={{ width: W, height: H, objectFit: 'cover' }} />
        {shot.events.map((e, i) => {
          if (!e.crowd || fr < e.f) return null;
          const xs = Array.from({ length: e.n }, (_, k) => e.x[0] + ((e.x[1] - e.x[0]) * k) / (e.n - 1));
          return <div key={i}>
            {xs.map((x, k) => <Img key={k} src={img(ep, e.crowd)} style={{ position: 'absolute', left: x, top: e.y - e.h - (k % 2) * 40, height: e.h, transform: `translateX(-50%) scale(${pop(fr, e.f + k * 3)}) ${k % 2 ? 'scaleX(-1)' : ''}`, transformOrigin: '50% 100%' }} />)}
            {e.label && <div style={{ position: 'absolute', left: (e.x[0] + e.x[1]) / 2, top: e.y - e.h - 140, transform: `translateX(-50%) scale(${pop(fr, e.f + 14)})` }}><Scroll text={e.label} size={56} /></div>}
          </div>;
        })}
        {sprites.map((e, i) => {
          if (fr < e.f) return null;
          const pose = shot.events.filter((p) => p.pose && p.id === e.id && fr >= p.f).at(-1)?.pose ?? e.sprite;
          const walk = e.from !== undefined ? interpolate(fr, [e.f, e.f + 45], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) : 1;
          const x = e.from !== undefined ? e.from + (e.x - e.from) * walk : e.x;
          const bob = e.from !== undefined && walk < 1 ? Math.abs(Math.sin(fr * 0.5)) * -18 : 0;
          const s = e.instant || e.from !== undefined ? 1 : pop(fr, e.f);
          return <div key={i} style={{ position: 'absolute', left: x, top: e.y - e.h + bob, height: e.h, transform: `translateX(-50%) scale(${s})`, transformOrigin: '50% 100%' }}>
            {e.name && <div style={{ position: 'absolute', left: '50%', bottom: '100%', marginBottom: 14, transform: `translateX(-50%) scale(${pop(fr, e.f + 6)})` }}><Scroll text={e.name} size={e.nameSize ?? 40} /></div>}
            <Img src={img(ep, pose)} style={{ height: e.h, display: 'block' }} />
          </div>;
        })}
      </AbsoluteFill>
      {chart && <Chart dir={chart.chart} p={interpolate(fr, [chart.f, chart.f + 60], [0, 1], clamp)} />}
      {shot.events.filter((e) => e.bubble && fr >= e.f && fr < e.f + 75).map((e, i) => (
        <div key={i} style={{ position: 'absolute', left: e.x, top: e.y, transform: `translate(-50%,-50%) scale(${pop(fr, e.f) * interpolate(fr - e.f, [65, 75], [1, 0], clamp)}) rotate(-6deg)`, fontFamily: FONT, fontWeight: 700, fontSize: 64, color: INK, background: '#fff', border: `6px solid ${INK}`, borderRadius: '50%', padding: '22px 44px', whiteSpace: 'nowrap', boxShadow: '6px 6px 0 rgba(0,0,0,0.25)' }}>{e.bubble}</div>
      ))}
      <Tags events={shot.events} fr={fr} />
    </AbsoluteFill>
  );
}

// Biểu đồ Nikkei: lên dốc (cuối 1980s) hoặc rơi thẳng (1990).
function Chart({ dir, p }: { dir: string; p: number }) {
  const up = [[0, 300], [80, 280], [160, 240], [240, 190], [320, 120], [400, 30]], down = [[0, 30], [60, 50], [120, 180], [200, 230], [300, 260], [400, 250]];
  const pts = (dir === 'up' ? up : down).map(([x, y]) => `${x! + 40},${y! + 30}`).join(' ');
  return <div style={{ position: 'absolute', right: 120, top: 120, width: 500, height: 380, background: '#fbefd0', border: `6px solid ${INK}`, borderRadius: 14 }}>
    <div style={{ position: 'absolute', left: 20, top: 8, fontFamily: FONT, fontWeight: 600, fontSize: 34, color: '#4a2f1a' }}>NIKKEI</div>
    <svg width={500} height={380}><polyline points={pts} fill="none" stroke={dir === 'up' ? '#2e9e57' : '#d9534f'} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={800} strokeDashoffset={800 * (1 - p)} /></svg>
  </div>;
}

const mix = (a: string, b: string, t: number) => {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const [x, y] = [h(a), h(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i]! - v) * Math.min(1, Math.max(0, t)))).join(',')})`;
};

// ---------- ghép ----------
export const History: React.FC<HistoryProps> = ({ ep }) => {
  const [data, setData] = useState<{ plan: Plan; map: MapData; maps: Record<string, MapData> } | null>(null);
  const [handle] = useState(() => delayRender('nạp plan, bản đồ, font'));
  useEffect(() => {
    fetch(asset(`${ep}/plan.json`)).then((r) => r.json()).then(async (plan: Plan) => {
      const names = Object.entries(plan.maps && Object.keys(plan.maps).length ? plan.maps : { ea: plan.map });
      const [loaded] = await Promise.all([Promise.all(names.map(([, p]) => fetch(asset(p)).then((r) => r.json()))), new FontFace(FONT, `url(${asset('fonts/fredoka.ttf')})`).load().then((x) => document.fonts.add(x))]);
      const maps = Object.fromEntries(names.map(([k], i) => [k, loaded[i]]));
      setData({ plan, map: (maps.ea ?? loaded[0]) as MapData, maps });
      continueRender(handle);
    });
  }, [ep, handle]);
  if (!data) return null;
  const { plan, map, maps } = data;
  const T = plan.total;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {plan.shots.map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={s.dur}>
          {s.type === 'map' && <MapShot shot={s} plan={plan} map={maps[s.m ?? 'ea'] ?? map} ep={ep} />}
          {s.type === 'desk' && <DeskShot shot={s} plan={plan} map={map} ep={ep} />}
          {s.type === 'scene' && <SceneShot shot={s} ep={ep} />}
          {i > 0 && <Audio src={asset(`${ep}/whoosh.mp3`)} volume={0.35} />}
          {s.events.filter((e) => e.f >= 0 && (e.pop || e.sprite || e.crowd || e.pin || e.dots || e.sfx)).map((e, k) => (
            <Sequence key={k} from={e.f} durationInFrames={30}><Audio src={asset(`${ep}/${e.sfx ?? 'pop'}.mp3`)} volume={e.sfx ? 0.5 : 0.4} /></Sequence>
          ))}
        </Sequence>
      ))}
      {plan.vo.map((v, i) => <Sequence key={i} from={v.from} durationInFrames={v.dur + 5}><Audio src={asset(v.src)} /></Sequence>)}
      <Audio src={asset(plan.music)} loop volume={(x) => 0.1 * interpolate(x, [0, 15, T - 40, T], [0, 1, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};
