# Kỹ thuật: từ ý tưởng tới file upload

Viết cho video dài 8-14 phút, 1920x1080, tiếng Anh, giọng đọc máy, hình phần lớn do mình
dựng. Dùng lại cấu trúc đã chạy được ở `work/nanky/` nhưng đổi sang khung ngang và thêm các
bước mà video dọc 52 giây không cần.

## Khác biệt giữa video nhìn như hàng chợ và video nhìn như hàng thật

Bốn chỗ tạo ra toàn bộ khoảng cách, xếp theo mức ảnh hưởng:

1. **Âm thanh.** Người xem chịu được hình trung bình, không chịu được tiếng tệ. Đây cũng là
   điều người trong r/NewTubers nói thẳng. Mục 7 bên dưới là phần quan trọng nhất của tài liệu
   này.
2. **Hình bám lời.** Mỗi câu nói phải có một thứ trên màn hình đang nói về đúng câu đó. Video
   AI trông rẻ không phải vì hình xấu mà vì hình không liên quan tới lời.
3. **Nhịp cắt.** Không để một khung tĩnh quá 6 giây. Luôn có chuyển động, dù chỉ là phóng
   chậm 2%.
4. **Nhất quán.** Cùng một bộ màu, một bộ font, một kiểu lower-third trong cả kênh. Nhất quán
   là thứ phân biệt kênh với tập hợp video rời.

## Cấu trúc thư mục cho mỗi video

```
work/<ten-kenh>/<so-video>-<slug>/
  plan.json          mốc thời gian câu đọc và đoạn hình
  script.md          kịch bản gốc, kèm nguồn từng số liệu
  voice/             mp3 từng câu, đặt tên 001.mp3, 002.mp3
  voice/align.json   mốc thời gian từng từ
  gfx/               đồ họa dựng bằng mã, mỗi cảnh một thư mục PNG
  broll/             clip AI và clip stock đã cắt
  screen/            bản ghi màn hình gốc
  audio/             nhạc, tiếng động đã copy từ thư viện
  out/               bản dựng thử và bản cuối
  thumb/             3 phương án thumbnail
```

Giữ nguyên quy ước của repo: copy file từ `Audio/` sang `audio/` của video, không trỏ thẳng
đường dẫn thư viện vào lệnh render cuối.

## 1. Chọn chủ đề có người tìm

Ba việc, làm trước khi viết một chữ nào:

1. Gõ chủ đề vào YouTube, lọc theo "This year". Nếu không có video nào trên 100.000 view thì
   chủ đề không có nhu cầu, hoặc chưa ai làm được. Phân biệt hai cái bằng cách tìm trên
   Google Trends và trong tiêu đề các video gần nhất.
2. Tìm video ngoại lệ: video có view cao hơn nhiều lần số sub của kênh đăng. Đó là bằng chứng
   chủ đề tự kéo được người xem, không nhờ kênh. Ba video ngoại lệ trong một chủ đề là tín
   hiệu đủ mạnh để làm.
3. Viết tiêu đề trước khi viết kịch bản. Nếu không viết nổi một tiêu đề khiến bạn muốn bấm
   thì chủ đề đó bỏ.

## 2. Kịch bản

Độ dài: giọng đọc tiếng Anh ở 150-160 từ mỗi phút. Video 10 phút cần 1.500-1.600 từ. Viết
nhiều hơn rồi cắt, đừng viết thiếu rồi kéo dài.

Cấu trúc, tổng hợp từ các hướng dẫn kênh tài liệu và khớp với cách các kênh giải thích đang
làm:
- 0 tới 20 giây: câu hỏi hoặc con số gây tò mò, cộng lời hứa rõ ràng về điều người xem sẽ
  biết. Không giới thiệu kênh, không "hôm nay chúng ta sẽ".
- 20 tới 60 giây: bối cảnh tối thiểu để hiểu phần sau.
- Phần giữa: 4 tới 6 đoạn, mỗi đoạn 90-120 giây, mỗi đoạn kết bằng một câu mở ra câu hỏi mới.
- Khoảng 30%, 60% và 80% thời lượng: một câu nhắc lại vì sao người xem nên ở lại, dạng "và
  đây là chỗ con số này trở nên lạ".
- Kết: trả lời trọn câu hỏi ở đầu, rồi một câu dẫn sang video tiếp theo. Không xin đăng ký
  giữa video.

Các con số về nhịp (90-120 giây một đoạn, re-hook ở 30/60/80%) đến từ hướng dẫn của bên bán
công cụ, không phải dữ liệu đo. Dùng làm điểm khởi đầu, rồi sửa theo đường retention của
chính kênh bạn.

