-- ============================================================================
-- schema.sql — Migration cho web luyện đề JLPT (PostgreSQL / Supabase)
-- ============================================================================
-- Mục đích: lưu toàn bộ ngân hàng đề thi JLPT N1 + N2 đã audit để web luyện
-- đề đọc/ghi qua Supabase thay cho file JSON tĩnh.
--
-- Dữ liệu nguồn (đã audit kỹ, dùng đúng các con số này):
--   ~/workspace/jlpt-practice/data/
--   - 110 file exam-*.json + mondai7-batch6.json (CHỈ batch6; batch1–5 là
--     bản trùng, thư mục fragments/ là file trung gian có answer null —
--     seed sẽ KHÔNG đọc chúng).
--   - Sau khi gộp: N1 30 kỳ / 2.355 câu, N2 30 kỳ / 1.294 câu,
--     tổng 3.649 câu, question id duy nhất toàn cục, 0 câu answer null.
--
-- Cách chạy:
--   - Chạy toàn bộ file này trong Supabase SQL Editor (hoặc psql) với
--     quyền postgres / service_role.
--   - Script chạy lại được (idempotent): chạy lần 2 không lỗi, không tạo
--     trùng bảng/policy/index/trigger. Nó KHÔNG xóa dữ liệu đã seed
--     (không có DROP TABLE).
--   - Sau đó chạy seed (xem thư mục seed/ cùng gói migration).
--
-- Quy ước chung:
--   - Tên cột snake_case. JSON trong dữ liệu gốc giữ nguyên dạng JSONB
--     để không mất thông tin (options, passages, meta).
--   - Mọi cột TEXT/JSONB đều nullable trừ khi ghi rõ NOT NULL: dữ liệu
--     gốc thiếu nhiều trường (xem ghi chú từng bảng) nên schema phải
--     chấp nhận thiếu, không ép NOT NULL rồi làm seed lỗi.
-- ============================================================================


-- ============================================================================
-- 1. exams — một kỳ thi (một đề của một cấp độ, một kỳ)
-- ============================================================================
-- Map từ JSON gốc:
--   - Exam id trong JSON thô KHÔNG thống nhất: file p1-6 dùng "2024-12",
--     mondai7 dùng "2024-12-mondai7", listening dùng "2024-12-n1",
--     N2 dùng "2024-12-n2". Seed sẽ chuẩn hóa thành id dạng
--     "N1-2024-12" / "N2-2024-12" (level + "-" + session).
--   - Cột session tách riêng ("2024-12") để lọc/sắp xếp theo kỳ mà
--     không phải parse id; cột level tách riêng để lọc theo cấp độ.
--   - UNIQUE(level, session): mỗi cấp độ chỉ có tối đa 1 đề cho 1 kỳ —
--     đây là khóa nghiệp vụ thật, chặn seed trùng kỳ.
--   - title NOT NULL: seed tự sinh, vd "JLPT N1 — Tháng 12/2024"
--     (JSON gốc không có title sẵn cho exam).
--   - exam_date: ngày thi thực tế nếu biết (vd 2024-12-01); có thể
--     NULL vì không phải kỳ nào cũng xác định được ngày chính xác.
--   - notes: ghi chú biên tập (vd nguồn đề, kỳ thiếu phần nào).
CREATE TABLE IF NOT EXISTS exams (
  id         TEXT PRIMARY KEY,              -- vd "N1-2024-12", "N2-2024-12"
  session    TEXT NOT NULL,                 -- vd "2024-12"
  level      TEXT NOT NULL CHECK (level IN ('N1', 'N2')),
  title      TEXT NOT NULL,                 -- vd "JLPT N1 — Tháng 12/2024"
  exam_date  DATE,                          -- ngày thi, có thể NULL
  notes      TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (level, session)
);

COMMENT ON TABLE exams IS 'Một kỳ thi JLPT: một cấp độ (N1/N2) trong một kỳ (session). 60 kỳ: N1 30 kỳ, N2 30 kỳ.';
COMMENT ON COLUMN exams.id IS 'Khóa chính đã chuẩn hóa: LEVEL-SESSION, vd N1-2024-12. JSON gốc dùng nhiều dạng id khác nhau (2024-12, 2024-12-mondai7, 2024-12-n1, 2024-12-n2) nên seed chuẩn hóa về dạng này.';
COMMENT ON COLUMN exams.session IS 'Kỳ thi dạng YYYY-MM, vd 2024-12. Tách riêng khỏi id để lọc/sắp xếp theo kỳ.';
COMMENT ON COLUMN exams.level IS 'Cấp độ: N1 hoặc N2.';
COMMENT ON COLUMN exams.exam_date IS 'Ngày thi thực tế nếu biết; NULL nếu không xác định được.';


