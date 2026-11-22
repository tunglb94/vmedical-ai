import { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from 'remotion';
import type { CalculateMetadataFunction } from 'remotion';
import { useAudioData, visualizeAudio } from '@remotion/media-utils';
import { PaperTiger, type Mood } from './PaperTiger';

// Paper Tigers tập 1, 1 phút mở đầu, dựng theo Case 1 (một thế giới cắt ngang cố định, đổi hình 2 tới 3 giây một lần)
// và luật nhịp ở docs/16-mo-xe-video-doi-thu.md. Số lần đổi hình mỗi đoạn khớp "changes" trong beats.json (cổng QA đếm).
const FPS = 30, GAP = 0.1, LEAD = 0.2, TAIL = 1.5, GROUND = 760, EP = 'ep01-c1';
const C = { cream: '#f2ead8', red: '#e3261c', amber: '#e7b54a', teal: '#3fb7b0', ink: '#111418', green: '#2fbf6a' };
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const f = (s: number) => Math.round(s * FPS);
type Beat = { text: string; vo: string; dur: number };
const starts = (b: Beat[]) => { const s: number[] = []; let t = LEAD; for (const x of b) { s.push(t); t += x.dur + GAP; } return { s, total: t + TAIL }; };

export const efC1Metadata: CalculateMetadataFunction<Record<string, unknown>> = async () => {
  const p = await fetch(staticFile(`${EP}/plan.json`)).then((r) => r.json());
  return { durationInFrames: f(starts(p.beats).total), fps: FPS, width: 1920, height: 1080 };
};

export const A = ({ s, c = '#fff', w = 400 }: { s: number; c?: string; w?: number }): React.CSSProperties => ({ fontFamily: 'Anton', fontSize: s, color: c, lineHeight: 1.02, textTransform: 'uppercase', letterSpacing: 1, fontWeight: w });
export const stroke: React.CSSProperties = { WebkitTextStroke: '9px #000', paintOrder: 'stroke' };
export const Chip = ({ t, bg = C.red, c = '#fff', s = 40 }: { t: string; bg?: string; c?: string; s?: number }) => (
  <div style={{ display: 'inline-block', background: bg, color: c, padding: '8px 20px', borderRadius: 10, fontFamily: 'Arial', fontWeight: 900, fontSize: s, letterSpacing: 1, boxShadow: '0 6px 0 rgba(0,0,0,0.35)', whiteSpace: 'nowrap' }}>{t}</div>
);

export function Student({ fr, walking }: { fr: number; walking: boolean }) {
  const sw = walking ? Math.sin(fr * 0.45) * 26 : 0, bob = walking ? Math.abs(Math.sin(fr * 0.45)) * -6 : 0;
  const leg = (d: number, c: string) => <g transform={`rotate(${d} 0 -96)`}><rect x={-11} y={-96} width={22} height={90} rx={9} fill={c} /><rect x={-12} y={-12} width={34} height={13} rx={6} fill="#1b1b1b" /></g>;
  return (
    <g transform={`translate(0 ${bob})`}>
      {leg(-sw, '#2b4a78')}{leg(sw, '#335a90')}
      <rect x={-30} y={-205} width={60} height={115} rx={18} fill="#f4f1ea" />
      <circle cx={4} cy={-236} r={30} fill="#c98b5e" />
      <path d="M-26 -246 Q4 -282 34 -246 L30 -238 Q4 -262 -22 -236 Z" fill="#1a1410" />
      <circle cx={20} cy={-236} r={4} fill="#1a1a1a" />
      <g transform={`rotate(${-sw * 0.6} 0 -190)`}><rect x={-9} y={-190} width={18} height={82} rx={9} fill="#c98b5e" />
        <path d="M-22 -110 h44 l-6 46 h-32 z" fill="#6a7480" /><rect x={-20} y={-108} width={40} height={10} fill="#8a5a2c" /></g>
    </g>
  );
}

export function Bag({ x, label, drop, fr, up = 0 }: { x: number; label: string; drop: number; fr: number; up?: number }) {
  const y = interpolate(fr, [drop, drop + 10], [-700, 0], { ...clamp, easing: (t) => t * t });
  const sq = fr > drop + 10 && fr < drop + 16 ? 1 - Math.sin(((fr - drop - 10) / 6) * Math.PI) * 0.15 : 1;
  if (fr < drop) return null;
  return (
    <g transform={`translate(${x} ${GROUND + y}) scale(1 ${sq})`}>
      <path d="M-70 0 Q-90 -110 -30 -140 L30 -140 Q90 -110 70 0 Z" fill="#c9a24a" stroke="#7a5a18" strokeWidth={6} />
      <rect x={-34} y={-160} width={68} height={24} rx={8} fill="#7a5a18" />
      <text x={0} y={-50} textAnchor="middle" fontFamily="Anton" fontSize={64} fill="#5a3f0c">$</text>
      <rect x={-95} y={-250 - up} width={190} height={56} rx={10} fill="#fff" stroke="#000" strokeWidth={4} />
      <text x={0} y={-210 - up} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={32} fill="#111">{label}</text>
    </g>
  );
}

function Caption({ beats, s, fr }: { beats: Beat[]; s: number[]; fr: number }) {
  let chunk = '';
  beats.forEach((b, i) => {
    const st = f(s[i]!), len = f(b.dur);
    if (fr < st || fr >= st + len + f(GAP)) return;
    const w = b.text.split(' '), g: string[] = [];
    for (let k = 0; k < w.length; k += 3) g.push(w.slice(k, k + 3).join(' '));
    const tot = g.reduce((n, x) => n + x.length, 0); let t = st;
    for (const x of g) { if (fr >= t) chunk = x; t += (x.length / tot) * len; }
  });
  if (!chunk) return null;
  return <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 56 }}><div style={{ ...A({ s: 74 }), ...stroke }}>{chunk}</div></AbsoluteFill>;
}

