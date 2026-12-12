# Thiết kế hệ thống học tiếng Nhật mở rộng

> Tài liệu thiết kế tổng thể cho web học tiếng Nhật, mở rộng từ nền hiện tại
> (luyện đề JLPT N1/N2 + mục Học: 読解 / Ngữ pháp / Từ vựng).
> Mục tiêu: một hệ thống học để **hiểu**, không phải chỉ để xem đáp án —
> mọi nội dung liên kết qua lại, đánh dấu học lại được, hiển thị chữ Nhật
> tùy chỉnh động, và DB thiết kế để mở rộng nhiều năm không phải đập đi làm lại.

---

## 1. Tầm nhìn và phạm vi

Hiện tại web chỉ có JLPT. Hướng mở rộng: một **nền tảng học tiếng Nhật đa chương trình**,
trong đó JLPT chỉ là một chương trình. Các chương trình dự kiến:

| Chương trình | Nội dung chính | Cấp độ / phân loại |
|---|---|---|
| **JLPT** | Đề thi thật, đề ôn tập, từ vựng, ngữ pháp, đọc hiểu, nghe hiểu | N5 → N1 |
| **BJT / Business** | Tiếng Nhật thương mại: email, họp, báo cáo, điện thoại, thuyết trình | J5 → J1+ |
| **Kaiwa** | Hội thoại theo tình huống: chào hỏi, mua sắm, bệnh viện, công sở… | Sơ cấp → cao cấp |
| **Tôn kính ngữ (敬語)** | 尊敬語 / 謙譲語 / 丁寧語, đổi dạng thường ↔ kính ngữ, dùng trong công việc | Theo tình huống + cấp độ |
| **Hội thoại hàng ngày** | Mẫu câu sinh hoạt, sắc thái thân mật / lịch sự, khẩu ngữ | Theo chủ đề đời sống |

Điểm quan trọng: các chương trình **dùng chung một kho tri thức** (từ vựng, ngữ pháp,
ví dụ, bài học). Một mẫu ngữ pháp học trong JLPT N2 phải tra được dạng kính ngữ của nó,
dạng hội thoại thường của nó, và nó xuất hiện trong giáo trình nào, bài đọc nào, đề thi nào.
Không xây 5 web riêng lẻ; xây **một đồ thị tri thức** với nhiều cửa vào.

## 2. Nguyên tắc thiết kế

1. **Học để hiểu, nhiều quan điểm.** Mọi loại bài tập / bài học đều giải thích theo
   nhiều lớp: nghĩa, cách dùng, ngữ cảnh, mẫu dễ nhầm, sắc thái (lịch sự / thân mật /
   kính ngữ), chứng cứ trong bài. Không dừng ở "đáp án đúng là X".
2. **Liên kết qua lại mọi nơi.** Từ vựng, ngữ pháp, bài học, câu hỏi đề thi, ví dụ —
   tất cả là thực thể có định danh ổn định và link được tới nhau. Trong bất kỳ đoạn
   văn nào, từ/mẫu hệ thống có giải thích thì **gạch chân**, chạm vào hiện popup
   nghĩa + cách đọc + link tới trang chi tiết.
3. **Đánh dấu học lại sau.** Mọi thực thể (từ, mẫu ngữ pháp, câu hỏi, bài học) đều
   đánh dấu được để ôn lại; hệ thống gom thành hàng đợi ôn tập, tiến tới lặp lại
   ngắt quãng (SRS).
4. **Hiển thị chữ Nhật tùy chỉnh động.** Người học chọn chế độ: **漢字** (kanji thuần),
   **ふりがな** (kanji + furigana), **ひらがな** (hiragana thuần). Áp dụng tức thì cho
   mọi từ đã gắn chú thích, lưu thành cài đặt cá nhân. Sau này thêm: hiện/ẩn nghĩa
   tiếng Việt, tốc độ audio, cỡ chữ.
5. **DB mở rộng tốt.** Thêm chương trình, giáo trình, chủ đề, loại bài tập mới không
   cần sửa schema lõi. Dùng bảng quan hệ tổng quát + tags + JSONB cho phần linh hoạt,
   nhưng giữ khóa ngoại chặt cho phần cốt lõi.
6. **Nội dung có nguồn và độ tin cậy.** Mọi dữ liệu ghi nguồn (đề thật kỳ nào, giáo
   trình nào, tự biên soạn) và cờ tranh cãi nếu có — như cách ngân hàng đề hiện tại
   đang giữ `answerDisputed`.

## 3. Phân loại nội dung (taxonomy)

