# Chọn chủ đề mở màn kênh Late Shift Logs (22/11/2026)

## 1. Dữ liệu

**Lighthouse Horror, 150 video dài gần nhất** (trung vị 204.500 view):

| Bội số | Video |
|---|---|
| 3,1x | I Clean out Dead People's Houses. These are my SCARIEST Stories. |
| 2,7x | I work at a Diner for DEAD People. We have STRANGE RULES |
| 2,5x | I Work at the Hoover Dam. We have 6 STRANGE Rules. |
| 2,4x | I Work in a Fire Lookout. There are 4 STRANGE Rules. |
| 2,2x | I Work at a Gas Station that shouldn't exist. We have 5 STRANGE Rules. |
| 1,8x | I Work at a Television Station that closed in 1999. We Have 5 STRANGE Rules. |
| 0,5x | I Work in a Funeral Home with Four STRANGE RULES About The Dead |
| 0,2x | I got a Job Burying Monsters. There's a Strange List of Rules. |

Quy luật: **nơi có thật, ai cũng hình dung được + một cú lệch** thắng. Nghề giả tưởng hoặc quá quen với kinh dị (nhà tang lễ) thua.

**Ngoài Lighthouse:** Mr Nightmare đạt 1,2 tới 3,3 triệu view với lái xe đêm, tài xế xe tải, tàu, ca đêm, bảo vệ.

**Đo nhu cầu từng bối cảnh** (15 kết quả đầu mỗi truy vấn):

| Bối cảnh | Video lớn nhất | Số video trên 500 nghìn | Đã có bản dạng "luật"? |
|---|---|---|---|
| Tàu đêm cuối | 8,08 triệu (Hindi), 3,43 triệu, 1,83 triệu (Mr Nightmare) | 4 | **Chưa** |
| Tổng đài 911 | 3,19 triệu (VICE), 2,93 triệu (NoSleep) | 4 | Chưa |
| Trạm biên giới | 2,24 triệu | 3 | Chưa |
| Tài xế xe tải | 2,97 triệu | 2 | Chưa |
| Sân bay | 766 nghìn (dạng luật) | | Đã có |
| Trạm thu phí | 632 nghìn (Lighthouse) | 1 | Đã có |
| Trạm xăng | 442 nghìn (Lighthouse) | 1 | Đã có |

## 2. Chấm điểm (thang 100)

Tiêu chí: nhu cầu 20, chưa ai làm dạng luật 20, quen thuộc 15, độ sốc của cú lệch 15, dựng được theo Case 1 (một bối cảnh cắt ngang) 15, làm được loạt 10, đã có sẵn tài sản 5.

| Chủ đề | Nhu cầu | Khoảng trống | Quen | Sốc | Case 1 | Loạt | Tài sản | **Tổng** |
|---|---|---|---|---|---|---|---|---|
| **Tàu đêm cuối, có một ga không có trên bản đồ** | 20 | 20 | 14 | 13 | 15 | 9 | 0 | **91** |
| Trạm biên giới chỉ mở ban đêm | 14 | 20 | 9 | 13 | 14 | 8 | 5 | 83 |
| Tổng đài 911 ca đêm, có cuộc gọi từ số không tồn tại | 18 | 20 | 15 | 14 | 8 | 7 | 0 | 82 |
| Tài xế xe tải đường đêm | 16 | 20 | 12 | 10 | 12 | 8 | 0 | 78 |

**Chọn: tàu đêm cuối.** Tiêu đề: *I Drive the Last Train at Night. We Have 5 STRANGE Rules.*

## 3. Tự phản biện

1. Con số 8 triệu là khán giả tiếng Hindi, không phải khán giả mình nhắm. Bỏ con số đó đi thì vẫn còn 3,4 triệu và 1,8 triệu bằng tiếng Anh, vẫn đứng đầu.
2. Trạm biên giới đã có sẵn bản dựng 9/10 và 2 thumbnail. Nhưng tài sản đã làm không được là lý do để chọn. Biên giới để làm tập 2.
3. "Chưa ai làm dạng luật" chỉ đúng với 15 kết quả đầu tìm được, có thể có kênh nhỏ đã làm.

## 4. Mascot dẫn chuyện: The Watchman

`remotion/Watchman.tsx`. Người gác đêm có đầu là chiếc đồng hồ 3 giờ sáng của logo, ngón tay tái nhợt bám viền đồng hồ, áo gác đêm,
đèn pin. Miệng mở theo biên độ giọng đọc (cùng cách với mascot hổ giấy). 5 nét mặt: `neutral`, `creepy` (mắt đỏ, cười răng cưa),
`scared` (mắt to, kim đồng hồ quay tít), `shh` (ngón tay lên miệng), `point` (rọi đèn pin). Bảng duyệt: composition `WatchmanSheet`.
