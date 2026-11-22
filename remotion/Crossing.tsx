import { AbsoluteFill, Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import plan from '../assets/crossing/plan.json';

// Video mẫu chủ đề 1: một bối cảnh cắt ngang cố định, mỗi câu đọc gắn một thay đổi nhìn thấy được.
const FPS = 30;
const PAD = 0.6;
const GAP = 0.35;
const END = 3.2;
const starts: number[] = [];
let acc = PAD;
for (const l of plan.lines) { starts.push(acc); acc += l.dur + GAP; }
const TOTAL = acc + END;
const f = (s: number) => Math.round(s * FPS);
const at = (i: number) => f(starts[i]!);
const GROUND = 800; // vạch mặt đất trong toạ độ thế giới 1920 x 1700

function pop(frame: number, from: number, fps: number) {
  return spring({ frame: frame - from, fps, config: { damping: 12, stiffness: 160 } });
}

function Guard({ walking, frame, torch }: { walking: boolean; frame: number; torch: number }) {
  const swing = walking ? Math.sin(frame * 0.45) * 24 : 0;
  const bob = walking ? Math.abs(Math.sin(frame * 0.45)) * -5 : Math.sin(frame * 0.06) * 1.5;
  const leg = (deg: number, fill: string) => (
    <g transform={`rotate(${deg} 0 -95)`}>
      <rect x={-11} y={-95} width={22} height={88} rx={9} fill={fill} />
      <rect x={-12} y={-12} width={34} height={14} rx={6} fill="#141821" />
    </g>
  );
  return (
    <g transform={`translate(0 ${bob})`}>
      {leg(-swing, '#2a3346')}
      {leg(swing, '#323d54')}
      <rect x={-30} y={-205} width={60} height={118} rx={18} fill="#56613f" />
      <rect x={-30} y={-110} width={60} height={12} fill="#2b2f24" />
      <rect x={-8} y={-182} width={14} height={14} rx={3} fill="#e7b54a" />
      <circle cx={4} cy={-238} r={30} fill="#e9b892" />
      <rect x={-30} y={-272} width={58} height={22} rx={8} fill="#2b3424" />
      <rect x={12} y={-258} width={34} height={8} rx={4} fill="#1d2418" />
      <circle cx={20} cy={-238} r={4} fill="#1a1a1a" />
      <g transform={`rotate(${interpolate(torch, [0, 1], [-10, -55])} 0 -190)`}>
        <rect x={-9} y={-190} width={18} height={84} rx={9} fill="#4c5636" />
        <rect x={-7} y={-112} width={14} height={30} rx={3} fill="#222" />
        <polygon points="0,-82 -70,260 70,260" fill="#ffe9a0" opacity={0.22 * torch} />
      </g>
    </g>
  );
}

function Caption({ frame }: { frame: number }) {
  let chunk = '';
  plan.lines.forEach((l, i) => {
    const words = l.text.split(' ');
    const groups: string[] = [];
    for (let k = 0; k < words.length; k += 3) groups.push(words.slice(k, k + 3).join(' '));
    const s = at(i);
    const len = f(l.dur);
    if (frame < s || frame >= s + len + f(GAP)) return;
    const total = groups.reduce((n, g) => n + g.length, 0);
    let t = s;
    for (const g of groups) {
      const d = (g.length / total) * len;
      if (frame >= t) chunk = g;
      t += d;
    }
  });
  if (!chunk) return null;
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 90 }}>
      <div style={{ fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 78, fontWeight: 900, color: '#fff', WebkitTextStroke: '10px #000', paintOrder: 'stroke', textTransform: 'uppercase', letterSpacing: 1 }}>
        {chunk}
      </div>
    </AbsoluteFill>
  );
}

function Hud({ frame, fps }: { frame: number; fps: number }) {
  const s = pop(frame, at(1), fps);
  const broken = 0; // hạ rào là làm đúng luật 1, chưa phạm luật nào
  return (
    <div style={{ position: 'absolute', left: 48, top: 40, transform: `scale(${s})`, transformOrigin: 'left top', fontFamily: 'Arial Black, Arial, sans-serif', color: '#f2ead8' }}>
      <div style={{ fontSize: 54, letterSpacing: 2 }}>NIGHT 1</div>
      <div style={{ fontSize: 30, marginTop: 4, color: broken ? '#ff5a4e' : '#e7b54a' }}>RULES BROKEN {broken}/5</div>
      <div style={{ width: 300, height: 14, marginTop: 10, background: 'rgba(255,255,255,0.2)', borderRadius: 7 }}>
        <div style={{ width: `${broken * 20}%`, height: '100%', background: '#ff5a4e', borderRadius: 7 }} />
      </div>
    </div>
  );
}

