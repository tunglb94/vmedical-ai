import { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import type { CalculateMetadataFunction } from 'remotion';

// Một tập Paper Tigers dựng từ assets/<ep>/plan.json (scripts/build-episode.ts). Khuôn: docs/CASE-2-GIAI-THICH.md.
const FPS = 30;
const LEAD = 0.4;
const GAP = 0.15;
const TAIL = 3;
const C = { bg: '#0b0d10', cream: '#f2ead8', red: '#e3261c', amber: '#e7b54a', teal: '#3fb7b0', dim: '#8a8f98' };
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const f = (s: number) => Math.round(s * FPS);

type Scene = Record<string, any> & { type: string };
type Beat = { text: string; ch?: string; scene: Scene; vo: string; dur: number; img?: string; broll?: string[] };
type Plan = { title: string; beats: Beat[] };
export type EpisodeProps = { ep: string; music?: string[] };

const starts = (beats: Beat[]) => { const s: number[] = []; let t = LEAD; for (const b of beats) { s.push(t); t += b.dur + GAP; } return { s, total: t + TAIL }; };

export const episodeMetadata: CalculateMetadataFunction<EpisodeProps> = async ({ props }) => {
  const plan: Plan = await fetch(staticFile(`${props.ep}/plan.json`)).then((r) => r.json());
  return { durationInFrames: f(starts(plan.beats).total), fps: FPS, width: 1920, height: 1080 };
};

function usePlan(ep: string) {
  const [h] = useState(() => delayRender('plan + font'));
  const [plan, setPlan] = useState<Plan | null>(null);
  useEffect(() => {
    Promise.all([
      fetch(staticFile(`${ep}/plan.json`)).then((r) => r.json()),
      new FontFace('Anton', `url(${staticFile('fonts/anton.woff2')})`).load().then((x) => document.fonts.add(x)),
    ]).then(([p]) => { setPlan(p); continueRender(h); });
  }, [ep, h]);
  return plan;
}

// ---------- lớp sống: bụi trôi + nhiễu hạt, luôn chuyển động ----------
function Dust({ n = 60, mode = 'float' }: { n?: number; mode?: 'float' | 'sink' | 'dust' }) {
  const fr = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg width={1920} height={1080}>
        {Array.from({ length: n }, (_, i) => {
          const sx = (i * 977) % 1920, sy = (i * 541) % 1080, sp = 0.2 + (i % 7) * 0.08;
          const x = (sx + Math.sin(fr * 0.01 + i) * 30 + (mode === 'float' ? fr * sp * 0.3 : 0)) % 1920;
          const y = mode === 'sink' ? (sy + fr * sp * 2.2) % 1080 : (sy - fr * sp * 0.6 + 1080 * 4) % 1080;
          const r = mode === 'sink' ? 4 + (i % 3) * 2 : 1.2 + (i % 4) * 0.7;
          return <circle key={i} cx={x} cy={y} r={r} fill={mode === 'sink' ? '#7a5a2c' : C.cream} opacity={mode === 'sink' ? 0.8 : 0.12 + (i % 5) * 0.05} />;
        })}
      </svg>
    </AbsoluteFill>
  );
}

const Bg = () => {
  const fr = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${50 + Math.sin(fr / 90) * 8}% 40%, #1a2129, ${C.bg} 70%)` }}>
      <svg width={1920} height={1080} style={{ opacity: 0.06 }}>
        {Array.from({ length: 25 }, (_, i) => <line key={i} x1={i * 80 - (fr % 80)} y1={0} x2={i * 80 - (fr % 80)} y2={1080} stroke={C.cream} />)}
      </svg>
      <Dust n={40} />
    </AbsoluteFill>
  );
};

