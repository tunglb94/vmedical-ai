# Hướng dẫn dựng một tập V Medical (dùng cho mọi AI: DeepSeek, GPT, Claude...)

Soạn 29/11/2026, sau khi làm xong tập 2 và 3. Làm đúng thứ tự dưới đây là ra một video hoàn chỉnh.
Dự án nằm ở `H:\youtube`. ComfyUI nằm ở `I:\ComfyUI` (đừng đổi, code trỏ cứng vào đó).

---

## 0. Bốn luật không được phá

1. **Cổng QA phải in ĐẠT mới được render.** `python scripts/qa-episode.py <ep>`.
   Không hạ ngưỡng, không sửa `qa-episode.py` để cho một tập lọt qua. Trượt thì sửa kịch bản hoặc sửa cảnh.
   (Chủ dự án muốn đổi định dạng kênh thì khác: sửa cả spec trong `CASE-4-V-MEDICAL.md` lẫn ngưỡng, ghi rõ ai đổi và ngày.)
2. **Mỗi con số y khoa phải có nguồn thật.** PMID hoặc DOI, tra trên PubMed trước khi viết, không lấy từ báo mạng.
   Đoạn có số thì đánh dấu `claim` và `cite` ở cột Nguồn. Thiếu nguồn thì bỏ con số, đừng viết chay.
3. **Viết văn nói, không viết văn viết.** Luật đầy đủ kèm ví dụ: `docs/V-MEDICAL-VIRAL-SCRIPT.md` mục 6b.
   Tóm tắt: câu sau móc vào câu trước; dùng *mà, thế là, tức là, hoá ra, khổ cái*; cấm *Và, Tuy nhiên, Vì vậy, Tóm lại,
   Thứ nhất, Thứ hai*; câu dưới 15 chữ; cho phép câu cụt; hỏi rồi trả lời ngay; không đánh số miệng.
   Viết xong **đọc to cả kịch bản**; chỗ nào hụt hơi là viết lại cả đoạn.
4. **Chưa soát ảnh lưới thì chưa được nói xong.** `python scripts/scene-grid.py <ep>` rồi xem hết ảnh lưới (mục 8). Và luôn nói rõ: AI không nghe được tiếng.

Giọng: **được mạnh, được doạ bệnh, được chửi quảng cáo chung chung** — miễn hậu quả được doạ có nguồn (nới 29/11/2026,
chi tiết `docs/V-MEDICAL-VIRAL-SCRIPT.md` mục 8).
Cấm: "chữa khỏi", "trị dứt điểm", "100%", "thần dược", ảnh bệnh nhân thật, ảnh tổn thương da thật làm thumbnail,
hậu quả không nguồn, chẩn đoán cá nhân, kê đơn.
Bắt buộc: câu disclaimer cuối video, đúng chữ "không thay thế thăm khám và tư vấn y khoa".

---

## 1. Đặt tên và chuẩn bị

Đặt mã tập `vmed0X-<chu-de>`, ví dụ `vmed05-chong-nang`. Ba thư mục sẽ dùng:

- `docs/scripts/vmed-<chu-de>.md` — kịch bản
- `episodes/vmed0X-<chu-de>/` — beats.json (tự sinh), chapters.json, images.json, scenes.json, meta.json
- `assets/vmed0X-<chu-de>/` — vo/ (giọng), img/ (hình), plan.json (tự sinh)

---

## 2. Khoá nguồn trước khi viết một chữ nào

Tra PubMed, lấy PMID hoặc DOI cho **từng** con số định dùng. Ghi thành bảng ở đầu file kịch bản:

```markdown
| # | Nguồn | Dùng cho |
|---|---|---|
| P1 | Tác giả và cs., Tạp chí Năm, PMID 12345678 | con số hoặc kết luận cụ thể lấy từ nghiên cứu này |
```

Nguồn ưu tiên: PubMed, Cochrane, WHO, Bộ Y tế, hướng dẫn hội chuyên khoa. Phân tích gộp và thử nghiệm ngẫu nhiên mạnh hơn
nghiên cứu quan sát. Nghiên cứu quan sát thì lời đọc phải nói "liên quan", "nguy cơ cao hơn", **không** nói "gây ra".

---

## 3. Viết kịch bản

File `docs/scripts/vmed-<chu-de>.md`, bảng 4 cột, **số đoạn liền mạch 1, 2, 3...** (đánh "12b" là script bỏ qua đoạn đó):

```markdown
| # | Lời đọc (Rose) | Hình | Nguồn |
|---|---|---|---|
| 1 | {nhanh}{cao} Câu hook. {chậm}{trầm} Câu tiếp. | Tả hình, mascot `pose`. | P1, `claim`, `cite` |
```

