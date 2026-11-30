// Kênh 4 V Medical: video giải thích da liễu khổ dọc 1080×1920, mascot hoa hồng "Rose" dẫn chuyện.
// Đọc assets/<ep>/plan.json (scripts/vmed-script-to-beats.py → tts-vieneu.py → build-episode.ts).
// Hình: ảnh 3D đất sét sinh tại máy (scripts/gen-vmed-images.py), phân cảnh trong episodes/<ep>/scenes.json.
// Mọi chữ nằm trong vùng an toàn SAFE (CASE-4 mục 2); prop `safe` vẽ khung để soát.
import { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, CalculateMetadataFunction, continueRender, delayRender, Easing, Img, interpolate, Sequence, spring, useCurrentFrame } from 'remotion';
import { useAudioData, visualizeAudio } from '@remotion/media-utils';
import { asset } from './asset';

const FPS = 30;
export const SAFE = { x: 60, y: 180, w: 900, h: 1420 };
const STAGE_H = 1350; // ảnh chiếm phần trên, dưới là dải kem cho phụ đề và mascot
const C = { rose: '#C8203A', deep: '#7E1426', cream: '#FFF6EF', peach: '#FBE3D6', ink: '#2A1A1E', inkSoft: '#5A4046', mint: '#2F8F6B' };
const FONT = '"Be Vietnam Pro", sans-serif';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const easeIO = Easing.bezier(0.45, 0, 0.25, 1);

type Shot = { type: string; text?: string };
type Beat = { text: string; sub?: string; dur: number; pause: number; vo: string; seg?: number; pose?: string; visual?: string; shots?: Shot[] };
type Move = [number, number, number][]; // [tâm x, tâm y (0..1 theo ảnh), độ phóng] đầu và cuối cảnh
type Scene = {
  beat: number; at?: number; img?: string; bg?: string; prop?: string; cross?: boolean; road?: string; truck?: string;
  move?: Move; rays?: boolean; mascot?: boolean; flip?: boolean;
  headline?: string; strike?: { text: string; at: number }[]; spectrum?: boolean; formula?: boolean; disclaimer?: boolean;
  depth?: boolean; depthArrows?: { label: string; len: number; at: number; color?: string }[];
  donut?: { label: string; value: number; color: string }[]; bars?: { items: { label: string; value: number; color?: string; at?: number }[]; unit: string; title?: string };
  dim?: boolean; compare?: { yes: { title: string; items: string[] }; no: { title: string; items: string[] } }; promise?: { text: string; at: number; icon: string }[]; stat?: { value: number; unit: string; line: string }; tag?: { icon?: string; text: string; tone?: string }; counter?: { to: number; unit: string };
};
type Plan = { beats: Beat[]; scenes?: Scene[] };
export type VMedProps = { ep: string; safe?: boolean };

const f = (s: number) => Math.round(s * FPS);
const starts = (b: Beat[]) => b.reduce<number[]>((a, x, i) => [...a, i ? a[i - 1]! + b[i - 1]!.dur + b[i - 1]!.pause : 0], []);

export const vmedMetadata: CalculateMetadataFunction<VMedProps> = async ({ props }) => {
  const p: Plan = await fetch(asset(`${props.ep}/plan.json`)).then((r) => r.json());
  const last = p.beats.at(-1)!;
  return { durationInFrames: f(starts(p.beats).at(-1)! + last.dur + last.pause + 0.5), fps: FPS, width: 1080, height: 1920 };
};

// Icon Lucide (ISC), nét 2, bo tròn: assets/vmed/icons.
const ICON: Record<string, string[]> = {
  x: ['M18 6 6 18', 'm6 6 12 12'],
  check: ['M20 6 9 17l-5-5'],
  clock: ['M12 6v6l4 2'],
  'circle-help': ['M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3', 'M12 17h.01'],
  sun: ['M12 2v2', 'M12 20v2', 'm4.93 4.93 1.41 1.41', 'm17.66 17.66 1.41 1.41', 'M2 12h2', 'M20 12h2', 'm6.34 17.66-1.41 1.41', 'm19.07 4.93-1.41 1.41'],
};
function Icon({ name, size, color, draw = 1, width = 2 }: { name: string; size: number; color: string; draw?: number; width?: number }) {
  const ring = name === 'clock' || name === 'circle-help';
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      {ring && <circle cx={12} cy={12} r={10} />}
      {name === 'sun' && <circle cx={12} cy={12} r={4} />}
      {ICON[name]!.map((d, i) => <path key={i} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />)}
    </svg>
  );
}

// Ảnh phủ kín sân khấu, máy quay đi từ move[0] tới move[1] theo tiến độ cảnh.
function Stage({ src, move, p, flip }: { src: string; move?: Move; p: number; flip?: boolean }) {
  const [a, b] = move ?? [[0.5, 0.5, 1.04], [0.5, 0.5, 1.1]];
  const k = easeIO(Math.min(1, p));
  const cx = a![0] + (b![0] - a![0]) * k, cy = a![1] + (b![1] - a![1]) * k, z = a![2] + (b![2] - a![2]) * k;
  return (
    <AbsoluteFill style={{ height: STAGE_H, overflow: 'hidden', transform: flip ? 'scaleX(-1)' : undefined }}>
      <Img src={src} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', transformOrigin: `${cx * 100}% ${cy * 100}%`, transform: `scale(${z}) translate(${(0.5 - cx) * 100 * (1 - 1 / z)}%, ${(0.5 - cy) * 100 * (1 - 1 / z)}%)` }} />
    </AbsoluteFill>
  );
}