const Center = ({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) => (
  <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column', ...style }}>{children}</AbsoluteFill>
);
const Label = ({ t, color = C.amber, size = 34 }: { t: string; color?: string; size?: number }) => (
  <div style={{ fontFamily: 'Arial, sans-serif', fontWeight: 700, letterSpacing: 6, fontSize: size, color, textTransform: 'uppercase' }}>{t}</div>
);
const Big = ({ t, color = C.cream, size = 200 }: { t: string; color?: string; size?: number }) => (
  <div style={{ fontFamily: 'Anton', fontSize: size, color, lineHeight: 1.05, textShadow: '0 8px 30px rgba(0,0,0,0.6)' }}>{t}</div>
);
const money = (v: number) => Math.round(v).toLocaleString('en-US');
const useP = (dur: number) => { const fr = useCurrentFrame(); return { fr, p: fr / f(dur), pop: (at: number) => spring({ frame: fr - at, fps: FPS, config: { damping: 14, stiffness: 160 } }) }; };

// ---------- các loại cảnh ----------
function SImage({ s, img, dur }: { s: Scene; img?: string; dur: number }) {
  const { p, pop } = useP(dur);
  const scale = s.move === 'push' ? interpolate(p, [0, 1], [1.02, 1.14]) : 1.1;
  const tx = s.move === 'pan' ? interpolate(p, [0, 1], [-3, 3]) : s.move === 'drift' ? Math.sin(p * 3) * 1.5 : 0;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#000' }}>
      {img && <Img src={staticFile(img)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale}) translateX(${tx}%)` }} />}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.65))' }} />
      <Dust n={s.particles === 'sink' ? 45 : 50} mode={s.particles === 'sink' ? 'sink' : 'dust'} />
      {s.label && (
        <div style={{ position: 'absolute', left: 80, bottom: 90, transform: `translateX(${(1 - pop(12)) * -60}px)`, opacity: pop(12), display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ width: 8, height: 54, background: C.red }} />
          <Label t={s.label} color={C.cream} size={36} />
        </div>
      )}
    </AbsoluteFill>
  );
}

function SNumber({ s, dur }: { s: Scene; dur: number }) {
  const { fr, pop } = useP(dur);
  const v = s.hold ? s.value : interpolate(fr, [0, f(1.3)], [0, s.value], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
  return <Center><div style={{ opacity: pop(0) }}><Label t={s.label} /></div><Big t={`${s.prefix ?? ''}${money(v)}`} size={190} /><div style={{ width: interpolate(fr, [0, f(1)], [0, 900], clamp), height: 8, background: C.red, marginTop: 10 }} /></Center>;
}

function SShatter({ s, dur }: { s: Scene; dur: number }) {
  const { fr } = useP(dur);
  const cut = f(dur * 0.35);
  const k = interpolate(fr, [cut, cut + 18], [0, 1], clamp);
  const half = (side: number) => (
    <div style={{ position: 'absolute', clipPath: side < 0 ? 'inset(0 50% 0 0)' : 'inset(0 0 0 50%)', transform: `translate(${side * k * 260}px, ${k * 120}px) rotate(${side * k * 12}deg)`, opacity: 1 - k }}>
      <Big t={`$${money(s.from)}`} size={190} />
    </div>
  );
  return (
    <Center>
      <div style={{ position: 'relative', height: 220, display: 'flex', justifyContent: 'center', width: 1400 }}>{half(-1)}{half(1)}</div>
      <div style={{ opacity: interpolate(fr, [cut + 10, cut + 25], [0, 1], clamp), textAlign: 'center', marginTop: -200 }}>
        <Label t={s.label} color={C.teal} /><Big t={`$${money(s.to)}`} color={C.teal} size={190} />
      </div>
    </Center>
  );
}

function STimeline({ s, dur }: { s: Scene; dur: number }) {
  const { fr, pop } = useP(dur);
  const n = s.points.length, w = 1500, x0 = 210;
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080}>
        <line x1={x0} y1={540} x2={x0 + w * interpolate(fr, [0, f(1)], [0, 1], clamp)} y2={540} stroke={C.dim} strokeWidth={6} />
      </svg>
      {s.points.map((pt: string, i: number) => {
        const x = x0 + (w * i) / (n - 1), at = f(0.4 + i * Math.min(0.5, (dur - 1) / n)), hot = i === s.hot, sc = pop(at);
        const pulse = hot ? 1 + Math.sin(fr / 5) * 0.12 : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: x - 150, width: 300, top: 455, textAlign: 'center', opacity: sc, transform: `scale(${sc})` }}>
            <div style={{ fontFamily: 'Anton', fontSize: 52, color: hot ? C.red : C.cream }}>{pt}</div>
            <div style={{ width: 34, height: 34, borderRadius: 17, margin: '10px auto', background: hot ? C.red : C.cream, transform: `scale(${pulse})`, boxShadow: hot ? `0 0 30px ${C.red}` : 'none' }} />
            <div style={{ fontFamily: 'Arial', fontSize: 28, color: hot ? C.red : C.dim, fontWeight: 700 }}>{s.labels[i]}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
}

function SDonut({ s, dur }: { s: Scene; dur: number }) {
  const { fr } = useP(dur);
  const v = interpolate(fr, [0, f(1.4)], [0, s.value], clamp), R = 220, L = 2 * Math.PI * R;
  return (
    <Center style={{ flexDirection: 'row', gap: 120 }}>
      <svg width={560} height={560} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={280} cy={280} r={R} stroke="#2a3038" strokeWidth={70} fill="none" />
        <circle cx={280} cy={280} r={R} stroke={C.amber} strokeWidth={70} fill="none" strokeDasharray={`${(L * v) / 100} ${L}`} />
      </svg>
      <div style={{ width: 700 }}><Label t={s.label} /><Big t="70 TO 90%" size={150} /><div style={{ fontFamily: 'Georgia', fontSize: 34, color: C.dim, fontStyle: 'italic' }}>{s.note}</div></div>
    </Center>
  );
}

function SFlow({ s, dur }: { s: Scene; dur: number }) {
  const { fr, pop } = useP(dur);
  const n = s.nodes.length, cx = 960, cy = 560, R = 380;
  const pos = (i: number): [number, number] => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; return [cx + Math.cos(a) * R * 1.35, cy + Math.sin(a) * R * 0.8]; };
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080}>
        {s.nodes.map((_: string, i: number) => {
          const [x, y] = pos(i), k = interpolate(fr, [f(0.3 + i * 0.35), f(0.8 + i * 0.35)], [0, 1], clamp), t = (fr / 40 + i * 0.25) % 1;
          return <g key={i}><line x1={cx} y1={cy} x2={cx + (x - cx) * k} y2={cy + (y - cy) * k} stroke={C.amber} strokeWidth={5} strokeDasharray="14 10" />
            {k >= 1 && <circle cx={cx + (x - cx) * t} cy={cy + (y - cy) * t} r={10} fill={C.cream} />}</g>;
        })}
      </svg>
      <div style={{ position: 'absolute', left: cx - 170, top: cy - 70, width: 340, height: 140, borderRadius: 18, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(0)})` }}><Big t={s.center} size={70} /></div>
      {s.nodes.map((t: string, i: number) => { const [x, y] = pos(i); return (
        <div key={i} style={{ position: 'absolute', left: x - 170, top: y - 50, width: 340, height: 100, borderRadius: 14, border: `3px solid ${C.cream}`, background: '#141a20', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f(0.7 + i * 0.35))})` }}>
          <div style={{ fontFamily: 'Arial', fontWeight: 700, fontSize: 36, color: C.cream }}>{t}</div></div>); })}
    </AbsoluteFill>
  );
}

function SRound({ s, dur }: { s: Scene; dur: number }) {
  const { pop } = useP(dur);
  return (
    <Center>
      <div style={{ transform: `scale(${pop(0)})`, textAlign: 'center' }}>
        <Label t={`${s.year} · ${s.name}`} />
        <Big t={s.amount} size={260} color={C.cream} />
      </div>
      <div style={{ display: 'flex', gap: 22, marginTop: 20 }}>
        {(s.investors ?? []).map((x: string, i: number) => (
          <div key={x} style={{ padding: '14px 28px', border: `2px solid ${C.amber}`, borderRadius: 40, fontFamily: 'Arial', fontWeight: 700, fontSize: 32, color: C.amber, opacity: pop(f(0.5 + i * 0.3)), transform: `translateY(${(1 - pop(f(0.5 + i * 0.3))) * 40}px)` }}>{x}</div>
        ))}
      </div>
    </Center>
  );
}

function SCounter({ s, dur }: { s: Scene; dur: number }) {
  const { fr, pop } = useP(dur);
  return (
    <Center>
      <div style={{ width: 1100, height: 520, borderRadius: 20, background: 'linear-gradient(135deg,#1d3a3a,#0e1a1f)', border: '3px solid #2d4a4a', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.9 + 0.1 * pop(0)})`, position: 'relative' }}>
        <svg width={170} height={170}><circle cx={85} cy={85} r={80} fill="rgba(227,38,28,0.9)" /><path d="M68 50 L125 85 L68 120 Z" fill="#fff" /></svg>
        <div style={{ position: 'absolute', bottom: 24, left: 30, right: 30, fontFamily: 'Georgia', fontSize: 38, color: C.cream }}>{s.title}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 20, marginTop: 30 }}>
        <Big t={money(interpolate(fr, [f(0.5), f(2.5)], [0, s.value], clamp))} size={110} color={C.amber} /><Label t={s.label} color={C.cream} />
      </div>
      <div style={{ fontFamily: 'Arial', fontSize: 28, color: C.dim }}>{s.sub}</div>
    </Center>
  );
}

