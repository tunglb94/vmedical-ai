# Case study chuẩn: video mẫu "The Night Crossing"

Video mẫu dài 31 giây, người dùng chấm **9/10** (22/11/2026). Đây là khuôn cho mọi video sau.
Bất kỳ model nào (Claude, DeepSeek, GPT...) làm video cho repo này phải đọc hết file này trước.

- Thành phẩm: `out/crossing-sample.mp4` (không commit, render lại bằng lệnh ở mục 4)
- Mã dựng: `remotion/Crossing.tsx`
- Sinh tài sản: `scripts/gen-sample-crossing.ts`, `scripts/cutout.py`
- Tài sản: `assets/crossing/`

## 1. Vì sao video này được 9/10

Nó chép đúng công thức của một video TikTok 2D cắt ngang có 45 nghìn tim (xem `docs/13-chu-de-1-dung-the-nao.md`):

1. **Một bối cảnh cố định, nhìn ngang, cắt xuống lòng đất.** Người xem học địa hình một lần, sau đó chỉ theo dõi cái mới.
2. **Người xem thấy thứ nhân vật chưa thấy.** Bóng người dưới hầm hiện ra khi nhân vật vẫn đứng trên mặt đất. Đây là động cơ gây sợ.
3. **Mỗi câu đọc gắn với một thay đổi nhìn thấy được:** thẻ luật, đồng hồ, đèn đỏ, rào hạ, máy quay trượt xuống.
4. **Thanh trạng thái** "NIGHT 1 · RULES BROKEN 0/5" cho người xem lý do xem tiếp.
5. **Phụ đề chữ to**, mỗi lần 3 từ, viết hoa, viền đen dày, đọc được khi tắt tiếng.
6. **Kết bằng câu hỏi dễ trả lời** để kéo bình luận.
7. **Logic truyện đúng.** Bản nháp từng cho bộ đếm nhảy 1/5 khi nhân vật *làm đúng* luật. Lỗi kiểu này làm người xem mất niềm tin, phải soát.

## 2. Luật cứng cho mọi video

| Luật | Vì sao |
|---|---|
| Một bối cảnh chính cho cả video, chỉ thêm và bớt chi tiết | Rẻ, nhất quán, người xem không bị lạc |
| Không có quãng nào quá 3 giây mà màn hình không có thay đổi mới | Video mẫu thay đổi mỗi 2 đến 3 giây. Bản này còn quãng 4 đến 6 giây, là điểm trừ |
| Mọi chuyển động phải tính từ `useCurrentFrame()` | Remotion render từng khung, không dùng `setTimeout` hay CSS animation |
| Mốc thời gian lấy từ thời lượng giọng đọc **đo thật** | Không đoán trước, không chia đều |
| Tài sản sinh tại máy, miễn phí: Flux trên ComfyUI, nhạc và tiếng động trong `I:\DCAmedia\Audio` | Không mua gì |
| Sinh ảnh hay render thì GPU phải rảnh | Tắt worker subvideo và Ollama trước (mục 6) |
| Không nói "xong" khi chưa xem ảnh lưới thành phẩm | Lỗi logic và lỗi bố cục chỉ thấy khi nhìn |

## 3. Kiến trúc một video

```
scripts/gen-<tên>.ts    sinh nền + đồ vật (Flux) + giọng đọc từng câu → assets/<tên>/plan.json
scripts/cutout.py       tách nền trắng của đồ vật → PNG trong suốt
remotion/<Tên>.tsx      dựng: lớp nền, lớp SVG, nhân vật, HUD, phụ đề, âm thanh
remotion/Root.tsx       đăng ký Composition
```

### 3.1 Sinh tài sản (`scripts/gen-sample-crossing.ts`)

- `LINES`: mảng câu đọc tiếng Anh, mỗi câu một ý, ngắn.
- Nền: Flux 1344x768, prompt bắt đầu bằng `flat vector 2D cartoon, clean simple shapes, flat colors, no gradients, no text`, rồi tả bối cảnh **không có đồ vật và không có người**.
- Đồ vật: Flux 1024x1024, thêm `seen exactly from the side, isolated on a pure white background, centered, no ground, no shadow`, rồi chạy `python scripts/cutout.py vào.png ra.png`.
- Giọng đọc: `speak(câu, 'en-nam', thư_mục, 'l<i>')` trả về thời lượng thật. Ghi tất cả vào `plan.json` dạng `{ lines: [{ text, file, dur }] }`.
- Từ khoá "strict side view, 2D side-scrolling game, cross-section cutaway" là thứ làm Flux ra đúng góc nhìn ngang. Thiếu nó thì ảnh ra phối cảnh chính diện.