// Tia nắng xiên và bụi lơ lửng: thứ tự chuyển động trong cảnh (luật Case 2).
function Rays({ fr }: { fr: number }) {
  const dust = Array.from({ length: 26 }, (_, i) => {
    const r = (n: number) => (Math.sin(i * 127.1 + n * 311.7) * 43758.5453) % 1;
    const x = (Math.abs(r(1)) * 1080 + fr * (0.6 + Math.abs(r(2)))) % 1080;
    const y = (Math.abs(r(3)) * STAGE_H - fr * (0.4 + Math.abs(r(4)) * 0.6) + STAGE_H * 4) % STAGE_H;
    return <circle key={i} cx={x} cy={y} r={2 + Math.abs(r(5)) * 4} fill="#fff" opacity={0.35 + 0.4 * Math.abs(Math.sin(fr / 20 + i))} />;
  });
  return (
    <svg width={1080} height={STAGE_H} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
      <defs>
        <linearGradient id="ray" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE9B8" stopOpacity="0.75" /><stop offset="1" stopColor="#FFE9B8" stopOpacity="0" /></linearGradient>
        <filter id="soft"><feGaussianBlur stdDeviation="18" /></filter>
      </defs>
      {[0, 1, 2, 3].map((i) => {
        const sway = Math.sin(fr / 40 + i * 1.7) * 30;
        const x = -200 + i * 170 + sway;
        return <polygon key={i} points={`${x},0 ${x + 90},0 ${x + 760},${STAGE_H} ${x + 520},${STAGE_H}`} fill="url(#ray)" filter="url(#soft)" opacity={0.55 + 0.2 * Math.sin(fr / 25 + i)} />;
      })}
      {dust}
    </svg>
  );
}

// Nền đường đứng yên phóng chậm, xe tải chạy ngang qua khung (ảnh đường có phối cảnh nên không cuộn được).
function Road({ road, truck, fr, t }: { road: string; truck: string; fr: number; t: number }) {
  const x = interpolate(t, [0, 1.8], [-560, 420], { ...clamp, easing: Easing.bezier(0.3, 0, 0.4, 1) });
  return (
    <AbsoluteFill style={{ height: STAGE_H, overflow: 'hidden', background: C.peach }}>
      <Img src={road} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.05 + t * 0.03})` }} />
      <Img src={truck} style={{ position: 'absolute', left: x, top: 880 + Math.abs(Math.sin(fr / 2.6)) * -5, width: 620, filter: 'drop-shadow(0 24px 18px rgba(60,40,20,0.35))' }} />
    </AbsoluteFill>
  );
}

// Món đồ nổi lên giữa nền mờ, rồi gạch chéo đỏ.
function PropCross({ bg, prop, t, cross }: { bg: string; prop: string; t: number; cross?: boolean }) {
  const pop = spring({ frame: f(t), fps: FPS, config: { damping: 12, stiffness: 150 } });
  const draw = interpolate(t, [0.12, 0.34], [0, 1], { ...clamp, easing: easeOut });
  return (
    <AbsoluteFill style={{ height: STAGE_H, overflow: 'hidden' }}>
      <Img src={bg} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(28px) saturate(0.8)', transform: 'scale(1.15)' }} />
      <AbsoluteFill style={{ background: `${C.cream}99` }} />
      <div style={{ position: 'absolute', left: 190, top: 380, width: 700, height: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * pop})`, opacity: pop }}>
        <Img src={prop} style={{ maxWidth: 640, maxHeight: 640, filter: 'drop-shadow(0 30px 40px rgba(90,40,30,0.25))' }} />
        {cross && <div style={{ position: 'absolute', filter: 'drop-shadow(0 0 6px #fff) drop-shadow(0 10px 16px rgba(120,20,30,0.35))' }}><Icon name="x" size={520} color={C.rose} width={3.4} draw={draw} /></div>}
      </div>
    </AbsoluteFill>
  );
}

function Tag({ icon, text, tone, t }: { icon?: string; text: string; tone?: string; t: number }) {
  const s = spring({ frame: f(t - 0.15), fps: FPS, config: { damping: 14, stiffness: 180 } });
  const color = tone === 'warn' ? C.rose : icon === 'check' ? C.mint : C.ink;
  return (
    <div style={{ position: 'absolute', left: SAFE.x + 20, top: 1080, display: 'flex', alignItems: 'center', gap: 16, padding: '18px 28px', borderRadius: 999, background: '#fffffff0', boxShadow: '0 12px 30px rgba(80,30,30,0.18)', fontFamily: FONT, fontWeight: 700, fontSize: 44, color, transform: `translateY(${(1 - s) * 40}px)`, opacity: s }}>
      {icon && <Icon name={icon} size={48} color={color} width={2.4} draw={Math.min(1, s * 1.2)} />}
      {text}
    </div>
  );
}

function Counter({ to, unit, t }: { to: number; unit: string; t: number }) {
  const n = Math.round(interpolate(t, [0.2, 1.8], [1, to], { ...clamp, easing: easeOut }));
  return (
    <div style={{ position: 'absolute', left: SAFE.x + 20, top: 930, fontFamily: FONT, color: '#fff', textShadow: '0 6px 24px rgba(40,10,10,0.55)', lineHeight: 0.9 }}>
      <span style={{ fontWeight: 800, fontSize: 200, fontVariantNumeric: 'tabular-nums' }}>{n}</span>
      <span style={{ fontWeight: 700, fontSize: 64, marginLeft: 16 }}>{unit}</span>
    </div>
  );
}

