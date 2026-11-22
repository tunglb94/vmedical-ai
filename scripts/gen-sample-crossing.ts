// Video mẫu chủ đề 1: sinh nền + trạm gác (Flux tại máy) và giọng đọc từng câu, ghi plan.json theo thời lượng đo thật.
import { mkdirSync, writeFileSync } from 'node:fs';
import { generateFluxImage } from '../src/comfyui';
import { speak } from '../src/tts';

const out = 'assets/crossing';
mkdirSync(out, { recursive: true });

export const LINES = [
  'I work the night shift at a border crossing that only opens after dark.',
  'The job comes with five rules.',
  'Rule one. When the red lamp turns on, lower the barrier. Even if the road is empty.',
  'Tonight, the lamp turned on at two thirteen a.m.',
  'The road was empty. I lowered the barrier anyway.',
  'Then I heard footsteps.',
  "They weren't coming from the road. They were coming from underneath it.",
];

const style = 'flat vector 2D cartoon, clean simple shapes, flat colors, no gradients, no text';
if (!process.argv.includes('--tts-only')) {
  await generateFluxImage({
    prompt: `${style}, strict side view panorama of a dark pine forest at night, rows of pine tree silhouettes in three shades of navy, starry dark blue sky, full moon top right, empty flat ground line at the bottom, no buildings, no people`,
    width: 1344, height: 768, seed: 11, outputDir: out, prefix: 'bg',
  });
  await generateFluxImage({
    prompt: `${style}, a single small border guard booth seen exactly from the side, grey metal walls, flat roof with a small lamp on top, one glowing yellow window, door, isolated on a pure white background, centered, no ground, no shadow`,
    width: 1024, height: 1024, seed: 5, outputDir: out, prefix: 'booth',
  });
}

const lines = [];
for (let i = 0; i < LINES.length; i += 1) {
  const clip = await speak(LINES[i]!, 'en-nam', out, `l${i}`);
  lines.push({ text: LINES[i], file: `crossing/l${i}.mp3`, dur: clip.durationSec });
}
writeFileSync(`${out}/plan.json`, JSON.stringify({ lines }, null, 2));
console.log(lines.map((l) => l.dur.toFixed(2)).join(' '));
