# Quy định hình ảnh: cảnh, nhân vật, đạo cụ, chuyển động

File này tồn tại vì một câu đúng: ảnh 2D tĩnh cộng phóng chậm thì nhàm. Nó còn là thứ chính sách
YouTube gọi thẳng tên, "image slideshows, templated storylines, or scrolling text with minimal or
no narrative". Nên đây vừa là chuyện hay dở vừa là chuyện sống còn của kênh.

## 1. Ràng buộc thật không phải chất lượng, mà là số cảnh mỗi tuần

Trước khi bàn đẹp xấu, làm phép tính đã.

| Kênh | Thời lượng | Độ dài cảnh trung bình | Số cảnh một video |
|---|---|---|---|
| 1, tài liệu lừa đảo | 20 phút | 5 giây | **240** |
| 2, truyện kinh dị | 50 phút | 8 giây | **375** |
| 3, so sánh công cụ | 16 phút | 6 giây | **160** |

Mỗi tuần mỗi kênh một video. Không ai vẽ tay được 375 cảnh một tuần, và cũng không ai sinh được
375 ảnh AI nhất quán một tuần. Đây mới là bài toán, không phải chuyện ảnh đẹp hay xấu.

Chỉ có hai lối ra:
- **Chấp nhận cảnh dài và tĩnh.** Đó là cách các kênh kinh dị hiện tại đang làm, và cũng là cái
  bạn vừa nói là nhàm.
- **Dựng cảnh một lần rồi quay lại nhiều lần từ góc khác.** Một bối cảnh 3D cho ra bao nhiêu
  cảnh cũng được, chi phí mỗi cảnh thêm bằng không. Đây là lối ra duy nhất vừa có chuyển động
  thật vừa đủ số lượng.

Vì vậy mình đảo lại kết luận ở [09-bo-cong-cu.md](09-bo-cong-cu.md) mục 6, nơi mình bỏ nhóm 3D.
Lúc đó mình chấm 3D theo tiêu chí "có cần thiết không". Tiêu chí đúng phải là "có cách nào khác
ra 375 cảnh một tuần không", và câu trả lời là không.

## 2. Nguyên tắc nền

**Một cảnh phải có ít nhất hai lớp chuyển động.** Máy quay di chuyển là một lớp. Thứ gì đó bên
trong khung di chuyển là lớp thứ hai: nhân vật, khói, nước, đèn nhấp nháy, lá bay, con trỏ, một
con số đang chạy. Chỉ có một lớp thì người xem đọc ra ngay là ảnh tĩnh.

Đây là quy định quan trọng nhất trong file. Mọi quy định còn lại chỉ là cách thực hiện nó.

## 3. Bảy loại cảnh chuẩn

Ba người phải gọi tên cảnh giống nhau thì mới dựng chung thư viện được.

| Mã | Tên | Dùng khi nào | Dài | Dựng bằng |
|---|---|---|---|---|
| **S1** | Cảnh 3D dựng sẵn | có nhân vật, có hành động, có đạo cụ, máy đi xuyên không gian | 5 tới 15 giây | Remotion + React Three Fiber |
| **S2** | Cảnh 2.5D tách lớp | một ảnh tách thành 3 lớp theo độ sâu, máy đẩy vào, lớp trước chạy nhanh hơn lớp sau | 4 tới 10 giây | Remotion, ảnh + bản đồ độ sâu |
| **S3** | Clip AI | cao trào, cần hành động thật mà 3D không làm nổi | 4 tới 8 giây | Veo hoặc Kling, image-to-video |
| **S4** | Đồ hoạ số liệu | dòng tiền, dòng thời gian, biểu đồ, sơ đồ quan hệ | 6 tới 15 giây | Remotion |
| **S5** | Tư liệu thật | ảnh báo, hồ sơ toà, ảnh chụp màn hình, bản đồ | 3 tới 8 giây | Remotion, pan + vùng tô sáng |
| **S6** | Quay màn hình | kênh 3 | 5 tới 20 giây | OBS, ghép bằng FFmpeg |
| **S7** | Cảnh chuyển | nối hai địa điểm, hai mốc thời gian | 0,4 tới 1,2 giây | Remotion hoặc FFmpeg |

## 4. Mười quy định cứng

1. **Không cảnh nào quá 8 giây mà không đổi gì.** Quá 8 giây thì phải có một thứ mới xuất hiện,
   một lớp mới hiện ra, hoặc máy đổi hướng.
2. **Mỗi cảnh hai lớp chuyển động.** Mục 2.
3. **Chỉ năm động tác máy:** đẩy vào, lùi ra, lia ngang, trượt ngang theo chủ thể, hạ hoặc nâng.
   Không rung tay ngẫu nhiên, không xoay tròn. Năm động tác này viết thành năm hàm dùng chung,
   không ai tự chế thêm.