### 3.2 Dựng (`remotion/Crossing.tsx`)

Đọc file này theo thứ tự:

1. **Dòng thời gian:** `starts[i]` cộng dồn `PAD` + `dur` + `GAP`. `at(i)` là khung bắt đầu câu i. Mọi sự kiện đặt theo `at(i) + f(giây)`.
2. **Thế giới 1920 x 1700**, mặt đất ở `GROUND = 800`. Phần dưới mặt đất là lớp đất và hầm. Máy quay là một `translateY + scale` trên cả thế giới: mở cận, lùi ra, rồi trượt xuống `-600` khi kể tới thứ ở dưới đất.
3. **Thứ tự lớp, từ sau ra trước:** ảnh nền Flux, SVG đất/hầm/đường/đèn/rào, PNG đồ vật, SVG nhân vật, vignette, HUD, thẻ luật/đồng hồ, phụ đề, thẻ kết.
4. **Nhân vật `Guard`:** SVG kiểu cắt giấy. Chân xoay quanh hông theo `sin(frame)` khi đi, tay cầm đèn xoay quanh vai, chùm sáng là tam giác mờ. Thay nhân vật thì chỉ sửa component này.
5. **Hiện đồ vật:** dùng `pop()` (spring) cho thẻ và HUD, dùng `interpolate` cho chuyển động (rào hạ, bóng người đi).
6. **Phụ đề `Caption`:** chia mỗi câu thành cụm 3 từ, thời gian chia theo số ký tự.
7. **Âm thanh trong Remotion:** `<Sequence from><Audio/></Sequence>` cho từng câu đọc và từng tiếng động. Nhạc nền để `volume` 0,14. Tiếng bước chân lặp mỗi 12 khung.

### 3.3 Âm thanh dùng trong video mẫu

| Vai trò | File gốc trong `I:\DCAmedia\Audio` |
|---|---|
| Nhạc nền | `Music/Mixkit/genre-cinematic/Piano Horror - Francisco Alvear.mp3` |
| Bước chân | `SFX/Kenney/impact-sounds/Audio/footstep_concrete_000.ogg`, `_001.ogg` |
| Rào sắt hạ | `SFX/Kenney/impact-sounds/Audio/impactMetal_heavy_000.ogg` |
| Đèn bật | `SFX/Mixkit/click/Select click.mp3` |

Chép sang `assets/<tên>/`, đổi `.ogg` sang `.mp3` bằng ffmpeg. Không trỏ thẳng vào thư viện.

## 4. Lệnh chạy, theo thứ tự

```bash
cd I:/youtube
npx tsx scripts/gen-sample-crossing.ts          # thêm --tts-only để chỉ làm lại giọng
python scripts/cutout.py assets/crossing/booth_raw.png assets/crossing/booth.png
npx tsc --noEmit
# soát bố cục trước: vài khung tĩnh, scale nhỏ
npx remotion still remotion/index.ts Crossing check.png --frame=260 --scale=0.25
npx remotion render remotion/index.ts Crossing assets/crossing/raw.mp4 --concurrency=4
ffmpeg -i assets/crossing/raw.mp4 -c:v copy -af "loudnorm=I=-14:TP=-1:LRA=11" -c:a aac -b:a 256k -movflags +faststart out/crossing-sample.mp4
# kiểm: ảnh lưới 12 khung của thành phẩm
ffmpeg -i out/crossing-sample.mp4 -vf "fps=12/31,scale=384:-1,tile=4x3" -frames:v 1 grid.jpg
```

Thời gian đo thật khi GPU rảnh: sinh 2 ảnh + 7 câu đọc khoảng 1 phút, render 31 giây mất 33 giây.

## 5. Làm video mới từ khuôn này

1. Chép `remotion/Crossing.tsx` thành `remotion/<Tên>.tsx`, chép script sinh tài sản thành `scripts/gen-<tên>.ts`.
2. Viết `LINES` trước. Bên cạnh mỗi câu ghi **thứ gì thay đổi trên màn hình**. Câu nào không có thay đổi thì viết lại câu đó.
3. Đổi prompt nền và đồ vật. Giữ nguyên đoạn đầu prompt phong cách.
4. Sinh tài sản, tách nền, rồi sửa SVG và sự kiện trong component.
5. Soát logic: bộ đếm, đồng hồ, luật có khớp với lời kể không.
6. Render, xem ảnh lưới, rồi mới giao.

## 6. Ràng buộc máy

GPU 16 GB dùng chung với dự án subvideo và Ollama. Trước khi sinh ảnh hoặc render:

