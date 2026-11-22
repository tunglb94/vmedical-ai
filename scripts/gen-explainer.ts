// Bài thử kiểu video giải thích: ảnh sông nhìn từ trên xuống (Flux tại máy).
import { generateFluxImage } from '../src/comfyui';
const r = await generateFluxImage({
  prompt: 'aerial top-down drone photo looking straight down at a clear emerald green mountain river flowing from left to right across the whole frame, one large smooth grey boulder in the exact center of the river, white foam where water splits around the boulder, calm darker water directly behind the boulder, rocky grey banks with dense green trees along the top and bottom edges, natural light, realistic, sharp',
  width: 1344, height: 768, seed: 21, outputDir: 'assets/explainer', prefix: 'river',
});
console.log(r.path);