4. **Tốc độ máy không đổi trong một cảnh**, và luôn có gia tốc vào ra ở hai đầu. Máy chạy đều
   tắp từ khung đầu tới khung cuối là dấu hiệu của đồ hoạ máy sinh.
5. **Clip AI tối đa 25% thời lượng.** Vừa vì tiền vừa vì chính sách cấm "ghép clip AI rời rạc".
6. **Nhân vật khoá bằng bộ ảnh tham chiếu.** Mỗi nhân vật một trang: mặt chính diện, nghiêng,
   toàn thân, bảng màu quần áo. Mọi cảnh sinh ra đều phải tham chiếu trang đó. Đổi nhân vật giữa
   video là lỗi nặng nhất người xem nhận ra.
7. **Mỗi lần đổi địa điểm phải có cảnh chuyển S7.** Cắt thẳng từ phòng này sang rừng kia làm
   người xem mất mạch.
8. **Bảng màu khoá theo kênh**, tối đa năm màu, viết sẵn thành hằng số trong mã. Không ai chọn
   màu tại chỗ.
9. **Trong Remotion, mọi chuyển động phải lái bằng `useCurrentFrame()`.** Cấm dùng `useFrame()`
   của React Three Fiber. Lý do kỹ thuật: Remotion dựng lại từng khung như một lần render React,
   nên bất cứ chuyển động nào chạy theo đồng hồ thật sẽ ra kết quả khác nhau mỗi lần render.
   Đây là lỗi làm hỏng cả bản dựng mà không báo lỗi gì.
10. **Mỗi video dùng lại ít nhất 70% tài sản của video trước.** Nếu một video cần nhiều hơn 30%
    tài sản mới thì chủ đề đó quá xa định dạng, đổi chủ đề.

## 5. Tỷ lệ loại cảnh theo kênh

| Kênh | S1 3D | S2 2.5D | S3 clip AI | S4 đồ hoạ | S5 tư liệu | S6 màn hình |
|---|---|---|---|---|---|---|
| 1, tài liệu lừa đảo | 15% | 20% | 10% | **35%** | 20% | 0% |
| 2, truyện kinh dị | **45%** | 30% | 20% | 0% | 5% | 0% |
| 3, so sánh công cụ | 5% | 5% | 5% | 25% | 0% | **60%** |

Kênh 1 không cần nhân vật diễn xuất. Nó cần hồ sơ, dòng tiền, toà nhà, mốc thời gian. Lời phàn
nàn về nhàm chán ở kênh này giải bằng đồ hoạ số liệu chạy theo lời đọc, không bằng 3D.

Kênh 2 là chỗ bài toán nằm, và là chỗ 3D trả lời.

Kênh 3 không có vấn đề: bản ghi màn hình tự nó đã chuyển động.

## 6. Làm nhân vật chuyển động, ba đường

### Đường A, 3D dựng sẵn

Mua hoặc tải bối cảnh và nhân vật, gắn chuyển động có sẵn, rồi cho máy quay đi trong đó.

