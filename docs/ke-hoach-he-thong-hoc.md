# Kế hoạch hệ thống học — học bài bản theo track, chủ đề, giáo trình

*Bổ sung cho `docs/ke-hoach-tinh-nang-chi-tiet.md`. Kế hoạch trước nặng về vòng
lặp luyện đề; tài liệu này thiết kế phần **học** thành hệ thống hạng nhất: học
từ vựng, ngữ pháp, kanji, đọc, nghe, kaiwa, kính ngữ — theo chủ đề, theo giáo
trình, theo cấp độ — chia thành khóa, chương, bài học, mỗi bài có học mới,
luyện tập và kiểm tra chốt.*

## 1. Nguyên tắc tổ chức: một kho tri thức, nhiều đường học

Sai lầm của app theo giáo trình: khóa nội dung vào một cuốn sách, đổi sách là
học lại từ đầu. Sai lầm của app theo chủ đề rời rạc: không có lộ trình, học
xong không biết đi đâu.

Thiết kế của mình: **thực thể tri thức dùng chung** (từ vựng, mẫu ngữ pháp,
kanji, bài đọc, hội thoại), và **nhiều đường học** đi qua cùng kho đó:

| Trục tổ chức | Ví dụ | Ai dùng |
|---|---|---|
| Theo cấp độ JLPT | Từ vựng N3, Ngữ pháp N2, Đọc hiểu N1 | Thí sinh ôn thi |
| Theo chủ đề | Từ vựng công việc, y tế, cảm xúc; ngữ pháp nguyên nhân, nhượng bộ | Học theo nhu cầu |
| Theo giáo trình | Minna no Nihongo bài 29; 新完全マスター N2 tuần 3 (metadata đối chiếu) | Người đang theo lớp/sách |
| Theo chức năng/tình huống | Xin lỗi, nhờ vả, báo cáo, điện thoại, email | Người đi làm ở Nhật |
| Theo điểm yếu cá nhân | Bài bổ khuyết từ câu sai trong đề | Mọi người dùng |

Cùng một mẫu 〜てしまう: học trong khóa Ngữ pháp N3, gặp lại trong chủ đề
"Sắc thái tiếc nuối", đối chiếu được vị trí ở Minna bài 29, và khi làm sai câu
đề chứa nó thì hệ thống đưa đúng bài này. **Tiến độ và mức thành thạo dùng
chung mọi đường học** — học ở đường nào cũng tính, không học lại.

## 2. Cấu trúc khóa học

```
Track (kỹ năng)        Từ vựng · Ngữ pháp · Kanji · Đọc hiểu · Nghe hiểu · Kaiwa · Kính ngữ/Business
 └─ Khóa (course)      theo cấp độ / chủ đề / giáo trình / tình huống
     └─ Chương (unit)  cụm bài cùng chủ đề nhỏ, có kiểm tra chốt chương
         └─ Bài học (lesson)  5–15 phút, một mục tiêu duy nhất
             └─ Bước (step)   học mới → luyện có hướng dẫn → luyện truy hồi → kiểm tra chốt
```

- **Một bài, một mục tiêu.** Bài dạy ba thứ thì không kiểm tra chốt sạch được
  (bằng chứng mastery learning). Ví dụ bài ngữ pháp chỉ dạy một mẫu hoặc một cặp
  dễ nhầm; bài từ vựng 8–12 từ cùng cụm chủ đề.
- **Lộ trình có hướng nhưng không khóa cứng:** bài sau mở khi bài trước đạt
  ngưỡng, nhưng luôn có "học vượt" và "kiểm tra vượt" (test-out) cho người đã biết.
- **Bản đồ tiến độ** ở mọi cấp: khóa %, chương, bài đã học/đang học/sắp tới,
  mức thành thạo từng điểm kiến thức.
- **Mọi bài kết thúc bằng truy hồi** và tự đưa mục mới vào hàng đợi SRS. Xem
  bài không tính là học; làm đúng ở lần ôn sau mới tăng thành thạo.

