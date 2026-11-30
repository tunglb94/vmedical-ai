# Hướng dẫn cho mọi AI agent làm việc trong repo này

Repo dựng video cho 3 kênh YouTube tiếng Anh, làm 100% tại máy. Trả lời người dùng bằng tiếng Việt.

## Luật bắt buộc

0. **CỔNG KIỂM TRƯỚC KHI RENDER, BẮT BUỘC VỚI MỌI MODEL (Claude, DeepSeek, GPT hay bất kỳ ai):**
   `python scripts/qa-episode.py <ep>` phải in **ĐẠT** thì mới được render một tập. In **KHÔNG ĐẠT** thì sửa kịch bản hoặc cảnh rồi chạy lại.
   Không được tắt, sửa ngưỡng hay bỏ qua cổng này để cho qua. Ngưỡng lấy từ số đo thật của đối thủ: `docs/16-mo-xe-video-doi-thu.md` mục 7.
   **Kênh 4 (V Medical, ngách da liễu YMYL):** mỗi con số da liễu phải có `source` (PMID/DOI + năm) và shot `cite` trong beat;
   beat `claim: true` thiếu nguồn, hoặc thiếu disclaimer cuối video, là **KHÔNG ĐẠT**. Đọc `docs/CASE-4-V-MEDICAL.md` trước khi viết.
   Trước khi viết kịch bản một tập: kênh 1 và 3 đọc `docs/16-mo-xe-video-doi-thu.md` và `docs/RULES-CHU-DE-KICH-BAN.md`;
   **kênh 2 (kinh dị) đọc `docs/RULES-KINH-DI.md`** và đặt `"profile": "horror"` trong `beats.json` (nhịp chậm, đắm chìm, khác hẳn kênh tài liệu).
   Trước khi sửa code, hỏi graphify: `graphify query "..."` (graph ở `graphify-out/`). Sửa xong chạy `graphify update .`.
1. **Mọi thứ liên quan đồ hoạ phải chạy bằng GPU.** CPU vẽ chậm và chất lượng kém. `remotion.config.ts` đặt WebGL dùng `vulkan`, không được bỏ dòng đó. Chi tiết và số đo: `docs/GPU-RENDER.md`.
2. **Làm video thì đọc case study đúng với kênh trước tiên:**

| Kênh | Chủ đề mở màn | Case mẫu |
|---|---|---|
| 1. Paper Tigers (lừa đảo và sụp đổ doanh nghiệp) | eFishery, kỳ lân Indonesia dựng doanh thu ảo | `docs/CASE-2-GIAI-THICH.md` (video giải thích, cảnh 3D sống động) |
| 2. Late Shift Logs (truyện kinh dị gốc) | I'm a Border Guard at a Crossing That Only Opens at Night. We Have Five Rules. | `docs/CASE-1-MAT-CAT-NGANG.md` (một bối cảnh cắt ngang) |
| 3. History in a Hoodie (lịch sử các nước dạng hoạt hình; nhận diện: `docs/KENH-3-NHAN-DIEN.md`) | The Entire History of Japan | `docs/CASE-3-LICH-SU-VAN-VO.md` (học theo kênh Văn Vở; đọc mục "đã thử, đã hỏng" trước) |
| 4. V Medical (tiếng Việt, video giải thích **da liễu**, mascot AI dẫn chuyện) | `docs/V-MEDICAL-TOPICS.md` (13 chủ đề, PMID đã soát abstract) | `docs/CASE-4-V-MEDICAL.md` (luật nguồn) + `docs/V-MEDICAL-VIRAL-SCRIPT.md` (hook, cấu trúc) |

Kênh 3 trước đây là Side By Side AI (thử và so sánh công cụ AI), đã bỏ ngày 23/11/2026. Các file nghiên cứu cũ trong `docs/`
(02, 05 tới 10, 14, 18, `THUMBNAIL.md`, `CASE-1`) còn nhắc kênh 3 là kênh AI: phần đó lỗi thời, bỏ qua.

3. Tái dùng code sẵn có: `src/comfyui.ts` (`generateFluxImage`), `src/tts.ts` (`speak`), `src/proc.ts` (ffmpeg), `scripts/cutout.py`, `scripts/bench-render.py`. Không viết lại.
4. Trước khi sinh ảnh hay render, GPU phải rảnh. Tắt worker subvideo và Ollama (xem mục 6 của Case 1).
5. Thumbnail và tiêu đề: theo `docs/THUMBNAIL.md` (công thức từng kênh rút từ đối thủ vượt trội).
6. Không nói "xong" khi chưa xuất ảnh lưới thành phẩm và tự soát chữ, bố cục và logic truyện. Âm thanh thì nói rõ là chưa nghe được.