Nguồn chuyển động nhân vật: [Mixamo](https://www.mixamo.com) vẫn miễn phí với tài khoản Adobe,
khoảng 2.450 chuyển động, chỉ cho nhân vật hai chân. Một nguồn mô tả nó là không còn được bảo
trì và thỉnh thoảng hỏng, nên chuẩn bị sẵn đường lui: thư viện Universal Animation của
Quaternius theo giấy phép CC0, hoặc Mesh2Motion là bản mã nguồn mở thay Mixamo và làm được cả
động vật bốn chân.

Nguồn bối cảnh và đạo cụ: mua sẵn trên Sketchfab, hoặc lấy CC0 trên Poly Haven. **Đừng tự dựng
mô hình.** Dựng một căn phòng cho đẹp mất vài ngày; mua mất vài đô.

Chi phí: cao ở đầu, gần bằng không về sau. Một bối cảnh dựng xong quay được vô hạn cảnh.

Mẹo quan trọng riêng cho kênh 2: **truyện kinh dị diễn ra trong bóng tối, và bóng tối giấu hết
khuyết điểm của 3D rẻ tiền.** Một hành lang mẫu thắp bằng một vệt đèn pin nhìn rất khá; đúng
hành lang đó dưới ánh sáng ban ngày nhìn như game năm 2005. Chọn bối cảnh tối không phải vì hợp
thể loại mà vì nó cho phép dùng tài sản rẻ.

### Đường B, 2.5D tách lớp

Một ảnh AI, tách thành ba lớp theo độ sâu, cho lớp trước chạy nhanh hơn lớp sau khi máy di
chuyển. Thêm một lớp sương hoặc mưa lặp lên trên.

Chi phí gần bằng không, dựng nhanh, và nhìn hơn hẳn phóng chậm phẳng. Nhưng nhân vật trong đó
không diễn được, chỉ đứng yên trong không gian có chiều sâu.

Dùng cho cảnh không khí và cảnh chuyển, không dùng cho cảnh có hành động.

### Đường C, clip AI

Sinh ảnh nhân vật đã khoá, rồi cho công cụ image-to-video làm 4 tới 8 giây chuyển động. Đây là
đường duy nhất cho ra diễn xuất thật.

Chi phí là lý do nó bị giới hạn 25%. Veo 3.1 được niêm yết khoảng 0,03 tới 0,40 USD một giây,
hoặc đi kèm gói Gemini khoảng 20 USD một tháng. Kling rẻ hơn và cho clip dài hơn. Tính thử cho
kênh 2: 20% của 50 phút là 600 giây. Ở mức 0,05 USD một giây là 30 USD một video, 120 USD một
tháng. Ở mức 0,40 USD là 240 USD một video, không trả nổi. **Nên mua theo gói tháng, đừng mua
theo giây**, và đo lại sau video đầu.

### Chọn gì cho kênh nào

| Kênh | Đường chính | Đường phụ |
|---|---|---|
| 1 | S4 đồ hoạ số liệu | B cho cảnh không khí, C cho hai ba khoảnh khắc tái dựng |
| 2 | **A, 3D dựng sẵn** | B cho cảnh chuyển, C cho cao trào |
| 3 | S6 quay màn hình | S4 cho bảng tổng kết |

## 7. Thư viện tài sản, dựng một lần

Mỗi kênh một thư mục tài sản, dựng trước khi quay video đầu tiên. Đây là việc của tuần 2 và 3
trong [05-ke-hoach-90-ngay.md](05-ke-hoach-90-ngay.md).

**Kênh 2 cần tối thiểu:**
- 6 bối cảnh 3D: một hành lang, một căn phòng, một con đường đêm, một khu rừng, một nơi làm việc
  (đồn biên phòng, trạm gác, nhà kho), một không gian ngoài trời rộng.
- 3 nhân vật gắn xương: người kể (ít khi thấy mặt), một người khác, một hình dáng đe doạ.
- 20 đạo cụ: đèn pin, bộ đàm, xe, cửa, bàn ghế, biển báo, giấy tờ.
- 8 lớp không khí lặp: sương, mưa, bụi, tàn lửa, nhiễu, đèn nhấp nháy, bóng cây, hơi thở.

**Kênh 1 cần tối thiểu:**
- 1 bộ mẫu biểu đồ: cột, đường, dòng tiền, mạng quan hệ, dòng thời gian, bản đồ.
- 1 bộ khung tư liệu: khung ảnh báo, khung hồ sơ có vùng tô sáng, khung ảnh chụp màn hình.
- 3 bối cảnh 3D đơn giản: một toà cao ốc, một phòng họp, một kho hàng.

**Kênh 3 cần tối thiểu:**
- 1 bộ khung chia ô: hai ô, ba ô, bốn ô, kèm nhãn.
- 1 bộ chỉ dẫn: mũi tên, vòng tròn nhấn, khung phóng to, con trỏ phóng đại.

## 8. Kiểm trước khi dựng từng video

- [ ] Kịch bản đã chia thành danh sách cảnh, mỗi cảnh ghi mã S1 tới S7
- [ ] Tỷ lệ loại cảnh khớp bảng mục 5, lệch không quá 10%
- [ ] Không cảnh nào quá 8 giây mà không có gì đổi
- [ ] Mọi cảnh có đủ hai lớp chuyển động
- [ ] Clip AI dưới 25% thời lượng
- [ ] Nhân vật dùng đúng bộ ảnh tham chiếu đã khoá
- [ ] Mỗi lần đổi địa điểm có cảnh chuyển
- [ ] Tài sản mới dưới 30% tổng tài sản dùng trong video
- [ ] Không có `useFrame()` trong mã Remotion
- [ ] Bảng màu đúng hằng số của kênh

## 9. Tự phản biện

**Mình vừa đảo kết luận của chính mình về 3D trong cùng một ngày.** File 09 bỏ nhóm three.js vì
"2D đủ và nhanh hơn". File này nhận 3D làm xương sống của kênh 2. Lý do đảo là một ràng buộc
mình chưa tính lúc đó: 375 cảnh một tuần. Nhưng cần nói thẳng rằng đảo chiều nhanh như vậy là
dấu hiệu bản đầu chưa tính đủ, không phải dấu hiệu bản sau đã đúng.

**Chi phí dựng thư viện 3D là thật và mình chưa đo được.** Sáu bối cảnh, ba nhân vật gắn xương,
hai mươi đạo cụ. Nếu mua sẵn thì là tiền và vài ngày lắp ráp. Nếu tự dựng thì là vài tuần. Mình
không có số giờ thật cho việc này, và nếu nó tốn ba tuần thì toàn bộ lịch ở file 05 phải lùi.

**Thời gian render: đã đo, xem mục 10.** Câu này trước đây là chỗ mơ hồ lớn nhất của file.

**Thị trường chưa đòi hỏi mức này.** Lighthouse Horror dùng phần lớn tranh tĩnh với chuyển động
chậm và vẫn có median 112.000, gần đây 231.000, đang lên. Nghĩa là "nhàm" vẫn bán được. Toàn bộ
file này là một cược vào việc khác biệt bằng chuyển động sẽ thắng, chứ không phải một yêu cầu
đã được thị trường chứng minh. Cược đó có thể sai, và nếu sai thì cái mất là mấy tuần dựng thư
viện.

**Mixamo có thể hỏng giữa chừng.** Một nguồn mô tả nó không còn được bảo trì. Nếu nó đóng cửa
thì phải chuyển sang Quaternius hoặc Mesh2Motion, và các chuyển động phải gắn lại lên xương.
Giảm rủi ro bằng cách tải về toàn bộ chuyển động cần dùng ngay từ đầu, đừng gọi trực tuyến từng
lần.

**Giấy phép tài sản mua về phải đọc.** Một nguồn nhắc rằng công cụ miễn phí không đồng nghĩa
được phân phối lại thứ nó tạo ra. Mô hình trên Sketchfab mỗi cái một giấy phép khác nhau, và
video kiếm tiền là dùng thương mại.

## 10. Bài đo thật, 22/11/2026

Dựng một cảnh S1 đúng quy định và bấm giờ. Mã ở `I:\DCA\fanpage-agent\remotion\Test3DScene.tsx`,
bản dựng ở `data/renders/test3d/s1b.mp4`.

Cảnh: hành lang tối 14 khoang có đèn tường, một nhân vật gắn xương đi về phía máy, đèn nhấp
nháy theo hai tần số, sương mù theo chiều sâu, máy đẩy vào có gia tốc vào ra. Đủ hai lớp chuyển
động theo mục 2.

| Chỉ số | Giá trị |
|---|---|
| Độ phân giải | 1920x1080, 30 hình/giây |
| Thời lượng | 8 giây, 240 khung |
| Lần render đầu (gồm đóng gói bundle) | 74 giây |
| Lần render thứ hai | **36 giây** |
| Tốc độ ổn định | 6,7 khung mỗi giây, ở `--concurrency=4` |
| Dung lượng | 2,8 MB |

Suy ra cho video thật, lấy 0,15 giây một khung:

| Kênh | Thời lượng | Số khung S1 theo tỷ lệ mục 5 | Thời gian render phần 3D |
|---|---|---|---|
| 2, kinh dị | 50 phút | 45% của 90.000 = 40.500 | **1 giờ 41 phút** |
| 1, tài liệu | 20 phút | 15% của 36.000 = 5.400 | 13 phút |
| 3, so sánh | 16 phút | 5% của 28.800 = 1.440 | 4 phút |

**Tỷ lệ 45% S1 ở mục 5 giữ được.** Một video kênh 2 tốn khoảng một tiếng rưỡi render phần 3D,
chạy nền trong lúc làm việc khác, không phải chạy qua đêm.

Bốn điều bài đo này xác nhận được:
- `@remotion/three` chạy, nạp được file GLB có xương và chuyển động.
- Đặt `mixer.setTime(frame / fps)` cho ra tư thế giống hệt nhau giữa các lần render. Đây là cách
  đúng để tuân quy định số 9; dùng `useFrame()` sẽ cho kết quả khác nhau mỗi lần.
- Máy quay phải đặt lại vị trí trong từng khung. Prop `camera` của `ThreeCanvas` chỉ là vị trí
  ban đầu, đặt một lần rồi thôi.
- Đèn trong three.js từ bản r155 dùng đơn vị vật lý. Bản render đầu tiên tối đen vì mình đặt
  `intensity={1.6}`; phải lên khoảng 26 mới nhìn ra cảnh. Ai dựng cảnh mới nên bắt đầu từ con số
  đó thay vì mò.

Ba điều bài đo này **chưa** trả lời:
- Cảnh mẫu là hành lang dựng bằng hình hộp, không có mô hình mua sẵn nhiều đa giác, không có
  phản chiếu. Cảnh thật sẽ chậm hơn, chưa biết chậm bao nhiêu.
- Chưa thử mức `--concurrency` cao hơn 4. Máy có thể chạy nhanh hơn.
- Nhân vật trong bài đo là file mẫu của three.js, chỉ dùng để đo. Không được đưa vào video thật
  trước khi đọc giấy phép của nó.