- **Nhấn nhá** viết đầu câu: `{nhanh}` `{chậm}` `{cao}` `{trầm}`, cộng dồn được.
- **Thẻ cảm xúc** chèn thẳng: `[cười]` `[thở dài]` `[hắng giọng]` (tính năng thử nghiệm của VieNeu).
- `⚑` đánh dấu câu móc giữ chân, đặt đầu ô.
- **Không dùng `**in đậm**` trong cột lời đọc** (script có lọc, nhưng đừng tạo thêm việc).
- Độ dài: **90–150 giây**. Ước lượng ≈ số âm tiết ÷ 4,8. Nhắm 500–650 âm tiết. Dưới 90 giây là trượt cổng QA.
- Hook 10 giây đầu phải nhắm thẳng người xem ("bạn"), có cái giá cụ thể, không mở bằng chuyện người lạ.

Phiên âm cho máy đọc: bảng `SAY` trong `scripts/vmed-script-to-beats.py`. Thêm từ mới vào đó
(ví dụ `('UVA', 'u vê a')`). Phụ đề vẫn hiện chữ gốc nhờ trường `sub`.

**Chương** (mốc giờ YouTube): `episodes/<ep>/chapters.json`, dạng `{"<số đoạn>": "<tên chương>"}`.
**Mô tả, tag, playlist**: `episodes/<ep>/meta.json` với các khoá `description`, `title_alt`, `tags`, `playlist`.
Thêm `caption_vi` và `caption_en` để `package-episode.py` xuất `out/<ep>/caption-fb.txt` (caption Facebook: tiếng Việt,
hashtag, "ENGLISH BELOW", footer phòng khám). Caption viết kiểu văn nói như kịch bản, mỗi ý một đoạn ngắn,
mở bằng câu hỏi hoặc con số sốc, không hứa chữa khỏi. Sửa caption thì chạy lại mỗi `package-episode.py`.
Dòng đầu `description` phải dưới 120 ký tự.

---

## 4. Chạy, theo đúng thứ tự này

```powershell
# 4.1 Kịch bản thành beats.json
python scripts/vmed-script-to-beats.py docs/scripts/vmed-<chu-de>.md episodes/<ep> "<Tiêu đề> | V Medical"

# 4.2 Giọng đọc (CPU, khoảng 2-3 phút). Sửa kịch bản rồi chạy lại: chỉ thu lại câu đã đổi chữ.
.venv-vn/Scripts/python.exe scripts/tts-vieneu.py episodes/<ep>/beats.json assets/<ep>/vo

# 4.3 Hình (GPU phải rảnh: tắt Ollama, tắt worker subvideo trước)
python scripts/gen-vmed-images.py episodes/<ep>/images.json assets/<ep>/img

# 4.4 Đo độ dài thật từng câu, sinh plan.json
npx tsx scripts/build-episode.ts <ep> --no-images

# 4.5 Cổng QA. In KHÔNG ĐẠT thì sửa rồi lặp lại từ 4.1
python scripts/qa-episode.py <ep>

# 4.6 Render theo chương (tự chạy lại cổng QA trước)
npx tsx scripts/render-chunks.ts <ep> VMed0X out/<ep>-full.mp4

# 4.7 Thumbnail
npx remotion still remotion/index.ts ThumbVMed0X out/thumb0X.png

# 4.8 Đóng gói thành phẩm
python scripts/package-episode.py <ep> <slug> out/<ep>-full.mp4 out/thumb0X.png
```

Trước 4.6 phải khai composition trong `remotion/Root.tsx`:

```tsx
<Composition id="VMed0X" component={VMed} fps={30} width={1080} height={1920} durationInFrames={300}
  defaultProps={{ ep: 'vmed0X-<chu-de>' }} calculateMetadata={vmedMetadata} />
<Still id="ThumbVMed0X" component={VMedThumb} {...VMED_THUMB}
  defaultProps={{ ep: 'vmed0X-<chu-de>', img: '<ten-hinh>', kicker: 'CHỮ NHỎ', lines: ['Dòng 1', 'Dòng 2'], pose: 'cry' }} />
```

---

## 5. Hình: `episodes/<ep>/images.json`

```json
[{"id": "ten", "seed": 301, "w": 1024, "h": 1280, "prompt": "mô tả bằng tiếng Anh", "cutout": false}]
```

Phong cách "3D đất sét" đã cài sẵn trong `scripts/gen-vmed-images.py`, chỉ cần tả nội dung.
`"cutout": true` thì tách nền trong suốt. Hình dùng lại được từ tập khác thì chép thẳng, đừng sinh lại.

