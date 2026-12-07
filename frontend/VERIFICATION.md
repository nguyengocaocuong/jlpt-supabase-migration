# Kiểm chứng frontend + backend — 2026-12-07

## Đã kiểm chứng ✅

### Build (2026-12-07, commit `1731713`)

- `npm install` pass sau khi sửa `@vitejs/plugin-react` 4.x → 5.x (Vite 8).
- `npm run build-data` pass: **“TẤT CẢ KIỂM CHỨNG ĐỀU PASS”** — 60 exams, 3.649 câu
  (N1 2.355, N2 1.294), data fallback sinh ra tại `frontend/public/data/` (5,8 MB).
- `npm run build` pass: Vite 8.4.1, 63 modules, JS ~254 kB (gzip ~79 kB),
  CSS ~10 kB (gzip ~2,5 kB).

### Dev-check tương tác (2026-12-07, headless Chromium trên máy chạy Vite dev server)

Chạy `npm run dev`, mở `http://127.0.0.1:5173/`, click qua toàn bộ flow bằng
Playwright. Ảnh chụp ở `docs/screenshots/`:

| Ảnh | Màn hình | Kết quả |
|---|---|---|
| `01-home-n1.png` | Trang chủ tab N1 | Danh sách 30 kỳ tải đủ, mới nhất trước |
| `02-home-n2.png` | Trang chủ tab N2 | Danh sách 30 kỳ tải đủ |
| `03-exam-detail.png` | Mở 1 kỳ (N1 2025-12) | Hiện section, nút từng 問題1–6, nút “Làm toàn bộ đề (60 phút)” |
| `04-quiz.png` | Làm 問題1 | Câu + 4 lựa chọn, timer 59:59/60 phút, phiếu trả lời ghim bên phải |
| `05-quiz-answer.png` | Chọn đáp án + “Xem đáp án” | Đáp án đúng tô xanh “✓ Đáp án đúng”, hiện giải thích đầy đủ + nguồn đáp án |
| `06-result.png` | Nộp bài | Chấm đúng 1/6, breakdown đúng/sai/chưa chấm/chưa trả lời, nút “Xem lại tất cả các câu” |
| `07-review-book.png` | Sổ ôn tập | Câu đánh dấu “Không biết làm” đã vào sổ (1 câu), có filter Tất cả / Chỉ câu sai / Chỉ câu chưa biết |
| `08-home-mobile.png` | Trang chủ mobile 390px | 1 cột, không tràn ngang |

- Không có lỗi JS chặn flow (không `pageerror`). 1 lỗi console duy nhất là
  `favicon.ico` 404 — đã sửa bằng `frontend/public/favicon.svg` + link trong
  `index.html`.
- Dữ liệu fallback khớp kiểm chứng dry-run: 60 kỳ, 3.649 câu, 10 câu disputed
  (giữ cờ `answerDisputed`, web hiện badge ⚠️).

## Chưa kiểm chứng ⚠️

- **Đường Supabase live:** chưa có project — data layer Supabase chưa được test
  thật. Cần tạo project free rồi chạy `backend/schema.sql` + seed thật (xem
  README gốc).
- **Audio nghe:** chưa có file mp3 (1.065 file, user tự tải sau). Player chỉ
  kiểm chứng ở mức code, chưa nghe thật.
- **Timer tự nộp khi hết giờ:** logic có trong code, chưa chờ hết giờ để test thật.
- **Làm nhóm đề (nhiều 問題 × nhiều kỳ):** UI có nút, chưa click qua flow đầy đủ.
- **Ảnh trong câu hỏi:** code đã hỗ trợ render ảnh (SafeImage + markdown),
  nhưng dữ liệu N1/N2 hiện tại chưa có URL ảnh thật nên chưa kiểm chứng hiển thị.
- **Cloud browser không mở được dev server local:** trình duyệt cloud chạy ở VM
  riêng, từ chối mọi IP nội bộ (`127.0.0.1`, `198.19.0.2`) ngay ở bước yêu cầu.
  Dev-check trên đã chạy bằng headless Chromium ngay trên máy Vite thay thế.

## Cách chạy lại dev-check

```bash
cd frontend
npm run dev            # http://127.0.0.1:5173/
```

Script chụp ảnh (Playwright, dùng Chromium có sẵn trong `~/.cache/ms-playwright`):
`/tmp/jlpt-shots/shots.cjs` — chạy lại sau mỗi lần sửa UI lớn rồi đối chiếu
ảnh trong `docs/screenshots/`.