Viết bằng tiếng Anh ngắn, câu chủ động, chủ ngữ cụ thể. Bỏ hết thành ngữ. Mỗi số liệu ghi
nguồn ngay trong `script.md`, vì sau này mô tả video cần nguồn và nếu bị xét chính sách thì
đó là bằng chứng công sức gốc.

Thuê người bản ngữ soát một lượt. Giá 10-30 USD một bài trên Fiverr hoặc Upwork. Đây là khoản
chi đáng nhất trong toàn bộ danh sách, vì câu sai nhịp làm giọng đọc máy nghe như máy.

## 3. Giọng đọc

Chất lượng cao nhất hiện tại là ElevenLabs v3, theo các bản so sánh 2026. Bản mã nguồn mở
đáng thử là Chatterbox của Resemble AI (giấy phép MIT); con số thắng 65,3% trong thử nghiệm
mù là do chính Resemble công bố nên đọc với mức nghi ngờ tương ứng. Chạy miễn phí trên máy
thì dùng Kokoro. Giọng rẻ có cloning thì Fish Audio.

Lưu ý môi trường của repo này: container Linux chỉ ra được npm, pip, GitHub, nên gọi API
ElevenLabs phải chạy từ máy Windows hoặc qua trình duyệt trong app. Kokoro và Chatterbox tải
được từ GitHub và pip nên chạy trong container được.

Cách làm, giống `work/nanky/` nhưng cho bài dài:
1. Cắt kịch bản thành từng câu, mỗi câu một file.
2. Render từng câu riêng. Đo thời lượng thật bằng `ffprobe` rồi mới xếp mốc. Không đoán
   trước.
3. Chèn khoảng lặng giữa câu theo ý nghĩa: 150ms trong một đoạn, 400-600ms giữa hai đoạn.
   Giọng đọc máy không tự biết nghỉ, và nghỉ sai là dấu hiệu rõ nhất của giọng máy.
4. Đọc tên riêng và số bằng cách viết lại cho máy. Giống quy ước phiên âm đã có trong repo
   cho tiếng Việt, nhưng ngược chiều: "1,200" viết thành "twelve hundred", "USD 3.5bn" viết
   thành "three point five billion dollars".

## 4. Mốc thời gian từng từ

Cần để đồng bộ hình với lời và để xuất phụ đề đúng. Repo đã dùng
`sherpa-onnx-zipformer-vi-2025-04-20` cho tiếng Việt; bản tiếng Anh của sherpa-onnx tải được
từ GitHub nên dùng được trong container. Lựa chọn khác là faster-whisper với tùy chọn
word_timestamps.

Kết quả lưu ở `voice/align.json`, dùng cho ba việc: đặt mốc đồ họa, xuất file `.srt`, và tìm
chỗ giọng đọc sai để render lại đúng câu đó.

## 5. Hình, bốn lớp

Thứ tự ưu tiên là thứ tự an toàn trước chính sách, và cũng là thứ tự chất lượng cảm nhận.

**Lớp 1, bản ghi thật.** Screen capture, ảnh chụp, video bạn tự quay. Đây là lớp mạnh nhất vì
không ai tranh được rằng nó không phải nội dung gốc. Với ngách phần mềm thì lớp này là 70%
thời lượng.

**Lớp 2, đồ họa dựng bằng mã.** Pipeline đã có: HTML cộng GSAP trên khung 1920x1080 nền trong
suốt, Playwright chụp từng khung ra PNG, chạy nhiều tiến trình song song, rồi overlay lên lớp
dưới. Với video số liệu thì đây là lớp chính. Mỗi biểu đồ là một cảnh, animate theo mốc trong
`align.json` để con số hiện đúng lúc giọng đọc tới nó.

Quy tắc đồ họa: một ý một khung, chữ tối thiểu 40px ở 1080p, số liệu luôn có đơn vị và nguồn
nhỏ ở góc, không quá bốn màu trong một khung.

**Lớp 3, b-roll AI.** Dùng để minh họa chỗ không thể vẽ: cảnh nhà máy, cảnh cảng, cảnh đường
phố. Mỗi clip 3-6 giây, dùng xen chứ không dùng liên tiếp. Theo các bản so sánh 2026: Veo 3.1
cho mức chân thực và có âm thanh gốc 48kHz, giá khoảng 0,03-0,40 USD mỗi giây hoặc đi kèm gói
Gemini; Kling rẻ hơn và cho clip dài hơn; Runway mạnh ở phần điều khiển và dựng. Sora đã dừng,
app đóng tháng 4/2026 và API tắt tháng 9/2026, nên đừng xây pipeline quanh nó.

