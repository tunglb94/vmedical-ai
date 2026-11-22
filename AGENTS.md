# Hướng dẫn cho mọi AI agent làm việc trong repo này

Repo dựng video cho 3 kênh YouTube tiếng Anh, làm 100% tại máy. Trả lời người dùng bằng tiếng Việt.

## Luật bắt buộc

0. **CỔNG KIỂM TRƯỚC KHI RENDER, BẮT BUỘC VỚI MỌI MODEL (Claude, DeepSeek, GPT hay bất kỳ ai):**
   `python scripts/qa-episode.py <ep>` phải in **ĐẠT** thì mới được render một tập. In **KHÔNG ĐẠT** thì sửa kịch bản hoặc cảnh rồi chạy lại.
   Không được tắt, sửa ngưỡng hay bỏ qua cổng này để cho qua. Ngưỡng lấy từ số đo thật của đối thủ: `docs/16-mo-xe-video-doi-thu.md` mục 7.
   Trước khi viết kịch bản một tập: kênh 1 và 3 đọc `docs/16-mo-xe-video-doi-thu.md` và `docs/RULES-CHU-DE-KICH-BAN.md`;
   **kênh 2 (kinh dị) đọc `docs/RULES-KINH-DI.md`** và đặt `"profile": "horror"` trong `beats.json` (nhịp chậm, đắm chìm, khác hẳn kênh tài liệu).
   Trước khi sửa code, hỏi graphify: `graphify query "..."` (graph ở `graphify-out/`). Sửa xong chạy `graphify update .`.
1. **Mọi thứ liên quan đồ hoạ phải chạy bằng GPU.** CPU vẽ chậm và chất lượng kém. `remotion.config.ts` đặt WebGL dùng `vulkan`, không được bỏ dòng đó. Chi tiết và số đo: `docs/GPU-RENDER.md`.
2. **Làm video thì đọc case study đúng với kênh trước tiên:**

| Kênh | Chủ đề mở màn | Case mẫu |
|---|---|---|
| 1. Paper Tigers (lừa đảo và sụp đổ doanh nghiệp) | eFishery, kỳ lân Indonesia dựng doanh thu ảo | `docs/CASE-2-GIAI-THICH.md` (video giải thích, cảnh 3D sống động) |
| 2. Late Shift Logs (truyện kinh dị gốc) | I'm a Border Guard at a Crossing That Only Opens at Night. We Have Five Rules. | `docs/CASE-1-MAT-CAT-NGANG.md` (một bối cảnh cắt ngang) |
| 3. Side By Side AI (thử và so sánh phần mềm AI) | Veo vs Kling vs Seedance cùng một prompt, 10 cảnh: cái nào giữ được nhân vật | `docs/CASE-1-MAT-CAT-NGANG.md` |

3. Tái dùng code sẵn có: `src/comfyui.ts` (`generateFluxImage`), `src/tts.ts` (`speak`), `src/proc.ts` (ffmpeg), `scripts/cutout.py`, `scripts/bench-render.py`. Không viết lại.
4. Trước khi sinh ảnh hay render, GPU phải rảnh. Tắt worker subvideo và Ollama (xem mục 6 của Case 1).
5. Thumbnail và tiêu đề: theo `docs/THUMBNAIL.md` (công thức từng kênh rút từ đối thủ vượt trội).
6. Không nói "xong" khi chưa xuất ảnh lưới thành phẩm và tự soát chữ, bố cục và logic truyện. Âm thanh thì nói rõ là chưa nghe được.

Tên kênh và lý do: `docs/14-ten-kenh.md`. Bối cảnh dự án: `docs/00-ket-luan.md`. Toàn bộ 60 chủ đề: `data/youtube/board.json`.

## Quy trình sửa nhanh, không render lại cả tập

1. **Xem trước không cần render:** dashboard dca.chayadsgiare.com, tab YouTube, mục "Xem trước bản nháp" chạy tập bằng Remotion Player ngay trên trình duyệt. Sửa `episodes/<ep>/beats.json` hoặc code, chạy `npx tsx scripts/build-episode.ts <ep> --no-images`, bấm "Tải lại". Sửa code trong `remotion/` thì phải build lại dashboard (`npm run build:web` trong `I:subvideobackend`) trình xem trước mới thấy.
2. **Render cuối theo chương, có đệm:** `npx tsx scripts/render-chunks.ts <ep> <CompositionId> out/<tên>.mp4`. Tự chạy cổng QA trước; chương nào không đổi thì dùng lại, chỉ render chương đã sửa. Sửa code trong `remotion/` thì mọi chương render lại.
3. Trước khi render, soát mỗi shot một khung ảnh nhỏ, không chỉ vài khung rải rác.

## Thành phẩm

Mỗi video hoàn chỉnh (có kịch bản, đã qua cổng QA) là **một thư mục con** của `out/`, tạo bằng
`python scripts/package-episode.py <ep> <slug> <video.mp4> <thumbnail.png>`. Thư mục gồm `video.mp4`, `thumbnail.jpg` (dưới 2 MB),
`subtitles.en.srt`, `upload.txt` (tiêu đề, chương có mốc giờ, nguồn). Tab YouTube trên dashboard chỉ hiện các thư mục con này,
thumbnail làm ảnh bìa. File lẻ trong `out/` là bản thử, không hiện.
