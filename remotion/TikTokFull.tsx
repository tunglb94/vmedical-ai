import { useState } from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from 'remotion';
import PLAN from './tiktok-plan.json';

// Video TikTok "3 sai lầm khi làm video" (nguồn I:\tiktok). Kế hoạch cắt/chữ do I:\tiktok\make-plan.py sinh ra.
// Phong cách theo video mẫu: thẻ kính phía trên, phụ đề theo cụm, cắt nhảy có zoom. Màu gốc, không chỉnh.
const FPS = 30;
const SRC = 'tiktok/src_k.mp4'; // bản mã lại keyframe mỗi 1s để tua nhanh, màu giữ nguyên
type Seg = { kind: string; from: number; to: number; file?: string; label?: string; framed?: boolean; vol?: number; n?: number; of?: number };
const SEGS = (PLAN.segs as Seg[]).map((s) => ({ ...s, len: Math.round((s.to - s.from) * FPS) }));
const OUT0 = SEGS.reduce<number[]>((a, s, i) => [...a, i ? a[i - 1]! + SEGS[i - 1]!.len : 0], []);
const TOTAL = OUT0[SEGS.length - 1]! + SEGS[SEGS.length - 1]!.len;
export const TIKTOK_FULL = { fps: FPS, width: 1080, height: 1920, durationInFrames: TOTAL };

// Giây của video gốc -> khung xuất. Rơi vào chỗ đã cắt thì lấy đầu đoạn kế tiếp.
const toOut = (t: number) => {
  for (let i = 0; i < SEGS.length; i++) {
    const s = SEGS[i]!;
    if (s.kind !== 'src') continue;
    if (t < s.from) return OUT0[i]!;
    if (t < s.to) return OUT0[i]! + Math.round((t - s.from) * FPS);
  }
  return TOTAL;
};
const WORDS = (PLAN.words as [string, number, number][]).map(([w, t, key]) => ({ w, t, f: toOut(t), key: !!key }));
const LINES = PLAN.lines as [number, number][];
const norm = (w: string) => w.toLowerCase().replace(/[,.?!]/g, '');
// Mốc giây của chữ `w` đầu tiên sau giây `after`. Sai chữ thì báo lỗi ngay khi dựng.
const T = (w: string, after: number) => {
  const x = WORDS.find((x) => x.t >= after && norm(x.w) === w.toLowerCase());
  if (!x) throw new Error(`không thấy chữ "${w}" sau ${after}s`);
  return x.t;
};
const F = toOut;

const Y = '#FFD43B';
const glass: React.CSSProperties = {
  background: 'rgba(14,14,20,0.66)', backdropFilter: 'blur(18px)', border: '1.5px solid rgba(255,255,255,0.16)',
  borderRadius: 34, boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
};
const font = (size: number, weight = 900): React.CSSProperties => ({ fontFamily: 'MontB', fontWeight: weight, fontSize: size });
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const pop = (frame: number, start: number, stiff = 180, damp = 13) => spring({ frame: frame - start, fps: FPS, config: { damping: damp, stiffness: stiff } });
const fadeOut = (frame: number, end: number) => interpolate(frame, [end - 4, end], [1, 0], clamp);