// Tiêu đề lớn chỉ đứng 3,5 giây đầu đoạn, sau đó nhường khung cho hình.
// Nhãn bị gạch lần lượt đúng lúc lời đọc nhắc tới (giây tính từ đầu cảnh).
function Strikes({ items, t }: { items: { text: string; at: number }[]; t: number }) {
  return (
    <div style={{ position: 'absolute', left: SAFE.x + 20, top: 860, display: 'flex', gap: 22 }}>
      {items.map((x, i) => {
        const s = spring({ frame: f(t - i * 0.12), fps: FPS, config: { damping: 14, stiffness: 180 } });
        const cut = interpolate(t, [x.at, x.at + 0.22], [0, 1], { ...clamp, easing: easeOut });
        return (
          <div key={i} style={{ position: 'relative', padding: '20px 34px', borderRadius: 999, background: '#fffffff0', boxShadow: '0 12px 30px rgba(80,30,30,0.18)', fontFamily: FONT, fontWeight: 800, fontSize: 56, color: cut > 0.5 ? C.inkSoft : C.ink, opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
            {x.text}
            <div style={{ position: 'absolute', left: 22, right: 22, top: '50%', height: 8, borderRadius: 4, background: C.rose, transformOrigin: 'left', transform: `scaleX(${cut})` }} />
          </div>
        );
      })}
    </div>
  );
}

// Lời hứa của video: từng dòng bật ra lúc lời đọc nhắc tới.
function Promise3({ items, t }: { items: { text: string; at: number; icon: string }[]; t: number }) {
  return (
    <AbsoluteFill style={{ height: STAGE_H, justifyContent: 'center', padding: `0 ${SAFE.x + 30}px`, gap: 30 }}>
      {items.map((x, i) => {
        const s = spring({ frame: f(t - x.at), fps: FPS, config: { damping: 14, stiffness: 170 } });
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 26, fontFamily: FONT, fontWeight: 800, fontSize: 58, lineHeight: 1.1, color: C.ink, opacity: s, transform: `translateX(${(1 - s) * -60}px)` }}>
            <div style={{ flex: 'none', width: 104, height: 104, borderRadius: 28, background: '#fff', boxShadow: '0 10px 26px rgba(80,30,30,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={x.icon} size={60} color={C.rose} width={2.2} draw={s} /></div>
            {x.text}
          </div>
        );
      })}
    </AbsoluteFill>
  );
}

// Một con số lớn đếm lên + một dòng bối cảnh.
function Stat({ value, unit, line, t }: { value: number; unit: string; line: string; t: number }) {
  // Số lẻ theo giá trị đích, dấu chấm phân cách nghìn, và co chữ lại khi số dài kẻo tràn khung.
  const d = Math.min(1, (String(value).split('.')[1] ?? '').length);
  // Đếm nhanh (0,15–0,75 s): cảnh stat chỉ dài 1,5–2,5 s, đếm chậm thì phần lớn thời gian màn hình hiện số SAI
  // trong khi Rose đang đọc số đúng (lỗi thấy qua ảnh lưới ep06, 30/11/2026).
  const txt = interpolate(t, [0.15, 0.75], [0, value], { ...clamp, easing: easeOut })
    .toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });
  const size = txt.length > 5 ? 200 : txt.length > 3 ? 260 : 330;
  const o = interpolate(t, [0, 0.3], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ height: STAGE_H, alignItems: 'center', justifyContent: 'center', fontFamily: FONT, opacity: o }}>
      <div style={{ fontWeight: 800, fontSize: size, lineHeight: 0.9, color: C.rose, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums' }}>{txt}<span style={{ fontSize: size * 0.52 }}>{unit}</span></div>
      <div style={{ marginTop: 30, width: 760, textAlign: 'center', fontWeight: 700, fontSize: 48, lineHeight: 1.2, color: C.ink, textWrap: 'balance' }}>{line}</div>
    </AbsoluteFill>
  );
}

// Dải quang phổ ánh nắng: UVB, UVA, ánh sáng nhìn thấy, hồng ngoại; vùng UV phóng to dần.
function Spectrum({ t }: { t: number }) {
  const k = interpolate(t, [0.2, 1.4], [0, 1], { ...clamp, easing: easeOut });
  const zoom = interpolate(t, [2.2, 3.4], [0, 1], { ...clamp, easing: easeIO });
  const bands = [
    { name: 'UVB', w: 0.08, c: '#6B3FA0' }, { name: 'UVA', w: 0.16, c: '#8E5BD0' },
    { name: 'Nhìn thấy', w: 0.36, c: 'linear-gradient(90deg,#5B6CFF,#3FB4E8,#4CC26B,#F2D23C,#F28C28,#E0393E)' }, { name: 'Hồng ngoại', w: 0.4, c: 'linear-gradient(90deg,#B3262E,#5A1418)' },
  ];
  const W = 900 * (1 + zoom * 2.4);
  return (
    <AbsoluteFill style={{ height: STAGE_H, justifyContent: 'center', fontFamily: FONT }}>
      <div style={{ position: 'absolute', left: SAFE.x, top: 560, width: 900, height: 260, overflow: 'hidden', borderRadius: 26, boxShadow: '0 20px 40px rgba(60,20,30,0.18)' }}>
        <div style={{ display: 'flex', width: W, height: '100%', clipPath: `inset(0 ${(1 - k) * 100}% 0 0)` }}>
          {bands.map((b) => (
            <div key={b.name} style={{ width: W * b.w, background: b.c, display: 'flex', alignItems: 'flex-end', padding: 18, boxSizing: 'border-box', color: '#fff', fontWeight: 800, fontSize: 34, whiteSpace: 'nowrap' }}>{b.name}</div>
          ))}
        </div>
      </div>
      <div style={{ position: 'absolute', left: SAFE.x, top: 850, width: 900, display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: 28, color: C.inkSoft, opacity: k * (1 - zoom) }}>
        <span>280 nm</span><span>400 nm</span><span>700 nm</span><span>bước sóng dài hơn →</span>
      </div>
      <div style={{ position: 'absolute', left: SAFE.x, top: 850, width: 900, display: 'flex', fontWeight: 700, fontSize: 32, color: C.ink, opacity: zoom }}>
        <span style={{ width: 290 }}>UVB 280–320 nm</span><span>UVA 320–400 nm</span>
      </div>
    </AbsoluteFill>
  );
}

