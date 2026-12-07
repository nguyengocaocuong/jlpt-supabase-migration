# Migration Supabase — Web luyện đề JLPT N1/N2

Đưa toàn bộ ngân hàng đề thi JLPT (N1 30 kỳ / 2.355 câu, N2 30 kỳ /
1.294 câu, tổng **3.649 câu**) lên Supabase để web luyện đề đọc qua API
thay vì file JSON tĩnh.

## Gói này gồm gì — và KHÔNG gồm gì

**Gói này CHỈ gồm:**

| Thành phần | File / thư mục | Mô tả |
|---|---|---|
| Schema | `schema.sql` | Tạo bảng `exams`, `sections`, `parts`, `questions`, `audio_files` (+ RLS: anon chỉ SELECT) |
| Seed | `seed/` | Script nạp dữ liệu vào Supabase (upsert — chạy lại được) |
| Tài liệu API | `api.md` | 3 endpoint đọc cho frontend (danh sách kỳ, 1 đề đầy đủ, Sổ ôn tập) |
| Tài liệu này | `README.md` | Hướng dẫn tạo project, chạy schema + seed, kiểm chứng |

**CHƯA làm trong gói này:**

- **Bước 2 — frontend chuyển sang API:** web hiện tại
  (`~/workspace/jlpt-practice/app/`, Vite + React) vẫn đọc file JSON tĩnh.
  Chỉ làm sau khi database đã live và seed xong, theo đúng `api.md`.
- **Bước 3 — audio:** bảng `audio_files` hiện trống, `questions.audio_url`
  đang `null`. Nạp 1.065 file mp3 nghe sau, khi có đủ file + quyền truy cập
  Moodle. Xem quy ước tên file trong `api.md` mục 1.
- **Bước 4 — đồng bộ tiến độ:** mặc định **KHÔNG làm**. Tiến độ làm bài
  vẫn lưu localStorage ở máy người dùng
  (key `jlpt-practice-{examId}-v1`, xem `app/src/lib/exam.js`).

## Yêu cầu trước khi bắt đầu

- Tài khoản Supabase (đăng ký miễn phí tại supabase.com, đăng nhập bằng
  GitHub hoặc email).
- Node.js 18+ trên máy chạy seed (kiểm tra: `node --version`).
- File `schema.sql` và thư mục `seed/` đã có đủ trong gói này (nếu thiếu,
  dừng lại và hỏi người chuẩn bị gói — đừng tự bịa schema).

## Bước 1 — Tạo project Supabase (free tier)

