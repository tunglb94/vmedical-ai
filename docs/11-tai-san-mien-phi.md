# Tài sản 3D miễn phí hoàn toàn

Yêu cầu: không mua bối cảnh, không mua mô hình. Tận dụng máy đang có.

## 1. Máy đang có gì

Kiểm ngày 22/11/2026:

| Thứ | Trạng thái |
|---|---|
| GPU | NVIDIA RTX 5060 Ti, 16 GB VRAM |
| RAM | 34 GB |
| ComfyUI | 0.45.0, **đang chạy** ở `127.0.0.1:8188`, thư mục `I:\ComfyUI` |
| Model sinh ảnh | `flux1-schnell-Q4_K_S.gguf`, `qwen-image-2.1-turbo-Q5_K_M.gguf` |
| Node phụ | ComfyUI-GGUF |
| Chưa có | node độ sâu, node ảnh sang 3D, ControlNet, LoRA |

Nghĩa là máy sinh ảnh miễn phí không giới hạn ngay bây giờ. Phần thiếu là cách biến ảnh đó
thành không gian ba chiều, và tất cả phần thiếu đều cài miễn phí được.

## 2. Bốn đường dựng bối cảnh, không tốn đồng nào

Xếp theo công sức từ thấp lên cao. Dùng cả bốn, mỗi đường cho một loại cảnh.

### Đường A: hình học viết bằng mã, dán texture CC0

Đúng cách bài đo ở [10-quy-dinh-hinh-anh.md](10-quy-dinh-hinh-anh.md) mục 10 đã làm: hành lang
dựng từ hình hộp và mặt phẳng. Thêm texture thật thì nó hết trông như hình hộp.

