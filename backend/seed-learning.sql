-- seed-learning.sql — Dữ liệu mẫu hệ thống học (chạy sau schema-learning.sql).
-- Idempotent: on conflict do nothing. Nội dung mẫu thật từ mockup/bài học hiện có.

INSERT INTO programs (slug, name, name_vi, color, sort_order) VALUES
  ('jlpt','JLPT','Luyện thi JLPT','coral',1),
  ('bjt','BJT','Tiếng Nhật công sở BJT','grape',2),
  ('keigo','Tôn kính ngữ','Tôn kính ngữ','amber',3),
  ('kaiwa','Kaiwa','Kaiwa hội thoại','teal',4)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO levels (id, program_slug, code, name, sort_order) VALUES
  ('jlpt-n5','jlpt','N5','Sơ cấp 1',1),('jlpt-n4','jlpt','N4','Sơ cấp 2',2),
  ('jlpt-n3','jlpt','N3','Trung cấp',3),('jlpt-n2','jlpt','N2','Trung cao cấp',4),
  ('jlpt-n1','jlpt','N1','Cao cấp',5),
  ('bjt-j5','bjt','J5','0–200',1),('bjt-j4','bjt','J4','200–320',2),
  ('bjt-j3','bjt','J3','320–420',3),('bjt-j2','bjt','J2','420–530',4),
  ('bjt-j1','bjt','J1','530–600',5),('bjt-j1plus','bjt','J1+','600–800',6)
ON CONFLICT (id) DO NOTHING;

INSERT INTO topics (slug, name, sort_order) VALUES
  ('cong-viec','Công việc',1),('doi-song','Đời sống',2),('email','Email',3),
  ('dien-thoai','Điện thoại',4),('hop','Họp hành',5)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO books (slug, title, title_vi, program_slug, level_from, level_to, description, sort_order) VALUES
  ('minna-1','みんなの日本語 I','Minna no Nihongo I','jlpt','N5','N5','Bộ kinh điển cho người mới, bài 1–25',1),
  ('minna-2','みんなの日本語 II','Minna no Nihongo II','jlpt','N4','N4','Bài 26–50',2),
  ('dekiru','できる日本語','Dekiru Nihongo','jlpt','N5','N3','Học theo tình huống giao tiếp thật',3),
  ('marugoto','まるごと','Marugoto','jlpt','N5','N3','Ngôn ngữ + văn hóa',4),
  ('shinkanzen','新完全マスター','Shin Kanzen Master','jlpt','N3','N1','Luyện thi theo tuần',5),
  ('somatome','日本語総まとめ','Nihongo So-matome','jlpt','N3','N1','Ôn cấp tốc 6–8 tuần',6)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO courses (slug, title, program_slug, level_id, book_slug, axis, sort_order) VALUES
  ('minna-2-course','みんなの日本語 II','jlpt','jlpt-n4','minna-2','book',1),
  ('vocab-n2-work','Từ vựng N2 — Chủ đề Công việc','jlpt','jlpt-n2',NULL,'topic',2),
  ('grammar-n2-confusable','Ngữ pháp N2 — Nhóm dễ nhầm','jlpt','jlpt-n2',NULL,'level',3),
  ('reading-n1','読解 N1 — Dạy cách đọc','jlpt','jlpt-n1',NULL,'level',4)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO chapters (id, course_slug, title, sort_order) VALUES
  ('minna2-ch1','minna-2-course','Chương 1 · Bài 26–30',1),
  ('minna2-ch2','minna-2-course','Chương 2 · Bài 31–35',2)
ON CONFLICT (id) DO NOTHING;

