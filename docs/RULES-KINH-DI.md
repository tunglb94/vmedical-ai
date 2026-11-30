# Bộ luật kịch bản kênh Late Shift Logs (kinh dị)

Ngày 22/11/2026. Rút từ lời thoại thật của 4 video thắng của Lighthouse Horror (kênh "rules horror" đang lên, trung vị 204.500
view): *Diner for DEAD People* (2,7x), *Fire Lookout, 4 STRANGE Rules* (2,4x) và 2 video Fire Lookout khác. Hoover Dam và Gas
Station bị YouTube chặn tải phụ đề. Tốc độ đọc của Mr Nightmare (192 từ/phút) lấy từ video tàu đêm của họ.

**Luật này thay luật nhịp của kênh tài liệu** (`docs/16-mo-xe-video-doi-thu.md`) cho kênh 2. Bản 1 phút đầu tiên của tập tàu đêm
áp nhầm luật kênh tài liệu (giật tít, tung luật ngay, chữ nhảy liên tục) và bị chê "không hấp dẫn".

## 1. Số đo

| | Diner | Fire Lookout (4 luật) | Fire Lookout (bản khác) | Fire Lookout (bản khác) |
|---|---|---|---|---|
| Dài | 37,8 phút | 51,3 phút | 40,4 phút | 42,8 phút |
| Tốc độ đọc | 135 từ/phút | 150 từ/phút | | |
| Luật 1 lộ ra ở | phút 3 (luật của quán) | phút 9,4 | phút 10,9 | phút 11,2 |
| Các luật sau | | phút 21, 30,7, 39,8 | phút 19,9, 26,9, 34,7 | phút 11,9, 13,4 |
| Kết | buông bỏ, chữa lành | mối đe doạ còn treo | | |

## 2. Cấu trúc bắt buộc

| Đoạn | Thời lượng (tập 30 tới 40 phút) | Việc phải làm |
|---|---|---|
| **Mở** | 0 tới 2 phút | "My name is [tên]. I work as [nghề] at/in [**nơi có thật**]." Tả nơi làm việc bằng giác quan (tiếng, mùi, ánh sáng). **Nêu vết thương hoặc nhu cầu của nhân vật** (bố mất, nợ, con nhỏ, trốn chạy chuyện cũ). Không mở bằng câu hỏi giật tít. |
| **Nhận việc** | 2 tới 9 phút | Người tiền nhiệm có tên bàn giao. Kể công việc thường ngày thật chi tiết (ghi nhật ký, kiểm radio, đếm khách). Rải 2 tới 3 điều lạ nhỏ. Người tiền nhiệm đưa **danh sách luật viết tay, không giải thích**. |
| **Các chương luật** | mỗi 7 tới 10 phút một luật | Hiện chữ "RULE N: …". Sau đó là một sự cố cho thấy vì sao có luật đó. Mỗi sự cố nặng hơn sự cố trước. Người tiền nhiệm chỉ giải thích một nửa. |
| **Phá luật** | khoảng 70 % thời lượng | Nhân vật **chủ động** phá một luật vì chính vết thương hoặc nhu cầu ở đoạn mở. Đây là sự cố lớn nhất. |
| **Twist** | 80 tới 90 % | Một sự thật làm **đọc lại** các luật: luật không để bảo vệ người làm mà để bảo vệ thứ khác; người tiền nhiệm không phải người như ta tưởng; hoặc luật cho phép điều nhân vật khao khát nhất (gặp lại người đã mất). **Manh mối của twist phải gài từ 5 phút đầu.** |
| **Kết** | 2 tới 3 phút cuối | Chọn một: **chữa lành** (nhân vật được đáp đúng nhu cầu ở đoạn mở, như Diner) hoặc **nỗi sợ còn treo** (thứ đáng sợ nhất vẫn ngoài kia, mở đường tập sau, như Fire Lookout). |

## 3. Luật viết

1. **Luật phải gắn với quy trình thật của nghề**, lạ nhưng cụ thể và có vẻ vô hại: "đừng mặc màu sáng", "mỗi người chỉ một tách cà phê",
   "tắt đèn sau 12 giờ". Cấm mô típ sáo: đừng nhìn gương, đếm đến 10, đừng quay lại, tiếng gọi tên mình.
