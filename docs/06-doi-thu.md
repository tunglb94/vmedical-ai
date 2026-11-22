# Mổ xẻ đối thủ: 17 kênh, số thật lấy từ YouTube

Ngày lấy số: 22/11/2026. Không dùng bảng ước lượng của blog. Toàn bộ số dưới đây lấy trực tiếp
từ YouTube bằng `yt-dlp`, dump nguyên catalog của từng kênh kèm lượt xem và thời lượng.

## Cách lấy, để chạy lại được

```bash
# dump toàn bộ video của một kênh: view | giây | id | tiêu đề
yt-dlp --flat-playlist --no-warnings --ignore-errors \
  --print "%(view_count)s|%(duration)s|%(id)s|%(title)s" \
  "https://www.youtube.com/@<handle>/videos" > kenh.txt
```

Ba chỉ số rút ra từ file đó:

- **Median toàn kênh.** View của video nằm giữa. Nói lên định dạng, trong khi max chỉ nói lên
  một lần may mắn.
- **Median gần đây.** Lấy video thứ 3 tới 12 tính từ mới nhất, bỏ hai video mới nhất vì chúng
  chưa kịp tích view. Danh sách `/videos` xếp mới trước nên không cần gọi thêm API.
- **Tỷ lệ = median gần đây chia median toàn kênh.** Trên 1 là kênh đang lên, dưới 1 là đang
  xuống. Đây là chỉ số có giá trị nhất trong cả tài liệu, vì nó phân biệt kênh từng hay với kênh
  đang hay.

Không lấy được: phụ đề. YouTube trả 429 cho mọi yêu cầu phụ đề trong phiên này, nên phần phân
tích 30 giây mở đầu không có dữ liệu. Những gì nói về hook dưới đây suy ra từ tiêu đề và
thumbnail, không từ lời thoại.

## Bảng tổng, 17 kênh

| Kênh | Ngách | Số video | Median | Median gần đây | Tỷ lệ | Max |
|---|---|---|---|---|---|---|
| MrNightmare | kinh dị | 566 | 2.200.000 | 968.000 | 0,44 | 30.000.000 |
| HowMoneyWorks | kinh tế | 282 | 766.000 | 1.200.000 | **1,57** | 6.100.000 |
| FascinatingHorror | thảm họa | 349 | 720.000 | 932.000 | **1,29** | 5.700.000 |
| ModernMBA | kinh doanh | 84 | 625.000 | 306.000 | 0,49 | 3.500.000 |
| ColdFusion | lừa đảo, công nghệ | 582 | 604.000 | 1.300.000 | **2,15** | 17.000.000 |
| CompanyMan | suy tàn thương hiệu | 505 | 394.000 | 262.000 | 0,66 | 6.400.000 |
| LetsRead | kinh dị | 1.479 | 225.000 | 246.000 | 1,09 | 6.900.000 |
| CreepsMcPasta | creepypasta | 2.655 | 125.000 | 58.000 | 0,46 | 6.500.000 |
| futurepedia | công cụ AI | 128 | 122.000 | 112.000 | 0,92 | 2.200.000 |
| mreflow (Matt Wolfe) | công cụ AI | 478 | 112.000 | 170.000 | **1,52** | 1.500.000 |
| theAIsearch | AI | 439 | 109.000 | 425.000 | **3,90** | 1.900.000 |
| MagnatesMedia | tài liệu kinh doanh | 226 | 108.000 | 511.000 | **4,73** | 12.000.000 |
| DarkSomnium | kinh dị | 955 | 78.000 | 264.000 | xem ghi chú | 3.000.000 |
| LogicallyAnswered | kinh doanh | 1.121 | 75.000 | 161.000 | **2,15** | 6.300.000 |
| SkillLeapAI | công cụ AI | 343 | 39.000 | 45.000 | 1,15 | 2.700.000 |
| aiadvantage | công cụ AI | 347 | 31.000 | 59.000 | **1,90** | 5.400.000 |
| DrCreepen | kinh dị | 1.434 | 33.000 | 20.000 | 0,61 | 1.800.000 |

Ghi chú DarkSomnium: chín video mới nhất của kênh này không trả về lượt xem công khai (nhiều khả
năng dành riêng cho hội viên), nên cột median gần đây của nó thực ra đo các video cũ hơn. Không
đọc được quỹ đạo hiện tại của kênh này.

## Bốn điều đúng cho cả ba ngách