- Tắt worker subvideo: comment dòng `TSUB_VPS_URL` trong `I:\subvideo\backend\.env.local`. Không cần khởi động lại.
- Tắt Ollama.
- Kiểm: `nvidia-smi --query-gpu=memory.free --format=csv`. Cần còn trống ít nhất 8 GB.

## 7. Điểm yếu đã biết (vì sao là 9, chưa phải 10)

1. Nhân vật vẽ bằng code còn thô, chênh với nền do Flux vẽ.
2. Có quãng 4 đến 6 giây không có gì mới.
3. Phụ đề chia theo số ký tự, chưa khớp đúng từng từ đang đọc. Muốn khớp thì dùng mốc từng từ từ nhận dạng giọng nói.
4. Giọng TikTok `en_us_006` có thể nghe máy móc với truyện kinh dị. Chưa thử giọng khác.
5. Thẻ kết đã bỏ ký tự "↓" vì font Arial Black không có. Muốn có mũi tên thì vẽ bằng SVG.

## 8. Dạng thứ hai: video giải thích (bài thử 22/11/2026)

Lấy mẫu từ video quảng cáo FishMap của MarineConnect (3 phút). Mã: `remotion/Explainer.tsx`, ảnh: `scripts/gen-explainer.ts`.
Thành phẩm thử: `out/explainer-test.mp4`, 15 giây, render mất 25 giây.

- **Cảnh ảnh thật + chú thích động:** Flux sinh ảnh nhìn từ trên xuống (prompt có `aerial top-down drone photo ... realistic`).
  Đường dòng chảy là `<path pathLength={1}>` vẽ dần bằng `strokeDashoffset` từ 1 về 0. Vạch chạy dọc đường là `strokeDasharray="0.03 0.09"`
  với offset giảm theo frame. Nhãn bật ra bằng spring. Phải xem ảnh trước để lấy toạ độ vật chính (biến `RX`, `RY`).
- **Khối nước 3D cắt ngang:** `BoxGeometry` dùng mảng 6 vật liệu, **nắp trên (vị trí 2) để ẩn**. Nếu không ẩn, nắp sẽ che mặt nước lõm.
  Thành hộp tô gradient theo độ sâu bằng shader. Mặt nước là `PlaneGeometry` 160x160 ô, lõm theo `exp(-r²)`, vân xoáy là
  `sin(góc*3 + r*5 - t)`. Mũi tên là `TubeGeometry` cong cộng một hình nón, cả cụm quay theo thời gian.
- Dạng này tốn công hơn dạng một bối cảnh: mỗi ý cần một cảnh riêng. Hợp với kênh 1 và kênh 3.

### 8.1 Bản 2: làm cho nước "sống" (người dùng chê bản 1 còn phẳng như 2D)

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

## 9. Đo tài nguyên render (22/11/2026, `scripts/bench-render.py`)

RTX 5060 Ti 16 GB, 4 luồng song song. "Giây/giây video" là số giây render cho mỗi giây thành phẩm.

| Clip | Dài | Render | Giây/giây video | CPU tb / đỉnh | RAM đỉnh | VRAM thêm |
|---|---|---|---|---|---|---|
| Crossing (2D, SVG) | 31 s | 32 s | 1,05 | 55 / 78 % | 2,3 GB | 0,3 GB |
| Explainer bản 1 (ảnh + 3D phẳng), WebGL bằng CPU | 15 s | 27 s | 1,82 | 65 / 92 % | 2,9 GB | 0,1 GB |
| Explainer bản 2 (shader nước), WebGL bằng CPU | 15 s | 64 s | 4,24 | 81 / 100 % | 2,8 GB | 0,1 GB |
| Explainer bản 2, `--gl=angle` | 15 s | 24 s | 1,57 | 55 / 79 % | 2,4 GB | 1,1 GB |
| Explainer bản 2, `--gl=vulkan` | 15 s | 21 s | 1,42 | 52 / 85 % | 2,2 GB | 0,9 GB |

Kết luận:
- Chrome mặc định vẽ WebGL bằng CPU (SwiftShader). Đó là lý do bản 2 chậm. **`remotion.config.ts` giờ đặt `vulkan`**, nhanh gấp 3.
- Dù đã dùng GPU, card chỉ bận khoảng 5 %. Điểm nghẽn còn lại là CPU (chụp khung và mã hoá). Vì vậy 3D nặng hơn (ánh sáng, bóng đổ, hậu kỳ) gần như không làm chậm thêm, cho tới khi GPU thật sự bận.
- Ước tính video 10 phút: kiểu Crossing khoảng 11 phút render, kiểu Explainer bản 2 khoảng 14 phút (trước khi bật GPU là 42 phút).
