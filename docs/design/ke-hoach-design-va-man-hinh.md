# Kế hoạch design và màn hình — trẻ trung, sinh động, thân thiện

*Căn cứ: kế hoạch tính năng + hệ thống học. Board minh họa:
`docs/design/design-board-v2.html`. Ảnh minh họa: `docs/design/assets/`.*

## 1. Hướng design đã chọn

**Tinh thần:** trẻ trung, sinh động, thân thiện như Duolingo/Brilliant, nhưng
vẫn nghiêm túc với người học N3–N1 và người đi làm — vui mà không trẻ con,
màu rực mà không lòe loẹt, hiệu ứng có chủ đích chứ không trang trí thừa.

**Linh vật:** Mochi — nhân vật bánh mochi tròn trắng, khăn hachimaki đỏ san hô,
ba lô teal, cầm bút chì. Xuất hiện ở landing, dashboard, trạng thái rỗng,
hoàn thành bài, gói cước. Linh vật là tài sản thương hiệu: người học nhớ mặt
Mochi trước khi nhớ tên web. Ba tư thế đã gen: chào (mascot-main), đọc sách
(mascot-reading), ăn mừng cúp (mascot-celebrate), cộng cảnh hero học nhóm
(hero-learners). Gen thêm theo cùng prompt/palette khi cần tư thế mới
(ôn tập, kính ngữ, nghe, ngủ gật khi hết hạn ôn...).

## 2. Bộ màu

| Vai trò | Màu | Dùng cho |
|---|---|---|
| Nền kem ấm | `#FFF9F2` | Nền toàn web, cảm giác giấy + nắng |
| Mực tím than | `#26224A` | Chữ chính, mềm hơn đen tuyền |
| **Đỏ san hô (chính)** | `#FF5347` | Hành động chính, ngữ pháp, điểm nhấn thương hiệu |
| Vàng nắng | `#FFB020` | Streak, thành tích, kaiwa |
| Teal | `#00B8A9` | Đọc hiểu, trạng thái đúng/hoàn thành |
| Tím nho | `#7C5CFF` | Kính ngữ, từ vựng nâng cao |
| Xanh trời | `#3E9BFF` | Từ vựng, thông tin |
| Hồng sakura | `#FF8FB1` | Trang trí, badge, minh họa |

Mỗi track một màu nhận diện, dùng nhất quán ở chip, nút, thanh tiến độ, thẻ:
Từ vựng xanh trời · Ngữ pháp đỏ san hô · Đọc hiểu teal · Kanji hồng sakura ·
Nghe hiểu tím nho · Kaiwa vàng nắng · Kính ngữ/Business tím nho đậm.
Màu phụ đi kèm bản nhạt (tint 10–14%) làm nền thẻ/chip.

## 3. Chữ, hình khối, hiệu ứng

- **Chữ:** Baloo 2 (tiêu đề, bo tròn trẻ trung, hỗ trợ tiếng Việt) + Be Vietnam
  Pro (nội dung) + Noto Serif JP (văn bản Nhật dài) + font Nhật bo tròn cho
  từ/mẫu trưng bày lớn.
- **Hình khối:** bo góc lớn 16–24px; nút "chunky" có bóng đáy 4px, bấm xuống
  lún thật; thẻ viền 2px màu nhạt + bóng mềm màu; blob và chấm bi trang trí;
  vòng tiến độ tròn; huy hiệu sao/lửa streak.
- **Hiệu ứng:** thẻ hover nhấc lên; thanh tiến độ có vệt sáng chạy; linh vật
  nhún nhẹ (bob); hoàn thành bài có confetti + Mochi ăn mừng; popup nghĩa trượt
  lên; thẻ ôn lật 3D; chuyển màn fade/slide 200ms; số đếm chạy khi nhận điểm.
  Tôn trọng `prefers-reduced-motion`.
- **Icon:** bộ icon nét tròn thống nhất (Phosphor/Lucide), không dùng emoji làm
  icon hệ thống; emoji chỉ trong nội dung thân thiện có kiểm soát.
- **Minh họa:** phong cách flat vector, nét dày, palette trên, nền kem; mỗi
  track/trạng thái rỗng có minh họa riêng cùng hệ.

## 4. Danh mục màn hình chi tiết

### Nhóm A — Thu hút và vào hệ thống
1. **Landing:** hero minh họa học nhóm + Mochi, tuyên bố vòng lặp học, bằng
   chứng chất lượng (giải thích mẫu thật), track giới thiệu, giá Free/Pro,
   câu hỏi thường gặp, CTA đăng ký/học thử. Vào từ quảng cáo/tìm kiếm → đăng ký.