### 1. Video top mọi thời đại đều cũ, nên đừng sao chép nó

Ngày đăng của các video đứng đầu từng kênh:

| Video | Kênh | Ngày đăng | View |
|---|---|---|---|
| 3 Creepy True School Lockdown Stories | Mr. Nightmare | 14/6/2016 | 30.003.633 |
| Three Men Lost in Space, The Apollo 13 Disaster | ColdFusion | 27/2/2021 | 17.117.406 |
| Theranos, Silicon Valley's Greatest Disaster | ColdFusion | 1/3/2019 | 12.900.894 |
| The Secret Chinese Company That Owns Everything | MagnatesMedia | 24/2/2023 | 12.114.404 |
| The Decline of Chuck E. Cheese's | Company Man | 27/6/2020 | 6.420.789 |
| The Decline of Kmart | Company Man | 15/5/2017 | 5.404.451 |
| The Story of Travis the Chimp | Fascinating Horror | 17/1/2020 | 5.774.943 |
| I know why we NEVER returned to the Moon | The Dark Somnium | 9/3/2018 | 3.056.196 |
| 23 AI Tools You Won't Believe are Free | Futurepedia | 17/11/2023 | 2.260.818 |

Video đứng đầu của bảy trong chín trường hợp đăng trước 2024. Chúng là sản phẩm của một thời
điểm, không phải công thức lặp lại được. Việc cần làm: đọc **10 video gần nhất** của kênh mẫu,
không đọc tab "Popular".

### 2. Nhất quán thắng số lượng, và chênh lệch rất lớn

Company Man: 505 video, median 394.000. LogicallyAnswered: 1.121 video, median 75.000. Gấp đôi
số video, một phần năm lượt xem trên mỗi video.

Trong ngách kinh dị còn chênh hơn. Mr. Nightmare 566 video, median 2.200.000. DrCreepen 1.434
video, median 33.000. Cùng một ngách, cùng một kiểu làm kênh không mặt, khác nhau 66 lần.

Khác biệt nằm ở hai chỗ. Mr. Nightmare làm video 10 tới 13 phút gom nhiều truyện ngắn quanh một
bối cảnh ai cũng biết: trường học, ký túc xá, ca đêm. DrCreepen làm truyện đơn dài 100 tới 230
phút cho một tập khán giả nhỏ và trung thành. Độ dài không phải chuyện kỹ thuật, nó là chọn tập
khán giả.

### 3. Thumbnail của kênh đang lên nói cảm xúc, thumbnail của kênh đang xuống lặp lại tiêu đề

Năm thumbnail xem trực tiếp:

**ColdFusion, "The NVIDIA Scandal Goes Deeper than You Think"** (2.800.000 view, kênh đang lên
2,15). Ảnh thật Jensen Huang chiếm hai phần ba khung, nền tối, logo kênh trong thanh đen góc
trên trái, và đúng ba chữ nghiêng trắng bên trái: *It's getting worse.* Ba chữ đó không mô tả
nội dung. Chúng là một câu cảm thán, và phần thông tin để cho tiêu đề gánh.

**theAIsearch, "Claude Fable 5.2 is a freak"** (495.000 view, kênh đang lên 3,90). Thanh xanh
dương phẳng trên cùng với ba chữ thường cỡ lớn *this is wild*, dưới là hai ảnh stock ghép đôi.
Rẻ tới mức làm trong năm phút, nhưng nhận ra ngay giữa trang chủ và không lẫn với ai. Lại là
phản ứng, không phải mô tả.

**MagnatesMedia, "The Secret Chinese Company That Owns Everything"** (12.000.000 view). Không
một chữ nào. Một nhân vật chim cánh cụt được vẽ lại cho dữ tợn, mắt phát sáng xanh, nền lửa và
sao vàng gợi cờ Trung Quốc. Toàn bộ thông tin nằm ở tiêu đề, thumbnail chỉ làm một việc: gây tò
mò.

**Company Man, "The Decline of Chuck E. Cheese's"** (6.400.000 view, kênh đang xuống 0,66).
Chữ trắng viền đen ở trên lặp lại nguyên tiêu đề, chữ đỏ *What Happened??* ở dưới lặp lại nốt vế
sau, ở giữa là logo thương hiệu dán lên hai ảnh mặt tiền cửa hàng. Mỗi chữ trong thumbnail này
người xem đã đọc ở tiêu đề rồi.

