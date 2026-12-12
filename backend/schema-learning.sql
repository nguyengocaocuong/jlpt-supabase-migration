-- ============================================================================
-- schema-learning.sql — Hệ thống học mở rộng (chương trình → cấp độ → cách học
-- → khóa/giáo trình → chương → bài → bước) + tiến độ người dùng.
-- Chạy sau schema.sql. Idempotent: chạy lại không lỗi, không xóa dữ liệu.
-- Nguyên tắc: slug ổn định làm khóa nghiệp vụ; nội dung linh hoạt để JSONB;
-- mọi entity học đều gắn được tag và quan hệ chéo (entity_relations) để
-- từ/ngữ pháp/kanji/bài đọc/câu đề liên kết hai chiều.
-- ============================================================================

-- Chương trình: JLPT, BJT, Tôn kính ngữ, Kaiwa
CREATE TABLE IF NOT EXISTS programs (
  slug        TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  name_vi     TEXT,
  description TEXT,
  color       TEXT,
  sort_order  INT DEFAULT 0
);

-- Cấp độ trong chương trình: JLPT N5..N1, BJT J5..J1+, kính ngữ theo hệ...
CREATE TABLE IF NOT EXISTS levels (
  id          TEXT PRIMARY KEY,            -- vd 'jlpt-n2', 'bjt-j2'
  program_slug TEXT NOT NULL REFERENCES programs(slug),
  code        TEXT NOT NULL,               -- 'N2', 'J2'
  name        TEXT,
  sort_order  INT DEFAULT 0,
  UNIQUE (program_slug, code)
);

-- Chủ đề học (Công việc, Đời sống, Email...)
CREATE TABLE IF NOT EXISTS topics (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  sort_order INT DEFAULT 0
);

-- Bộ giáo trình (みんなの日本語 I/II, できる日本語, 新完全マスター...)
-- Chỉ lưu metadata vị trí đối chiếu; nội dung giải thích tự biên soạn.
CREATE TABLE IF NOT EXISTS books (
  slug        TEXT PRIMARY KEY,
  title       TEXT NOT NULL,
  title_vi    TEXT,
  program_slug TEXT REFERENCES programs(slug),
  level_from  TEXT,
  level_to    TEXT,
  description TEXT,
  sort_order  INT DEFAULT 0
);