2. **Ngôi thứ nhất, kể như nhật ký**, câu bình thường, nhiều chi tiết đời thường. Nỗi sợ đến từ việc mọi thứ rất thật.
3. **Cảm xúc trước nỗi sợ:** người nghe phải thương nhân vật trước phút 2. Mọi lựa chọn lớn của nhân vật bắt nguồn từ vết thương đó.
4. **Mỗi chương luật có một hình ảnh đáng nhớ** (bàn tay trong ô cửa, quán vắng có một vị khách ướt mưa) để làm thumbnail và Shorts.
5. Không giải thích hết. Cái chưa giải thích là thứ người nghe mang theo sau khi tắt video và là lý do họ bình luận.
6. Tên người, tên nơi phải cụ thể. Nơi có thật được dùng làm bối cảnh, nhưng không gán tội ác hay hành vi xấu cho tổ chức hoặc người có thật.
7. Mô tả video ghi rõ đây là truyện hư cấu.

## 4. Nhịp và hình (khác kênh tài liệu)

| | Kênh tài liệu (Paper Tigers) | Kênh kinh dị (Late Shift Logs) |
|---|---|---|
| Tốc độ đọc | 175 tới 190 từ/phút | **135 tới 160 từ/phút** |
| Giọng đọc | | **Chatterbox** (`scripts/tts-chatterbox.py`, `"voice": "chatterbox:ref-onyx"`). Đạt tốc độ bằng khoảng nghỉ giữa câu, **cấm kéo chậm giọng** (Kokoro speed < 0,85 nghe như tua chậm) |
| Độ dài | 15 tới 20 phút | **25 tới 45 phút** (tập đầu có thể 20 tới 25 phút) |
| Đổi hình | 2 tới 4 giây | **6 tới 15 giây**, chậm, đắm chìm, có chuyển động nhẹ liên tục (khói, đèn chập chờn, mưa) |
| Chữ trên màn | liên tục | **chỉ khi cần**: "RULE N", giờ giấc, tên nơi. Phụ đề có thể tắt |
| Mascot | dẫn chuyện suốt | chỉ xuất hiện ở đầu ("Log #N") và cuối (kêu gọi), không chen giữa truyện |

Cổng kiểm: `scripts/qa-episode.py` đọc `"profile": "horror"` trong `beats.json` và dùng ngưỡng ở bảng trên.

## 5. Tự soát trước khi dựng (trả lời "có" hết mới được viết tiếp)

1. Nhân vật có tên, nghề, nơi có thật, và một vết thương nêu trong 2 phút đầu?
2. Luật 1 xuất hiện sau ít nhất 15 % thời lượng?
3. Mỗi luật gắn với quy trình thật của nghề và không nằm trong danh sách mô típ sáo?
4. Nhân vật phá luật vì chính vết thương của mình?
5. Twist có manh mối gài từ 5 phút đầu và làm đọc lại ít nhất một luật?
6. Kết là chữa lành hoặc nỗi sợ còn treo?
7. Có ít nhất 3 hình ảnh đáng nhớ dùng làm thumbnail hoặc Shorts?

## 6. Mở rộng: 5 kênh truyện hư cấu khác (đo 22/11/2026)

Tải phụ đề bị YouTube chặn (lỗi 429), nên tải âm thanh rồi tự nhận dạng bằng Whisper trên GPU (`scripts/transcribe.py`, 69 phút
nhận dạng trong 95 giây). Cách này không đi qua cổng phụ đề nên không bị chặn.

**Video vượt trội theo kênh** (60 video gần nhất mỗi kênh):

| Kênh | Trung vị view | Dài trung vị | Vượt trội nhất |
|---|---|---|---|
| Whispered Diaries | 114.000 | 27 phút | **3+ Hours, TRUE Dead of Night Horror Stories to Fall Asleep to (8,8x)** |
| The Dark Somnium | 329.000 | 91 phút | 4 video tổng hợp gần 4 tiếng, đều khoảng 2x |
| Lets Read! | 238.500 | 55 phút | 2 HOURS of Paranormal Stories (2,3x) |
| Chilling Tales for Dark Nights | 5.650 | 42 phút | tổng hợp cả mùa 10 tiếng (5,7x) |
| Mr. Creeps | 63.000 | 49 phút | The Day The Sun Went Dark (3,3x), **I'm a Fire Lookout. These Are My Reports From Tower 8. (2,7x)**, I Catalog Objects That Shouldn't Exist (2,0x) |

**Phát hiện 1: video tổng hợp dài 2 tới 4 tiếng "nghe để ngủ" là loại vượt trội mạnh nhất ở hầu hết kênh.** Khán giả kinh dị nghe
trước khi ngủ, nên tổng thời gian xem rất lớn. Chiến lược: làm truyện đơn 30 tới 50 phút, sau 4 tới 6 truyện thì ghép thành một video
tổng hợp 2 tới 3 tiếng, gần như không tốn công dựng thêm.

**Phát hiện 2: tốc độ đọc** 4 truyện nhận dạng được là 153, 153, 134, 151 từ/phút. Khớp với Lighthouse (135 tới 150).

## 7. Bốn kiểu mở đầu đã thắng (nguyên văn từ lời thoại)

