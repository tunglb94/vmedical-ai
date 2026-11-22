# Điểm cần nâng cấp trước khi làm bản đầy đủ tập 1 (Paper Tigers, eFishery)

Ngày 22/11/2026, sau khi người dùng duyệt bản 1 phút (`final/ep01-efishery-preview-1min.mp4`): "ổn hơn nhiều rồi".

## Phải làm

1. **Mascot hổ giấy làm người dẫn chuyện và đại sứ kênh.** Hổ gấp giấy, có vết nứt (đúng logo), mấp máy miệng theo giọng đọc,
   chỉ tay vào thứ đang nói, đổi nét mặt (ngạc nhiên ở con số lớn, nheo mắt ở chỗ gian lận). Dùng ở mọi tập của kênh.
   Code: `remotion/PaperTiger.tsx`. Bản thử 15 giây: `out/ep01-mascot-15s.mp4`.
2. **Cảnh toà án:** chữ "6 YEARS" nằm sát chữ "9 YEARS" bị gạch. Tách xa hơn hoặc cho "9 YEARS" mờ hẳn rồi trượt lên.
3. **Phụ đề khớp từng từ:** hiện chia theo số ký tự nên có thể lệch. Kokoro trả mốc thời gian từng từ, dùng mốc đó.
4. **Thẻ chương:** bản đầy đủ cần 8 tới 12 chương (luật 11), mỗi chương một thẻ ngắn 1 giây, ghi vào mô tả YouTube.
5. **Biên lai mỗi phút (luật 9):** tiêu đề báo dựng lại có tô vàng (Bloomberg 1/2025, CNBC 3/2023), logo eFishery, nhãn tên
   người khi nhắc tới (Gibran Huzaifah, CEO và nhà sáng lập), kèm nguồn nhỏ ở góc.
6. **Bối cảnh cắt ngang cần thêm chi tiết sống:** cá to hơn và nhiều hơn, nước gợn, mây trôi, người nông dân làm việc ở nền.
7. **Kết video:** một lời kêu gọi duy nhất, mascot nói, thẻ video tiếp theo.

## Nên làm

8. Nhạc nền đổi theo chương (đi lên, khủng hoảng, sụp đổ) thay vì một bài chạy suốt.
9. Thêm tiếng động cho mọi lần đổi hình chính (đã có cho bao tiền, búa toà, sổ sách).
10. Kiểm lại giọng `bm_lewis` với người dùng; nếu chưa ưng, thử `am_onyx`.

## Giữ nguyên (đã được khen)

- Một thế giới cắt ngang cố định, máy quay trượt giữa các trạm (trại cá, văn phòng, toà án).
- Mở bằng biên lai thật trong 5 giây đầu (phim Bloomberg, bộ đếm view).
- Nhịp 188 từ/phút, khoảng 2,2 giây đổi hình một lần, chữ to ở mọi đoạn.
- Cổng `scripts/qa-episode.py` phải ĐẠT trước khi render.
