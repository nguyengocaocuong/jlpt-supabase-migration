# API — JLPT Practice Web trên Supabase

Tài liệu này mô tả cách frontend đọc dữ liệu đề thi từ Supabase. Chỉ đọc
(SELECT) — ghi dữ liệu chỉ dùng service_role key ở phía seed, không dùng ở
frontend.

## 1. Nguyên tắc chung

Supabase tự sinh REST API (PostgREST) từ các bảng trong schema, **không cần
viết server riêng**. Mọi endpoint dưới đây đều là bảng trong database.

- Base URL: `https://<project-ref>.supabase.co/rest/v1`
  (`<project-ref>` là phần đầu của Project URL, xem `README.md` mục 1.)
- Header bắt buộc cho mọi request:
  - `apikey: <anon key>`
  - `Authorization: Bearer <anon key>`
- RLS: role `anon` chỉ được `SELECT`. Frontend **chỉ dùng anon key**, không
  bao giờ dùng service_role key ở trình duyệt.
- Tên bảng/cột trong API giữ nguyên snake_case như trong database
  (`exam_date`, `time_minutes`, `name_vi`, ...). Frontend (bước 2) sẽ map
  sang camelCase khi ráp lại thành exam JSON (xem mục 4).
- `answer` là **0-based**: `0` = phương án đầu tiên. `answer = null` nghĩa là
  câu chưa có đáp án (câu nghe chưa có script/đáp án... — xem `answer_source`).
- `answer_disputed = true` nghĩa là đáp án đang tranh cãi, chưa chốt
  (toàn bộ dữ liệu có đúng **10 câu** như vậy). Frontend nên hiển thị cảnh
  báo nhỏ ở các câu này, không tính điểm tuyệt đối.
- `explanation` có thể `null`: 2.494/3.649 câu có lời giải, **1.155 câu chưa
  có** (chủ yếu câu nghe, 問題7 và đọc hiểu).
- `audio_url` hiện luôn `null` (chưa có mp3 — bước audio sau). Frontend cứ
  theo quy ước đặt tên file trong `app/src/lib/exam.js` (`audioUrl()`):
  `audio/listening/<examId>/<partId>-<nn>.mp3`, ví dụ
  `audio/listening/2015-12/l1-01.mp3`; 問題5-3 có 2 câu:
  `l5-03-1.mp3`, `l5-03-2.mp3`.
- Quy mô dữ liệu sau seed: **N1 30 kỳ / 2.355 câu, N2 30 kỳ / 1.294 câu,
  tổng 3.649 câu**.

## 2. Endpoint (a) — Danh sách kỳ thi theo cấp

**Mục đích:** trang chọn đề: liệt kê các kỳ của N1 (hoặc N2), mới nhất
trước, kèm số câu mỗi kỳ để hiển thị (ví dụ "2024-12 · 80 câu").

### Query mẫu

```http
GET https://<project-ref>.supabase.co/rest/v1/exams
  ?level=eq.N1
  &select=id,session,level,title,exam_date,notes
  &order=session.desc
```

Dạng URL đầy đủ (1 dòng):

```
https://<project-ref>.supabase.co/rest/v1/exams?level=eq.N1&select=id,session,level,title,exam_date,notes&order=session.desc
```

- `level=eq.N1` — chỉ lấy N1 (đổi thành `eq.N2` cho N2).
- `order=session.desc` — `session` dạng `YYYY-MM` (`2024-12`) nên sắp xếp
  chuỗi cũng đúng thứ tự thời gian, mới nhất trước.
- Không cần phân trang: chỉ có 30 kỳ mỗi cấp.

### Shape JSON trả về (rút gọn)

(Giá trị `title`, `exam_date` trong ví dụ chỉ minh họa hình dạng —
lấy đúng dữ liệu trả về từ API, không hard-code.)

```json
[
  {
    "id": "N1-2024-12",
    "session": "2024-12",
    "level": "N1",
    "title": "JLPT N1 2024-12",
    "exam_date": "2024-12-01",
    "notes": null
  },
  {
    "id": "N1-2024-07",
    "session": "2024-07",
    "level": "N1",
    "title": "JLPT N1 2024-07",
    "exam_date": "2024-07-07",
    "notes": null
  }
]
```

### Số câu mỗi kỳ

Bảng `exams` không chứa sẵn số câu. Có 2 cách, chọn **cách view** (làm 1 lần,
dùng mãi):

