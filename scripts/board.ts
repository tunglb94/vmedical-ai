// Dịch storyboard kênh 3 (episodes/<ep>/board.json, mỗi phần tử một đoạn cảnh của sections.json) thành danh sách shot.
// Tự làm: chia shot ~4,5 giây, cắt sang người kể ở câu "aside", đổi khung (toàn cảnh / cận nhân vật), đổi tư thế mỗi câu,
// thẻ năm tự rút từ lời, cuộn tên nhân vật lần đầu xuất hiện. Gọi từ scripts/build-history.ts.
import { existsSync, readFileSync } from 'node:fs';

type W = [string, number, number][];
const NAMES: Record<string, string> = {
  himiko: 'HIMIKO', iyo: 'IYO', yamato: 'YAMATO CHIEF', baekje: 'KING OF BAEKJE', soga: 'TEAM SOGA', mononobe: 'TEAM MONONOBE', shotoku: 'PRINCE SHOTOKU',
  sui: 'EMPEROR OF SUI', iruka: 'SOGA NO IRUKA', nakanooe: 'PRINCE NAKA NO OE', kamatari: 'NAKATOMI NO KAMATARI', empress: 'EMPRESS', shomu: 'EMPEROR SHOMU',
  dokyo: 'DOKYO', kiyomaro: 'WAKE NO KIYOMARO', murasaki: 'MURASAKI SHIKIBU', sei: 'SEI SHONAGON', michinaga: 'FUJIWARA NO MICHINAGA',
  michizane: 'SUGAWARA NO MICHIZANE', kiyomori: 'TAIRA NO KIYOMORI', yoritomo: 'MINAMOTO NO YORITOMO', yoshitsune: 'MINAMOTO NO YOSHITSUNE', benkei: 'BENKEI',
  hojo: 'HOJO REGENT', kublai: 'KUBLAI KHAN', godaigo: 'EMPEROR GO-DAIGO', takauji: 'ASHIKAGA TAKAUJI', yoshimitsu: 'ASHIKAGA YOSHIMITSU',
  yoshimasa: 'ASHIKAGA YOSHIMASA', xavier: 'FRANCIS XAVIER', takeda: 'TAKEDA SHINGEN', uesugi: 'UESUGI KENSHIN', nobunagateen: 'ODA NOBUNAGA',
  mitsuhide: 'AKECHI MITSUHIDE', hideyoshiyoung: 'TOYOTOMI HIDEYOSHI', rikyu: 'SEN NO RIKYU', yisunsin: 'ADMIRAL YI SUN-SIN', ieyasu: 'TOKUGAWA IEYASU',
  kobayakawa: 'KOBAYAKAWA HIDEAKI', hideyori: 'TOYOTOMI HIDEYORI', amakusa: 'AMAKUSA SHIRO', tsunayoshi: 'TOKUGAWA TSUNAYOSHI', asano: 'LORD ASANO',
  kira: 'KIRA', basho: 'MATSUO BASHO', perry: 'COMMODORE PERRY', ryoma: 'SAKAMOTO RYOMA', shinsengumi: 'SHINSENGUMI', yoshinobu: 'TOKUGAWA YOSHINOBU',
  meiji: 'EMPEROR MEIJI', saigo: 'SAIGO TAKAMORI', togo: 'ADMIRAL TOGO', yamamoto: 'ADMIRAL YAMAMOTO', onoda: 'HIROO ONODA', macarthur: 'DOUGLAS MACARTHUR',
  hirohito: 'EMPEROR HIROHITO', bear: 'THE BEAR', tiger: 'THE TIGER', hwanung: 'HWANUNG, SKY GOD', ungnyeo: 'UNGNYEO, THE BEAR WOMAN', dangun: 'DANGUN', ando: 'MOMOFUKU ANDO', akihito: 'EMPEROR AKIHITO', naruhito: 'EMPEROR NARUHITO', nobunaga: 'ODA NOBUNAGA', hideyoshi: 'TOYOTOMI HIDEYOSHI',
};
const SINGLE = new Set(['family']); // ảnh một tư thế
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export function compile({ ep, beats, starts, durs, words, dots, end, FPS }: any) {
  const secs = JSON.parse(readFileSync(`episodes/${ep}/sections.json`, 'utf-8'));
  const board = JSON.parse(readFileSync(`episodes/${ep}/board.json`, 'utf-8'));
  if (board.length !== secs.length) throw new Error(`board ${board.length} đoạn, sections ${secs.length} đoạn`);
  const named = new Set<string>();
  const missing: string[] = [];
  const shots: any[] = [];
  let lastDots: unknown;
  const shotStarts: number[] = [];

  for (const [si, sec] of secs.entries()) {
    const B = board[si];
    if (B.s !== si) throw new Error(`board[${si}].s = ${B.s}`);
    const bs: number[] = Array.from({ length: sec.b1 - sec.b0 + 1 }, (_, k) => sec.b0 + k);
    // Từ mốc trong đoạn: lần xuất hiện đầu tiên của từ (bắt đầu bằng) trong các câu của đoạn -> giây tuyệt đối.
    const at = (w: string | undefined, must = true): number => {
      if (!w) return starts[bs[0]!]! - 5;
      for (const b of bs) for (const [x, t0] of (words[`b${b}`] ?? []) as W) if (norm(x).startsWith(norm(w))) return starts[b]! + t0;
      // Whisper ghi số bằng chữ số hoặc nghe lệch: tìm trong chữ kịch bản, ước thời điểm theo vị trí ký tự trong câu.
      for (const b of bs) { const k = (beats[b].text as string).toLowerCase().indexOf(w.toLowerCase()); if (k >= 0) return starts[b]! + durs[b]! * k / beats[b].text.length; }
      if (must) missing.push(`${si}:${w}`);
      return starts[bs[0]!]!;
    };
    // Câu chuyển sang người kể ("aside"): "Câu bắt đầu" hoặc "Từ..Đến".
    const begins = (b: number, p: string) => norm(beats[b].text).startsWith(norm(p));
    const aside = new Set<number>();
    for (const a of B.aside ?? []) {
      const [p, q] = a.split('..');
      const i0 = bs.findIndex((b) => begins(b, p));
      if (i0 < 0) { missing.push(`${si}:aside "${p}"`); continue; }
      const i1 = q ? bs.findIndex((b, k) => k >= i0 && begins(b, q)) : i0;
      if (i1 < 0) { missing.push(`${si}:aside "${q}"`); continue; }
      for (let k = i0; k <= i1; k++) aside.add(bs[k]!);
    }
    // Chia shot: đổi loại (cảnh/người kể) thì cắt; đủ ~4,5 giây thì cắt.
    const groups: { desk: boolean; bs: number[] }[] = [];
    for (const b of bs) {
      const desk = B.t === 'desk' || aside.has(b);
      const g = groups.at(-1);
      const gdur = g ? starts[b]! - starts[g.bs[0]!]! : 0;
      if (!g || g.desk !== desk || gdur >= 6) groups.push({ desk, bs: [b] }); else g.bs.push(b);
    }

    // Sự kiện cấp đoạn (giây tuyệt đối).
    const ev: any[] = [];
    const n = (B.cast ?? []).length;
    const h = n <= 1 ? 640 : n === 2 ? 600 : 520;
    for (const [img, x, c] of B.cast ?? []) {
      const t = Math.min(at(c, false), starts[bs[0]!]! + 1); // hiện muộn nhất 1 giây sau đầu đoạn, tránh khung trống
      const first = !named.has(img) && NAMES[img];
      if (first) named.add(img);
      ev.push({ t, sprite: SINGLE.has(img) ? img : `${img}_1`, id: img, x, y: 1000, h, name: first ? NAMES[img] : undefined, nameSize: n >= 2 ? 30 : 40, instant: !c });
    }
    for (const [img, x, y, hh, c] of B.props ?? []) ev.push({ t: at(c), sprite: img, id: `p${img}${x}`, x, y, h: hh, prop: true });
    if (B.crowd) { const [img, k, xs, c, label] = B.crowd; ev.push({ t: at(c), crowd: `${img}_1`, n: k, x: xs, y: 1040, h: 340, label: label || undefined }); }
    if (B.chart) ev.push({ t: at(B.chart[1]), chart: B.chart[0] });
    for (const [img, lon, lat, hh, c, tl, ta] of B.pops ?? []) ev.push({ t: at(c), pop: existsSync(`assets/${ep}/img/${img}_1.png`) ? `${img}_1` : img, lon, lat, h: hh, to: tl !== undefined ? [tl, ta] : undefined });
    for (const [text, lon, lat, c] of B.pins ?? []) ev.push({ t: at(c), pin: text, lon, lat });
    for (const [pts, c] of B.arrows ?? []) ev.push({ t: at(c), arrow: pts });
    for (const [codes, color, c] of B.paint ?? []) ev.push({ t: at(c), paint: codes.split(','), color });
    if (B.paintRandom) ev.push({ t: at(B.paintRandom[1]), paintRandom: B.paintRandom[0] });
    if (B.dots) { const [k, box, c] = B.dots; lastDots = undefined; ev.push({ t: at(c), dots: true, pts: (lastDots = dots(k, box)) }); }
    if (B.wiggle) ev.push({ t: at(B.wiggle), wiggle: true });
    for (const c of B.shake ?? []) ev.push({ t: at(c), shake: 0.9 });
    for (const [text, c] of B.tags ?? []) ev.push({ t: at(c), tag: text });
    // Hiệu ứng vui: tiếng động theo câu đùa (kèm rung nếu fx = 'shake'), bong bóng thoại kiểu truyện tranh.
    for (const [name, c, fx] of B.sfx ?? []) ev.push({ t: at(c), sfx: name, shake: fx === 'shake' ? 0.8 : undefined });
    for (const [text, x, y, c] of B.bubbles ?? []) ev.push({ t: at(c), bubble: text, x, y });
    // Thẻ năm tự động: số 3-4 chữ số có dáng năm (không theo sau bởi đơn vị đếm).
    for (const b of bs) {
      const re = /\b(\d{3,4})(s)?\b(?!,\d)(\s+(BC|AD))?(?!\s+(years|meters|ships|men|soldiers|people|kilometers|percent|thousand|lords|warships))/g;
      for (const m of beats[b].text.matchAll(re)) {
        const y = Number(m[1]);
        if (y < 200 || y > 2030 || ev.some((e) => e.tag && e.tag.includes(m[1]))) continue;
        const hit = ((words[`b${b}`] ?? []) as W).find(([x]) => norm(x).startsWith(m[1]!));
        ev.push({ t: starts[b]! + (hit ? hit[1] : 0), tag: `${m[1]}${m[2] ?? ''}${m[4] ? ' ' + m[4] : ''}` });
      }
    }

    const cam = B.cam, cam2 = B.cam2 ?? B.cam;
    const secT0 = starts[bs[0]!]!, secT1 = starts[bs.at(-1)!]! + durs[bs.at(-1)!]!;
    const lerp = (a: number[], b: number[], u: number) => a.map((v, k) => v + (b[k]! - v) * u);
    let sceneShot = 0;
    // Nhóm dài hơn 6 giây (câu rất dài) chia đều thành nhiều shot, mỗi shot đổi khung, để không đứng hình.
    const pieces: { desk: boolean; bs: number[]; t0: number }[] = [];
    groups.forEach((g, gi) => {
      const a = shots.length === 0 && gi === 0 ? 0 : starts[g.bs[0]!]! - 0.08;
      const z = gi + 1 < groups.length ? starts[groups[gi + 1]!.bs[0]!]! - 0.08 : starts[g.bs.at(-1)!]! + durs[g.bs.at(-1)!]!;
      const k = (z - a) > 9 ? Math.ceil((z - a) / 7) : 1;
      for (let j = 0; j < k; j++) {
        const t = a + ((z - a) * j) / k;
        pieces.push({ desk: g.desk, t0: t, bs: g.bs.filter((b) => starts[b]! + durs[b]! > t && starts[b]! < a + ((z - a) * (j + 1)) / k) });
      }
    });
    for (const g of pieces) {
      const t0 = shots.length === 0 ? 0 : g.t0;
      shotStarts.push(t0);
      const f = (t: number) => Math.round((t - t0) * FPS);
      if (g.desk) {
        // Người kể: đổi tư thế mỗi câu; câu tự giễu/đính chính dùng tư thế gãi đầu.
        const cyc = ['narrator_2', 'narrator_1', 'narrator_3', 'narrator_1'];
        const events: any[] = g.bs.map((b, k) => ({ f: Math.max(0, f(starts[b]!)), pose: /^(actually|honestly|i'm|please|sorry|spoiler|so:)/i.test(beats[b].text) || /\[laugh\]/.test(beats[b].tts ?? '') ? 'narrator_4' : cyc[(shots.length + k) % 4] }));
        // Câu có [laugh]: máy quay giật vào mặt người kể đúng lúc cười (khoảng 1,2 giây cuối câu).
        for (const b of g.bs) if (/\[laugh\]/.test(beats[b].tts ?? '')) events.push({ f: Math.max(0, f(starts[b]! + durs[b]! - 1.2)), punch: true });
        for (const e of ev) if (e.sfx) events.push({ f: f(e.t), sfx: e.sfx }); // tiếng động của đoạn vẫn phát khi đang cắt sang người kể
        shots.push({ type: 'desk', events, sec: si });
        continue;
      }
      const u0 = Math.max(0, (g.t0 - secT0) / (secT1 - secT0)), u1 = Math.min(1, (starts[g.bs.at(-1)!]! + durs[g.bs.at(-1)!]! - secT0) / (secT1 - secT0));
      const events: any[] = ev.map((e) => ({ ...e, f: f(e.t) }));
      if (B.t === 'map') {
        const close = sceneShot++ % 2 ? 0.8 : 1;
        const c0 = lerp(cam, cam2, u0), c1 = lerp(cam, cam2, u1);
        // Bản đồ Đông Á không phóng hẹp hơn 5 độ: hẹp hơn chỉ còn một mảng đất trơn.
        const minSpan = (B.m ?? 'ea') === 'ea' ? 5 : 20;
        c0[2] = Math.max(minSpan, c0[2]! * close); c1[2] = Math.max(minSpan * 0.94, c1[2]! * close * 0.94);
        if (lastDots && !B.dots && si > 0 && board[si - 1]?.dots) events.unshift({ f: -999, dots: true, pts: lastDots });
        // Mỗi câu máy quay tiến thêm một bước nhỏ (bản đồ không có tư thế để đổi).
        for (const b of g.bs) if (starts[b]! > t0 + 0.5) events.push({ f: f(starts[b]!), nudge: true });
        shots.push({ type: 'map', m: B.m ?? 'ea', cam: [c0, c1], labels: B.labels, grey: B.grey, events, sec: si });
      } else {
        // Nhân vật: đổi tư thế ở đầu mỗi câu cho người được nhắc tên, không thì lần lượt từng người.
        const cast = (B.cast ?? []).map((c: any) => c[0]);
        g.bs.forEach((b, k) => {
          if (!cast.length) return;
          const named = cast.find((c: string) => (beats[b].text as string).toLowerCase().includes((NAMES[c] ?? c).split(' ').at(-1)!.toLowerCase()));
          const who = named ?? cast[(b + k) % cast.length];
          if (SINGLE.has(who)) return;
          const seen = ev.find((e) => e.id === who);
          if (seen && starts[b]! >= seen.t) events.push({ f: f(starts[b]!), pose: `${who}_${named ? 2 : (b % 2) + 1}`, id: who });
        });
        const k = sceneShot++ % 3;
        const focus = k > 0 && cast.length ? (B.cast[(k - 1) % cast.length]) : null;
        shots.push({ type: 'scene', bg: `bg_${B.bg}`, zoom: focus ? [1.32, 1.4] : [1, 1.05], focus: focus ? [focus[1], 1000 - h * 0.72] : undefined, events, sec: si });
      }
    }
  }
  // Lấp khoảng trống > 5,5 giây trong mỗi shot: đổi tư thế (người kể/nhân vật) hoặc máy quay tiến lại gần.
  shotStarts.forEach((t0, i) => {
    const s = shots[i], dur = ((shotStarts[i + 1] ?? end) - t0) * FPS;
    for (;;) {
      const m = [...new Set([0, dur, ...s.events.map((e: any) => e.f).filter((f: number) => f >= 0 && f <= dur)])].sort((x: number, y: number) => x - y);
      let k = 0;
      for (let j = 1; j < m.length; j++) if (m[j]! - m[j - 1]! > m[k + 1]! - m[k]!) k = j - 1;
      if (m[k + 1]! - m[k]! <= 5.5 * FPS) break;
      const f = Math.round((m[k]! + m[k + 1]!) / 2);
      const who = s.events.filter((e: any) => e.sprite && !e.prop && e.f <= f && !SINGLE.has(e.id)).at(-1);
      if (s.type === 'desk') s.events.push({ f, pose: ['narrator_1', 'narrator_3', 'narrator_2'][f % 3] });
      else if (who) s.events.push({ f, pose: `${who.id}_${(Math.floor(f / 7) % 2) + 1}`, id: who.id });
      else s.events.push({ f, nudge: true });
    }
  });
  if (missing.length) throw new Error(`không thấy từ mốc: ${missing.join(' | ')}`);
  shotStarts.push(end);
  return shots.map((s, i) => ({ ...s, from: Math.round(shotStarts[i]! * FPS), dur: Math.round((shotStarts[i + 1]! - shotStarts[i]!) * FPS) }));
}