**Futurepedia, "23 AI Tools You Won't Believe are Free"** (2.260.000 view, kênh đang xuống
0,92). Cùng lỗi: thumbnail nhắc lại con số và lời hứa đã có trong tiêu đề.

Quy tắc rút ra: tiêu đề mang thông tin, thumbnail mang cảm xúc. Lặp lại nhau là vứt đi một nửa
diện tích quảng cáo của video.

### 4. Tỷ lệ recent chia all-time chia các kênh làm hai nhóm rõ rệt

Đang lên: MagnatesMedia 4,73. theAIsearch 3,90. ColdFusion 2,15. LogicallyAnswered 2,15.
aiadvantage 1,90. HowMoneyWorks 1,57. mreflow 1,52. FascinatingHorror 1,29.

Đang xuống: CompanyMan 0,66. DrCreepen 0,61. ModernMBA 0,49. CreepsMcPasta 0,46.
MrNightmare 0,44.

Đọc kỹ hai danh sách này thì thấy một điều không ai nói: **cả ba kênh kinh dị kinh điển đều
đang xuống**, trong khi mọi kênh kinh doanh và AI có chất phân tích đều đang lên. Phần dưới nói
rõ hệ quả cho kênh số 2.

## Ngách 1: lừa đảo, gian lận, sụp đổ doanh nghiệp

### Ai đang thắng và bằng cái gì

**ColdFusion**, 582 video, median 604.000, đang lên 2,15.
Tám video gần nhất: The NVIDIA Scandal Goes Deeper than You Think (2.800.000), How 3 Million
People Got Locked Out of their Bank (881.000), The Man Who Refused to be a Trillionaire
(545.000), Why Apple Seems Confused (1.000.000), Why Everyone Stopped Buying GoPro (1.300.000),
Bill Gates' Daughter is in Trouble (1.500.000), AI Keeps Pissing Off Mathematicians (1.100.000),
The AI Industry is a Complete Mess (1.500.000). Độ dài 12 tới 26 phút.

Top mọi thời đại của kênh này gần như toàn lừa đảo: Theranos (12.900.000), Enron, "The Biggest
Fraud in History" (8.800.000), FTX (8.800.000), Fake Bitcoin (6.900.000), Nikola Motors
(6.300.000). Đây là bằng chứng mạnh nhất cho việc chọn ngách số 1.

Công thức tiêu đề của họ, ba kiểu:
- `[Tên riêng] – [danh từ cực đoan]`: *Theranos – Silicon Valley's Greatest Disaster*
- `[Chuyện gì đó] Goes Deeper than You Think`: khẳng định có tầng sâu chưa ai kể
- `Why [chủ thể lớn] [động từ bất thường]`: *Why Everyone Stopped Buying GoPro*

**MagnatesMedia**, 226 video, median 108.000, đang lên **4,73**, mức tăng mạnh nhất trong 17
kênh. Tám video gần nhất dài 19 tới 125 phút, view 262.000 tới 2.000.000: The INSANE Truth About
OpenAI (1.200.000, 39 phút), The $47 Billion Cult (2.000.000, 125 phút), The World's Most Wanted
Woman (871.000, 59 phút), Diamonds: An Evil Scam (529.000, 50 phút).

Hai điều đáng lấy từ kênh này. Thứ nhất, độ dài đang tăng chứ không giảm: 125 phút vẫn ra 2
triệu view. Thứ hai, video đứng đầu mọi thời đại của họ, 12 triệu view, là về một công ty Trung
Quốc. Đó là bằng chứng thực cho lập luận ở
[02-chon-ngach.md](02-chon-ngach.md) mục 9 rằng chủ đề châu Á là đất trống cho kênh tiếng Anh.

**HowMoneyWorks**, 282 video, median 766.000, đang lên 1,57. Median cao nhất trong nhóm kinh
doanh. Tiêu đề toàn dạng câu hỏi và câu điều kiện bỏ lửng: *If AI Takes All Of Our Jobs... Who's
Going To Buy Everything?*, *If Nobody Can Afford A Home... Who's Going To Buy Them?*, *Why is
Anthropic's Business Model So... Strange?* Độ dài 10 tới 29 phút. Dấu ba chấm giữa tiêu đề xuất
hiện ở gần như mọi video, và nó làm đúng một việc: biến câu khẳng định thành câu chưa trả lời.

