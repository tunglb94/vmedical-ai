# PROMPT: Kênh 3, lịch sử các nước dạng hoạt hình, học theo Văn Vở

> Dán toàn bộ file này vào ChatGPT (hoặc AI agent khác). Phần 1 là lời nhờ, phần 2 trở đi là những gì đã tìm hiểu được.
> Viết ngày 23/11/2026. Tài liệu chung của repo: `I:\youtube\PROJECT-OVERVIEW.md`.

---

## 1. Lời nhờ

Bạn tiếp quản kênh YouTube thứ 3 của tôi: **video tiếng Anh kể lịch sử từng nước bằng hoạt hình, học đúng phong cách kênh Việt
"Văn Vở" (@xinchaotoilavanvo)**, video mẫu là "4000 năm lịch sử Việt Nam trong 61 phút". Tập đầu là Nhật Bản, sau đó Rome, Ấn Độ,
Trung Quốc, Ai Cập.

Trước đó một AI khác đã làm thử và **thất bại về hình ảnh** (mục 5). Kịch bản và giọng đọc thì đã dùng được.

Việc tôi cần bạn làm, theo thứ tự:
1. Đọc hết phần 2 tới 7 bên dưới.
2. Xem video mẫu trên Desktop (đường dẫn ở mục 2). Đo những thứ chưa ai đo (mục 6): bao lâu đổi hình một lần, nhân vật cử động
   thế nào, bản đồ đổi màu ra sao, chữ trên màn hình xuất hiện lúc nào.
3. Đề xuất một quy trình dựng hình đạt được mức đó, dùng công cụ đã có sẵn trên máy (mục 7). Nói rõ phần nào máy tự làm,
   phần nào phải làm tay, mỗi tập tốn bao lâu.
4. Làm một đoạn demo 60 giây của tập Nhật Bản (cảnh s01 tới s03) để tôi duyệt. Chưa làm cả tập.
5. Làm sao để mỗi tập sau chủ yếu do code tự chạy, tôi chỉ cần đưa kịch bản.

Trả lời tôi bằng tiếng Việt. Không bịa số liệu về Văn Vở; chưa đo thì nói chưa đo.

---

## 2. Video mẫu và tài liệu đã có

| Thứ | Đường dẫn |
|---|---|
| Video mẫu Văn Vở (61 phút, 720p, 107 MB) | `C:\Users\PC\OneDrive\Desktop\YTSave.to_YouTube_Media_8zm03EjUOVo_4000-năm-lịch-sử-Việt-Nam-trong-61-phút_002_720p.mp4` |
| 25 khung hình trích từ video mẫu (giây 5 tới 3600) | `I:\DCAmedia\work\japan-history\vanvo-study\frame_<giây>s.png` |
| 5 ảnh lưới theo từng đoạn video | `I:\DCAmedia\work\japan-history\vanvo-study\grid1_intro.png` … `grid5_end.png` |
| 3 đoạn tiếng đã tách để nghe lời | `vanvo-study\audio_0_3min.wav`, `audio_10_12min.wav`, `audio_30_32min.wav` |
| Phân tích văn phong Văn Vở | `vanvo-study\style-analysis.md` |
| Kịch bản tập Nhật Bản bản cuối (v3) | `I:\DCAmedia\work\japan-history\script-v3.md` |
| Kịch bản đã chia cảnh | `I:\DCAmedia\work\japan-history\scenes.json` |
| Giọng đọc đã sinh (20 cảnh, mp3) | `I:\DCAmedia\work\japan-history\audio\chapters\s01-intro.mp3` … `s20-outro.mp3` |
| Bản demo thất bại (11:37) | `I:\DCAmedia\work\japan-history\out\japan-history-final.mp4` |
| Code dựng thất bại | `I:\DCAmedia\work\history-engine\engine.py`, `scene.html` |

---

## 3. Văn phong Văn Vở (đã nghe và chép lời 3 đoạn, phần này dùng được)

Văn Vở kể như ngồi quán cà phê nói chuyện, không kể như phim tài liệu.

- Nói thẳng với người xem: "các bạn", "chúng ta", "tôi sẽ cố gắng".
- Tự giễu: "Thực ra cũng không ngắn đâu, rất là dài đấy".
- Mở đầu có câu miễn trừ hài: video chỉ để giải trí, sai thì comment góp ý.
- Dùng từ đời thường, chêm tiếng Anh tự nhiên ("skip", "aka"), cụm từ mạng ("siêu to khổng lồ").
- Giải thích thuật ngữ bằng lời bình dân.
- Kể lịch sử như kể chuyện drama: dựng tình huống, cú lật, hậu quả, rất gọn.
- Chen bình luận cá nhân ngắn giữa các sự kiện.
- Nhảy thời gian thoải mái ("skip tới luôn khoảng 800 năm").

