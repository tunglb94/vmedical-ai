import { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, Img, interpolate, Sequence, spring, useCurrentFrame } from 'remotion';
import { asset } from './asset';
import type { CalculateMetadataFunction } from 'remotion';
import { useAudioData, visualizeAudio } from '@remotion/media-utils';
import { PaperTiger, type Mood } from './PaperTiger';
import { Watchman, type WatchMood } from './Watchman';
import { A, Bag, Chip, stroke, Student } from './EfisheryC1';

// Bộ máy Case 1 chạy theo dữ liệu cho kênh Paper Tigers: một thế giới cắt ngang (trại cá, văn phòng, toà án, khu tài chính),
// mascot hổ giấy dẫn chuyện, mỗi đoạn có danh sách "shots" phủ lên (chip, con số, biểu đồ, biên lai...).
// Số shot mỗi đoạn = "changes" trong beats.json, cổng scripts/qa-episode.py đếm số này.
const FPS = 30, GROUND = 760, TAIL = 2;
const C = { cream: '#f2ead8', red: '#e3261c', amber: '#e7b54a', teal: '#3fb7b0', green: '#2fbf6a', purple: '#8e44ad' };
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const f = (s: number) => Math.round(s * FPS);
const STATIONS: Record<string, number> = { farm: 0, office: -1920, court: -3840, bank: -5760 };
// Điểm cận cảnh của từng trạm (toạ độ thế giới): shot "zoom" cắt thẳng vào đây rồi đẩy máy chậm.
const FOCI: Record<string, [number, number][]> = {
  farm: [[900, 860], [1345, 600], [1620, 640], [760, 620]],
  office: [[2880, 690], [2880, 380], [2980, 620]],
  court: [[4800, 600], [4800, 430], [4620, 640]],
  bank: [[6300, 470], [6700, 560], [6130, 620]],
};

type Shot = Record<string, any> & { type: string; at?: number };
type Beat = { text: string; vo: string; dur: number; ch?: string; station?: string; mood?: Mood | WatchMood; point?: number; shots: Shot[]; sfx?: string; mascotOn?: boolean };
type Plan = { beats: Beat[]; gap?: number; world?: Record<string, number>; worldType?: string; mascot?: string; ambient?: string; mascotMode?: string; captions?: boolean };
export type Case1Props = { ep: string; gap?: number };

const timeline = (b: Beat[], gap: number) => { const s: number[] = []; let t = 0.2; for (const x of b) { s.push(t); t += x.dur + gap; } return { s, total: t + TAIL }; };
// Số khung của cả tập, dùng chung cho render và trình xem trước trên dashboard.
export const case1Frames = (beats: Beat[], gap = 0.1) => f(timeline(beats, gap).total);

export const case1Metadata: CalculateMetadataFunction<Case1Props> = async ({ props }) => {
  const p: Plan = await fetch(asset(`${props.ep}/plan.json`)).then((r) => r.json());
  return { durationInFrames: f(timeline(p.beats, props.gap ?? 0.1).total), fps: FPS, width: 1920, height: 1080 };
};

const money = (v: number) => Math.round(v).toLocaleString('en-US');