INSERT INTO lessons (slug, chapter_id, course_slug, title, objective, book_lesson_no, minutes, sort_order) VALUES
  ('minna2-l26','minna2-ch1','minna-2-course','〜んです','Giải thích lý do, hỏi han quan tâm',26,25,1),
  ('minna2-l27','minna2-ch1','minna-2-course','可能形','Thể khả năng',27,25,2),
  ('minna2-l28','minna2-ch1','minna-2-course','〜ながら','Vừa làm việc này vừa làm việc kia',28,25,3),
  ('minna2-l29','minna2-ch1','minna-2-course','〜てしまう・〜ておく・〜てみる','Hoàn tất, chuẩn bị trước, thử làm',29,25,4),
  ('minna2-l30','minna2-ch1','minna-2-course','〜てあります','Trạng thái do ai đó cố ý tạo ra',30,25,5),
  ('minna2-l31','minna2-ch2','minna-2-course','意向形','Thể ý chí, rủ rê và dự định',31,25,1),
  ('minna2-l35','minna2-ch2','minna-2-course','条件形 〜ば','Câu điều kiện, so sánh với 〜たら',35,25,5)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO vocabulary (slug, word, reading, meaning_vi, level_id, topic_slug, collocations, sort_order) VALUES
  ('gijiroku','議事録','ぎじろく','biên bản cuộc họp','jlpt-n2','cong-viec','[{"jp":"議事録を共有する","vi":"chia sẻ biên bản họp"}]',1),
  ('orikaeshi','折り返し','おりかえし','gọi lại ngay sau đó','jlpt-n2','dien-thoai','[{"jp":"折り返しご連絡します","vi":"tôi sẽ gọi lại ngay"}]',2),
  ('taiou','対応','たいおう','xử lý, ứng phó','jlpt-n2','cong-viec','[{"jp":"問題に対応する","vi":"xử lý vấn đề"}]',3),
  ('shounin','承認','しょうにん','phê duyệt','jlpt-n2','cong-viec','[{"jp":"部長の承認を得る","vi":"được trưởng phòng phê duyệt"}]',4),
  ('shinchoku','進捗','しんちょく','tiến độ công việc','jlpt-n1','hop','[{"jp":"進捗を報告する","vi":"báo cáo tiến độ"}]',5),
  ('kakunin','確認','かくにん','xác nhận','jlpt-n2','cong-viec','[{"jp":"確認をお願いします","vi":"nhờ xác nhận giúp"}]',6),
  ('kentou','検討','けんとう','cân nhắc, xem xét','jlpt-n2','cong-viec','[{"jp":"検討中です","vi":"đang xem xét"}]',7),
  ('kyouyuu','共有','きょうゆう','chia sẻ','jlpt-n2','cong-viec','[{"jp":"情報を共有する","vi":"chia sẻ thông tin"}]',8),
  ('chousei','調整','ちょうせい','điều chỉnh, sắp xếp','jlpt-n2','cong-viec','[{"jp":"日程を調整する","vi":"sắp xếp lịch trình"}]',9),
  ('houkoku','報告','ほうこく','báo cáo','jlpt-n2','hop','[{"jp":"結果を報告する","vi":"báo cáo kết quả"}]',10),
  ('kowareru','壊れる','こわれる','bị hỏng','jlpt-n4','doi-song','[]',11),
  ('otosu','落とす','おとす','làm rơi','jlpt-n4','doi-song','[]',12),
  ('wasureru','忘れる','わすれる','quên','jlpt-n4','doi-song','[]',13),
  ('katazukeru','片付ける','かたづける','dọn dẹp','jlpt-n4','doi-song','[{"jp":"机を片付ける","vi":"dọn mặt bàn"}]',14)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO grammar_points (slug, pattern, meaning_vi, level_id, explanation, sort_order) VALUES
  ('wake-da','〜わけだ','kết luận rút ra từ thực tế: thảo nào, hóa ra là','jlpt-n2','Thấy thực tế rồi mới hiểu lý do.',1),
  ('hazu-da','〜はずだ','kỳ vọng theo logic: chắc là, đáng lẽ phải','jlpt-n2','Dự đoán có căn cứ, chưa kiểm chứng.',2),
  ('te-shimau','〜てしまう','làm xong hẳn, hoặc lỡ làm điều không mong muốn','jlpt-n4','みんなの日本語 II bài 29.',3),
  ('te-oku','〜ておく','làm sẵn để chuẩn bị trước','jlpt-n4','みんなの日本語 II bài 29.',4),
  ('te-miru','〜てみる','thử làm xem sao','jlpt-n4','みんなの日本語 II bài 29.',5),
  ('zaru-wo-enai','〜ざるを得ない','buộc phải làm, không còn lựa chọn khác','jlpt-n1','Văn viết trang trọng.',6),
  ('itadakemasu-ka','〜いただけますか','nhờ vả lịch sự với cấp trên, khách hàng','jlpt-n2','Khiêm nhường ngữ: hạ mình để nâng người nghe.',7),
  ('ika-ni-ka','いかに〜か','… đến mức nào','jlpt-n1','Nhấn mạnh mức độ trong văn viết.',8)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO kanji (slug, on_reading, kun_reading, meaning_vi, radical, strokes, level_id, sort_order) VALUES
  ('議','ギ',NULL,'bàn bạc','言',20,'jlpt-n2',1),
  ('認','ニン','みとめる','thừa nhận','言',14,'jlpt-n2',2),
  ('応','オウ','こたえる','ứng phó','心',7,'jlpt-n2',3),
  ('承','ショウ','うけたまわる','tiếp nhận','手',8,'jlpt-n2',4),
  ('渉','ショウ',NULL,'giao thiệp','水',11,'jlpt-n1',5),
  ('請','セイ','こう','thỉnh cầu','言',15,'jlpt-n1',6),
  ('情','ジョウ','なさけ','tình cảm','心',11,'jlpt-n2',7),
  ('報','ホウ','むくいる','thông báo','土',12,'jlpt-n2',8)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO reading_passages (slug, title, level_id, mondai, source, disputed, sort_order) VALUES
  ('reading-n1-l1','Bài 1 · 問題8 — Ý chính của đoạn văn','jlpt-n1','問題8','2015-12 Q46',false,1),
  ('reading-n1-l2','Bài 2 · 問題7 「寂しい片耳」','jlpt-n1','問題7','2024-12 Q41–44',false,2),
  ('reading-n1-l3','Bài 3 · 問題9 押井守「勝負を諦めてはいけない」','jlpt-n1','問題9','2015-12 Q50–52',true,3),
  ('reading-n1-l4','Bài 4 · 問題9 — Tâm lý học và quyết định','jlpt-n1','問題9','2015-12 Q53–55',true,4)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO tags (slug, name, kind) VALUES
  ('de-nham','dễ nhầm','warning'),('hay-sai','hay sai','warning'),
  ('kinh-ngu','kính ngữ','skill'),('bjt','BJT','skill'),('van-viet','văn viết','skill')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO entity_tags (entity_type, entity_slug, tag_slug) VALUES
  ('grammar','wake-da','de-nham'),('grammar','hazu-da','de-nham'),
  ('grammar','itadakemasu-ka','kinh-ngu'),('grammar','itadakemasu-ka','bjt'),
  ('grammar','zaru-wo-enai','van-viet'),('vocabulary','orikaeshi','hay-sai')
ON CONFLICT DO NOTHING;

INSERT INTO entity_relations (from_type, from_slug, relation, to_type, to_slug) VALUES
  ('grammar','wake-da','confused_with','grammar','hazu-da'),
  ('grammar','hazu-da','confused_with','grammar','wake-da'),
  ('grammar','te-shimau','in_lesson','lesson','minna2-l29'),
  ('grammar','te-oku','in_lesson','lesson','minna2-l29'),
  ('grammar','te-miru','in_lesson','lesson','minna2-l29'),
  ('vocabulary','katazukeru','in_lesson','lesson','minna2-l29'),
  ('vocabulary','gijiroku','contains','kanji','議'),
  ('vocabulary','taiou','contains','kanji','応')
ON CONFLICT DO NOTHING;