**Cách khuyên dùng — view `exam_question_counts`** (đã có trong `schema.sql`,
kèm `GRANT SELECT TO anon`):

```sql
CREATE OR REPLACE VIEW exam_question_counts AS
SELECT exam_id, COUNT(*) AS question_count
FROM questions
GROUP BY exam_id;
```

Sau đó lấy số câu bằng 1 request:

```
https://<project-ref>.supabase.co/rest/v1/exam_question_counts?select=exam_id,question_count
```

Frontend merge theo `exam_id` với danh sách kỳ ở trên. View chỉ đọc nên
không ảnh hưởng RLS ghi; quyền `SELECT` cho role `anon` đã có trong `schema.sql`.

**Cách dự phòng (không cần view):** đếm từ bảng `questions` cho từng kỳ,
kèm header `Prefer: count=exact`:

```http
GET /questions?exam_id=eq.N1-2024-12&select=id
Prefer: count=exact
```

Tổng số câu nằm ở header `Content-Range` trả về (dạng `0-79/80`). Cách này
tốn 1 request/kỳ (30 request cho 1 cấp) nên chỉ dùng khi chưa tạo được view.

## 3. Endpoint (b) — Một đề đầy đủ

**Mục đích:** mở 1 đề để làm bài: lấy exam + sections + parts + questions
của 1 kỳ, đúng thứ tự `sort_order`, kèm `explanation` để chấm và xem lời
giải.

### Cách làm: 4 request riêng (cách chính, chắc chắn chạy được)

Vì dữ liệu nằm ở 4 bảng, lấy lần lượt rồi ráp lại ở frontend thành exam
JSON lồng nhau đúng dạng `flattenExam(exam, mode)` trong
`app/src/lib/exam.js` đang nhận (`{ sections[].parts[].questions[] }`):

```http
GET /exams?id=eq.N1-2024-12&select=*
GET /sections?exam_id=eq.N1-2024-12&select=*&order=sort_order.asc
GET /parts?exam_id=eq.N1-2024-12&select=*&order=section_id.asc,sort_order.asc
GET /questions?exam_id=eq.N1-2024-12&select=*&order=sort_order.asc
```

Dạng URL đầy đủ (thay `N1-2024-12` bằng kỳ cần mở):

```
https://<project-ref>.supabase.co/rest/v1/exams?id=eq.N1-2024-12&select=*
https://<project-ref>.supabase.co/rest/v1/sections?exam_id=eq.N1-2024-12&select=*&order=sort_order.asc
https://<project-ref>.supabase.co/rest/v1/parts?exam_id=eq.N1-2024-12&select=*&order=section_id.asc,sort_order.asc
https://<project-ref>.supabase.co/rest/v1/questions?exam_id=eq.N1-2024-12&select=*&order=sort_order.asc
```

- `select=*` ở đây là cố ý: đề đầy đủ cần gần như mọi cột, gồm cả
  `explanation`, `passage`/`passages`, `meta`.
- Thứ tự: `sections` và `questions` sort theo `sort_order`; `parts` sort
  theo `section_id` rồi `sort_order` (vì `sort_order` của part chỉ có nghĩa
  trong cùng 1 section).
- Không cần phân trang: 1 đề tối đa ~180 câu, 1 response JSON gọn nhẹ.
- 4 request chạy song song được (độc lập nhau), không cần chờ lần lượt.

### Cách khác: 1 request dùng `select` lồng nhau (PostgREST embed)

```http
GET /exams?id=eq.N1-2024-12&select=*,sections(*,parts(*,questions(*)))
```

⚠️ **Cách này có thể chạy nhưng không phải cách chính.** Đã đối chiếu
`schema.sql`: đủ 3 foreign key để PostgREST suy ra quan hệ lồng nhau
(`sections.exam_id → exams.id`,
`parts.(exam_id, section_id) → sections.(exam_id, id)`,
`questions.(exam_id, section_id, part_id) → parts.(exam_id, section_id, id)`),
mỗi quan hệ chỉ có 1 đường FK nên embed không bị mơ hồ. Tuy nhiên thứ tự
bên trong embed phải ghi rõ từng tầng
(`sections(order=sort_order.asc,parts(order=sort_order.asc,questions(order=sort_order.asc)))`),
dễ sai và khó debug hơn 4 request riêng. **Khuyên dùng 4 request ở trên
làm cách chính**; chỉ thử embed sau khi 4 request đã chạy đúng, và nếu
embed báo lỗi quan hệ thì quay lại 4 request.

