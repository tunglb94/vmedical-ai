# YouTube API: những gì AI agent làm được, và cách làm

Tài liệu cho mọi AI agent (Claude, GPT, DeepSeek…) làm việc trong repo này. Đọc hết trước khi gọi YouTube API.
Nối từ 22/11/2026.

## 1. Đã có sẵn, dùng ngay

| Việc | Lệnh / chỗ |
|---|---|
| Đăng nhập một kênh | `python scripts/yt.py auth` (mở trình duyệt, người dùng chọn kênh; mỗi kênh chạy 1 lần) |
| Gắn phụ đề | `python scripts/yt.py captions <slug> <videoId>`; `upload` cũng tự gắn nếu token có quyền `youtube.force-ssl` (thêm vào SCOPES ngày 23/11/2026; token cũ cần chạy lại `auth`) |
| Kéo chỉ số mọi kênh đã nối | `python scripts/yt.py stats` |
| Kết quả | `data/youtube/analytics/<channelId>.json` |
| Xem trên dashboard | https://dca.chayadsgiare.com/#youtube, mục "Chỉ số kênh", nút "Cập nhật" |
| API dashboard | `GET /api/youtube/analytics` (đọc file), `POST /api/youtube/analytics/refresh` (chạy `stats`, 1 lần/phút) — code ở `I:\DCA\fanpage-agent\src\routes\youtube.ts` |

Kênh đã nối: **Paper Tigers** (`UCOEFl1SzFjispZ_JR_9Q5Qg`), **Late Shift Logs** (`UCWALU7AmY56SmKNPkiguN6A`), **History in a Hoodie** (`UCkr4sZtuOVXy8nR0Mf14TYQ`, nối 23/11/2026).

Mỗi file JSON chứa:
- `channel`: id, title, subscriberCount, viewCount, videoCount (số trực tiếp).
- `daily`: 365 ngày gần nhất, mỗi ngày: views, estimatedMinutesWatched, averageViewDuration, averageViewPercentage,
  subscribersGained, subscribersLost, likes, comments, shares.
- `perVideo`: cùng các chỉ số trên, gộp theo từng video trong 365 ngày.
- `videos`: mọi video của kênh: id, title, publishedAt, duration, viewCount, likeCount, commentCount.

Muốn trả lời câu hỏi về số liệu ("video nào giữ chân tốt nhất", "tuần này tăng bao nhiêu sub"): chạy `stats` rồi đọc
các file JSON này. Không đoán số.

## 2. API làm được nhưng CHƯA có code

Quyền đã cấp lúc đăng nhập: `youtube.upload`, `youtube.readonly`, `yt-analytics.readonly`.

| Việc | API | Ghi chú |
|---|---|---|
| Đăng video (tiêu đề, mô tả, tag, chương, ngôn ngữ) | `videos.insert` | Lấy từ `out/<slug>/video.mp4` + `upload.txt` |
| Hẹn giờ công khai | `status.publishAt` trong `videos.insert` | Bắt buộc `privacyStatus: private` khi hẹn giờ |
| Gắn nhãn nội dung AI | `status.containsSyntheticMedia` | Kênh dựng bằng AI: luôn đặt `true`. Kiểm tên trường trong tài liệu Google trước khi dùng |
| Thumbnail | `thumbnails.set` | `out/<slug>/thumbnail.jpg`, dưới 2 MB. Kênh phải xác minh số điện thoại |
| Phụ đề | `captions.insert` | `out/<slug>/subtitles.en.srt`. **Cần thêm quyền `youtube.force-ssl`** |
| Playlist | `playlistItems.insert` | Danh sách playlist kênh 1: `docs/brand-papertigers-playlists.md`. **Cần thêm quyền `youtube.force-ssl`** |
| Sửa tiêu đề, mô tả của video đã đăng | `videos.update` | **Cần thêm quyền `youtube.force-ssl`** |
| Đọc bình luận | `commentThreads.list` | Có trong quyền hiện tại |
| Trả lời, ẩn bình luận | `comments.insert`, `comments.setModerationStatus` | **Cần thêm quyền `youtube.force-ssl`** → sửa `SCOPES` trong `yt.py`, người dùng đăng nhập lại |
| CTR thumbnail, impressions | YouTube Reporting API (báo cáo `channel_reach_basic_a1`) | API đã bật trong Console. Báo cáo đầu tiên mất khoảng 1 ngày mới có |

Quyền `youtube.upload` chỉ đủ cho `videos.insert` và `thumbnails.set`. Nên thêm `youtube.force-ssl` vào `SCOPES` một lần,
rồi người dùng đăng nhập lại cả 2 kênh, để mở luôn phụ đề, playlist, sửa video và bình luận.

Viết code mới thì thêm lệnh vào `scripts/yt.py` (ví dụ `upload <slug>`), dùng lại hàm `load()` để đọc và tự làm mới token.
Không viết script đăng nhập thứ hai.

## 3. API KHÔNG làm được, người dùng phải làm tay trong YouTube Studio

- A/B test thumbnail ("Test & compare").
- Màn hình kết thúc (end screen), thẻ (card).
- Bật kiếm tiền, chỉnh quảng cáo.
- Bài đăng cộng đồng.
- Biểu đồ retention chi tiết từng giây: chỉ xuất được từ Studio (xử lý bằng skill `yt-retention`).

## 4. Giới hạn phải nhớ

1. **Video đăng qua API bị khóa ở chế độ riêng tư** cho tới khi project Google Cloud (`utopian-rush-501907-c7`)
   qua audit của Google. Trước khi qua audit: đăng `private`, người dùng tự bấm công khai trong Studio.
   Không hứa với người dùng là video đã tự công khai.
2. **Quota 10.000 đơn vị/ngày cho cả project**, cả 3 kênh dùng chung. Một lần `videos.insert` tốn khoảng 1.600 đơn vị
   (kiểm lại bảng quota của Google), tức khoảng 6 video/ngày. `list` tốn 1, `search.list` tốn 100: đừng dùng `search`
   để tìm video của chính mình, dùng playlist uploads như `yt.py` đang làm.
3. **Token hết hạn sau 7 ngày** vì app OAuth "VidSub" đang ở chế độ Testing. Gặp lỗi `invalid_grant` thì báo người
   dùng chạy lại `python scripts/yt.py auth` cho kênh đó. Không tự sửa token, không tìm cách lách.
4. **Analytics chậm 1–3 ngày.** Video vừa đăng có view ở `videos[].viewCount` nhưng `daily` vẫn bằng 0. Đó là
   bình thường, không phải lỗi.
5. Dashboard mở công khai, không đăng nhập. **Không thêm endpoint đăng video, sửa video hay xóa video lên dashboard**
   khi chưa bật lại đăng nhập (`DASHBOARD_AUTH=on`) và chưa hỏi người dùng.

## 5. Luật an toàn

- `secrets/` chứa client secret và token của 3 kênh. Không in nội dung ra chat, không commit (đã có trong `.gitignore`),
  không copy ra khỏi máy.
- Đăng công khai, xóa video, sửa video đã công khai: **hỏi người dùng trước mỗi lần.** Đăng `private` thì được làm.
- Mỗi video phải qua cổng `python scripts/qa-episode.py <ep>` (luật 0 trong `AGENTS.md`) trước khi upload.
- Không đăng hàng loạt nhiều video một lúc lên kênh mới: YouTube dễ gắn cờ spam. Theo nhịp ở `docs/18-tan-suat-dang.md`.
- Báo kết quả bằng số liệu thật từ API (id video, link, trạng thái), không bằng suy đoán.
