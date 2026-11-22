// Mascot kênh Late Shift Logs: "The Watchman", người gác đêm có đầu là chiếc đồng hồ 3 giờ sáng (đúng logo kênh),
// ngón tay tái nhợt bám quanh viền đồng hồ, áo gác đêm, đèn pin. Vẽ SVG để giữ hình giống hệt nhau ở mọi tập.
// mouth 0..1 lấy từ biên độ giọng đọc, như mascot hổ giấy của Paper Tigers.
export type WatchMood = 'neutral' | 'creepy' | 'scared' | 'shh' | 'point';

const COAT = '#1d2533', COAT2 = '#273246', SKIN = '#c9d6cf', RED = '#e3261c', BRASS = '#b8913a', K = '#0b0d10';

export function Watchman({ frame, mouth, mood = 'neutral', pointAngle = -30 }: { frame: number; mouth: number; mood?: WatchMood; pointAngle?: number }) {
  const m = Math.max(0.06, Math.min(1, mouth));
  const blink = frame % 110 < 4 ? 0.1 : 1;
  const bob = Math.sin(frame / 11) * 3 + m * 3;
  const sway = Math.sin(frame / 30) * 1.5;
  const glow = 0.75 + Math.sin(frame / 7) * 0.12;
  const spin = mood === 'scared' ? frame * 18 : 0;
  const hourA = 90 + spin * 0.3, minA = 0 + spin; // 3 giờ đúng: kim giờ chỉ số 3, kim phút chỉ số 12
  const eyeH = mood === 'creepy' ? 7 : mood === 'scared' ? 20 : 14;
  const pupil = mood === 'creepy' ? RED : K;
  const armA = mood === 'point' ? pointAngle + Math.sin(frame / 6) * 3 : mood === 'shh' ? -150 : 25 + Math.sin(frame / 14) * 3;
  // Bàn tay tái nhợt: lòng bàn tay và 4 ngón dài cong, vẽ hai lớp (viền tối rồi màu da) cho rõ ở cỡ nhỏ.
  const hand = (x: number, y: number, a: number, sc = 1) => {
    const fingers = [-18, -6, 6, 18].map((dx, k) => `M${dx * 0.5} 0 Q${dx} ${-26 - (k % 2) * 6} ${dx * 1.3} ${-46 - (k % 2) * 8}`);
    return (
      <g transform={`translate(${x} ${y}) rotate(${a}) scale(${sc})`}>
        {fingers.map((d, k) => <path key={`o${k}`} d={d} stroke={K} strokeWidth={13} fill="none" strokeLinecap="round" />)}
        <ellipse cx={0} cy={6} rx={17} ry={13} fill={K} />
        {fingers.map((d, k) => <path key={k} d={d} stroke={SKIN} strokeWidth={8} fill="none" strokeLinecap="round" />)}
        <ellipse cx={0} cy={6} rx={14} ry={10} fill={SKIN} />
      </g>
    );
  };
  return (
    <svg width={380} height={440} viewBox="-190 -300 380 440" style={{ overflow: 'visible', filter: 'drop-shadow(0 10px 0 rgba(0,0,0,0.35))' }}>
      {/* áo gác đêm */}
      <polygon points="-100,135 -78,-55 78,-55 100,135" fill={COAT} />
      <polygon points="-78,-55 0,-30 78,-55 60,135 -60,135" fill={COAT2} />
      <rect x={-100} y={70} width={200} height={14} fill={K} /><rect x={-14} y={68} width={28} height={18} rx={3} fill={BRASS} />
      <polygon points="-40,0 -28,-12 -16,0 -22,14 -34,14" fill={BRASS} />
      {[-12, 20, 52].map((y) => <circle key={y} cx={0} cy={y} r={5} fill={BRASS} />)}
      {/* tay cầm đèn pin */}
      <g transform={`rotate(${armA} 70 -40)`}>
        <rect x={64} y={-48} width={110} height={30} rx={14} fill={COAT} />
        <rect x={168} y={-52} width={50} height={38} rx={6} fill="#30353c" stroke={K} strokeWidth={3} />
        {mood === 'point' && <polygon points="218,-46 460,-150 460,90 218,-20" fill="#bfeee6" opacity={0.35} />}
        {hand(176, -26, 100)}
      </g>
      <rect x={-112} y={-40} width={34} height={110} rx={14} fill={COAT} />
      {/* đầu đồng hồ */}
      <g transform={`translate(0 ${-bob}) rotate(${sway} 0 -170)`}>
        <circle cx={0} cy={-170} r={112} fill={RED} opacity={0.18 * glow} />
        <circle cx={0} cy={-170} r={98} fill="#2a1414" stroke={K} strokeWidth={10} />
        <circle cx={0} cy={-170} r={86} fill={`rgba(227,38,28,${0.85 * glow})`} />
        {Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return <line key={i} x1={Math.sin(a) * 70} y1={-170 - Math.cos(a) * 70} x2={Math.sin(a) * 80} y2={-170 - Math.cos(a) * 80} stroke={K} strokeWidth={i % 3 ? 3 : 6} />; })}
        <g transform={`rotate(${hourA} 0 -170)`}><rect x={-4} y={-212} width={8} height={44} rx={4} fill={K} /></g>
        <g transform={`rotate(${minA} 0 -170)`}><rect x={-3} y={-236} width={6} height={68} rx={3} fill={K} /></g>
        <circle cx={0} cy={-170} r={7} fill={K} />
        {/* mắt và miệng nằm trên mặt đồng hồ */}
        {[-36, 36].map((x) => <g key={x}><ellipse cx={x} cy={-188} rx={16} ry={eyeH * blink} fill="#f4f1ea" /><circle cx={x} cy={-188} r={Math.min(eyeH, 8) * blink} fill={pupil} /></g>)}
        {mood === 'creepy'
          ? <path d={`M-46 -132 Q0 ${-112 + 20 * m} 46 -132 L36 -124 L24 -130 L12 -122 L0 -130 L-12 -122 L-24 -130 L-36 -124 Z`} fill={K} />
          : mood === 'shh'
            ? <rect x={-16} y={-134} width={32} height={8} rx={4} fill={K} />
            : <ellipse cx={0} cy={-128} rx={24} ry={4 + 22 * m} fill={K} />}
        {/* mũ gác đêm */}
        <path d="M-82 -262 Q0 -312 82 -262 L76 -246 L-76 -246 Z" fill={COAT} stroke={K} strokeWidth={4} />
        <rect x={-96} y={-252} width={192} height={16} rx={8} fill={K} />
        <circle cx={0} cy={-278} r={10} fill={BRASS} />
        {/* ngón tay tái nhợt bám viền đồng hồ, như logo */}
        {hand(-128, -140, 70, 0.62)}{hand(128, -205, -110, 0.62)}
      </g>
      {mood === 'shh' && <rect x={-6} y={-150 - bob} width={12} height={46} rx={6} fill={SKIN} stroke={K} strokeWidth={2} />}
    </svg>
  );
}
