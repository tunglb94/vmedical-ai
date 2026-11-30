# Kịch bản viral cho kênh V Medical (da liễu)

Soạn 26.11.2026. Dùng kèm `CASE-4-V-MEDICAL.md` (luật nội dung, cổng QA) — file này chỉ nói **cách viết cho người ta xem hết**, không nới luật nguồn.

Mức độ chắc chắn của từng phần, ghi rõ để sau khỏi nhầm:
- **Có nguồn công khai:** các con số về retention/hook ở mục 1–2 (tổng hợp từ hướng dẫn Shorts 2026, dẫn ở mục 9).
- **Suy luận nghề:** bảng hook mục 4, các ví dụ tiếng Việt — tôi viết, chưa test trên kênh thật.
- **Chưa có dữ liệu:** hành vi người xem Việt Nam cụ thể (mục 9).

## 1. Ba giây đầu là toàn bộ video

Người xem quyết định vuốt hay ở lại trong khoảng 3 giây. Khoảng 20–30% thoát ngay 0–3 giây; mục tiêu lành mạnh là ≥70% ở lại qua 3 giây đầu và ≥80% thời lượng xem trung bình với Short dưới 30 giây.

Ba thứ tuyệt đối không có trong 3 giây đầu:
1. Logo, hiệu ứng mở màn, nhạc dạo.
2. "Xin chào các bạn, mình là…" — câu giới thiệu chỉ có giá trị sau khi người ta đã thấy lý do ở lại.
3. Cảnh zoom chậm, tay bắt tay, bàn làm việc.

Ba thứ phải có ở khung đầu tiên:
1. **Một câu gây khó chịu hoặc gây tò mò**, không phải câu mô tả chủ đề.
2. **Chữ to cùng câu đó trên hình** — 60–80% lượt xem Short ban đầu là không tiếng, phụ đề không phải phụ kiện.
3. **Hình dày thông tin nhất bạn có** (mặt người, sản phẩm thật, hình đồ hoạ đang chuyển động) — không mở bằng cảnh trống.

## 2. Nhịp của video 3–5 phút

Giữ 6 phần ở `CASE-4-V-MEDICAL.md` mục 2, nhưng thêm luật trả bài: **không quá 40 giây mà không có thứ gì mới để nhìn hoặc để biết.**

| Thời điểm | Việc phải xảy ra |
|---|---|
| 0–3s | Hook: câu gây sốc/tò mò + chữ to + hình dày |
| 3–15s | Chốt cái giá: "nếu cứ làm thế thì…", và mở câu hỏi người xem không tự trả lời được |
| 15–45s | **Lượt chuyển:** một câu nói video này sẽ làm gì, rồi làm luôn. Không nhắc kênh, không xin đăng ký |
| 45–150s | Bằng chứng. Mỗi 30–40s một mẩu trả bài nhỏ (một con số, một biểu đồ, một khẳng định chốt) |
| 150–210s | Cơ chế: tại sao lại thế, bằng hình giải phẫu/đồ hoạ đơn giản |
| 210–260s | Áp dụng: làm gì, khi nào thì đi khám |
| 260–300s | Tóm 3 ý → disclaimer → **một** lời mời hành động |

Sai phổ biến nhất ở thể loại này là dồn hết thông tin vào phần "bằng chứng" rồi thả trôi 2 phút cuối. Người xem rơi ở phút thứ 3 vì không còn gì để chờ.

## 3. Format lõi: phá hiểu lầm

Đây là format bền nhất của ngách da liễu, vì da liễu đầy lời khuyên sai và người xem có cảm giác "mình từng tin cái này". Năm nhịp (bản ngắn 30s, bản dài nở ra thành 6 phần ở mục 2):

1. **Hook (0–3s):** nêu thẳng hiểu lầm. "Bạn đang rửa mặt sai cách" mạnh hơn "Hướng dẫn rửa mặt đúng".
2. **Gọi tên hiểu lầm (3–8s):** hiện chữ "HIỂU LẦM" trên hình, cho thấy nó phổ biến cỡ nào.
3. **Sự thật + bằng chứng (8–18s):** giải thích ngắn, có con số và nguồn. Không có con số thì nói cơ chế.
4. **Thay thế an toàn (18–24s):** luôn có đường ra. Video chỉ nói "sai" mà không nói "vậy làm gì" sẽ bị bỏ giữa chừng.
5. **Chốt + hành động (24–30s):** một việc làm được ngay.

Áp vào luật kênh: nhịp 3 bắt buộc `claim: true` + shot `cite` nếu có số. Nhịp 5 **không** dùng before/after ảnh bệnh nhân thật (luật 8 của CASE-4).

## 4. Bảy công thức hook dùng được

Viết 5 hook cho mỗi chủ đề, chọn 2, quay cả hai nếu ngân sách cho. Không bao giờ chỉ có một hook.