## 3. Khuôn bài học chung (mọi track)

1. **Mục tiêu bài** (1 dòng): học xong làm được gì, liên quan kỳ thi/công việc ra sao.
2. **Khởi động truy hồi** (30–60 giây): 2–3 câu ôn điểm cũ liên quan — kích hoạt
   trí nhớ trước khi học mới.
3. **Học mới (input):** giới thiệu điểm kiến thức theo khuôn riêng từng track
   (mục 4), ví dụ thật, audio, chú thích chạm xem nghĩa.
4. **Luyện có hướng dẫn:** bài tập dễ, có gợi ý, phản hồi giải thích ngay.
5. **Luyện truy hồi:** bài tập giống nhiệm vụ đích (dạng JLPT, chuyển đổi câu,
   tự nhớ không gợi ý), độ khó tăng dần.
6. **Kiểm tra chốt:** 5–10 câu, ngưỡng đạt ~80%; chưa đạt thì gợi ý học lại đúng
   phần yếu trong bài, không bắt học lại cả bài.
7. **Tổng kết:** điểm đã học, mục đã vào SRS và lịch ôn đầu tiên, bài tiếp theo,
   liên kết sang bài liên quan (dễ nhầm, chủ đề khác, đề thi chứa điểm này).

## 4. Khuôn bài học theo từng track

### 4.1. Bài từ vựng (theo chủ đề / cấp độ / giáo trình)
- Cụm 8–12 từ cùng chủ đề nhỏ (ví dụ "Họp hành": 会議、議事録、提案、承認…).
- Mỗi từ: chữ viết, cách đọc, nghĩa Việt, cụm cố định đi kèm, câu ví dụ có
  audio, ghi nhớ theo cấu tạo kanji hoặc liên tưởng, từ dễ nhầm mặt chữ.
- Luyện theo thang: nhận diện nghĩa → nghe chọn từ → điền từ vào câu →
  tự nhớ cách đọc/nghĩa không gợi ý → dùng từ hoàn thành câu tình huống.
- Kiểm tra chốt trộn cả từ mới và từ cũ cùng chủ đề. Từ vào SRS kèm câu ví dụ gốc.

### 4.2. Bài ngữ pháp (theo chức năng / cấp độ / giáo trình)
- Mở đầu bằng tình huống/câu thật chứa mẫu, để người học đoán nghĩa trước.
- Cấu trúc gắn kết rõ ràng (gắn vào loại từ nào, dạng nào), nghĩa, cách dùng,
  ngữ cảnh dùng/không dùng, sắc thái (văn viết/nói, lịch sự/thân mật).
- Ví dụ nhiều ngữ cảnh, audio; so sánh mẫu dễ nhầm ngay trong bài hoặc link
  trang so sánh; biến thể kính ngữ nếu có.
- Luyện: điền mẫu vào câu → sắp xếp câu → chuyển đổi câu (thường ↔ lịch sự,
  chủ động ↔ bị động...) → tự đặt câu theo tình huống → câu dạng JLPT 問題5/6.
- Kiểm tra chốt gồm cả câu phân biệt với mẫu dễ nhầm.

### 4.3. Bài kanji
- Theo họ bộ thủ hoặc theo cấp độ: bộ thủ, âm On/Kun, nghĩa, từ ghép thường gặp
  (kanji học qua từ, không học rời), thứ tự nét, luyện viết (vẽ nét trên màn hình
  cảm ứng hoặc tự viết giấy rồi tự chấm).
- Luyện: nhận diện mặt chữ, chọn cách đọc trong từ, điền kanji vào câu,
  phân biệt kanji giống nhau.
- Liên kết hai chiều với bài từ vựng chứa kanji đó.

