# Hai mươi repo trong ảnh, dùng cái nào

Ảnh chụp một danh sách 20 thư viện được cài làm skill cho Claude. Câu hỏi: dựng ba dạng video đã
chốt thì cần cái nào.

## Trả lời ngắn

Cần hai thứ: **FFmpeg** và **Remotion**. Mười tám cái còn lại rơi vào ba nhóm: trùng chức năng
với nhau, cần một phần mềm soạn thảo mà nhà không có, hoặc dành cho ứng dụng web chứ không phải
cho việc xuất file video.

Đội có đúng ba người, nên Remotion nằm trong mức miễn phí và dùng thương mại được, kể cả video
kiếm tiền quảng cáo. Chi tiết ở mục 4.

## 1. Hai mươi repo làm gì

| Repo | Thực chất là gì | Dùng không |
|---|---|---|
| FFmpeg | Bộ mã hoá và xử lý video dòng lệnh | **Có, bắt buộc** |
| Remotion | Viết video bằng React, render qua Chrome không giao diện | **Có, lớp đồ hoạ** |
| Remotion Skills | Gói hướng dẫn Remotion cho Claude | **Có** |
| GSAP | Thư viện hoạt hình cho DOM và SVG | Giữ cho pipeline Reels cũ, không dùng cho ba kênh mới |
| GSAP Skills | Gói hướng dẫn GSAP cho Claude | Có, phục vụ pipeline cũ |
| SVGO | Nén và dọn file SVG | Tiện ích, cài cũng được |
| Satori | Chuyển HTML và CSS thành SVG, không cần trình duyệt | Không, Remotion đã làm phần này |
| Motion Canvas | Thư viện dựng video hoạt hình bằng TypeScript | **Không, xem mục 5** |
| Anime.js | Thư viện hoạt hình, cùng việc với GSAP | Không, trùng |
| Motion | Thư viện hoạt hình cho React, trước đây là Framer Motion | Không, trùng |
| Rive | Runtime hoạt hình có máy trạng thái, cần Rive Editor để vẽ | Không, thiếu người vẽ |
| Lottie | Phát file hoạt hình JSON xuất từ After Effects | Chỉ khi mua icon dựng sẵn |
| three.js | Đồ hoạ 3D trên web | Không, 20 video đầu |
| R3F | three.js viết theo kiểu React | Không |
| Drei | Bộ tiện ích cho R3F | Không |
| Rapier | Engine vật lý | Không, không có cảnh nào cần |
| Postprocessing | Hiệu ứng hậu kỳ cho three.js | Không |
| Howler.js | Phát âm thanh trong trình duyệt | Không, đây là thứ cho app |
| Mediabunny | Thư viện đọc ghi media trong JavaScript | Không trực tiếp, Remotion đã dùng nó bên trong |
| Motion AI Kit | Gói hướng dẫn hoạt hình, không phải thư viện riêng | Có thể cài, không quyết định gì |

Bốn trong số đó đã nằm sẵn trong `I:\DCA\fanpage-agent`: remotion 4.0.537, three 0.171,
@react-three/fiber 9.8.2, playwright-core 1.64.1.

## 2. Ba dạng video cần gì

### Kênh 1, tài liệu lừa đảo, 15 tới 25 phút

Cần: ảnh tư liệu có chuyển động chậm, biểu đồ cột và đường, sơ đồ dòng tiền, dòng thời gian,
lower third, bản đồ, ảnh chụp hồ sơ có vùng tô sáng, vài đoạn b-roll AI.

Phần nặng nhất là **sơ đồ và biểu đồ chạy theo lời đọc**. Đây đúng là chỗ cần viết bằng mã, vì
mỗi video một bộ số khác nhau và làm tay trong phần mềm dựng thì không kịp nhịp một video một
tuần.

Dùng: bộ dựng khung hình cho lớp đồ hoạ, FFmpeg ghép và xuất.

### Kênh 2, truyện kinh dị, 45 tới 50 phút