### 3.1. Bộ đề ôn tập
- Đề thi thật theo kỳ (đã có: N1 30 kỳ, N2 30 kỳ) + đề ôn tập tự soạn theo dạng bài.
- Làm cả đề / từng phần / từng 問題 / nhóm đề nhiều kỳ (đã có).
- Mỗi câu hỏi gắn nhãn: chương trình, cấp độ, dạng bài, từ vựng/ngữ pháp được kiểm tra
  → sai câu nào thì link thẳng tới bài học của điểm kiến thức đó.

### 3.2. Từ vựng
- **Theo chủ đề**: công việc, đời sống, y tế, kinh doanh, cảm xúc, xã hội…
- **Theo cấp độ**: N5→N1, từ vựng nâng cao (học thuật, báo chí, chuyên ngành).
- **Theo giáo trình**: Minna no Nihongo, 新完全マスター, 日本語総まとめ… (từ xuất hiện
  ở bài nào của sách nào).
- Mỗi từ: chữ viết (kanji/kana), cách đọc, nghĩa Việt, từ loại, cụm cố định đi kèm,
  ví dụ, từ đồng nghĩa / trái nghĩa / dễ nhầm, sắc thái (thân mật / lịch sự / kính ngữ),
  dạng biến đổi thường gặp trong văn bản (để gạch chân đúng khi xuất hiện chia dạng).

### 3.3. Ngữ pháp
- **Theo chủ đề / chức năng**: nguyên nhân, nhượng bộ, suy đoán, kính ngữ, văn viết…
- **Theo giáo trình**: cùng một mẫu có thể nằm ở nhiều sách, nhiều bài — hệ thống ghi
  mọi vị trí, người học theo sách nào cũng tra được.
- **Ngữ pháp giống nhau / dễ nhầm**: cặp/nhóm mẫu gần nghĩa (〜ために vs 〜ように,
  〜わけだ vs 〜はずだ…) có trang so sánh riêng: điểm giống, điểm khác, ví dụ đối chiếu,
  bẫy thường gặp trong đề.
- **Biến thể theo sắc thái**: một ý diễn đạt ở dạng thường, dạng lịch sự, dạng tôn kính,
  dạng khiêm nhường — tra chéo qua lại (ví dụ: 言う → おっしゃる (尊敬) / 申す (謙譲)).
- Mỗi mẫu: cấu trúc gắn kết (〜に先立って + N/V…), nghĩa, cách dùng, ngữ cảnh dùng /
  không dùng, ví dụ, mẫu dễ nhầm, chương trình + cấp độ, giáo trình chứa mẫu.

### 3.4. Đọc hiểu （読解）
- Bài học theo dạng bài (問題7 điền từ, 問題8 ngắn, 問題9 vừa, 問題10 dài,
  問題11 tích hợp, 問題12 quan điểm, 問題13 tìm thông tin) và theo chủ đề văn bản.
- Khuôn bài học nhiều lớp (đã làm mẫu Bài 1):
  mục tiêu → đọc đề trước, gạch từ khóa, định vị đoạn liên quan → đoạn văn in đậm
  từ khóa + bảng vai trò từ khóa → ngắt câu 5 bước để dịch → từ vựng + ngữ pháp
  trong câu (link được) → làm câu hỏi theo quy trình loại trừ bằng chứng cứ →
  ôn lại nhanh.
- Đoạn văn được **gắn chú thích** (annotation): từ vựng/ngữ pháp gạch chân, chạm xem nghĩa.

### 3.5. Hội thoại / Kaiwa / Kính ngữ
- Bài hội thoại theo tình huống: kịch bản, vai nói, từng lượt thoại có dịch + giải thích
  mẫu câu, điểm kính ngữ, cách nói thay thế (thân mật ↔ lịch sự ↔ kính ngữ).
- Bài tập đổi dạng: cho câu thường, chọn/viết dạng kính ngữ đúng; cho tình huống,
  chọn cách nói phù hợp người nghe.
- Audio từng lượt thoại (TTS hoặc thu âm), tốc độ chậm/nhanh.

### 3.6. Bài tập (mọi loại)
Mỗi bài tập đứng trên nhiều quan điểm học:
- **Hiểu**: giải thích vì sao đúng, vì sao từng lựa chọn sai, chứng cứ.
- **Liên kết**: điểm kiến thức trong bài link tới trang từ vựng/ngữ pháp/bài học.
- **Ôn lại**: đánh dấu câu/mục để học lại; sai thì tự vào sổ ôn tập.
- **Biến thể**: cùng điểm kiến thức luyện ở nhiều dạng (trắc nghiệm, điền từ, dịch,
  nghe, nói) thay vì một dạng duy nhất.