// ---------- Kế hoạch lớp phủ (giây của video gốc) ----------
type DeckItem = { src: string; t: number; w: number; h: number; pos: string; r: number; label: string };
const DECKS: { to: number; items: DeckItem[] }[] = [
  { to: 4.18, items: [
    { src: 'tiktok/el/tn1.jpg', t: 1.86, w: 700, h: 380, pos: '50% 30%', r: -3, label: '306 TRIỆU VIEW' },
    { src: 'tiktok/el/tn2.png', t: 2.54, w: 560, h: 390, pos: '50% 30%', r: 3, label: '$20.9K HOA HỒNG' },
    { src: 'tiktok/el/tn3.jpg', t: 3.46, w: 420, h: 390, pos: '50% 42%', r: -2, label: '£3.0K DOANH SỐ' },
  ] },
  // "những tập đoàn lớn đa quốc gia như là Meta, Google": dồn ảnh nhanh, mỗi ảnh ~0.5s
  { to: T('tư', 16.5), items: [
    { src: 'tiktok/el/tcb.jpg', t: T('tập', 13), w: 700, h: 430, pos: '50% 40%', r: -3, label: 'TECHCOMBANK' },
    { src: 'tiktok/el/intel.jpg', t: T('lớn', 13.9), w: 700, h: 410, pos: '50% 50%', r: 3, label: 'INTEL' },
    { src: 'tiktok/el/vtv.jpg', t: T('quốc', 14.5), w: 520, h: 430, pos: '50% 30%', r: -3, label: 'VTV' },
    { src: 'tiktok/el/meta1.jpg', t: T('meta', 14), w: 700, h: 430, pos: '50% 45%', r: 3, label: 'META' },
    { src: 'tiktok/el/studio.jpg', t: T('google', 15), w: 520, h: 430, pos: '50% 40%', r: -3, label: 'QUAY TVC' },
    { src: 'tiktok/el/meta2.jpg', t: T('như', 16.5), w: 700, h: 430, pos: '50% 50%', r: 3, label: 'TẬP ĐOÀN ĐA QUỐC GIA' },
  ] },
  { to: 22.386, items: [
    { src: 'tiktok/el/sme1.jpg', t: T('50', 17), w: 480, h: 430, pos: '50% 45%', r: -3, label: '50+ KHÁCH HÀNG' },
    { src: 'tiktok/el/usac.webp', t: T('hàng', 17.9), w: 720, h: 410, pos: '50% 45%', r: 3, label: 'USAC CHIROPRACTIC' },
    { src: 'tiktok/el/sme2.jpg', t: T('doanh', 18.5), w: 480, h: 430, pos: '50% 50%', r: -3, label: 'DN VỪA & NHỎ' },
    { src: 'tiktok/el/spa.webp', t: T('nhỏ', 20), w: 640, h: 430, pos: '50% 50%', r: 3, label: 'HẰNG SEN · TÂN Á' },
  ] },
];
const HEADERS = [
  { t: 28.39, to: 62.18, num: 1, title: 'Quá mê thiết bị' },
  { t: 62.51, to: 116.35, num: 2, title: 'Không biết làm hook' },
  { t: 117.43, to: 160.4, num: 3, title: 'Bỏ qua tỷ lệ giữ chân' },
];
type ListP = { t: number; to: number; kicker?: string; title: string; icon: string; items: [number, string][] };
const LISTS: ListP[] = [
  { t: T('không', 31.5), to: 43.2, kicker: 'SAI LẦM #1', title: 'KHÔNG cần mua', icon: '✕', items: [[T('máy', 34.5), 'Máy quay xịn'], [T('mic', 35.8), 'Mic thu âm'], [T('setup', 37.5), 'Đèn, setup']] },
  { t: T('content', 48), to: 62.18, kicker: 'ĐIỀU QUAN TRỌNG', title: 'Thứ giúp video viral', icon: '✓', items: [[T('content', 48), 'Nội dung (content)'], [T('giá', 51), 'Giá trị cho người xem'], [T('giữ', 54.5), 'Giữ chân người xem']] },
  { t: 65.74, to: 72.4, kicker: 'SAI LẦM #2', title: 'HOOK là gì?', icon: '→', items: [[T('mở', 65.7), 'Phần mở đầu video'], [T('giữ', 67.5), 'Giữ chân người xem']] },
  { t: T('thuật', 73), to: T('xây', 99.5), kicker: 'TIKTOK', title: 'Thuật toán phân phối', icon: '#', items: [[T('up', 80), 'Bạn đăng video'], [T('200', 85), '~200 người xem thử'], [T('reaction', 92), 'Đo phản ứng người xem'], [T('đề', 98.5), 'Quyết định đề xuất tiếp']] },
  { t: T('họ', 133), to: 140.15, kicker: 'VÌ SAO?', title: 'Bí quyết của họ', icon: '★', items: [[T('hay', 136.5), 'Phần HAY NHẤT'], [T('cuối', 138), 'để ở CUỐI video']] },
  { t: 140.78, to: 151.5, kicker: 'KẾT QUẢ', title: 'Thuật toán thấy', icon: '✓', items: [[T('giữ', 140.7), 'Người xem ở lại lâu'], [T('đề', 148.8), 'Đề xuất tiếp cho bạn']] },
  { t: T('chia', 160.4), to: T('follow', 168.5), kicker: 'VIDEO SAU', title: 'Phần 2 sẽ có', icon: '▶', items: [[T('biểu', 163.5), 'Biểu đồ giữ chân'], [T('cách', 165.5), 'Cách giữ người xem lâu hơn']] },
];
// Biểu đồ giữ chân vẽ lại từ ảnh trong element/ (giây 0-33, % người xem còn lại).
const CHARTS = [
  { t: T('xây', 99.5), to: T('gợi', 108), title: 'Hook dở → lướt đi ngay', data: [[0, 100], [2, 74], [4, 50], [6, 42], [10, 39], [20, 37], [33, 34]] },
  { t: T('tỷ', 122.5), to: 128.82, title: 'Tỷ lệ giữ chân', data: [[0, 100], [6, 93], [12, 82], [16, 76], [22, 72], [27, 69], [30, 66], [33, 3]] },
];
type BigL = [number, string, string, number];
const BIGS: { t: number; to: number; lines: BigL[] }[] = [
  { t: T('3', 23), to: 28.09, lines: [[T('3', 23), '3', Y, 260], [T('sai', 23.5), 'SAI LẦM', '#fff', 110], [T('mới', 26.3), 'khi mới làm video', 'rgba(255,255,255,0.85)', 46]] },
  { t: T('nhiều', 118), to: 122.32, lines: [[T('hook', 119.5), 'HOOK HAY', '#fff', 120], [T('viral', 120.5), '≠ VIRAL', Y, 140]] },
  { t: 152.15, to: 160.4, lines: [[T('không', 153.3), 'KHÔNG PHẢI', '#fff', 92], [T('may', 153.8), 'MAY MẮN', '#fff', 120], [T('thuật', 154.5), 'LÀ THUẬT TOÁN', Y, 96]] },
];
const FOLLOW = T('follow', 168.5);
const GUIDE = { t: 4.3, to: 8.48, thumbs: 7.34 };
const NAME = { t: 8.88, to: DECKS[1]!.items[0]!.t };  // tên hiện tới khi dồn ảnh tập đoàn