-- ============================================================================
-- 2. sections — section trong một kỳ thi
-- ============================================================================
-- Map từ JSON gốc:
--   - Section id: "language-reading" (N1: ngôn ngữ + đọc hiểu gộp),
--     "listening" (N1: nghe), "language" (N2: ngôn ngữ).
--   - PK composite (exam_id, id): id section chỉ duy nhất trong phạm vi
--     một kỳ thi, không duy nhất toàn cục.
--   - name: tên gốc trong JSON, có thể NULL (section nghe 2017-12 thiếu
--     cả name lẫn time) — vì vậy KHÔNG đặt NOT NULL.
--   - name_vi: tên tiếng Việt do seed điền (vd "Ngôn ngữ & Đọc hiểu",
--     "Nghe", "Ngôn ngữ") để app hiển thị; NULL nếu seed chưa điền.
--   - time_minutes: thời gian làm bài (phút), NULL được — N2 luôn NULL
--     (JSON N2 không có giờ section), N1 nghe 2017-12 cũng thiếu.
--   - sort_order: thứ tự hiển thị section trong đề (ngôn ngữ/đọc
--     trước, nghe sau).
CREATE TABLE IF NOT EXISTS sections (
  exam_id      TEXT NOT NULL REFERENCES exams (id) ON DELETE CASCADE,
  id           TEXT NOT NULL,               -- vd "language-reading", "listening", "language"
  sort_order   INT NOT NULL,
  name         TEXT,                        -- tên gốc; NULL được (nghe 2017-12 thiếu name)
  name_vi      TEXT,                        -- tên tiếng Việt để hiển thị
  time_minutes INT,                         -- phút; NULL được (N2 luôn NULL)
  PRIMARY KEY (exam_id, id)
);

COMMENT ON TABLE sections IS 'Section trong một kỳ thi: N1 có language-reading + listening, N2 có language. PK composite vì id section chỉ duy nhất trong một kỳ.';
COMMENT ON COLUMN sections.time_minutes IS 'Thời gian làm bài (phút). Nullable: N2 luôn NULL trong JSON gốc; section nghe 2017-12 thiếu cả name lẫn time.';