// Biểu đồ tròn hai phần (UVA 95 % / UVB 5 %).
function Donut({ parts, t }: { parts: { label: string; value: number; color: string }[]; t: number }) {
  const k = interpolate(t, [0.1, 1.2], [0, 1], { ...clamp, easing: easeOut });
  const R = 230, L = 2 * Math.PI * R;
  let acc = 0;
  return (
    <AbsoluteFill style={{ height: STAGE_H, alignItems: 'center', justifyContent: 'center', fontFamily: FONT }}>
      <svg width={620} height={620} viewBox="-310 -310 620 620" style={{ transform: 'rotate(-90deg)' }}>
        <circle r={R} fill="none" stroke="#F3D9CF" strokeWidth={90} />
        {parts.map((p) => { const len = (p.value / 100) * L * k; const el = <circle key={p.label} r={R} fill="none" stroke={p.color} strokeWidth={90} strokeDasharray={`${len} ${L}`} strokeDashoffset={-acc} />; acc += (p.value / 100) * L * k; return el; })}
      </svg>
      <div style={{ position: 'absolute', top: STAGE_H / 2 - 120, textAlign: 'center' }}>
        {parts.map((p) => <div key={p.label} style={{ fontWeight: 800, fontSize: 64, lineHeight: 1.15, color: p.color }}>{Math.round(p.value * k)}% <span style={{ fontSize: 44, color: C.ink }}>{p.label}</span></div>)}
      </div>
    </AbsoluteFill>
  );
}

// Công thức năng lượng photon và ba sóng có bước sóng khác nhau chạy ngang.
function Formula({ t, fr }: { t: number; fr: number }) {
  const a = interpolate(t, [0, 0.4], [0, 1], clamp), b = interpolate(t, [1.6, 2.1], [0, 1], clamp);
  const waves = [{ l: 220, c: '#E0393E' }, { l: 140, c: '#4CC26B' }, { l: 80, c: '#8E5BD0' }];
  return (
    <AbsoluteFill style={{ height: STAGE_H, fontFamily: FONT, alignItems: 'center' }}>
      <div style={{ position: 'absolute', top: 430, fontWeight: 800, fontSize: 150, color: C.ink, letterSpacing: '-0.03em', opacity: a }}>E = hc / λ</div>
      <div style={{ position: 'absolute', top: 640, fontWeight: 700, fontSize: 54, color: C.rose, opacity: b }}>E (eV) = 1240 / λ (nm)</div>
      <svg width={900} height={300} style={{ position: 'absolute', top: 780, left: SAFE.x }}>
        {waves.map((w, i) => {
          const pts = Array.from({ length: 181 }, (_, x) => `${x * 5},${50 + i * 100 + Math.sin(((x * 5) / w.l) * 2 * Math.PI - fr / 6) * 34}`).join(' ');
          return <polyline key={i} points={pts} fill="none" stroke={w.c} strokeWidth={7} strokeLinecap="round" opacity={a} />;
        })}
      </svg>
    </AbsoluteFill>
  );
}