### 4.4. Bài đọc hiểu
- Khuôn đã thiết kế: đọc đề trước → từ khóa → đoạn văn chú thích → ngắt câu
  5 bước → từ/ngữ pháp trong câu → làm câu hỏi loại trừ bằng chứng cứ → ôn lại.
- Theo dạng bài (問題7–13), theo cấp độ, theo chủ đề văn bản (xã hội, khoa học,
  văn hóa, công việc). Bài đọc mở rộng ngoài đề thi: tin tức, bài luận ngắn có
  chú thích như Satori Reader nhưng giải thích tiếng Việt và gắn SRS.

### 4.5. Bài nghe hiểu
- Nghe tổng thể không script → câu hỏi → nghe từng câu với script chú thích
  chạm xem nghĩa → dịch và giải thích vì sao đáp án đúng/sai → nghe lại tốc độ
  chậm/nhanh → shadowing câu quan trọng.
- Theo dạng bài JLPT và theo tình huống đời sống/công sở. Audio tự sản xuất/TTS
  chất lượng cho nội dung tự soạn; không host audio đề thật.

### 4.6. Bài kaiwa (hội thoại)
- Tình huống cụ thể (mua sắm, bệnh viện, chào hỏi đồng nghiệp...): hội thoại mẫu
  có audio từng lượt, dịch, phân tích mẫu câu và sắc thái, cách nói thay thế.
- Luyện: nghe chọn phản hồi phù hợp → điền lượt thoại còn thiếu → đóng vai theo
  kịch bản (ghi âm, tự so với mẫu; AI chấm ở V2) → biến thể tình huống.

### 4.7. Bài kính ngữ / business
- Theo tình huống công sở: email, điện thoại, họp, báo cáo Horenso, tiếp khách,
  xin lỗi, nhờ vả, từ chối khéo.
- Ba hệ 尊敬語/謙譲語/丁寧語 dạy qua quan hệ người nói–người nghe–người được nhắc
  (trong/ngoài công ty), lỗi người Việt hay mắc (dùng ngược tôn kính/khiêm nhường).
- Luyện chuyển đổi câu thường ↔ lịch sự ↔ kính ngữ, chọn cách nói theo tình
  huống, viết lại email mẫu. Mẫu câu/email dùng ngay được là giá trị bán.

## 5. Danh mục dạng luyện tập (dùng chung mọi track)

| Dạng | Kiểm tra điều gì | Track dùng |
|---|---|---|
| Nhận diện (chọn nghĩa/cách đọc) | Nhớ mặt chữ, nghĩa | Từ vựng, kanji |
| Nghe chọn | Nghe hiểu từ/câu | Từ vựng, nghe, kaiwa |
| Điền khuyết | Dùng đúng điểm kiến thức trong câu | Ngữ pháp, từ vựng |
| Gõ đáp án (kana/kanji) | Tự sản xuất, không đoán | Ngữ pháp, từ vựng, kanji |
| Sắp xếp câu (dạng 問題6 ★) | Cấu trúc câu | Ngữ pháp |
| Chuyển đổi dạng | Sắc thái, thể, kính ngữ | Ngữ pháp, kính ngữ |
| Tự đặt câu theo tình huống | Vận dụng | Ngữ pháp, kaiwa, business |
| Đọc định vị chứng cứ | Chiến lược đọc hiểu | Đọc hiểu |
| Nghe từng câu + script | Nghe chi tiết | Nghe hiểu |
| Đóng vai hội thoại | Phản xạ nói | Kaiwa, business |
| Câu dạng đề JLPT | Khớp nhiệm vụ đích kỳ thi | Mọi track ôn thi |

Mỗi dạng có phản hồi giải thích, không chỉ đúng/sai; sai thì điểm kiến thức
quay lại hàng đợi ôn sớm hơn.

## 6. Liên kết học ↔ luyện đề ↔ ôn tập

- Bài học dạy điểm kiến thức nào thì cuối bài có **câu đề thật/mô phỏng kiểm tra
  đúng điểm đó**; làm sai trong đề thì giải thích dẫn về đúng bài học.