2. **Đăng ký/đăng nhập:** email/Google, Mochi chào, lỗi thân thiện. → Onboarding.
3. **Onboarding mục tiêu:** 3 bước chọn cấp độ, ngày thi, mục đích; test nhanh
   tùy chọn; kết thúc vào thẳng phiên học đầu. → Dashboard.

### Nhóm B — Học hằng ngày (vòng lặp cốt lõi)
4. **Dashboard:** Mochi + lời chào theo tiến độ, tiếp tục học, hàng đợi ôn đến
   hạn, điểm yếu + bài bổ khuyết, đếm ngược kỳ thi, streak, track đang theo.
5. **Trang Học (lộ trình):** thẻ track theo màu, khóa theo cấp độ/chủ đề/giáo
   trình, bản đồ chương–bài trạng thái đã/đang/sắp học, lọc.
6. **Trang khóa học:** mục tiêu khóa, chương và bài, tiến độ, kiểm tra chốt chương.
7. **Trình phát bài học (lesson player):** khung chung mọi track — thanh bước,
   mục tiêu, học mới, luyện tập từng dạng, phản hồi giải thích, kiểm tra chốt,
   tổng kết confetti + Mochi + mục vào SRS. Biến thể nội dung theo track:
   từ vựng, ngữ pháp, kanji, đọc hiểu, nghe, kaiwa, kính ngữ.
8. **Bài đọc hiểu:** đoạn văn chú thích gạch chân, popup nghĩa, cài đặt
   漢字/ふりがな/ひらがな, từ khóa, ngắt câu, làm câu hỏi.
9. **Chi tiết từ vựng / ngữ pháp:** chữ lớn, nghĩa, ví dụ audio, dễ nhầm, biến
   thể sắc thái, xuất hiện ở đâu, thành thạo, thêm SRS, đánh dấu học lại.
10. **So sánh ngữ pháp dễ nhầm:** hai mẫu cạnh nhau, điểm khác quyết định,
    ví dụ đối chiếu, bẫy đề, luyện phân biệt.

### Nhóm C — Luyện đề và ôn tập
11. **Danh sách đề:** lọc kỳ/cấp độ/phần, trạng thái đã làm + điểm, chọn nhóm đề.
12. **Làm đề:** timer, phiếu trả lời ghim, đánh dấu, xem đáp án + giải thích tách
    khối, chạm từ/mẫu mở chi tiết, học bổ khuyết.
13. **Kết quả + phân tích:** điểm, đúng/sai theo dạng, điểm yếu mới, bài bổ
    khuyết đề xuất, Mochi phản ứng theo kết quả.
14. **Ôn tập SRS:** thẻ lật, tự chấm Quên/Khó/Nhớ/Dễ, tiến độ phiên, tổng kết
    confetti; chế độ ôn bắt kịp 10 phút.
15. **Sổ ôn tập / Đã đánh dấu:** gom mọi mục chờ học lại, lọc, ôn ngay.
16. **Tiến độ / Điểm yếu:** bản đồ thành thạo theo điểm kiến thức, lịch sử,
    báo cáo tuần.

### Nhóm D — Hệ thống và bán hàng
17. **Tìm kiếm toàn hệ thống:** Ctrl+K, gom nhóm theo loại, màu nhận diện.
18. **Gói cước / Thanh toán:** so sánh Free/Pro/gói kỳ thi, VietQR + MoMo,
    Mochi ăn mừng khi nâng cấp, chính sách hoàn tiền rõ.
19. **Cài đặt:** hiển thị chữ Nhật, nghĩa Việt, cỡ chữ, thông báo, mục tiêu ngày.
20. **Hồ sơ:** gói đang dùng, ngày thi, streak, đăng xuất.
21. **Trạng thái đặc biệt:** rỗng (chưa có mục ôn — Mochi ngủ), lỗi mạng, hết hạn
    gói, bảo trì — đều có minh họa và lối đi tiếp, không trang trắng.

### Liên kết luồng chính
Landing → Đăng ký → Onboarding → Dashboard ⇄ (Học → Bài học → SRS) ⇄
(Luyện đề → Sai → Giải thích → Bài bổ khuyết → SRS) → Tiến độ → Gói cước.
Mọi trang chi tiết mở được từ mọi nơi có gạch chân/chip; mọi bài học kết thúc
bằng vào SRS; paywall xuất hiện tại giải thích đầy đủ, ôn vượt giới hạn,
bài học Pro — luôn kèm lối quay lại học free.

## 5. Board minh họa v2 (đợt này)

10 màn vẽ theo design system trên với nội dung thật và ảnh minh họa đã gen:
1 Landing · 2 Dashboard · 3 Học/lộ trình · 4 Trình phát bài học từ vựng ·
5 Bài đọc hiểu chú thích · 6 Chi tiết ngữ pháp + so sánh · 7 Làm đề + giải
thích · 8 Ôn tập SRS · 9 Gói cước · 10 Mobile.
