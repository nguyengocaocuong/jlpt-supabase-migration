# Kiểm chứng gói migration Supabase — web luyện đề JLPT

Ngày kiểm chứng: 2026-12-06 (tối). Người kiểm chứng: coordinator (kiểm tra độc lập
lại toàn bộ kết quả của 3 worker + chạy lại dry-run).
Phạm vi gói: CHỈ chuẩn bị code + script + tài liệu. Chưa tạo project Supabase,
chưa động vào 2 web artifact đang live, chưa sửa file phương án.

## 1. File trong gói

`~/workspace/goals/jlpt-n1-n2-past-paper-bank-and-practice-web/files/supabase-migration/`

| File | Nội dung |
|---|---|
| `schema.sql` (400 dòng) | DDL Postgres: 5 bảng + view `exam_question_counts` + RLS + trigger `updated_at` |
| `seed/seed.mjs` (825 dòng) | Script seed Node.js ESM, upsert theo PK, chunk 500, lazy import supabase-js |
| `seed/package.json` | Chỉ dependency `@supabase/supabase-js@^2.0.0`, scripts `seed` / `dry-run` |
| `seed/.env.example` | Mẫu `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (không key thật) |
| `seed/dry-run-report.json` | Báo cáo dry-run đầy đủ (22 checks, 27 warnings) |
| `api.md` | 3 endpoint đọc PostgREST + shape JSON trả về |
| `README.md` | Hướng dẫn 6 bước: tạo project → chạy schema → `.env` → seed → kiểm chứng |
| `verification.md` | File này |

## 2. Dry-run — chạy lại độc lập bởi coordinator: TẤT CẢ 22/22 CHECKS PASS

Lệnh: `cd seed && node seed.mjs --dry-run` (exit 0, chạy được khi chưa `npm install`
nhờ lazy import). Kết quả transform:

| Hạng mục | Kỳ vọng | Thực tế |
|---|---|---|
| Exams | 60 (N1 30, N2 30) | 60 (N1 30, N2 30) |
| Sections | 88 (language-reading 30, listening 28, language 30) | 88 |
| Parts | 570 | 570 |
| Questions | 3.649 (N1 2.355, N2 1.294) | 3.649 (N1 2.355, N2 1.294) |
| Id câu hỏi duy nhất | 3.649 distinct, 0 trùng | đúng |
| Exam trùng (level, session) | 0 | 0 |
| `answerDisputed = true` | đúng 10 id | đúng 10 id: 2015-12-q36/q37/q51/q54/q63, 2016-07-q36/q37, 2025-07-q8/q15/q20 |
| Câu có lời giải | 2.494 | 2.494 |
| Câu chưa có lời giải (NULL) | 1.155 | 1.155 (nghe 974, mondai7 p7 131, đọc hiểu p8–p13 50, ngoài 3 nhóm 0) |
| Lời giải mồ côi | 0 | 0 |
| Câu nghe có `audio_url` khác NULL | 0 | 0 |
| Câu `answer` NULL | 0 | 0 |
| Câu number chuỗi `'3-1'`/`'3-2'` | 4 | 4 (`2015-12-l5-03-1/03-2`, `2016-07-l5-03-1/03-2`) |
| Câu nghe `options = []` (gốc) | 549 | 549 |
| Section `time_minutes` NULL ngoài N2 | 0 | 0 (NULL đúng 30, toàn bộ N2) |
| Part N1 thiếu title/type sau khi suy | 0 / 0 | 0 / 0 (part N2 thiếu type: 210, để NULL theo quy định) |
| `exam_date` sai định dạng DATE | 0 | 0 |

Cú pháp `seed.mjs` đã kiểm tra bằng `node --check`: OK.

## 3. Các ca đặc biệt đã xử lý (đều có trong log dry-run + báo cáo)

1. **Exam id thô không thống nhất** — file p1-6 `2024-12`, mondai7 `2024-12-mondai7`,
   listening `2024-12-n1`, N2 `2024-12-n2` → chuẩn hóa thành exam id DB
   `N1-2024-12` / `N2-2024-12`, cột `session` = `2024-12`, `level` = `N1`/`N2`.
   Title chuẩn: `JLPT N1 — 2024年12月` (bỏ hậu tố `— 問題1–6` / `— 聴解` / `— 問題7`
   khác nhau giữa các file của cùng 1 kỳ).
2. **File trùng/loại trừ** — seed CHỈ đọc 110 file `exam-*.json` + `mondai7-batch6.json`
   (batch6 là nguồn duy nhất của mondai7 cho 2 kỳ 2010-12 và 2011-07, +10 câu).
   Không đọc `mondai7-batch1–5.json` (trùng file từng kỳ), `fragments/` (file trung
   gian, answer null — đọc vào sẽ ghi đè đáp án thật), `exam-2026-07-p1-6-RESEARCH.md`.
3. **Part id nghe trùng** — file nghe rời dùng `p1`–`p5`, trùng id part ngôn ngữ
   → part PK composite `(exam_id, section_id, id)`; giữ nguyên id như file
   (`p1–p5` ở file rời, `l1–l5` ở đề full), không chuẩn hóa.
4. **Title/type thiếu** — 228 part N1 + 210 part N2 không có title/type trong JSON.
   Seed suy ra: title `問題N` từ số trong id; type: section nghe → `listening`,
   p7 → `cloze`, p1–p6/p8–p13 N1 theo map cố định (reading-kanji, fill-word,
   paraphrase, usage, grammar, ordering, reading-short, reading). Part N2 để
   type NULL (không bịa).
5. **Section time** — đề full giữ nguyên (110 ngôn ngữ / 60 nghe); kỳ N1 gộp:
   ngôn ngữ 75 nếu có cả p1-6 + p7, 60 nếu chỉ p1-6 (2 kỳ 2025); nghe 60;
   N2 NULL. Section nghe 2017-12 thiếu name/nameVi → mặc định `聴解` / `Nghe hiểu`.
6. **Key lạ giữ trong `meta` JSONB** — part: `uncertain` (10 part), `note` (1 part),
   `timeMinutes` (10 part); câu hỏi: `notes` (2 câu). `passageRef` (195 câu, trong
   đó 151 câu giá trị null) → cột `passage_ref` chỉ 44 câu có giá trị;
   `optionCount` (93 câu) → cột `option_count`.
7. **Ngày thi khác nhau giữa các mảnh file** (25 kỳ N1, vd 2015-07-05 ở file nghe
   là ngày thi thật vs 2015-07-01 ở file p1-6) — giữ ngày file p1-6/full theo
   thứ tự ưu tiên đã định, không tự sửa. Xem 27 warnings trong
   `dry-run-report.json`.

## 4. Quyết định của coordinator cho các điểm mở

1. **`options: null` → `[]` (22 câu, toàn nghe l3–l5 của 2015-12).** Schema đặt
   `options` NOT NULL nên không giữ được NULL. Quyết định: GIỮ NGUYÊN như seed
   đã làm (chuyển null → `[]`), vì với app cả hai đều nghĩa là "không in lựa
   chọn" — phân biệt null/`[]` không có giá trị sử dụng. Ghi nhận ở đây để
   không ai tưởng là lỗi dữ liệu. Nếu sau này muốn giữ phân biệt thì phải đổi
   schema cho `options` NULL được + sửa seed.
2. **`exam_date` dạng `YYYY-MM` → `YYYY-MM-01` (16 kỳ N2).** Chấp nhận: ngày
   mùng 1 là quy ước sẵn của mọi file batch khác (đều ghi `YYYY-MM-01`), chỉ
   chuẩn hóa định dạng, không bịa ngày thi. Ghi trong dry-run report (liệt kê
   đủ 16 kỳ).
3. **Section nghe 2017-12: seed điền `time_minutes` = 60** (theo quy tắc "kỳ N1
   gộp: nghe = 60") — trong khi bản nháp đầu của `schema.sql` ghi kỳ vọng NULL.
   Quyết định: theo seed (60). Đã sửa comment kiểm chứng trong `schema.sql`
   cho khớp (kỳ vọng NULL chỉ còn 30 section N2).
4. **View `exam_question_counts`** (api.md cần cho endpoint danh sách kỳ):
   đã bổ sung vào `schema.sql` (`CREATE OR REPLACE VIEW` + `GRANT SELECT TO anon`)
   và cập nhật ghi chú trong `api.md` — không còn là "cần bổ sung" nữa.

## 5. Sửa chữa chéo giữa các file (coordinator đã làm, không đổi logic)

- `schema.sql`: sửa 2 con số sai trong comment (`uncertain` 11 → 10 part,
  `timeMinutes` part 15 → 10 part, ở cả block comment và `COMMENT ON COLUMN
  parts.meta`); sửa kỳ vọng kiểm chứng section thiếu time; thêm view
  `exam_question_counts` + GRANT.
- `api.md`: cập nhật ghi chú view (đã có trong schema, không còn "cần bổ sung").
- Không sửa gì khác trong file của worker; không sửa dữ liệu nguồn.

## 6. Chưa kiểm chứng được — cần làm ở bước tiếp theo (khi có project Supabase)

- `schema.sql` chưa chạy trên Postgres/Supabase thật (trên VM không có psql);
  lần chạy đầu trong SQL Editor sẽ là phép kiểm chứng cú pháp thật sự.
- Chế độ seed thật (`npm run seed`) chưa chạy — cần user tạo project và điền
  `.env` (URL + service_role key). Sau khi seed, chạy các câu SELECT kiểm chứng
  trong `schema.sql` / `README.md` bước 5 và 3 endpoint mẫu trong `api.md`.
- Frontend chuyển sang API (bước 2), audio (bước 3), đồng bộ tiến độ (bước 4)
  KHÔNG nằm trong gói này.

## 7. Không có chỗ nào JSON không map sạch được mà chưa xử lý

Mọi khác biệt về schema giữa các file JSON đã được liệt kê ở mục 3 và đều có
cách xử lý tường minh trong seed + ghi chú trong schema. Không có dữ liệu nào
bị bỏ mất mà không được ghi lại (tổng kiểm chứng 3.649 câu khớp đúng số liệu
web đang live: N1 2.355, N2 1.294).