- Hoàn thành bài → mục mới vào SRS; ôn SRS sai nhiều → gợi ý học lại bài gốc.
- Dashboard gợi ý bài tiếp theo theo ba nguồn: lộ trình đang theo, điểm yếu từ
  đề thi, mục sắp quên trong SRS.
- Tiến độ học và điểm thi thử cùng hiện trên một bản đồ thành thạo.

## 7. Phạm vi theo giai đoạn (điều chỉnh lại trọng tâm)

**MVP — học và luyện đề ngang hàng, không phải đề là chính:**
- Track **Từ vựng**: theo cấp độ N3–N1 + chủ đề cốt lõi; khuôn bài 4.1.
- Track **Ngữ pháp**: theo cấp độ/chức năng N3–N1, gồm trang so sánh dễ nhầm;
  khuôn bài 4.2.
- Track **Đọc hiểu**: khuôn bài 4.4, dạng bài 問題7–9 trước, mở rộng dần.
- Vòng lặp luyện đề + giải thích + SRS như kế hoạch trước.
- Giáo trình là metadata đối chiếu trên mọi bài (Minna, 新完全マスター, 総まとめ),
  chưa xây khóa riêng từng sách.

**V1:** track Kanji; track Nghe hiểu; từ vựng/ngữ pháp mở rộng N5–N4 và chủ đề
nâng cao; khóa theo giáo trình khi có nhu cầu chứng minh được; đọc mở rộng.

**V2:** track Kính ngữ/Business và Kaiwa hoàn thiện; AI chấm nói/viết gắn SRS;
B2B lớp học.

Lý do thứ tự này: N3–N1 là nơi thu tiền; từ vựng + ngữ pháp + đọc hiểu là ba
track thí sinh cần nhất và nội dung đã có nền (ngân hàng đề, giải thích, bài
đọc mẫu). Kanji/nghe/kaiwa/kính ngữ mở sau khi vòng lặp lõi có người dùng thật.

## 8. Kinh tế nội dung hệ thống học

| Đơn vị | Quy mô mục tiêu | Ghi chú chi phí |
|---|---|---|
| Bài từ vựng (8–12 từ) | Hàng trăm bài theo chủ đề/cấp độ | Từ đã có trong ngân hàng đề/bài đọc được tái dùng; biên soạn cụm + ví dụ + luyện tập |
| Bài ngữ pháp (1 mẫu) | ~900 mẫu N5–N1 như Bunpro, ưu tiên N3–N1 trước | 90–450k/mẫu trang chi tiết; bài học đầy đủ cao hơn |
| Bài đọc hiểu | Theo dạng bài × cấp độ | 0,4–1,4 triệuđ/bài |
| Bài kanji / nghe / kaiwa / kính ngữ | Theo giai đoạn | Audio là chi phí cộng thêm; TTS chất lượng + kiểm chứng |

Nguyên tắc sản xuất: khuôn bài cố định theo track để AI soạn nháp nhanh và nhất
quán; giáo viên kiểm chứng mới xuất bản; tái dùng thực thể đã có trong ngân
hàng đề thay vì biên soạn lại; ưu tiên bài có lưu lượng học và liên kết đề thi
cao trước.

## 9. Gói Free/Pro cho phần học

- **Free:** bài đầu mỗi khóa/track, xem lộ trình và bản đồ tiến độ, học thử đủ
  để thấy chất lượng khuôn bài; SRS giới hạn ngày.
- **Pro:** toàn bộ khóa/bài, kiểm tra chốt chương, luyện tập không giới hạn,
  SRS không giới hạn, lộ trình theo ngày thi, bài bổ khuyết cá nhân.
- Không khóa bài đã học xong khi hết hạn gói theo kiểu gây phàn nàn; hết Pro thì
  quay về giới hạn Free nhưng giữ nguyên tiến độ và dữ liệu ôn tập.