**FascinatingHorror**, 349 video, median 720.000, ổn định 1,29. Đây là kênh đáng học nhất về
tính nhất quán: 349 video, median 720.000, gần như không video nào chết. Công thức cứng:
`The [Tên] Disaster` hoặc `The Story of [Tên]`, 5 tới 13 phút, mỗi video một vụ, cùng một giọng,
cùng một cấu trúc. Không giật tít. Chính sự chán của công thức làm nên median đó.

### Ai đang xuống và vì sao

**Company Man**, 0,66, và **ModernMBA**, 0,49. Cả hai dùng một công thức tiêu đề lặp cứng:
*The Decline of X...What Happened?* và *The ___ Business of ___*. Công thức đó từng là tài sản,
giờ là trần. Khi mỗi video đều hứa đúng một thứ thì người xem cũ không còn lý do bấm thêm, còn
người xem mới đã bắt gặp nó mười lần trên trang chủ.

Bài học cho kênh số 1: lấy cấu trúc cố định của FascinatingHorror, nhưng đừng lấy tiêu đề cố
định của Company Man. Cố định ở độ dài, nhịp, giọng, bố cục thumbnail. Thay đổi ở lời hứa của
từng tiêu đề.

### Chốt cho kênh số 1

- Độ dài: 15 tới 25 phút cho 20 video đầu. Chỉ bước lên 40 phút trở lên khi retention đã vững.
  MagnatesMedia làm được 125 phút vì họ có nền khán giả, không phải vì video dài thì hay.
- Tiêu đề: mỗi video một kiểu hứa khác nhau, xoay vòng ba khuôn của ColdFusion và khuôn câu hỏi
  bỏ lửng của HowMoneyWorks. Không dựng một khuôn cố định.
- Thumbnail: ảnh nhân vật hoặc vật thể chiếm hai phần ba khung, cộng ba tới bốn chữ cảm thán,
  cộng một thanh thương hiệu nhỏ cố định. Không nhắc lại tiêu đề.
- Chủ đề: ưu tiên vụ lừa đảo và sụp đổ ở châu Á. Bằng chứng là video 12 triệu view của
  MagnatesMedia, và là chỗ duy nhất ba người ở Việt Nam có lợi thế tra cứu.

## Ngách 2: truyện kinh dị

### Số liệu nói ngược với kỳ vọng

Ba kênh kinh điển đều đang xuống: MrNightmare 0,44, CreepsMcPasta 0,46, DrCreepen 0,61. LetsRead
đi ngang 1,09. Đây là dữ kiện khó chịu nhất trong cả buổi nghiên cứu, vì nó đi ngược phần mình
viết ở [02-chon-ngach.md](02-chon-ngach.md) mục 9, nơi mình xếp kênh kinh dị lên hạng trần view
cao nhất.

Đọc lại cho đúng: trần view của ngách vẫn cao nhất, median 2.200.000 của MrNightmare vượt xa mọi
kênh kinh doanh trong bảng. Nhưng các kênh đang giữ trần đó đều đã qua đỉnh, và ba trong bốn
kênh lớn nhất đang mất một nửa lượt xem so với chính họ ngày trước. Vào một ngách đang co lại
thì khó hơn vào một ngách đang nở, kể cả khi ngách đang co vẫn lớn hơn.

### Cái gì còn chạy

Tiêu đề của các video gần đây ở DarkSomnium cho thấy một hướng khác hẳn kiểu "5 truyện kinh dị
có thật":

*Every Night Something Watches Me from The Doorway*, *I Was Hired to Decode a Forbidden
Manuscript*, *I Saw Something Terrifying on the Gas Station Night Shift*, *My Wife Has Been
Leaving Me Terrifying Voicemails*, *The thing in the mirror is getting worse at copying me*.

Toàn bộ là câu ngôi thứ nhất, thì hiện tại hoặc hiện tại hoàn thành, đặt người kể vào một tình
huống cụ thể. Tiêu đề chính là câu hook. Người xem không cần đọc mô tả để biết sẽ nghe gì.

Video đứng đầu của chính kênh đó cũng không phải truyện ma thuần: *I know why we NEVER returned
to the Moon*, 3.056.196 view. Khung bí ẩn và thuyết âm mưu kéo được tập khán giả rộng hơn nhiều
so với khung creepypasta.

Độ dài hiện tại của DarkSomnium: 45 tới 65 phút một truyện đơn.

### Cạm bẫy thấy rõ trong dữ liệu

