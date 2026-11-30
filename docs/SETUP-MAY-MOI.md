# Cài repo này trên một máy khác

Trả lời ngắn: **có, phải có model.** Repo chỉ chứa mã, kịch bản, phân cảnh và tài nguyên thiết kế.
Ảnh minh hoạ, giọng đọc, cache render **không** nằm trong repo (xem `.gitignore`) — máy mới phải cài model
rồi sinh lại, hoặc chép thẳng thư mục `assets/` từ máy cũ.

Máy tham chiếu (máy đang chạy): Windows 11, RTX 5060 Ti 16GB, Node 25.8.1, FFmpeg 8.1, Python 3.13 (ComfyUI) + 3.11 (VieNeu).

## 1. Phần mềm bắt buộc

| Thứ | Dùng cho | Kiểm bằng |
|---|---|---|
| Node 20+ và `npm install` | Remotion, render video | `node -v` |
| FFmpeg có NVENC trong PATH | cắt, ghép, nén, loudnorm | `ffmpeg -version` |
| ComfyUI | sinh ảnh minh hoạ | mở http://127.0.0.1:8188 |
| Python 3.13 (cho ComfyUI/rembg), Python 3.11 (cho `.venv-vn`) | sinh ảnh, giọng đọc | `python -V` |

`.env` tạo từ `.env.example`:

```
COMFYUI_URL=http://127.0.0.1:8188
COMFYUI_PYTHON=C:\...\Python313\python.exe
COMFYUI_DIR=I:\ComfyUI
COMFYUI_UNET=flux1-schnell-Q4_K_S.gguf
```

## 2. Model phải tải (tổng khoảng 19 GB)

Đường dẫn và dung lượng đo trên máy cũ ngày 30/11/2026. **Cách nhanh nhất: chép nguyên file từ máy cũ**
(ổ ngoài / LAN), khỏi tải lại. Tên file phải khớp đúng, vì `scripts/gen-qwen.py` gọi cứng tên.

| File | Đặt vào | Dung lượng |
|---|---|---|
| `qwen-image-2.1-turbo-Q5_K_M.gguf` | `ComfyUI/models/diffusion_models/` | 5,4 GB |
| `qwen3vl_8b_w4a8.safetensors` | `ComfyUI/models/text_encoders/` | 6,3 GB |
| `qwen_image_2.1_vae_bf16.safetensors` | `ComfyUI/models/vae/` | 676 MB |
| `flux1-schnell-Q4_K_S.gguf` | `ComfyUI/models/unet/` | 6,8 GB — chỉ kênh 1–3, V Medical không cần |

ComfyUI cần thêm node **ComfyUI-GGUF** (để có `UnetLoaderGGUF` trong workflow). Thiếu node này thì `gen-qwen.py`
báo lỗi `class_type UnetLoaderGGUF`.

Nguồn tải: HuggingFace / repo của Comfy-Org và nơi phát hành bản quant Qwen-Image 2.1 Turbo.
Repo này **không kèm link tải** vì bản quant đổi theo người đóng gói; chép từ máy cũ là chắc ăn nhất.

## 3. Giọng đọc tiếng Việt (VieNeu-TTS)

```bash
python -m venv .venv-vn
.venv-vn/Scripts/pip install vieneu soundfile numpy
```

Lần chạy đầu, VieNeu tự tải model từ HuggingFace (`pnnbao-ump/VieNeu-TTS-v3-Turbo` và
`OpenMOSS-Team/MOSS-Audio-Tokenizer-Nano-ONNX`) vào `%USERPROFILE%\.cache\huggingface` — cần mạng,
khoảng vài GB. Chạy CPU, không cần GPU.

```bash
.venv-vn/Scripts/python.exe scripts/tts-vieneu.py episodes/vmed05-quan-he/beats.json assets/vmed05-quan-he/vo
```

## 4. Sinh lại media của một tập V Medical

```bash
npm install
python scripts/gen-vmed-images.py episodes/<ep>/images.json assets/<ep>/img   # cần ComfyUI, ~20–25 giây/ảnh
.venv-vn/Scripts/python.exe scripts/tts-vieneu.py episodes/<ep>/beats.json assets/<ep>/vo
npx tsx scripts/build-episode.ts <ep> --no-images
python scripts/qa-episode.py <ep>                     # phải in ĐẠT
npx tsx scripts/render-chunks.ts <ep> VMed0X final/<ep>.mp4
python scripts/scene-grid.py <ep> final/<ep>.mp4      # soát ảnh lưới
python scripts/package-episode.py <ep> <slug> final/<ep>.mp4 out/<ep>/thumb.png
```

Lưu ý: `build-episode.ts` ghi `plan.json` từ `beats.json`; **phải gộp `episodes/<ep>/scenes.json` vào
`plan.json` (khóa `scenes`)** trước khi render, không thì video ra nền trống, không có ảnh.

## 5. Dùng công cụ AI (tùy chọn)

- Cắt nền ảnh (`"cutout": true`): `rembg` chạy bằng Python 3.13, model `isnet-general-use` tự tải lần đầu.
- Phụ đề: `faster-whisper` (GPU), model tải tự động qua HuggingFace.
- Kênh kinh dị (Chatterbox): môi trường riêng `.venv-cb/` — `pip install chatterbox-tts`.

## 6. Những gì KHÔNG có trong repo

- `assets/*/img`, `assets/*/vo`: ảnh và giọng của từng tập (sinh lại bằng mục 4).
- `assets/*/chunks`, `assets/*/raw*`, video gốc TikTok: cache và tư liệu nặng.
- `.venv-vn`, `.venv-cb`, `Mascot.zip`, `out/`, `final/`, `secrets/`, `.env`.
