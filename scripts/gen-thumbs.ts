// Ảnh nền thumbnail 3 kênh, sinh bằng Flux tại máy. Công thức từng ngách: docs/THUMBNAIL.md.
import { mkdirSync, renameSync } from 'node:fs';
import { generateFluxImage } from '../src/comfyui';

const out = 'assets/thumbs';
mkdirSync(out, { recursive: true });
const jobs = [
  // Kênh 2: cảnh thật, quen, tối, một điểm đỏ, chỉ nửa phải (nửa trái để chữ).
  ...[33, 34].map((seed) => ({ prefix: `horror${seed}`, width: 1344, height: 768, seed, prompt: 'dark horror digital painting, close-up of a small border guard booth filling the right half of the image, booth lit by an intense glowing red warning lamp, red light spilling on a wet road and a red and white boom barrier, black misty pine forest behind, a tall thin faceless dark figure standing just behind the barrier, strong red and black contrast, saturated, left third of the image is pure black empty space, no text' })),
  // Kênh 1: một nhân vật trung tâm phong cách tranh vẽ bão hoà, nét mặt gian, tiền chồng đống (kiểu MagnatesMedia).
  { prefix: 'fraud', width: 1344, height: 768, seed: 8, prompt: 'hyper detailed saturated digital illustration, a giant greedy catfish wearing a business suit and tie, glowing green eyes, sly evil grin, sitting on huge piles of green cash in the center of the frame, background of red flames and fish farm ponds, dramatic rim light, bold colors, thumbnail style, no text' },
  // Kênh 3: cùng một nhân vật, ba lần sinh, để dựng bảng so sánh.
  ...[41, 42, 43].map((seed) => ({ prefix: `ai${seed}`, width: 768, height: 1024, seed, prompt: 'cinematic portrait of a young woman with short red hair in a bright yellow raincoat standing in neon rain at night, facing camera, sharp focus, vivid colors, no text' })),
];
// Chạy một phần: tsx scripts/gen-thumbs.ts horror
const only = process.argv[2];
for (const j of jobs.filter((x) => !only || x.prefix.startsWith(only))) {
  const r = await generateFluxImage({ ...j, outputDir: out });
  renameSync(r.path, `${out}/${j.prefix}.png`);
  console.log(j.prefix);
}