-- ============================================================================
-- 3. parts — part (問題) trong một section
-- ============================================================================
-- Map từ JSON gốc — ĐÂY LÀ QUYẾT ĐỊNH QUAN TRỌNG NHẤT CỦA SCHEMA:
--
--   * Vì sao part KHÔNG có PK đơn lẻ mà PK là (exam_id, section_id, id)?
--     Part id là "p1"–"p13" (ngôn ngữ/đọc) và "l1"–"l5" (nghe trong đề
--     full). NHƯNG file nghe rời dùng "p1"–"p5" cho phần nghe — TRÙNG id
--     với part ngôn ngữ "p1"–"p5" của cùng kỳ thi. Nếu part chỉ có PK là
--     (exam_id, id) thì p1 nghe và p1 ngôn ngữ sẽ đụng nhau, seed lỗi
--     hoặc ghi đè mất một part. Vì vậy PK phải gồm cả section_id:
--     (exam_id, section_id, id) mới phân biệt được "p1 của section
--     language-reading" với "p1 của section listening". Mọi FK từ
--     questions cũng phải dùng đủ 3 cột này (xem bảng questions).
--
--   * Vì sao title và type nullable?
--     228 part N1 + 210 part N2 không có cả title lẫn type trong JSON
--     gốc. Seed sẽ tự suy: title = "問題N" từ id (vd p3 → "問題3"),
--     type suy từ section/part (vd reading-kanji, fill-word,
--     paraphrase, usage, grammar, ordering, cloze, reading,
--     reading-short, listening). Nhưng vì giá trị này là SUY RA chứ
--     không có trong nguồn, schema để NULL được để không ép buộc dữ
--     liệu không có thật; app hiển thị fallback "問題N" khi title NULL.
--
--   * passage (TEXT) vs passages (JSONB):
--     - passage: đoạn văn đơn, chỉ có ở 28 part cloze p7.
--     - passages: mảng các đoạn văn, chỉ có ở 12 part đọc hiểu trong
--       2 đề full (dạng JSONB array, mỗi phần tử là một đoạn/bài đọc).
--     - 35 part có "passages": [] (mảng rỗng) — giữ nguyên mảng rỗng,
--       khác với NULL (NULL = JSON gốc không có key này).
--     Hai cột tồn tại song song vì JSON gốc dùng hai hình thức khác
--     nhau; không gộp để tránh mất cấu trúc gốc.
--
--   * meta (JSONB, mặc định '{}'): giữ các key lạ trong JSON gốc mà
--     không có cột riêng, để không mất thông tin biên tập:
--     - "uncertain": mảng ghi chú biên tập (10 part trong 2 đề full).
--     - "note": chú thích 注 của part p7 kỳ 2016-07.
--     - "timeMinutes": giờ làm bài ở cấp part, trùng giờ section
--       (10 part) — giữ lại để đối chiếu, không dùng làm giờ chính.
--     Seed chỉ đưa các key này vào meta, không tạo cột riêng cho chúng.
CREATE TABLE IF NOT EXISTS parts (
  exam_id        TEXT NOT NULL,
  section_id     TEXT NOT NULL,
  id             TEXT NOT NULL,             -- vd "p1".."p13", "l1".."l5" (nghe rời dùng "p1".."p5")
  sort_order     INT NOT NULL,
  title          TEXT,                      -- vd "問題1"; NULL được (438 part thiếu title/type)
  type           TEXT,                      -- vd reading-kanji, fill-word, paraphrase, usage, grammar, ordering, cloze, reading, reading-short, listening; NULL được
  instruction    TEXT,                      -- hướng dẫn làm bài (tiếng Nhật, nếu có trong JSON)
  instruction_vi TEXT,                      -- hướng dẫn dịch tiếng Việt (seed/app điền sau)
  passage        TEXT,                      -- đoạn văn đơn; chỉ 28 part cloze p7 có
  passages       JSONB,                     -- mảng đoạn văn; 12 part đọc hiểu trong 2 đề full có; [] = mảng rỗng trong JSON gốc, NULL = không có key
  meta           JSONB NOT NULL DEFAULT '{}', -- key lạ: uncertain, note, timeMinutes, ...
  PRIMARY KEY (exam_id, section_id, id),
  FOREIGN KEY (exam_id, section_id)
    REFERENCES sections (exam_id, id) ON DELETE CASCADE
);

COMMENT ON TABLE parts IS 'Part (問題) trong một section. PK composite (exam_id, section_id, id) vì file nghe rời dùng p1–p5 trùng id với part ngôn ngữ p1–p5 của cùng kỳ thi.';
COMMENT ON COLUMN parts.title IS 'Tiêu đề part, vd 問題1. Nullable: 228 part N1 + 210 part N2 thiếu cả title lẫn type trong JSON gốc; seed tự suy 問題N từ id.';
COMMENT ON COLUMN parts.type IS 'Loại part: reading-kanji, fill-word, paraphrase, usage, grammar, ordering, cloze, reading, reading-short, listening. Nullable vì JSON gốc thiếu; seed suy từ section/part.';
COMMENT ON COLUMN parts.passage IS 'Đoạn văn đơn (TEXT), chỉ 28 part cloze p7 có.';
COMMENT ON COLUMN parts.passages IS 'Mảng đoạn văn (JSONB array), chỉ 12 part đọc hiểu trong 2 đề full có. Phân biệt [] (mảng rỗng trong JSON gốc) với NULL (không có key).';
COMMENT ON COLUMN parts.meta IS 'Key lạ trong JSON gốc giữ nguyên: uncertain (ghi chú biên tập, 10 part), note (chú thích 注, p7 2016-07), timeMinutes (giờ part, trùng giờ section, 10 part).';


