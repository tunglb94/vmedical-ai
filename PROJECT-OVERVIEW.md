# Youtube Studio (I:\youtube): toàn bộ chức năng, công cụ và cách làm

Tài liệu bàn giao cho AI agent khác (ChatGPT, DeepSeek...) tiếp quản repo. Viết ngày 23/11/2026.
Trả lời người dùng bằng tiếng Việt. Đọc hết file này, rồi đọc `AGENTS.md` (luật bắt buộc) trước khi sửa gì.

---

## 1. Dự án là gì

Repo dựng video dài (landscape 1920x1080) cho **3 kênh YouTube tiếng Anh**, làm 100% trên máy Windows của người dùng,
không quay phim. Mục tiêu: kiếm tiền quảng cáo YouTube (YPP: 1.000 sub + 4.000 giờ xem).

| Kênh | Ngách | Trạng thái | Channel ID |
|---|---|---|---|
| 1. **Paper Tigers** | Tài liệu về lừa đảo, sụp đổ doanh nghiệp châu Á | Tập 1 eFishery đã dựng xong (`out/ep01-efishery/`) | `UCOEFl1SzFjispZ_JR_9Q5Qg` |
| 2. **Late Shift Logs** | Truyện kinh dị gốc, mascot The Watchman | Tập 1 tàu đêm đã dựng (`out/ep02-last-train/`), bộ nhận diện ở `out/brand-lateshiftlogs/` | `UCWALU7AmY56SmKNPkiguN6A` |
| 3. **Lịch sử các nước** (chưa đặt tên) | Lịch sử từng nước dạng hoạt hình, học theo kênh Văn Vở | Tập Nhật Bản có kịch bản và giọng đọc, hình ảnh bản thử bị loại. Case: `docs/CASE-3-LICH-SU-VAN-VO.md` | (chưa có) |

Kênh 3 trước đây là Side By Side AI (công cụ AI), đã bỏ ngày 23/11/2026. File nghiên cứu cũ trong `docs/` còn nhắc kênh AI ở kênh 3: bỏ qua phần đó.

Đội: 3 người, mỗi người một kênh và một tài khoản. Lý do chọn ngách, số tiền dự kiến, rủi ro: `docs/00-ket-luan.md`.

Bên ngoài repo có liên quan:
- **Dashboard** `dca.chayadsgiare.com/#youtube` (code ở `I:\DCA\fanpage-agent`, route `src/routes/youtube.ts`): xem chỉ số kênh,
  xem trước bản nháp bằng Remotion Player, liệt kê thành phẩm trong `out/`.
