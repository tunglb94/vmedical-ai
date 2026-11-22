# Thumbnail và tiêu đề: nghiên cứu đối thủ và công thức từng kênh

Ngày 22/11/2026. Dữ liệu: 40 video dài gần nhất của 10 kênh đối thủ (387 video, bỏ Shorts), xếp theo **bội số so với
trung vị của chính kênh đó** (skill `yt-viral`). Sau đó xem thumbnail thật của 6 video vượt trội nhất mỗi ngách và
2 video kém nhất mỗi ngách để đối chiếu. Tiêu đề được soát bằng skill `yt-package` (`title.py`).

## 1. Video vượt trội theo ngách

| Ngách | Video | Bội số | Kênh |
|---|---|---|---|
| Kinh dị | I Clean out Dead People's Houses. These are my SCARIEST Stories. | 2,6x | LighthouseHorror |
| Kinh dị | I Work at the Hoover Dam. We have 6 STRANGE Rules. | 2,1x | LighthouseHorror |
| Kinh dị | I Work in a Fire Lookout. There are 4 STRANGE Rules. | 2,1x | LighthouseHorror |
| Lừa đảo, kinh doanh | The Secret Chinese Company That Owns Everything | 13,6x | MagnatesMedia |
| Lừa đảo, kinh doanh | Rockefeller: The World's First Billionaire | 8,8x | MagnatesMedia |
| Lừa đảo, kinh doanh | $1 Billion To Forgotten: How Dollar Shave Club Lost Everything | 6,6x | LogicallyAnswered |
| Công cụ AI | GPT-6 Astra: 20 Real Examples From Useful to Almost Impossible | 11,5x | aiadvantage |
| Công cụ AI | How ChatGPT Dots Can Change Your Life in 4 Minutes | 5,8x | aiadvantage |
| Công cụ AI | GPT 6 Astra is a freak | 4,2x | theAIsearch |

Kém nhất để đối chiếu: "I got a Job Burying Monsters" (0,08x, cùng kênh Lighthouse), "From First to Replaceable, The Fall
of Trello" (0,12x), "huge AI news" của theAIsearch (0,12x và 0,29x).

## 2. Công thức rút ra

### Kinh dị (kênh 2): khuôn Lighthouse Horror

- Nửa trái nền đen, chữ trắng in hoa font đặc hẹp (Impact): **nghề + một nơi có thật, ai cũng hình dung được**.
- Dưới nó là chữ đỏ: **"WE HAVE N STRANGE RULES"** hoặc "THESE ARE MY SCARIEST STORIES".
- Nửa phải là cảnh tối, tranh vẽ gần ảnh thật, có **một nguồn sáng đỏ hoặc xanh độc** và một chi tiết sai (bóng người, xúc tu).
- Thumbnail **lặp gần nguyên tiêu đề**, 8 tới 13 chữ. Đây là ngoại lệ so với luật chung "không lặp, tối đa 3 chữ". 6/6 video vượt trội làm vậy.
- **Khuôn không phải thứ quyết định.** Video tệ nhất của Lighthouse (0,08x) dùng y hệt khuôn. Khác biệt nằm ở nơi chốn: Hoover Dam,
  trạm xăng, chòi canh lửa là nơi có thật. "Chôn quái vật" là giả tưởng và thất bại. Trạm biên giới là nơi có thật, nên hợp.

### Lừa đảo và sụp đổ doanh nghiệp (kênh 1): khuôn MagnatesMedia

- **Một nhân vật trung tâm** chiếm giữa khung: linh vật thương hiệu hoặc chân dung tranh vẽ, **nét mặt gian**, mắt phát sáng.
- Màu bão hoà mạnh: nền đỏ lửa, tiền xanh chất đống, hoặc cờ.
- **0 tới 2 chữ**, rất to ("DARK TRUTH", "GONE").
- Kém nhất là ảnh chụp giao diện phẳng (Trello) và ảnh thật nhạt màu: không có mặt, không có cảm xúc.
- Không vẽ chân dung người thật đang bị cáo buộc. Dùng linh vật hoặc ẩn dụ (cá trê mặc vest) để tránh rủi ro pháp lý.

