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