// Cột mọc dần theo giá trị, nhãn số trên đầu cột.
function Bars({ items, unit, title, t }: { items: { label: string; value: number; color?: string; at?: number }[]; unit: string; title?: string; t: number }) {
  const max = Math.max(...items.map((x) => x.value));
  return (
    <AbsoluteFill style={{ height: STAGE_H, fontFamily: FONT }}>
      {title && <div style={{ position: 'absolute', left: SAFE.x, top: 380, width: SAFE.w, textAlign: 'center', fontWeight: 700, fontSize: 40, color: C.inkSoft }}>{title}</div>}
      <div style={{ position: 'absolute', left: SAFE.x + 40, top: 470, width: SAFE.w - 80, height: 560, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', borderBottom: `4px solid ${C.ink}22` }}>
        {items.map((x, i) => {
          const k = interpolate(t, [x.at ?? 0.2 + i * 0.45, (x.at ?? 0.2 + i * 0.45) + 0.45], [0, 1], { ...clamp, easing: easeOut });
          return (
            <div key={i} style={{ width: 200, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ fontWeight: 800, fontSize: 54, color: x.color ?? C.rose, opacity: k, fontVariantNumeric: 'tabular-nums' }}>{/* số lẻ theo chính giá trị đích, không theo đơn vị: 63 -> "63%", 0.76 -> "0,76" */}
                {`${(x.value * k).toFixed(unit === 'eV' ? 1 : Math.min(2, (String(x.value).split('.')[1] ?? '').length)).replace('.', ',')}${unit === 'eV' ? ' eV' : unit}`}</div>
              <div style={{ width: 170, height: (x.value / max) * 400 * k, borderRadius: '20px 20px 6px 6px', background: x.color ?? C.rose, boxShadow: '0 14px 26px rgba(80,30,30,0.18)' }} />
              <div style={{ marginTop: 16, fontWeight: 700, fontSize: 34, color: C.ink, textAlign: 'center', lineHeight: 1.15 }}>{x.label}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

// Mũi tên cắm xuống da, đè lên ảnh mặt cắt. Mặc định UVB/UVA (tập nắng); truyền `arrows` cho tập khác (độ sâu mm).
function Depth({ t, arrows }: { t: number; arrows?: { label: string; len: number; at: number; color?: string }[] }) {
  const arrow = (x: number, len: number, k: number, color: string, label: string) => (
    <g>
      <line x1={x} y1={120} x2={x} y2={120 + len * k} stroke={color} strokeWidth={16} strokeLinecap="round" />
      <polygon points={`${x - 26},${120 + len * k - 6} ${x + 26},${120 + len * k - 6} ${x},${120 + len * k + 34}`} fill={color} opacity={k > 0.05 ? 1 : 0} />
      <text x={x} y={96} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={46} fill={color} opacity={k}>{label}</text>
    </g>
  );
  // "len" tính bằng pixel SVG; số ≤ 4 coi là tỉ lệ so với 640 px, kẻo mũi tên ngắn tới mức vô hình (lỗi ep02 30/11/2026).
  const list = (arrows ?? [{ label: 'UVB', len: 330, at: 0.3, color: '#6B3FA0' }, { label: 'UVA', len: 640, at: 1.2, color: '#8E5BD0' }])
    .map((a) => (a.len <= 4 ? { ...a, len: a.len * 640 } : a));
  const gap = 900 / (list.length + 1);
  return (
    <svg width={1080} height={STAGE_H} style={{ position: 'absolute', inset: 0 }}>
      {list.map((a, i) => arrow(90 + gap * (i + 1), a.len, interpolate(t, [a.at, a.at + 0.7], [0, 1], { ...clamp, easing: easeOut }), a.color ?? C.rose, a.label))}
    </svg>
  );
}

// Hai cột đối chiếu "hợp / cần hỏi bác sĩ", hoặc "làm được / chờ đã".
function Compare({ yes, no, t }: { yes: { title: string; items: string[] }; no: { title: string; items: string[] }; t: number }) {
  const col = (c: { title: string; items: string[] }, ok: boolean, d: number) => {
    const s = spring({ frame: f(t - d), fps: FPS, config: { damping: 15, stiffness: 170 } });
    const tint = ok ? C.mint : C.rose;
    return (
      <div style={{ flex: 1, background: '#fffffff2', borderRadius: 28, padding: '26px 24px', boxShadow: '0 14px 32px rgba(80,30,30,0.14)', opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontWeight: 800, fontSize: 38, color: tint, marginBottom: 18 }}>
          <Icon name={ok ? 'check' : 'x'} size={42} color={tint} width={2.6} draw={s} />{c.title}
        </div>
        {c.items.map((x, i) => <div key={i} style={{ fontWeight: 600, fontSize: 32, lineHeight: 1.3, color: C.ink, marginBottom: 10 }}>{x}</div>)}
      </div>
    );
  };
  return <div style={{ position: 'absolute', left: SAFE.x, top: 560, width: SAFE.w, display: 'flex', gap: 22, alignItems: 'flex-start' }}>{col(yes, true, 0.1)}{col(no, false, 0.5)}</div>;
}

// Thẻ disclaimer (CASE-4 luật 3) rồi thẻ kết thương hiệu.
function Disclaimer({ t }: { t: number }) {
  const o = interpolate(t, [0, 0.3], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ height: STAGE_H, alignItems: 'center', justifyContent: 'center', fontFamily: FONT, opacity: o }}>
      <div style={{ width: 820, padding: '46px 50px', borderRadius: 32, background: '#fff', boxShadow: '0 20px 44px rgba(80,30,30,0.16)', textAlign: 'center' }}>
        <div style={{ fontWeight: 800, fontSize: 52, color: C.rose, marginBottom: 18 }}>V MEDICAL</div>
        <div style={{ fontWeight: 600, fontSize: 40, lineHeight: 1.35, color: C.ink }}>Nội dung mang tính giáo dục sức khoẻ, không thay thế thăm khám và tư vấn y khoa.</div>
      </div>
    </AbsoluteFill>
  );
}

function Headline({ text, t }: { text: string; t: number }) {
  const s = interpolate(t, [0, 0.45], [0, 1], { ...clamp, easing: easeOut }) * interpolate(t, [3.2, 3.6], [1, 0], clamp);
  return (
    <div style={{ position: 'absolute', left: SAFE.x, top: SAFE.y + 30, width: SAFE.w, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 76, lineHeight: 1.08, letterSpacing: '-0.02em', color: '#fff', whiteSpace: 'pre-line', textShadow: '0 4px 18px rgba(40,10,10,0.55)', opacity: s, transform: `translateY(${(1 - s) * -24}px)` }}>
      {text.replace(/, /g, ',\n')}
    </div>
  );
}

// Phụ đề trên dải kem: câu chia cụm tối đa 7 chữ (≤ 2 dòng), cụm hiện theo tiến độ câu, từ đang đọc tô đỏ.
function Subtitle({ text, p }: { text: string; p: number }) {
  const words = text.split(' ');
  const per = Math.ceil(words.length / Math.ceil(words.length / 7));
  const at = Math.min(words.length - 1, Math.floor(p * words.length * 1.03));
  const c0 = Math.floor(at / per) * per;
  const chunk = words.slice(c0, c0 + per);
  return (
    <div style={{ position: 'absolute', left: SAFE.x, top: STAGE_H + 30, width: 560, fontFamily: FONT, fontWeight: 700, fontSize: 46, lineHeight: 1.25, color: C.ink, textWrap: 'balance' }}>
      {chunk.map((w, i) => <span key={i} style={{ opacity: c0 + i <= at ? 1 : 0.22, color: c0 + i === at ? C.rose : C.ink }}>{w} </span>)}
    </div>
  );
}

// Rose diễn: thân uốn như đồ chơi dẻo (ảnh cắt thành dải ngang, dải trên lệch nhiều hơn), nhún theo âm lượng giọng thật,
// phản ứng theo câu (? nghiêng đầu, ! bật nhảy, [thở dài] chùng xuống, [cười] nhảy đôi), đổi dáng bằng cú xoay vào.
const STRIPS = 14;
// Dáng đã có clip cử động (assets/vmed/anim/<dáng>/f000..f072.png); dáng khác dùng ảnh tĩnh uốn dải.
const ANIM = new Set(['thumbs-up', 'arms-crossed', 'celebrate', 'cry', 'magnifier', 'megaphone', 'peace', 'peek', 'phone', 'skeptical', 'sparkle']);
function Mascot({ pose, tPose, beat, tBeat, amp, fr, center }: { pose: string; tPose: number; beat: Beat; tBeat: number; amp: number; fr: number; center: boolean }) {
  const txt = beat.text;
  const turn = spring({ frame: f(tPose), fps: FPS, config: { damping: 13, stiffness: 140 } });
  const hop = (at: number, h: number) => { const x = (tBeat - at) / 0.32; return x > 0 && x < 1 ? Math.sin(Math.PI * x) * h : 0; };
  let lift = 0, tilt = 0, droop = 0;
  if (/!/.test(txt)) lift += hop(0.05, 46);
  if (/\[cười\]/.test(txt)) lift += hop(0.05, 40) + hop(0.42, 28);
  if (/\?/.test(txt)) tilt = -7 * interpolate(tBeat, [0, 0.35], [0, 1], { ...clamp, easing: easeOut });
  if (/\[thở dài\]/.test(txt)) droop = interpolate(tBeat, [0, 0.6], [0, 1], { ...clamp, easing: easeOut });
  const talk = Math.min(1, amp * 2.2);
  const sy = 1 + Math.sin(fr / 14) * 0.012 + talk * 0.035 - droop * 0.04;
  const sx = 1 / sy;
  const lean = Math.sin(fr / 33) * 2 + tilt + droop * 4;
  const sway = Math.sin(fr / 21) * 10 + talk * Math.sin(fr / 2.4) * 6; // độ lệch dải trên cùng, px
  const box = center ? { left: SAFE.x, top: 320, w: SAFE.w, h: 900 } : { left: SAFE.x + SAFE.w - 400, top: 1180, w: 400, h: 460 };
  const src = asset(`vmed/mascot/${pose}.png`);
  if (ANIM.has(pose)) {
    // Clip Wan 2.2 (scripts/gen-wan-clip.py) 73 khung 24 hình/giây, chạy xuôi rồi ngược để vòng lặp không giật.
    const k = Math.floor(tPose * 24) % 144;
    const n = k < 73 ? k : 144 - k;
    return (
      <div style={{ position: 'absolute', left: box.left, top: box.top, width: box.w, height: box.h, perspective: 900, transformOrigin: '50% 100%', filter: 'drop-shadow(0 18px 24px rgba(90,30,30,0.22))', transform: `translateY(${-lift}px) rotate(${tilt + droop * 4}deg) rotateY(${(1 - turn) * 75}deg) scale(${0.82 + 0.18 * turn}, ${(0.82 + 0.18 * turn) * (1 - droop * 0.04)})` }}>
        <Img src={asset(`vmed/anim/${pose}/f${String(n).padStart(3, '0')}.png`)} style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: '50% 100%' }} />
      </div>
    );
  }
  return (
    <div style={{
      position: 'absolute', left: box.left, top: box.top, width: box.w, height: box.h, perspective: 900,
      filter: 'drop-shadow(0 18px 24px rgba(90,30,30,0.22))',
      transformOrigin: '50% 100%',
      transform: `translateY(${-lift - talk * 6}px) rotate(${lean}deg) rotateY(${(1 - turn) * 75}deg) scale(${(0.82 + 0.18 * turn) * sx}, ${(0.82 + 0.18 * turn) * sy})`,
    }}>
      {Array.from({ length: STRIPS }, (_, k) => {
        const y0 = (k / STRIPS) * 100, y1 = ((k + 1) / STRIPS) * 100 + 0.6;
        const w = (1 - (k + 0.5) / STRIPS) ** 2; // đầu lệch nhiều, chân đứng yên
        return <Img key={k} src={src} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', objectPosition: '50% 100%', clipPath: `inset(${y0}% 0 ${100 - y1}% 0)`, transform: `translateX(${sway * w}px)` }} />;
      })}
    </div>
  );
}

function MascotLive({ vo, local, ...p }: Omit<Parameters<typeof Mascot>[0], 'amp'> & { vo: string; local: number }) {
  return <Mascot {...p} amp={useAmp(vo, local)} />;
}

// Âm lượng câu đang đọc (0..1) để Rose nhún đúng nhịp nói.
function useAmp(vo: string, local: number): number {
  const d = useAudioData(asset(vo));
  if (!d || local < 0) return 0;
  const v = visualizeAudio({ fps: FPS, frame: local, audioData: d, numberOfSamples: 16 });
  return v.slice(0, 6).reduce((a, b) => a + b, 0) / 6;
}

function Cite({ text, t }: { text: string; t: number }) {
  const o = interpolate(t, [0.3, 0.7], [0, 1], clamp);
  return (
    <div style={{ position: 'absolute', left: SAFE.x, top: 1500, width: 560, opacity: o, fontFamily: FONT, fontWeight: 600, fontSize: 22, lineHeight: 1.3, color: C.inkSoft }}>
      Nguồn: {text}
    </div>
  );
}

function useFonts() {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const load = (w: string, n: number) => new FontFace('Be Vietnam Pro', `url(${asset(`fonts/BeVietnamPro-${w}.ttf`)})`, { weight: String(n) }).load().then((x) => document.fonts.add(x));
    Promise.all([load('SemiBold', 600), load('Bold', 700), load('ExtraBold', 800)]).then(() => continueRender(h));
  }, [h]);
}

// Đoạn (seg) mang dáng mascot, chữ lớn và thẻ nguồn; kéo dài tới đoạn sau.
function segInfo(beats: Beat[], i: number) {
  let k = i;
  while (k > 0 && beats[k]!.seg === undefined) k--;
  const head = beats[k]!;
  let pose = head.pose;
  for (let j = k; !pose && j >= 0; j--) pose = beats[j]!.pose;
  return { k, pose: pose ?? 'arms-crossed', big: head.visual?.match(/Chữ(?: to)?: "([^"]+)"/)?.[1], cite: head.shots?.find((s) => s.type === 'cite')?.text };
}

// Thumbnail 1280×720: chữ lớn bên trái, ảnh chủ đề bên phải, Rose chen vào góc.
export const VMED_THUMB = { width: 1280, height: 720 };
// Ảnh bìa dọc cho TikTok. Chữ nằm trong khoảng y 1120–1560: dưới đó TikTok đè caption và tên kênh,
// mép phải khoảng 180 px bị dãy nút che, nên chừa ra.
export const VMED_THUMB_V = { width: 1080, height: 1920 };
export function VMedThumb({ ep, img, lines, kicker, pose = 'sparkle', v = false }: { ep: string; img: string; lines: string[]; kicker?: string; pose?: string; v?: boolean }) {
  useFonts();
  if (v) return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${C.peach} 0%, ${C.cream} 55%)`, fontFamily: FONT }}>
      <Img src={asset(`${ep}/img/${img}.png`)} style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1120, objectFit: 'cover', maskImage: 'linear-gradient(180deg, #000 72%, transparent 100%)', WebkitMaskImage: 'linear-gradient(180deg, #000 72%, transparent 100%)' }} />
      <div style={{ position: 'absolute', left: 70, top: 1120, width: 830 }}>
        {kicker && <div style={{ display: 'inline-block', background: C.rose, color: '#fff', fontWeight: 800, fontSize: 44, letterSpacing: '0.04em', padding: '14px 30px', borderRadius: 999, marginBottom: 30 }}>{kicker}</div>}
        {lines.map((x, i) => (
          <div key={i} style={{ fontWeight: 800, fontSize: 124, lineHeight: 1.03, letterSpacing: '-0.03em', color: i === lines.length - 1 ? C.rose : C.ink }}>{x}</div>
        ))}
      </div>
      <Img src={asset(`vmed/mascot/${pose}.png`)} style={{ position: 'absolute', right: 40, bottom: 190, height: 500, filter: 'drop-shadow(0 20px 30px rgba(90,30,30,0.3))' }} />
      <div style={{ position: 'absolute', left: 70, bottom: 110, fontWeight: 800, fontSize: 40, letterSpacing: '0.1em', color: C.deep, opacity: 0.8 }}>V MEDICAL</div>
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${C.peach} 0%, ${C.cream} 60%)`, fontFamily: FONT }}>
      <Img src={asset(`${ep}/img/${img}.png`)} style={{ position: 'absolute', right: 0, top: 0, width: 620, height: 720, objectFit: 'cover', maskImage: 'linear-gradient(90deg, transparent 0%, #000 22%)', WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 22%)' }} />
      <div style={{ position: 'absolute', left: 56, top: 96, width: 700 }}>
        {kicker && <div style={{ display: 'inline-block', background: C.rose, color: '#fff', fontWeight: 800, fontSize: 34, letterSpacing: '0.04em', padding: '10px 22px', borderRadius: 999, marginBottom: 22 }}>{kicker}</div>}
        {lines.map((x, i) => (
          <div key={i} style={{ fontWeight: 800, fontSize: 92, lineHeight: 1.05, letterSpacing: '-0.03em', color: i === lines.length - 1 ? C.rose : C.ink }}>{x}</div>
        ))}
      </div>
      <Img src={asset(`vmed/mascot/${pose}.png`)} style={{ position: 'absolute', left: 560, bottom: -20, height: 440, filter: 'drop-shadow(0 18px 26px rgba(90,30,30,0.3))' }} />
      <div style={{ position: 'absolute', left: 56, bottom: 40, fontWeight: 800, fontSize: 30, letterSpacing: '0.1em', color: C.deep, opacity: 0.8 }}>V MEDICAL</div>
    </AbsoluteFill>
  );
}