| Công thức | Dạng | Ví dụ da liễu | Hỏng khi |
|---|---|---|---|
| Con số | Một con số người xem chưa biết, nói phẳng, rồi hệ quả | "Cứ [số] người bị nám thì [số] người chữa sai hướng." | Số mơ hồ hoặc không nguồn — phải đọc cả nguồn |
| Cảnh báo sai lầm | "Nếu bạn đang… thì dừng lại" | "Nếu bạn đang chà chanh lên nách, dừng lại." | Không nói rõ cái giá |
| Câu hỏi | Câu hỏi người xem từng tự hỏi | "Tại sao bôi kem chống nắng đều mà da vẫn sạm?" | Câu hỏi quá rộng, không có đáp án trong video |
| Mượn uy tín | Dẫn guideline/nghiên cứu cụ thể | "Hướng dẫn điều trị mụn của [hội chuyên khoa] xếp bước này xuống cuối." | Dẫn nguồn chung chung, không kiểm được |
| Lật niềm tin | Phủ định một điều số đông tin | "Da bạn không thiếu dưỡng chất. Da bạn đang bị chà xát quá mức." | Lật xong không chứng minh |
| Trước/sau có twist | Cho xem kết quả rồi nói thứ tạo ra khác điều người ta nghĩ | "Hai làn da này chăm giống nhau, khác đúng một thứ." | Ảnh ghép sai ánh sáng — mất uy tín cả kênh |
| Hiểu lầm phổ biến | Nêu hiểu lầm như sự thật rồi bẻ | "Nám da không phải do 'gan nóng'." | Chỉ bẻ mà không giải thích cơ chế |

Chỗ dễ trượt nhất: hook có con số thì con số phải khoá trước khi viết (bước 2 quy trình ở CASE-4), không thì bỏ con số khỏi hook và để nó ở phần bằng chứng.

## 5. Lỗi cả 10 hook thử nghiệm đều mắc: thiếu cái giá

Tôi viết 10 hook tiếng Việt và chạy `~/.claude/skills/yt-script/hookscore.py`. **Điểm số không dùng được** — bộ chấm chỉ khớp mẫu tiếng Anh, nên hook tiếng Việt nào cũng ra "Unclassified 34/100". Đừng trích điểm đó.

Nhưng bộ chấm đúng ở một chỗ, và nó đúng với cả 10 câu: **STAKES thấp nhất**. Câu nào cũng nói "cái này sai", không câu nào nói "cái này đang làm bạn mất gì". Sửa bằng cách thêm hậu quả cụ thể vào cuối câu:

- Trước: "Bạn đang rửa mặt sai cách, và đó là lý do mụn không khỏi."
- Sau: "Bạn đang rửa mặt sai cách, và đó là lý do sáu tháng chăm da vẫn không khỏi mụn."

- Trước: "Nám da không phải do 'gan nóng'."
- Sau: "Nám da không phải do 'gan nóng' — và cách chữa dân gian đang làm nó đậm thêm."

Đây là bước sửa bắt buộc cho mọi hook trước khi vào `beats.json`.

## 6. Shorts cắt ra

- 45–90 giây, **một Short = một hiểu lầm**. Cắt theo nhịp, không cắt theo câu.
- Khung đầu Short là hook riêng, không phải câu giữa video cắt ngang. Short không được mở bằng câu phụ thuộc ngữ cảnh video dài.
- Khung cuối quay về khung đầu (cùng bố cục, cùng câu) để vòng lặp tự nhiên.
- Chun tay vào 1080×1920: mặt mascot chiếm trên 1/3 khung dọc, chữ phụ đề cỡ lớn hơn bản ngang.

## 6b. Viết thoại: văn nói, không phải văn viết (chủ dự án chê 29/11/2026)

Lỗi của 3 tập đầu: **mỗi câu là một mệnh đề đóng, câu sau không móc vào câu trước**. Đọc lên nghe như đọc báo cáo,
đúng nhưng chán. Sửa bằng 7 luật dưới, áp cho mọi kịch bản sau.

1. **Móc câu.** Câu sau nhặt lại từ hoặc ý cuối của câu trước, đừng mở đề mới.
   - Máy móc: "Lò xo bị hàn thì hết bật. Da hết đàn hồi, trông cứng và xỉn."
   - Tự nhiên: "Lò xo mà bị hàn thì hết bật. **Mà hết bật** thì da hết đàn hồi, nhìn cứng, nhìn xỉn."
2. **Từ nối khẩu ngữ**, bỏ từ nối văn viết. Dùng: *mà, thế là, tức là, hoá ra, nên, chứ, khổ cái, thành ra*.
   Cấm đầu câu: *Và, Tuy nhiên, Vì vậy, Bên cạnh đó, Đáng chú ý là, Ngoài ra, Đầu tiên, Thứ hai, Tóm lại*.
3. **Hỏi rồi trả lời ngay**, đừng nêu đề mục. Không viết "Còn về mụn thì sao" rồi mới giải thích;
   viết "Mụn thì sao? Dầu nhiều hơn, lỗ chân lông bít lại. Hết."