-- ============================================================================
-- 4. questions — câu hỏi (đơn vị nhỏ nhất, có đáp án + lời giải)
-- ============================================================================
-- Map từ JSON gốc:
--   - id TEXT PRIMARY KEY: id câu hỏi gốc, DUY NHẤT TOÀN CỤC
--     (vd "2024-12-q41", "2024-12-n1-q71", "2024-12-n2-q1").
--     Tổng 3.649 id không trùng nhau nên dùng thẳng làm PK, không cần
--     sinh UUID/số thứ tự mới — giữ id gốc để đối chiếu với JSON và
--     với audio (tên file mp3 map theo câu hỏi).
--   - exam_id / section_id / part_id: FK composite 3 cột về parts
--     (exam_id, section_id, id) — bắt buộc đủ 3 cột vì part PK là
--     composite (lý do ở bảng parts: p1 nghe vs p1 ngôn ngữ trùng id).
--   - number TEXT (KHÔNG phải INT): 3.645 câu có number là số nguyên,
--     nhưng 4 câu nghe 問題5-3 của 2 đề full có number là chuỗi
--     "3-1" / "3-2" (một câu hỏi lớn tách thành 2 câu con). Dùng INT
--     sẽ không chứa được 4 câu này; dùng TEXT chứa được cả hai dạng.
--     sort_order (INT) mới là thứ tự hiển thị thật trong part;
--     number chỉ là số câu hiển thị (vd "3-1").
--   - stem: đề bài/câu hỏi (tiếng Nhật). target: từ/cụm được hỏi
--     (vd từ gạch chân) — chỉ 24 câu có, còn lại NULL.
--   - options JSONB, mặc định '[]': 549 câu nghe có "options": []
--     (nghe không có phương án viết sẵn) — giữ mảng rỗng, khác NULL.
--   - answer INT 0-based (0–3), NULL được: dữ liệu hiện tại luôn có
--     đáp án (0 câu answer null sau audit), nhưng để NULL được để sau
--     này thêm câu chưa có đáp án chính thức; app tính điểm coi
--     answer NULL là unscored (không chấm, không tính đúng/sai).
--     CHECK (answer IS NULL OR answer BETWEEN 0 AND 3).
--   - answer_disputed BOOLEAN: đúng 10 câu có answerDisputed=true
--     trong JSON gốc (đáp án nguồn gây tranh cãi) — app hiển thị cảnh
--     báo, không dùng làm đáp án tuyệt đối. Có index riêng để lọc.
--   - answer_source TEXT: nguồn đáp án (vd "onjlpt", "MOJi recall")
--     để truy vết — đáp án hiển thị trên onjlpt.com KHÔNG phải đáp án
--     chính thức của JEES, cần ghi rõ nguồn khi đối chiếu.
--   - explanation TEXT: lời giải đã gộp từ thư mục explanations/ —
--     2.494 câu có, 1.155 câu nghe/mondai7/đọc hiểu chưa có → NULL.
--     NULL nghĩa là "chưa có lời giải", không phải "lời giải rỗng".
--   - audio_url / script: trong JSON gốc đều null (chưa có audio,
--     chưa có script nghe) → NULL cho tới bước audio sau này.
--     audio_url trỏ tới file trong Supabase Storage khi có.
--   - passage_ref TEXT: 195 câu có (tham chiếu tới đoạn văn nào của
--     part, vd bài đọc số mấy). option_count INT: 93 câu có (số phương
--     án ghi trong JSON gốc, để đối chiếu với độ dài options).
--   - meta JSONB: key lạ còn lại ở cấp câu hỏi (nếu có), mặc định '{}'.
--   - notes chỉ có ở 2 câu trong JSON gốc: nếu seed gặp, đưa vào meta
--     (dạng {"notes": ...}) thay vì tạo cột riêng cho 2 câu.
CREATE TABLE IF NOT EXISTS questions (
  id               TEXT PRIMARY KEY,        -- id gốc, duy nhất toàn cục, vd "2024-12-q41"
  exam_id          TEXT NOT NULL,
  section_id       TEXT NOT NULL,
  part_id          TEXT NOT NULL,
  number           TEXT NOT NULL,           -- số câu hiển thị; TEXT vì có "3-1"/"3-2" (4 câu nghe 問題5-3)
  sort_order       INT NOT NULL,            -- thứ tự hiển thị trong part
  stem             TEXT,                    -- đề bài
  target           TEXT,                    -- từ/cụm được hỏi; chỉ 24 câu có
  options          JSONB NOT NULL DEFAULT '[]', -- 549 câu nghe có options = []
  answer           INT CHECK (answer IS NULL OR (answer BETWEEN 0 AND 3)), -- 0-based; NULL = chưa có đáp án / unscored
  answer_disputed  BOOLEAN NOT NULL DEFAULT false, -- true ở đúng 10 câu
  answer_source    TEXT,                    -- nguồn đáp án, vd onjlpt / MOJi recall (không phải key chính thức JEES)
  explanation      TEXT,                    -- lời giải; NULL = chưa có (1.155 câu nghe/mondai7/đọc hiểu)
  audio_url        TEXT,                    -- NULL cho tới bước audio
  script           TEXT,                    -- script nghe; NULL cho tới bước audio/script
  passage_ref      TEXT,                    -- 195 câu có
  option_count     INT,                     -- 93 câu có
  meta             JSONB NOT NULL DEFAULT '{}', -- key lạ còn lại ở cấp câu hỏi; notes (2 câu) đưa vào đây
  FOREIGN KEY (exam_id, section_id, part_id)
    REFERENCES parts (exam_id, section_id, id) ON DELETE CASCADE
);