function SHeadline({ s, dur }: { s: Scene; dur: number }) {
  const { fr, pop } = useP(dur);
  const words = s.text.split(' '), shown = Math.floor(interpolate(fr, [f(0.2), f(1.6)], [0, words.length], clamp));
  const hl = interpolate(fr, [f(1.8), f(2.3)], [0, 100], clamp);
  return (
    <Center>
      <div style={{ width: 1400, padding: '60px 70px', background: '#f4efe4', borderRadius: 6, transform: `rotate(-1.2deg) scale(${pop(0)})`, boxShadow: '0 30px 80px rgba(0,0,0,0.6)' }}>
        <div style={{ fontFamily: 'Arial', fontSize: 26, color: '#666', letterSpacing: 4 }}>{s.source.toUpperCase()}</div>
        <div style={{ fontFamily: 'Georgia', fontWeight: 700, fontSize: 70, color: '#111', lineHeight: 1.2, marginTop: 20 }}>
          {words.slice(0, shown).map((w: string, i: number) => (
            <span key={i} style={w.toLowerCase().startsWith(s.hl) ? { background: `linear-gradient(90deg, #ffd21f ${hl}%, transparent ${hl}%)` } : {}}>{w} </span>
          ))}
        </div>
      </div>
    </Center>
  );
}