4. **Câu cụt được phép.** Người nói thật hay nói cụt: "Hết bật." "Không." "Thế thôi." "Đúng kiểu đó."
5. **Câu ngắn.** Tối đa khoảng 15 chữ. Câu dài thì cắt làm hai, đừng dùng dấu phẩy nối dài.
6. **Không đánh số miệng.** Đừng đọc "thứ nhất, thứ hai, thứ ba" hay "tóm lại ba điều".
   Chuyển ý bằng chính nội dung: "Chưa hết." "Còn một chỗ nữa." "Cái này mới đau."
7. **Tiểu từ cuối câu** (*nhé, đấy, nè, ấy, cơ, luôn*) dùng thưa, chỗ nào cần nhấn mới dùng. Rắc đều là giả.

**Cách kiểm trước khi đưa đi thu:** đọc to cả kịch bản một lượt. Chỗ nào phải lấy hơi giữa chừng, phải đọc lại mới hiểu,
hoặc nghe như đang đọc văn bản, thì viết lại. Không sửa vặt từng chữ, viết lại cả đoạn.

## 7. Nhịp hình

- Đổi hình mỗi 2–3 giây; shot đồ hoạ không quá 3 giây, không quá 6 giây kể cả cảnh nói.
- Mascot nói quá 8 giây liên tục là lúc cần chen hình.
- Biểu đồ hiện ra từ từ theo dữ liệu, không hiện nguyên khối rồi đứng im.

## 8. Giới hạn (nới 29/11/2026: được doạ, nhưng không được bịa)

Chủ dự án nới luật ngày 29/11/2026: luật cũ quá chặt làm video nhạt. Kênh cần gắt, được dùng ngôn từ mạnh
và doạ bệnh, miễn là cái được doạ là thật và có nguồn.

**Được phép:**
- Từ mạnh, thẳng mặt: "da bạn đang già đi", "đêm nào cũng thế", "đừng đốt tiền vào cái này", "không đùa được".
- Doạ bằng hậu quả thật, nói đúng mức của nghiên cứu: "nguy cơ cao hơn", "gắn với", "mất tới ba mươi phần trăm".
- Đặt người xem vào tình huống cụ thể, hỏi dồn ("tối qua bạn buông máy lúc mấy giờ?").
- Hình cường điệu, mascot sợ, ánh đỏ, cảnh tối, chữ giật.

**Vẫn cấm (bịa hoặc bị YouTube YMYL phạt):**
1. "Chữa khỏi", "trị dứt điểm", "100%", "thần dược", hứa kết quả điều trị.
2. Before/after ảnh bệnh nhân thật; ảnh tổn thương da thật làm thumbnail.
3. Hậu quả không có nguồn: "không chữa sẽ ung thư", "mù luôn đấy".
4. Con số y khoa không PMID/DOI.
5. Chẩn đoán cá nhân: "bạn bị nám" → "nám thường do…".
6. Kê đơn, chỉ định thuốc hay liệu trình cụ thể.

## 9. Chưa biết gì

- **Không có dữ liệu thảo luận người Việt:** Reddit lỗi SSL cả 6 sub, X/TikTok/Instagram chưa cấu hình key. Phần hook ở mục 4 là suy luận từ hướng dẫn chung + ngách da liễu, chưa đối chiếu với video Việt nào đang viral.
- **`swipe.py` chạy 70 video mới nhất của Dr Hiếu Aesthetic và Dr Hoàn Nguyễn Da Liễu: không kết luận được.** Median 348–556 view/video vì đó là video mới đăng; hệ số nổi bật 1,5–9,5x chỉ phản ánh độ mới, không phản ánh nội dung. Muốn có số thật thì phải lấy tab "phổ biến" hoặc 300+ video mỗi kênh.
- **Chưa đo tốc độ đọc kênh Việt:** ngưỡng âm tiết/phút cho profile `vmed` vẫn treo như ghi ở CASE-4 mục 6.

## Nguồn

- Hướng dẫn Shorts 2026 (giữ chân, hook 3 giây, benchmark viewed/AVP): aibrify.com/blog/youtube-shorts-retention-curve-playbook; sergebulaev/youtube-skills (hook-formulas.md, retention-beats.md)
- Công thức hook sức khoẻ/giáo dục: revfactory/harness-100 (hook-writing)
- Format phá hiểu lầm da liễu: blitzcutai.com/blog/beauty-skincare-reel-hooks-2026; superdirector.app/hooks/reels/skincare; framenotion.com/blog/reels-ad-ideas-for-dermatology-clinics; miracamp.com (skincare content guide 2026)
- 21 công thức hook tiếng Anh dùng làm khung: `~/.claude/skills/yt-script/hooks.json`
- Quy mô kênh đối thủ: PLAYBOARD (Dr Hoàn Nguyễn Da Liễu), vidIQ (Dr Hiếu Aesthetic) — số chụp 26.11.2026
