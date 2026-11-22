# Render bằng GPU: luật bắt buộc và số đo

**Luật:** mọi thứ liên quan đồ hoạ (Remotion, three.js, shader, ComfyUI, Blender nếu dùng) phải chạy trên GPU. CPU vẽ chậm và chất lượng không bằng GPU. `remotion.config.ts` đã đặt `Config.setChromiumOpenGlRenderer('vulkan')`; không được bỏ. Gọi `npx remotion render` từ repo này là tự nhận.

## Số đo (22/11/2026, `scripts/bench-render.py`)

RTX 5060 Ti 16 GB, 4 luồng song song. "Giây/giây video" là số giây render cho mỗi giây thành phẩm.

| Clip | Dài | Render | Giây/giây video | CPU tb / đỉnh | RAM đỉnh | VRAM thêm |
|---|---|---|---|---|---|---|
| Crossing (2D, SVG) | 31 s | 32 s | 1,05 | 55 / 78 % | 2,3 GB | 0,3 GB |
| Explainer bản 1 (ảnh + 3D phẳng), WebGL bằng CPU | 15 s | 27 s | 1,82 | 65 / 92 % | 2,9 GB | 0,1 GB |
| Explainer bản 2 (shader nước), WebGL bằng CPU | 15 s | 64 s | 4,24 | 81 / 100 % | 2,8 GB | 0,1 GB |
| Explainer bản 2, `--gl=angle` | 15 s | 24 s | 1,57 | 55 / 79 % | 2,4 GB | 1,1 GB |
| Explainer bản 2, `--gl=vulkan` | 15 s | 21 s | 1,42 | 52 / 85 % | 2,2 GB | 0,9 GB |

Kết luận:
- Chrome mặc định vẽ WebGL bằng CPU (SwiftShader). Đó là lý do bản 2 chậm. **`remotion.config.ts` giờ đặt `vulkan`**, nhanh gấp 3.
- Dù đã dùng GPU, card chỉ bận khoảng 5 %. Điểm nghẽn còn lại là CPU (chụp khung và mã hoá). Vì vậy 3D nặng hơn (ánh sáng, bóng đổ, hậu kỳ) gần như không làm chậm thêm, cho tới khi GPU thật sự bận.
- Ước tính video 10 phút: kiểu Crossing khoảng 11 phút render, kiểu Explainer bản 2 khoảng 14 phút (trước khi bật GPU là 42 phút).

## Chatterbox (giọng đọc có cảm xúc, kênh kinh dị)

Môi trường riêng `.venv-cb` (Python 3.11), vì Chatterbox ghim torch 2.6 mà RTX 5060 Ti (Blackwell, sm_120) cần torch ≥ 2.7 bản cu128:

    uv venv --python 3.11 .venv-cb
    uv pip install --python .venv-cb/Scripts/python.exe chatterbox-tts
    uv pip install --python .venv-cb/Scripts/python.exe "torch==2.7.1" "torchaudio==2.7.1" --index-url https://download.pytorch.org/whl/cu128
    uv pip install --python .venv-cb/Scripts/python.exe "setuptools<81"   # perth cần pkg_resources

Đo trên đoạn cao trào tập 2 (22/11/2026), độ lệch cao độ: Kokoro speed 0.78 = 2,2 semitone (người dùng chê "như tua chậm"),
Kokoro speed 1.0 + nghỉ = 2,8, Chatterbox exaggeration 0.6 cfg 0.35 = 4,1. Kinh dị dùng Chatterbox.

## Đo nút cổ chai render (22/11/2026, i5-12400F 12 luồng, không QuickSync; RTX 5060 Ti)

10 giây video Ep02Full: concurrency 4 = 39 s, concurrency 8 = 30 s, 8 + x264 veryfast = 40 s. CPU trung bình chỉ 21-25 %,
GPU 2-3 %: không phần nào bão hoà. Nén x264 không phải chỗ chậm (preset nhanh hơn không nhanh hơn), nên NVENC không giúp;
chỗ chậm là chụp khung từ Chrome. `render-chunks.ts` dùng concurrency 8.
