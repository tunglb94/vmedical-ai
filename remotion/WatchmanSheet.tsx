import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { Watchman, type WatchMood } from './Watchman';

// Bảng nét mặt của mascot The Watchman trên nền banner kênh, để duyệt thiết kế.
export function WatchmanSheet() {
  const fr = useCurrentFrame();
  const moods: [WatchMood, number][] = [['neutral', 0.3], ['creepy', 0.4], ['scared', 0.9], ['shh', 0], ['point', 0.2]];
  return (
    <AbsoluteFill style={{ background: '#05070a' }}>
      <Img src={staticFile('brand-lsl/banner_bg.png')} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.45 }} />
      <AbsoluteFill style={{ flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', paddingBottom: 80 }}>
        {moods.map(([m, mo]) => (
          <div key={m} style={{ textAlign: 'center', transform: 'scale(0.82)' }}>
            <Watchman frame={fr + m.length * 7} mouth={mo} mood={m} pointAngle={-25} />
            <div style={{ color: '#f2ead8', fontFamily: 'Arial', fontWeight: 900, fontSize: 34, marginTop: 10 }}>{m.toUpperCase()}</div>
          </div>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