// ---------- lớp phủ ----------
function Overlay({ sh, t0, fr }: { sh: Shot; t0: number; fr: number }) {
  const lf = fr - t0;
  const pop = (d = 0) => spring({ frame: lf - d, fps: FPS, config: { damping: 13, stiffness: 170 } });
  const box = (children: React.ReactNode, style: React.CSSProperties = {}) => (
    <div style={{ position: 'absolute', left: 430, right: 40, top: 70, bottom: 170, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, ...style }}>{children}</div>
  );
  switch (sh.type) {
    case 'chip':
      return box(<div style={{ transform: `rotate(${sh.tilt ?? -4}deg) scale(${pop()})` }}><Chip t={sh.t} bg={sh.bg ?? C.amber} c={sh.c ?? '#111'} s={Math.min(sh.s ?? 60, Math.floor(2200 / Math.max(10, sh.t.length)))} /></div>, { justifyContent: 'flex-start', paddingTop: 40 });
    case 'big': {
      const k = interpolate(lf, [0, 24], [0, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 3 });
      const txt = typeof sh.count === 'number' ? `${sh.pre ?? ''}${money(sh.count * k)}${sh.suf ?? ''}` : sh.t;
      return box(<>
        {sh.over && <div style={{ ...A({ s: 46, c: C.amber }), ...stroke }}>{sh.over}</div>}
        <div style={{ ...A({ s: sh.s ?? 170, c: sh.c ?? '#fff' }), ...stroke, transform: `scale(${pop()})` }}>{txt}</div>
        {sh.sub && <div style={{ transform: `scale(${pop(6)})` }}><Chip t={sh.sub} bg={sh.bg ?? '#000'} s={36} /></div>}
      </>);
    }
    case 'chips':
      return box(<>
        {sh.title && <div style={{ ...A({ s: 70 }), ...stroke }}>{sh.title}</div>}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'center', maxWidth: 1300 }}>
          {sh.items.map((x: string, i: number) => <div key={x} style={{ transform: `scale(${pop(i * 5)})` }}><Chip t={x} bg={sh.bg ?? '#fff'} c={sh.c ?? '#111'} s={44} /></div>)}
        </div></>);
    case 'card':
      return box(
        <div style={{ width: 1100, transform: `scale(${pop()})`, background: sh.kind === 'video' ? 'linear-gradient(135deg,#0d3b46,#081a20)' : '#f4efe4', border: '4px solid #fff', borderRadius: 16, padding: 34, boxShadow: '0 20px 50px rgba(0,0,0,0.5)', position: 'relative' }}>
          <Chip t={sh.source} bg="#000" s={28} />
          <div style={{ fontFamily: 'Georgia', fontWeight: 700, fontSize: 56, lineHeight: 1.2, marginTop: 18, color: sh.kind === 'video' ? '#fff' : '#111' }}>
            {sh.title.split(' ').map((w: string, i: number) => {
              const hl = sh.hl && w.toLowerCase().replace(/[^a-z0-9$]/g, '').startsWith(sh.hl);
              const k = interpolate(lf, [14, 24], [0, 100], clamp);
              return <span key={i} style={hl ? { background: `linear-gradient(90deg,#ffd21f ${k}%,transparent ${k}%)`, color: '#111' } : {}}>{w} </span>;
            })}
          </div>
          {typeof sh.views === 'number' && <div style={{ marginTop: 14, ...A({ s: 70, c: C.amber }), ...stroke }}>{money(interpolate(lf, [0, 30], [0, sh.views], clamp))} views</div>}
        </div>);
    case 'bars': {
      const ka = interpolate(lf, [0, 18], [0, 1], clamp), kb = interpolate(lf, [sh.delay ?? 18, (sh.delay ?? 18) + 18], [0, 1], clamp);
      const mx = Math.max(sh.a, sh.b);
      return (
        <AbsoluteFill style={{ background: 'rgba(10,12,16,0.82)' }}>
          {sh.title && <div style={{ position: 'absolute', top: 60, left: 0, right: 0, textAlign: 'center' }}><Chip t={sh.title} bg="#000" s={40} /></div>}
          {[{ v: sh.a, k: ka, x: 640, c: C.cream, l: sh.la }, { v: sh.b, k: kb, x: 1180, c: C.red, l: sh.lb }].map((b) => (
            <div key={b.l} style={{ position: 'absolute', left: b.x, bottom: 180, width: 320, textAlign: 'center', opacity: b.k > 0 ? 1 : 0 }}>
              <div style={{ ...A({ s: 96, c: b.c }) }}>{sh.pre ?? '$'}{money(b.v * b.k)}{sh.unit ?? 'M'}</div>
              <div style={{ height: (560 * b.v / mx) * b.k, background: b.c, borderRadius: 10, marginTop: 8 }} />
              <div style={{ marginTop: 14 }}><Chip t={b.l} bg="#222" s={30} /></div>
            </div>
          ))}
        </AbsoluteFill>);
    }
    case 'split':
      return (
        <AbsoluteFill style={{ flexDirection: 'row' }}>
          {[sh.left, sh.right].map((p: any, i: number) => (
            <div key={i} style={{ flex: 1, background: i ? '#3a0d0b' : '#1e6b4a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, transform: `translateX(${(1 - pop(i * 10)) * (i ? 960 : -960)}px)` }}>
              <div style={{ ...A({ s: 64, c: i ? '#ffb3ad' : '#bff5d6' }) }}>{p.top}</div><div style={{ ...A({ s: 140, c: i ? C.red : '#fff' }) }}>{p.big}</div>{p.chip && <Chip t={p.chip} bg={i ? '#000' : C.purple} s={42} />}
            </div>))}
        </AbsoluteFill>);
    case 'verdict':
      return box(<>
        {sh.strike && <div style={{ position: 'relative', ...A({ s: 110, c: '#8a8a8a' }), ...stroke }}>{sh.strike}<div style={{ position: 'absolute', left: 0, top: '48%', height: 14, background: C.red, width: `${interpolate(lf, [0, 10], [0, 100], clamp)}%` }} /></div>}
        <div style={{ ...A({ s: 190, c: sh.c ?? C.red }), ...stroke, transform: `scale(${lf < (sh.strike ? 12 : 0) ? 0 : 2.2 - 1.2 * pop(sh.strike ? 12 : 0)})` }}>{sh.t}</div>
        {sh.sub && <Chip t={sh.sub} bg="#000" s={32} />}</>);
    case 'list':
      return box(<div style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'flex-start' }}>
        {sh.items.map((x: string, i: number) => <div key={x} style={{ display: 'flex', gap: 22, alignItems: 'center', opacity: pop(i * 8), transform: `translateX(${(1 - pop(i * 8)) * -60}px)` }}>
          <div style={{ ...A({ s: 90, c: C.red }), ...stroke }}>{sh.marks ? sh.marks[i] : `0${i + 1}`}</div><Chip t={x} bg="#fff" c="#111" s={46} /></div>)}
      </div>);
    case 'quote':
      return (<AbsoluteFill style={{ background: 'rgba(10,12,16,0.85)', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontFamily: 'Georgia', fontSize: 200, color: C.red, lineHeight: 0.5 }}>“</div>
        <div style={{ fontFamily: 'Georgia', fontStyle: 'italic', fontSize: 100, color: '#fff' }}>{sh.t.slice(0, Math.floor(interpolate(lf, [0, 20], [0, sh.t.length], clamp)))}</div>
        <div style={{ marginTop: 30 }}><Chip t={sh.src} bg="#000" s={30} /></div></AbsoluteFill>);
    case 'timeline':
      return box(<div style={{ display: 'flex', gap: 40, alignItems: 'flex-start' }}>
        {sh.points.map((p: string, i: number) => <div key={i} style={{ textAlign: 'center', width: 230, opacity: pop(i * 6), transform: `scale(${pop(i * 6)})` }}>
          <div style={{ ...A({ s: 54, c: i === sh.hot ? C.red : '#fff' }), ...stroke }}>{p}</div>
          <div style={{ width: 30, height: 30, borderRadius: 15, margin: '10px auto', background: i === sh.hot ? C.red : '#fff', boxShadow: i === sh.hot ? `0 0 ${20 + Math.sin(lf / 4) * 10}px ${C.red}` : 'none' }} />
          <Chip t={sh.labels[i]} bg={i === sh.hot ? C.red : '#000'} s={26} /></div>)}
      </div>);
    case 'grid': {
      const off = interpolate(lf, [10, 40], [0, sh.total - sh.real], clamp);
      return (<AbsoluteFill style={{ background: 'rgba(10,12,16,0.82)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 80 }}>
        <svg width={560} height={560}>{Array.from({ length: sh.total }, (_, i) => { const r = (i * 137) % sh.total, alive = r < sh.real || r >= sh.real + off;
          return <circle key={i} cx={14 + (i % 20) * 28} cy={14 + Math.floor(i / 20) * 28} r={10} fill={alive ? C.amber : '#2a2f35'} />; })}</svg>
        <div><div style={{ ...A({ s: 44, c: C.amber }) }}>{sh.title}</div><div style={{ ...A({ s: 90 }) }}>{sh.la}</div><div style={{ ...A({ s: 90, c: C.red }), opacity: lf > 30 ? 1 : 0 }}>{sh.lb}</div></div>
      </AbsoluteFill>);
    }
    case 'people': {
      const cut = Math.floor(interpolate(lf, [6, 40], [0, sh.cut], clamp));
      return (<AbsoluteFill style={{ background: 'rgba(10,12,16,0.82)', alignItems: 'center', justifyContent: 'center' }}>
        <svg width={1100} height={520}>{Array.from({ length: 100 }, (_, i) => { const x = 20 + (i % 20) * 54, y = 20 + Math.floor(i / 20) * 100, g = i >= 100 - cut;
          return <g key={i} fill={g ? '#30353b' : C.cream}><circle cx={x + 18} cy={y + 14} r={13} /><rect x={x + 4} y={y + 32} width={28} height={44} rx={10} /></g>; })}</svg>
        <Chip t={sh.t} bg={C.red} s={44} /></AbsoluteFill>);
    }
    case 'name':
      return (<div style={{ position: 'absolute', left: 430, bottom: 200, transform: `translateX(${(1 - pop()) * -300}px)`, opacity: pop() }}>
        <div style={{ background: '#000', padding: '14px 26px', borderLeft: `0 solid transparent`, borderRadius: 8 }}><div style={{ ...A({ s: 64 }) }}>{sh.name}</div><div style={{ fontFamily: 'Arial', fontWeight: 700, fontSize: 30, color: C.amber }}>{sh.role}</div></div></div>);
    case 'question':
      return (<AbsoluteFill style={{ background: 'rgba(10,12,16,0.8)', alignItems: 'center', justifyContent: 'center', paddingLeft: 380 }}>
        <div style={{ ...A({ s: sh.s ?? 150, c: C.red }), ...stroke, transform: `scale(${2 - pop()}) rotate(${Math.sin(lf / 3) * (lf < 10 ? 2 : 0)}deg)`, textAlign: 'center', maxWidth: 1500 }}>{sh.t}</div></AbsoluteFill>);
    case 'flow': {
      const n = sh.nodes.length;
      return (<AbsoluteFill style={{ background: 'rgba(10,12,16,0.82)' }}>
        <svg width={1920} height={1080} style={{ position: 'absolute' }}>{sh.nodes.map((_: string, i: number) => { const x = 700 + (i % 2) * 900, y = 260 + Math.floor(i / 2) * 420, k = interpolate(lf, [4 + i * 5, 14 + i * 5], [0, 1], clamp), t = (lf / 30 + i / n) % 1;
          return <g key={i}><line x1={1150} y1={480} x2={1150 + (x - 1150) * k} y2={480 + (y - 480) * k} stroke={C.amber} strokeWidth={6} strokeDasharray="16 10" />{k >= 1 && <circle cx={1150 + (x - 1150) * t} cy={480 + (y - 480) * t} r={11} fill="#fff" />}</g>; })}</svg>
        <div style={{ position: 'absolute', left: 1150 - 170, top: 480 - 60, transform: `scale(${pop()})` }}><Chip t={sh.center} bg={C.red} s={54} /></div>
        {sh.nodes.map((t: string, i: number) => <div key={t} style={{ position: 'absolute', left: 700 + (i % 2) * 900 - 160, top: 260 + Math.floor(i / 2) * 420 - 35, transform: `scale(${pop(6 + i * 5)})` }}><Chip t={t} bg={sh.grey ? '#4a4f57' : '#fff'} c={sh.grey ? '#ddd' : '#111'} s={40} /></div>)}
      </AbsoluteFill>);
    }
    default:
      return box(<div style={{ ...A({ s: 80, c: C.red }) }}>? {sh.type}</div>);
  }
}


