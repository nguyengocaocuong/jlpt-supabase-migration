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

## Restyle theo bản HTML tĩnh cũ — 2026-12-08

User phản hồi giao diện mới xấu và giải thích đáp án đều một màu. Kiểm chứng
bằng `artifact.inspect` trên web live `luyen-thi-jlpt-n1` cho thấy bản cũ có
hệ design token + bộ máy tách giải thích `explSegments()/explKind()/
explHtml()` mà bản React đã làm rơi. Đã port lại:

- **Tokens:** nền ấm `#f6f6f3`, accent đỏ gạch `#b3352b`, đúng `#1e7b34`,
  cảnh báo `#9a6a00` (+ bộ dark mode); font Be Vietnam Pro + Noto Serif JP
  (link Google Fonts trong `frontend/index.html`, fallback hệ thống khi
  fonts.googleapis.com bị chặn).
- **Trang chủ:** lưới thẻ 2 cột ≥860px, pill stat (`Kỳ`, `N câu`, `N phút`),
  nút chính đỏ gạch; **ghi chú nguồn dài trên thẻ kỳ đã ẩn** (như bản cũ —
  dữ liệu vẫn giữ trong JSON, nguồn vẫn hiện ở dòng nguồn trong màn xem lại).
- **Màn làm bài:** thanh trên sticky + blur, timer `CÒN LẠI 19px/800` (đỏ khi
  ≤600s), phiếu trả lời sticky top 84px, ô đã làm nền đen, số câu nền đen,
  từ gạch dưới `.tgt` (dữ liệu không có field `target` nên `[xxx]`/`［xxx］`
  trong thân câu được bỏ ngoặc và gạch dưới — dữ liệu 2025-12 dùng ngoặc
  toàn độ rộng ［］).
- **Giải thích (`src/lib/explanation.jsx`):** tách đoạn văn dài theo nhãn
  thành hộp đáp án đúng xanh lá (đáp án gạch chân), khối dịch nghiêng nền
  xám, dòng sai/đúng thụt 20px viền trái đỏ/xanh + ✗/✓, hộp ghi chú vàng,
  hộp cảnh báo nguồn đỏ; từ Nhật ngắn in đậm serif, số ①②③④ màu accent.
  Kiểm chứng segmenter trên 242 giải thích mẫu: 239 có khối đáp án, 232 có
  dòng sai, 239 có ghi chú, 122 có cảnh báo nguồn, 0 đoạn rỗng.
- **Kết quả:** điểm lớn 44px/800.
- `npm run build` pass (64 modules, JS ~260 kB, CSS ~17 kB). Ảnh chụp lại
  toàn bộ bằng `/tmp/jlpt-shots/shots.cjs` (thêm `05b-explanation.png` —
  cận cảnh khối giải thích câu 2025-12 Q1: dịch + đáp án đúng 1. がんじょう
  + 3 dòng sai + Dễ nhầm + Cụm hay gặp + cảnh báo nguồn MOJi).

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