### Ráp lại thành exam JSON (frontend, bước 2)

Map tên cột snake_case → camelCase theo đúng field `flattenExam` đọc:

| DB (snake_case) | Frontend (camelCase) | Ghi chú |
|---|---|---|
| `sections.time_minutes` | `section.timeMinutes` | có thể `null` |
| `sections.name_vi` | `section.nameVi` | |
| `parts.title` | `part.title` | có thể do seed suy ra khi nguồn thiếu (`p1` → `問題1`, section nghe → `listening`, p7 → `cloze`) |
| `parts.type` | `part.type` | có thể `null` |
| `parts.instruction_vi` | `part.instructionVi` | |
| `parts.passage` / `parts.passages` | `part.passages` | `flattenExam` tự bọc `passage` thành 1 passage `{ label: '', text, note: '' }`; ưu tiên `passages` nếu có |
| `questions.number` | `q.number` | chuỗi hoặc số; có 4 câu là chuỗi `'3-1'`/`'3-2'` — giữ nguyên, không ép số |
| `questions.options` (JSONB) | `q.options` | mảng chuỗi các phương án |
| `questions.answer` | `q.answer` | 0-based, có thể `null` |
| `questions.explanation` | `q.explanation` | có thể `null` |
| `questions.audio_url` | `q.audio` | hiện `null`; `audioUrl()` trong `exam.js` sẽ fallback theo quy ước tên file |

`flattenExam` tự gắn thêm `examId`, `sectionId`, `sectionName`,
`sectionNameVi`, `sectionTime`, `partId`, `partTitle`, `partType`,
`partInstruction`, `partInstructionVi`, `passages` cho mỗi câu — nên khi
ráp JSON chỉ cần đúng cấu trúc lồng nhau và đúng tên field ở bảng trên.

⚠️ **Lưu ý id part nghe bị trùng:** part nghe trong file rời dùng id
`p1`–`p5`, trùng id part ngôn ngữ. Khi ráp/gom câu theo part, **luôn kèm
`section_id`** (`questions.section_id`, `parts.section_id`) — không bao giờ
dùng `part_id` một mình làm key.

### Shape JSON trả về (rút gọn, sau khi ráp)

```json
{
  "id": "N1-2024-12",
  "session": "2024-12",
  "level": "N1",
  "title": "JLPT N1 2024-12",
  "exam_date": "2024-12-01",
  "sections": [
    {
      "id": "language",
      "name": "言語知識・読解",
      "nameVi": "Ngôn ngữ & Đọc hiểu",
      "timeMinutes": 110,
      "parts": [
        {
          "id": "p1",
          "title": "問題1",
          "type": "vocabulary",
          "instruction": "…",
          "instructionVi": "…",
          "passages": [],
          "questions": [
            {
              "id": "2024-12-n1-q1",
              "number": 1,
              "stem": "…",
              "target": null,
              "options": ["…", "…", "…", "…"],
              "answer": 2,
              "answer_disputed": false,
              "answer_source": "onjlpt",
              "explanation": "…",
              "audio_url": null,
              "script": null,
              "passage_ref": null,
              "option_count": 4
            }
          ]
        }
      ]
    }
  ]
}
```

(Giá trị `title`, `name`, `instruction`... trong ví dụ là minh họa hình
dạng — lấy đúng dữ liệu trả về từ API, không hard-code.)

## 4. Endpoint (c) — Tìm câu cho "Sổ ôn tập"

**Mục đích:** mở lại các câu đã làm sai / đánh dấu "không biết" trong Sổ ôn
tập. Frontend lưu danh sách id câu trong localStorage (cùng cơ chế tiến độ
`jlpt-practice-{examId}-v1` — xem `app/src/lib/exam.js`), rồi lấy lại toàn
bộ các câu đó theo danh sách id để hiển thị lại câu + đáp án + giải thích.

### Query mẫu

```http
GET /questions?id=in.(2024-12-q41,2024-12-n1-q71,2024-12-n2-q1)&select=id,exam_id,section_id,part_id,number,stem,target,options,answer,answer_disputed,answer_source,explanation,audio_url,script,passage_ref,option_count
```

Dạng URL đầy đủ:

```
https://<project-ref>.supabase.co/rest/v1/questions?id=in.(2024-12-q41,2024-12-n1-q71,2024-12-n2-q1)&select=id,exam_id,section_id,part_id,number,stem,target,options,answer,answer_disputed,answer_source,explanation,audio_url,script,passage_ref,option_count
```

