// Dựng tài sản cho một tập: giọng đọc từng đoạn (đo độ dài thật) và hình Qwen cho cảnh "image". Có sẵn thì bỏ qua.
// Dùng: npx tsx scripts/build-episode.ts ep01-efishery [--no-images]
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { audioDuration } from '../src/proc';
import { speak, type EnVoice } from '../src/tts';

const ep = process.argv[2];
if (!ep) throw new Error('thiếu tên tập, ví dụ ep01-efishery');
const spec = JSON.parse(readFileSync(`episodes/${ep}/beats.json`, 'utf-8'));
const dir = `assets/${ep}`;
mkdirSync(`${dir}/vo`, { recursive: true });
mkdirSync(`${dir}/img`, { recursive: true });

// Giọng Kokoro thì chạy trước: python scripts/tts-kokoro.py (beats.json có "voice": "kokoro:bm_lewis").
const beats = [];
for (const [i, b] of spec.beats.entries()) {
  const vo = `${dir}/vo/b${i}.mp3`;
  if (!existsSync(vo) && !String(spec.voice).startsWith('kokoro:')) await speak(b.text, spec.voice as EnVoice, `${dir}/vo`, `b${i}`);
  const dur = await audioDuration(vo);
  let img: string | undefined;
  if (b.scene?.type === 'image') {
    img = `${ep}/img/b${i}.png`;
    if (!existsSync(`assets/${img}`) && !process.argv.includes('--no-images')) {
      execFileSync('python', ['scripts/gen-qwen.py', `${spec.style}, ${b.scene.prompt}`, String(100 + i), `assets/${img}`], { stdio: 'inherit' });
    }
  }
  // Cảnh phụ: mỗi prompt một hình, chèn sau cảnh chính để giữ nhịp khoảng 4 giây một cảnh.
  const broll: string[] = (b.broll ?? []).map((prompt: string, k: number) => {
    const out = `${ep}/img/b${i}_${k}.png`;
    if (!existsSync(`assets/${out}`) && !process.argv.includes('--no-images')) {
      execFileSync('python', ['scripts/gen-qwen.py', `${spec.style}, ${prompt}`, String(1000 + i * 10 + k), `assets/${out}`], { stdio: 'inherit' });
    }
    return out;
  });
  beats.push({ ...b, vo: `${ep}/vo/b${i}.mp3`, dur, img, broll });
  process.stdout.write(`b${i} ${dur.toFixed(1)}s\n`);
}
writeFileSync(`${dir}/plan.json`, JSON.stringify({ title: spec.title, world: spec.world, worldType: spec.worldType, mascot: spec.mascot, ambient: spec.ambient, beats }, null, 1));
console.log('tổng', beats.reduce((n, b) => n + b.dur, 0).toFixed(0), 'giây lời đọc');
