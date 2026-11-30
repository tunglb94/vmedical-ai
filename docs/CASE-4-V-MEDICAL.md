# Case 4: Kênh V Medical — video giải thích **da liễu**, mascot AI dẫn chuyện

**Áp dụng cho:** kênh 4 của repo, tiếng Việt, người xem Việt Nam. Viết 26/11/2026 theo yêu cầu chủ dự án.
**Chuyên môn: da liễu** (mụn, nám, tóc, viêm da, miễn dịch da...), không phải y khoa tổng quát — chủ dự án chốt lại 26/11/2026.
Luật chung của repo vẫn giữ nguyên (`AGENTS.md`): cổng QA trước render, GPU, tái dùng `src/` và scripts.

## 1. Trạng thái hiện tại

| Hạng mục | Trạng thái |
|---|---|
| Kênh YouTube | Chưa tạo, chưa `yt.py auth`. |
| Ảnh mascot | Đã nhận 29/11/2026 ở `Mascot/`: hoa hồng "Rose", 16 ảnh (dáng, cảm xúc, sheet 360°, cầm máy thẩm mỹ). Chỉ 2 ảnh nền trong suốt (`golden sparkle`, `peek-over`); 9 ảnh nền trắng, 5 ảnh lưới/sheet. Không tách lớp miệng/mắt → đổi dáng theo beat, không nhép miệng. **11 dáng đã tách nền** ở `assets/vmed/mascot/` (soát: `assets/vmed/mascot-grid.jpg`): arms-crossed, celebrate, cry, magnifier, megaphone, peace, peek, phone, skeptical, sparkle, thumbs-up. Tách bằng rembg `isnet-general-use` (Python313); `megaphone` phải ghép thêm mặt nạ floodfill vùng cái loa vì model khoét lòng loa màu kem. Không dùng `scripts/cutout.py` cho mascot (ăn vào thân màu kem). |
| Giọng | VieNeu-TTS v3 Turbo tại máy, đã có `scripts/tts-vieneu.py` + venv `.venv-vn`. Chọn giọng sau khi nghe demo. |
| Composition | Chưa dựng `VMedExplain` — làm sau khi có ảnh mascot. |
| Chủ đề | Chủ dự án duyệt danh sách do AI đề xuất (có nguồn lâm sàng sẵn). |

## 2. Định dạng

- **Khổ dọc 9:16 cho mọi video** (chủ dự án chốt 29/11/2026): 1080×1920, 30 fps, tiếng Việt. Không làm bản 16:9.
- **Thời lượng: 2 phút ± 30 giây (90–150 giây)**, chủ dự án chốt 29/11/2026 sau khi xem tập 1 và 2: bản 3 phút bị loãng.
  Cắt phần phụ, giữ hook, cơ chế chính, bằng chứng mạnh nhất, việc cần làm, disclaimer. Ngưỡng cũ 3–5 phút đã bỏ. Lưu ý: YouTube chỉ xếp vào Shorts khi ≤ 180 giây; dài hơn là video thường khổ dọc. Mỗi tập cắt thêm 2–3 đoạn 45–90 giây cho Shorts/TikTok/Reels.
- **Mascot là người dẫn** (hoa hồng "Rose", ảnh gốc ở `Mascot/`). Ảnh không tách lớp miệng/mắt, nên mỗi beat đổi một dáng/cảm xúc, thêm thở và nhún nhẹ; không nhép miệng. Mascot chiếm 1/3–1/2 khung khi dẫn chuyện; ẩn hẳn khi đồ hoạ chạy toàn màn hình.

### Vùng an toàn khung dọc 1080×1920 (bắt buộc)

Giao diện TikTok, YouTube Shorts, Reels (nút thích, bình luận, tên kênh, mô tả, thanh tiến trình) che các mép khung. Số đo nền (nguồn tổng hợp, là hướng dẫn quảng cáo, nền tảng không công bố số cho bài thường):
TikTok chừa trên 108, dưới 320, trái 60, phải 120 px; YouTube Shorts chừa trên 120, dưới 300, trái/phải 48/96 px. Lấy mức chặt nhất của cả hai:

