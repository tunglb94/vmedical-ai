# Hướng dẫn cho mọi AI agent làm việc trong repo này

Repo dựng video cho 3 kênh YouTube tiếng Anh, 100% tại máy. Trả lời người dùng bằng tiếng Việt.

1. **Làm video thì đọc `docs/CASE-STUDY.md` trước tiên.** Đó là khuôn chuẩn được chấm 9/10, có đủ luật, kiến trúc và lệnh chạy.
2. Bối cảnh dự án và quyết định chọn kênh: `docs/00-ket-luan.md`. Chủ đề từng kênh: `data/youtube/board.json`.
3. Tái dùng code sẵn có: `src/comfyui.ts` (`generateFluxImage`), `src/tts.ts` (`speak`), `src/proc.ts` (ffmpeg), `scripts/cutout.py`. Không viết lại.
4. Trước khi sinh ảnh hay render: GPU phải rảnh (xem mục 6 trong case study).
5. Không nói "xong" khi chưa xuất ảnh lưới thành phẩm và tự soát chữ, bố cục, logic truyện. Âm thanh thì nói rõ là chưa nghe được.