**Không làm:** giọng hùng tráng, ngắt nghỉ kịch tính, giảng bài, triết lý về ý nghĩa lịch sử, văn học thuật.

Bản tiếng Anh tương đương đã viết trong `script-v3.md`: câu ngắn, tiếng lóng mạng ("bro got the same game over screen twice",
"it's a subscription service and nobody's cancelled"), so sánh với đời sống bây giờ, câu miễn trừ ở đầu, kết bằng lời mời subscribe
và báo tập sau. Người dùng đã duyệt hướng này.

---

## 4. Hình ảnh Văn Vở (rút từ 25 khung hình, chưa xem liên tục)

Ba loại cảnh, xen kẽ nhau:

1. **Người kể ngồi bàn:** nhân vật hoạt hình ngồi sau bàn, nền màu tím nhạt. Dùng ở mở đầu, kết và chỗ bình luận.
2. **Cảnh nhân vật lịch sử:** nhân vật chibi đầu to, thân nhỏ, viền đen dày, mặt đơn giản, màu phẳng, đứng trên nền
   thiên nhiên màu pastel tươi.
3. **Bản đồ:** bản đồ phẳng, mỗi vùng lãnh thổ một màu, có nhãn tên, dùng để kể chiến tranh và mở rộng đất.

Màu tổng thể sáng, pastel. Không tối, không điện ảnh.

Tập Nhật Bản đã chia sẵn theo ba loại này trong `scenes.json`: người kể (s01, s20), bản đồ (s02, s03, s05, s08, s09, s13, s15, s16,
s17, s19), nhân vật (s04, s06, s07, s10, s11, s12, s14, s18). Mỗi cảnh có `era`, `ch` (mốc năm), `sub` (tiêu đề ngắn),
`characters`, `narration`.

---

## 5. Đã thử, đã hỏng (đừng lặp lại)

| Đã thử | Kết quả | Người dùng nói |
|---|---|---|
| Giọng edge-tts | Lỗi 403, token hết hạn, không sửa được | |
| Giọng Google gTTS | Chạy được nhưng giọng máy, kém | Chửi thẳng: máy có sẵn nhiều TTS xịn mà lại dùng Google |
| Hình v1: thẻ tiêu đề tối kiểu điện ảnh | Sai hoàn toàn phong cách | "Sao tự vẽ thành một bản khác hẳn thế" |
| Kịch bản v2 | Quá kịch tính, kiểu "YouTube essay" phương Tây | Yêu cầu viết lại vui, dùng câu cửa miệng người xem → ra v3 |
| Hình v2: HTML + SVG tự vẽ, chụp bằng Playwright, ghép bằng ffmpeg | Ra video 11:37 nhưng kém | "Tạo tệ quá", dừng dự án với AI cũ |
| Nối 20 đoạn bằng `xfade` | Video chỉ còn 69 giây | Đã thay bằng concat demuxer |

**Vì sao hình v2 kém (tự nhận xét):**
- Mỗi cảnh chỉ **một ảnh tĩnh** kéo dài 16 tới 53 giây, chỉ phóng chậm. Người xem không có gì để nhìn.
- Nhân vật chibi ghép từ hình tròn, hình chữ nhật trong SVG, thô, đứng chữ T, không cử động, không biểu cảm theo lời.
- Bản đồ Nhật vẽ tay bằng đa giác, sai hình dạng thật. Hàn Quốc, Trung Quốc chỉ là mảng xám.
- Cảnh nhân vật trống trơn: không có bối cảnh, không đạo cụ, không có sự việc xảy ra.
- Trang trí bằng emoji.
- Không có chữ phụ đề, không có hiệu ứng xuất hiện, không có tiếng động.

---

## 6. Đã đo ngày 23/11/2026 (toàn bộ 61 phút)

Lời đầy đủ có mốc giờ: `I:\DCAmedia\work\japan-history\vanvo-study\transcript-vi.txt` (faster-whisper large-v3-turbo, 2.026 câu).
Điểm cắt cảnh: `vanvo-study\scenecuts.txt`. Lưới 1 khung/giây: `vanvo-study\seq\strip_*.png`.