### Công cụ AI (kênh 3): khuôn aiadvantage

- **Tên sản phẩm cụ thể** chữ to, nền sáng, và một con số hoặc lời hứa ngắn ("22 USE CASES", "IN 4 MINS").
- Một hình ảnh lạ nhìn là hiểu ngay. Các kênh có người dẫn đặt mặt người ở đây; kênh mình không lộ mặt nên dùng chính kết quả so sánh làm hình.
- **Tin tổng hợp chung chung thất bại:** "huge AI news" chỉ đạt 0,12x. Một chủ đề, một sản phẩm, một lời hứa.

## 3. Tiêu đề đã chốt (điểm `title.py`)

| Kênh | Tiêu đề | Điểm | Chữ trên thumbnail |
|---|---|---|---|
| 2 | I Guard a Night-Only Border. We Have 5 STRANGE Rules. | 98 | I GUARD A NIGHT-ONLY BORDER / WE HAVE 5 STRANGE RULES |
| 1 | eFishery Was Worth $1 Billion. Most of It Was Fake. | 94 | ALL … FAKE |
| 3 | Veo vs Kling vs Seedance: 10 Shots, 1 Character | 94 | SAME PROMPT + nhãn VEO / KLING / SEEDANCE |

**Phải kiểm trước khi đăng:**
- Kênh 1: "Worth $1 Billion" và "Most of It Was Fake" là khẳng định về sự thật. Chỉ dùng khi hồ sơ gốc (kết quả điều tra, cáo trạng)
  xác nhận phần lớn doanh thu là khống. Nếu không thì đổi sang "eFishery: The Billion-Dollar Startup That Faked It All".
- Kênh 3: dấu ✓ đang đặt tạm ở VEO. Sau khi thử thật thì phải đặt đúng model thắng.

## 4. Cách làm

```bash
npx tsx scripts/gen-thumbs.ts [horror|fraud|ai]   # sinh ảnh nền bằng Flux, lưu assets/thumbs/<tên>.png
npx remotion still remotion/index.ts ThumbHorror out/thumb-Horror.png   # ThumbFraud, ThumbAi
```

Bố cục nằm ở `remotion/Thumbs.tsx`, khổ 1280x720, render bằng GPU.

## 5. Kiểm trước khi giao

1. Thu nhỏ về **168x94** (cỡ ô gợi ý bên phải trên máy tính). Chữ chính vẫn đọc được, chủ thể vẫn nhận ra.
2. Ảnh nền Flux phải có chủ thể **to và sáng**. Lần sinh đầu của kênh 2 quá tối, trạm gác quá nhỏ, thu nhỏ là mất hết.
3. Chạy `python title.py --title "..." --thumb "..."` trong skill `yt-package`.
4. Đăng xong thì dùng **Test & Compare** trong YouTube Studio: thử 2 tới 3 thumbnail cùng lúc, để YouTube chọn bản có thời gian xem cao hơn.
   Với kênh 2 nên thử thêm một bản theo phong cách hoạt hình cắt ngang của chính video, vì chưa có dữ liệu nào cho biết bản nào thắng.

## 6. Bản 2 sau khi người dùng chê (22/11/2026): chữ và hình phải làm thế nào

Bản 1 kênh 2 bị chấm tệ nhất, kênh 1 hình tốt mà chữ chưa ổn. Xem thumbnail đối thủ ở độ phân giải đầy đủ thì ra các luật sau.

### Chữ

