import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { ParallaxShot } from './ParallaxShot';

// Bản demo 10 giây kênh 2. Hai cảnh S2, lớp sương trôi (lớp chuyển động thứ hai), đèn nhấp nháy, thẻ tiêu đề.
// Tiếng làm riêng bằng FFmpeg sau khi render.

function Fog() {
  const f = useCurrentFrame();
  const blob = (x: number, y: number, r: number) => `radial-gradient(circle at ${x}% ${y}%, rgba(180,220,225,0.35), transparent ${r}%)`;
  return (
    <AbsoluteFill
      style={{
        background: [blob(20, 70, 35), blob(60, 80, 40), blob(85, 60, 30)].join(','),
        transform: `translateX(${interpolate(f, [0, 300], [-120, 120])}px)`,
        mixBlendMode: 'screen',
        opacity: 0.55,
      }}
    />
  );
}

function Title() {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', background: `rgba(0,0,0,${0.55 * o})` }}>
      <div style={{ opacity: o, textAlign: 'center', color: '#f2ead8', fontFamily: 'Georgia, serif' }}>
        <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: 6 }}>THE NIGHT CROSSING</div>
        <div style={{ fontSize: 44, marginTop: 18, color: '#e7b54a', letterSpacing: 2 }}>Five rules. I broke the third.</div>
      </div>
    </AbsoluteFill>
  );
}

export function DemoBorder() {
  const f = useCurrentFrame();
  const flicker = 1 + 0.12 * Math.sin(f * 1.7) * Math.sin(f * 0.37);
  const fadeIn = interpolate(f, [0, 15], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ backgroundColor: '#000', opacity: fadeIn }}>
      <Sequence durationInFrames={135}>
        <ParallaxShot src="demo-border/s1.jpg" depth="demo-border/s1_d.png" x={[-0.1, 0.1]} z={[4.2, 3.7]} />
      </Sequence>
      <Sequence from={135}>
        <AbsoluteFill style={{ filter: `brightness(${flicker})` }}>
          <ParallaxShot src="demo-border/s2.jpg" depth="demo-border/s2_d.png" x={[-0.22, 0.22]} />
        </AbsoluteFill>
      </Sequence>
      <Fog />
      <Sequence from={255}>
        <Title />
      </Sequence>
    </AbsoluteFill>
  );
}

export const DEMO_BORDER = { fps: 30, width: 1920, height: 1080, durationInFrames: 300 };
