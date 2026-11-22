import { AbsoluteFill, Img, staticFile } from 'remotion';

// Thumbnail 1280x720 cho 3 kênh. Công thức lấy từ đối thủ vượt trội: docs/THUMBNAIL.md.
export const THUMB = { width: 1280, height: 720 };

const block = (size: number, color: string): React.CSSProperties => ({
  fontFamily: 'Impact, "Arial Black", sans-serif', fontSize: size, lineHeight: 0.98, color, textTransform: 'uppercase',
  textShadow: '0 6px 0 #000, 0 0 28px rgba(0,0,0,0.9)', letterSpacing: 1,
});

// Kênh 2, khuôn Lighthouse Horror: chữ trắng (nghề + nơi chốn thật) đè chữ đỏ (số luật), cảnh tối có điểm đỏ ở nửa phải.
export function HorrorThumb() {
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Img src={staticFile('thumbs/horror33.png')} style={{ position: 'absolute', right: -120, top: -20, height: 760, filter: 'brightness(1.35) contrast(1.15) saturate(1.2)' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(90deg, #000 0%, #000 34%, rgba(0,0,0,0.6) 50%, transparent 66%)' }} />
      <div style={{ position: 'absolute', left: 44, top: 70, width: 640 }}>
        <div style={block(112, '#fff')}>I guard a night-only border</div>
        <div style={{ ...block(104, '#e3261c'), marginTop: 22 }}>We have 5 strange rules</div>
      </div>
    </AbsoluteFill>
  );
}

// Kênh 1, khuôn MagnatesMedia: một nhân vật trung tâm vẽ bão hoà, nét mặt gian, một chữ duy nhất.
export function FraudThumb() {
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Img src={staticFile('thumbs/fraud.png')} style={{ width: 1280, height: 720, objectFit: 'cover', filter: 'saturate(1.15) contrast(1.08)' }} />
      <div style={{ position: 'absolute', left: 40, top: 40, ...block(190, '#fff'), WebkitTextStroke: '6px #000', paintOrder: 'stroke' }}>“Fake”</div>
    </AbsoluteFill>
  );
}

// Kênh 3, khuôn aiadvantage/theAIsearch: chữ to sáng, so sánh nhìn ra ngay, nhãn ngắn.
// Dấu ✓ phải đặt đúng model thắng sau khi thử thật; hiện là chỗ giữ.
const Mark = ({ ok }: { ok: boolean }) => (
  <svg width={92} height={92} viewBox="0 0 92 92" style={{ position: 'absolute', right: 10, top: 10 }}>
    <circle cx={46} cy={46} r={42} fill={ok ? '#18c25a' : '#e3261c'} stroke="#fff" strokeWidth={6} />
    {ok ? <path d="M26 47 L40 61 L66 32" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      : <path d="M30 30 L62 62 M62 30 L30 62" stroke="#fff" strokeWidth={10} strokeLinecap="round" />}
  </svg>
);

export function AiThumb() {
  const panels = [{ src: 'thumbs/ai41.png', name: 'VEO', ok: true }, { src: 'thumbs/ai42.png', name: 'KLING', ok: false }, { src: 'thumbs/ai43.png', name: 'SEEDANCE', ok: false }];
  return (
    <AbsoluteFill style={{ background: '#0d0f1a' }}>
      <div style={{ height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#ffd21f' }}>
        <div style={{ fontFamily: '"Arial Black", sans-serif', fontSize: 108, color: '#0d0f1a', letterSpacing: -2 }}>SAME PROMPT</div>
      </div>
      <div style={{ display: 'flex', gap: 12, padding: '14px 14px 0' }}>
        {panels.map((p) => (
          <div key={p.name} style={{ position: 'relative', flex: 1, height: 542, overflow: 'hidden', borderRadius: 14, border: `6px solid ${p.ok ? '#18c25a' : '#e3261c'}` }}>
            <Img src={staticFile(p.src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 25%' }} />
            <Mark ok={p.ok} />
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, textAlign: 'center', padding: '8px 0', background: 'rgba(0,0,0,0.75)', fontFamily: '"Arial Black", sans-serif', fontSize: 50, color: '#fff' }}>{p.name}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
}