COMMENT ON TABLE questions IS 'Câu hỏi: 3.649 câu (N1 2.355 + N2 1.294), id gốc duy nhất toàn cục. FK composite 3 cột về parts vì part PK là composite.';
COMMENT ON COLUMN questions.number IS 'Số câu hiển thị, dạng TEXT vì 4 câu nghe 問題5-3 có number là chuỗi 3-1/3-2; thứ tự thật dùng sort_order.';
COMMENT ON COLUMN questions.answer IS 'Đáp án đúng, 0-based (0–3). NULL được: app coi là unscored (không chấm). Dữ liệu hiện tại luôn có đáp án (0 câu null sau audit).';
COMMENT ON COLUMN questions.answer_disputed IS 'Đáp án nguồn gây tranh cãi (answerDisputed=true, đúng 10 câu). App hiển thị cảnh báo khi gặp câu này.';
COMMENT ON COLUMN questions.explanation IS 'Lời giải đã gộp từ explanations/: 2.494 câu có, 1.155 câu nghe/mondai7/đọc hiểu chưa có (NULL).';
COMMENT ON COLUMN questions.audio_url IS 'URL file nghe trong Supabase Storage; NULL cho tới bước audio (xem bảng audio_files).';

-- Index tra cứu câu hỏi theo đề/section/part + thứ tự hiển thị
-- (truy vấn chính của app: lấy toàn bộ câu của một part theo thứ tự).
CREATE INDEX IF NOT EXISTS idx_questions_exam_section_part_order
  ON questions (exam_id, section_id, part_id, sort_order);

-- Index lọc câu tranh cãi (để app liệt kê/cảnh báo 10 câu answer_disputed).
CREATE INDEX IF NOT EXISTS idx_questions_answer_disputed
  ON questions (answer_disputed)
  WHERE answer_disputed = true;


-- ============================================================================
-- 5. audio_files — file nghe (mp3) gắn với câu hỏi
-- ============================================================================
-- Dùng ở BƯỚC AUDIO sau này; hiện seed để trống (chưa có file mp3 nào
-- được đưa lên Storage). Bảng tạo sẵn để bước audio chỉ việc INSERT,
-- không phải sửa schema.
--   - question_id: câu nghe mà file này phục vụ (1 câu có thể có nhiều
--     file nếu tách theo đoạn, vd mỗi file là một đoạn hội thoại).
--   - filename: tên file gốc, vd "md1-0.mp3".
--   - storage_path: đường dẫn trong Supabase Storage bucket,
--     vd "audio/listening/2024-12/l1-01.mp3" — app dùng đường dẫn này
--     (hoặc audio_url ở questions) để phát.
--   - duration_seconds: độ dài file (giây), điền khi có metadata mp3.
--   - UNIQUE(question_id, filename): một câu không có 2 file trùng tên.
CREATE TABLE IF NOT EXISTS audio_files (
  id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  question_id      TEXT NOT NULL REFERENCES questions (id) ON DELETE CASCADE,
  filename         TEXT NOT NULL,           -- vd "md1-0.mp3"
  duration_seconds INT,                     -- giây; NULL nếu chưa đo
  storage_path     TEXT NOT NULL,           -- vd "audio/listening/2024-12/l1-01.mp3"
  sort_order       INT NOT NULL DEFAULT 0   -- thứ tự phát khi 1 câu có nhiều file
);

