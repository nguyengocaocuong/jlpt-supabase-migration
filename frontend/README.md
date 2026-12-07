# Luyện thi JLPT N1/N2 — Frontend (React + Vite)

Web luyện đề JLPT N1/N2: 60 kỳ (N1 30 kỳ / 2.355 câu, N2 30 kỳ / 1.294 câu),
làm full đề / từng section / từng 問題, làm nhóm đề, bấm giờ, chấm điểm,
xem lại từng câu, Sổ ôn tập lưu bền bằng localStorage.

## Chạy

```bash
cd frontend
npm install
npm run build-data   # sinh public/data/ từ ~/workspace/jlpt-practice/data/
npm run dev          # chạy dev tại http://localhost:5173
npm run build        # build production ra dist/
npm run preview      # xem thử bản build
```

## Nguồn dữ liệu — 2 mode

| Mode | Khi nào dùng | Cách bật |
| --- | --- | --- |
| **Supabase** | Đã có project Supabase live (đã chạy `backend/schema.sql` + seed) | Tạo file `.env` từ `.env.example`, điền `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`, chạy lại dev/build |
| **JSON tĩnh (fallback)** | Chưa có Supabase — mặc định | Không cần `.env`; chạy `npm run build-data` trước (hoặc sau mỗi lần dữ liệu nguồn đổi), dữ liệu sinh ra ở `public/data/` và được bundle theo app |

Cả 2 mode trả về cùng 1 shape exam JSON lồng nhau
(`src/lib/data.js` → `normalizeExam`):

```json
{
  "id": "N1-2024-12", "session": "2024-12", "level": "N1",
  "title": "JLPT N1 — 2024年12月", "exam_date": "2024-12-01",
  "notes": null, "images": null,
  "sections": [{
    "id": "language", "name": "言語知識", "nameVi": "Kiến thức ngôn ngữ",
    "timeMinutes": 75, "images": null,
    "parts": [{
      "id": "p1", "title": "問題1", "type": "reading-kanji",
      "instruction": null, "instructionVi": null,
      "passage": null, "passages": null, "images": null,
      "questions": [{
        "id": "2024-12-q1", "number": "1", "stem": "...",
        "target": null, "options": ["...", "...", "...", "..."],
        "answer": 1, "answerDisputed": false, "answerSource": null,
        "explanation": "...", "audio": null, "script": null,
        "passageRef": null, "optionCount": null, "images": null
      }]
    }]
  }]
}
```

**Lưu ý dữ liệu:**
- `answer: null` = câu chưa có đáp án → không chấm điểm, hiện "Chưa chấm được".
- `answerDisputed: true` = đáp án gây tranh cãi giữa các nguồn → UI gắn badge ⚠️.
  Hiện đúng **10 câu**: 2015-12 Q36/Q37/Q51/Q54/Q63, 2016-07 Q36/Q37, 2025-07 Q8/Q15/Q20.
- `number` là **TEXT** (`"3-1"`/`"3-2"` ở 4 câu nghe 問題5-3) — đừng parse sang số.
- Section N2 `time_minutes` NULL trong DB → timer lấy **50 phút/kỳ** (`effectiveTimeMinutes` chia đều theo số câu, tối thiểu 5 phút; đề full N1 110 phút, ngôn ngữ 75/60, nghe 60).
- **Bẫy id part nghe:** file nghe rời dùng id `p1`–`p5` trùng part ngôn ngữ — mọi lookup câu hỏi đều key bằng `(section_id, part_id)`, xem `src/lib/exam.js` `flattenExam`.
- `explanation: null` = chưa có giải thích → UI hiện "Chưa có giải thích".
  Hiện có lời giải 2.494/3.649 câu (nghe 974 + mondai7 131 + đọc hiểu N2 問題8–14 50 câu chưa có).
- Câu nghe `audio: null` → audio player hiện thông báo "Chưa có file audio".

## Ảnh trong đề bài