| Thứ | Số đo |
|---|---|
| Cắt cảnh (ffmpeg scene > 0,25) | 536 lần cắt, trung bình **6,9 giây/cảnh**, trung vị 5,9; 260 cảnh dài 4 tới 8 giây, 29 cảnh dài hơn 15 giây |
| 60 giây đầu | 7 lần cắt; 0 tới 35 giây gần như một khung (người kể + bản đồ) |
| Đổi trong cảnh | Nhân vật: miệng mấp máy 2 khung, đổi tư thế tay (chỉ, chống cằm, cầm sách). Bản đồ: vùng màu lan dần từng bước, nhân vật chibi bật lên trên bản đồ kèm cuộn giấy ghi tên, thẻ "Năm 923" ở góc trên trái, máy quay trượt/phóng giữa các vùng |
| Phụ đề | Không có phụ đề chạy. Chữ trên màn chỉ là nhãn vùng (chữ in hoa), cuộn tên nhân vật, thẻ năm |
| Nền cảnh nhân vật | Giấy kem có vân, hoặc trời mây + cỏ xanh, hoặc nội cung tím. Rất ít đạo cụ |
| Âm thanh | Không có đoạn lặng nào dưới -45 dB dài quá 0,4 giây (đo phút 10 tới 12), nên đoán có nhạc nền chạy liên tục. **Chưa nghe**, chưa biết loại nhạc |
| Tốc độ đọc | 290 âm tiết/phút (tiếng Việt). Bản tiếng Anh dùng 175 tới 190 từ/phút |

**Giọng MC (rút từ bản lời đầy đủ):** phần lớn là kể thẳng, nhanh, nối bằng "nói chung là", "thế là", "cơ mà", "vào một ngày đẹp trời".
Câu chêm hài **khoảng 1 câu mỗi phút**, khô, không la hét: tự đính chính ("7 đời vua êm đẹp. Thực ra là không êm đẹp lắm"),
so sánh hiện đại ("triều đình thành công ty TNHH của nhà Trần"), tiếng lóng nhẹ ("cay là rõ", "khá là easy", "time skip"),
chuyện chết lãng xẹt ("đi gây sự với thằng đầu bếp"), thành ngữ làm câu chốt ("phép vua thua lệ làng"). Có ý kiến riêng
("theo ngu ý của tôi"), nói rõ nguồn ("dã sử độ tin không cao nên ta skip"), gọi người xem ("các bạn nên nhớ kỹ 2 nhân vật này").
Mở: 4 câu tự hào kiểu trailer, rồi "cố gắng ngắn gọn, thật ra không ngắn đâu", rồi miễn trừ. Kết: nghiêm túc, rồi "đừng quên đăng ký".
Đoạn chiến tranh hiện đại kể thẳng, không đùa.

Kịch bản Nhật Bản viết theo các số đo này: `I:\youtube\episodes\ep03-japan\script.md` (v5, 9.358 từ, 23 chương, khoảng 51 tới 54 phút ở tốc độ 175 tới 185 từ/phút),
nguồn từng con số: `episodes\ep03-japan\facts.md`.

**Còn lại:** nhân vật vẽ tay hay từ bộ tài sản dựng sẵn thì chưa tìm ra. Cổng QA hồ sơ `doc` (cảnh ≤ 3,5 giây) lấy số kênh 1,
không hợp nhịp Văn Vở (6,9 giây); cần thêm hồ sơ `history` từ số đo ở trên trước khi render tập này.

---

## 7. Công cụ có sẵn trên máy (Windows, GPU NVIDIA 16 GB dùng chung)