Giới hạn tự đặt: b-roll AI không quá 25% thời lượng. Vượt mức đó thì video bắt đầu giống thứ
mà chính sách gọi là ghép clip AI rời rạc. Và clip AI trông như thật thì phải khai nhãn nội
dung tổng hợp khi upload.

**Lớp 4, stock.** Pexels, Pixabay, và thư viện Mixkit đã có trong repo. Dùng để lấp, không
dùng để kể.

## 6. Dựng

Thông số: 1920x1080, 30fps. Nếu đồ họa dựng bằng mã thì render ở 2560x1440 rồi upload bản
1440p; YouTube có xu hướng cấp codec tốt hơn cho bản upload độ phân giải cao, nên hình chữ và
đường mảnh sạch hơn. Đây là kinh nghiệm cộng đồng, không phải tài liệu chính thức của YouTube,
nên kiểm bằng cách so hai bản upload của cùng một video.

Chuyển động trên ảnh tĩnh, phóng nhẹ theo thời gian, cùng cách `build.py` đang làm:

```bash
ffmpeg -loop 1 -i still.png -t 5 \
  -vf "scale=iw*1.08:-1:eval=frame,zoompan=z='min(1.08,1+0.016*on/30)':d=150:s=1920x1080:fps=30" \
  -c:v libx264 -crf 18 -pix_fmt yuv420p out.mp4
```

Màu: một bộ `eq` và `unsharp` dùng cho mọi cảnh trong cả kênh, viết thành một biến trong
script dựng để không bị lệch giữa các video.

Cắt theo lời, không cắt theo nhịp nhạc. Mốc cắt lấy từ `plan.json`, sinh ra từ `align.json`.

## 7. Âm thanh, phần quan trọng nhất

Chuỗi xử lý giọng đọc, theo thứ tự:

```bash
ffmpeg -i voice_raw.wav \
  -af "highpass=f=85,deesser=i=0.4,acompressor=threshold=-18dB:ratio=3:attack=5:release=120,loudnorm=I=-16:TP=-1.5:LRA=7" \
  voice_clean.wav
```

`highpass` bỏ tiếng ồn trầm mà TTS đôi khi sinh ra. `deesser` giảm tiếng xì ở chữ s, vốn là
lỗi nghe rõ nhất của giọng máy. `acompressor` làm đều âm lượng giữa các câu. `loudnorm` ở đây
chỉ chuẩn hóa lớp giọng trước khi trộn.

Nhạc nền dưới giọng, giảm 18-22 dB so với giọng, và tự lùi khi có giọng:

```bash
ffmpeg -i voice_clean.wav -i music.mp3 -filter_complex \
  "[1:a]volume=-20dB[m]; \
   [m][0:a]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[mduck]; \
   [0:a][mduck]amix=inputs=2:duration=first:dropout_transition=0[mix]" \
  -map "[mix]" mixed.wav
```

Chuẩn hóa cuối, hai lượt. Lượt một đo:

```bash
ffmpeg -i mixed.wav -af loudnorm=I=-14:TP=-1:LRA=11:print_format=summary -f null -
```

Lượt hai áp các giá trị `measured_*` mà lượt một in ra. Đích là -14 LUFS tích hợp, true peak
-1 dBTP, vì YouTube chuẩn hóa về khoảng -14 LUFS. Nộp bản to hơn thì bị hạ xuống và mất phần
động; nộp bản nhỏ hơn thì nghe yếu hơn video bên cạnh.

Tiếng động: thư viện trong `Audio/SFX/` đủ dùng. Với video giải thích thì chỉ cần ba loại,
mỗi loại một file dùng xuyên kênh: chuyển cảnh (`Mixkit/swoosh/`), hiện số hoặc nhãn
(`Mixkit/click/Modern click box check.mp3`), và nhấn một phát hiện (`Mixkit/magic/`). Dùng
nhiều hơn ba loại là bắt đầu nghe như video quảng cáo.

Nhạc: `genre-cinematic` cho mở đầu và cao trào, `genre-corporate-music` hoặc `tag-background`
cho phần số liệu, `genre-chillout` cho phần giải thích dài. Nhóm `nocopyright` có 5 bài CC BY
hoặc CC BY-SA phải ghi nguồn trong mô tả video; dòng dán sẵn ở
`Audio/Music/NoCopyright/CREDITS.md`. Mixkit Free dùng được trong video thương mại nhưng cấm
bán lại file âm thanh riêng lẻ.

