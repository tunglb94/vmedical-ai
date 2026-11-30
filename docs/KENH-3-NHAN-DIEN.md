# Kênh 3: History in a Hoodie (bộ nhận diện, 23/11/2026)

Tên, mô tả và mọi chữ đăng lên YouTube đều bằng tiếng Anh, đã soát theo luật humanizer. Phần ghi chú bằng tiếng Việt.

## 1. Tên và handle

| Thứ | Giá trị |
|---|---|
| Tên kênh | **History in a Hoodie** |
| Handle | **@HistoryInAHoodie** (trả 404 ngày 23/11/2026, nghĩa là còn trống; chưa giữ chỗ, đăng ký sớm) |
| Câu khẩu hiệu | Whole countries. The long version. With jokes. |
| Vì sao | Người kể chibi mặc hoodie vàng có mặt trong mọi tập; giọng kể như nói chuyện ở quán cà phê (học Văn Vở); hai chữ H dễ nhớ. Tìm YouTube không thấy kênh nào trùng tên |
| Đã loại | The Long Version, Map Gossip, Hoodie History, History Hoodie: handle đã có người dùng |

## 2. Dán vào YouTube Studio

**Mô tả kênh (About):**

```
The entire history of a country in one video, told like a friend explaining it over coffee. Real dates, real sources, a lot of bad jokes, and one guy in a mustard hoodie who promised to keep it short and never does.

So far: Japan. Coming up: Rome, India, China, Egypt.

New long episode every other Saturday. Tell me which country is next in the comments.

Made for fun, not for your exam. Sources are listed under every video. Visuals and narration are made with AI tools.
```

**Từ khoá kênh:** `history, world history, history of japan, animated history, history documentary, entire history of, countries explained, funny history, samurai, empires`

**Danh sách phát:**

| Tên | Nội dung |
|---|---|
| The Entire History of... | Tập dài 50 tới 60 phút, mỗi tập một nước |
| Side Quests | Tập ngắn hơn đào sâu một chuyện: 47 ronin, thời Chiến Quốc, Benkei... (người xem chọn trong bình luận) |
| History Shorts | Shorts 30 tới 60 giây cắt từ câu đùa trong tập dài |

**Bình luận ghim mỗi tập:**

```
Which country should I do after [next country]? Most-liked answer gets a video.
If I butchered your country's history, be gentle. Corrections are welcome, I'll fix them next time.
```

## 3. Cài đặt khi đăng

| Mục | Chọn |
|---|---|
| Danh mục | Education |
| Ngôn ngữ video | English |
| Dành cho trẻ em | **No** (có chiến tranh, bom nguyên tử; nét hoạt hình không có nghĩa là nội dung cho trẻ em) |
| Nội dung bị chỉnh sửa / tổng hợp | **Yes** (hình và giọng làm bằng AI) |
| Phụ đề | Tải `subtitles.en.srt` trong thư mục thành phẩm |
| Chương | Dán từ `upload.txt` (mốc đầu phải là 0:00) |
| Hình mờ thương hiệu | `assets/brand-hih/watermark.png` (150x150, nền trong suốt, viền trắng), hiện suốt video |
| Lịch | 2 tuần một tập dài, thứ Bảy 14:00 UTC (sáng ở Mỹ); 2 tới 3 Shorts mỗi tuần |

## 4. Hình và màu

| Thứ | File / giá trị |
|---|---|
| Avatar 800x800 | `assets/brand-hih/avatar.png`: mặt người kể trên vòng đỏ, nền xanh ngọc |
| Banner 2560x1440 | `assets/brand-hih/banner.png`; chữ nằm trong vùng an toàn 1546x423 (kiểm ở `banner-safe-check.jpg`) |
| Màu | xanh ngọc `#13a89e`, đỏ `#e63b2e`, vàng `#ffd23f`, mực `#1d140c` |
| Font | Anton (tiêu đề, thumbnail), Fredoka (chữ trong video) |
| Thumbnail | `scripts/thumb-history.py`: chữ tên nước to nhất, cờ nước đó, nhân vật viền trắng xếp không chồng nhau, dải đỏ "IN N MINUTES". Không dùng con số dễ hiểu nhầm là năm |
| Tiêu đề video | "The Entire History of [Country]" (thumbnail không lặp tiêu đề) |

## 5. Chưa làm

- Chưa tạo kênh và chưa giữ handle (người dùng tự làm trong YouTube Studio, rồi chạy `auth` để nối API theo `docs/YOUTUBE-API.md`).
- Chưa kiểm tên miền và mạng xã hội cùng tên.
- Chưa nghiên cứu RPM và đối thủ tiếng Anh của ngách "entire history of".