## 4. Hệ thống liên kết qua lại

### 4.1. Đồ thị tri thức
Các thực thể cốt lõi và quan hệ:

- **Vocabulary** (từ vựng) ↔ **GrammarPoint** (mẫu ngữ pháp): từ thường đi với mẫu nào.
- **Vocabulary / GrammarPoint** ↔ **Lesson** (bài học): xuất hiện trong bài nào.
- **Vocabulary / GrammarPoint** ↔ **Question** (câu hỏi đề thi): câu nào kiểm tra điểm này.
- **GrammarPoint** ↔ **GrammarPoint**: giống nhau / dễ nhầm / dạng kính ngữ / dạng thường /
  điều kiện tiên quyết.
- **Vocabulary** ↔ **Vocabulary**: đồng nghĩa / trái nghĩa / cùng họ kanji / dễ nhầm mặt chữ.
- **Mọi thực thể** ↔ **Topic** (chủ đề), **Program** (chương trình), **Level** (cấp độ),
  **Curriculum** (giáo trình + bài/chương).

Trang chi tiết của bất kỳ thực thể nào cũng hiện các liên kết hai chiều:
"từ này xuất hiện trong bài đọc nào, đề thi nào", "mẫu này dễ nhầm với mẫu nào,
dạng kính ngữ của nó là gì, sách nào dạy ở bài mấy".

### 4.2. Gắn chú thích trong văn bản (inline annotation)
- Khi soạn nội dung, tác giả đánh dấu span văn bản thuộc về thực thể nào:
  `[判断軸](#vocab/handan-jiku)`, `[〜てしまう](#grammar/te-shimau)` (định dạng
  đang dùng trong bài học markdown; khi vào DB sẽ lưu thành bảng annotation riêng).
- Renderer biến span thành chữ gạch chân (từ vựng) / chip (ngữ pháp).
  Chạm vào: popup hiện cách đọc, nghĩa, ghi nhớ, nút đánh dấu học lại,
  nút mở trang chi tiết.
- Annotation lưu **dạng xuất hiện thật trong câu** (surface form) + cách đọc của
  dạng đó, vì từ trong câu thường đã chia dạng (見極め, こなせる…) khác dạng từ điển.
- Chế độ hiển thị động áp dụng lên annotation: kanji thuần / furigana (ruby) /
  hiragana thuần. Từ chưa có trong hệ thống thì không gạch chân — không bịa nghĩa.

### 4.3. Đánh dấu học lại và ôn tập
- Nút 🔖 trên mọi thực thể: từ, mẫu ngữ pháp, câu hỏi, bài học.
- Trang "Đã đánh dấu" gom tất cả, lọc theo loại / chương trình / chủ đề.
- Lộ trình nâng cấp: từ đánh dấu thủ công → hàng đợi ôn tập theo lịch (SRS:
  đến hạn ôn, mức độ nhớ, lịch sử đúng/sai) → gợi ý bài học bổ khuyết điểm yếu.
- Sổ ôn tập câu sai hiện tại là trường hợp riêng của hệ thống này (câu hỏi bị
  đánh dấu tự động khi làm sai / không biết).

## 5. Thiết kế DB (Supabase / Postgres)

### 5.1. Nguyên tắc
- **Slug ổn định làm khóa nghiệp vụ**: mọi thực thể có `slug` duy nhất, không đổi
  theo thời gian (vd `handan-jiku`, `te-shimau`) để link trong nội dung không gãy
  khi dữ liệu di trú. Khóa chính kỹ thuật dùng `uuid`.
- **Quan hệ tổng quát cho liên kết**: một bảng `entity_relations` nối mọi cặp thực thể
  với loại quan hệ, thay vì tạo bảng nối riêng cho từng cặp loại — thêm loại thực thể
  mới không cần bảng mới.
- **Tags + JSONB cho phần linh hoạt**: chủ đề, nhãn phụ, thuộc tính riêng từng loại
  bài tập để trong `tags` / `meta jsonb`; phần cốt lõi (nghĩa, cách đọc, cấu trúc)
  là cột thật để truy vấn và kiểm chứng.
- **Đa chương trình, đa giáo trình từ đầu**: chương trình/cấp độ/giáo trình là dữ liệu,
  không phải cột cứng kiểu `is_n1 boolean`.
- **Nguồn + độ tin cậy trên mọi bản ghi nội dung**: `source`, `reliability`
  (official / community / authored / disputed), ghi chú nguồn.

### 5.2. Các bảng cốt lõi

