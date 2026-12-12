# Đánh giá chuyên gia Mochi — 2026-12-12 (đi từng tính năng bằng trình duyệt thật)

## Điểm mạnh đã có
- Luồng phân cấp chương trình → cấp độ → học/thi → kỹ năng/giáo trình/lẫn lộn rõ ràng.
- Kho dữ liệu thật lớn: 646 ngữ pháp, 3.678 từ DB, 2.136 kanji, 3.649 câu đề, BJT 360, kaiwa 34.
- Bài học theo phiên: học thẻ → luyện tập → tổng kết → SRS; đáp án tranh cãi gắn cờ trung thực.

## Thiếu sót giao diện (đã sửa đợt này)
1. Số liệu bịa ở topbar/dashboard/tiến độ (streak 12, 142 ngày, 23 mục) → thay bằng số thật: streak theo ngày học, đếm ngược kỳ thi thật, mục chờ ôn từ đánh dấu thật, tiến độ từ điểm luyện tập thật.
2. Tìm kiếm chỉ tra dữ liệu mẫu → tra kho thật 3.464 từ + 646 ngữ pháp + 2.136 kanji.
3. Thẻ từ vựng trống, không nghe được phát âm, ví dụ không tô từ khóa → thêm nút nghe (TTS tiếng Nhật), tô đậm từ trong câu ví dụ.
4. SRS hiện nút chấm điểm trước khi trả lời → chỉ hiện sau khi chọn đáp án, kèm hướng dẫn.
5. Thẻ đề thi thiếu thông tin quyết định → thêm nhãn giải thích + trạng thái làm dở/số câu đã trả lời.

## Thiếu sót tính năng còn lại (đợt sau)
- Nghe hiểu chưa có màn riêng (chưa có audio; dùng TTS + script tự soạn).
- Đọc hiểu mới có danh sách + 5 bài 読解; cần màn đọc chú thích chạm từ cho 10 bài đọc kho.
- Kết quả làm đề cần phân tích theo 問題 và gợi ý bài học bổ điểm yếu tự động.
- Bài tập thao tác trực tiếp (sắp xếp câu, ghép cặp) kiểu Brilliant chưa có.
- Heatmap hoạt động + huy hiệu cột mốc chưa có.
- Đăng nhập thật + đồng bộ tiến độ giữa thiết bị chưa kiểm chứng end-to-end.
- Thanh toán thật chưa nối (UI VietQR/MoMo mới là giao diện).
- URL routing chưa có (điều hướng bằng state), ảnh hưởng chia sẻ link bài học.
- Linh vật nền vuông be trên hero: cần bản nền trong suốt.

## Thuận lợi cho chuyên gia đánh giá
- Test tự động 45 UI + 12 API chạy một lệnh, ảnh chụp từng màn trong docs/design/shots-frontend/.
- Dữ liệu có nguồn/giấy phép từng mục (SOURCES.md), đáp án tranh cãi gắn cờ.
- Mọi số liệu hiển thị truy được về dữ liệu thật trên máy/DB.