| Kiểu | Ví dụ | Tác dụng |
|---|---|---|
| **Niềm vui trước tai hoạ** | Tower 8: "This is so freaking cool." Tả tháp canh, chiếc Subaru cũ nhỏ như đồ chơi, Idaho không sóng điện thoại | Người nghe biết điều tốt đẹp này sắp vỡ |
| **Lời cảnh báo của người không ai tin** | Sun Went Dark: "It's going to happen again… no one believes me." Người thầy vừa chết | Mở vòng hỏi ngay câu đầu, có mất mát |
| **Tài liệu và lời khai** | Catalog Objects: "This is an account from Dr. Steve Whitaker, who was found attempting to steal artifacts at 2:45 am." Người kể thú nhận từng biển thủ hàng triệu | Cảm giác hồ sơ thật, người kể có vết đen nên khó đoán |
| **Đời thường trong nhà** | Darkness Shall Reign: vợ gọi xem tin tức trong lúc chồng cố nhét đĩa thịt vào tủ lạnh | Cho người nghe một gia đình để mất |

## 8. Bốn kiểu kết đã thắng

1. **Phần kết dạng văn bản chính thức:** Tower 8 kết bằng thông báo của sở cảnh sát, liệt kê các khu bị đóng và dặn "không đi theo giọng
   nói ngoài đường mòn". Không cần nói thẳng chuyện gì xảy ra, người nghe tự hiểu nó đã lan ra.
2. **Mối nguy còn ở tương lai, gắn với người thân:** "the day our son dies".
3. **Báo cáo lạnh lùng lật ngược người kể:** hồ sơ ghi người kể đã chết, "a replacement for his position is currently being evaluated".
4. **Bi kịch trọn vẹn:** mọi người đều đã mất, bóng đen đứng ở cửa chờ.

## 9. Đóng gói: title, thumbnail, description (thêm 23/11/2026)

Ba thứ này viewer thấy cùng lúc trên feed. Chúng phải bổ sung nhau, không lặp nhau.

### Title

1. Mở bằng bối cảnh ngôi thứ nhất ("I drive the last train", "I work the night shift at...").
2. Câu thứ hai là **twist hoặc hook chưa giải thích**: một sự thật gây sốc hoặc một câu hỏi mở. Không dùng "5 STRANGE RULES" hay bất kỳ cụm nào chỉ miêu tả nội dung mà không tạo tò mò.
3. Độ dài: dưới 80 ký tự nếu được, tối đa 100.

Ví dụ tốt: "I Drive the Last Train at Night. The Man Who Trained Me Died the Morning He Gave Me the Rules."
Ví dụ xấu: "I Drive the Last Train at Night. We Have 5 STRANGE Rules." (không có twist, không có câu hỏi mở)

### Thumbnail

1. **Chữ trên thumb không được lặp title.** Viewer đã thấy title rồi; thumb phải bổ sung hook thứ hai.
2. Chữ ngắn: 2-5 từ, viết hoa, gợi hành động cấm hoặc sự thật rùng rợn ("DON'T OPEN CAR 7", "HE WAS ALREADY DEAD", "THEY WERE WAITING").
3. Hình phải có focal point rõ: một chi tiết sai (đèn sáng ở ga bỏ hoang, bóng người trong toa tối, cửa mở vào bóng đen).
4. Luôn render 2 bản (A/B) để dùng Test & Compare của YouTube.

### Description

1. **3-4 dòng đầu là hook** (hiện trước nút "Show more"): viết như tagline phim, không tóm tắt cốt truyện. Gợi một luật cụ thể rồi phá nó ("Rule 4: do not open the door. I opened it.").
2. Chapters bắt buộc (YouTube tự tạo mục lục).
3. Dòng cuối: "This is an original work of fiction."
4. Không nhồi keyword vào description; đã có trường tags riêng.

### Tự soát trước khi upload

- [ ] Title có twist/hook chưa?
- [ ] Chữ trên thumb có lặp title không? (phải khác)
- [ ] 3 dòng đầu description có tạo tò mò không?
- [ ] Có 2 bản thumb A/B không?

**Luật cho kênh mình:** tên kênh là "Logs", nên **mở bằng tiêu đề nhật ký** (Log #N, tên người gửi, ngày giờ) và **kết bằng một văn bản
chính thức** (báo cáo sự cố, thông báo của công ty, ghi chú người thay thế). Đây là khung có sẵn để đặt twist ở cuối.

**Không dùng cảnh tự tử hay tự hại** dù 2 truyện thắng có dùng: YouTube giới hạn quảng cáo với nội dung này. Thay bằng mất tích,
bị thay thế, hoặc mối nguy còn treo.