**Không nghe được âm thanh trong môi trường này.** Luôn nói rõ phần tiếng chưa được kiểm để
bạn nghe lại bằng tai nghe trước khi upload.

## 8. Thumbnail và tiêu đề

Thumbnail 1280x720, nhưng thiết kế để đọc được ở 210px rộng. Thử bằng cách thu nhỏ ảnh về
210px và xem còn hiểu không.

Quy tắc: một chủ thể lớn chiếm 40-60% khung, tối đa 4 từ chữ, chữ cao tối thiểu 90px trong
khung 720p, tương phản mạnh giữa chủ thể và nền, không dùng cùng bố cục với video liền trước.

Làm ba phương án cho mỗi video. YouTube Studio có công cụ thử A/B thumbnail (Test & Compare),
dùng nó thay vì đoán.

Tiêu đề: 50-60 ký tự, đặt từ khóa nặng nhất ở đầu, không viết hoa toàn bộ, không dấu chấm
than. Nếu video giữ người xem tốt mà ít view thì vấn đề ở tiêu đề và thumbnail, không ở nội
dung. Một bình luận trong r/YT_Faceless nói đúng việc cần làm:

> "rewrite it first, every time. if retention holds the video is doing its job, the click is
> what's failing. swapping the title and thumbnail is cheap, reshooting is throwing away proof
> something works."

## 9. Xuất và upload

Xuất:

```bash
ffmpeg -i video.mp4 -i final_audio.wav \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -g 15 \
  -c:a aac -b:a 320k -ar 48000 -ac 2 \
  -movflags +faststart -shortest final.mp4
```

Kèm theo khi upload:
- file `.srt` xuất từ `align.json`, không nướng phụ đề vào hình với video dài
- chapters trong mô tả, mốc đầu phải là `00:00`
- mô tả có nguồn số liệu, và dòng ghi nguồn nhạc CC nếu dùng
- end screen trỏ sang video cùng chuỗi
- đặt đúng "not made for kids" nếu nội dung không nhắm trẻ con
- khai nhãn nội dung tổng hợp nếu có clip AI trông như thật
- ngôn ngữ video đặt là English, để YouTube phân phối đúng vùng

## 10. Vòng lặp đo và sửa

Mỗi video, đọc ba số trong Studio:

1. **Đường retention 30 giây đầu.** Tụt dưới 70% ở giây 30 nghĩa là phần mở sai. Sửa ở video
   sau, không sửa video cũ.
2. **CTR theo giờ đầu so với trung bình kênh.** Thấp thì đổi thumbnail và tiêu đề trên chính
   video đó.
3. **Chỗ tụt giữa video.** Mở `script.md`, tìm câu ở đúng mốc đó. Gần như luôn là một đoạn
   giải thích dài không có gì mới trên hình.

Giữ một file `docs/qa/<ten-kenh>-log.md`, mỗi video một dòng: tiêu đề, thời lượng, retention
giây 30, CTR, view sau 7 ngày, và một câu về thứ đã đổi so với video trước. Sau 10 video thì
file đó nói cho bạn nhiều hơn mọi bài blog.

## Checklist trước khi bấm xuất bản

- [ ] Kịch bản do mình viết, mọi số liệu có nguồn trong `script.md`
- [ ] Không có đoạn nào chỉ đọc lại văn bản của người khác
- [ ] Hình bám lời ở từng đoạn, không có khung tĩnh quá 6 giây
- [ ] B-roll AI dưới 25% thời lượng
- [ ] Nghe hết bằng tai nghe, không có tiếng xì, không có chỗ nhạc đè giọng
- [ ] Loudness đo được ở khoảng -14 LUFS, true peak dưới -1 dBTP
- [ ] Thumbnail đọc được ở 210px, có 3 phương án
- [ ] Tiêu đề dưới 60 ký tự, từ khóa ở đầu
- [ ] `.srt` khớp, không lệch quá 200ms
- [ ] Chapters bắt đầu từ 00:00
- [ ] Mô tả có nguồn số liệu và ghi nguồn nhạc nếu cần
- [ ] Đặt đúng made for kids
- [ ] Khai nhãn nội dung tổng hợp nếu có clip AI như thật
- [ ] So lại với bốn mục chính sách ở [01-luat-choi-va-tien.md](01-luat-choi-va-tien.md)