Cần: ảnh AI tĩnh phóng chậm, chuyển cảnh mờ, lớp sương và hạt, chữ tiêu đề đầu video.

Đây là chỗ dễ sai nhất về công cụ. 50 phút ở 30 hình một giây là **90.000 khung hình**. Đẩy từng
ấy khung qua một trình duyệt không giao diện là nhiều giờ render cho một video mà 95% thời lượng
chỉ là ảnh tĩnh phóng chậm.

Dùng: **FFmpeg trực tiếp**, không dùng bộ dựng khung hình cho phần thân. `zoompan` lo phóng
chậm, `xfade` lo chuyển cảnh, một lớp PNG sương lặp chồng lên bằng `overlay`. Bộ dựng khung hình
chỉ làm thẻ tiêu đề đầu video, khoảng 300 khung.

### Kênh 3, so sánh công cụ AI, 14 tới 18 phút

Cần: bản ghi màn hình, khung chia ba hoặc bốn để chiếu các model cạnh nhau, nhãn tên model, mũi
tên và vòng tròn chỉ chỗ, phóng vào con trỏ, bảng tổng kết.

Khung chia nhiều ô là việc của FFmpeg (`xstack`), không phải của trình duyệt: nó ghép pixel sẵn
có, rẻ hơn hàng chục lần so với dựng lại từng khung. Nhãn và chỉ dẫn thì làm lớp PNG trong suốt
rồi `overlay` lên.

Đây đúng là cách `work/nanky` đang làm: cắt nền bằng FFmpeg, dựng lớp chữ riêng, rồi chồng lên.

## 3. Rút ra một quy tắc

Trong cả ba dạng video, **bộ dựng khung hình chỉ dùng cho lớp đồ hoạ trong suốt**, còn mọi thứ
chạm tới pixel của video nền đều để FFmpeg làm. Lý do là tốc độ: FFmpeg sao chép và biến đổi
pixel có sẵn, bộ dựng khung hình vẽ lại từng khung từ đầu.

Quy tắc này cũng giải thích vì sao 14 trong 20 repo không cần: chúng là thư viện cho trang web
chạy trong trình duyệt, còn việc ở đây là xuất một file.

## 4. Remotion hay pipeline GSAP cộng Playwright đang có

Hai lựa chọn cho lớp đồ hoạ.

**Remotion.** Viết cảnh bằng React, Remotion lo mốc thời gian theo khung hình, lo ghép tiếng, lo
chia nhiều tiến trình render song song. Đã có sẵn trong `fanpage-agent` ở bản 4.0.537.

