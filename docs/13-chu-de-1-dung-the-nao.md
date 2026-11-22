# Chủ đề 1: dựng "The Night Crossing" theo kiểu video mẫu

Kênh 2, chủ đề đã chốt: *I'm a Border Guard at a Crossing That Only Opens at Night. We Have Five Rules.*
Ghi ngày 22/11/2026.

## 1. Video mẫu làm gì mà nhiều tương tác

Video TikTok "Xây hầm tránh bom" (kênh Kẻ tự tạo): 56 giây, 45,3 nghìn tim, 646 bình luận, 13 nghìn lượt chia sẻ.
Mình đã xem 24 khung hình, cách nhau khoảng 2,3 giây:

| Đặc điểm | Video mẫu làm | Bài học |
|---|---|---|
| Bối cảnh | Một mặt cắt ngang cố định: nhà, bãi cỏ, lớp đất. Không đổi suốt video | Người xem nắm địa hình một lần rồi chỉ việc theo dõi cái mới |
| Nhân vật | Một người, nét đơn giản, dễ nhận ra | Nhân vật không cần đẹp, cần dễ nhận và nhất quán |
| Nhịp | Cứ 2 đến 3 giây lại có một thứ mới: hố, bê tông, vòm, cầu thang, cửa thép, ống thông gió, bộ lọc, giường | Màn hình không bao giờ đứng yên, mỗi câu thoại gắn với một thay đổi nhìn thấy được |
| Tiến độ | Thanh "NGÀY 1, Phóng xạ 100%" | Thanh đếm cho người xem lý do ở lại tới cuối |
| Chữ | Chữ to giữa màn hình, từng cụm 1 đến 3 từ, từ khoá tô vàng | Đọc được khi tắt tiếng |
| Kết | "Bạn sẽ mang món gì xuống hầm? Bình luận nhé" | Câu hỏi dễ trả lời kéo bình luận |

Rút ra điều quan trọng nhất: **video này rất rẻ để dựng.** Chỉ có một bối cảnh, một nhân vật và khoảng 15 món đồ
hiện ra lần lượt. Thứ làm nó hay là nhịp và ý tưởng, không phải số lượng tài sản.

## 2. Áp vào chủ đề 1

| Video mẫu | The Night Crossing |
|---|---|
| Nhà + lớp đất, mặt cắt ngang | Trạm gác + rào chắn + lớp đất có đường hầm bên dưới, mặt cắt ngang |
| Xây thêm từng món | Mỗi luật lộ ra một chi tiết mới trong cùng bối cảnh: đèn đỏ, chuông, cửa hầm, dấu chân |
| NGÀY 1, Phóng xạ 100% | NIGHT 1, RULES BROKEN 0/5 |
| Kết bằng câu hỏi | "Which rule would you break first?" |

Đường hầm dưới lòng đất là thứ mặt cắt ngang cho mà góc nhìn thường không có: người xem thấy cái nhân vật
chưa thấy. Đó là động cơ kinh dị rẻ nhất và mạnh nhất cho định dạng này.

## 3. Bài thử bối cảnh, 22/11/2026

Flux Schnell trên ComfyUI tại máy, 1344x768, khoảng 25 giây mỗi ảnh khi GPU rảnh.

| File | Kết quả |
|---|---|
| `assets/border-set/set_a_front.png` | Ra đúng chất vector phẳng, nhưng góc nhìn chính diện, không cắt ngang được |
| `assets/border-set/set_b_side.png` | Ra đúng mặt cắt ngang: trạm gác, hàng rào, lớp đất, đường hầm dưới đất |

So với bài đo đường C (file 11, mục 9), lần này **Flux theo được phong cách hoạt hình phẳng** khi prompt ghi
rõ "flat vector, strict side view, 2D side-scrolling game, cross-section cutaway". Lỗi còn lại: ảnh sinh ra
có chi tiết vô lý (đường nhựa nằm dưới lớp đất, rào chắn đặt sai chỗ). Vì vậy không dùng nguyên một ảnh làm
cả cảnh.

## 4. Cách dựng đề xuất

Bỏ ý dùng ảnh 2.5D có chiều sâu làm cảnh chính cho video này. Định dạng mặt cắt ngang cần các lớp 2D tách rời:

1. **Nền:** sinh riêng trời + rừng + mặt trăng (không có đồ vật), và riêng lớp đất.
2. **Đồ vật:** sinh từng món trên nền trơn, tách nền thành PNG trong suốt (trạm gác, rào chắn, đèn, chuông,
   cửa hầm, ống, xe). Máy chưa có `rembg`, cài miễn phí bằng pip.
3. **Nhân vật:** kiểu cắt giấy (cutout). Một bộ phận thân, đầu, tay, chân vẽ một lần, Remotion xoay khớp để
   đi, đứng, giơ đèn. Cách này giữ nhân vật giống hệt nhau suốt video, điều mà sinh ảnh từng cảnh không làm được.
4. **Dựng:** Remotion đặt lớp, cho đồ vật bật ra theo mốc lời đọc, máy quay trượt và zoom nhẹ theo nhân vật.
   Tất cả là 2D nên render nhanh hơn 3D.
5. **Chữ và thanh đếm:** Remotion, chữ to theo từng cụm, như video mẫu.

## 5. Độ dài

Video mẫu dài 56 giây. Kênh 2 dự kiến làm video dài, nhưng người dùng đã chốt "ít video, chất lượng cao". Đề xuất:

- Bản chính 8 tới 12 phút, đủ năm luật, một bối cảnh, ba đến bốn đêm.
- Cắt ra 3 Shorts, mỗi luật một Shorts dưới 60 giây, cùng bối cảnh và cùng nhân vật, dẫn về bản chính.

Bản dài 50 phút như kế hoạch cũ (file 05) cần rất nhiều bối cảnh. Nên để sau khi biết bản 10 phút giữ chân
người xem được tới đâu.

## 6. Việc tiếp theo, theo thứ tự

1. Viết kịch bản 10 phút: năm luật, mỗi luật một thay đổi trong bối cảnh, cứ 2 tới 3 giây có một thứ mới.
2. Sinh bộ tài sản tách lớp (mục 4), cài `rembg`.
3. Vẽ nhân vật cắt giấy và thử cho đi 5 giây trong Remotion.
4. Dựng 30 giây đầu để duyệt trước khi làm cả video.

## 7. Ràng buộc máy

GPU 16 GB dùng chung với subvideo và Ollama. Hôm nay lần sinh ảnh đầu bị kẹt vì VRAM đầy (15,7/16 GB).
Trước khi sinh ảnh hay render: tắt worker subvideo (comment `TSUB_VPS_URL` trong
`I:\subvideo\backend\.env.local`) và tắt Ollama.
