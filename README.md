# Luyện thi JLPT N1/N2 — frontend React + backend Supabase

Web luyện đề thi thật JLPT N1/N2: làm bài, bấm giờ như thi thật, chấm điểm,
xem đáp án + giải thích từng câu, Sổ ôn tập gom câu sai / câu chưa biết.

**Ngân hàng đề:** N1 30 kỳ / 2.355 câu, N2 30 kỳ / 1.294 câu — tổng **3.649 câu**.
Đáp án là đáp án hiển thị trên nguồn tham khảo (onjlpt.com, MOJi…), **không phải
key chính thức của JEES**; 10 câu đang tranh cãi được giữ cờ `answerDisputed`
và web hiện badge ⚠️.

## Giao diện

![Trang chủ N1](docs/screenshots/01-home-n1.png)

![Làm bài — câu hỏi, phiếu trả lời ghim, timer](docs/screenshots/04-quiz.png)

![Xem đáp án + giải thích ngay khi đang làm](docs/screenshots/05-quiz-answer.png)

![Giải thích tách khối — đáp án đúng, dòng sai, Dễ nhầm, cảnh báo nguồn](docs/screenshots/05b-explanation.png)

![Kết quả sau khi nộp](docs/screenshots/06-result.png)

![Sổ ôn tập](docs/screenshots/07-review-book.png)

![Trang chủ trên mobile](docs/screenshots/08-home-mobile.png)

Mục **Học** (học theo bài, không phải đề thi) — 3 track Từ vựng / Ngữ pháp /
読解; 読解 đã có 4 bài (cách làm từng dạng, ngắt câu 5 bước, giải thích từng
lựa chọn, bảng từ vựng kèm cách đọc), Từ vựng và Ngữ pháp chờ chọn nguồn tư liệu:

![Mục Học — 3 track Từ vựng / Ngữ pháp / 読解](docs/screenshots/10-learn-home.png)

![Bài học 読解 — bảng cách làm, phân tích ngắt câu](docs/screenshots/11-learn-lesson.png)

Toàn bộ ảnh: `docs/screenshots/`. Kiểm chứng tương tác xem
[`frontend/VERIFICATION.md`](frontend/VERIFICATION.md).

## Cấu trúc repo

| Thư mục / file | Nội dung |
|---|---|
| `frontend/` | App React + Vite 8. Đọc Supabase khi có project, đọc JSON tĩnh khi chưa có |
| `frontend/public/data/` | Data fallback sinh từ JSON gốc: 60 kỳ, 3.649 câu (5,8 MB) |
| `frontend/VERIFICATION.md` | Báo cáo kiểm chứng build + dev-check tương tác |
| `backend/schema.sql` | Tạo bảng `exams`, `sections`, `parts`, `questions`, `audio_files` (+ RLS: anon chỉ SELECT) |
| `backend/seed/` | Script nạp dữ liệu vào Supabase (upsert — chạy lại được) |
| `backend/storage.sql` | Bucket `listening-audio` public-read cho mp3 nghe |
| `api.md` | 3 endpoint đọc cho frontend (danh sách kỳ, 1 đề đầy đủ, Sổ ôn tập) |
| `verification.md` | Báo cáo dry-run seed: 22/22 kiểm chứng pass |
| `extension/` | Extension Chrome tải mp3 nghe N1 từ Moodle (kèm file zip) |
| `docs/screenshots/` | Ảnh chụp giao diện |

Branch làm việc: **`feat/frontend-backend`** (chưa merge vào `main`).

## Chạy frontend

```bash
cd frontend
npm install
npm run dev        # http://127.0.0.1:5173/
```

- Chưa có project Supabase thì app tự dùng JSON tĩnh (badge “Nguồn dữ liệu:
  JSON tĩnh (fallback)”).
- Sinh lại data fallback sau khi sửa dữ liệu gốc:
  ```bash
  npm run build-data   # đọc ~/workspace/jlpt-practice/data/
  npm run build        # build production
  ```
- Cấu hình Supabase (khi đã có project): copy `frontend/.env.example`
  thành `.env`, điền `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`.

## Đưa dữ liệu lên Supabase (làm 1 lần, khi đã có project)