// Nét mặt và hướng tay của mascot theo từng đoạn: [mood, góc chỉ tay].
const MOODS: [Mood, number][] = [['point', -45], ['sly', 0], ['point', -5], ['surprised', 0], ['neutral', 0], ['sly', 0], ['surprised', 0], ['surprised', 0], ['point', -20]];

function Mascot({ beats, s, fr }: { beats: Beat[]; s: number[]; fr: number }) {
  // Số hook cố định theo số đoạn của tập, nên gọi trong map là an toàn.
  const datas = beats.map((b) => useAudioData(staticFile(b.vo)));
  let i = 0;
  beats.forEach((_, k) => { if (fr >= f(s[k]!)) i = k; });
  const local = fr - f(s[i]!), d = datas[i];
  const amp = d && local >= 0 && local < f(beats[i]!.dur) ? visualizeAudio({ fps: FPS, frame: local, audioData: d, numberOfSamples: 16 }).slice(0, 5).reduce((a, b) => a + b, 0) : 0;
  let [mood, ang] = MOODS[i] ?? ['neutral', 0];
  if (i === 2 && local > f(beats[2]!.dur * 0.65)) mood = 'surprised';
  const enter = spring({ frame: fr, fps: FPS, config: { damping: 12 } });
  return <div style={{ position: 'absolute', left: 20, top: GROUND - 408 + (1 - enter) * 600 }}><PaperTiger frame={fr} mouth={Math.min(1, amp * 9)} mood={mood} pointAngle={ang} /></div>;
}