**Phân loại**
- `programs` — chương trình: `slug` (jlpt, bjt, kaiwa, keigo, daily), tên, mô tả.
- `levels` — cấp độ thuộc chương trình: `program_id`, `slug` (n1…n5, j1…), thứ tự.
- `topics` — chủ đề, có cây cha/con: `slug`, tên, `parent_id`.
- `curricula` — giáo trình: `slug` (minna, shinkanzen-n2…), tên, nhà xuất bản.
- `curriculum_units` — bài/chương trong giáo trình: `curriculum_id`, số bài, tên.

**Tri thức**
- `vocabulary` — từ vựng: `slug`, `word` (dạng từ điển), `reading`, `meaning_vi`,
  `pos` (từ loại), `note`, `register` (casual/polite/keigo/formal), `forms jsonb`
  (dạng biến đổi + cách đọc từng dạng), `source`, `reliability`.
- `grammar_points` — mẫu ngữ pháp: `slug`, `pattern`, `reading`, `meaning_vi`,
  `structure` (cách gắn kết), `usage`, `confusable_note`, `register`,
  `source`, `reliability`.
- `examples` — ví dụ dùng chung: `text_jp`, `reading`, `translation_vi`, `audio_url`,
  gắn với thực thể qua `entity_relations` (loại quan hệ `has_example`).
- `entity_relations` — liên kết tổng quát: `from_type`, `from_id`, `to_type`, `to_id`,
  `relation` (similar / confusable / keigo_of / casual_of / synonym / antonym /
  appears_in / tested_by / prerequisite / has_example…), `note`.
- `entity_topics` / `entity_levels` / `entity_curriculum` — gắn thực thể với chủ đề,
  cấp độ, vị trí trong giáo trình (bảng nối có `entity_type` + `entity_id`).

**Nội dung học**
- `lessons` — bài học mọi loại: `slug`, `type` (dokkai / vocab / grammar / kaiwa /
  keigo / listening…), `program_id`, `level_id`, `title`, `summary`,
  `content` (markdown hoặc khối cấu trúc JSONB theo khuôn từng loại bài),
  `source`, `reliability`, trạng thái xuất bản.
- `lesson_blocks` (khi cần cấu trúc chặt hơn markdown): `lesson_id`, thứ tự,
  `block_type` (passage / translation / sentence_analysis / question_walkthrough /
  vocab_table / dialogue_turn…), `content jsonb`.
- `annotations` — chú thích trong văn bản: `lesson_id` (hoặc `question_id`),
  `entity_type` (vocabulary/grammar), `entity_id`, `surface` (dạng xuất hiện thật),
  `surface_reading`, vị trí span (block + offset) để render gạch chân chính xác
  và đổi chế độ hiển thị.

**Đề thi / bài tập** (mở rộng từ schema hiện tại)
- `exams`, `sections`, `parts`, `questions` — giữ nguyên ngân hàng 3.649 câu hiện có,
  bổ sung `program_id`, `level_id` cho `exams`; `questions` thêm `exercise_type`
  (multiple_choice / fill_blank / translation / listening / speaking…) và `meta jsonb`
  cho thuộc tính riêng từng dạng.
- Câu hỏi liên kết điểm kiến thức qua `entity_relations` (`tested_by`):
  sai câu nào biết ngay yếu từ/mẫu nào.

**Người học**
- `users` / hồ sơ người học (Supabase Auth khi mở đăng nhập).
- `review_marks` — đánh dấu học lại: `user_id`, `entity_type`, `entity_id`,
  `marked_at`, `reason` (manual / wrong_answer / unknown).
- `srs_states` — trạng thái lặp lại ngắt quãng: `user_id`, thực thể, `due_at`,
  `interval_days`, `ease`, lịch sử ôn (bảng `review_logs` riêng).
- `attempts` — lượt làm bài: câu hỏi, đáp án chọn, đúng/sai, thời gian.
- `user_settings` — cài đặt: chế độ hiển thị chữ Nhật (kanji/furigana/hiragana),
  hiện nghĩa Việt, cỡ chữ, tốc độ audio… lưu `jsonb` để thêm cài đặt không sửa bảng.

### 5.3. Vì sao thiết kế này mở rộng tốt
- Thêm chương trình mới (vd JLPT → BJT): thêm 1 dòng `programs` + levels, dùng lại
  toàn bộ bảng tri thức/bài học/câu hỏi.
- Thêm giáo trình mới: thêm `curricula` + units, gắn thực thể có sẵn vào — không
  nhân bản nội dung.
- Thêm loại bài tập mới: thêm giá trị `exercise_type` + `meta` riêng, renderer
  thêm một component.