1. Vào [supabase.com](https://supabase.com) → **New project**.
2. Chọn Organization (mặc định là được), đặt tên project, ví dụ
   `jlpt-practice`.
3. Đặt mật khẩu database (database password) — ghi lại vào chỗ an toàn,
   sẽ cần khi kết nối trực tiếp bằng SQL client (không bắt buộc ở đây).
4. **Region: chọn region gần nhất với người dùng.** Web phục vụ người dùng
   ở Nhật → chọn **Northeast Asia (Tokyo)** (`ap-northeast-1`) nếu có;
   nếu không thấy Tokyo thì chọn Singapore (`ap-southeast-1`).
5. Free tier: không cần nhập thẻ. Giới hạn free tier đủ dùng cho gói này
   (3.649 câu, dung lượng nhỏ; audio 1.065 mp3 tính sau ở bước 3).
6. Bấm **Create new project** và chờ provision xong (thường 1–2 phút).

### Lấy key

Vào project vừa tạo → **Settings (bánh răng) → API**, copy 3 giá trị:

| Giá trị | Dùng ở đâu |
|---|---|
| **Project URL** — dạng `https://<project-ref>.supabase.co` | Base API + `SUPABASE_URL` cho seed |
| **anon `public` key** | Frontend đọc API (đọc thôi, an toàn để lộ ở client) |
| **service_role `secret` key** | Chỉ seed dùng để ghi dữ liệu |

> ⚠️ **CẢNH BÁO — service_role key:**
> - **KHÔNG chia sẻ** service_role key cho ai, không gửi qua chat/email.
> - **KHÔNG commit lên git**, không paste vào file JSON/SQL công khai.
> - Key này bypass RLS — ai có key là ghi/xóa được toàn bộ database.
> - Chỉ dùng trong file `.env` ở máy chạy seed (bước 3), và không bao giờ
>   đưa vào code frontend.
> - Nếu lỡ lộ key: vào **Settings → API → Rotate keys** để tạo key mới
>   ngay, rồi cập nhật lại `.env`.

## Bước 2 — Chạy `schema.sql` trong SQL Editor

1. Trong Supabase Dashboard, vào **SQL Editor** (menu trái) → **New query**.
2. Mở file `schema.sql` trong gói này, copy **toàn bộ** nội dung, paste vào
   ô query.
3. Bấm **Run** (hoặc `Ctrl/Cmd + Enter`).
4. Chạy xong không báo lỗi là được. Kiểm tra nhanh: vào **Table Editor**
   (menu trái) phải thấy 5 bảng: `exams`, `sections`, `parts`,
   `questions`, `audio_files`.

> Lưu ý: chạy lại `schema.sql` lần 2 phải an toàn (dùng
> `CREATE TABLE IF NOT EXISTS` / `DROP ... IF EXISTS` theo cách schema
> viết). Nếu báo lỗi "already exists", đó là chạy trùng — kiểm tra Table
> Editor xem bảng đã có đủ cột chưa thay vì chạy lại mù.

## Bước 3 — Tạo file `.env` cho seed

1. Vào thư mục `seed/` trong gói này.
2. Copy file mẫu `.env.example` thành `.env`:
   ```bash
   cd seed
   cp .env.example .env
   ```
3. Mở `.env` bằng text editor, điền đúng 2 giá trị lấy ở bước 1:
   - `SUPABASE_URL` = Project URL (dạng `https://<project-ref>.supabase.co`)
   - `SUPABASE_SERVICE_ROLE_KEY` = service_role key
4. Lưu file. **Không commit `.env` lên git** (file này chứa secret —
   kiểm tra `.gitignore` trong `seed/` đã chặn `.env` chưa trước khi
   commit bất cứ thứ gì).

> ⚠️ Tên biến trong `.env.example` là tên do script seed quy định. Nếu
> file `.env.example` trong gói ghi tên biến khác 2 tên trên, **làm theo
> đúng file `.env.example` thực tế** — README này chỉ mô tả quy ước chung.
> (Lúc viết README này, file `.env.example` chưa có trong thư mục `seed/`
> — cần đối chiếu khi file được bàn giao.)

## Bước 4 — Chạy seed

```bash
cd seed
npm install
npm run seed
```

- `npm install` chỉ cần chạy lần đầu (cài dependencies).
- `npm run seed` nạp toàn bộ 60 kỳ / 3.649 câu vào Supabase.
- **Seed dùng upsert nên chạy lại được:** chạy lần 2 sẽ cập nhật/ghi đè
  các dòng đã có thay vì tạo trùng (khóa chính `exams.id`,
  `questions.id`... giữ nguyên). Cứ chạy lại thoải mái nếu lần đầu lỗi
  giữa chừng.
- Seed chạy xong sẽ in tổng kết (số kỳ, số câu đã nạp). Đối chiếu với con
  số ở bước 5 — nếu lệch thì đừng làm tiếp, xem mục "Seed lỗi thì kiểm
  tra gì" bên dưới.

## Bước 5 — Kiểm chứng bằng SELECT mẫu

Vào **SQL Editor** → **New query**, chạy từng câu dưới đây và đối chiếu
kết quả mong đợi. **Tất cả phải khớp thì seed mới coi là xong.**

```sql
-- 1. Số kỳ mỗi cấp: N1 = 30, N2 = 30
SELECT level, COUNT(*) AS exam_count
FROM exams
GROUP BY level
ORDER BY level;
```

```sql
-- 2. Tổng số câu: 3.649
SELECT COUNT(*) AS total_questions
FROM questions;
```

```sql
-- 3. Số câu mỗi cấp: N1 = 2.355, N2 = 1.294
SELECT e.level, COUNT(q.id) AS question_count
FROM exams e
JOIN questions q ON q.exam_id = e.id
GROUP BY e.level
ORDER BY e.level;
```

```sql
-- 4. Câu có đáp án đang tranh cãi: đúng 10 câu
SELECT COUNT(*) AS disputed_count
FROM questions
WHERE answer_disputed = true;
```

```sql
-- 5. Câu chưa có lời giải: đúng 1.155 câu
-- (chủ yếu câu nghe, 問題7 và đọc hiểu)
SELECT COUNT(*) AS no_explanation_count
FROM questions
WHERE explanation IS NULL;
```

```sql
-- 6. Câu đã có lời giải: 2.494 câu (đối chiếu: 2.494 + 1.155 = 3.649)
SELECT COUNT(*) AS has_explanation_count
FROM questions
WHERE explanation IS NOT NULL;
```

```sql
-- 7. Bảng audio hiện trống (bước audio chưa làm): 0 dòng
SELECT COUNT(*) AS audio_file_count
FROM audio_files;
```

```sql
-- 8. Xem thử 5 câu đầu của 1 kỳ, đúng thứ tự
SELECT id, section_id, part_id, number, answer, answer_disputed
FROM questions
WHERE exam_id = 'N1-2024-12'
ORDER BY sort_order
LIMIT 5;
```

```sql
-- 9. (Tùy chọn) Liệt kê 10 câu disputed để xem là những câu nào
SELECT id, exam_id, section_id, part_id, number, answer_source
FROM questions
WHERE answer_disputed = true
ORDER BY exam_id, sort_order;
```

**Nếu số nào lệch:** đừng sửa tay trong Table Editor. Ghi lại câu nào
lệch + số thực tế, chạy lại seed (bước 4) rồi kiểm tra lại. Vẫn lệch thì
báo cho người chuẩn bị gói seed kèm log lỗi.

## Bước 6 — Kiểm chứng 3 endpoint ở `api.md`

Dùng trình duyệt hoặc curl, với **anon key** (không dùng service_role key
ở đây). Thay `<project-ref>` bằng project-ref thật và `<anon key>` bằng
anon key ở bước 1.

**Lưu ý:** gõ URL trực tiếp vào trình duyệt sẽ không gửi header
`apikey`/`Authorization` — trình duyệt vẫn trả về được nếu RLS cho phép
anon SELECT, nhưng cách chắc chắn là dùng curl với đủ header. Thử theo
thứ tự (a) → (b) → (c) trong `api.md`.

```bash
# Đặt biến cho gọn (thay bằng giá trị thật)
SUPABASE_URL="https://<project-ref>.supabase.co"
ANON_KEY="<anon key>"

# (a) Danh sách kỳ N1 — phải trả về 30 kỳ, mới nhất trước
curl "$SUPABASE_URL/rest/v1/exams?level=eq.N1&select=id,session,level,title,exam_date&order=session.desc" \
  -H "apikey: $ANON_KEY" \
  -H "Authorization: Bearer $ANON_KEY"

# (b) 1 đề đầy đủ — 4 request, mỗi cái phải trả về dữ liệu (không rỗng, không lỗi)
curl "$SUPABASE_URL/rest/v1/exams?id=eq.N1-2024-12&select=*" \
  -H "apikey: $ANON_KEY" -H "Authorization: Bearer $ANON_KEY"
curl "$SUPABASE_URL/rest/v1/sections?exam_id=eq.N1-2024-12&select=*&order=sort_order.asc" \
  -H "apikey: $ANON_KEY" -H "Authorization: Bearer $ANON_KEY"
curl "$SUPABASE_URL/rest/v1/parts?exam_id=eq.N1-2024-12&select=*&order=section_id.asc,sort_order.asc" \
  -H "apikey: $ANON_KEY" -H "Authorization: Bearer $ANON_KEY"
curl "$SUPABASE_URL/rest/v1/questions?exam_id=eq.N1-2024-12&select=*&order=sort_order.asc" \
  -H "apikey: $ANON_KEY" -H "Authorization: Bearer $ANON_KEY"

# (c) Sổ ôn tập — lấy 3 câu theo id, phải trả về đủ 3 câu kèm đáp án + giải thích
curl "$SUPABASE_URL/rest/v1/questions?id=in.(2024-12-q41,2024-12-n1-q71,2024-12-n2-q1)&select=id,exam_id,section_id,part_id,number,stem,options,answer,answer_disputed,explanation" \
  -H "apikey: $ANON_KEY" -H "Authorization: Bearer $ANON_KEY"
```

**Kết quả đạt:** cả 3 nhóm đều trả về JSON đúng dữ liệu (không phải `[]`
rỗng, không báo lỗi `401`/`403`/`404`). Nếu đạt, database coi như live
và sẵn sàng cho **bước 2 (frontend chuyển sang API)**.

## Seed lỗi thì kiểm tra gì trước

Kiểm tra theo thứ tự — 90% lỗi seed nằm ở 3 chỗ này:

1. **`.env` sai:**
   - `SUPABASE_URL` có đúng dạng `https://<project-ref>.supabase.co`
     không (thừa/thiếu `https://`, sai project-ref, có dấu `/` ở cuối)?
   - Có đang ở đúng thư mục `seed/` khi chạy `npm run seed` không
     (script đọc `.env` trong thư mục hiện tại)?
   - File `.env` có thực sự tồn tại không (quên bước copy từ
     `.env.example`)?
2. **Service_role key sai / lộn key:**
   - Seed **bắt buộc dùng service_role key**, không dùng anon key
     (anon chỉ SELECT nên seed bằng anon key sẽ lỗi 403/RSL ngay dòng
     ghi đầu tiên).
   - Key có bị cắt mất ký tự khi copy không (key rất dài — copy bằng nút
     copy trong Dashboard, đừng gõ tay)?
   - Key có bị xoay (rotate) sau khi copy không? Nếu vừa rotate key thì
     key cũ hết hiệu lực — copy lại key mới.
3. **RLS / schema chưa chạy:**
   - Đã chạy `schema.sql` ở bước 2 chưa? Lỗi "relation does not exist"
     (bảng không tồn tại) = schema chưa chạy hoặc chạy lỗi giữa chừng.
   - Lỗi 403 khi ghi dù đã dùng service_role key: kiểm tra policy RLS
     trên bảng — service_role bypass RLS theo mặc định, nên 403 lúc này
     thường là key sai (quay lại mục 2) chứ không phải RLS.
4. **Lỗi khác:**
   - `npm install` lỗi: kiểm tra Node.js ≥ 18 (`node --version`),
     mạng có truy cập được npm registry không.
   - Seed chạy dở rồi dừng (lỗi giữa chừng): seed upsert nên cứ chạy lại
     `npm run seed` — các dòng đã nạp sẽ được ghi đè, không tạo trùng.
   - Lỗi trùng khóa / dữ liệu lệch (ví dụ số câu không khớp bước 5):
     đừng sửa tay trong Table Editor — ghi lại log lỗi đầy đủ và báo cho
     người chuẩn bị gói seed.

## Sau khi xong gói này

- [ ] Bước 5: tất cả SELECT đều khớp số mong đợi (30/30 kỳ, 2.355 +
      1.294 = 3.649 câu, 10 disputed, 1.155 chưa có lời giải).
- [ ] Bước 6: 3 endpoint trong `api.md` đều trả về đúng dữ liệu với
      anon key.
- [ ] `.env` không bị commit lên git; service_role key không chia sẻ
      cho ai.
- Sau đó mới bắt đầu **bước 2 (frontend chuyển sang API)** theo `api.md`,
  rồi **bước 3 (audio)** khi có đủ file mp3.