export function VMed({ ep, safe = false }: VMedProps) {
  const fr = useCurrentFrame();
  useFonts();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [handle] = useState(() => delayRender('plan'));
  useEffect(() => { fetch(asset(`${ep}/plan.json`)).then((r) => r.json()).then((p) => { setPlan(p); continueRender(handle); }); }, [ep, handle]);
  if (!plan) return null;
  const B = plan.beats;
  const s = starts(B);
  const now = fr / FPS;
  let i = 0;
  while (i < B.length - 1 && s[i + 1]! <= now) i++;
  const b = B[i]!;
  const info = segInfo(B, i);
  const tSeg = now - s[info.k]!;
  const talking = now - s[i]! < b.dur;
  let poseFrom = i; // dáng giữ nguyên qua nhiều đoạn thì không xoay vào lại
  while (poseFrom > 0 && segInfo(B, poseFrom - 1).pose === info.pose) poseFrom--;
  // Cảnh hiện tại: cảnh cuối cùng đã bắt đầu; cảnh kéo dài tới cảnh kế tiếp.
  // Sắp theo mốc thời gian: thứ tự ghi trong scenes.json không quan trọng (cảnh chèn thêm hay nằm cuối file).
  const sc = (plan.scenes ?? []).map((x) => ({ ...x, t0: s[x.beat]! + (x.at ?? 0) * B[x.beat]!.dur })).sort((a, b) => a.t0 - b.t0);
  let ci = -1;
  sc.forEach((x, j) => { if (x.t0 <= now) ci = j; });
  const scene = sc[ci];
  const t1 = sc[ci + 1]?.t0 ?? s[B.length - 1]! + B.at(-1)!.dur;
  const tSc = scene ? now - scene.t0 : 0;
  const pSc = scene ? tSc / Math.max(0.1, t1 - scene.t0) : 0;
  const img = (id?: string) => asset(`${ep}/img/${id}.png`);
  // Tiêu đề lớn gắn với cảnh (scenes.json "headline"), đứng 3,5 giây kể cả khi cảnh sau đã thay hình.
  const head = [...sc].reverse().find((x) => x.headline && x.t0 <= now && now - x.t0 < 3.6);
  const fadeIn = interpolate(tSc, [0, 0.18], [0, 1], clamp);
  const END = f(s[B.length - 1]! + B.at(-1)!.dur + B.at(-1)!.pause + 0.5);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: C.cream }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.peach} 0%, ${C.cream} 100%)` }} />
      <AbsoluteFill key={`s${ci}`} style={{ opacity: fadeIn }}>
        {scene?.img && <Stage src={img(scene.img)} move={scene.move} p={pSc} flip={scene.flip} />}
        {scene?.road && <Road road={img(scene.road)} truck={img(scene.truck)} fr={fr} t={tSc} />}
        {scene?.prop && <PropCross bg={img(scene.bg)} prop={img(scene.prop)} t={tSc} cross={scene.cross} />}
        {scene?.dim && <AbsoluteFill style={{ height: STAGE_H, background: 'rgba(16,14,40,0.45)' }} />}
        {scene?.rays && <Rays fr={fr} />}
        {scene?.depth && <Depth t={tSc} arrows={scene.depthArrows} />}
        {scene?.spectrum && <Spectrum t={tSc} />}
        {scene?.donut && <Donut parts={scene.donut} t={tSc} />}
        {scene?.formula && <Formula t={tSc} fr={fr} />}
        {scene?.bars && <Bars {...scene.bars} t={tSc} />}
        {scene?.compare && <Compare {...scene.compare} t={tSc} />}
        {scene?.disclaimer && <Disclaimer t={tSc} />}
        {!scene?.mascot && <div style={{ position: 'absolute', left: 0, top: STAGE_H - 220, width: 1080, height: 220, background: `linear-gradient(180deg, ${C.cream}00, ${C.cream})` }} />}
        {scene?.promise && <Promise3 items={scene.promise} t={tSc} />}
        {scene?.stat && <Stat {...scene.stat} t={tSc} />}
        {scene?.strike && <Strikes items={scene.strike} t={tSc} />}
        {scene?.tag && <Tag {...scene.tag} t={tSc} />}
        {scene?.counter && <Counter {...scene.counter} t={tSc} />}
      </AbsoluteFill>
      {!scene?.mascot && <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 520, background: 'linear-gradient(180deg, rgba(40,12,16,0.42), rgba(40,12,16,0))' }} />}
      {head && !scene?.mascot && <Headline key={`h${head.t0}`} text={head.headline!} t={now - head.t0} />}
      {!sc.some((x) => x.headline) && info.big && !scene?.mascot && <Headline key={`h${info.k}`} text={info.big} t={tSeg} />}
      <Subtitle text={b.sub ?? b.text} p={Math.min(1, (now - s[i]!) / b.dur)} />
      <MascotLive pose={info.pose} tPose={now - s[poseFrom]!} beat={b} tBeat={now - s[i]!} vo={b.vo} local={talking ? fr - f(s[i]!) : -1} fr={fr} center={!!scene?.mascot} />
      {info.cite && <Cite key={`c${info.k}`} text={info.cite} t={tSeg} />}
      {now > 3 && <div style={{ position: 'absolute', right: 1080 - (SAFE.x + SAFE.w), top: SAFE.y - 0, fontFamily: FONT, fontWeight: 800, fontSize: 26, letterSpacing: '0.08em', color: '#fff', opacity: 0.8, textShadow: '0 2px 10px rgba(40,10,10,0.5)' }}>V MEDICAL</div>}
      {B.map((x, j) => <Sequence key={j} from={f(s[j]!)} durationInFrames={f(x.dur) + 2}><Audio src={asset(x.vo)} /></Sequence>)}
      {/* Nhạc nền Mixkit (dùng thương mại được) nhỏ dưới giọng, vào/ra từ từ; "vút" khi đổi cảnh, "tách" khi tiêu đề bật. */}
      <Audio src={asset('vmed/music/ukulele.mp3')} loop volume={(x) => 0.09 * interpolate(x, [0, 25, END - 40, END], [0, 1, 1, 0], clamp)} />
      {sc.slice(1).map((x, j) => <Sequence key={`w${j}`} from={f(x.t0)} durationInFrames={20}><Audio src={asset('vmed/sfx/whoosh.mp3')} volume={0.22} /></Sequence>)}
      {sc.filter((x) => x.headline).map((x, j) => <Sequence key={`k${j}`} from={f(x.t0)} durationInFrames={15}><Audio src={asset('vmed/sfx/click.mp3')} volume={0.4} /></Sequence>)}
      {safe && <div style={{ position: 'absolute', left: SAFE.x, top: SAFE.y, width: SAFE.w, height: SAFE.h, border: '4px dashed #00B3FF', boxSizing: 'border-box' }} />}
    </AbsoluteFill>
  );
}
