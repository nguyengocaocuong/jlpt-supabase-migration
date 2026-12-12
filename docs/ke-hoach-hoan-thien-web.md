# Kế hoạch hoàn thiện web Mochi (2026-12-12)

Nguyên tắc: làm xong xuôi rồi mới báo cáo một lần. Mỗi đợt build
pass + test UI tự động + chụp màn hình review bằng mắt (desktop,
thu gọn, mobile, dark) + commit/push branch `feat/frontend-backend`.
Không merge main khi chưa được duyệt.

## Đã xong
- Shell sidebar thu gọn/drawer avatar/topbar, icon SVG thống nhất
- Dashboard, Học (4 chương trình, trục học, track), Danh mục 5 tab
  lọc cấp độ cuộn vô hạn đánh dấu, Ôn tập SRS, Luyện đề 60 kỳ làm
  bài timer, Tiến độ, Cài đặt, Đăng nhập, DB Supabase thật + API
- Kiểm thử: UI 28 mục + API 10 mục, mobile/dark/thu gọn

## Đợt 1 — Chi tiết học (lõi vòng lặp)
- Chi tiết từ vựng/ngữ pháp/kanji: nghĩa, ví dụ, liên kết, đánh dấu,
  nút vào bài học/ôn tập; nút Học trong danh mục mở chi tiết thật
- So sánh dễ nhầm 〜わけだ/〜はずだ
- Đọc hiểu chú thích: chạm từ xem nghĩa, dịch từng đoạn, câu hỏi
- Chi tiết giáo trình: chương → bài, trạng thái từng bài
- Bài học theo bước: mục tiêu → học mới → luyện → kiểm tra → tổng kết

## Đợt 2 — Tìm kiếm + bán hàng
- Tìm kiếm Ctrl K thật trên từ vựng/ngữ pháp/kanji/bài đọc/giáo trình
- Gói cước Free/Pro, checkout VietQR/MoMo (giao diện, chờ backend
  thanh toán), paywall đúng điểm khi xem giải thích vượt giới hạn

## Đợt 3 — Cửa vào + màn phụ
- Landing cho khách, onboarding chọn cấp độ/mục tiêu
- Flashcards, Sổ ôn tập, Điểm yếu, Lộ trình/kế hoạch, Thành tích,
  Thông báo, Thư viện, Hồ sơ, Trợ giúp
- Kết quả làm đề theo mockup: điểm, phân tích theo 問題, câu sai
  vào SRS, gợi ý bài học bổ điểm yếu

## Đợt 4 — Kiểm thử tổng + báo cáo
- Mở rộng tests/test-ui.mjs phủ mọi màn mới, chạy toàn bộ
- Chụp bộ ảnh cuối, rà soát bằng mắt từng màn
- Báo cáo một lần: đã làm gì, test đạt bao nhiêu, còn thiếu gì
  (nội dung dày, thanh toán thật, đăng nhập end-to-end)

## Ngoài phạm vi đợt này (cần quyết định/nội dung riêng)
- Nạp dày nội dung thật thay seed, audio nghe, kaiwa đóng vai thật,
  AI chấm bài, thanh toán thật VietQR/MoMo, tên thương hiệu/domain,
  giá bán chính thức, DB triển khai thật