- **ComfyUI** tại `I:\ComfyUI` (sinh ảnh Flux, Qwen-Image).
- **GPU dùng chung 16 GB VRAM** với worker subvideo và Ollama. Phải tắt hai thứ đó trước khi sinh ảnh hoặc render.
- Bản thử tập 1 kênh 3 (lịch sử Nhật Bản) nằm ngoài repo, ở `I:\DCAmedia\work\japan-history\` và `I:\DCAmedia\work\history-engine\`
  (Python + Playwright + ffmpeg, Kokoro TTS). Kịch bản và giọng dùng được, hình ảnh bị đánh giá **kém**. Chi tiết: `docs/CASE-3-LICH-SU-VAN-VO.md`.

---

## 2. Công nghệ

| Thành phần | Dùng cho |
|---|---|
| **Remotion 4** (React, TypeScript) + `@remotion/three` + three.js | Dựng toàn bộ hình ảnh video bằng mã, kể cả cảnh 3D |
| **WebGL qua Vulkan (GPU)** | Bắt buộc. `remotion.config.ts` đặt `vulkan`, không được xoá dòng đó. Số đo: `docs/GPU-RENDER.md` |
| **ComfyUI tại máy** | Sinh ảnh: Flux Schnell (`flux1-schnell-Q4_K_S.gguf`), Qwen-Image 2.1 Turbo (đẹp hơn cho thumbnail) |
| **Kokoro TTS** (ONNX, Apache-2.0) | Giọng đọc kênh 1 và 3, ví dụ `kokoro:bm_lewis` |
| **Chatterbox TTS** (MIT, GPU) | Giọng có cảm xúc cho kênh kinh dị |
| **faster-whisper** (GPU) | Nhận dạng lời, tạo phụ đề, đọc lời video đối thủ |
| **Depth Anything V2** | Bản đồ độ sâu cho cảnh 2.5D parallax |
| **FFmpeg** (có NVENC) | Cắt, ghép, nén |
| **YouTube Data API v3 + Analytics API** | Đăng nhập kênh, kéo chỉ số, đăng video |
| **graphify** | Đồ thị mã nguồn ở `graphify-out/`. Hỏi trước khi sửa code, cập nhật sau khi sửa |

Cài: `npm install`, `cp .env.example .env`, `pip install torch transformers pillow numpy`.
Môi trường Python riêng cho Chatterbox: `.venv-cb/`.

---

## 3. Cấu trúc thư mục

| Thư mục / file | Nội dung |
|---|---|
| `AGENTS.md` | **Luật bắt buộc cho mọi AI agent.** `CLAUDE.md` chỉ trỏ tới file này |
| `docs/` | 30 file nghiên cứu, luật, case study (xem mục 7) |
| `episodes/<ep>/beats.json` | Kịch bản của một tập, chia thành từng đoạn ("beat"). Đây là file chính để sửa nội dung |
| `episodes/<ep>/make_beats.py` | Script sinh `beats.json` từ kịch bản (một số tập) |
| `assets/<ep>/` | Tài sản đã sinh: giọng đọc `b<i>.mp3`, ảnh, `plan.json` (độ dài đo thật của từng đoạn) |
| `assets/fonts`, `assets/sfx`, `assets/voices`, `assets/brand*` | Font, tiếng động, giọng mồi Chatterbox, logo kênh |
| `remotion/` | Mã dựng hình (xem mục 4) |
| `src/` | Thư viện dùng chung: `comfyui.ts`, `tts.ts`, `proc.ts`, `config.ts` |
| `scripts/` | Công cụ dòng lệnh (xem mục 5) |
| `data/youtube/board.json` | Bảng 60 chủ đề của 3 kênh (`channels`, `topics`), dashboard đọc file này |
| `data/youtube/analytics/<channelId>.json` | Chỉ số kênh kéo về từ API |
| `out/<slug>/` | Thành phẩm sẵn sàng đăng (xem mục 6). File lẻ trong `out/` là bản thử |
| `secrets/` | `client_secret.json` và token OAuth từng kênh. **Không in, không commit, không chép ra ngoài máy** |
| `graphify-out/` | Đồ thị mã nguồn |

---

## 4. Remotion: các composition (render bằng ID)

Khai báo trong `remotion/Root.tsx`.

| Nhóm | ID | File |
|---|---|---|
| Tập hoàn chỉnh | `Ep01Full` (eFishery), `Ep02Full` (tàu đêm), `Ep01`, `Ep01C1`, `Ep02C1` | `Episode.tsx`, `Case1.tsx`, `EfisheryC1.tsx`, `PaperTiger.tsx` |
| Mascot, nhân vật | `Ep01Mascot15`, `WatchmanSheet` | `Watchman.tsx`, `WatchmanSheet.tsx` |
| Thumbnail | `ThumbFraud`, `ThumbFraudCountry`, `ThumbHorror`, `ThumbHorrorB`, `ThumbEp02`, `ThumbEp02B`, `ThumbAi` | `Thumbs.tsx` |
| Banner kênh | `BannerPaperTigers`, `BannerLateShift` | `Brand.tsx` |
| Mẫu, thử nghiệm | `Crossing`, `DemoBorder`, `Explainer`, `Test25D`, `Test3D` | `Crossing.tsx`, `DemoBorder.tsx`, `Explainer.tsx`, `Test25D.tsx`/`ParallaxShot.tsx`, `Test3DScene.tsx` |

Hai kiểu dựng chính:
- **Case 1, mặt cắt ngang một bối cảnh** (`docs/CASE-1-MAT-CAT-NGANG.md`): một thế giới cố định (trang trại cá, trạm gác, toa tàu),
  camera chạy giữa các "station", nhân vật mascot đổi "mood", các shot đồ hoạ chồng lên. Dùng cho kênh 1, 2 và 3.
- **Case 2, video giải thích có cảnh 3D** (`docs/CASE-2-GIAI-THICH.md`).

### Định dạng `beats.json`

Cấp tập: `title`, `title_alt`, `voice` (`kokoro:<giọng>` hoặc `chatterbox:<giọng mồi>`), `speed`, `gap` (giây nghỉ giữa đoạn),
`captions`, `profile` (`doc` mặc định, `horror` cho kênh 2), `script` (đường dẫn kịch bản có mục nguồn), `world` (mốc bật/tắt đạo cụ
trong thế giới), `description`, `tags`, `playlist`.

Mỗi đoạn: `text` (lời đọc), `ch` (tên chương, nếu đoạn mở chương), `station`, `mood`, `speed`, `changes` (số lần đổi hình),
`receipt: true` (đoạn có bằng chứng thật: logo, tiêu đề báo, tên người), `shots` (danh sách đồ hoạ, mỗi cái có `type` và `at`).

Loại shot đồ hoạ có sẵn: `number, shatter, timeline, donut, flow, round, counter, headline, word, cash, ledgers, shells, quote, bars,
coins, flip, grid, checks, people, list, verdict, tiger, pie, map, end`, cùng `card`, `name`, `chip`, `big`, `image`, `broll`.
Đọc `remotion/Case1.tsx` để biết tham số từng loại.

---

## 5. Scripts (lệnh dòng lệnh)

| Lệnh | Việc |
|---|---|
| `python scripts/tts-kokoro.py ...` | Giọng Kokoro cho từng đoạn `beats.json` → `b<i>.mp3`, cắt lặng đầu cuối. Có sẵn thì bỏ qua |
| `python scripts/tts-chatterbox.py ...` | Giọng Chatterbox có cảm xúc (GPU, chạy trong `.venv-cb`) |
| `python scripts/stretch-pauses.py ...` | Hạ tốc độ đọc về mức kinh dị (~150 từ/phút) bằng cách kéo dài khoảng lặng, không kéo giọng |
| `npx tsx scripts/build-episode.ts <ep> [--no-images]` | Đo độ dài giọng thật, ghi `assets/<ep>/plan.json`, sinh ảnh Qwen cho shot `image` |
| `python scripts/pace-shots.py ...` | Chèn shot cận cảnh khi một hình đứng quá 3,2 giây |
| `python scripts/qa-episode.py <ep>` | **Cổng kiểm bắt buộc trước render** (mục 6) |
| `npx tsx scripts/render-chunks.ts <ep> <CompositionId> <ra.mp4>` | Render theo chương, có bộ đệm: chỉ render lại chương đã sửa rồi ghép. Tự chạy cổng QA |
| `python scripts/package-episode.py <ep> <slug> <video.mp4> <thumb.png>` | Đóng gói thành phẩm vào `out/<slug>/`, thêm bản xem 720p NVENC cho dashboard |
| `python scripts/transcribe.py <audio>` | faster-whisper GPU → JSON `[[giây, câu], ...]` |
| `python scripts/yt.py auth` | Đăng nhập OAuth một kênh (người dùng chọn kênh trong trình duyệt) |
| `python scripts/yt.py stats` | Kéo chỉ số mọi kênh đã nối → `data/youtube/analytics/` |
| `python scripts/yt.py upload <slug> <channelId>` | Đăng video từ `out/<slug>/` (có trong code, `docs/YOUTUBE-API.md` mục 2 chưa cập nhật điều này) |
| `npm run gen-scene -- "mô tả" assets/<tên>` | Sinh một ảnh Flux |
| `python scripts/gen-qwen.py ...` | Sinh ảnh Qwen-Image (thumbnail, tranh vẽ) |
| `npx tsx scripts/gen-thumbs.ts [horror\|fraud\|ai]` | Ảnh nền thumbnail theo công thức từng kênh |
| `python scripts/cutout.py ...` | Tách nền trắng ảnh đồ vật thành PNG trong suốt |
| `python scripts/make-depth.py src.jpg depth.png` | Bản đồ độ sâu cho cảnh parallax |
| `python scripts/bench-render.py ...` | Đo CPU/GPU/RAM khi render |
| `npm run studio` | Mở Remotion Studio xem trước |

Thư viện `src/` phải tái dùng, không viết lại: `generateFluxImage` (`comfyui.ts`), `speak` (`tts.ts`, giọng TikTok qua relay, dự phòng),
`proc.ts` (chạy ffmpeg không qua shell, giới hạn output).

---

## 6. Quy trình làm một tập

1. Chọn chủ đề từ `data/youtube/board.json`. Đọc luật kịch bản đúng kênh:
   kênh 1 và 3 đọc `docs/16-mo-xe-video-doi-thu.md` + `docs/RULES-CHU-DE-KICH-BAN.md`; kênh 2 đọc `docs/RULES-KINH-DI.md`.
2. Viết kịch bản có mục nguồn vào `docs/scripts/`, chuyển thành `episodes/<ep>/beats.json`.
3. Tắt worker subvideo và Ollama để GPU rảnh.
4. Sinh giọng (`tts-kokoro.py` hoặc `tts-chatterbox.py` + `stretch-pauses.py`), rồi `build-episode.ts`.
5. Xem trước không cần render: dashboard, tab YouTube, "Xem trước bản nháp". Sửa `beats.json`, chạy `build-episode.ts --no-images`, bấm "Tải lại".
6. **Cổng QA:** `python scripts/qa-episode.py <ep>` phải in **ĐẠT**. Không được hạ ngưỡng hay bỏ qua.
   - Hồ sơ `doc`: ngưỡng lấy từ số đo đối thủ (`docs/16` mục 7): tốc độ đọc ≥ 160 từ/phút mỗi đoạn, nhịp đổi hình ≤ 3,2 giây,
     đủ "biên lai", có chương, giọng tại máy.
   - Hồ sơ `horror`: 135-160 từ/phút, cảnh trung bình 6-15 giây, cảnh dài nhất ≤ 20 giây, kiểu mở đầu theo luật.
7. Soát mỗi shot một khung ảnh nhỏ, rồi render: `render-chunks.ts`.
8. Thumbnail + tiêu đề theo `docs/THUMBNAIL.md` và `docs/RULES-KINH-DI.md` mục 9 (tiêu đề có twist, chữ thumbnail không lặp tiêu đề,
   mô tả mở bằng hook).
9. Đóng gói: `package-episode.py` → `out/<slug>/` gồm `video.mp4`, `thumbnail.jpg` (< 2 MB), `subtitles.en.srt`, `upload.txt`
   (tiêu đề, chương có mốc giờ, nguồn), bản xem 720p.
10. Xuất ảnh lưới thành phẩm và tự soát chữ, bố cục, logic. Âm thanh thì báo rõ là chưa nghe được.
11. Đăng: `yt.py upload` hoặc tay trong YouTube Studio. Luôn gắn nhãn nội dung AI (synthetic media).

---

## 7. Tài liệu trong `docs/`

| File | Nội dung |
|---|---|
| `00-ket-luan.md` | Kết luận và chỉ mục. Đọc đầu tiên |
| `01-luat-choi-va-tien.md` | Chính sách YouTube trích nguyên văn, YPP, RPM, thuế Mỹ 30% |
| `02-chon-ngach.md` | 12 ngách được chấm, lý do chọn 3 |
| `03-ky-thuat-dung-video.md` | Pipeline từ ý tưởng tới file đăng |
| `04-phan-bien.md` | Tự phản biện kế hoạch |
| `05-ke-hoach-90-ngay.md` | Kế hoạch 12 tuần |
| `06-doi-thu.md` | 17 kênh đối thủ, số thật |
| `07-chu-de.md` | 60 chủ đề |
| `08-thi-truong-ngon-ngu.md` | Thị trường ngoài tiếng Anh |
| `09-bo-cong-cu.md` | Đánh giá 20 repo công cụ |
| `10-quy-dinh-hinh-anh.md` | Luật cảnh, nhân vật, đạo cụ, chuyển động |
| `11-tai-san-mien-phi.md` | Tài sản 3D miễn phí |
| `12-blender.md` | Có nên dùng Blender |
| `13-chu-de-1-dung-the-nao.md` | Dựng "The Night Crossing" |
| `14-ten-kenh.md` | Tên 3 kênh và lý do |
| `15-do-dai-video.md` | 7 hay 15 phút |
| `16-mo-xe-video-doi-thu.md` | **Số đo video thắng của đối thủ, nguồn ngưỡng cổng QA (mục 7)** |
| `17-nang-cap-tap-1.md` | Việc cần nâng cấp tập 1 |
| `18-tan-suat-dang.md` | Tần suất đăng kênh top |
| `19-chu-de-kenh-2.md` | Chọn chủ đề mở màn kênh 2 |
| `CASE-1-MAT-CAT-NGANG.md`, `CASE-2-GIAI-THICH.md` | Hai case dựng mẫu. Đọc trước khi làm video |
| `GPU-RENDER.md` | Luật GPU và số đo |
| `RULES-CHU-DE-KICH-BAN.md` | Luật chủ đề, kịch bản kênh 1 |
| `RULES-KINH-DI.md` | Luật kịch bản kênh 2: 4 kiểu mở, 4 kiểu kết, checklist đóng gói mục 9 |
| `THUMBNAIL.md` | Công thức thumbnail, tiêu đề từng kênh |
| `YOUTUBE-API.md` | Việc API làm được, chưa làm được, phải làm tay |
| `brand-papertigers-playlists.md` | Danh sách phát kênh 1 |

---

## 8. Skill của Claude Code đã cài (ở `C:\Users\PC\.claude\skills\`)

Đây là bộ hướng dẫn kèm script Python. ChatGPT không tự gọi được, nhưng **chạy thẳng script được** và đọc `SKILL.md` để làm theo.

| Skill | Việc | Script |
|---|---|---|
| `yt-script` | Viết kịch bản từ ý tưởng: sinh hook theo 21 công thức, chấm điểm, rồi viết lời đọc có đánh dấu nhịp giữ chân | `hookscore.py hooks.txt` hoặc `--hook "..."` |
| `yt-viral` | Tìm video đang thắng trong ngách, xếp theo mức vượt trung bình kênh, gọi tên công thức | `swipe.py collected.json --min 2.0` |
| `yt-package` | Viết và kiểm tiêu đề + chữ thumbnail thành một cặp: cắt cụt, trùng lặp, mơ hồ | `title.py --title "..." --thumb "..."` |
| `yt-chapters` | Tạo chương YouTube từ transcript, kiểm theo luật hiển thị của YouTube | `chapters.py transcript.srt --target 8` |
| `yt-edit` | Danh sách cắt từ transcript: khoảng chết, từ đệm, đoạn nói lại | `deadair.py transcript.srt` |
| `yt-retention` | Đọc file retention xuất từ YouTube Studio, chỉ chỗ người xem bỏ đi và cách sửa | `retention.py retention.csv --transcript t.srt` |

Skill khác trên máy không thuộc dự án này: `voyage-chu-khoi` (game DCAGame), `graphify` (đồ thị mã), `humanizer`, `impeccable`, `last30days`.

---

## 9. Luật không được phá

1. Cổng `qa-episode.py` phải ĐẠT trước mọi lần render. Không sửa ngưỡng.
2. Đồ hoạ chạy GPU. Giữ `vulkan` trong `remotion.config.ts`.
3. Tái dùng `src/` và scripts có sẵn, không viết lại.
4. Không in, commit hay chép `secrets/` và `.env`.
5. Không nhân bản giọng người thật.
6. Không thêm endpoint đăng, sửa, xoá lên dashboard khi chưa có đăng nhập và chưa hỏi người dùng.
7. Không đọc lại bài báo hay truyện Reddit; viết từ hồ sơ gốc, có mục nguồn. Không persona AI tư vấn tài chính, sức khoẻ.
8. Chưa xuất ảnh lưới thành phẩm và soát thì không báo "xong".

---

## 10. Việc đang dở

- Kênh 3 lịch sử: chưa có tên kênh, chưa tạo kênh YouTube, chưa `yt.py auth`. Chưa nghiên cứu RPM và đối thủ của ngách.
  Tập Nhật Bản cần dựng lại hình theo `docs/CASE-3-LICH-SU-VAN-VO.md`.
- `yt.py`: muốn đăng phụ đề, playlist, sửa video, trả lời bình luận thì phải thêm quyền `youtube.force-ssl` vào `SCOPES`
  và người dùng đăng nhập lại cả 2 kênh.
- `docs/YOUTUBE-API.md` chưa ghi lệnh `upload` đã có trong `yt.py`.
- Tập 1 eFishery: danh sách nâng cấp ở `docs/17-nang-cap-tap-1.md`.
