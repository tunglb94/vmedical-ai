# Youtube Studio

Repo độc lập, không phụ thuộc repo nào khác. Dựng video cho 3 kênh YouTube tiếng Anh
(xem `docs/00-ket-luan.md` để nắm toàn bộ kế hoạch), cộng kênh 4 **V Medical** — video dọc
1080×1920 tiếng Việt, mascot Rose, kịch bản y khoa có nguồn (`docs/PROMPT-LAM-VIDEO-VMED.md`).

**Cài trên máy khác: đọc `docs/SETUP-MAY-MOI.md` trước** — repo không kèm model
(ComfyUI Qwen-Image ~19 GB, VieNeu-TTS tự tải), không kèm ảnh/VO đã sinh.

## Cài

```bash
npm install
cp .env.example .env   # sửa đường dẫn ComfyUI nếu khác
pip install torch transformers pillow numpy   # cho scripts/make-depth.py
```

Cần sẵn: ComfyUI đang chạy tại máy (model Flux), FFmpeg trong PATH.

## Dùng

```bash
npm run gen-scene -- "mô tả cảnh" assets/ten-canh      # sinh ảnh bằng Flux
python scripts/make-depth.py assets/ten-canh/src.jpg assets/ten-canh/depth.png
npm run studio                                          # xem trước trong Remotion Studio
npm run render -- DemoBorder out.mp4 --concurrency=4    # xuất video
```

## Cấu trúc

- `docs/` — 13 file nghiên cứu và kế hoạch (00 tới 12), đọc theo thứ tự từ `00-ket-luan.md`.
- `data/youtube/board.json` — bảng 60 chủ đề của 3 kênh, cùng dữ liệu hiển thị trên dashboard.
- `remotion/` — các cảnh dựng bằng mã: `Test3DScene` (cảnh S1, nhân vật 3D trong hành lang),
  `ParallaxShot`/`Test25D` (cảnh S2, ảnh + bản đồ độ sâu dịch chuyển), `DemoBorder` (video mẫu).
- `src/comfyui.ts`, `src/tts.ts` — sinh ảnh tại máy và giọng đọc tiếng Anh, dùng lại nguyên vẹn
  từ `I:\DCA\fanpage-agent` (bỏ phần giọng tiếng Việt, không cần cho kênh này).
- `scripts/gen-scene.ts`, `scripts/gen-demo-border.ts` — sinh tài sản cho một cảnh/video.
- `scripts/make-depth.py` — bản đồ độ sâu (Depth Anything V2) cho đường dựng S2.