| Vùng | Toạ độ (px) | Được đặt gì |
|---|---|---|
| **An toàn** | x 60–960, y 180–1600 (900×1420) | Mọi chữ, con số, phụ đề, shot `cite`, nhãn biểu đồ, mặt mascot, logo, CTA. |
| Trên | y 0–180 | Chỉ nền/hoạ tiết. |
| Dưới | y 1600–1920 | Chỉ nền. Đây là chỗ hiện tên kênh, mô tả, nút âm thanh. |
| Phải | x 960–1080 | Chỉ nền. Cột nút thích/bình luận/chia sẻ nằm đây. |
| Trái | x 0–60 | Chỉ nền. |

- Phụ đề đốt chữ: đáy dòng cuối ≤ y 1560, không đặt sát mép dưới vùng an toàn.
- Nền, ảnh minh hoạ và thân mascot được tràn ra ngoài vùng an toàn; **chữ thì không** (kể cả chữ trên ảnh, bảng, biểu đồ).
- Component Remotion của kênh phải có hằng `SAFE = { x: 60, y: 180, w: 900, h: 1420 }` dùng chung, và chế độ xem trước vẽ khung vùng an toàn. Mỗi tập phải soát ảnh lưới có khung này trước khi render.
- Trước mỗi đợt đăng, mở bản nháp trên app thật hoặc trình kiểm tra vùng an toàn để soát lại, vì giao diện các app có đổi theo thời gian.
- **Cấu trúc 6 phần** (ngưỡng thời lượng mục tiêu, chưa phải số đo):

| Phần | Thời lượng | Nội dung |
|---|---|---|
| 1. Hook | 0–15s | Câu hỏi/nỗi sợ của người xem, mascot nhìn thẳng nói. |
| 2. Vấn đề | 15–45s | Hiểu lầm phổ biến, con số thật từ dân số hoặc khảo sát. |
| 3. Bằng chứng | 45–150s | 1–2 nghiên cứu/guideline: cỡ mẫu, kết quả, ý nghĩa thực tế. Đồ hoạ: biểu đồ, bảng thử nghiệm. |
| 4. Cơ chế | 150–210s | Tại sao lại vậy: giải phẫu/đồ hoạ đơn giản, không hình bệnh lý gây sốc. |
| 5. Áp dụng | 210–260s | Người xem làm gì, khi nào cần đi khám. |
| 6. Kết | 260–300s | Tóm 3 ý, disclaimer, CTA đặt lịch V Medical. |

### Nhận diện V Medical trong video (chốt 29/11/2026)

Mục tiêu: người xem nhớ "video này của V Medical" mà không mất 3 giây đầu cho logo.
1. **Mascot là thương hiệu.** Câu giới thiệu cố định sau hook (khoảng giây 15–20): "Mình là Rose của V Medical." Câu kết cố định: "Mình là Rose của V Medical, hẹn bạn ở tập sau." Không đổi chữ giữa các tập.
2. **Logo mờ cố định** suốt video ở góc trên trái, trong vùng an toàn (x ≥ 60, y ≥ 180), cao ≤ 90 px, độ đục 60–70%. Không hiện ở 3 giây đầu.
3. **Thẻ nguồn mang thương hiệu.** Mọi shot `cite` cùng một mẫu: logo nhỏ + "Nguồn:" + tên nghiên cứu, năm, PMID, màu chủ đạo V Medical. Người xem thấy logo mỗi lần có con số.
4. **Thẻ kết 2 giây** sau disclaimer: logo + Rose + âm hiệu ngắn (cùng một âm cho mọi tập).
5. **Một bảng màu, một font** cho chữ, biểu đồ, thẻ (lấy từ bộ nhận diện khi chủ dự án gửi).
6. **Ngoài video:** tiêu đề kết bằng "| V Medical", dòng đầu mô tả có tên V Medical, bình luận ghim dẫn nguồn.
7. **Chờ chủ dự án:** file logo, mã màu, font; có bác sĩ da liễu V Medical duyệt nội dung không (nếu có thật, hiện "Nội dung được bác sĩ da liễu V Medical duyệt" ở thẻ kết: tăng uy tín YMYL; không có thì không được ghi).

## 3. Luật nội dung (bắt buộc, đưa vào cổng QA)

Cách viết hook, nhịp 3 giây đầu, format "phá hiểu lầm" và nhịp trả bài mỗi 30–40 giây: xem `V-MEDICAL-VIRAL-SCRIPT.md`.

1. **Mỗi con số y khoa phải có nguồn.** Trong `beats.json`, beat khẳng định số liệu ghi `"claim": true` và `"source": "<PMID/DOI + tên nghiên cứu + năm>"`.
   Beat `claim: true` thiếu `source` hoặc `shots` không có shot `cite` → **KHÔNG ĐẠT** (cách làm giống `requireAmount` của kênh phạt).
