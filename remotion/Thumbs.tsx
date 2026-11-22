import { useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, Img, staticFile } from 'remotion';

// Thumbnail 1280x720 cho 3 kênh. Công thức lấy từ đối thủ vượt trội: docs/THUMBNAIL.md.
export const THUMB = { width: 1280, height: 720 };

// Anton: chữ đặc, hẹp, gần với font của Lighthouse Horror và MagnatesMedia.
function useAnton() {
  const [handle] = useState(() => {
    const h = delayRender('tải font Anton');
    const face = new FontFace('Anton', `url(${staticFile('fonts/anton.woff2')})`);
    face.load().then((f) => { document.fonts.add(f); continueRender(h); });
    return h;
  });
  return handle;
}

// Vết xước kiểu grunge: nhiễu đục lỗ lên chữ, như chữ của đối thủ.
const Grunge = () => (
  <svg width={0} height={0} style={{ position: 'absolute' }}>
    <filter id="grunge">
      <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves={2} seed={4} result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -7 5.5" result="m" />
      <feComposite in="SourceGraphic" in2="m" operator="in" />
    </filter>
  </svg>
);

const word = (size: number, color: string): React.CSSProperties => ({
  fontFamily: 'Anton', fontSize: size, lineHeight: 1.02, color, textTransform: 'uppercase', letterSpacing: 1, filter: 'url(#grunge)',
});
const shadow: React.CSSProperties = { filter: 'drop-shadow(0 5px 0 rgba(0,0,0,0.85)) drop-shadow(0 0 18px rgba(0,0,0,0.9))' };

// Kênh 2, khuôn Lighthouse Horror: khối chữ căn giữa ở nửa trái, dòng mồi nhỏ, danh từ chính rất to, chữ đỏ vừa.
// Nửa phải: một vật biểu tượng to, phát sáng, chi tiết rùng rợn nằm ngay trên vật.
export function HorrorThumb() {
  useAnton();
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Grunge />
      <Img src={staticFile('thumbs/horror62.png')} style={{ position: 'absolute', left: 700, top: -40, height: 900, transform: 'scaleX(-1)', filter: 'contrast(1.1) saturate(1.15)' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(90deg, #000 0%, #000 55%, rgba(0,0,0,0.6) 61%, transparent 70%)' }} />
      <div style={{ position: 'absolute', left: 20, top: 0, bottom: 0, width: 600, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', ...shadow }}>
        <div style={word(74, '#fff')}>I guard a</div>
        <div style={word(138, '#fff')}>night-only</div>
        <div style={{ ...word(138, '#fff'), marginTop: -6 }}>border</div>
        <div style={{ ...word(92, '#ff2a1f'), marginTop: 10 }}>We have <span style={{ fontSize: 124 }}>5</span></div>
        <div style={word(92, '#ff2a1f')}>strange rules</div>
      </div>
    </AbsoluteFill>
  );
}

// Kênh 1, khuôn MagnatesMedia ("DARK … TRUTH"): hai chữ khổng lồ ở mép trên, tách sang hai bên đầu nhân vật.
export function FraudThumb() {
  useAnton();
  const big: React.CSSProperties = { ...word(220, '#fff'), position: 'absolute', top: -14 };
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Grunge />
      <Img src={staticFile('thumbs/fraud.png')} style={{ width: 1280, height: 720, objectFit: 'cover', filter: 'saturate(1.15) contrast(1.08)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 60% 45% at 50% 0%, transparent 40%, rgba(0,0,0,0.35))' }} />
      <AbsoluteFill style={shadow}>
        <div style={{ ...big, left: 150 }}>All</div>
        <div style={{ ...big, right: 40 }}>Fake</div>
      </AbsoluteFill>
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
