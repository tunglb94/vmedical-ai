# Độ dài video: 7 phút hay 15 phút (kênh Paper Tigers)

Ngày 22/11/2026. Dữ liệu: 40 video dài gần nhất của 6 kênh tài liệu kinh doanh hàng đầu (240 video, bỏ Shorts),
đo bằng `yt-dlp`. "Bội số" là view của video chia cho trung vị view của chính kênh đó.

## 1. Đối thủ làm dài bao nhiêu

| Kênh | Trung vị view | Trung vị độ dài | Ngắn nhất tới dài nhất |
|---|---|---|---|
| ColdFusion | 952.500 | 18,9 phút | 12 tới 30 |
| MagnatesMedia | 879.500 | 31,2 phút | 15 tới 125 |
| HowMoneyWorks | 871.000 | 19,1 phút | 14 tới 29 |
| ModernMBA | 356.000 | 38,3 phút | 19 tới 67 |
| LogicallyAnswered | 212.000 | 15,6 phút | 13 tới 19 |
| WallStreetMillennial | 134.000 | 15,9 phút | 11 tới 23 |

**Không kênh nào trong 6 kênh đăng video dưới 11 phút**, trong 240 video gần nhất của họ.

## 2. Độ dài nào hay vượt trội

| Độ dài | Số video | Bội số trung vị | Tỷ lệ video đạt từ 2x trở lên |
|---|---|---|---|
| 8 tới 12 phút | 4 | 1,38 | 25 % (mẫu quá nhỏ, không kết luận được) |
| 12 tới 16 phút | 51 | 1,02 | 12 % |
| 16 tới 22 phút | 95 | 0,90 | 6 % |
| 22 tới 35 phút | 49 | 1,01 | 20 % |
| trên 35 phút | 41 | 1,34 | 27 % |

Top video vượt trội: Tencent 78,8 phút (13,6x), Rockefeller 49,5 phút (8,8x), Dollar Shave Club 15,5 phút (6,6x),
Crumbl 29,8 phút (6,5x), J.P. Morgan 18,9 phút (4,9x).

## 3. Phần tiền và điều kiện kiếm tiền

- **Quảng cáo giữa video chỉ đặt được khi video dài từ 8 phút trở lên.** Bản 7,5 phút chỉ có quảng cáo đầu và cuối.
- Điều kiện bật kiếm tiền cần **4.000 giờ xem** trong 12 tháng. Với giả định người xem ở lại khoảng 40 % thời lượng
  (mình tự giả định, chưa có số của kênh):

| Độ dài | Phút xem mỗi lượt | Lượt xem cần để đủ 4.000 giờ |
|---|---|---|
| 7,5 phút | khoảng 3 | khoảng 80.000 |
| 15 phút | khoảng 5 tới 6 (giả định giữ chân 35 tới 40 %) | khoảng 40.000 tới 48.000 |

## 4. Kết luận

**Chuẩn của kênh: 15 tới 20 phút. Không làm 7,5 phút.**

1. 7,5 phút thấp hơn mức ngắn nhất của mọi đối thủ, mất quảng cáo giữa video, và cần gần gấp đôi lượt xem để đủ giờ xem.
2. 15 tới 20 phút là sàn chung của ngách, đủ chỗ cho khung kể chuyện 7 đoạn trong `RULES-CHU-DE-KICH-BAN.md`.
3. Về lâu dài, **video sâu 30 tới 45 phút là nơi ra nhiều video vượt trội nhất** (20 tới 27 % đạt từ 2x). Làm loại này khi kênh
   đã có người đăng ký và chủ đề đủ lớn, khoảng từ video thứ 6 trở đi.

## 5. Tự phản biện

1. **Tương quan không phải nhân quả.** Video dài của MagnatesMedia và ModernMBA thắng có thể vì đó là chủ đề lớn nhất của họ
   (Tencent, Rockefeller), không phải vì dài. Và đó là kênh đã có hàng trăm nghìn người đăng ký. Kênh mới thì người xem lạ
   chưa tin nên dễ bỏ giữa chừng hơn.
2. **Nhóm 16 tới 22 phút có tỷ lệ vượt trội thấp nhất (6 %)**, nhưng đây cũng là độ dài phổ biến nhất (95 video). Nó là
   "độ dài an toàn" của ngách, không phải độ dài tự tạo ra video lớn.
3. **Dài hơn thì tốn công dựng hơn.** Case 2 cần mỗi ý một cảnh, nên 15 phút tốn gần gấp đôi số cảnh so với 7,5 phút. Phải
   tra thêm nguồn thật để lấp thời lượng, không được kéo dài bằng chữ thừa, vì đó là cách nhanh nhất để giữ chân kém.
4. Mẫu chỉ có 6 kênh. Giữ chân 35 tới 40 % là giả định. Số thật sẽ có sau 3 video đầu, đọc bằng skill `yt-retention`.