**Đã kiểm tra 2026-12-07: các file JSON hiện tại chưa chứa URL ảnh nào, nhưng code
đã sẵn sàng cho trường hợp đề sau này có ảnh (đặc biệt phần nghe có hình minh họa).**

Đã làm:
- **`scripts/build-data.mjs`**: giữ lại MỌI field liên quan đến ảnh nếu có trong JSON
  nguồn — field `images` (mảng URL) ở cấp exam/section/part/question được giữ nguyên
  giá trị (URL tương đối hay tuyệt đối đều giữ nguyên, không rewrite); ảnh nhúng trong
  `stem`/`passage` (vd markdown `![alt](url)`) nằm trong chuỗi text nên được giữ theo
  text; mọi key lạ khác (kể cả key ảnh tên khác như `image`, `img`, `figure`) đều được
  gom vào `meta` ở đúng cấp đó, **không drop field nào**.
- **`src/lib/data.js`**: shape exam cho phép `questions[].images` (mảng URL) và ảnh
  nhúng trong `stem`/`passage`/`passages`; khi map từ Supabase, `images` được đọc từ
  field `images` nếu có, nếu không thì từ `meta.images`.
- **UI (`src/components/QuestionView.jsx`)**: render ảnh trong câu hỏi và trong đoạn đọc
  qua component `SafeImage` (thẻ `<img>` có `alt`, `loading="lazy"`, `max-width: 100%`,
  không làm vỡ layout mobile); ảnh markdown `![alt](url)` trong stem/passage được tách
  ra render thành ảnh thật; **ảnh lỗi (404, file chưa có) hiện placeholder text, không
  crash**. HTML `<img>` thô trong text không được chèn dạng HTML (tránh XSS) mà hiện
  nguyên văn như text.

Chưa có / cần làm sau khi có ảnh thật:
- **Schema Supabase hiện chưa có cột `images`** trên bảng `questions`/`parts` (xem
  `backend/schema.sql`). Nếu dữ liệu ảnh nằm trong `meta` JSONB thì frontend vẫn đọc
  được (đã hỗ trợ). Muốn cột riêng thì thêm cột `images jsonb` vào schema + sửa
  `backend/seed/seed.mjs` map field này (hiện seed gom mọi key lạ — kể cả `images` —
  vào `meta`, nên ảnh vẫn đi qua được đường `meta` mà không cần sửa seed).
- **Cách host ảnh sau này** (khi có file ảnh thật): đặt file dưới `frontend/public/images/`
  (vd `public/images/listening/2024-12/l5-01.png`) rồi ghi URL tương đối vào field
  `images` (vd `"/images/listening/2024-12/l5-01.png"`) — build-data giữ nguyên giá trị
  này, Vite serve thẳng từ `public/`. Hoặc host trên Supabase Storage (bucket public)
  rồi ghi URL tuyệt đối vào `images`. Cả 2 cách đều không cần sửa code UI.
- Chưa có kiểm chứng với ảnh thật (chưa có file ảnh nào trong dữ liệu hiện tại).

## Tính năng đã có

- Home: tab N1/N2, 30+30 thẻ kỳ (mới nhất trước), lazy-load chi tiết đề khi mở thẻ.
- Làm full đề / từng section / từng 問題; timer từng section, hết giờ tự nộp.
- **Làm nhóm đề:** chọn nhiều 問題 × nhiều kỳ, làm 1 mạch, chấm chung 1 lần,
  điểm tách theo từng kỳ, nút **Next → kỳ tiếp theo** với cùng các 問題 đó.
- Phiếu trả lời ghim (desktop: sticky cột phải; mobile: thanh đáy 1 dòng, thu gọn được).
- "Xem đáp án + giải thích ngay khi đang làm" (vẫn đổi được đáp án trước khi nộp).
- Đánh dấu "Không biết làm" (dấu `?` trên phiếu trả lời).
- **Sổ ôn tập** (localStorage key `jlpt-review-book-v1`): câu sai + câu không biết tự
  gom vào sổ mỗi lần nộp; ôn lại tất cả / chỉ câu sai / chỉ câu chưa biết; làm đúng
  thì tự rời sổ; × bỏ từng câu; nút xóa sổ.