| Công cụ | Ở đâu | Ghi chú |
|---|---|---|
| **Kokoro TTS** (giọng đã chốt) | Model `C:\Users\PC\.cache\hyperframes\tts\models\kokoro-v1.0.onnx`, giọng `C:\Users\PC\.cache\hyperframes\tts\voices\voices-v1.0.bin` | Giọng `am_onyx` (nam), dự phòng `am_michael`. Python có sẵn `kokoro_onnx`: `C:\Users\PC\AppData\Local\hermes\hermes-agent\venv\Scripts\python.exe`. Script mẫu: `I:\DCAmedia\work\japan-history\tts_kokoro.py`. 20 cảnh sinh trong khoảng 3 phút |
| Chatterbox TTS | `I:\youtube\scripts\tts-chatterbox.py` | Giọng có cảm xúc, chạy GPU |
| faster-whisper | `I:\youtube\scripts\transcribe.py` (GPU) | Lấy lời và mốc thời gian, làm phụ đề |
| **Remotion 4** (React, chạy GPU qua Vulkan) | `I:\youtube\remotion\` | Pipeline dựng chính của 2 kênh kia, có nhân vật mascot, shot đồ hoạ, render theo chương. Nên cân nhắc dùng lại thay vì HTML tĩnh |
| ComfyUI (Flux Schnell, Qwen-Image) | `I:\ComfyUI`, hàm `generateFluxImage` trong `I:\youtube\src\comfyui.ts`, `I:\youtube\scripts\gen-qwen.py` | Có thể sinh nhân vật, nền cùng một phong cách |
| Tách nền ảnh | `I:\youtube\scripts\cutout.py` | Nền trắng thành PNG trong suốt |
| Playwright + ffmpeg | Có sẵn | ffmpeg có NVENC |
| Nhạc nền, tiếng động | `I:\DCAmedia\Audio\Music\index.csv`, `I:\DCAmedia\Audio\SFX\index.csv` | Mixkit, Kenney: dùng thương mại được, không cần ghi nguồn |

Luật của repo `I:\youtube` vẫn áp dụng (đọc `I:\youtube\AGENTS.md`): đồ hoạ chạy GPU, tắt worker subvideo và Ollama trước khi
render, tái dùng code sẵn có, soát ảnh lưới thành phẩm trước khi báo xong.

---

## 8. Giới hạn bắt buộc

- **Học phong cách, không chép nội dung.** Không dùng lại hình, nhạc, lời của Văn Vở. Không nhân bản giọng Văn Vở hay giọng người thật nào.
- Kịch bản tự viết, có kiểm sự kiện. Video dựng bằng AI phải gắn nhãn nội dung tổng hợp khi đăng.
- Không in hay chép ra ngoài nội dung `I:\youtube\secrets\` và file `.env`.
- Không đăng video, không gửi gì ra ngoài khi tôi chưa đồng ý.
- Tiết kiệm: đừng đọc file không liên quan. Nguồn tham khảo bên ngoài thì mở thẳng, đừng lục thư mục khác trên máy.
- AI không nghe được âm thanh: luôn nói rõ phần tiếng chưa được kiểm để tôi nghe lại.

## 9. Quy trình dựng đã chạy được (demo 65 giây, 23/11/2026)

Thành phẩm thử: `out/ep03-demo-history.mp4`. Dữ liệu: `episodes/ep03-demo/` (beats.json, shots.json, images.json), tài sản `assets/ep03-demo/`.

1. `python scripts/tts-kokoro.py episodes/<ep>/beats.json assets/<ep>/vo am_onyx` với `"speed": 0.82` (ra 185 từ/phút; 1,1 ra 229, quá nhanh).
2. `python scripts/word-times.py assets/<ep>/vo assets/<ep>/words.json`: mốc từng từ, để hình bật đúng chữ.
3. `python scripts/gen-images.py episodes/<ep>/images.json assets/<ep>/raw`: nhân vật sinh thành **bảng nhiều tư thế trong một ảnh** (Qwen giữ mặt và áo đồng nhất). Đạo cụ phải gắn `"prop"`, nếu không phong cách chibi làm núi lửa, mây, cổng mọc mặt và chân.
4. `python scripts/upscale.py` (RealESRGAN anime, x2), `cutout.py`, `split-sheet.py` (cắt bảng thành `<tên>_1.png`, `_2.png`...).
5. Bản đồ: `python -I scripts/map-paths.py <ne_10m_admin_0_countries.geojson> assets/<ep>/eastasia.json 100 150 20 50 3840 JPN,KOR,...` (Natural Earth, đường bờ biển thật).
6. `npx tsx scripts/build-history.ts <ep>` dựng `plan.json`; mỗi sự kiện trong `shots.json` canh theo từ, ví dụ `"at": "b1:Mongol"`. Sai từ thì báo lỗi.
7. `python scripts/qa-episode.py <ep>` (hồ sơ `history`), rồi `npx remotion render <Id> out/<tên>.mp4 --concurrency=8` (65 giây render mất 68 giây), rồi `loudnorm` về khoảng -14 LUFS.

Composition: `remotion/History.tsx` (3 kiểu cảnh map / desk / scene; miệng người kể mở theo độ to giọng, toạ độ miệng trong bảng `MOUTH`).

## 10. Tập Nhật Bản là tập chuẩn (23/11/2026): bài học để làm tập sau

Thành phẩm: `out/entire-history-of-japan/` (53,6 phút, 568 cảnh, 184 từ/phút), đã đăng private lên History in a Hoodie.
Quy trình đầy đủ: mục 9, thay `shots.json` viết tay bằng `board.json` (mỗi đoạn cảnh một dòng; `scripts/board.ts` tự chia shot,
cắt sang người kể ở câu "aside", đổi tư thế mỗi câu, gắn thẻ năm, cuộn tên lần đầu xuất hiện).

| Gặp phải | Cách đã sửa (đừng lặp lại) |
|---|---|
| Kokoro 0,82 đọc câu dài chỉ 169 từ/phút | `scripts/tempo-vo.py` tăng tempo từng câu, tối đa 1,35 |
| Câu có năm/số ("1192", "4,400") bị cổng đếm thiếu từ | Viết số ra chữ đúng như giọng đọc trong `beats.json` |
| Bản đồ phóng < 5 độ chỉ còn mảng đất trơn | `board.ts` chặn khung tối thiểu 5 độ (Đông Á), 20 độ (thế giới) |
| Cảnh trống đầu đoạn vì nhân vật chờ được nhắc tên | Nhân vật hiện muộn nhất 1 giây sau đầu đoạn |
| Remotion trộn 1.700 đoạn tiếng làm đầy ổ C | Render `--muted`, trộn tiếng bằng `scripts/mix-audio.py`, ghép bằng ffmpeg |
| Mỗi cảnh người kể nạp âm thanh cả 755 câu, render chết | `useAmp` chỉ nạp câu trong shot |
| Đạo cụ mọc mặt và chân; Hideyoshi thành con khỉ thật; dogu thành chó; cờ giống Thập tự Sắt | Đạo cụ gắn "prop"; nhân vật ghi rõ "HUMAN"; soát ảnh lưới mọi tài sản trước khi render |
| Thumbnail bị chê lần 1, 2 | Tên nước to nhất, cờ nước đó, không dùng con số dễ hiểu nhầm là năm, nhân vật xếp không chồng |
| Giọng `am_onyx` trầm, chưa vui | Đổi sang Chatterbox Turbo + giọng mồi sáng, chèn `[chuckle]`/`[laugh]` ở câu đùa (mẫu: `out/voice-test/`) |

## 11. Chọn nước tiếp theo (đo yt-dlp ngày 23/11/2026)

| Nước | Video lớn nhất (lượt xem) | Khoảng trống tiếng Anh dạng tập dài | Ghi chú | Kết luận |
|---|---|---|---|---|
| **Hàn Quốc** | 3,06 triệu (History Scope, Bắc và Nam Triều Tiên), 2,26 triệu | Chưa có tập dài kể trọn từ Tam Quốc tới K-pop | Kịch tính: Tam Quốc, vua Sejong, Yi Sun-sin, bị Nhật chiếm, chiến tranh Triều Tiên, chia đôi, "kỳ tích sông Hàn". Móc phương Tây: K-pop, Samsung, Squid Game. Dùng lại được Hideyoshi, Yi Sun-sin, Mông Cổ, bản đồ Đông Á từ tập Nhật | **Làm tiếp** |
| Iran (Ba Tư) | 2,12 triệu (18 phút) | Tốt: chưa có tập dài lớn | Truyện hay (Cyrus, Darius, Alexander, Safavid, Cách mạng 1979) nhưng đang là chủ đề thời sự chính trị nóng | Tập 3 nếu chấp nhận rủi ro |
| Rome | 13,2 triệu, 11,1 triệu | Kém: nhiều kênh lớn đã làm | Cuối tập Nhật đã hứa "next time Rome" | Để sau; nếu đổi thì sửa câu cuối tập Nhật trước khi công khai |
| Trung Quốc | 41,7 triệu (Tam Quốc), 9,6 triệu ("ENTIRE History of China") | Kém | Phần hiện đại dính chính trị | Chưa làm |
| Ai Cập | 25,1 triệu (Ai Cập cổ đại), 4,8 triệu | Kém | | Chưa làm |
| Việt Nam | 14,7 triệu (countryballs), 2,8 triệu | Vừa | Có sẵn khung từ Văn Vở nhưng phần hiện đại dính chính trị trong nước (luật rủi ro) | Không làm |