| Luật | Đối thủ | Lỗi bản 1 |
|---|---|---|
| Font đặc, hẹp, in hoa: **Anton** (`assets/fonts/anton.woff2`, từ `@fontsource/anton`) | Lighthouse, MagnatesMedia | Impact trơn |
| Mặt chữ có **vết xước grunge** (bộ lọc SVG `#grunge` trong `Thumbs.tsx`) | cả hai kênh | chữ phẳng |
| **Cỡ chữ chênh nhau rõ:** dòng mồi nhỏ (74), danh từ chính rất to (138), dòng đỏ vừa (92), con số to hơn dòng của nó (124) | "I WORK AT THE / HOOVER DAM" | mọi dòng cùng cỡ |
| Kinh dị: khối chữ **căn giữa** trong nửa trái | Lighthouse | căn trái |
| Đỏ tươi `#ff2a1f`, bóng đổ dưới cứng cộng quầng tối mềm | Lighthouse | đỏ tối |
| Lừa đảo: 2 chữ khổng lồ ở mép trên, **tách hai bên đầu nhân vật**, sát vào đầu | "DARK … TRUTH" | một chữ ở góc, viền đen dày |

### Hình

1. **Một vật biểu tượng to, sắc nét**, không để sương mù làm mờ chủ thể.
2. **Chi tiết rùng rợn nằm ngay trên vật** (sinh vật áp tay vào ô kính), không đặt xa trong cảnh.
3. **Hai màu tương phản:** ô kính xanh lạnh trên nền đỏ. Lighthouse làm tương tự với trạm xăng xanh lá.
4. Prompt Flux phải có `blank booth with no signs, no letters, no words`. Không có câu này, Flux tự viết chữ sai lên biển ("BORRER GUARD").
5. Chủ thể nằm sát mép ảnh gốc thì **lật ngang ảnh** (`scaleX(-1)`) để kéo vào trong. Dùng dải chuyển tối để che đường cắt mép ảnh.

### Bẫy kỹ thuật

- Khung bọc có `filter: drop-shadow` mà cao bằng 0 sẽ cắt mất chữ định vị tuyệt đối bên trong. Phải dùng `AbsoluteFill`.
- Chữ tô gradient (`background-clip: text`) không chạy cùng bộ lọc `#grunge`. Chọn một trong hai.

## 7. Bản 3 kênh 2 (22/11/2026): hình kinh dị phải có ý tưởng gắn với truyện

Bản 2 bị chê "hình kinh dị còn quá kém". Hai nguyên nhân:

1. **Model:** Flux Schnell bản nén Q4 ra hình như ảnh 3D rẻ tiền. Đổi sang **Qwen-Image 2.1 Turbo** (đã có trên máy) qua
   `python scripts/gen-qwen.py "<prompt>" <seed> <file.png>`. Khoảng 20 giây một ảnh, chất tranh vẽ điện ảnh hơn hẳn.
2. **Ý tưởng:** bộ xương hay quái vật chung chung thì nhàm. Hình phải có **cái sai gắn với chính câu chuyện**:
   - Bản A `horrorA.png`: một hàng dài sinh vật cao, không mặt, xếp hàng chờ qua biên giới, con gần nhất to ở tiền cảnh.
   - Bản B `horrorB.png`: gương mặt không mắt sau ô kính đỏ, bàn tay móng đen đưa hộ chiếu qua quầy.

Prompt Qwen hiệu quả có các phần: `horror movie poster art, highly detailed digital painting`, chỉ định bố cục
(`the left third/half of the image is dark and empty`, chủ thể ở bên phải), cặp màu `vivid saturated red and teal`, `high contrast`, `no text`.

Đăng thì thử A và B cùng lúc bằng **Test & Compare**. Composition: `ThumbHorror` (A) và `ThumbHorrorB` (B).

## 8. Kênh 1: luôn có tên quốc gia và cờ (người dùng chốt 22/11/2026)

"ALL FAKE" không hút. Vụ ở nước nào thì thumbnail phải có **tên nước và cờ nước đó**, ví dụ "INDONESIA'S / FAKE UNICORN" kèm cờ
đỏ trắng. Composition `ThumbFraudCountry` (`CountryFraudThumb` trong `remotion/Thumbs.tsx`), đổi `country`, `stripes` (dải màu cờ từ
trên xuống), `left`, `right`. Chữ bên phải dùng vàng `#ffd21f` vì đỏ chìm vào nền lửa.