- Thêm loại quan hệ mới (vd "dạng email thương mại của mẫu này"): thêm giá trị
  `relation`, không sửa schema.
- Tra chéo kính ngữ/hội thoại thường: quan hệ `keigo_of` / `casual_of` giữa các
  mẫu ngữ pháp và từ vựng — một mẫu tra được mọi biến thể sắc thái của nó.

## 6. API và frontend

- **API đọc** (Supabase PostgREST + RLS anon chỉ SELECT như hiện tại):
  danh sách theo chương trình/cấp độ/chủ đề; chi tiết thực thể kèm liên kết hai chiều;
  bài học kèm annotations; tìm kiếm toàn hệ thống (từ, mẫu, bài học, câu hỏi).
- **Renderer văn bản có chú thích**: component dùng chung cho đoạn văn, hội thoại,
  câu hỏi — nhận text + annotations + chế độ hiển thị, render gạch chân/chip/ruby,
  popup nghĩa khi chạm. Đây là component trung tâm của trải nghiệm học.
- **Trang chi tiết thực thể** dùng chung khuôn: nghĩa, cách dùng, ví dụ, liên kết
  (dễ nhầm, biến thể sắc thái, xuất hiện ở đâu, giáo trình nào), nút đánh dấu học lại.
- **Cài đặt hiển thị** ở cấp toàn cục, áp dụng mọi màn hình, lưu localStorage
  (sau này đồng bộ theo tài khoản).

## 7. Lộ trình triển khai

**Giai đoạn 0 — đã có (hiện tại)**
- Ngân hàng đề JLPT N1/N2 (3.649 câu), làm đề/nhóm đề, Sổ ôn tập, giải thích tách khối.
- Mục Học: 4 bài 読解; Bài 1 theo khuôn nhiều lớp; ngân hàng ngữ pháp (5 mẫu) +
  từ vựng (17 từ) gom từ bài đọc; gạch chân chạm xem nghĩa; cài đặt
  漢字/ふりがな/ひらがな; đánh dấu học lại (localStorage).

**Giai đoạn 1 — chuẩn hóa khuôn + dữ liệu**
- Chuyển Bài 2–4 sang khuôn nhiều lớp; viết Bài 5 trở đi theo khuôn này.
- Mỗi bài đọc mới đồng thời bổ sung ngân hàng từ vựng/ngữ pháp + annotation.
- Định nghĩa schema DB mở rộng (mục 5) trong `backend/`, seed từ dữ liệu hiện có
  (đề thi + bài học + từ vựng + ngữ pháp), giữ nguyên slug.

**Giai đoạn 2 — Supabase thật + tài khoản**
- Tạo project Supabase, nạp schema + seed, frontend đọc API thật (fallback JSON giữ lại).
- Đăng nhập, đồng bộ đánh dấu học lại / tiến độ / cài đặt theo tài khoản.
- Trang chi tiết từ vựng/ngữ pháp đầy đủ liên kết hai chiều; tìm kiếm toàn hệ thống.

**Giai đoạn 3 — mở rộng nội dung**
- Từ vựng theo chủ đề + nâng cao; ngữ pháp theo chủ đề/giáo trình; trang so sánh
  ngữ pháp giống nhau/dễ nhầm.
- Kaiwa + kính ngữ: bài hội thoại theo tình huống, bài tập đổi dạng thường ↔ kính ngữ.
- BJT/business: email, họp, báo cáo — tái dùng ngân hàng kính ngữ + từ vựng công sở.
- Audio nghe + hội thoại; SRS cho hàng đợi ôn tập.

**Giai đoạn 4 — cá nhân hóa**
- Gợi ý bài học theo điểm yếu (từ lịch sử làm sai + đánh dấu), lộ trình học theo
  mục tiêu (kỳ thi, công việc, hội thoại), thống kê tiến độ.

## 8. Quyết định cần chốt khi triển khai

- Nguồn tư liệu từ vựng/ngữ pháp hệ thống (ngân hàng đề sẵn có / tài liệu của người
  học / biên soạn giáo trình chuẩn) — ảnh hưởng tốc độ dày ngân hàng ở giai đoạn 3.
- Mức độ cấu trúc hóa nội dung bài học: markdown + annotation (linh hoạt, soạn nhanh)
  hay khối cấu trúc JSONB (chặt, render đa dạng hơn) — đề xuất: markdown cho thân bài,
  annotation và metadata tách bảng riêng.
- Khi nào mở đăng nhập người dùng (giai đoạn 2) và chính sách dữ liệu cá nhân.