2. **Không chẩn đoán, không kê đơn, không hứa kết quả.** Nói "nghiên cứu cho thấy…", không nói "chắc chắn khỏi".
   Nới 29/11/2026: **được doạ** bằng hậu quả thật có nguồn, ngôn từ mạnh, câu gắt; cấm doạ bằng hậu quả bịa.
3. **Disclaimer bắt buộc**, hiện chữ trên màn hình ở cuối video + câu đầu phần mô tả:
   > Nội dung mang tính giáo dục sức khoẻ, không thay thế thăm khám và tư vấn y khoa.
4. **Không so sánh công kích** cơ sở y tế khác; không dùng từ "thần dược", "chữa khỏi 100%".
   Được chửi sản phẩm/quảng cáo chung chung ("kem chống ánh sáng xanh là tiền đổ sông"), không chửi tên một thương hiệu cụ thể.
5. **Không nhân bản giọng người thật.** Giọng mascot là giọng tổng hợp, không clone bác sĩ/KOL.
6. **Nhãn nội dung AI (synthetic media)** khi đăng, như các kênh khác.
7. **Nguồn ưu tiên:** PubMed (PMID/DOI), Cochrane, WHO, Bộ Y tế Việt Nam, hướng dẫn hội chuyên khoa.
   Không dùng bài báo mạng không dẫn nguồn gốc; không lấy số liệu từ video đối thủ mà không truy về nghiên cứu.
8. **Ảnh minh hoạ:** ảnh phòng khám, lối sống, thiết bị — không ảnh bệnh lý gây sốc, không ảnh bệnh nhân thật khi chưa có đồng ý.

Đây là ngách YMYL (sức khoẻ) của YouTube: một video sai kiến thức có thể kéo cả kênh, nên luật 1 áp dụng cho **mọi** con số, kể cả con số "ước tính".

## 4. Giọng đọc

- Engine: **VieNeu-TTS v3 Turbo** (local, ONNX, miễn phí, không cần mạng, model đã tải ở `~/.cache/huggingface`).
- Lệnh: `.venv-vn/Scripts/python.exe scripts/tts-vieneu.py episodes/<ep>/beats.json assets/<ep>/vo "<tên giọng>" [speed]`
  (cùng interface với `tts-kokoro.py`; giọng mặc định lấy `voice_vn` trong `beats.json`).
- **Giọng kênh (chốt 30/11/2026): nhân bản từ file mẫu của chủ dự án**, `assets/vmed/voice-ref/goc.mp3`.
  Khai bằng `voice_ref` (mặc định đã đặt trong `scripts/vmed-script-to-beats.py`). Đổi file mẫu thì tự thu lại cả tập.
  **Đừng xoá file mẫu**: mất nó thì cổng QA báo trượt mục "Giọng tại máy".
- Giọng dựng sẵn cũ (dự phòng): **Ngọc Huyền** (nữ, Bắc, tự nhiên), chọn 29/11/2026 sau khi nghe thử cùng Trúc Ly, Thục Đoan, Ngọc Linh
  (`out/voice-test/vmed01-*.mp3`). Tốc độ chung 1,08, `temp` 0,9.
- Nhấn nhá: viết `{nhanh}` `{chậm}` `{cao}` `{trầm}` đầu câu trong kịch bản, thẻ cảm xúc `[thở dài]` `[cười]` `[hắng giọng]` chèn thẳng vào câu.
  Phiên âm thuật ngữ cho TTS nằm ở bảng `SAY` trong `scripts/vmed-script-to-beats.py` (phụ đề vẫn giữ chữ gốc).
- Chỉnh cho TTS đọc đúng:
  - Viết đầy đủ từ y khoa, tránh viết tắt: "huyết áp" không "HA", "đường huyết" không "ĐH".
  - Mỗi ý một câu ngắn, chấm câu rõ để ngắt nghỉ đúng; đơn vị viết đủ ("mi-li-gam" trong lời đọc, "mg" trên đồ hoạ).
  - Số liệu trong lời đọc nói dạng người nói ("cứ mười người thì có bốn"), không đọc chuỗi số máy móc.
- Tốc độ: bắt đầu 1.0; chỉ tăng khi đo thấy dưới ngưỡng giữ chân.

