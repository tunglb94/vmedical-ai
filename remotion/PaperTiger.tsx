// Mascot kênh Paper Tigers: hổ gấp giấy có vết nứt dọc mặt (đúng logo), dẫn chuyện và làm đại sứ kênh.
// Vẽ bằng SVG để giữ hình giống hệt nhau ở mọi tập. mouth 0..1 lấy từ biên độ giọng đọc.
export type Mood = 'neutral' | 'surprised' | 'sly' | 'point';

const O = '#e98a2b', OL = '#f6b35c', OD = '#c46a17', CR = '#f4ead2', K = '#1b1612';

export function PaperTiger({ frame, mouth, mood = 'neutral', pointAngle = -40 }: { frame: number; mouth: number; mood?: Mood; pointAngle?: number }) {
  const blink = frame % 96 < 4 ? 0.1 : 1;
  const bob = Math.sin(frame / 9) * 3 + mouth * 4;
  const wag = Math.sin(frame / 7) * 10;
  const eyeR = mood === 'surprised' ? 17 : mood === 'sly' ? 11 : 14;
  const brow = mood === 'surprised' ? -14 : mood === 'sly' ? 6 : 0;
  const tilt = mood === 'sly' ? -6 : mood === 'surprised' ? 3 : Math.sin(frame / 25) * 2;
  const arm = mood === 'point' ? pointAngle + Math.sin(frame / 6) * 4 : 20 + Math.sin(frame / 12) * 4;
  const m = Math.max(0.08, Math.min(1, mouth));
  return (
    <svg width={380} height={440} viewBox="-190 -300 380 440" style={{ overflow: 'visible', filter: 'drop-shadow(0 10px 0 rgba(0,0,0,0.25))' }}>
      {/* đuôi */}
      <g transform={`rotate(${wag} 90 100)`}><polygon points="90,100 170,60 190,0 160,70" fill={O} /><polygon points="150,72 170,60 176,44 158,62" fill={K} /></g>
      {/* thân */}
      <polygon points="-95,130 -70,10 70,10 95,130" fill={O} />
      <polygon points="-70,10 0,30 70,10 40,130 -40,130" fill={OL} />
      <polygon points="-30,40 30,40 20,130 -20,130" fill={CR} />
      <polygon points="-88,90 -60,70 -66,100" fill={K} /><polygon points="88,90 60,70 66,100" fill={K} />
      {/* tay chỉ */}
      <g transform={`rotate(${arm} 70 30)`}><polygon points="60,20 150,10 156,40 66,48" fill={OL} /><polygon points="150,8 178,18 172,44 154,40" fill={CR} /></g>
      <polygon points="-70,30 -110,110 -84,118 -52,48" fill={OD} />
      {/* đầu */}
      <g transform={`translate(0 ${-bob}) rotate(${tilt} 0 -110)`}>
        <polygon points="-120,-210 -95,-280 -55,-215" fill={O} /><polygon points="-104,-222 -94,-258 -72,-220" fill={CR} />
        <polygon points="120,-210 95,-280 55,-215" fill={O} /><polygon points="104,-222 94,-258 72,-220" fill={CR} />
        <polygon points="-130,-150 -110,-225 0,-250 110,-225 130,-150 100,-40 0,-10 -100,-40" fill={O} />
        <polygon points="-110,-225 0,-250 0,-160 -70,-140" fill={OL} />
        <polygon points="0,-250 110,-225 70,-140 0,-160" fill={OD} opacity={0.35} />
        {/* sọc */}
        <polygon points="-20,-248 0,-205 20,-248" fill={K} /><polygon points="-70,-238 -45,-200 -40,-243" fill={K} /><polygon points="70,-238 45,-200 40,-243" fill={K} />
        <polygon points="-130,-150 -95,-140 -125,-120" fill={K} /><polygon points="130,-150 95,-140 125,-120" fill={K} />
        {/* mõm */}
        <polygon points="-70,-110 0,-130 70,-110 50,-45 0,-25 -50,-45" fill={CR} />
        {/* mắt */}
        {[-48, 48].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy={-160} rx={eyeR + 6} ry={(eyeR + 6) * blink} fill="#fff" stroke={K} strokeWidth={4} />
            <circle cx={x + (mood === 'point' ? 6 : 0)} cy={-160} r={eyeR * 0.55 * blink} fill={K} />
            <line x1={x - 24} y1={-196 + brow + (x < 0 ? 0 : 0)} x2={x + 22} y2={-192 + brow + (mood === 'sly' ? (x < 0 ? 8 : -8) : 0)} stroke={K} strokeWidth={9} strokeLinecap="round" />
          </g>
        ))}
        {/* mũi và miệng */}
        <polygon points="-16,-120 16,-120 0,-100" fill="#d9534f" />
        <path d={`M-32 -88 Q0 ${-88 + 52 * m} 32 -88 Z`} fill="#5a1a14" stroke={K} strokeWidth={4} />
        {/* vết nứt thương hiệu */}
        <polyline points="8,-252 -6,-212 10,-180 -4,-140 8,-110 -2,-70" fill="none" stroke={K} strokeWidth={5} strokeLinejoin="round" />
      </g>
    </svg>
  );
}