- `id=in.(...)` — danh sách id cách nhau bằng dấu phẩy, không khoảng trắng.
  Id câu là duy nhất toàn cục (ví dụ `2024-12-q41`, `2024-12-n1-q71`,
  `2024-12-n2-q1`) nên không cần kèm `exam_id`.
- `select=` liệt kê đủ field để hiển thị lại câu: đề (`stem`, `target`),
  phương án (`options`), đáp án (`answer`), giải thích (`explanation`),
  kèm `answer_disputed` để cảnh báo câu tranh cãi và `audio_url`/`script`
  cho câu nghe (hiện `null`, có sau bước audio).
- Không cần phân trang theo nghĩa thông thường — xem giới hạn batch bên
  dưới.

### Shape JSON trả về (rút gọn)

```json
[
  {
    "id": "2024-12-q41",
    "exam_id": "N1-2024-12",
    "section_id": "language",
    "part_id": "p5",
    "number": 41,
    "stem": "…",
    "target": null,
    "options": ["…", "…", "…", "…"],
    "answer": 1,
    "answer_disputed": false,
    "answer_source": "onjlpt",
    "explanation": "…",
    "audio_url": null,
    "script": null,
    "passage_ref": null,
    "option_count": 4
  }
]
```

### Lưu ý quan trọng

1. **Thứ tự trả về KHÔNG theo thứ tự id trong `in.(...)`.**
   PostgREST không đảm bảo giữ thứ tự danh sách id. Frontend phải tự sắp
   lại kết quả theo đúng thứ tự id đã lưu trong Sổ ôn tập (map theo `id`).
   Nếu muốn sắp theo kỳ/câu thì thêm `&order=exam_id.asc,sort_order.asc`.
2. **Giới hạn độ dài URL — chia batch tối đa ~100 id/lần.** URL quá dài
   (trình duyệt/server thường giới hạn ~2.000–8.000 ký tự) sẽ bị lỗi.
   Mỗi id dài ~15 ký tự nên 100 id ≈ 1.700 ký tự query — an toàn. Sổ ôn
   tập có hơn 100 câu thì chia thành nhiều request, mỗi request ≤ 100 id,
   chạy song song rồi gộp lại.
3. **Đoạn văn (passage) không nằm trong bảng `questions`.** Câu đọc hiểu
   chỉ có `passage_ref`; nội dung đoạn văn nằm ở `parts.passage` /
   `parts.passages`. Muốn hiển thị lại đoạn văn kèm câu, lấy thêm 1 request
   parts theo `(exam_id, section_id, part_id)` của các câu đó:
   `GET /parts?exam_id=eq.N1-2024-12&section_id=eq.language-reading&select=id,passage,passages`
   (gom theo từng part, không cần lấy từng câu).
4. **Id part nghe trùng id part ngôn ngữ** (xem mục 3): khi hiển thị câu
   lấy từ Sổ ôn tập, dùng cặp `(section_id, part_id)` để xác định part,
   không dùng `part_id` một mình.

## 5. Ghi chú chung

- **Phân trang:** không cần cho (a) (30 kỳ/cấp) và (b) (tối đa ~180
  câu/đề). Chỉ (c) cần chia batch ~100 id/lần vì giới hạn độ dài URL,
  không phải vì phân trang PostgREST (`limit`/`offset`/`Range`).
- **`answer` 0-based**, `answer_disputed=true` = đáp án đang tranh cãi
  (đúng 10 câu), `explanation` có thể `null` (1.155 câu chưa có lời giải).
- **Bảng `audio_files` hiện trống** (0 dòng) — chỉ dùng ở bước audio sau,
  frontend chưa cần gọi. Khi đó mỗi câu nghe sẽ có 1 dòng với
  `storage_path` dạng `audio/listening/2024-12/l1-01.mp3`.
- **Không dùng service_role key ở frontend.** Mọi endpoint trên đều chạy
  được với anon key + RLS chỉ-SELECT. Nếu request trả về 401/403, kiểm tra
  lại header `apikey`/`Authorization` và quyền `SELECT` cho role `anon`
  (xem `README.md` mục "Seed lỗi thì kiểm tra gì").
- Kiểm chứng nhanh 3 endpoint bằng trình duyệt hoặc curl (xem `README.md`
  mục 6) trước khi bắt đầu bước frontend.
