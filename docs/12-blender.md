# Có nên nối Blender vào pipeline

Hai câu hỏi: nhân vật là hoạt hình 2D chứ không phải người thật, thì cách làm đổi thế nào; và
Blender có cho ra video chất lượng hơn không.

Blender **chưa cài trên máy**. Bản hiện tại là 5.2 LTS, ra tháng 7/2026. Miễn phí, GPL, dùng
thương mại không giới hạn.

## 1. Nhân vật 2D đổi bài toán theo hướng tốt

Ở [11-tai-san-mien-phi.md](11-tai-san-mien-phi.md) mục 6 mình coi việc mô hình CC0 nhìn không
giống người thật là một cái giá phải trả. Với nhân vật hoạt hình 2D thì nó không còn là cái giá,
nó là đích đến. Quaternius và Kenney đều là mô hình ít đa giác màu phẳng, tức là đã nằm sẵn ở
phong cách cần tới.

Ba đường làm nhân vật 2D chuyển động, cả ba miễn phí:

| Đường | Cách làm | Được gì | Mất gì |
|---|---|---|---|
| **A. Mô hình 3D ít đa giác, tô kiểu hoạt hình** | mô hình Quaternius hoặc Kenney, gắn chuyển động Mixamo, tô bằng toon shader và viền nét | nhìn như hoạt hình 2D nhưng đi, quay người, cử động thật; không cần ai biết vẽ | phải có toon shader và line art tử tế |
| **B. Con rối cắt lớp, điều khiển bằng mã** | sinh hình nhân vật trong ComfyUI, cắt thành đầu, thân, tay trên, tay dưới, chân; xếp thành lớp ảnh trong Remotion rồi xoay từng lớp theo `useCurrentFrame()` | render nhanh nhất, kiểm soát tuyệt đối, dùng lại vô hạn | chỉ quay được vài góc, nhìn ra là con rối |
| **C. Grease Pencil trong Blender** | vẽ 2D thật trong không gian 3D | chất lượng cao nhất | cần một người biết vẽ và biết làm hoạt hình; ba người đang đi làm không kham nổi nhịp một video mỗi tuần |

Chọn **A làm chính** cho kênh 2, **B làm phụ** cho các nhân vật minh hoạ đơn giản ở kênh 1.
Bỏ C.

Và đường A chính là chỗ Blender có lý do tồn tại.

## 2. Blender hơn three.js trong Remotion ở đâu

Năm chỗ, xếp theo mức quan trọng với ba kênh này:

1. **Tô kiểu hoạt hình đúng cách.** Kỹ thuật chuẩn là nút Shader to RGB đưa ánh sáng thành dải
   màu phẳng, rồi cho qua ColorRamp với vài mốc cứng. three.js có `MeshToonMaterial` nhưng thô
   hơn hẳn và không điều khiển được số dải màu. Lưu ý kỹ thuật: Shader to RGB chỉ chạy trong
   EEVEE, không chạy trong Cycles. Tức là nhu cầu tô hoạt hình tự nó đẩy về phía EEVEE, mà EEVEE
   cũng là engine nhanh. Hai yêu cầu không mâu thuẫn nhau.
2. **Viền nét tự động.** Blender có Line Art modifier sinh đường viền quanh vật thể. Đây là thứ
   phân biệt "mô hình 3D tô phẳng" với "nhân vật hoạt hình 2D". three.js không có thứ tương
   đương dùng được ngay.
3. **Ánh sáng thật.** Bóng đổ mềm, ánh sáng thể tích đi xuyên sương, che khuất môi trường, loá
   sáng. Với hành lang tối của kênh 2 thì đây chính là cái nhìn muốn có, và bài đo ở file 10 cho
   thấy three.js chỉ dựng được ánh sáng phẳng.
4. **Nhận tài sản miễn phí dễ.** FBX từ Mixamo, GLB từ Quaternius, add-on Poly Haven tải texture
   và HDRI thẳng vào trong Blender. Không phải viết mã nạp.
5. **Tự động hoá bằng Python.** Blender chạy không giao diện và điều khiển hoàn toàn bằng
   Python, nên sinh cảnh từ `plan.json` được, đúng kiểu pipeline nhà này đang làm.

## 3. Blender thua ở đâu

1. **Chậm hơn.** Bài đo ở file 10 cho three.js trong Remotion 0,15 giây một khung ở 1080p. Với
   EEVEE, điểm dữ liệu cụ thể duy nhất tìm được là một người dùng báo 308 khung hết 190,1 giây
   với một tiến trình, còn 93,9 giây với ba tiến trình, cũng ở 1080p. Tức khoảng 0,62 và 0,30
   giây một khung. Đây là số của một người tự đo, không phải bài đo chuẩn.

   Suy ra cho phần S1 của kênh 2, 40.500 khung:

   | Cách | Giây mỗi khung | Thời gian |
   |---|---|---|
   | three.js trong Remotion (đã đo tại máy) | 0,15 | 1 giờ 41 phút |
   | Blender EEVEE, ba tiến trình (số của người khác) | 0,30 | 3 giờ 23 phút |
   | Blender EEVEE, một tiến trình (số của người khác) | 0,62 | 7 giờ |

   Cycles thì khỏi tính: nó đo bằng phút mỗi khung, nên 40.500 khung là hàng tuần.