// Khoảng khung đang có thẻ ở phía trên (thì ẩn thẻ tiêu đề sai lầm cho khỏi chồng nhau)
const TOP: [number, number][] = [
  ...DECKS.map((d) => [F(d.items[0]!.t), F(d.to)] as [number, number]),
  ...LISTS.map((l) => [F(l.t), F(l.to)] as [number, number]),
  ...CHARTS.map((c) => [F(c.t), F(c.to)] as [number, number]),
  ...BIGS.map((b) => [F(b.t), F(b.to)] as [number, number]),
];
const topBusy = (f: number) => TOP.some(([a, b]) => f >= a - 2 && f < b + 2);

const SLAMS = [0, ...DECKS.flatMap((d) => d.items.map((x) => F(x.t))), ...BIGS.flatMap((b) => b.lines.map((l) => F(l[0])))];
const shake = (frame: number) => SLAMS.reduce((a, f0, k) => {
  const t = frame - f0;
  if (t < 0 || t > 8) return a;
  const amp = (f0 < 130 ? 16 : 9) * (1 - t / 8);
  return [a[0]! + amp * Math.sin(t * 2.7 + k), a[1]! + amp * Math.cos(t * 3.3 + k)];
}, [0, 0]);

// Zoom: đổi mức ở mỗi lần cắt và mỗi ~2s (đầu dòng phụ đề). Mức xoay vòng xa/gần/cận;
// cứ lần thứ 3 thì zoom trượt mượt (zoom in/out) thay vì cắt cứng.
const LEVELS = [1.0, 1.17, 1.06, 1.26];
const BOUNDS = (() => {
  const cuts = SEGS.filter((s) => s.kind === 'src').map((s) => OUT0[SEGS.indexOf(s)]!);
  const out = [...cuts];
  let last = 0;
  for (const [i0] of LINES) {
    const f = WORDS[i0]!.f;
    const near = Math.min(...cuts.map((c) => Math.abs(c - f)));
    if (f - last >= 60 && near >= 30) { out.push(f); last = f; }
    if (cuts.some((c) => c > last && c <= f)) last = Math.max(...cuts.filter((c) => c <= f));
  }
  return [...new Set(out)].sort((a, b) => a - b);
})();
const zoomAt = (frame: number) => {
  let k = 0;
  while (k + 1 < BOUNDS.length && BOUNDS[k + 1]! <= frame) k++;
  const a = BOUNDS[k]!, b = BOUNDS[k + 1] ?? TOTAL;
  const cur = LEVELS[k % 4]!, prev = LEVELS[(k + 3) % 4]!;
  const smooth = k % 3 === 2 && !SEGS.some((s, i) => s.kind === 'src' && OUT0[i] === a);
  const lv = smooth ? prev + (cur - prev) * spring({ frame: frame - a, fps: FPS, config: { damping: 18, stiffness: 90 } }) : cur;
  return lv + 0.03 * (frame - a) / Math.max(1, b - a);
};

function useFont() {
  useState(() => {
    const id = delayRender('font');
    Promise.all([
      new FontFace('MontB', `url(${staticFile('fonts/Montserrat-Black.ttf')})`, { weight: '900' }).load(),
      new FontFace('MontB', `url(${staticFile('fonts/Montserrat-ExtraBold.ttf')})`, { weight: '800' }).load(),
    ]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(id); });
    return id;
  });
}