function SWord({ s, dur }: { s: Scene; dur: number }) {
  const { fr, pop } = useP(dur);
  const sh = fr < 8 ? Math.sin(fr * 3) * (8 - fr) : 0;
  return <Center><div style={{ transform: `scale(${2 - pop(0)}) translateX(${sh}px)` }}><Big t={s.text} size={240} color={s.text.includes('?') ? C.red : C.cream} /></div></Center>;
}

function SCash({ dur, s }: { s: Scene; dur: number }) {
  const { fr } = useP(dur);
  const vals = [100, 82, 66, 47, 30, 12];
  return (
    <Center>
      <Label t={s.label} />
      <svg width={1300} height={620}>
        {vals.map((v, i) => { const k = interpolate(fr, [f(0.2 + i * 0.25), f(0.6 + i * 0.25)], [0, 1], clamp); const h = v * 5.2 * k;
          return <rect key={i} x={70 + i * 200} y={580 - h} width={140} height={h} fill={v < 35 ? C.red : C.cream} rx={6} />; })}
        <line x1={0} y1={580} x2={1300} y2={580} stroke={C.dim} strokeWidth={4} />
      </svg>
      <div style={{ fontFamily: 'Arial', fontSize: 24, color: C.dim }}>Illustration, not actual figures</div>
    </Center>
  );
}

function Book({ x, w, h, label, color, glow }: { x: number; w: number; h: number; label: string; color: string; glow?: boolean }) {
  return (
    <div style={{ position: 'absolute', left: x, bottom: 240, width: 360, textAlign: 'center' }}>
      <div style={{ margin: '0 auto', width: w, height: h, background: `repeating-linear-gradient(0deg, #e9e1cf 0 6px, #cfc6b3 6px 8px)`, borderLeft: `26px solid ${color}`, borderRadius: 6, boxShadow: glow ? `0 0 60px ${color}` : '0 20px 40px rgba(0,0,0,0.5)' }} />
      <div style={{ marginTop: 26 }}><Label t={label} color={color} size={36} /></div>
    </div>
  );
}

function SLedgers({ s, dur }: { s: Scene; dur: number }) {
  const { fr, pop } = useP(dur);
  const split = s.stage === 1 ? interpolate(fr, [f(1), f(2)], [0, 1], clamp) : 1;
  const grow = s.stage === 3 ? interpolate(fr, [f(0.3), f(dur - 0.5)], [0, 1], clamp) : 0;
  const year = 2019 + Math.floor(grow * 5.99);
  return (
    <AbsoluteFill style={{ opacity: pop(0) }}>
      <Book x={960 - 180 - 300 * split} w={340} h={s.stage >= 2 ? 160 : 280} label={s.stage >= 2 ? 'Internal' : 'The books'} color={C.teal} />
      {split > 0 && <Book x={960 - 180 + 300 * split} w={340} h={280 + grow * 300 + (s.stage === 2 ? 160 : 0)} label="For investors" color={C.red} glow={s.stage >= 2} />}
      {s.stage === 3 && <div style={{ position: 'absolute', top: 120, width: '100%', textAlign: 'center' }}><Big t={String(year)} size={120} color={C.amber} /></div>}
    </AbsoluteFill>
  );
}