## 5. `beats.json` mở rộng cho kênh 4

Cấp tập: các trường cũ + `"profile": "vmed"`, `"voice_vn": "Ngọc Linh"`, `"lang": "vi"`, `"disclaimer": true`.
Mỗi beat: các trường cũ + `"hook": true` (beat mở), `"claim": true`, `"source": "..."`, `"mood": "neutral|concerned|warm|explaining|celebrate"`.
Shot mới cần dựng (ngoài các loại sẵn có):

| Loại shot | Hiển thị |
|---|---|
| `cite` | Nguồn hiện nhỏ ở mép dưới vùng an toàn (đáy ≤ y 1600): tên nghiên cứu + năm + PMID. Gắn ở câu đầu đoạn (`seg`), hiện suốt cả đoạn. Tạo `beats.json` từ kịch bản: `python scripts/vmed-script-to-beats.py`. |
| `chart` | Biểu đồ cột/đường có trục, đơn vị, nhãn nguồn. Không cắt trục gây hiểu sai. |
| `trial` | Bảng thử nghiệm: cỡ mẫu, can thiệp, kết quả chính, p. |
| `stat` | Một con số lớn + một dòng bối cảnh + nguồn. |
| `anatomy` | Hình giải phẫu SVG đơn giản, nhãn tiếng Việt, nền sáng. |
| `myth` | Thẻ "Hiểu lầm" / "Sự thật" lật hai mặt. |

Tái dùng được ngay: `number`, `counter`, `donut`, `bars`, `pie`, `timeline`, `quote`, `image`, `broll`, `list`, `checks`.

## 6. Cổng QA: profile `vmed`

Cổng QA hiện đếm "từ" kiểu tiếng Anh; tiếng Việt chia theo âm tiết nên **không dùng lại ngưỡng `doc`**. Chốt như sau:
- 3 luật cứng áp ngay: thời lượng 180–300 giây; beat `claim: true` thiếu `source` hoặc thiếu shot `cite` = hỏng; thiếu disclaimer = hỏng.
- Ngưỡng tốc độ đọc (âm tiết/phút) và nhịp đổi hình: **chưa chốt** — phải đo 5 kênh y khoa lớn nhất Việt Nam trước (nhịp đổi hình, âm tiết/phút, độ dài), ghi số thật vào đây rồi mới thêm vào `qa-episode.py`.
- Khi thêm profile: sửa dòng `Giọng tại máy` để nhận `vieneu:<giọng>` (hiện chỉ nhận `kokoro:`/`chatterbox:`).
Không hạ ngưỡng để cho qua.

## 7. Quy trình một tập

1. Chọn chủ đề từ danh sách đã duyệt (kèm nguồn lâm sàng).
2. **Khoá dữ kiện trước khi viết:** gom PMID/DOI/tên guideline cho từng con số sẽ dùng. Thiếu nguồn thì đổi chủ đề, không viết chay.
3. Viết kịch bản lời đọc thuần Việt (văn nói, xưng "mình"–"bạn"), lưu `docs/scripts/vmed-<slug>.md` có mục nguồn.
4. Chuyển thành `episodes/<ep>/beats.json` với shot và nguồn từng beat.
5. TTS (`tts-vieneu.py`) → `npx tsx scripts/build-episode.ts <ep>` (đo độ dài, sinh ảnh nếu có).
6. Xem trước trên dashboard (tab YouTube, "Xem trước bản nháp"), sửa beats, lặp tới khi ưng.
7. `python scripts/qa-episode.py <ep>` phải **ĐẠT**.
8. `npx tsx scripts/render-chunks.ts <ep> VMedFull out/<slug>.mp4`, soát ảnh lưới từng shot.
9. Thumbnail tiếng Việt (công thức riêng, chốt sau khi có nhận diện kênh) + tiêu đề.
10. `package-episode.py` (phụ đề `subtitles.vi.srt`), rồi cắt Shorts dọc từ timeline.
11. Đăng tay lần đầu; sau khi kênh ổn định mới nối `yt.py auth`.

## 8. Chờ chủ dự án

- Ảnh mascot (PNG nền trong suốt, càng tách lớp càng tốt: thân, mắt mở/nhắm, miệng các trạng thái).
- Bộ nhận diện V Medical: logo, màu chủ đạo, font, tên hiển thị của mascot.
- Xác nhận có được nhắc tên dịch vụ/giá trong video hay chỉ giáo dục + CTA chung.