type WorldProps = { ep: string; fr: number; seen: (k: string) => boolean; bi: number; W: Record<string, number>; camX: number };

function EfisheryWorld({ ep, fr, seen, bi, W }: WorldProps) {
  const fish = [0, 1, 2, 3].map((i) => ({ x: 640 + ((fr * (1.4 + i * 0.5) + i * 170) % 560), y: GROUND + 90 + i * 55 }));
  const feeding = seen('feederOn') && !seen('feederOff');
  const pellets = feeding ? Array.from({ length: 12 }, (_, i) => ({ x: 1250 - ((fr * 6 + i * 37) % 260), y: GROUND - 230 + ((fr * 9 + i * 53) % 330) })) : [];
  const studentOn = seen('student') && !seen('studentOff');
  return (
    <>
        {[0, 1, 2, 3].map((k) => <Img key={k} src={asset(`${ep}/bg.png`)} style={{ position: 'absolute', left: k * 1920, top: -210, width: 1920, height: 1097, transform: k % 2 ? 'scaleX(-1)' : undefined }} />)}
        <svg width={7680} height={1080} style={{ position: 'absolute' }}>
          <rect x={0} y={GROUND} width={7680} height={320} fill="#6b4a2e" /><rect x={0} y={GROUND} width={7680} height={14} fill="#4f8a3a" />
          {Array.from({ length: 80 }, (_, i) => <ellipse key={i} cx={(i * 397) % 7680} cy={GROUND + 60 + ((i * 131) % 230)} rx={10} ry={6} fill="#86664a" />)}
          <path d={`M560 ${GROUND} L1260 ${GROUND} L1220 1030 L600 1030 Z`} fill="#2f7f8f" /><rect x={560} y={GROUND} width={700} height={10 + Math.sin(fr / 8) * 3} fill="#7fc4cf" />
          {fish.map((p, i) => <g key={i} transform={`translate(${p.x} ${p.y})`}><ellipse rx={50} ry={17} fill="#3b4636" /><path d={`M44 0 L76 ${-15 + Math.sin(fr / 4 + i) * 6} L76 ${15 + Math.sin(fr / 4 + i) * 6} Z`} fill="#3b4636" /><line x1={-44} y1={4} x2={-72} y2={15} stroke="#3b4636" strokeWidth={3} /></g>)}
          <rect x={1300} y={GROUND - 200} width={14} height={200} fill="#5a4630" /><rect x={1370} y={GROUND - 200} width={14} height={200} fill="#5a4630" />
          <rect x={1270} y={GROUND - 330} width={150} height={140} rx={14} fill="#e9eef2" stroke="#9aa6b0" strokeWidth={5} />
          <rect x={1285} y={GROUND - 300} width={120} height={36} rx={6} fill={C.teal} /><text x={1345} y={GROUND - 273} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={24} fill="#fff">eFishery</text>
          {pellets.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={6} fill="#8a5a2c" />)}
          {seen('bags') && <><Bag x={1460} label="SOFTBANK" drop={-99} fr={fr} /><Bag x={1620} label="TEMASEK" drop={-99} fr={fr} up={70} /><Bag x={1780} label="SEQUOIA" drop={-99} fr={fr} /></>}
          <g transform={`translate(${studentOn ? 470 : -300} ${GROUND})`}><Student fr={fr} walking={false} /></g>
          {/* văn phòng */}
          <rect x={2560} y={GROUND - 640} width={640} height={640} fill="#3c4653" />
          {[0, 1, 2, 3].map((k) => <rect key={k} x={2580} y={GROUND - 620 + k * 155} width={600} height={135} fill={k === 3 ? (seen('night') ? '#c9b98c' : '#e8e2d2') : seen('night') ? '#2a313a' : '#55606e'} />)}
          <rect x={2700} y={GROUND - 70} width={360} height={14} fill="#6b4a2e" /><rect x={2720} y={GROUND - 56} width={14} height={50} fill="#6b4a2e" /><rect x={3026} y={GROUND - 56} width={14} height={50} fill="#6b4a2e" />
          {seen('books') && <><rect x={2720} y={GROUND - 110} width={120} height={40} fill="#ece4d0" stroke={C.teal} strokeWidth={8} /><rect x={2920} y={GROUND - 70 - Math.min(260, 130 + Math.max(0, bi - W.books!) * 12)} width={120} height={Math.min(260, 130 + Math.max(0, bi - W.books!) * 12)} fill="#ece4d0" stroke={C.red} strokeWidth={8} /></>}
          {/* khu tài chính */}
          {[[6020, 520], [6300, 640], [6600, 470], [6900, 580]].map(([x, hgt], k) => <g key={k}><rect x={x} y={GROUND - hgt!} width={220} height={hgt} fill={['#2f3f55', '#3d4f68', '#283548', '#34475f'][k]} />
            {Array.from({ length: Math.floor(hgt! / 60) }, (_, r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={x! + 24 + c * 64} y={GROUND - hgt! + 24 + r * 60} width={40} height={30} fill={(r + c + k + Math.floor(fr / 40)) % 5 ? '#f6e7a8' : '#53627a'} />))}</g>)}
        </svg>
        <Img src={asset(`${ep}/court.png`)} style={{ position: 'absolute', left: 4800 - 466, top: GROUND - 456, width: 932 }} />
    </>
  );
}