function SShells({ s, dur }: { s: Scene; dur: number }) {
  const { fr, pop } = useP(dur);
  const shells: [number, number][] = [[420, 260], [420, 820], [1500, 540]];
  const mag = s.magnify ? interpolate(fr, [f(1), f(dur - 0.5)], [300, 1600], clamp) : -500;
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080}>
        {shells.map(([x, y], i) => <g key={i}><line x1={960} y1={540} x2={x} y2={y} stroke={C.dim} strokeWidth={4} strokeDasharray="12 12" strokeDashoffset={-fr * 2} />
          <rect x={960 + (x - 960) * ((fr / 45 + i / 3) % 1) - 22} y={540 + (y - 540) * ((fr / 45 + i / 3) % 1) - 28} width={44} height={56} fill={C.cream} rx={4} /></g>)}
      </svg>
      <div style={{ position: 'absolute', left: 760, top: 470, width: 400, height: 140, borderRadius: 16, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(0)})` }}><Big t="eFishery" size={70} /></div>
      {shells.map(([x, y], i) => (
        <div key={i} style={{ position: 'absolute', left: x - 150, top: y - 55, width: 300, height: 110, borderRadius: 12, background: '#3a3f47', border: '3px dashed #6a707a', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f(0.4 + i * 0.3))})` }}>
          <div style={{ fontFamily: 'Arial', fontWeight: 700, fontSize: 32, color: '#c9ccd2' }}>SHELL CO.</div></div>
      ))}
      <div style={{ position: 'absolute', left: 80, bottom: 70, fontFamily: 'Arial', fontSize: 30, color: C.amber, letterSpacing: 4, fontWeight: 700 }}>FAKE INVOICES, REAL PAYMENTS</div>
      {s.magnify && <svg width={260} height={260} style={{ position: 'absolute', left: mag, top: 300 + Math.sin(fr / 12) * 60 }}><circle cx={110} cy={110} r={90} fill="rgba(63,183,176,0.12)" stroke={C.cream} strokeWidth={12} /><line x1={175} y1={175} x2={245} y2={245} stroke={C.cream} strokeWidth={20} strokeLinecap="round" /><path d="M75 112 L102 138 L148 86" stroke={C.teal} strokeWidth={12} fill="none" /></svg>}
    </AbsoluteFill>
  );
}

function SQuote({ s, dur }: { s: Scene; dur: number }) {
  const { fr } = useP(dur);
  const n = Math.floor(interpolate(fr, [f(0.2), f(1.4)], [0, s.text.length], clamp));
  return (
    <Center>
      <div style={{ fontFamily: 'Georgia', fontSize: 240, color: C.red, lineHeight: 0.6 }}>“</div>
      <div style={{ fontFamily: 'Georgia', fontStyle: 'italic', fontSize: 110, color: C.cream }}>{s.text.slice(0, n)}</div>
      <div style={{ marginTop: 40, opacity: interpolate(fr, [f(1.5), f(2)], [0, 1], clamp) }}><Label t={`— ${s.source}`} color={C.dim} size={30} /></div>
    </Center>
  );
}

