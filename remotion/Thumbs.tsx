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
// Nửa phải: hình Qwen-Image có cái sai gắn với truyện (hàng sinh vật chờ qua biên giới / bàn tay đưa hộ chiếu).
// Hai bản A và B để thử bằng Test & Compare của YouTube.
function HorrorText({ width, lead = 'I guard a', big = ['night-only', 'border'], hook, hookColor = '#ff2a1f' }: { width: number; lead?: string; big?: string[]; hook?: string[]; hookColor?: string }) {
  const hookLines = hook ?? ['We have <5>', 'strange rules'];
  return (
    <div style={{ position: 'absolute', left: 16, top: 0, bottom: 0, width, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', ...shadow }}>
      <div style={word(70, '#fff')}>{lead}</div>
      {big.map((w, i) => <div key={w} style={{ ...word(124, '#fff'), marginTop: i ? -6 : 0 }}>{w}</div>)}
      {hookLines.map((line, i) => {
        const m = line.match(/^(.*)<(.+)>(.*)$/);
        if (m) return <div key={i} style={{ ...word(86, hookColor), marginTop: i ? 0 : 10 }}>{m[1]}<span style={{ fontSize: 116 }}>{m[2]}</span>{m[3]}</div>;
        return <div key={i} style={{ ...word(86, hookColor), marginTop: i ? 0 : 10 }}>{line}</div>;
      })}
    </div>
  );
}

// img/lead/big/left đổi theo từng tập (Root.tsx truyền defaultProps).
export function HorrorThumb({ img = 'thumbs/horrorA.png', lead, big, hook, hookColor, left = 150 }: { img?: string; lead?: string; big?: string[]; hook?: string[]; hookColor?: string; left?: number }) {
  useAnton();
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Grunge />
      <Img src={staticFile(img)} style={{ position: 'absolute', left, top: -6, width: 1280, filter: 'contrast(1.08) saturate(1.1)' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(90deg, #000 0%, rgba(0,0,0,0.9) 28%, transparent 44%)' }} />
      <HorrorText width={540} lead={lead} big={big} hook={hook} hookColor={hookColor} />
    </AbsoluteFill>
  );
}

export function HorrorThumbB() {
  useAnton();
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Grunge />
      <Img src={staticFile('thumbs/horrorB.png')} style={{ position: 'absolute', left: 190, top: -6, width: 1280, filter: 'contrast(1.08) saturate(1.1)' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(90deg, #000 0%, rgba(0,0,0,0.85) 30%, transparent 48%)' }} />
      <HorrorText width={560} />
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

// Kênh 1, bản có quốc gia: tên nước + cờ ở bên trái đầu nhân vật, lời buộc tội ở bên phải.
// Người dùng (22/11/2026): nói về nước nào thì để tên và cờ nước đó cho thu hút. stripes: các dải màu cờ từ trên xuống.
export function CountryFraudThumb({ country = "INDONESIA'S", stripes = ['#ce1126', '#ffffff'], left = 'FAKE', right = 'UNICORN' }: { country?: string; stripes?: string[]; left?: string; right?: string }) {
  useAnton();
  const fr = (i: number) => `M0 ${i * 30} Q60 ${i * 30 - 10} 120 ${i * 30} T240 ${i * 30} V${(i + 1) * 30} Q180 ${(i + 1) * 30 + 10} 120 ${(i + 1) * 30} T0 ${(i + 1) * 30} Z`;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Grunge />
      <Img src={staticFile('thumbs/fraud.png')} style={{ width: 1280, height: 720, objectFit: 'cover', filter: 'saturate(1.15) contrast(1.08)' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.55), transparent 32%, transparent 68%, rgba(0,0,0,0.55))' }} />
      <AbsoluteFill style={shadow}>
        <div style={{ position: 'absolute', left: 24, top: 30, width: 400, textAlign: 'center' }}>
          <svg width={240} height={stripes.length * 30 + 12} viewBox={`0 -6 240 ${stripes.length * 30 + 12}`} style={{ transform: 'rotate(-4deg)', filter: 'drop-shadow(0 6px 0 rgba(0,0,0,0.8))' }}>
            {stripes.map((c, i) => <path key={i} d={fr(i)} fill={c} />)}
          </svg>
          <div style={{ ...word(90, '#fff'), marginTop: 6 }}>{country}</div>
        </div>
        <div style={{ position: 'absolute', right: 30, top: 18, width: 430, textAlign: 'center' }}>
          <div style={word(150, '#ffd21f')}>{left}</div>
          <div style={{ ...word(118, '#fff'), marginTop: -10 }}>{right}</div>
        </div>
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
