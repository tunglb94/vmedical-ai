# Case 2: video giải thích có cảnh 3D sống động

**Áp dụng cho:** kênh 1 (lừa đảo và sụp đổ doanh nghiệp, dạng tài liệu giải thích).
Luật chung, cách sinh tài sản và lệnh chạy giống Case 1 (`docs/CASE-1-MAT-CAT-NGANG.md`). File này chỉ ghi phần khác.

## 1. Nguồn và bài thử (22/11/2026)

Lấy mẫu từ video quảng cáo FishMap của MarineConnect (3 phút). Mã: `remotion/Explainer.tsx`, ảnh: `scripts/gen-explainer.ts`.
Thành phẩm thử: `out/explainer-test.mp4`, 15 giây, render mất 25 giây.

- **Cảnh ảnh thật + chú thích động:** Flux sinh ảnh nhìn từ trên xuống (prompt có `aerial top-down drone photo ... realistic`).
  Đường dòng chảy là `<path pathLength={1}>` vẽ dần bằng `strokeDashoffset` từ 1 về 0. Vạch chạy dọc đường là `strokeDasharray="0.03 0.09"`
  với offset giảm theo frame. Nhãn bật ra bằng spring. Phải xem ảnh trước để lấy toạ độ vật chính (biến `RX`, `RY`).
- **Khối nước 3D cắt ngang:** `BoxGeometry` dùng mảng 6 vật liệu, **nắp trên (vị trí 2) để ẩn**. Nếu không ẩn, nắp sẽ che mặt nước lõm.
  Thành hộp tô gradient theo độ sâu bằng shader. Mặt nước là `PlaneGeometry` 160x160 ô, lõm theo `exp(-r²)`, vân xoáy là
  `sin(góc*3 + r*5 - t)`. Mũi tên là `TubeGeometry` cong cộng một hình nón, cả cụm quay theo thời gian.
- Dạng này tốn công hơn dạng một bối cảnh: mỗi ý cần một cảnh riêng. Hợp với kênh 1 và kênh 3.

## 2. Bản 2: làm cho nước "sống" (người dùng chê bản 1 còn phẳng như 2D)

Bản 1 chỉ có lớp chú thích chuyển động trên ảnh tĩnh. Thứ làm video tham chiếu sống động là **bản thân nước chuyển động**:

- **Ảnh sông chạy qua shader dòng chảy** (`riverFrag` trong `Explainer.tsx`). Vận tốc lấy theo công thức dòng chảy quanh vật tròn,
  ảnh được lấy mẫu lệch theo vận tốc với hai pha đan nhau (kỹ thuật flow map), thêm gợn sáng tối và ánh lấp lánh bằng fbm.
  Chỉ áp lên điểm ảnh màu nước (`g - r` lớn) và bọt quanh đá, đá và bờ giữ nguyên.
- **Vật sống trong nước:** cá SVG quẫy đuôi trong vùng nước êm, vệt mũi tên chạy xuôi dòng.
- **Khối nước:** mặt trên có pháp tuyến tính từ nhiễu nên có phản sáng và gợn. Thành khối có vân ánh sáng (caustics) ở lớp trên,
  tia sáng, đường ranh tầng nước lượn sóng, hạt trôi lên (minh hoạ nước lạnh trồi lên).
- **Bẫy đã gặp:** `ThreeCanvas` chỉ vẽ khi đổi khung. Texture tải xong muộn thì khung đó ra đen. Cách sửa: khi texture sẵn sàng thì gọi
  `gl.render(scene, camera)` rồi mới `continueRender` (xem `RiverPlane`).
- Ánh lấp lánh dùng `vn()` ngưỡng cao sẽ ra ô vuông thô, phải dùng `fbm()`.
- Render 15 giây mất 62 giây (gấp hơn 2 lần bản 1 vì shader).

## 3. Luật riêng của dạng này

1. Mọi cảnh phải có vật **tự chuyển động** (nước chảy, cá bơi, hạt trôi), không chỉ có chú thích đè lên ảnh tĩnh.
2. Cảnh 3D và shader bắt buộc render bằng GPU. Kiểm lại bằng `python scripts/bench-render.py <Id>`: thấy CPU 100 % mà GPU dưới 5 % là đang vẽ bằng CPU.
3. Mỗi ý trong lời đọc là một cảnh riêng, nên ước công dựng theo số cảnh, không theo số phút.

## 4. Nhịp (sửa sau lời chê tập 1, 22/11/2026)

Tập 1 bản đầu bị chê "giọng tệ, nói chậm, chuyển cảnh chậm". Đo lại thì đúng:

| | Đối thủ | Tập 1 bản đầu | Luật |
|---|---|---|---|
| Tốc độ đọc | 153 tới 184 từ/phút | 123 từ/phút (giọng TikTok) | **160 tới 175 từ/phút** |
| Một cảnh đứng | 4,4 giây (LogicallyAnswered) | khoảng 12 giây | **tối đa 4,5 giây**, dùng `broll` trong beats.json |
| Nghỉ giữa đoạn | gần như không | 0,45 giây | 0,15 giây |

- Giọng: Kokoro tại máy (`scripts/tts-kokoro.py`), mặc định `bm_lewis` tốc 1.12. Không dùng relay TikTok cho kênh này.
- **Không sao chép giọng người thật** của kênh khác. Chép cách dẫn (trầm, điềm tĩnh, nhịp nhanh), không chép giọng.
