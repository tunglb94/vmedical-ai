import { generateFluxImage } from '../src/comfyui';
import { speak } from '../src/tts';
// Demo kênh 2: hai cảnh S2 + giọng đọc. Xem docs/10-quy-dinh-hinh-anh.md và docs/11-tai-san-mien-phi.md.
const OUT = 'assets/demo-border';
const STYLE = '2D animated horror cartoon, flat cel shading, bold black outlines, limited palette of deep teal and amber, no people';
const shots = [
  'night border checkpoint on an empty mountain road, small guard booth with one lit window, striped boom barrier, thick fog, deep perspective',
  'inside a tiny guard booth at night, old radio and open logbook on a desk, window looking out at a foggy road, single desk lamp',
];
for (const [i, p] of shots.entries()) {
  const r = await generateFluxImage({ prompt: `${p}, ${STYLE}`, width: 1344, height: 768, seed: 11 + i, outputDir: OUT });
  console.log('img', i, r.path);
}
const v = await speak(
  'I work the night shift at a border crossing that only opens after dark. There are five rules. Last night, I broke the third one.',
  'en-nam', OUT, 'vo',
);
console.log('vo', v.file, v.durationSec);
