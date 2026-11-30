// Render một tập theo từng chương, có bộ nhớ đệm: sửa một chương thì chỉ render lại chương đó, rồi ghép (không mã hoá lại).
// Bắt buộc qua cổng QA trước. Dùng: npx tsx scripts/render-chunks.ts <ep> <CompositionId> <ra.mp4>
// Ví dụ: npx tsx scripts/render-chunks.ts ep01-full Ep01Full final/ep01-efishery-full.mp4
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';

const [ep, compId, out] = process.argv.slice(2);
if (!ep || !compId || !out) throw new Error('dùng: tsx scripts/render-chunks.ts <ep> <CompositionId> <ra.mp4>');

execFileSync('python', ['scripts/qa-episode.py', ep], { stdio: 'inherit' }); // ném lỗi nếu KHÔNG ĐẠT

const FPS = 30, LEAD = 0.2, TAIL = 2;
const spec = JSON.parse(readFileSync(`episodes/${ep}/beats.json`, 'utf-8'));
const plan = JSON.parse(readFileSync(`assets/${ep}/plan.json`, 'utf-8'));
const gap = Number(spec.gap ?? 0.1);
const f = (s: number) => Math.round(s * FPS);

// Mốc khung hình của từng đoạn, cùng công thức với remotion/Case1.tsx.
// Kênh 4 (VMed.tsx) đặt khoảng nghỉ riêng từng câu ("pause") và không có LEAD; các kênh khác dùng "gap" chung.
const perBeatPause = plan.beats.some((b: any) => typeof b.pause === 'number');
const starts: number[] = [];
let t = perBeatPause ? 0 : LEAD;
for (const b of plan.beats) { starts.push(t); t += b.dur + (perBeatPause ? b.pause : gap); }
const total = f(t + (perBeatPause ? 0.5 : TAIL));  // VMed.tsx cộng 0,5 giây cuối, không phải TAIL

// Chương = các đoạn có "ch". Mỗi chương là một khúc render.
const heads = plan.beats.map((b: any, i: number) => (b.ch || i === 0 ? i : -1)).filter((i: number) => i >= 0);
const code = readdirSync('remotion').filter((x) => x.endsWith('.tsx') || x.endsWith('.ts')).map((x) => readFileSync(path.join('remotion', x), 'utf-8')).join('');
const codeHash = createHash('sha1').update(code).digest('hex').slice(0, 10);

const dir = `assets/${ep}/chunks`;
mkdirSync(dir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('remotion/index.ts'), publicDir: path.resolve('assets') });
const composition = await selectComposition({ serveUrl, id: compId, chromiumOptions: { gl: 'vulkan' } });
if (composition.durationInFrames !== total) console.warn(`lệch độ dài: plan ${total}, composition ${composition.durationInFrames}`);

const parts: string[] = [];
for (let k = 0; k < heads.length; k++) {
  const a = k === 0 ? 0 : f(starts[heads[k]]!);
  const b = k + 1 < heads.length ? f(starts[heads[k + 1]]!) - 1 : composition.durationInFrames - 1;
  // Băm: dữ liệu các đoạn trong chương + trạm của đoạn trước (máy quay trượt từ đó) + cờ thế giới + code + khoảng khung.
  const slice = plan.beats.slice(heads[k], k + 1 < heads.length ? heads[k + 1] : undefined);
  const prevStation = heads[k] > 0 ? plan.beats[heads[k] - 1].station : '';
  const key = createHash('sha1').update(JSON.stringify([slice, prevStation, plan.world, codeHash, a, b])).digest('hex').slice(0, 12);
  const file = path.resolve(dir, `c${String(k).padStart(2, '0')}-${key}.mp4`);
  parts.push(file);
  if (existsSync(file)) { console.log(`chương ${k}: dùng lại`); continue; }
  console.log(`chương ${k}: render khung ${a}-${b}`);
  await renderMedia({ serveUrl, composition, codec: 'h264', crf: 18, outputLocation: file, frameRange: [a, b], muted: true, concurrency: 8, chromiumOptions: { gl: 'vulkan' } });
}

// Âm thanh render một lần cho cả tập (codec âm thanh nên Remotion không vẽ khung, rất nhanh), cũng có đệm.
const aKey = createHash('sha1').update(JSON.stringify([plan.beats.map((b: any) => [b.vo, b.dur]), codeHash])).digest('hex').slice(0, 12);
const audio = path.resolve(dir, `audio-${aKey}.wav`);
if (!existsSync(audio)) await renderMedia({ serveUrl, composition, codec: 'wav', outputLocation: audio });

const list = path.resolve(dir, 'list.txt');
writeFileSync(list, parts.map((p) => `file '${p.split('\\').join('/')}'`).join('\n'));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
  '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', out], { stdio: 'inherit' });
// Bundle chứa bản sao cả thư mục assets (nhiều GB) trong %TEMP% trên ổ C và Remotion không tự xoá:
// vài lần render là đầy ổ C, render sau chết vì ENOSPC. Dọn ngay sau khi ghép xong.
try {
  const dir = serveUrl.startsWith('file:') ? new URL(serveUrl).pathname.replace(/^\/([A-Za-z]:)/, '$1') : serveUrl;
  if (existsSync(dir)) rmSync(dir, { recursive: true, force: true });
} catch (e) {
  console.warn('không dọn được bundle tạm:', e);
}
console.log('xong', out);