Bốn trong tám video nhiều view nhất của LetsRead là các bản tổng hợp dài 206 tới 236 phút với
tiêu đề ghi thẳng *TRUE Scary HORROR Stories from REDDIT*. Đó đúng là thứ mục reused content cấm:
đọc lại văn bản người khác viết. Kênh đó tồn tại được vì nó lớn và cũ. Một kênh mới làm y hệt là
tự xin bị quét.

CreepsMcPasta có 2.655 video và median 125.000, đang xuống 0,46. Đây là bằng chứng số cho câu
"đăng nhiều không cứu được định dạng sai".

### Chốt cho kênh số 2

- Bỏ khung "N truyện kinh dị có thật". Đó là khung của các kênh đang xuống, và nó dựa vào truyện
  người khác gửi tới hoặc lấy từ Reddit.
- Lấy khung truyện đơn ngôi thứ nhất, nghề nghiệp hoặc tình huống cụ thể, 25 tới 45 phút. Tiêu đề
  là nguyên câu mở của truyện.
- Trộn vào khung bí ẩn, không chỉ ma: biến mất, thí nghiệm, nơi bị bỏ hoang, chuyện không giải
  thích được. Video 3 triệu view của DarkSomnium là loại này.
- Đây là kênh cần nhiều tiền viết nhất, và dữ liệu vừa làm nó rủi ro hơn mình nghĩ ban đầu. Nếu
  phải bỏ một trong ba kênh thì bỏ kênh này, không bỏ kênh 1 hay kênh 3.

## Ngách 3: công cụ AI

### Trần thấp, xác nhận bằng số

Median của năm kênh AI: theAIsearch 109.000, futurepedia 122.000, mreflow 112.000, SkillLeapAI
39.000, aiadvantage 31.000.

So với MrNightmare 2.200.000 và HowMoneyWorks 766.000. Ngách này thấp hơn ngách kinh dị khoảng 20
lần và thấp hơn ngách kinh doanh khoảng 6 lần trên mỗi video. Cảnh báo "trần thấp" ở
[02-chon-ngach.md](02-chon-ngach.md) giờ có số đứng sau.

### Nhưng nó là ngách lên nhanh nhất

theAIsearch 3,90. aiadvantage 1,90. mreflow 1,52. Chỉ futurepedia xuống, 0,92.