export function EfisheryC1({ mascot = false }: { mascot?: boolean }) {
  const fr = useCurrentFrame();
  const [h] = useState(() => delayRender('plan'));
  const [beats, setBeats] = useState<Beat[] | null>(null);
  useEffect(() => {
    Promise.all([fetch(staticFile(`${EP}/plan.json`)).then((r) => r.json()), new FontFace('Anton', `url(${staticFile('fonts/anton.woff2')})`).load().then((x) => document.fonts.add(x))])
      .then(([p]) => { setBeats(p.beats); continueRender(h); });
  }, [h]);
  if (!beats) return null;
  const { s, total } = starts(beats);
  const at = (i: number, frac = 0) => f(s[i]! + beats[i]!.dur * frac);
  const pop = (from: number) => spring({ frame: fr - from, fps: FPS, config: { damping: 13, stiffness: 170 } });
  const on = (a: number, b: number) => fr >= a && fr < b;

  // Máy quay: trại cá (0) → toà án (-3840) → toà văn phòng (-1920) → trại cá.
  const keys: [number, number][] = [[0, 0], [at(4), 0], [at(4) + 15, -3840], [at(5), -3840], [at(5) + 15, -1920], [at(8), -1920], [at(8) + 15, 0]];
  let camX = 0;
  for (let k = 0; k < keys.length - 1; k++) { const [a, x0] = keys[k]!, [b, x1] = keys[k + 1]!; if (fr >= a) camX = interpolate(fr, [a, b], [x0, x1], { ...clamp, easing: (t) => t * t * (3 - 2 * t) }); }

  const fish = [0, 1, 2].map((i) => ({ x: 640 + ((fr * (1.6 + i * 0.5) + i * 230) % 560), y: GROUND + 110 + i * 70 }));
  const pellets = on(at(1, 0.5), at(3)) ? Array.from({ length: 14 }, (_, i) => ({ x: 1250 - ((fr * 6 + i * 37) % 260), y: GROUND - 230 + ((fr * 9 + i * 53) % 330) })) : [];
  const stud = interpolate(fr, [at(8, 0.15), at(8, 0.6)], [-200, 520], clamp);
  const books = { thin: pop(at(5, 0.45)), thick: pop(at(5, 0.72)) };
  const bars = { claim: interpolate(fr, [at(6, 0.12), at(6, 0.45)], [0, 1], clamp), real: interpolate(fr, [at(6, 0.62), at(6, 0.85)], [0, 1], clamp) };

  return (
    <AbsoluteFill style={{ background: '#87b7d6', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translateX(${camX}px)` }}>
        {[0, 1, 2].map((k) => <Img key={k} src={staticFile(`${EP}/bg.png`)} style={{ position: 'absolute', left: k * 1920, top: -210, width: 1920, height: 1097, transform: k === 1 ? 'scaleX(-1)' : undefined }} />)}
        <svg width={5760} height={1080} style={{ position: 'absolute' }}>
          <rect x={0} y={GROUND} width={5760} height={320} fill="#6b4a2e" />
          <rect x={0} y={GROUND} width={5760} height={14} fill="#4f8a3a" />
          {Array.from({ length: 60 }, (_, i) => <ellipse key={i} cx={(i * 397) % 5760} cy={GROUND + 60 + ((i * 131) % 230)} rx={10} ry={6} fill="#86664a" />)}
          {/* ao cá cắt ngang */}
          <path d={`M560 ${GROUND} L1260 ${GROUND} L1220 1030 L600 1030 Z`} fill="#2f7f8f" />
          <rect x={560} y={GROUND} width={700} height={10} fill="#7fc4cf" />
          {fish.map((p, i) => <g key={i} transform={`translate(${p.x} ${p.y})`}><ellipse rx={46} ry={16} fill="#3b4636" /><path d={`M40 0 L70 ${-14 + Math.sin(fr / 4 + i) * 6} L70 ${14 + Math.sin(fr / 4 + i) * 6} Z`} fill="#3b4636" /><line x1={-40} y1={4} x2={-66} y2={14} stroke="#3b4636" strokeWidth={3} /></g>)}
          {/* máy cho ăn */}
          <rect x={1300} y={GROUND - 200} width={14} height={200} fill="#5a4630" /><rect x={1370} y={GROUND - 200} width={14} height={200} fill="#5a4630" />
          <rect x={1270} y={GROUND - 330} width={150} height={140} rx={14} fill="#e9eef2" stroke="#9aa6b0" strokeWidth={5} />
          <rect x={1285} y={GROUND - 300} width={120} height={36} rx={6} fill={C.teal} /><text x={1345} y={GROUND - 273} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={24} fill="#fff">eFishery</text>
          {pellets.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={6} fill="#8a5a2c" />)}
          <Bag x={1460} label="SOFTBANK" drop={at(2, 0)} fr={fr} />
          <Bag x={1620} label="TEMASEK" drop={at(2, 0.22)} fr={fr} up={70} />
          <Bag x={1780} label="SEQUOIA" drop={at(2, 0.42)} fr={fr} />
          <g transform={`translate(${stud} ${GROUND})`} opacity={fr >= at(8, 0.15) ? 1 : 0}><Student fr={fr} walking={stud < 520} /></g>
          {/* toà văn phòng cắt ngang */}
          <rect x={2560} y={GROUND - 640} width={640} height={640} fill="#3c4653" />
          {[0, 1, 2, 3].map((k) => <rect key={k} x={2580} y={GROUND - 620 + k * 155} width={600} height={135} fill={k === 3 ? '#e8e2d2' : '#55606e'} />)}
          <rect x={2700} y={GROUND - 70} width={360} height={14} fill="#6b4a2e" /><rect x={2720} y={GROUND - 56} width={14} height={50} fill="#6b4a2e" /><rect x={3026} y={GROUND - 56} width={14} height={50} fill="#6b4a2e" />
          <g transform={`translate(2780 ${GROUND - 70}) scale(${books.thin})`}><rect x={-60} y={-40} width={120} height={40} fill="#ece4d0" stroke={C.teal} strokeWidth={8} /></g>
          <g transform={`translate(2980 ${GROUND - 70}) scale(${books.thick})`}><rect x={-60} y={-130} width={120} height={130} fill="#ece4d0" stroke={C.red} strokeWidth={8} /></g>
          {/* toà án */}
        </svg>
        <Img src={staticFile(`${EP}/court.png`)} style={{ position: 'absolute', left: 4800 - 466, top: GROUND - 456, width: 932 }} />
      </AbsoluteFill>

      {/* Biên lai: phim Bloomberg 2022 (dựng lại, có nguồn) */}
      {fr < at(2, 0.1) && (() => {
        const k = interpolate(fr, [at(0, 0.5), at(0, 0.5) + 10], [0, 1], clamp);
        return (
          <div style={{ position: 'absolute', left: interpolate(k, [0, 1], [410, 1270]), top: interpolate(k, [0, 1], [90, 40]), width: 1100, transform: `scale(${interpolate(k, [0, 1], [1, 0.55]) * pop(0)})`, transformOrigin: 'top left' }}>
            <div style={{ height: 520, borderRadius: 18, background: 'linear-gradient(135deg,#0d3b46,#081a20)', border: '4px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }}>
              <svg width={150} height={150}><circle cx={75} cy={75} r={72} fill={C.red} /><path d="M58 42 L112 75 L58 108 Z" fill="#fff" /></svg>
              <div style={{ position: 'absolute', left: 30, right: 30, bottom: 26, fontFamily: 'Georgia', fontSize: 42, color: '#fff' }}>"The Indonesian App That Can Grow More Fish"</div>
              <div style={{ position: 'absolute', left: 30, top: 22 }}><Chip t="BLOOMBERG ORIGINALS · OCT 2022" bg="#000" s={28} /></div>
            </div>
            <div style={{ marginTop: 14, display: 'flex', alignItems: 'baseline', gap: 16 }}>
              <div style={{ ...A({ s: 96, c: C.amber }), ...stroke }}>{Math.round(interpolate(fr, [5, at(0, 0.45)], [0, 2929086], clamp)).toLocaleString('en-US')}</div>
              <div style={{ ...A({ s: 44 }), ...stroke }}>views</div>
            </div>
          </div>
        );
      })()}

      {on(at(1, 0.05), at(2)) && <div style={{ position: 'absolute', left: 560, top: 330, transform: `rotate(-6deg) scale(${pop(at(1, 0.05))})` }}><Chip t="THE FUTURE OF FISH FARMING?" bg={C.amber} c="#111" s={54} /></div>}
      {on(at(2, 0.7), at(3)) && (
        <div style={{ position: 'absolute', left: 120, top: 120, transform: `scale(${pop(at(2, 0.7))})`, transformOrigin: 'left top' }}>
          <div style={{ ...A({ s: 40, c: C.amber }), ...stroke }}>valuation, 2023</div>
          <div style={{ ...A({ s: 130 }), ...stroke }}>${Math.round(interpolate(fr, [at(2, 0.7), at(2, 0.95)], [0, 1.33], clamp) * 100) / 100}B+</div>
          <div style={{ marginTop: 10 }}><Chip t="UNICORN" bg="#8e44ad" s={40} /></div>
        </div>
      )}

      {/* Từ cái này thành cái này */}
      {on(at(3), at(4)) && (
        <AbsoluteFill style={{ flexDirection: 'row' }}>
          <div style={{ flex: 1, background: '#1e6b4a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `translateX(${(1 - pop(at(3))) * -960}px)` }}>
            <div style={{ ...A({ s: 70, c: '#bff5d6' }) }}>2023</div><div style={{ ...A({ s: 150 }) }}>$1.3B</div><Chip t="UNICORN" bg="#8e44ad" s={48} />
          </div>
          <div style={{ flex: 1, background: '#3a0d0b', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `translateX(${(1 - pop(at(3, 0.5))) * 960}px)` }}>
            <div style={{ ...A({ s: 70, c: '#ffb3ad' }) }}>2026</div>
            <svg width={300} height={200}>{[0, 1, 2, 3, 4].map((k) => <rect key={k} x={20 + k * 60} y={10} width={18} height={180} fill="#9a9a9a" />)}<rect x={10} y={10} width={280} height={16} fill="#9a9a9a" /></svg>
            <div style={{ ...A({ s: 120, c: C.red }) }}>prison</div>
          </div>
        </AbsoluteFill>
      )}

      {/* Bản án và phúc thẩm */}
      {on(at(4), at(5)) && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center' }}>
          {fr >= at(4, 0.3) && <div style={{ display: 'inline-block', transform: `scale(${2.2 - 1.2 * pop(at(4, 0.3))})` }}>
            <div style={{ position: 'relative', ...A({ s: 170, c: fr >= at(4, 0.72) ? '#8a8a8a' : C.red }), ...stroke }}>9 years
              {fr >= at(4, 0.72) && <div style={{ position: 'absolute', left: 0, top: '48%', height: 18, background: C.red, width: `${interpolate(fr, [at(4, 0.72), at(4, 0.72) + 8], [0, 100], clamp)}%` }} />}</div>
            <Chip t="BANDUNG DISTRICT COURT · APR 2026" bg="#000" s={30} /></div>}
          {fr >= at(4, 0.8) && <div style={{ marginTop: 20, transform: `scale(${pop(at(4, 0.8))})` }}><div style={{ ...A({ s: 150, c: C.amber }), ...stroke }}>6 years</div><Chip t="ON APPEAL · HIGH COURT · JUL 2026" bg="#000" s={30} /></div>}
        </div>
      )}

      {/* Hai bộ sổ */}
      {on(at(5), at(6)) && <>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 90, textAlign: 'center', transform: `scale(${pop(at(5))})` }}><div style={{ ...A({ s: 96 }), ...stroke }}>2018 → 2024</div><Chip t="TWO SETS OF BOOKS" s={48} /></div>
        {fr >= at(5, 0.45) && <div style={{ position: 'absolute', left: 700, top: 560, transform: `scale(${books.thin})` }}><Chip t="FOR THE TEAM" bg={C.teal} s={38} /></div>}
        {fr >= at(5, 0.72) && <div style={{ position: 'absolute', left: 1010, top: 470, transform: `scale(${books.thick})` }}><Chip t="FOR INVESTORS" bg={C.red} s={38} /></div>}
      </>}

      {/* 752 so với 157 */}
      {on(at(6), at(7)) && (
        <AbsoluteFill style={{ background: 'rgba(10,12,16,0.82)' }}>
          <div style={{ position: 'absolute', top: 70, left: 0, right: 0, textAlign: 'center' }}><Chip t="SALES, JAN TO SEP 2024" bg="#000" s={40} /></div>
          {[{ v: 752, k: bars.claim, x: 520, c: C.cream, l: 'TOLD INVESTORS' }, { v: 157, k: bars.real, x: 1100, c: C.red, l: 'REAL (DRAFT PROBE)' }].map((b) => (
            <div key={b.l} style={{ position: 'absolute', left: b.x, bottom: 190, width: 300, textAlign: 'center', opacity: b.k > 0 ? 1 : 0 }}>
              <div style={{ ...A({ s: 100, c: b.c }) }}>${Math.round(b.v * b.k)}M</div>
              <div style={{ height: 600 * (b.v / 752) * b.k, background: b.c, borderRadius: 10, marginTop: 8 }} />
              <div style={{ marginTop: 14 }}><Chip t={b.l} bg="#222" s={30} /></div>
            </div>
          ))}
        </AbsoluteFill>
      )}

      {/* 600 triệu từ đâu ra */}
      {on(at(7), at(8)) && (
        <AbsoluteFill style={{ background: 'rgba(10,12,16,0.85)', alignItems: 'center', justifyContent: 'center' }}>
          <svg width={1920} height={1080} style={{ position: 'absolute' }}>{Array.from({ length: 26 }, (_, i) => <rect key={i} x={(i * 233) % 1920} y={((fr - at(7)) * (5 + (i % 4)) + i * 97) % 1080} width={120} height={56} rx={6} fill="#efe8d4" opacity={0.55} transform={`rotate(${(i * 37) % 60 - 30} ${(i * 233) % 1920} 540)`} />)}</svg>
          <div style={{ ...A({ s: 200, c: C.red }), ...stroke, transform: `scale(${pop(at(7))})` }}>$600M ?</div>
          {fr >= at(7, 0.5) && <div style={{ display: 'flex', gap: 20, marginTop: 30, transform: `scale(${pop(at(7, 0.5))})` }}>{['SOFTBANK', 'TEMASEK', 'SEQUOIA'].map((t) => <Chip key={t} t={t} bg="#fff" c="#111" s={40} />)}</div>}
          {fr >= at(7, 0.78) && <div style={{ marginTop: 24, transform: `rotate(-5deg) scale(${2 - pop(at(7, 0.78))})` }}><Chip t="HOW DID THEY MISS IT?" bg={C.red} s={56} /></div>}
        </AbsoluteFill>
      )}

      {fr >= at(8, 0.55) && <div style={{ position: 'absolute', left: 120, top: 120, transform: `scale(${pop(at(8, 0.55))})`, transformOrigin: 'left top' }}><Chip t="WEST JAVA, INDONESIA" bg="#000" s={40} /><div style={{ marginTop: 14 }}><Chip t="A STUDENT. A CATFISH POND." bg={C.amber} c="#111" s={44} /></div></div>}

      <div style={{ position: 'absolute', right: 40, bottom: 40, ...A({ s: 26, c: 'rgba(255,255,255,0.75)' }) }}>paper tigers</div>
      {mascot && <Mascot beats={beats} s={s} fr={fr} />}
      <Caption beats={beats} s={s} fr={fr} />

      {beats.map((b, i) => <Sequence key={i} from={f(s[i]!)}><Audio src={staticFile(b.vo)} /></Sequence>)}
      <Audio src={staticFile(`${EP}/music.mp3`)} volume={(x) => 0.13 * interpolate(x, [0, 20, f(total) - 30, f(total)], [0, 1, 1, 0], clamp)} />
      {[at(4), at(5), at(8)].map((t) => <Sequence key={t} from={t}><Audio src={staticFile(`${EP}/whoosh.mp3`)} volume={0.6} /></Sequence>)}
      {[at(2, 0) + 10, at(2, 0.22) + 10, at(2, 0.42) + 10].map((t) => <Sequence key={t} from={t}><Audio src={staticFile(`${EP}/coin.mp3`)} volume={0.35} /></Sequence>)}
      {[at(4, 0.3), at(4, 0.8)].map((t) => <Sequence key={t} from={t}><Audio src={staticFile(`${EP}/impact.mp3`)} volume={0.7} /></Sequence>)}
      {[at(5, 0.45), at(5, 0.72), at(6, 0.12), at(6, 0.62), at(7, 0.5)].map((t) => <Sequence key={t} from={t}><Audio src={staticFile(`${EP}/click.mp3`)} volume={0.6} /></Sequence>)}
    </AbsoluteFill>
  );
}