// ---------- Thành phần ----------
// Ảnh to giữa phía trên, ảnh sau tới thì ảnh trước lùi ra sau thành xấp; nhãn vàng ghi số.
function Deck({ d }: { d: (typeof DECKS)[number] }) {
  const frame = useCurrentFrame();
  const end = F(d.to);
  if (frame < F(d.items[0]!.t) || frame >= end) return null;
  return (
    <AbsoluteFill style={{ opacity: fadeOut(frame, end) }}>
      {d.items.map((c, k) => {
        const f0 = F(c.t);
        if (frame < f0) return null;
        const p = pop(frame, f0, 260, 11);
        const back = d.items.slice(k + 1).reduce((a, n) => a + pop(frame, F(n.t), 170, 18), 0);
        const side = k % 2 ? 1 : -1;
        const lp = pop(frame, f0 + 5, 220, 10);
        return (
          <div key={k} style={{
            position: 'absolute', left: 540 - c.w / 2, top: 110, width: c.w, height: c.h + 70, transformOrigin: '50% 100%',
            transform: `translate(${side * back * 150}px, ${-back * 25}px) rotate(${c.r + side * back * 6}deg) scale(${(2.1 - 1.1 * p) * (1 - back * 0.16)})`,
            opacity: Math.min(1, p * 3) * Math.max(0, Math.min(1, 2.2 - back)), filter: `brightness(${1 - Math.min(back, 1.5) * 0.3})`,
          }}>
            <div style={{ width: c.w, height: c.h, borderRadius: 26, overflow: 'hidden', border: '5px solid #fff', boxShadow: '0 30px 70px rgba(0,0,0,0.6)', background: '#fff' }}>
              <Img src={staticFile(c.src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: c.pos }} />
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, top: c.h - 38, display: 'flex', justifyContent: 'center', opacity: frame < f0 + 5 ? 0 : Math.max(0, 1 - back * 4) }}>
              <div style={{ ...font(56), background: Y, color: '#111', padding: '8px 26px', borderRadius: 16, boxShadow: '0 12px 30px rgba(0,0,0,0.5)', transform: `rotate(${-c.r - 2}deg) scale(${lp})`, whiteSpace: 'nowrap' }}>{c.label}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
}

// Mở màn: số tiền đếm nhanh lên $7.576 (doanh thu thật trong ảnh YouTube) trước khi ảnh bằng chứng đập vào.
function MoneyCounter() {
  const frame = useCurrentFrame();
  const end = F(DECKS[0]!.items[0]!.t);
  if (frame >= end + 6) return null;
  const v = Math.round(7576 * (1 - Math.pow(1 - interpolate(frame, [3, end - 6], [0, 1], clamp), 3)));
  const p = pop(frame, 0, 200, 12);
  const out = interpolate(frame, [end, end + 6], [1, 0], clamp);
  return (
    <div style={{ position: 'absolute', top: 200, left: 0, right: 0, textAlign: 'center', opacity: out, transform: `scale(${(2.2 - 1.2 * p) * (1 + (1 - out) * 0.4)})` }}>
      <div style={{ ...font(36, 800), letterSpacing: 6, color: 'rgba(255,255,255,0.9)' }}>THU NHẬP TỪ VIDEO</div>
      <div style={{ ...font(190), lineHeight: 1.05, color: '#45FF9A', fontVariantNumeric: 'tabular-nums', WebkitTextStroke: '10px #04220f', paintOrder: 'stroke fill', textShadow: '0 0 40px rgba(69,255,154,0.55), 0 14px 30px rgba(0,0,0,0.6)' }}>${v.toLocaleString('de-DE')}</div>
    </div>
  );
}

function GuideCard() {
  const frame = useCurrentFrame();
  const a = F(GUIDE.t), end = F(GUIDE.to);
  if (frame < a || frame >= end) return null;
  const p = pop(frame, a + 2);
  const fIn = F(GUIDE.thumbs);
  const thumbs = DECKS[0]!.items;
  return (
    <AbsoluteFill style={{ opacity: fadeOut(frame, end) }}>
      <div style={{ ...glass, position: 'absolute', left: 140, top: 140, width: 800, padding: '26px 0 28px', textAlign: 'center', transform: `translateY(${(1 - p) * -80}px)`, opacity: Math.min(1, p * 2) }}>
        <div style={{ ...font(56), color: '#fff' }}>Kiếm tiền từ <span style={{ color: Y }}>video</span></div>
        <div style={{ ...font(30, 800), color: 'rgba(255,255,255,0.65)', marginTop: 6 }}>hướng dẫn từ A tới Z</div>
      </div>
      {thumbs.map((c, k) => {
        if (frame < fIn + k * 3) return null;
        const q = pop(frame, fIn + k * 3);
        return (
          <div key={k} style={{ position: 'absolute', left: 95 + k * 305, top: 330, width: 280, height: 250, borderRadius: 20, overflow: 'hidden', border: '4px solid #fff', boxShadow: '0 20px 40px rgba(0,0,0,0.5)', transform: `translateY(${(1 - q) * 60}px) scale(${0.6 + 0.4 * q}) rotate(${(k - 1) * 4}deg)`, opacity: Math.min(1, q * 2) }}>
            <Img src={staticFile(c.src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: c.pos }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
}

function NameCard() {
  const frame = useCurrentFrame();
  const a = F(NAME.t), end = F(NAME.to);
  if (frame < a || frame >= end) return null;
  const p = pop(frame, a + 3);
  return (
    <div style={{ ...glass, position: 'absolute', left: 150, top: 170, width: 780, padding: '34px 0 38px', textAlign: 'center', transform: `scale(${0.7 + 0.3 * p})`, opacity: Math.min(1, p * 2) * fadeOut(frame, end) }}>
      <div style={{ ...font(76), color: '#fff' }}>Tùng Lê</div>
      <div style={{ height: 5, width: 120 * p, background: Y, margin: '14px auto 18px', borderRadius: 3 }} />
      <div style={{ ...font(34, 800), color: 'rgba(255,255,255,0.85)' }}>15+ năm Marketing · Meta, Google</div>
    </div>
  );
}

// Thẻ tiêu đề từng sai lầm, đứng yên phía trên suốt phần đó (kiểu "Bad Hook" của video mẫu).
function Header({ h }: { h: (typeof HEADERS)[number] }) {
  const frame = useCurrentFrame();
  const a = F(h.t), end = F(h.to);
  if (frame < a || frame >= end) return null;
  const p = pop(frame, a, 200, 13);
  let vis = 1;
  for (let k = 0; k <= 4; k++) if (topBusy(frame - k) || topBusy(frame + k)) vis = Math.min(vis, k / 4);
  return (
    <div style={{ ...glass, position: 'absolute', left: 120, top: 130, width: 840, padding: '22px 0 26px', textAlign: 'center', opacity: Math.min(1, p * 2) * vis * fadeOut(frame, end), transform: `translateY(${(1 - p) * -90}px) scale(${0.9 + 0.1 * vis})` }}>
      <div style={{ ...font(30, 800), color: Y, letterSpacing: 5 }}>SAI LẦM #{h.num}</div>
      <div style={{ ...font(58), color: '#fff', marginTop: 4 }}>{h.title}</div>
    </div>
  );
}

function ListPanel({ l }: { l: ListP }) {
  const frame = useCurrentFrame();
  const a = F(l.t), end = F(l.to);
  if (frame < a || frame >= end) return null;
  const p = pop(frame, a, 200, 14);
  const bg = l.icon === '✕' ? '#ff4d5e' : l.icon === '✓' ? '#2fd27a' : Y;
  return (
    <div style={{ ...glass, position: 'absolute', left: 80, top: 110, width: 920, padding: '26px 44px 30px', opacity: Math.min(1, p * 2) * fadeOut(frame, end), transform: `translateY(${(1 - p) * -90}px)` }}>
      {l.kicker && <div style={{ ...font(28, 800), color: Y, letterSpacing: 5 }}>{l.kicker}</div>}
      <div style={{ ...font(54), color: '#fff', margin: '4px 0 14px' }}>{l.title}</div>
      {l.items.map(([t, text], k) => {
        const f0 = F(t);
        if (frame < f0) return null;
        const q = pop(frame, f0, 240, 12);
        return (
          <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 14, transform: `translateX(${(1 - q) * -60}px)`, opacity: Math.min(1, q * 2) }}>
            <div style={{ ...font(34), width: 58, height: 58, borderRadius: 29, background: bg, color: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transform: `scale(${q})` }}>{l.icon === '#' ? k + 1 : l.icon}</div>
            <div style={{ ...font(44, 800), color: '#fff' }}>{text}</div>
          </div>
        );
      })}
    </div>
  );
}

function Chart({ c }: { c: (typeof CHARTS)[number] }) {
  const frame = useCurrentFrame();
  const a = F(c.t), end = F(c.to);
  if (frame < a || frame >= end) return null;
  const p = pop(frame, a, 200, 14);
  const draw = interpolate(frame, [a + 6, a + 36], [0, 1], clamp);
  const W = 760, H = 270, X0 = 70;
  const pts = c.data.map(([s, v]) => [X0 + (s! / 33) * W, 20 + (1 - v! / 100) * H] as const);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const len = pts.reduce((acc, [x, y], i) => i ? acc + Math.hypot(x - pts[i - 1]![0], y - pts[i - 1]![1]) : 0, 0);
  const cut = X0 + draw * W;
  const last = pts.filter(([x]) => x <= cut + 0.5).slice(-1)[0]!;
  return (
    <div style={{ ...glass, position: 'absolute', left: 80, top: 110, width: 920, padding: '24px 30px 18px', opacity: Math.min(1, p * 2) * fadeOut(frame, end), transform: `translateY(${(1 - p) * -90}px)` }}>
      <div style={{ ...font(50), color: '#fff', textAlign: 'center' }}>{c.title}</div>
      <svg width={860} height={330} style={{ marginTop: 10 }}>
        <defs>
          <linearGradient id="ar" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#c03cff" stopOpacity={0.45} /><stop offset="1" stopColor="#c03cff" stopOpacity={0} /></linearGradient>
          <clipPath id="cp"><rect x={0} y={0} width={cut} height={330} /></clipPath>
        </defs>
        {[0, 50, 100].map((v) => (
          <g key={v}>
            <line x1={X0} x2={X0 + W} y1={20 + (1 - v / 100) * H} y2={20 + (1 - v / 100) * H} stroke="rgba(255,255,255,0.12)" strokeWidth={2} />
            <text x={X0 - 14} y={26 + (1 - v / 100) * H} fill="rgba(255,255,255,0.6)" fontSize={22} textAnchor="end" fontFamily="MontB" fontWeight={800}>{v}%</text>
          </g>
        ))}
        <text x={X0} y={H + 56} fill="rgba(255,255,255,0.6)" fontSize={22} fontFamily="MontB" fontWeight={800}>0:00</text>
        <text x={X0 + W} y={H + 56} fill="rgba(255,255,255,0.6)" fontSize={22} textAnchor="end" fontFamily="MontB" fontWeight={800}>0:33</text>
        <path d={`${d} L${X0 + W},${20 + H} L${X0},${20 + H} Z`} fill="url(#ar)" clipPath="url(#cp)" />
        <path d={d} fill="none" stroke="#e04cff" strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} style={{ filter: 'drop-shadow(0 0 10px rgba(224,76,255,0.8))' }} />
        {draw > 0.02 && <circle cx={last[0]} cy={last[1]} r={11} fill="#fff" stroke="#e04cff" strokeWidth={5} />}
      </svg>
    </div>
  );
}

function BigText({ b }: { b: (typeof BIGS)[number] }) {
  const frame = useCurrentFrame();
  const a = F(b.t), end = F(b.to);
  if (frame < a || frame >= end) return null;
  return (
    <div style={{ position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center', opacity: fadeOut(frame, end) }}>
      {b.lines.map(([t, text, color, size], k) => {
        const f0 = F(t);
        if (frame < f0) return null;
        const q = pop(frame, f0, 260, 11);
        return (
          <div key={k} style={{ ...font(size), lineHeight: 1.18, color, transform: `scale(${2 - q})`, opacity: Math.min(1, q * 3), WebkitTextStroke: `${Math.round(size / 11)}px #000`, paintOrder: 'stroke fill', filter: 'drop-shadow(0 10px 24px rgba(0,0,0,0.7))' }}>{text}</div>
        );
      })}
    </div>
  );
}

function Follow() {
  const frame = useCurrentFrame();
  const a = F(FOLLOW);
  if (frame < a) return null;
  const p = pop(frame, a, 220, 11);
  const pulse = 1 + 0.05 * Math.max(0, Math.sin((frame - a) / 5));
  return (
    <div style={{ position: 'absolute', top: 200, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${p * pulse})` }}>
      <div style={{ ...font(84), background: '#FE2C55', color: '#fff', padding: '18px 56px', borderRadius: 999, boxShadow: '0 18px 40px rgba(254,44,85,0.55)' }}>+ FOLLOW</div>
      <div style={{ ...font(40, 800), color: '#fff', marginTop: 18, WebkitTextStroke: '6px #000', paintOrder: 'stroke fill' }}>để xem phần 2</div>
    </div>
  );
}

function Captions() {
  const frame = useCurrentFrame();
  let li = -1;
  for (let k = 0; k < LINES.length; k++) if (WORDS[LINES[k]![0]]!.f <= frame) li = k; else break;
  if (li < 0) return null;
  const [i0, n] = LINES[li]!;
  const lineEnd = li + 1 < LINES.length ? WORDS[LINES[li + 1]![0]]!.f : TOTAL;
  if (frame - WORDS[i0 + n - 1]!.f > 45 && lineEnd - frame > 0) return null; // im lâu thì ẩn
  const p = pop(frame, WORDS[i0]!.f, 180, 13);
  let last = i0;
  for (let i = i0; i < i0 + n; i++) if (WORDS[i]!.f <= frame) last = i;
  return (
    <div style={{ position: 'absolute', top: 1230, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ maxWidth: 960, whiteSpace: 'nowrap', textAlign: 'center', ...font(76), lineHeight: 1.12, transform: `scale(${0.82 + 0.18 * p})`, filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.7))' }}>
        {Array.from({ length: n }, (_, k) => {
          const i = i0 + k;
          const x = WORDS[i]!;
          return (
            <span key={i} style={{ color: x.key ? Y : '#fff', opacity: x.f <= frame ? 1 : 0, marginRight: 20, display: 'inline-block', WebkitTextStroke: '9px #000', paintOrder: 'stroke fill', transform: `scale(${i === last && frame - x.f < 5 ? 1.1 : 1})` }}>{x.w}</span>
          );
        })}
      </div>
    </div>
  );
}

function SrcShot({ s }: { s: (typeof SEGS)[number] }) {
  const vol = (f: number) => Math.min(1, f / 2, (s.len - f) / 3);
  return <OffthreadVideo src={staticFile(SRC)} startFrom={Math.round(s.from * FPS)} volume={vol} style={{ width: '100%', height: '100%' }} />;
}

// Clip ví dụ: khung bo góc giữa màn hình, nền tối, nhãn tên hook phía trên. Che watermark của clip gốc.
function ClipShot({ s }: { s: (typeof SEGS)[number] }) {
  const frame = useCurrentFrame();
  const p = pop(frame, 0, 220, 14);
  const vol = (f: number) => (s.vol ?? 0.5) * Math.min(1, f / 4, (s.len - f) / 4);
  const framed = !!s.framed;
  const cw = 760, ch = framed ? 1224 : 1351;
  const vw = framed ? 855 : cw, vh = vw * 16 / 9;
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 40%, #2a2235 0%, #0b0a10 75%)' }}>
      <div style={{ position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center', transform: `translateY(${(1 - p) * -60}px)`, opacity: Math.min(1, p * 2) }}>
        <div style={{ ...font(30, 800), color: 'rgba(255,255,255,0.7)', letterSpacing: 6 }}>{(s.of ?? 1) > 1 ? `VÍ DỤ ${(s.n ?? 0) + 1}/${s.of}` : 'VÍ DỤ'}</div>
        <div style={{ ...font(66), color: Y, marginTop: 4 }}>{s.label}</div>
      </div>
      <div style={{ position: 'absolute', left: 540 - cw / 2, top: 300, width: cw, height: ch, borderRadius: 36, overflow: 'hidden', border: '4px solid rgba(255,255,255,0.85)', boxShadow: '0 30px 80px rgba(0,0,0,0.7)', transform: `scale(${0.85 + 0.15 * p})` }}>
        <OffthreadVideo src={staticFile(s.file!)} startFrom={Math.round(s.from * FPS)} volume={vol} style={{ position: 'absolute', width: vw, height: vh, left: framed ? -0.055 * vw : 0, top: framed ? -0.1375 * vh : 0 }} />
        {framed
          ? <div style={{ position: 'absolute', left: cw * 0.2, width: cw * 0.6, top: 0.734 * vh - 0.1375 * vh - 26, height: 52, backdropFilter: 'blur(12px)', borderRadius: 26 }} />
          : s.file!.includes('hook2')
            ? <div style={{ position: 'absolute', left: 30, top: 0.12 * vh - 20, width: 120, height: 80, backdropFilter: 'blur(14px)', borderRadius: 20 }} />
            : <div style={{ position: 'absolute', left: 0, top: 0.41 * vh, width: 0.3 * cw, height: 0.17 * vh, backdropFilter: 'blur(14px)', borderRadius: 20 }} />}
      </div>
    </AbsoluteFill>
  );
}

function Sfx({ at, src, vol }: { at: number; src: string; vol: number }) {
  return <Sequence from={Math.max(0, at)} durationInFrames={70}><Audio src={staticFile(src.includes('/') ? src : `tiktok/sfx/${src}.wav`)} volume={vol} /></Sequence>;
}

export function TikTokFull() {
  useFont();
  const frame = useCurrentFrame();
  const [sx, sy] = shake(frame);
  const open = pop(frame, 0, 160, 14);
  const bump = DECKS.flatMap((d) => d.items).reduce((a, c) => a + 0.035 * Math.max(0, 1 - Math.abs(frame - F(c.t)) / 5), 0);
  const z = zoomAt(frame) + bump + (1 - open) * 0.5;
  const hookSlams = [0, ...DECKS[0]!.items.map((x) => F(x.t))];
  const pf = hookSlams.reduce((a, f0) => Math.max(a, interpolate(frame - f0, [0, 1, 5], [0, f0 ? 0.35 : 0.9, 0], clamp)), 0);
  const c2 = OUT0[2]!;
  const flash = interpolate(frame, [c2 - 2, c2, c2 + 9], [0, 0.95, 0], clamp);
  const inClip = SEGS.some((s, i) => s.kind === 'clip' && frame >= OUT0[i]! && frame < OUT0[i]! + s.len);
  // Âm thanh theo 4 nhóm học từ video mẫu SFX: mở đầu (surprise), điểm nhấn (pop/telop/wow), tiền (coin/cha-ching), kết (ping pong/thông báo).
  const W_ = 'ep01-c1/whoosh.mp3', C_ = 'ep01-c1/coin.mp3', I_ = 'ep01-c1/impact.mp3';
  type S = [number, string, number];
  const sfx: S[] = [
    [0, 'surprise', 0.75], [OUT0[1]! - 3, W_, 0.35], [c2 - 5, W_, 0.5], [c2 + 3, 'telop', 0.5], [F(GUIDE.t) + 2, 'telop', 0.45], [F(GUIDE.thumbs), 'pop', 0.5],
    [F(DECKS[0]!.items[0]!.t) - 2, 'chaching', 0.55],
    ...DECKS.flatMap((d, k) => d.items.flatMap((x, j) => [[F(x.t), 'pop', 0.55], ...(k === 0 || j === 0 ? [[F(x.t), k ? W_ : C_, k ? 0.3 : 0.45]] : [])] as S[])),
    ...HEADERS.flatMap((h) => [[F(h.t) - 3, W_, 0.35], [F(h.t) + 2, 'telop', 0.5]] as S[]),
    ...LISTS.flatMap((l) => [[F(l.t) - 3, W_, 0.3], [F(l.t) + 2, 'telop', 0.4], ...l.items.map(([t]) => [F(t), 'pop', 0.5])] as S[]),
    ...CHARTS.flatMap((c) => [[F(c.t) - 3, W_, 0.35], [F(c.t) + 6, 'wow', 0.35]] as S[]),
    ...BIGS.flatMap((b) => b.lines.map(([t], k) => [F(t), k === b.lines.length - 1 ? 'wow' : I_, k === b.lines.length - 1 ? 0.5 : 0.4] as S)),
    ...BIGS.map((b) => [F(b.lines[b.lines.length - 1]![0]), I_, 0.35] as S),
    ...SEGS.flatMap((s, i) => (s.kind === 'clip' ? [[OUT0[i]! - 2, W_, 0.45]] : []) as S[]),
    [F(FOLLOW), 'pingpong', 0.6], [F(FOLLOW) + 18, 'notify', 0.5],
  ];
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px) scale(1.03)` }}>
        <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: '50% 40%', filter: open < 0.98 ? `blur(${(1 - open) * 14}px)` : undefined }}>
          {SEGS.map((s, i) => s.kind === 'src' && <Sequence key={i} from={OUT0[i]} durationInFrames={s.len}><SrcShot s={s} /></Sequence>)}
        </AbsoluteFill>
        {DECKS.map((d, k) => <Deck key={k} d={d} />)}
        <MoneyCounter />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: '#fff', opacity: pf }} />
      <GuideCard />
      <NameCard />
      {HEADERS.map((h, k) => <Header key={k} h={h} />)}
      {LISTS.map((l, k) => <ListPanel key={k} l={l} />)}
      {CHARTS.map((c, k) => <Chart key={k} c={c} />)}
      {BIGS.map((b, k) => <BigText key={k} b={b} />)}
      <Follow />
      {SEGS.map((s, i) => s.kind === 'clip' && <Sequence key={i} from={OUT0[i]} durationInFrames={s.len}><ClipShot s={s} /></Sequence>)}
      <AbsoluteFill style={{ opacity: flash, background: 'radial-gradient(ellipse 90% 60% at 30% 100%, #2f7bff 0%, rgba(47,123,255,0.5) 45%, rgba(255,255,255,0.2) 100%)', mixBlendMode: 'screen' }} />
      {!inClip && <Captions />}
      {sfx.map(([at, src, vol], k) => <Sfx key={k} at={at} src={src} vol={vol} />)}
    </AbsoluteFill>
  );
}