COMMENT ON TABLE audio_files IS 'File nghe mp3 gắn với câu hỏi. Tạo sẵn cho bước audio sau này; hiện seed để trống (audio_url/script ở questions vẫn NULL).';
COMMENT ON COLUMN audio_files.storage_path IS 'Đường dẫn trong Supabase Storage bucket, vd audio/listening/2024-12/l1-01.mp3.';

-- UNIQUE(question_id, filename): khai báo inline bằng UNIQUE ở trên
-- không đặt được tên rõ ràng khi dùng CREATE TABLE IF NOT EXISTS chạy
-- lại, nên tạo bằng index unique có tên (idempotent).
CREATE UNIQUE INDEX IF NOT EXISTS uq_audio_files_question_filename
  ON audio_files (question_id, filename);

CREATE INDEX IF NOT EXISTS idx_audio_files_question_id
  ON audio_files (question_id);


-- ============================================================================
-- 6. Row Level Security (RLS) + trigger updated_at
-- ============================================================================
-- RLS:
--   - Bật RLS cho cả 5 bảng. Chỉ tạo policy SELECT cho role anon
--     (đọc công khai: web luyện đề cho mọi người xem đề/câu hỏi).
--   - KHÔNG tạo policy INSERT/UPDATE/DELETE cho anon hay authenticated:
--     người dùng web không được ghi dữ liệu đề thi qua API.
--   - Seed và mọi thao tác ghi dữ liệu (seed, sửa đáp án, thêm audio,
--     thêm lời giải) chạy bằng service_role key — service_role BYPASS
--     RLS mặc định trong Supabase nên không bị policy chặn.
--     TUYỆT ĐỐI KHÔNG dùng anon key để ghi: anon key chỉ có quyền
--     SELECT theo policy dưới đây, mọi INSERT/UPDATE/DELETE bằng anon
--     key sẽ bị chặn (lỗi 42501 / row-level security).
--   - Nếu sau này cần cho tài khoản đăng nhập ghi (vd lưu tiến độ làm
--     bài), tạo bảng riêng (vd user_progress) với policy theo
--     auth.uid() — KHÔNG mở policy ghi trên 5 bảng đề thi này.
ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE audio_files ENABLE ROW LEVEL SECURITY;

-- Policy đọc công khai cho anon (idempotent: xóa trước rồi tạo lại).
DROP POLICY IF EXISTS "Anon có thể đọc đề thi" ON exams;
CREATE POLICY "Anon có thể đọc đề thi"
  ON exams FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "Anon có thể đọc section" ON sections;
CREATE POLICY "Anon có thể đọc section"
  ON sections FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "Anon có thể đọc part" ON parts;
CREATE POLICY "Anon có thể đọc part"
  ON parts FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "Anon có thể đọc câu hỏi" ON questions;
CREATE POLICY "Anon có thể đọc câu hỏi"
  ON questions FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "Anon có thể đọc file nghe" ON audio_files;
CREATE POLICY "Anon có thể đọc file nghe"
  ON audio_files FOR SELECT TO anon USING (true);

-- View đếm số câu mỗi kỳ (api.md dùng cho danh sách kỳ thi).
-- Chỉ đọc; cấp SELECT cho anon để gọi qua PostgREST.
-- CREATE OR REPLACE nên chạy lại được.
CREATE OR REPLACE VIEW exam_question_counts AS
SELECT exam_id, COUNT(*) AS question_count
FROM questions
GROUP BY exam_id;

GRANT SELECT ON exam_question_counts TO anon;

-- Trigger updated_at cho exams: tự cập nhật updated_at mỗi lần sửa
-- một kỳ thi (vd sửa title/notes). Chỉ exams có updated_at nên chỉ
-- bảng này cần trigger; 4 bảng còn lại không có cột updated_at.
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

COMMENT ON FUNCTION set_updated_at() IS 'Cập nhật updated_at = now() mỗi lần UPDATE. Dùng cho bảng exams.';

DROP TRIGGER IF EXISTS trg_exams_updated_at ON exams;
CREATE TRIGGER trg_exams_updated_at
  BEFORE UPDATE ON exams
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();