**Không** cho AI vẽ hình giải phẫu hay cơ chế quan trọng (dễ sai cấu trúc): vẽ bằng thành phần cảnh ở mục 6.

---

## 6. Phân cảnh: `episodes/<ep>/scenes.json`

Mảng các cảnh. Cảnh bắt đầu ở `beat` (chỉ số câu, đếm từ 0 trong `plan.json`), `at` là phần trăm trong câu đó (0 đến 1).
Thứ tự trong file không quan trọng, code tự sắp theo thời gian.

**Luật cứng: không cảnh nào quá 4,5 giây.** Cổng QA kiểm mục này. Quá thì chèn thêm cảnh.

Các khoá dùng được:

| Khoá | Làm gì |
|---|---|
| `img` + `move` | Ảnh phủ kín, máy quay chạy từ `[x, y, zoom]` đầu tới cuối. `flip: true` lật ngang |
| `headline` | Chữ lớn trên đầu, đứng 3,5 giây rồi mờ. Xuống dòng bằng `\n` |
| `tag` | Thẻ nhỏ: `{icon, text, tone}`. `tone: "warn"` là đỏ. Icon: check, x, clock, circle-help, sun |
| `stat` | Một số lớn đếm lên: `{value, unit, line}` |
| `bars` | Biểu đồ cột: `{items: [{label, value, color, at}], unit, title}` |
| `promise` | Danh sách bật dần: `[{text, at, icon}]` |
| `compare` | Hai cột đối chiếu: `{yes: {title, items}, no: {title, items}}` |
| `strike` | Nhãn bị gạch: `[{text, at}]` |
| `depth` + `depthArrows` | Mũi tên cắm xuống da: `[{label, len, at, color}]` |
| `counter` | Số đếm lên to: `{to, unit}` |
| `donut`, `spectrum`, `formula` | Biểu đồ tròn, dải quang phổ, công thức vật lý |
| `mascot: true` | Rose ra giữa khung |
| `rays`, `dim` | Tia nắng và bụi; phủ tối |
| `disclaimer: true` | Thẻ disclaimer cuối |

**Vùng an toàn 9:16:** mọi chữ nằm trong x 60–960, y 180–1600. Các thành phần trên đã tuân thủ sẵn.
Soát bằng cách render một khung với `--props='{\"ep\":\"<ep>\",\"safe\":true}'` để hiện khung xanh.

Dáng mascot có sẵn (có cả clip cử động): arms-crossed, celebrate, cry, magnifier, megaphone, peace, peek, phone,
skeptical, sparkle, thumbs-up.

---

## 7. Năm cái bẫy đã sập, đừng sập lại

1. **Tiếng đọc lệch câu.** Sửa kịch bản làm lệch số thứ tự câu. Đã có vân tay nội dung (`vo/voices.json`) tự thu lại câu đổi chữ.
   Dấu hiệu: câu dài mà chỉ 0,5 giây. Kiểm bằng cách so thời lượng với số chữ sau khi thu.
2. **Cảnh kẹt một hình.** Trước đây code chọn cảnh theo thứ tự trong file. Đã sửa, nhưng vẫn phải soát ảnh lưới mới thấy.
3. **Dấu `**` lọt vào lời đọc.** Script đã lọc. Đừng dùng in đậm trong cột lời đọc.
4. **Đầy ổ C, render chết vì `ENOSPC`.** Mỗi lần render, Remotion chép cả `assets/` (vài GB) vào `%TEMP%` trên ổ C
   và không tự xoá. `render-chunks.ts` đã tự dọn; lệnh `npx remotion` chạy tay thì không.
   **Đừng chạy hai lệnh render cùng lúc.** Kiểm trước: `Get-Volume -DriveLetter C`.
5. **Số đoạn không liền mạch.** Đánh "12b" là script bỏ qua đoạn đó, không báo lỗi.

---

## 8. Soát trước khi báo xong

```powershell
# Trích một khung giữa mỗi cảnh, ghép thành ảnh lưới rồi xem hết
python scripts/scene-grid.py <ep>          # -> out/grid-<ep>.png, mỗi ô có số cảnh và giây
ffprobe -v error -show_entries format=duration -of csv=p=0 out/<ep>-full.mp4
```

Soát: mỗi cảnh một hình khác nhau; chữ trong vùng an toàn; thẻ nguồn hiện đúng đoạn có con số; disclaimer còn đủ;
phụ đề dùng chữ thật chứ không phải chữ phiên âm.

Luôn nói rõ với chủ dự án: **AI không nghe được tiếng**, nên nhạc có lấn giọng không và phát âm đúng chưa thì phải nghe lại.
