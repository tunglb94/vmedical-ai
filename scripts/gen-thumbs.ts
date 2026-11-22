// Ảnh nền thumbnail 3 kênh, sinh bằng Flux tại máy. Công thức từng ngách: docs/THUMBNAIL.md.
import { mkdirSync, renameSync } from 'node:fs';
import { generateFluxImage } from '../src/comfyui';

const out = 'assets/thumbs';
mkdirSync(out, { recursive: true });
const jobs = [
  // Kênh 2: cảnh thật, quen, tối, một điểm đỏ, chỉ nửa phải (nửa trái để chữ).
  // Một vật biểu tượng to, nét, nền đen sạch, phát sáng đỏ, chi tiết rùng rợn nằm ngay trên vật (khuôn Lighthouse).
  ...[61, 62, 63].map((seed) => ({ prefix: `horror${seed}`, width: 1344, height: 768, seed, prompt: 'dark horror digital painting, a border guard booth at night on the right half of the image, large and sharp, glowing with intense red light from inside, a red and white striped boom barrier across a wet road reflecting red light, silhouettes of black pine trees behind, inside the window a tall pale faceless creature with long skeletal fingers pressed on the glass, blank booth with no signs, no letters, no words, saturated red and black, high contrast, left half dark and empty' })),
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