-- ============================================================================
-- KIỂM CHỨNG NHANH (chạy sau khi seed xong — chỉ SELECT, không sửa dữ liệu)
-- ============================================================================
-- Kỳ vọng sau khi seed đúng toàn bộ dữ liệu đã audit:
--   - exams: 60 kỳ (N1 30, N2 30)
--   - questions: 3.649 câu (N1 2.355, N2 1.294)
--   - 0 câu answer null; đúng 10 câu answer_disputed = true
--   - 1.155 câu explanation null (nghe/mondai7/đọc hiểu chưa có lời giải)
--   - audio_files: 0 dòng (bước audio chưa chạy)
-- Nếu số nào lệch, kiểm tra lại seed: có thể seed đã đọc nhầm batch1–5
-- (bản trùng mondai7), thư mục fragments/ (answer null), hoặc chưa
-- chuẩn hóa exam id (2024-12 / 2024-12-mondai7 / 2024-12-n1 / 2024-12-n2
-- phải gộp thành N1-2024-12 / N2-2024-12).
--
--   -- Tổng số kỳ thi theo cấp độ (kỳ vọng: N1 30, N2 30, tổng 60)
--   SELECT level, COUNT(*) AS so_ky FROM exams GROUP BY level ORDER BY level;
--
--   -- Tổng số câu hỏi theo cấp độ (kỳ vọng: N1 2355, N2 1294, tổng 3649)
--   SELECT e.level, COUNT(q.id) AS so_cau
--     FROM questions q JOIN exams e ON e.id = q.exam_id
--     GROUP BY e.level ORDER BY e.level;
--
--   -- Số câu theo từng kỳ (kỳ vọng mỗi kỳ N1 ~79 câu, N2 ~43 câu;
--   -- kỳ nào lệch hẳn thì kiểm tra file JSON của kỳ đó)
--   SELECT exam_id, COUNT(*) AS so_cau
--     FROM questions GROUP BY exam_id ORDER BY exam_id;
--
--   -- Câu chưa có đáp án (kỳ vọng: 0)
--   SELECT COUNT(*) AS so_cau_chua_co_dap_an FROM questions WHERE answer IS NULL;
--
--   -- Câu đáp án tranh cãi (kỳ vọng: đúng 10)
--   SELECT id, exam_id, part_id, number, answer
--     FROM questions WHERE answer_disputed = true ORDER BY exam_id, sort_order;
--
--   -- Câu chưa có lời giải (kỳ vọng: 1155)
--   SELECT COUNT(*) AS so_cau_chua_co_loi_giai FROM questions WHERE explanation IS NULL;
--
--   -- Câu nghe chưa có audio/script (kỳ vọng: toàn bộ câu nghe, audio_files = 0)
--   SELECT COUNT(*) AS so_file_nghe FROM audio_files;
--   SELECT COUNT(*) AS so_cau_chua_co_audio FROM questions WHERE audio_url IS NULL;
--
--   -- Part thiếu title/type còn sót (để biết seed đã suy title/type chưa;
--   -- kỳ vọng sau seed: 0 nếu seed đã suy hết, nếu > 0 thì đó là part
--   -- seed chưa suy được — kiểm tra lại logic suy title/type của seed)
--   SELECT COUNT(*) AS so_part_thieu_title FROM parts WHERE title IS NULL;
--   SELECT COUNT(*) AS so_part_thieu_type FROM parts WHERE type IS NULL;
--
--   -- Section thiếu time (kỳ vọng: chỉ 30 section N2; section nghe
--   -- 2017-12 thiếu time trong JSON gốc nhưng seed đã điền 60 theo quy tắc)
--   SELECT exam_id, id, name FROM sections WHERE time_minutes IS NULL ORDER BY exam_id, sort_order;
-- ============================================================================

-- Quyền đọc cho frontend (publishable/anon key) và user đã đăng nhập.
-- RLS policy ở trên vẫn quyết định dòng nào đọc được; thiếu GRANT thì
-- PostgREST trả 42501 permission denied (phát hiện khi test thật 2026-12-12).
GRANT SELECT ON exams, sections, parts, questions, audio_files TO anon, authenticated;
GRANT SELECT ON exam_question_counts TO anon, authenticated;