1. Tạo project free tại supabase.com, region **Northeast Asia (Tokyo)**
   (`ap-northeast-1`).
2. Vào **SQL Editor**, chạy toàn bộ `backend/schema.sql`, rồi chạy
   `backend/storage.sql` (bucket audio — chạy luôn cũng được, mp3 nạp sau).
3. Vào `backend/seed/`, copy `.env.example` thành `.env`, điền
   `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`, rồi:
   ```bash
   npm install
   npm run seed
   ```
4. Kiểm chứng trong SQL Editor (số phải khớp):
   - Kỳ: N1 = 30, N2 = 30 · Tổng câu: **3.649** (N1 2.355, N2 1.294)
   - Câu disputed: **10** · Câu chưa có lời giải: **1.155** · Câu có lời giải: **2.494**
   - Bảng `audio_files`: 0 dòng (chưa nạp mp3)

> ⚠️ **service_role key:** chỉ dùng trong file `.env` ở máy chạy seed.
> **Không commit, không gửi qua chat/email.** Key này bypass RLS — ai có key
> là ghi/xóa được toàn bộ database. Nếu lỡ lộ: **Settings → API → Rotate keys**.

Chi tiết endpoint và kiểm chứng: [`api.md`](api.md),
[`verification.md`](verification.md).

## Audio nghe (chưa làm)

Bảng `audio_files` hiện trống, `questions.audio_url` đang `null`. Cần 1.065
file mp3 nghe N1 (29 kỳ 07/2010 → 12/2024) — lấy từ Moodle bằng extension
trong `extension/` (cài vào Chrome đã đăng nhập Moodle rồi tải), sau đó nạp
theo quy ước `audio/listening/<mã-đề>/<part>-<nn>.mp3` trong `api.md`.

## Còn chờ

- [ ] Tạo project Supabase free → chạy schema + seed thật → test đường API live
- [ ] Nạp 1.065 mp3 nghe N1 khi có đủ file
- [ ] N3/N4: đang staging riêng tại `~/workspace/jlpt-practice/data-n3n4/`,
      nguồn onjlpt đã xác minh là **không tin được** (câu diễn đạt lại, đáp án
      sai cơ bản) — chưa chạy loạt, chờ quyết định đổi nguồn
- [ ] Đồng bộ tiến độ đa thiết bị: mặc định **không làm** (tiến độ lưu
      localStorage ở máy người dùng)

## Kiến trúc: frontend và backend ở đâu

- **Frontend**: `frontend/` — React + Vite, chạy trên máy người dùng.
- **Backend**: Supabase (không tự viết server ở giai đoạn này) gồm
  PostgreSQL (bảng đề thi + hệ thống học), PostgREST (API tự sinh từ
  bảng), Auth (đăng nhập email/mật khẩu), Row Level Security (phân
  quyền từng dòng: nội dung đọc công khai, tiến độ chỉ chủ tài khoản),
  Storage (audio sau này). Frontend gọi thẳng API Supabase bằng
  publishable key; key này an toàn để lộ vì RLS chặn ở tầng DB.
- Khi bán thật cần thanh toán VietQR/MoMo, webhook, AI: thêm một
  backend nhỏ (Supabase Edge Functions hoặc server riêng) giữ secret
  key, frontend không đổi kiến trúc.
- Đổi DB (thử nghiệm → triển khai thật) chỉ đổi biến môi trường,
  không sửa code.

## Chạy local với DB thật

```bash
git clone -b feat/frontend-backend git@github-nguyengocaocuong:nguyengocaocuong/jlpt-supabase-migration.git
cd jlpt-supabase-migration/frontend
cp .env.example .env   # điền VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY (publishable key)
npm install
npm run dev            # mở http://localhost:5173
```

- Đăng ký tài khoản trong app; nếu Supabase bật xác nhận email, vào
  Dashboard → Authentication → Providers → Email → tắt "Confirm email"
  cho môi trường thử nghiệm, hoặc bấm link xác nhận trong hộp thư.
- Không điền `.env` thì app chạy JSON tĩnh fallback (luyện đề được,
  danh mục học/SRS/tài khoản cần DB).