function SBars({ s, dur }: { s: Scene; dur: number }) {
  const { fr } = useP(dur);
  const k = (at: number) => interpolate(fr, [f(at), f(at + 1)], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
  const H = 640, max = Math.max(s.a, s.b);
  const bar = (v: number, x: number, c: string, l: string, at: number) => (
    <div style={{ position: 'absolute', left: x, bottom: 170, width: 300, textAlign: 'center' }}>
      <Big t={`$${money(v * k(at))}${s.unit === '$M' ? 'M' : ''}`} size={90} color={c} />
      <div style={{ height: (H * v * k(at)) / max, background: c, borderRadius: 8, marginTop: 10 }} />
      <div style={{ marginTop: 20 }}><Label t={l} color={c} /></div>
    </div>
  );
  return <AbsoluteFill>{bar(s.a, 540, C.cream, s.la, 0.2)}{bar(s.b, 1080, C.red, s.lb, 1)}</AbsoluteFill>;
}

function SCoins({ s, dur }: { s: Scene; dur: number }) {
  const { fr, pop } = useP(dur);
  return (
    <Center>
      <div style={{ display: 'flex', gap: 50 }}>
        {Array.from({ length: s.total }, (_, i) => { const fake = i < s.fake, k = fake ? interpolate(fr, [f(1 + i * 0.25), f(1.5 + i * 0.25)], [0, 1], clamp) : 0;
          return <div key={i} style={{ width: 230, height: 230, borderRadius: 115, background: k > 0.5 ? '#ddd6c6' : 'radial-gradient(circle at 35% 30%, #ffe08a, #c8901f)', border: `8px solid ${k > 0.5 ? '#aaa' : '#8a5f10'}`, transform: `scale(${pop(i * 4) * (1 - k * 0.25)}) rotate(${k * 25}deg)`, opacity: 1 - k * 0.65, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Big t="$" size={120} color={k > 0.5 ? '#999' : '#6b4508'} /></div>; })}
      </div>
      <div style={{ marginTop: 60 }}><Label t="4 of every 5 sales dollars did not exist" color={C.cream} /></div>
    </Center>
  );
}

function SFlip({ s, dur }: { s: Scene; dur: number }) {
  const { fr } = useP(dur);
  const ang = interpolate(fr, [f(dur * 0.35), f(dur * 0.35) + 14], [0, 180], clamp), back = ang > 90;
  return (
    <Center>
      {s.label && <Label t={s.label} />}
      <div style={{ width: 1200, height: 380, borderRadius: 24, marginTop: 30, background: back ? '#3a0f0c' : '#0f2e1d', border: `6px solid ${back ? C.red : '#2fbf6a'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `perspective(1600px) rotateX(${back ? ang - 180 : ang}deg)` }}>
        <Big t={back ? s.to : s.from} size={200} color={back ? C.red : '#2fbf6a'} />
      </div>
    </Center>
  );
}

function SGrid({ s, dur }: { s: Scene; dur: number }) {
  const { fr } = useP(dur);
  const off = interpolate(fr, [f(1.2), f(Math.min(dur - 1, 5))], [0, s.total - s.real], clamp);
  return (
    <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 120 }}>
      <svg width={620} height={620}>{Array.from({ length: s.total }, (_, i) => { const rank = (i * 137) % s.total; const alive = rank < s.real || rank >= s.real + off;
        return <circle key={i} cx={15 + (i % 20) * 31} cy={15 + Math.floor(i / 20) * 31} r={11} fill={alive ? C.amber : '#262b31'} opacity={alive ? 1 : 0.6} />; })}</svg>
      <div><Label t="Feeders in use" /><Big t={s.la} size={90} color={C.cream} /><div style={{ opacity: interpolate(fr, [f(2), f(2.6)], [0, 1], clamp) }}><Big t={s.lb} size={90} color={C.red} /></div></div>
    </AbsoluteFill>
  );
}

function SChecks({ s, dur }: { s: Scene; dur: number }) {
  const { fr, pop } = useP(dur);
  const stamp = f(dur * 0.6);
  return (
    <Center>
      {s.items.map((t: string, i: number) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 30, margin: 16, opacity: pop(f(0.2 + i * 0.4)), width: 900 }}>
          <svg width={70} height={70}><rect width={70} height={70} rx={10} fill="#1d2b22" /><path d="M16 36 L30 50 L56 20" stroke="#2fbf6a" strokeWidth={9} fill="none" /></svg>
          <div style={{ fontFamily: 'Arial', fontWeight: 700, fontSize: 52, color: C.cream }}>{t}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', transform: `rotate(-12deg) scale(${2.2 - 1.2 * pop(stamp)})`, opacity: fr > stamp ? 1 : 0, border: `10px solid ${C.red}`, padding: '10px 40px', borderRadius: 14 }}><Big t="MISSED" size={150} color={C.red} /></div>
    </Center>
  );
}

function SPeople({ s, dur }: { s: Scene; dur: number }) {
  const { fr } = useP(dur);
  const cut = Math.floor(interpolate(fr, [f(0.8), f(Math.min(dur - 0.5, 4))], [0, s.cut], clamp));
  return (
    <Center>
      <svg width={1100} height={560}>{Array.from({ length: s.total }, (_, i) => { const x = 20 + (i % 20) * 54, y = 30 + Math.floor(i / 20) * 105, gone = i >= s.total - cut;
        return <g key={i} fill={gone ? '#2b3036' : C.cream}><circle cx={x + 18} cy={y + 14} r={13} /><rect x={x + 4} y={y + 32} width={28} height={44} rx={10} /></g>; })}</svg>
      <Label t={s.label} color={C.red} />
    </Center>
  );
}

function SList({ s, dur }: { s: Scene; dur: number }) {
  const { pop } = useP(dur);
  const step = Math.min(1.2, (dur - 0.5) / s.items.length);
  return (
    <Center style={{ alignItems: 'flex-start', paddingLeft: 300 }}>
      {s.items.map((t: string, i: number) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 36, margin: 22, opacity: pop(f(0.2 + i * step)), transform: `translateX(${(1 - pop(f(0.2 + i * step))) * -80}px)` }}>
          <Big t={`0${i + 1}`} size={110} color={C.red} /><div style={{ fontFamily: 'Georgia', fontSize: 64, color: C.cream }}>{t}</div>
        </div>
      ))}
    </Center>
  );
}

function SVerdict({ s, dur }: { s: Scene; dur: number }) {
  const { fr, pop } = useP(dur);
  const at = s.strike ? f(1.4) : f(0.3);
  const sh = fr > at && fr < at + 10 ? Math.sin(fr * 4) * (at + 10 - fr) * 2 : 0;
  return (
    <Center>
      {s.strike && <div style={{ position: 'relative', opacity: interpolate(fr, [at, at + 10], [1, 0.35], clamp) }}><Big t={s.strike} size={130} color={C.dim} />
        <div style={{ position: 'absolute', left: 0, top: '50%', height: 12, background: C.red, width: `${interpolate(fr, [f(0.5), f(1.1)], [0, 100], clamp)}%` }} /></div>}
      <div style={{ transform: `scale(${fr < at ? 0 : 2.4 - 1.4 * pop(at)}) translateX(${sh}px)` }}><Big t={s.big} size={300} color={C.red} /></div>
      <div style={{ fontFamily: 'Georgia', fontSize: 44, color: C.cream, opacity: interpolate(fr, [at + 15, at + 30], [0, 1], clamp) }}>{s.sub}</div>
    </Center>
  );
}

function STiger({ dur }: { dur: number }) {
  const { fr, p } = useP(dur);
  return (
    <Center>
      <Img src={staticFile('brand/tiger_cut.png')} style={{ height: 620, transform: `scale(${1 + p * 0.06})`, filter: `drop-shadow(0 0 ${30 + Math.sin(fr / 8) * 15}px rgba(227,38,28,0.7))` }} />
      <div style={{ opacity: interpolate(fr, [f(1.2), f(1.8)], [0, 1], clamp) }}><Big t="A PAPER TIGER" size={130} /></div>
    </Center>
  );
}

function SPie({ dur }: { dur: number }) {
  const { fr } = useP(dur);
  const out = interpolate(fr, [f(1), f(1.8)], [0, 70], clamp);
  return (
    <Center style={{ flexDirection: 'row', gap: 100 }}>
      <svg width={600} height={600} viewBox="-300 -300 600 600">
        <circle r={240} fill="#2a3038" />
        <path d={`M0 0 L240 0 A240 240 0 0 1 ${240 * Math.cos(0.9)} ${240 * Math.sin(0.9)} Z`} fill={C.amber} transform={`translate(${out * Math.cos(0.45)} ${out * Math.sin(0.45)})`} />
      </svg>
      <div style={{ width: 650 }}><Label t="Investors buy a slice" /><Big t="THE SLICE PRICE SETS THE WHOLE" size={96} /></div>
    </Center>
  );
}

function SMap({ s, dur }: { s: Scene; dur: number }) {
  const { fr, pop } = useP(dur);
  const P: Record<string, [number, number]> = { Beijing: [1180, 230], Manila: [1290, 560], Singapore: [930, 800], Jakarta: [990, 920] };
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080}>{s.points.map((k: string, i: number) => { const [x, y] = P[k]!; const r = 14 + Math.sin(fr / 6 + i) * 4;
        return <g key={k} opacity={pop(f(0.3 + i * 0.4))}><circle cx={x} cy={y} r={r * 3} fill={C.red} opacity={0.15} /><circle cx={x} cy={y} r={r} fill={C.red} /><text x={x + 40} y={y + 12} fill={C.cream} fontSize={40} fontFamily="Arial" fontWeight={700}>{k}</text></g>; })}</svg>
    </AbsoluteFill>
  );
}

function SEnd({ s, dur }: { s: Scene; dur: number }) {
  const { pop } = useP(dur);
  return (
    <Center>
      <Img src={staticFile('brand/tiger_cut.png')} style={{ height: 260, opacity: pop(0) }} />
      <div style={{ marginTop: 30, transform: `scale(${pop(f(0.4))})`, textAlign: 'center' }}><Label t="Next on Paper Tigers" color={C.red} /><Big t={s.next} size={96} /></div>
    </Center>
  );
}

// Cảnh chính chiếm phần đầu, cảnh phụ chia đều phần còn lại: đối thủ đổi cảnh khoảng 4,4 giây một lần.
function Shots({ b, len }: { b: Beat; len: number }) {
  const extra = b.broll ?? [];
  if (!extra.length) return <SceneView b={b} />;
  const main = Math.round(len / (extra.length + 1) * (b.scene.type === 'image' ? 1 : 1.3));
  const each = Math.ceil((len - main) / extra.length);
  return (
    <>
      <Sequence durationInFrames={main}><SceneView b={{ ...b, dur: main / FPS - GAP }} /></Sequence>
      {extra.map((img, k) => (
        <Sequence key={img} from={main + k * each} durationInFrames={each}>
          <SImage s={{ type: 'image', move: (['push', 'pan', 'drift'] as const)[k % 3] }} img={img} dur={each / FPS} />
        </Sequence>
      ))}
    </>
  );
}

function SceneView({ b }: { b: Beat }) {
  const s = b.scene, d = b.dur + GAP;
  const M: Record<string, React.ReactNode> = {
    image: <SImage s={s} img={b.img} dur={d} />, number: <SNumber s={s} dur={d} />, shatter: <SShatter s={s} dur={d} />, timeline: <STimeline s={s} dur={d} />,
    donut: <SDonut s={s} dur={d} />, flow: <SFlow s={s} dur={d} />, round: <SRound s={s} dur={d} />, counter: <SCounter s={s} dur={d} />, headline: <SHeadline s={s} dur={d} />,
    word: <SWord s={s} dur={d} />, cash: <SCash s={s} dur={d} />, ledgers: <SLedgers s={s} dur={d} />, shells: <SShells s={s} dur={d} />, quote: <SQuote s={s} dur={d} />,
    bars: <SBars s={s} dur={d} />, coins: <SCoins s={s} dur={d} />, flip: <SFlip s={s} dur={d} />, grid: <SGrid s={s} dur={d} />, checks: <SChecks s={s} dur={d} />,
    people: <SPeople s={s} dur={d} />, list: <SList s={s} dur={d} />, verdict: <SVerdict s={s} dur={d} />, tiger: <STiger dur={d} />, pie: <SPie dur={d} />,
    map: <SMap s={s} dur={d} />, end: <SEnd s={s} dur={d} />,
  };
  return <>{s.type !== 'image' && <Bg />}{M[s.type] ?? <Center><Big t={`? ${s.type}`} /></Center>}</>;
}

function Chapter({ t }: { t: string }) {
  const fr = useCurrentFrame();
  const o = interpolate(fr, [0, 10, 70, 85], [0, 1, 1, 0], clamp);
  return <div style={{ position: 'absolute', left: 60, top: 50, opacity: o, display: 'flex', gap: 16, alignItems: 'center' }}><div style={{ width: 14, height: 14, background: C.red }} /><Label t={t} color={C.cream} size={28} /></div>;
}

export function Episode({ ep, music = [] }: EpisodeProps) {
  const plan = usePlan(ep);
  const fr = useCurrentFrame();
  if (!plan) return null;
  const { s, total } = starts(plan.beats);
  const T = f(total);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {plan.beats.map((b, i) => {
        const from = i === 0 ? 0 : f(s[i]!), next = i + 1 < plan.beats.length ? f(s[i + 1]!) : T;
        const local = fr - from;
        const fade = interpolate(local, [0, 3], [0, 1], clamp);
        return (
          <Sequence key={i} from={from} durationInFrames={next - from}>
            <AbsoluteFill style={{ opacity: i === 0 ? 1 : fade }}><Shots b={b} len={next - from} /></AbsoluteFill>
            {b.ch && i > 0 && <Audio src={staticFile('sfx/whoosh.mp3')} volume={0.5} />}
            {b.ch && i > 0 && <Chapter t={b.ch} />}
            <Sequence from={i === 0 ? f(LEAD) : 0}><Audio src={staticFile(b.vo)} /></Sequence>
          </Sequence>
        );
      })}
      {music.map((m, i) => (
        <Sequence key={m} from={Math.floor((T * i) / music.length)} durationInFrames={Math.ceil(T / music.length)}>
          <Audio src={staticFile(m)} loop volume={(x) => 0.09 * interpolate(x, [0, 60], [0, 1], clamp)} />
        </Sequence>
      ))}
      <AbsoluteFill style={{ pointerEvents: 'none', opacity: interpolate(fr, [T - f(1.5), T], [0, 1], clamp), background: '#000' }} />
    </AbsoluteFill>
  );
}