- Lưu tiến độ làm dở (localStorage, key `jlpt-practice-{examId}-v1` và
  `jlpt-practice-group-v1` cho nhóm đề) — làm dở tiếp tục sau được.
- Mobile-first, không scroll ngang; badge ⚠️ cho 10 câu disputed; audio player
  theo `audioUrl` (thiếu file → thông báo, không crash); render ảnh (xem mục trên).

## Tính năng còn thiếu (ghi rõ, chưa làm)

1. **File audio nghe** — 1.065 mp3 chưa có trong repo. Phần nghe hiện chỉ làm được
   lựa chọn in trên giấy. Khi có file: copy vào `public/audio/listening/<YYYY-MM>/`
   theo quy ước `l1-01.mp3`, `l5-03-1.mp3`… (xem `~/workspace/jlpt-practice/HƯỚNG-DẪN.md`).
   Nếu dùng Supabase: upload lên bucket `listening-audio` (xem `backend/storage.sql`)
   rồi điền `audio_files`/`audio_url`.
2. **Script + giải thích phần nghe** — chưa có dữ liệu (974 câu nghe `explanation: null`).
3. **Lời giải 問題7 (N1, 131 câu) và đọc hiểu N2 問題8–14 (50 câu)** — chưa có trong
   dữ liệu nguồn; UI đã sẵn sàng hiện "Chưa có giải thích" khi có dữ liệu.
4. **Đồng bộ tiến độ / đăng nhập** — tiến độ và Sổ ôn tập chỉ lưu localStorage trên
   1 trình duyệt; chưa có sync tài khoản.
5. **Đồng bộ Supabase live** — chưa có project Supabase thật để test đường API
   (`getExam`/`listExams` Supabase chưa được kiểm chứng live; fallback JSON đã
   được thiết kế để chạy độc lập).
6. **Đề 2026-07** — chưa có đủ dữ liệu để đưa vào web (chỉ có memo research).
7. **Ảnh thật trong đề** — code đã sẵn sàng, chưa có file ảnh nào để kiểm chứng
   hiển thị thực tế (xem mục "Ảnh trong đề bài").

## Cấu trúc

```
frontend/
├── package.json            # react 19, @supabase/supabase-js ^2.0.0, vite 8
├── vite.config.js          # base './' (chạy được cả khi host ở subpath)
├── index.html
├── .env.example            # VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY
├── .gitignore
├── scripts/
│   └── build-data.mjs      # sinh public/data/ từ ~/workspace/jlpt-practice/data/
├── public/data/            # sinh bởi build-data (index.json + exams/*.json)
└── src/
    ├── main.jsx
    ├── index.css           # mobile-first, không margin âm trên thanh sticky
    ├── App.jsx             # home → quiz → result; làm nhóm đề; Sổ ôn tập
    ├── lib/
    │   ├── exam.js         # flattenExam, sectionList, scoreQuestions,
    │   │                   # lưu tiến độ, Sổ ôn tập, audioUrl (session YYYY-MM)
    │   └── data.js         # data layer 2 mode (Supabase / JSON fallback)
    └── components/
        ├── QuestionView.jsx  # 1 câu hỏi + SafeImage + render ảnh markdown
        └── ReviewBook.jsx    # danh sách Sổ ôn tập + màn ôn lại
```

## Kiểm chứng build-data

Chạy `npm run build-data` sẽ in báo cáo và đối chiếu với
`backend/seed/dry-run-report.json`: 60 kỳ, 3.649 câu (N1 2.355, N2 1.294),
10 câu disputed đúng id, 2.494 câu có lời giải, 1.155 câu chưa có. Lệch số nào
→ script exit 1, xem lại dữ liệu nguồn trước khi dùng.