Và cái đang lên không phải thứ người ta tưởng. Futurepedia là kênh chuyên làm danh sách công cụ
(*23 AI Tools You Won't Believe are Free*, *10 Free AI Animation Tools*, *I Tried 200 AI Tools*)
và nó là kênh AI duy nhất đang xuống.

theAIsearch, kênh lên mạnh nhất, làm hai thứ khác hẳn. Thứ nhất là bình luận về model mới với
giọng riêng: *GPT-5 is a freak*, *Claude Opus 5.5 is ridiculous*, *Gemini 4 Neon is on fire!*.
Thứ hai là bản tin AI dài 43 tới 53 phút gom nhiều sự kiện trong tuần, view 312.000 tới 485.000.

### Mâu thuẫn giữa view và tiền ở ngách này

Định dạng nhiều view nhất là danh sách công cụ miễn phí. Công cụ miễn phí không trả hoa hồng.
Định dạng ra tiền là thử sâu một công cụ trả phí, và định dạng đó ít view hơn.

Kênh số 3 tồn tại vì dòng tiền affiliate, nên phải chọn phía tiền và chấp nhận view thấp hơn.
Nếu chọn phía view thì kênh số 3 mất lý do tồn tại.

### Một con số dễ đọc nhầm

Video đứng đầu của aiadvantage là *How To Use ChatGPT by OpenAI For Beginners*, dài 2 phút,
5.400.000 view, trong khi median cả kênh là 31.000. Chênh 174 lần. Video đó thắng vì đăng vào lúc
ChatGPT còn mới và chưa ai làm hướng dẫn. Không lặp lại được, và không nên lấy làm mẫu.

### Chốt cho kênh số 3

- Hai định dạng, xen kẽ: bản tin AI hằng tuần 20 tới 40 phút, và một bài thử sâu một công cụ trả
  phí có link affiliate.
- Tiêu đề mang giọng riêng và phản ứng, theo kiểu theAIsearch, không theo kiểu danh sách của
  futurepedia.
- Bản tin AI có rủi ro chính sách riêng: đọc lại thông cáo của người khác là reused content.
  Phải có phần tự thử tay trong mỗi bản tin, và phải nói ra nhận định của mình.
- Kỳ vọng view: 20.000 tới 80.000 một video sau sáu tháng, không phải vài trăm nghìn.

## Ba bộ công thức để chép ngay

| | Kênh 1 (lừa đảo, sụp đổ) | Kênh 2 (kinh dị) | Kênh 3 (AI) |
|---|---|---|---|
| Kênh mẫu chính | ColdFusion | DarkSomnium | theAIsearch |
| Kênh mẫu phụ | FascinatingHorror, HowMoneyWorks | MrNightmare (chỉ lấy nhịp) | mreflow |
| Độ dài | 15 tới 25 phút | 25 tới 45 phút | 20 tới 40 phút |
| Khuôn tiêu đề | `[Tên] – [danh từ cực đoan]` / `[X] Goes Deeper than You Think` / `Why [ai đó] [việc lạ]` / `If [điều kiện]... [câu hỏi]?` | nguyên một câu ngôi thứ nhất kể tình huống | `[Tên model] is [tính từ cảm thán]` / bản tin gom nhiều sự kiện |
| Thumbnail | ảnh nhân vật chiếm 2/3 khung, 3 tới 4 chữ cảm thán, thanh thương hiệu nhỏ | một cảnh tối, một nguồn sáng, không hoặc rất ít chữ | thanh màu phẳng, 3 chữ thường, hai ảnh ghép |
| Nhịp đăng | 1 video / tuần | 1 video / tuần | 1 bản tin + 1 bài thử / 2 tuần |
| Kỳ vọng view sau 6 tháng | 5.000 tới 30.000 | 3.000 tới 20.000 | 2.000 tới 15.000 |

Cột kỳ vọng view là ước lượng của mình cho kênh mới, không phải số đo. Các median trong bảng đầu
file là của kênh đã có hàng trăm nghìn tới hàng triệu người đăng ký; một kênh mới không nhận được
lượng view đó từ người đăng ký, mà phải nhận từ trang chủ và tìm kiếm.

## Tự phản biện

**Mình chọn danh sách kênh, và có thể chọn sai.** 17 kênh này là do mình nghĩ ra, không phải lấy
từ một bảng xếp hạng. Những kênh đang lên nhanh mà mình chưa biết tên thì không có trong dữ liệu,
và đó đúng là nhóm đáng học nhất.

**Tỷ lệ recent chia all-time là thước thô.** Một kênh đổi định dạng gần đây sẽ đọc ra "đang lên"
trong khi thực ra nó đã thành một kênh khác. MagnatesMedia 4,73 gần như chắc chắn là trường hợp
này: họ chuyển từ video ngắn sang tài liệu dài, nên số cũ và số mới không cùng một thứ.

**Lượt xem do YouTube làm tròn.** `yt-dlp` trả đúng con số YouTube công bố, và YouTube làm tròn
ở mức triệu. "12.000.000" không phải 12.114.404; mình lấy số chính xác qua một lần gọi riêng cho
chín video ở bảng ngày đăng, các số còn lại là số làm tròn.

**Không có dữ liệu về hook.** YouTube chặn phụ đề trong phiên này, nên mọi nhận định về 30 giây
đầu đều suy ra từ tiêu đề và thumbnail. Đây là lỗ hổng lớn nhất của file, vì retention 30 giây
đầu mới là thứ quyết định video sống hay chết. Việc cần làm tiếp: mở năm video mẫu, xem tay 60
giây đầu, ghi lại từng câu.

**Lỗi suy luận dễ mắc nhất khi đọc file này:** chép định dạng của kênh 2 triệu sub cho một kênh 0
sub. Kênh lớn lấy view từ người đã đăng ký, nên họ làm được video 125 phút. Kênh mới lấy view từ
trang chủ và tìm kiếm, nên cùng video đó sẽ không ai mở. Thứ chép được từ file này là **cách chọn
chủ đề, cách đặt tiêu đề và cách làm thumbnail.** Thứ không chép được là độ dài và sự thong thả.

**Và một điều dữ liệu vừa đổi:** mình xếp kênh kinh dị hạng trần cao nhất ở mục 9 file 02. Số
liệu cho thấy ba trong bốn kênh kinh dị lớn đang mất một nửa lượt xem so với chính họ. Mình không
đổi thứ tự ba kênh, vì trần của ngách vẫn cao nhất và vì đó là kênh được mở sau cùng. Nhưng nếu
phải bỏ một kênh thì giờ mình bỏ kênh 2, không bỏ kênh 3.