// Thế giới kênh Late Shift Logs, tập tàu đêm: thành phố trên mặt đất (y < 560), đường hầm cắt ngang bên dưới.
// Trạm: central (ga sáng đèn), tunnel (đường hầm, đèn tín hiệu), halden (ga bỏ hoang), depot (bãi tàu).
const TG = 560;
function TrainWorld({ ep, fr, seen, camX }: WorldProps) {
  const flick = seen('flicker') ? (Math.sin(fr * 1.3) * Math.sin(fr * 0.37) > 0.2 ? 1 : 0.25) : 1;
  const trainX = -camX + 330;
  const bob = Math.sin(fr * 0.9) * 2;
  const cars = [6, 7, 8];
  return (
    <>
      {[0, 1, 2, 3].map((k) => <Img key={k} src={asset(`${ep}/bg.png`)} style={{ position: 'absolute', left: k * 1920, top: TG - 960, width: 1920, height: 1097, transform: k % 2 ? 'scaleX(-1)' : undefined }} />)}
      <svg width={7680} height={1080} style={{ position: 'absolute' }}>
        <rect x={0} y={TG} width={7680} height={520} fill="#15141a" /><rect x={0} y={TG} width={7680} height={12} fill="#2b2f36" />
        {Array.from({ length: 90 }, (_, i) => <ellipse key={i} cx={(i * 389) % 7680} cy={TG + 30 + ((i * 97) % 120)} rx={9} ry={5} fill="#24222a" />)}
        <rect x={0} y={680} width={7680} height={280} fill="#26292f" />
        <rect x={0} y={936} width={7680} height={8} fill="#7c818a" /><rect x={0} y={950} width={7680} height={6} fill="#555a62" />
        {Array.from({ length: 160 }, (_, i) => <rect key={i} x={i * 48} y={944} width={26} height={10} fill="#3b3226" />)}
        {Array.from({ length: 26 }, (_, i) => <g key={i}><rect x={i * 300 + 40} y={712} width={50} height={10} fill="#3d4148" /><circle cx={i * 300 + 65} cy={726} r={9} fill={i >= 13 && i < 19 ? `rgba(255,214,140,${0.55 * flick})` : '#ffe2a8'} /></g>)}
        {/* ga Central */}
        <rect x={120} y={722} width={1700} height={150} fill="#d6dde3" /><rect x={120} y={856} width={1700} height={16} fill="#2f6f8f" />
        {Array.from({ length: 34 }, (_, i) => <rect key={i} x={120 + i * 50} y={722} width={2} height={134} fill="#b9c2ca" />)}
        <rect x={760} y={706} width={300} height={56} rx={6} fill="#1f4e79" /><text x={910} y={746} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={34} fill="#fff">CENTRAL</text>
        {/* đường hầm: đèn tín hiệu */}
        {[2300, 2900, 3500].map((x, k) => <g key={x}><rect x={x} y={760} width={30} height={70} rx={6} fill="#111" /><circle cx={x + 15} cy={780} r={9} fill={k === 1 ? '#e3261c' : '#33d17a'} /><circle cx={x + 15} cy={808} r={9} fill="#1d1f22" /></g>)}
        {/* ga Halden bỏ hoang */}
        <rect x={3960} y={722} width={1680} height={150} fill={`rgba(108,112,100,${0.55 + 0.45 * flick})`} />
        {Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${3990 + i * 75} ${740 + (i % 3) * 30} l18 22 l-10 14`} stroke="#3c3f37" strokeWidth={3} fill="none" />)}
        <g transform="rotate(-4 4800 734)"><rect x={4640} y={706} width={320} height={56} rx={4} fill="#4a3b2a" /><text x={4800} y={746} textAnchor="middle" fontFamily="Georgia" fontWeight={700} fontSize={32} fill="#d9cfb2">HALDEN ST</text></g>
        <circle cx={4420} cy={726} r={14} fill={`rgba(255,240,200,${0.9 * flick})`} />
        {seen('figure') && <g transform="translate(5560 900)"><rect x={-14} y={-150} width={28} height={150} rx={10} fill="#050506" /><circle cx={0} cy={-168} r={18} fill="#050506" />
          <g transform={`rotate(${-150 + Math.sin(fr / 5) * 25} 10 -140)`}><rect x={6} y={-144} width={10} height={70} rx={5} fill="#050506" /></g></g>}
        {/* bãi tàu */}
        <rect x={6200} y={TG - 140} width={600} height={140} fill="#2b2f36" /><circle cx={6500} cy={TG - 150} r={14} fill="#e3261c" />
        <rect x={5880} y={722} width={1700} height={150} fill="#c9d0d6" /><rect x={6500} y={706} width={300} height={56} rx={6} fill="#1f4e79" /><text x={6650} y={746} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={34} fill="#fff">HOWARD</text>
        {/* đoàn tàu đi theo máy quay, toa số 7 có thể tắt đèn */}
        <g transform={`translate(${trainX} ${bob})`}>
          {cars.map((n, k) => { const x = k * 390, dark = n === 7 && seen('car7dark') && !seen('car7lit');
            return <g key={n}><rect x={x} y={770} width={370} height={150} rx={16} fill="#c9ced6" /><rect x={x} y={860} width={370} height={14} fill="#2f6f8f" />
              {[0, 1, 2, 3].map((w) => <rect key={w} x={x + 22 + w * 88} y={790} width={66} height={50} rx={6} fill={dark ? '#0c0d10' : n === 7 && seen('car7on') ? '#ffd0c4' : '#f6e7a8'} />)}
              {n === 7 && seen('ghosts') && [0, 1, 2, 3].map((w) => <g key={`g${w}`} opacity={0.75 + Math.sin(fr / 9 + w) * 0.2}><circle cx={x + 55 + w * 88} cy={806} r={9} fill="#0a0b0e" /><rect x={x + 45 + w * 88} y={814} width={20} height={26} rx={6} fill="#0a0b0e" /></g>)}
              <text x={x + 340} y={905} textAnchor="end" fontFamily="Arial" fontWeight={900} fontSize={24} fill="#22303a">{n}</text>
              {[60, 300].map((wx) => <circle key={wx} cx={x + wx} cy={926} r={14} fill="#1b1d21" stroke="#555" strokeWidth={3} />)}</g>; })}
          <polygon points="1170,800 1210,820 1210,900 1170,920" fill="#c9ced6" /><circle cx={1202} cy={850} r={8} fill="#fff6d0" />
          <polygon points="1210,840 1700,770 1700,940 1210,860" fill="#fff6d0" opacity={0.2} />
        </g>
      </svg>
    </>
  );
}

const WORLDS: Record<string, { stations: Record<string, number>; foci: Record<string, [number, number][]>; sky: string; mascotTop: number; World: (p: WorldProps) => React.ReactElement }> = {
  efishery: { stations: STATIONS, foci: FOCI, sky: '#87b7d6', mascotTop: GROUND - 408, World: EfisheryWorld },
  train: {
    stations: { central: 0, tunnel: -1920, halden: -3840, depot: -5760 },
    foci: { central: [[910, 790], [1300, 840], [600, 840]], tunnel: [[2915, 795], [2600, 850]], halden: [[4800, 740], [5560, 800], [4420, 740]], depot: [[6500, 480], [6300, 520]] },
    sky: '#0b1220', mascotTop: TG - 430, World: TrainWorld,
  },
};

function Mascot({ beats, s, fr, gap, kind, top }: { beats: Beat[]; s: number[]; fr: number; gap: number; kind: string; top: number }) {
  const datas = beats.map((b) => useAudioData(asset(b.vo)));
  let i = 0;
  beats.forEach((_, k) => { if (fr >= f(s[k]!)) i = k; });
  const b = beats[i]!, local = fr - f(s[i]!), d = datas[i];
  const amp = d && local >= 0 && local < f(b.dur) ? visualizeAudio({ fps: FPS, frame: local, audioData: d, numberOfSamples: 16 }).slice(0, 5).reduce((x, y) => x + y, 0) : 0;
  void gap;
  const enter = spring({ frame: fr, fps: FPS, config: { damping: 12 } });
  const mouth = Math.min(1, amp * 9);
  return <div style={{ position: 'absolute', left: 20, top: top + (1 - enter) * 600 }}>{kind === 'watchman'
    ? <Watchman frame={fr} mouth={mouth} mood={(b.mood as WatchMood) ?? 'neutral'} pointAngle={b.point ?? -20} />
    : <PaperTiger frame={fr} mouth={mouth} mood={(b.mood as Mood) ?? 'neutral'} pointAngle={b.point ?? -20} />}</div>;
}

function Caption({ beats, s, fr, gap }: { beats: Beat[]; s: number[]; fr: number; gap: number }) {
  let chunk = '';
  beats.forEach((b, i) => {
    const st = f(s[i]!), len = f(b.dur);
    if (fr < st || fr >= st + len + f(gap)) return;
    const w = b.text.split(' '), g: string[] = [];
    for (let k = 0; k < w.length; k += 3) g.push(w.slice(k, k + 3).join(' '));
    const tot = g.reduce((n, x) => n + x.length, 0); let t = st;
    for (const x of g) { if (fr >= t) chunk = x; t += (x.length / tot) * len; }
  });
  if (!chunk) return null;
  return <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 56 }}><div style={{ ...A({ s: 72 }), ...stroke }}>{chunk}</div></AbsoluteFill>;
}

export function Case1Episode({ ep, gap = 0.1 }: Case1Props) {
  const fr = useCurrentFrame();
  const [h] = useState(() => delayRender('plan'));
  const [plan, setPlan] = useState<Plan | null>(null);
  useEffect(() => {
    Promise.all([fetch(asset(`${ep}/plan.json`)).then((r) => r.json()), new FontFace('Anton', `url(${asset('fonts/anton.woff2')})`).load().then((x) => document.fonts.add(x))])
      .then(([p]) => { setPlan(p); continueRender(h); });
  }, [ep, h]);
  if (!plan) return null;
  const B = plan.beats, W = plan.world ?? {};
  const { s, total } = timeline(B, gap);
  const T = f(total);
  let bi = 0;
  B.forEach((_, k) => { if (fr >= f(s[k]!)) bi = k; });
  const seen = (key: string) => W[key] !== undefined && bi >= W[key]!;

  // Máy quay trượt giữa các trạm, nửa giây mỗi lần chuyển.
  const WD = WORLDS[plan.worldType ?? 'efishery']!, first = Object.keys(WD.stations)[0]!;
  let camX = 0, prev = WD.stations[B[0]!.station ?? first]!;
  B.forEach((b, k) => { const x = WD.stations[b.station ?? first]!; const a = f(s[k]!); if (fr >= a) camX = interpolate(fr, [a, a + 15], [prev, x], { ...clamp, easing: (t) => t * t * (3 - 2 * t) }); prev = x; });


  // Shot đang chạy: chia đều thời lượng đoạn cho các shot, hoặc theo "at" (0..1).
  const b = B[bi]!, st = f(s[bi]!), len = f(b.dur);
  const shots = b.shots ?? [];
  let cur: Shot | undefined, t0 = st;
  shots.forEach((sh, k) => { const a = st + Math.round(len * (sh.at ?? k / shots.length)); if (fr >= a) { cur = sh; t0 = a; } });

  let zoomT = 'none';
  if (cur?.type === 'zoom') {
    const list = WD.foci[b.station ?? first]!, [fx, fy] = list[(cur.focus ?? 0) % list.length]!;
    const sc = 1.5 + interpolate(fr - t0, [0, 120], [0, 0.12], clamp);
    // Giữ khung trong thế giới: không để lộ mép dưới (cao 1080) hay mép trên.
    const oy = Math.min(0, Math.max(1080 - sc * 1080, 520 - sc * fy));
    zoomT = `translate(${1100 - sc * (fx + camX)}px, ${oy}px) scale(${sc})`;
  }

  return (
    <AbsoluteFill style={{ background: WD.sky, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: zoomT, transformOrigin: '0 0' }}>
      <AbsoluteFill style={{ transform: `translateX(${camX}px)` }}>
        <WD.World ep={ep} fr={fr} seen={seen} bi={bi} W={W} camX={camX} />
      </AbsoluteFill>
      </AbsoluteFill>

      {cur && cur.type !== 'zoom' && <Overlay key={`${bi}-${t0}`} sh={cur} t0={t0} fr={fr} />}
      {b.ch && fr < st + 30 && <div style={{ position: 'absolute', top: 40, left: 430, transform: `translateY(${(1 - spring({ frame: fr - st, fps: FPS, config: { damping: 14 } })) * -120}px)` }}><Chip t={b.ch} bg="#000" c="#fff" s={34} /></div>}
      <div style={{ position: 'absolute', right: 40, bottom: 40, ...A({ s: 26, c: 'rgba(255,255,255,0.75)' }) }}>{plan.mascot === 'watchman' ? 'late shift logs' : 'paper tigers'}</div>
      {(plan.mascotMode !== 'bookends' || b.mascotOn) && <Mascot beats={B} s={s} fr={fr} gap={gap} kind={plan.mascot ?? 'tiger'} top={WD.mascotTop} />}
      {plan.captions !== false && <Caption beats={B} s={s} fr={fr} gap={gap} />}

      {B.map((x, i) => <Sequence key={i} from={f(s[i]!)}><Audio src={asset(x.vo)} />
        {x.ch && i > 0 && <Audio src={asset(`${ep}/whoosh.mp3`)} volume={0.55} />}
        {(x.shots ?? []).slice(1).filter((sh) => sh.type !== 'zoom').map((sh, k) => <Sequence key={k} from={Math.round(f(x.dur) * (sh.at ?? (k + 1) / x.shots.length))}><Audio src={asset(`${ep}/${['verdict', 'question'].includes(sh.type) ? 'impact' : 'click'}.mp3`)} volume={0.45} /></Sequence>)}
      </Sequence>)}
      {plan.ambient && <Audio src={asset(`${ep}/${plan.ambient}`)} loop volume={0.16} />}
      <Audio src={asset(`${ep}/music.mp3`)} loop volume={(x) => 0.12 * interpolate(x, [0, 20, T - 45, T], [0, 1, 1, 0], clamp)} />
    </AbsoluteFill>
  );
}
