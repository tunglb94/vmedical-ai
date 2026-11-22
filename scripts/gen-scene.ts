import { generateFluxImage } from '../src/comfyui';
const [prompt, out, prefix] = process.argv.slice(2);
if (!prompt || !out) { console.error('dùng: tsx scripts/gen-scene.ts "<prompt>" <thư-mục-ra> [tiền-tố]'); process.exit(1); }
const r = await generateFluxImage({ prompt, width: 1344, height: 768, seed: 7, outputDir: out, prefix });
console.log(r.path);