**Dựng một tập kênh 4 (V Medical):** làm theo `docs/PROMPT-LAM-VIDEO-VMED.md` — thứ tự lệnh, định dạng từng file,
danh sách thành phần cảnh, và 5 cái bẫy đã sập. Áp cho mọi model.

**YouTube API (đăng video, kéo chỉ số, bình luận):** đọc `docs/YOUTUBE-API.md` trước khi gọi API hay sửa `scripts/yt.py`.

Tên kênh và lý do: `docs/14-ten-kenh.md`. Bối cảnh dự án: `docs/00-ket-luan.md`. Toàn bộ chủ đề: `data/youtube/board.json`.

## Quy trình sửa nhanh, không render lại cả tập

1. **Xem trước không cần render:** dashboard dca.chayadsgiare.com, tab YouTube, mục "Xem trước bản nháp" chạy tập bằng Remotion Player ngay trên trình duyệt. Sửa `episodes/<ep>/beats.json` hoặc code, chạy `npx tsx scripts/build-episode.ts <ep> --no-images`, bấm "Tải lại". Sửa code trong `remotion/` thì phải build lại dashboard (`npm run build:web` trong `I:subvideobackend`) trình xem trước mới thấy.
2. **Render cuối theo chương, có đệm:** `npx tsx scripts/render-chunks.ts <ep> <CompositionId> out/<tên>.mp4`. Tự chạy cổng QA trước; chương nào không đổi thì dùng lại, chỉ render chương đã sửa. Sửa code trong `remotion/` thì mọi chương render lại.
3. Trước khi render, soát mỗi shot một khung ảnh nhỏ, không chỉ vài khung rải rác.

## Dọn ổ đĩa (dự án chuyển sang `H:\youtube` ngày 29/11/2026)

Dự án nằm ở `H:\youtube`. ComfyUI vẫn ở `I:\ComfyUI` (các đường dẫn cứng trong `src/config.ts`, `scripts/gen-qwen.py`,
`scripts/upscale.py` trỏ tới đó, không cần sửa).

Ba chỗ phình nhanh, dọn được mà không mất gì:
- `I:\ComfyUI\output` — ComfyUI lưu một bản mọi ảnh sinh ra; ảnh dùng thật đã chép sang `assets/`. Xóa định kỳ.
- `assets/<ep>/chunks` — bộ nhớ đệm render theo chương, tự dựng lại. Xóa khi cần chỗ.
- `out/*.mp4` file lẻ — bản thử. Thành phẩm nằm trong thư mục con của `out/`.
- `%TEMP%\remotion-webpack-bundle-*` trên **ổ C** — mỗi lần render, Remotion chép cả `assets/` (vài GB) vào đây và
  **không tự xoá**; vài lần render là đầy ổ C và lần render sau chết vì `ENOSPC`. `render-chunks.ts` đã tự dọn sau khi
  ghép xong, nhưng lệnh `npx remotion render/still` chạy tay thì không: thỉnh thoảng xoá tay thư mục đó.
  Đừng chạy hai lệnh render cùng lúc, vì mỗi lệnh tạo một bản sao riêng.

Đã xóa `.venv-cb` (Chatterbox, giọng tiếng Anh cho kênh 2). Cần lại thì tạo lại:
`python -m venv .venv-cb` rồi `.venv-cb\Scripts\pip install chatterbox-tts`.

## Thành phẩm

Mỗi video hoàn chỉnh (có kịch bản, đã qua cổng QA) là **một thư mục con** của `out/`, tạo bằng
`python scripts/package-episode.py <ep> <slug> <video.mp4> <thumbnail.png>`. Thư mục gồm `video.mp4`, `thumbnail.jpg` (dưới 2 MB),
`subtitles.en.srt`, `upload.txt` (tiêu đề, chương có mốc giờ, nguồn). Kênh 4 có thêm `caption-fb.txt`:
caption Facebook tiếng Việt, hashtag, phần "ENGLISH BELOW" và footer phòng khám. Nội dung lấy từ `caption_vi` và
`caption_en` trong `episodes/<ep>/meta.json`, sửa xong chỉ cần chạy lại `package-episode.py`, không phải dựng lại tập. Tab YouTube trên dashboard chỉ hiện các thư mục con này,
thumbnail làm ảnh bìa. File lẻ trong `out/` là bản thử, không hiện.