Texture lấy ở [Poly Haven](https://polyhaven.com) và [ambientCG](https://ambientcg.com), cả hai
đều CC0, tải bao nhiêu cũng được, dùng thương mại được, không cần ghi nguồn.

Hợp với: hành lang, phòng, nhà kho, đường hầm, cầu thang, trạm gác. Tức là phần lớn bối cảnh
của kênh 2.

Chi phí: 0 đồng, và đã chứng minh chạy được.

### Đường B: panorama sinh tại máy, dán lên quả cầu

Sinh một ảnh toàn cảnh 360 độ bằng Flux hoặc Qwen ngay trên máy, dán vào mặt trong một quả cầu
trong three.js, đặt máy quay ở tâm. Máy xoay và đẩy nhẹ được, cho cảm giác đứng giữa không gian.

Hợp với: cảnh mở đầu, cảnh ngoài trời rộng, bầu trời, thành phố nhìn xa.

Giới hạn: không có thị sai thật, nên không đi sâu vào trong được. Dùng làm nền, không dùng làm
cảnh chính.

Chi phí: 0 đồng, vài chục giây GPU mỗi ảnh.

### Đường C: ảnh sinh tại máy + bản đồ độ sâu, dựng mặt phẳng dịch chuyển

Sinh ảnh, chạy qua node Depth Anything V2 để ra bản đồ độ sâu, rồi trong three.js dùng bản đồ đó
đẩy các điểm của một mặt phẳng lùi tới theo chiều sâu. Khi máy quay trượt ngang, lớp gần chạy
nhanh hơn lớp xa. Đây là thị sai thật, không phải phóng to.

Đây là cách rẻ nhất để biến mọi ảnh AI thành cảnh có chiều sâu, và nó giải đúng lời phàn nàn
"ảnh 2D zoom thì nhàm".

Hợp với: cảnh S2 trong bảng tỷ lệ, cảnh chuyển, cảnh không khí.

Cần cài thêm: node độ sâu trong ComfyUI Manager. Miễn phí.

### Đường D: ảnh sinh tại máy sang lưới 3D bằng TRELLIS 2

Một ảnh đạo cụ, ra một mô hình 3D có texture, xoay được, đặt vào cảnh được.

**Chọn TRELLIS 2, không chọn Hunyuan3D.** Lý do là giấy phép: TRELLIS 2 phát hành theo giấy phép
MIT, dùng thương mại thoải mái. Hunyuan3D 2.1 có giấy phép chặt hơn và theo một hướng dẫn thì
loại trừ EU và Anh, tức là rủi ro với video phát toàn cầu.

VRAM: các nguồn nói TRELLIS 2 cần tối thiểu 8 GB ở mức 512, và 16 GB trở lên cho mức đầy đủ 1024
kèm texture. Máy có 16 GB nên chạy được, có thể phải hạ xuống 512 nếu thiếu.

Cài qua ComfyUI Manager, tìm "TRELLIS", gói của visualbruno.

Hợp với: đạo cụ rời (đèn pin, bộ đàm, hộp, biển báo, ghế), không hợp với cả căn phòng.

Lưu ý: các con số VRAM ở trên lấy từ blog của bên thứ ba, không phải tài liệu gốc. Kiểm lại khi
cài.

## 3. Nhân vật, miễn phí

Ảnh AI không gắn xương được, nên nhân vật phải lấy từ thư viện mô hình đã gắn xương sẵn:

| Nguồn | Giấy phép | Có gì |
|---|---|---|
| [Quaternius](https://quaternius.com) | CC0 | nhân vật, động vật, và Universal Animation Library |
| [Kenney](https://kenney.nl/assets) | CC0 | nhân vật, đạo cụ, bộ dựng nhà theo khối |
| [Mixamo](https://www.mixamo.com) | miễn phí với tài khoản Adobe | khoảng 2.450 chuyển động cho người hai chân |

Kenney đã dùng trong nhà rồi: thư viện tiếng động của DCAmedia có 611 file Kenney CC0. Cùng một
nguồn, cùng giấy phép.

Cách làm: lấy nhân vật Quaternius hoặc Kenney, gắn chuyển động Mixamo, xuất GLB, nạp vào
Remotion đúng như bài đo đã làm.

## 4. Những thứ cần cài thêm, tất cả miễn phí

1. ComfyUI Manager, nếu chưa có.
2. Node độ sâu: Depth Anything V2 hoặc `comfyui_controlnet_aux`.
3. Node TRELLIS 2, gói visualbruno.
4. Tải sẵn về đĩa: 30 tới 50 texture CC0 từ Poly Haven và ambientCG, 5 HDRI, 3 nhân vật
   Quaternius, 20 đạo cụ Kenney, và toàn bộ chuyển động Mixamo sẽ dùng.

Điểm thứ 4 quan trọng: **tải hết về đĩa ngay từ đầu.** Mixamo bị mô tả là không còn được bảo
trì; nếu nó đóng cửa giữa chừng mà chưa tải thì mất cả thư viện chuyển động.

## 5. Đường nào cho cảnh nào

| Loại cảnh | Đường dùng |
|---|---|
| S1, cảnh 3D có nhân vật đi lại | A cho không gian, Kenney/Quaternius cho nhân vật và đạo cụ, D cho đạo cụ đặc biệt |
| S2, cảnh 2.5D | **C** |
| S3, clip AI | vẫn là công cụ trả tiền, xem mục 7 |
| S4, đồ hoạ số liệu | Remotion thuần, không cần tài sản |
| S5, tư liệu thật | ảnh công khai, không cần tài sản |

## 6. Cái giá thật của "miễn phí toàn bộ"

Không mất tiền thì mất thời gian và mất chất liệu. Ba điều phải nhận:

**Mô hình CC0 là phong cách hoá, không phải ảnh thật.** Kenney và Quaternius đều là mô hình ít
đa giác, màu phẳng. Chúng không giống người thật. Hai cách xử lý: hoặc nhận đó là phong cách của
kênh và giữ nhất quán, hoặc quay cảnh tối như bài đo đã làm, vì bóng tối xoá chi tiết và lúc đó
mô hình rẻ hay đắt nhìn gần như nhau.

**GPU chỉ có một.** Render Remotion và sinh ảnh ComfyUI tranh nhau cùng một card. Một video kênh
2 tốn khoảng một tiếng rưỡi render; trong lúc đó không sinh ảnh được. Phải xếp lịch: sinh toàn
bộ tài sản trước, render sau.

**Thời gian dựng thư viện không biến mất.** Mua thì vài đô và vài giờ lắp. Tự làm thì vài đô
tiết kiệm được và vài ngày làm. Với ba người đang đi làm thì vài ngày đó là thật.

## 7. Chỗ duy nhất vẫn phải trả tiền

Clip AI (loại cảnh S3). Veo và Kling không có bản chạy tại máy đủ tốt, và mô hình video chạy
local trên 16 GB VRAM cho ra chất lượng kém xa.

Hai cách giữ khoản này nhỏ:
- Mua theo gói tháng thay vì theo giây. Gói Gemini khoảng 20 USD một tháng rẻ hơn nhiều so với
  0,03 tới 0,40 USD mỗi giây khi dùng nhiều.
- Hoặc bỏ hẳn S3 và nâng tỷ lệ S1 lên. Nếu bỏ S3 thì toàn bộ dự án không tốn đồng nào cho hình
  ảnh. Đổi lại là mất những cảnh hành động mà 3D ít đa giác không diễn nổi.

Khuyến nghị: làm 5 video đầu **không dùng S3**, để biết thật sự thiếu nó đến mức nào trước khi
trả tiền.

## 8. Tự phản biện

**Mình chưa chạy thử đường C và đường D.** Đường A đã có bài đo thật. Đường B, C, D mới là kế
hoạch. Đường C là đường mình đặt nhiều kỳ vọng nhất, và nó phụ thuộc vào một node chưa cài, trên
một máy chưa thử. Có thể hỏng vì bản đồ độ sâu không đủ mịn, cho ra mép răng cưa khi máy di
chuyển.

**TRELLIS 2 có thể không chạy nổi ở mức đầy đủ trên 16 GB.** Các nguồn nói 16 GB là mức khuyến
nghị, không phải mức chắc chắn, và tất cả đều là blog chứ không phải tài liệu gốc.

**Mình đang chuyển chi phí từ tiền sang giờ, và giờ của ba người đi làm đắt hơn vài chục đô.**
Nếu sau một tuần dựng thư viện mà vẫn chưa xong, thì mua một bộ bối cảnh vài đô là quyết định
đúng, không phải thất bại.

## 9. Bài đo đường C, 22/11/2026

Ảnh: hành lang bệnh viện tối có sương, sinh bằng Flux Schnell trên ComfyUI tại máy qua hàm có sẵn
`generateFluxImage()` (`scripts/gen-scene.ts`). Độ sâu: Depth Anything V2 Small. Dựng: `remotion/Test25D.tsx`,
lưới 320 ô, độ dịch 0,8, bản đồ độ sâu làm mờ, máy trượt ngang ±0,22. 1920x1080, 6 giây.

| Chỉ số | Giá trị |
|---|---|
| Thời gian render | 44 giây cho 180 khung, 0,24 giây một khung |
| Thị sai | có thật: cửa gần trôi nhanh, cửa cuối hành lang gần như đứng yên |
| Mép răng cưa | không thấy ở cảnh này |

Kết luận: **đường C dùng được cho cảnh không khí kiểu hành lang, rừng, phòng trống.** Hai lần thử
trước có răng cưa vì ảnh có người rõ nét ở tiền cảnh và máy chạy xa (±0,55). Giữ máy trong khoảng
±0,22 và làm mờ bản đồ độ sâu là đủ sạch.

Chưa đạt: ảnh ra hơi giống ảnh thật, chưa ra chất hoạt hình 2D có viền nét như prompt yêu cầu.
Flux Schnell bản nén Q4 theo prompt phong cách kém. Việc tiếp theo là thử Qwen-Image 2.1 đang có
trên máy, hoặc thêm một LoRA phong cách hoạt hình, trước khi chốt phong cách kênh 2.