2. **Thêm một mắt xích vào dây chuyền.** Blender xuất dãy PNG, rồi mới ghép. Remotion thì khung
   hình đã nằm sẵn trong bản dựng cùng với tiếng.

3. **Ba người phải học thêm một phần mềm**, hoặc một người ôm hết phần Blender và thành nút cổ
   chai.

4. **Một cảnh báo kỹ thuật phải kiểm trước.** Một nhà cung cấp dịch vụ render nói EEVEE phụ
   thuộc nhiều vào ngữ cảnh GPU và trạng thái viewport, khiến render phân tán không ổn định.
   Chạy không giao diện cũng nằm trong vùng rủi ro đó. Phải thử một dải khung ngắn trước khi
   giao cả video cho nó.

## 4. Kết luận

**Có, Blender cho ra video chất lượng hơn, và khoảng cách nằm đúng ở chỗ cần nhất: viền nét,
dải màu phẳng, và ánh sáng xuyên sương.** Ba thứ đó là khác biệt giữa "cảnh 3D rẻ tiền" và
"hoạt hình nhìn được".

Nhưng không thay Remotion. Chia việc:

| Loại cảnh | Dựng bằng |
|---|---|
| S1, cảnh có nhân vật và bối cảnh | **Blender EEVEE**, xuất dãy PNG, coi như thước phim |
| S2, cảnh 2.5D tách lớp | Remotion |
| S4, đồ hoạ số liệu, chữ, nhãn | Remotion |
| S7, cảnh chuyển | Remotion hoặc FFmpeg |
| Ghép cuối, trộn tiếng | FFmpeg |

Blender làm thứ Remotion làm dở; Remotion làm thứ Blender làm dở. Không chồng chéo.

Giá phải trả: render phần 3D lâu gấp hai tới bốn lần, từ một tiếng rưỡi lên ba tới bảy tiếng cho
một video kênh 2. Vẫn chạy nền qua một buổi được, chưa tới mức phải chạy nhiều ngày.

## 5. Thứ tự việc

1. **Trước hết làm đường C** của file 11: ảnh sinh tại máy cộng bản đồ độ sâu thành mặt phẳng
   dịch chuyển, render 6 giây, xem có răng cưa khi máy trượt ngang không. Đường C không liên
   quan Blender và nó quyết định toàn bộ loại cảnh S2, chiếm 30% thời lượng kênh 2.
2. Sau đó cài Blender 5.2 LTS và dựng lại **đúng cảnh hành lang của bài đo file 10**, lần này
   bằng EEVEE với toon shader và Line Art, một nhân vật Quaternius gắn chuyển động Mixamo.
3. Bấm giờ, xuất ảnh lưới, đặt cạnh bản three.js. Nhìn hai bản cạnh nhau rồi quyết, đừng quyết
   bằng bảng so sánh.
4. Nếu Blender thắng rõ: viết một script Python sinh cảnh từ `plan.json` và chạy không giao
   diện. Nếu không rõ: giữ three.js và tiết kiệm một mắt xích.

## 6. Tự phản biện

**Số liệu tốc độ EEVEE là của một người lạ trên diễn đàn.** Mình lấy nó làm cơ sở cho cả bảng so
sánh ở mục 3. Con số thật trên RTX 5060 Ti có thể nhanh hơn nhiều hoặc chậm hơn nhiều, và cho
tới khi chạy bước 2 ở mục 5 thì kết luận "gấp hai tới bốn lần" chỉ là ước lượng.

**Mình chưa tìm được nguồn nào nói về việc dùng rig Mixamo với toon shader trong Blender.** Cả
hai đều phổ biến, nhưng mình chưa xác nhận được chúng ghép vào nhau trơn tru. Đây là rủi ro của
đường A ở mục 1.

**Đây là lần thứ ba mình đổi ý về phần 3D trong hai ngày.** File 09 bỏ 3D, file 10 nhận 3D làm
xương sống kênh 2, file này thêm Blender vào. Mỗi lần đều có lý do mới và đúng, nhưng xu hướng
chung là dây chuyền ngày càng phức tạp. Nếu bước 3 ở mục 5 không cho thấy khác biệt rõ bằng mắt
thì nên dừng lại ở three.js, vì thứ chưa ai đo là **thời gian ba người học Blender**, và nó có
thể lớn hơn toàn bộ phần chất lượng thu được.
