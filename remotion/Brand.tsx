import { useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, Img, staticFile } from 'remotion';

// Banner kênh Paper Tigers 2048x1152. Mọi thứ quan trọng nằm trong vùng an toàn 1235x338 ở giữa (hiện trên mọi thiết bị).
export const BANNER = { width: 2048, height: 1152 };
const SAFE = { w: 1235, h: 338 };

export function PaperTigersBanner() {
  const [h] = useState(() => {
    const id = delayRender('font');
    new FontFace('Anton', `url(${staticFile('fonts/anton.woff2')})`).load().then((f) => { document.fonts.add(f); continueRender(id); });
    return id;
  });
  void h;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Img src={staticFile('brand/banner_bg.png')} style={{ width: 2048, height: 1152, objectFit: 'cover', filter: 'brightness(0.85)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 45% 35% at 50% 50%, rgba(0,0,0,0.75), transparent 100%)' }} />
      <div style={{ position: 'absolute', left: (2048 - SAFE.w) / 2, top: (1152 - SAFE.h) / 2, width: SAFE.w, height: SAFE.h, display: 'flex', alignItems: 'center', gap: 44 }}>
        <Img src={staticFile('brand/tiger_cut.png')} style={{ height: 320, filter: 'drop-shadow(0 10px 24px rgba(0,0,0,0.9))' }} />
        <div style={{ filter: 'drop-shadow(0 5px 0 rgba(0,0,0,0.85)) drop-shadow(0 0 20px rgba(0,0,0,0.9))' }}>
          <div style={{ fontFamily: 'Anton', fontSize: 156, lineHeight: 1, color: '#f2ead8', letterSpacing: 3 }}>PAPER TIGERS</div>
          <div style={{ height: 6, width: 220, background: '#e3261c', margin: '14px 0 16px' }} />
          <div style={{ fontFamily: 'Georgia, serif', fontSize: 44, color: '#e9dcc0' }}>The rise and fall of Asia&apos;s hollow empires</div>
        </div>
      </div>
    </AbsoluteFill>
  );
}

// Banner kênh Late Shift Logs (kinh dị). Vùng an toàn 1235x338 ở giữa, như banner Paper Tigers.
export function LateShiftBanner() {
  const [h] = useState(() => {
    const id = delayRender('font');
    Promise.all([
      new FontFace('Anton', `url(${staticFile('fonts/anton.woff2')})`).load(),
      new FontFace('SpecialElite', `url(${staticFile('fonts/special-elite.woff2')})`).load(),
    ]).then((fs) => { fs.forEach((x) => document.fonts.add(x)); continueRender(id); });
    return id;
  });
  void h;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Img src={staticFile('brand-lsl/banner_bg.png')} style={{ width: 2048, height: 1152, objectFit: 'cover' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 42% 32% at 50% 50%, rgba(0,0,0,0.8), transparent 100%)' }} />
      <div style={{ position: 'absolute', left: (2048 - SAFE.w) / 2, top: (1152 - SAFE.h) / 2, width: SAFE.w, height: SAFE.h, display: 'flex', alignItems: 'center', gap: 40 }}>
        <Img src={staticFile('brand-lsl/icon.png')} style={{ height: 300, filter: 'drop-shadow(0 0 30px rgba(227,38,28,0.6))' }} />
        <div style={{ filter: 'drop-shadow(0 5px 0 rgba(0,0,0,0.85)) drop-shadow(0 0 20px rgba(0,0,0,0.9))' }}>
          <div style={{ fontFamily: 'Anton', fontSize: 112, lineHeight: 1, color: '#f2ead8', letterSpacing: 3, whiteSpace: 'nowrap' }}>LATE SHIFT LOGS</div>
          <div style={{ height: 6, width: 220, background: '#e3261c', margin: '14px 0 16px' }} />
          <div style={{ fontFamily: 'SpecialElite', fontSize: 31, color: '#e9dcc0', whiteSpace: 'nowrap' }}>Night shift jobs. Strange rules. Original horror.</div>
        </div>
      </div>
    </AbsoluteFill>
  );
}