**Giấy phép Remotion.** Trang [remotion.dev/license](https://www.remotion.dev/license) ghi:
"Remotion is free to use for individuals and companies up to three people." Đội có đúng ba
người, nên nằm trong mức miễn phí.

Ba điều trong FAQ xác nhận mức miễn phí này đủ dùng cho việc đang làm:
- Kiếm tiền được: "Can I make money under the Free License?" trả lời "Yes."
- Tự động hoá được: "even if you set up an automation, launch a SaaS, or are using it
  commercially" vẫn không phải mua giấy phép, miễn là còn đủ tiêu chuẩn Free.
- Không bị cắt tính năng: "There is no difference in functionality between the Free License and
  Company License."

Hai gói trả tiền (Creators 25 USD một tháng mỗi ghế, Automators 0,01 USD mỗi lần render với mức
tối thiểu 100 USD một tháng) chỉ áp cho bên **không đủ tiêu chuẩn Free**. Trang license ghi rõ:
"Obtaining a Company License is required only for entities ineligible for the Free License."

Hai điểm cần nhớ để không vô tình vượt ngưỡng:
- Ngưỡng đo theo tổng nhân sự của tổ chức dùng Remotion, và **người ngoài cùng vận hành dự án
  thì cộng dồn vào**. Thuê một freelancer vào sửa cảnh Remotion là cộng đầu người đó. Thuê người
  viết kịch bản thì không, vì họ không đụng vào dự án.
- Bản quyền codec (H.264, HEVC, AAC) không nằm trong giấy phép Remotion. Việc này đúng với
  FFmpeg luôn, và trên thực tế không ai làm YouTube đụng tới nó.

**GSAP cộng Playwright.** Đúng cái `work/nanky` đang chạy: HTML và GSAP vẽ trên khung nền trong
suốt, Playwright chụp từng khung ra PNG, chạy hai tiến trình song song, rồi FFmpeg chồng lên
nền. Miễn phí hoàn toàn: GSAP được Webflow mở miễn phí kể cả plugin trả phí từ 30/4/2025 và cho
dùng thương mại ([Webflow](https://webflow.com/blog/gsap-becomes-free)), Playwright Apache 2.0.

**Chọn: Remotion cho lớp đồ hoạ của ba kênh mới.** Bốn lý do:

1. Nó đã nằm sẵn trong `fanpage-agent` ở bản 4.0.537, không phải cài thêm gì.
2. Ba việc mà pipeline Playwright đang làm tay thì Remotion làm sẵn: mốc thời gian tính theo
   khung hình, ghép tiếng vào đúng khung, và chia nhiều tiến trình render song song.
3. Remotion Studio xem trước ngay khi sửa. Pipeline Playwright phải chụp lại cả dãy PNG rồi ghép
   mới biết sai chỗ nào. Với nhịp một video một tuần cho mỗi kênh, khác biệt này tính bằng giờ
   mỗi tuần.
4. Kênh 3 cần chiếu ba video cạnh nhau có nhãn. Remotion nhúng được video vào trong cảnh; làm
   việc đó bằng Playwright thì không có đường.

Ba kênh mới là việc dựng từ đầu, nên chọn Remotion không phải viết lại cái gì. Pipeline GSAP
cộng Playwright giữ nguyên cho mảng Reels tiếng Việt đang chạy, không đụng vào.

Điều kiện phải canh: **giữ đúng ba người đụng vào dự án Remotion.** Ngày nào thuê thêm người
vào sửa cảnh là ngày phải tính lại, và lúc đó 25 USD một tháng mỗi ghế vẫn là khoản nhỏ so với
thời gian tiết kiệm được.

## 5. Vì sao bỏ Motion Canvas

Motion Canvas đúng là thư viện sinh ra cho video giải thích bằng sơ đồ, và nhiều bài so sánh
khuyên dùng nó thay Remotion cho đúng loại nội dung kênh 1. Lý do bỏ là nó đứng yên: bản phát
hành cuối là 3.17.2 từ tháng 12/2024, và việc phát triển đã chuyển sang các nhánh cộng đồng
(Canvas Commons, Revideo).

Nhận một hệ sinh thái thứ hai vào nhà để đổi lấy một thư viện không còn ai cập nhật là đổi lỗ.

## 6. Vì sao bỏ nhóm 3D

three.js, R3F, Drei, Rapier và Postprocessing là năm trong hai mươi repo, tức một phần tư danh
sách. Chúng hấp dẫn vì video 3D trông đắt tiền.

Bỏ, với 20 video đầu của cả ba kênh, vì ba lý do:
- Một sơ đồ 2D vẽ rõ ràng truyền đạt dòng tiền tốt hơn một mô hình 3D xoay. Video của ColdFusion
  và MagnatesMedia gần như không có 3D.
- Render 3D chậm hơn 2D hàng chục lần, trong khi mỗi tuần phải ra ba video.
- Không ai trong nhà đang là người dựng 3D. Thêm một kỹ năng mới vào lúc đang học viết tiếng Anh
  là tự tạo thêm một chỗ để hỏng.

Rapier thì không có lý do nào cả: không dạng video nào trong ba dạng cần mô phỏng vật lý.

## 7. Rive và Lottie

Cả hai đều cần một phần mềm soạn thảo và một người biết dùng nó. Rive cần Rive Editor, Lottie
cần After Effects hoặc LottieFiles. Chúng không sinh hoạt hình ra từ mã, chúng chỉ phát lại thứ
người ta đã vẽ.

Một chỗ dùng được ngay mà không cần học: mua icon và chuyển cảnh dựng sẵn dạng Lottie trên
LottieFiles, dùng cho nhãn và mũi tên của kênh 3. Vài đô một bộ, nhanh hơn tự vẽ. Ngoài chỗ đó
thì không.

## 8. Bộ công cụ chốt

| Việc | Công cụ | Giấy phép |
|---|---|---|
| Mã hoá, cắt ghép, phóng ảnh, chia ô, chồng lớp, trộn tiếng | FFmpeg | miễn phí |
| Lớp đồ hoạ: biểu đồ, lower third, nhãn, thẻ tiêu đề, khung chia ô có nhãn | Remotion | miễn phí ở mức ba người |
| Mốc thời gian từng từ để đồng bộ hình với lời | sherpa-onnx | miễn phí |
| Icon và chuyển cảnh dựng sẵn, chỉ khi cần | Lottie mua trên LottieFiles | mua lẻ |
| Dọn SVG tải về | SVGO | miễn phí |

Pipeline GSAP cộng Playwright không nằm trong bảng này vì nó phục vụ mảng Reels tiếng Việt đang
chạy, không phục vụ ba kênh mới. Giữ nguyên, đừng gỡ.

Skill nên cài cho Claude: **Remotion Skills**, Motion AI Kit, và FFmpeg. GSAP Skills vẫn giữ cho
pipeline cũ.

Năm dòng, trong đó ba dòng đã có sẵn trong máy.

## 9. Tự phản biện

**Bản đầu của file này đếm nhầm thành bốn người và vì thế loại Remotion.** Đội có ba người, tức
là nằm trong mức miễn phí, và kết luận lật ngược hoàn toàn. Ghi lại ở đây vì nó cho thấy một
dữ kiện sai về quy mô đội làm hỏng cả một quyết định công cụ: nếu sau này có người thứ tư vào
sửa cảnh Remotion thì phải đọc lại mục 4, không phải đọc lại cả file.

**Remotion có một ràng buộc mà pipeline cũ không có: ngưỡng ba người.** Nó không phải vấn đề hôm
nay nhưng nó là trần của đội. Thuê thêm một người dựng là vượt ngưỡng, và lúc đó hoặc trả tiền
hoặc quay về Playwright.

**Mình chưa đo tốc độ render của pipeline hiện tại trên video dài.** `work/nanky` là video 52
giây. Kênh 2 là 50 phút, gấp 57 lần. Mình suy ra rằng FFmpeg trực tiếp sẽ nhanh, nhưng chưa chạy
thử. Việc cần làm trước khi cam kết: dựng thử một video 10 phút theo cách này và bấm giờ.

**Ngưỡng ba người của Remotion có chỗ mơ hồ mình không gỡ được.** FAQ nói đo theo tổng nhân sự
của tổ chức dùng Remotion, nhưng không định nghĩa rõ ai được tính. Mình đọc theo hướng chặt nhất
(bốn người là quá ngưỡng). Nếu muốn chắc thì đọc phần TeamSize trong Terms, mình chưa đọc trang
đó.

**Nhóm 3D có thể là cơ hội mình đang bỏ qua.** Lập luận của mình là 2D đủ và nhanh hơn. Nhưng
nếu một kênh muốn khác biệt về mặt hình ảnh thì 3D là cách khác biệt rõ nhất, và nhà này có sẵn
three.js với R3F trong `fanpage-agent`. Mình vẫn giữ quyết định cho 20 video đầu, nhưng đây là
chỗ đáng xem lại khi định dạng đã ổn.

**Danh sách 20 repo không phải do mình chọn.** Có thể thiếu thứ quan trọng hơn mọi thứ trong đó,
ví dụ công cụ lấy mốc từng từ hay công cụ dựng phụ đề. Phần đó nằm ở
[03-ky-thuat-dung-video.md](03-ky-thuat-dung-video.md), không nằm trong ảnh.