-- Khóa học: một đường học cụ thể (theo cấp độ / chủ đề / giáo trình / tình huống)
CREATE TABLE IF NOT EXISTS courses (
  slug        TEXT PRIMARY KEY,
  title       TEXT NOT NULL,
  program_slug TEXT REFERENCES programs(slug),
  level_id    TEXT REFERENCES levels(id),
  book_slug   TEXT REFERENCES books(slug),
  topic_slug  TEXT REFERENCES topics(slug),
  axis        TEXT NOT NULL DEFAULT 'level',  -- level|topic|book|situation|mixed
  description TEXT,
  sort_order  INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS chapters (
  id          TEXT PRIMARY KEY,            -- vd 'minna2-ch1'
  course_slug TEXT NOT NULL REFERENCES courses(slug),
  title       TEXT NOT NULL,
  sort_order  INT DEFAULT 0
);

-- Bài học: 5-15 phút, một mục tiêu; book_lesson_no = số bài trong sách nếu có
CREATE TABLE IF NOT EXISTS lessons (
  slug          TEXT PRIMARY KEY,
  chapter_id    TEXT REFERENCES chapters(id),
  course_slug   TEXT REFERENCES courses(slug),
  title         TEXT NOT NULL,
  objective     TEXT,
  book_lesson_no INT,
  minutes       INT,
  sort_order    INT DEFAULT 0,
  content       JSONB DEFAULT '{}'::jsonb   -- các bước học: mục tiêu, học mới, luyện...
);

-- Từ vựng
CREATE TABLE IF NOT EXISTS vocabulary (
  slug        TEXT PRIMARY KEY,            -- vd 'gijiroku'
  word        TEXT NOT NULL,
  reading     TEXT,
  meaning_vi  TEXT,
  level_id    TEXT REFERENCES levels(id),
  topic_slug  TEXT REFERENCES topics(slug),
  collocations JSONB DEFAULT '[]'::jsonb,  -- cụm cố định + ví dụ
  forms       JSONB DEFAULT '{}'::jsonb,   -- biến thể kính ngữ / hội thoại thường
  source      TEXT,
  sort_order  INT DEFAULT 0
);

-- Mẫu ngữ pháp
CREATE TABLE IF NOT EXISTS grammar_points (
  slug        TEXT PRIMARY KEY,            -- vd 'wake-da'
  pattern     TEXT NOT NULL,
  meaning_vi  TEXT,
  level_id    TEXT REFERENCES levels(id),
  explanation TEXT,
  forms       JSONB DEFAULT '{}'::jsonb,   -- kính ngữ / văn viết / hội thoại
  source      TEXT,
  sort_order  INT DEFAULT 0
);

-- Kanji
CREATE TABLE IF NOT EXISTS kanji (
  slug       TEXT PRIMARY KEY,             -- chính chữ, vd '議'
  on_reading TEXT,
  kun_reading TEXT,
  meaning_vi TEXT,
  radical    TEXT,
  strokes    INT,
  level_id   TEXT REFERENCES levels(id),
  sort_order INT DEFAULT 0
);

-- Bài đọc hiểu / đọc mở rộng
CREATE TABLE IF NOT EXISTS reading_passages (
  slug       TEXT PRIMARY KEY,
  title      TEXT NOT NULL,
  level_id   TEXT REFERENCES levels(id),
  mondai     TEXT,                          -- 問題7..13 hoặc 'extensive'
  body       TEXT,
  translation_vi TEXT,
  annotations JSONB DEFAULT '[]'::jsonb,    -- chú thích từng câu/đoạn
  source     TEXT,
  disputed   BOOLEAN DEFAULT false,
  sort_order INT DEFAULT 0
);

-- Tag tự do gắn cho mọi entity
CREATE TABLE IF NOT EXISTS tags (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  kind TEXT DEFAULT 'topic'                 -- topic|status|skill|warning
);
CREATE TABLE IF NOT EXISTS entity_tags (
  entity_type TEXT NOT NULL,                -- vocabulary|grammar|kanji|reading|lesson|question
  entity_slug TEXT NOT NULL,
  tag_slug    TEXT NOT NULL REFERENCES tags(slug),
  PRIMARY KEY (entity_type, entity_slug, tag_slug)
);

-- Quan hệ chéo: từ thuộc bài nào, mẫu dễ nhầm mẫu nào, câu đề hỏi mẫu nào...
CREATE TABLE IF NOT EXISTS entity_relations (
  from_type TEXT NOT NULL,
  from_slug TEXT NOT NULL,
  relation  TEXT NOT NULL,                  -- in_lesson|confused_with|tested_in|keigo_form|contains
  to_type   TEXT NOT NULL,
  to_slug   TEXT NOT NULL,
  PRIMARY KEY (from_type, from_slug, relation, to_type, to_slug)
);

-- ===== Tiến độ người dùng (RLS: chỉ chủ sở hữu) =====
CREATE TABLE IF NOT EXISTS review_marks (
  user_id     UUID NOT NULL,
  entity_type TEXT NOT NULL,
  entity_slug TEXT NOT NULL,
  reason      TEXT DEFAULT 'unknown',       -- unknown|wrong|bookmark
  created_at  TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (user_id, entity_type, entity_slug)
);

CREATE TABLE IF NOT EXISTS srs_states (
  user_id     UUID NOT NULL,
  entity_type TEXT NOT NULL,
  entity_slug TEXT NOT NULL,
  due_at      TIMESTAMPTZ,
  interval_days REAL DEFAULT 0,
  ease        REAL DEFAULT 2.5,
  reps        INT DEFAULT 0,
  lapses      INT DEFAULT 0,
  updated_at  TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (user_id, entity_type, entity_slug)
);

CREATE TABLE IF NOT EXISTS review_logs (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id     UUID NOT NULL,
  entity_type TEXT NOT NULL,
  entity_slug TEXT NOT NULL,
  grade       INT NOT NULL,                 -- 0 quên .. 3 nhớ tốt
  reviewed_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS attempts (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id     UUID NOT NULL,
  kind        TEXT NOT NULL,                -- exam|lesson|checkpoint|mock
  ref_slug    TEXT,
  score       REAL,
  detail      JSONB DEFAULT '{}'::jsonb,
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_settings (
  user_id     UUID PRIMARY KEY,
  display_mode TEXT DEFAULT 'furigana',     -- kanji|furigana|hiragana
  theme       TEXT DEFAULT 'light',
  accent      TEXT DEFAULT 'coral',
  goal        JSONB DEFAULT '{}'::jsonb,
  updated_at  TIMESTAMPTZ DEFAULT now()
);

-- ===== RLS + GRANT =====
ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE vocabulary ENABLE ROW LEVEL SECURITY;
ALTER TABLE grammar_points ENABLE ROW LEVEL SECURITY;
ALTER TABLE kanji ENABLE ROW LEVEL SECURITY;
ALTER TABLE reading_passages ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE entity_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE entity_relations ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE srs_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['programs','levels','topics','books','courses','chapters',
    'lessons','vocabulary','grammar_points','kanji','reading_passages','tags',
    'entity_tags','entity_relations']
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS public_read ON %I', t);
    EXECUTE format('CREATE POLICY public_read ON %I FOR SELECT USING (true)', t);
    EXECUTE format('GRANT SELECT ON %I TO anon, authenticated', t);
  END LOOP;
  FOREACH t IN ARRAY ARRAY['review_marks','srs_states','review_logs','attempts','user_settings']
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS owner_all ON %I', t);
    EXECUTE format('CREATE POLICY owner_all ON %I FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id)', t);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON %I TO authenticated', t);
  END LOOP;
END $$;