export function Crossing() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Máy quay: mở cận trạm gác, lùi ra, rồi trượt xuống lòng đất khi có tiếng bước chân.
  const zoom = interpolate(frame, [0, at(1)], [1.25, 1], { extrapolateRight: 'clamp', easing: (t) => 1 - (1 - t) ** 3 });
  const down = interpolate(frame, [at(5), at(6) + f(1)], [0, -600], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (t) => t * t * (3 - 2 * t) });
  const shake = frame >= at(5) && frame < at(6) + f(2) ? Math.sin(frame * 2.1) * 3 : 0;

  const guardX = interpolate(frame, [f(0.2), at(0) + f(3.6)], [-120, 760], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const walking = frame > f(0.2) && frame < at(0) + f(3.6);
  const lampOn = frame >= at(3) + f(0.4);
  const lampBlink = lampOn && Math.floor(frame / 9) % 2 === 0;
  const barrier = interpolate(frame, [at(4) + f(1.2), at(4) + f(1.8)], [-78, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (t) => t * t });
  const torch = interpolate(frame, [at(5) + f(0.6), at(5) + f(1.2)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const rule = pop(frame, at(2), fps) * (frame < at(3) + f(1) ? 1 : 0);
  const clock = pop(frame, at(3), fps);
  const figureX = interpolate(frame, [at(6), at(6) + f(4.5)], [1700, 1060], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const figureOn = interpolate(frame, [at(6), at(6) + f(0.8)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const endCard = pop(frame, f(TOTAL - END + 0.2), fps);

  const stones = Array.from({ length: 70 }, (_, i) => ({ x: (i * 397) % 1920, y: GROUND + 90 + ((i * 211) % 780), r: 4 + (i % 4) * 3 }));

  return (
    <AbsoluteFill style={{ backgroundColor: '#0b1220', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translateY(${down + shake}px) scale(${zoom})`, transformOrigin: '700px 760px' }}>
        <Img src={staticFile('crossing/bg.png')} style={{ position: 'absolute', left: 0, top: -230, width: 1920, height: 1097 }} />
        <svg width={1920} height={1700} style={{ position: 'absolute', left: 0, top: 0 }}>
          {/* lớp đất */}
          <rect x={0} y={GROUND} width={1920} height={900} fill="#4a3322" />
          <rect x={0} y={GROUND + 330} width={1920} height={570} fill="#3d2a1c" />
          {stones.map((s, i) => <ellipse key={i} cx={s.x} cy={s.y} rx={s.r * 1.4} ry={s.r} fill="#6b5442" opacity={0.7} />)}
          {/* đường hầm dưới đường */}
          <rect x={900} y={GROUND + 300} width={1020} height={220} fill="#9a9a94" />
          <rect x={900} y={GROUND + 320} width={1020} height={180} fill="#1d1f22" />
          <path d={`M900 ${GROUND + 300} a110 110 0 0 0 0 220`} fill="#9a9a94" />
          {/* bóng người dưới hầm */}
          <g transform={`translate(${figureX} ${GROUND + 500})`} opacity={figureOn}>
            <rect x={-18} y={-150} width={36} height={150} rx={14} fill="#050506" />
            <circle cx={0} cy={-168} r={22} fill="#050506" />
            <circle cx={-8} cy={-170} r={3.5} fill="#ff3b30" />
          </g>
          {/* mặt đường và cỏ */}
          <rect x={0} y={GROUND - 10} width={1920} height={20} fill="#2f4a2c" />
          <rect x={860} y={GROUND - 12} width={1060} height={40} fill="#2b2d33" />
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={900 + i * 120} y={GROUND + 4} width={60} height={6} fill="#d8d2b8" />)}
          {/* đèn đỏ */}
          <rect x={1240} y={GROUND - 260} width={12} height={250} fill="#3b3f47" />
          <circle cx={1246} cy={GROUND - 272} r={24} fill={lampBlink ? '#ff3b30' : '#5a2320'} />
          {lampBlink && <circle cx={1246} cy={GROUND - 272} r={90} fill="#ff3b30" opacity={0.18} />}
          {/* rào chắn */}
          <rect x={1160} y={GROUND - 120} width={30} height={110} fill="#c9ccd2" />
          <g transform={`rotate(${barrier} 1175 ${GROUND - 110})`}>
            {Array.from({ length: 8 }, (_, i) => <rect key={i} x={1175 + i * 70} y={GROUND - 122} width={70} height={24} fill={i % 2 ? '#f1f1f1' : '#d8312b'} />)}
          </g>
          {/* hàng rào */}
          {Array.from({ length: 5 }, (_, i) => <rect key={i} x={40 + i * 120} y={GROUND - 170} width={6} height={160} fill="#7d8590" />)}
          <rect x={40} y={GROUND - 170} width={486} height={4} fill="#7d8590" />
        </svg>
        <Img src={staticFile('crossing/booth.png')} style={{ position: 'absolute', left: 440, top: GROUND - 400, height: 410 }} />
        <svg width={1920} height={1700} style={{ position: 'absolute', left: 0, top: 0 }}>
          <g transform={`translate(${guardX} ${GROUND})`}><Guard walking={walking} frame={frame} torch={torch} /></g>
        </svg>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55))' }} />
      <Hud frame={frame} fps={fps} />
      {rule > 0 && (
        <div style={{ position: 'absolute', right: 60, top: 50, transform: `scale(${rule})`, transformOrigin: 'right top', background: '#f2ead8', color: '#1b1b1b', padding: '18px 26px', borderRadius: 10, fontFamily: 'Georgia, serif', width: 520 }}>
          <div style={{ fontFamily: 'Arial Black, Arial', fontSize: 30, color: '#b3261e' }}>RULE 1</div>
          <div style={{ fontSize: 30, marginTop: 6 }}>When the red lamp turns on, lower the barrier. Even if the road is empty.</div>
        </div>
      )}
      {frame >= at(3) && frame < at(5) && (
        <div style={{ position: 'absolute', right: 70, top: 60, transform: `scale(${clock})`, transformOrigin: 'right top', fontFamily: 'Courier New, monospace', fontSize: 72, fontWeight: 700, color: '#ff5a4e', background: 'rgba(0,0,0,0.6)', padding: '6px 22px', borderRadius: 8 }}>2:13 AM</div>
      )}
      <Caption frame={frame} />
      {endCard > 0 && (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', background: `rgba(0,0,0,${0.6 * Math.min(1, endCard)})` }}>
          <div style={{ transform: `scale(${endCard})`, background: '#f2ead8', borderRadius: 18, padding: '30px 46px', textAlign: 'center', fontFamily: 'Arial Black, Arial' }}>
            <div style={{ fontSize: 56, color: '#1b1b1b' }}>Which rule would you break first?</div>
            <div style={{ fontSize: 30, marginTop: 10, color: '#b3261e' }}>Tell me in the comments ↓</div>
          </div>
        </AbsoluteFill>
      )}

      {plan.lines.map((l, i) => <Sequence key={i} from={at(i)}><Audio src={staticFile(l.file)} /></Sequence>)}
      <Audio src={staticFile('crossing/music.mp3')} volume={(fr) => (fr > f(TOTAL - 1.5) ? 0.05 : 0.14)} />
      {Array.from({ length: 10 }, (_, i) => (
        <Sequence key={`w${i}`} from={f(0.3) + i * 12} durationInFrames={12}><Audio src={staticFile(`crossing/footstep_concrete_00${i % 2}.mp3`)} volume={0.5} /></Sequence>
      ))}
      <Sequence from={at(3) + f(0.4)}><Audio src={staticFile('crossing/click.mp3')} volume={0.7} /></Sequence>
      <Sequence from={at(4) + f(1.75)}><Audio src={staticFile('crossing/impactMetal_heavy_000.mp3')} volume={0.8} /></Sequence>
      {Array.from({ length: 6 }, (_, i) => (
        <Sequence key={`u${i}`} from={at(5) + f(0.2) + i * 16} durationInFrames={14}><Audio src={staticFile(`crossing/footstep_concrete_00${i % 2}.mp3`)} volume={0.35 + i * 0.1} playbackRate={0.8} /></Sequence>
      ))}
    </AbsoluteFill>
  );
}

export const CROSSING = { fps: FPS, width: 1920, height: 1080, durationInFrames: f(TOTAL) };
