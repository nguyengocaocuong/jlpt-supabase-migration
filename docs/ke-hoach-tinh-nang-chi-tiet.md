# Kế hoạch tính năng chi tiết

*Căn cứ: `docs/research/bao-cao-dieu-tra.md`. Thứ tự: tính năng (tài liệu này)
→ màn hình → liên kết luồng → design system → vẽ. Mỗi tính năng ghi rõ vấn đề
người dùng, giải pháp, bằng chứng, gói Free/Pro, phụ thuộc và chỉ số đo.*

**Định vị một câu:** Hệ thống học tiếng Nhật cho người Việt nối vòng lặp
*làm đề → hiểu vì sao sai bằng tiếng Việt → học đúng điểm yếu → ôn SRS → đo tiến bộ*,
không quảng cáo, đáp án tranh cãi gắn cờ trung thực.

**Persona:** N3 làm phễu đông nhất; N2/N1 thu tiền chính; người đi làm ở Nhật
(business/kính ngữ) là ngách giá trị cao ở V2 và lý do giữ chân sau kỳ thi.

---

## A. Lõi vòng lặp học (MVP — bán được)

### A1. Tài khoản + onboarding mục tiêu
- **Vấn đề:** app giáo dục mất phần lớn người dùng trong ngày đầu (retention D30
  chỉ 2–3,6%); vào app không biết học gì là bỏ.
- **Giải pháp:** đăng ký email/Google trong 30 giây; onboarding 3 câu: cấp độ mục
  tiêu (N5–N1 / đi làm), ngày thi dự kiến, trình độ hiện tại (test nhanh 10 câu
  tùy chọn). Xong là vào thẳng một phiên học thật, không qua màn giới thiệu dài.
- **Gói:** Free. **Phụ thuộc:** Supabase Auth. **Đo:** % hoàn thành onboarding,
  % làm xong phiên đầu trong ngày đầu (kích hoạt).

### A2. Luyện đề theo kỳ / phần / dạng bài / nhóm đề
- **Vấn đề:** thí sinh cần luyện đúng format, đúng áp lực giờ; web lá cải đề sai,
  đáp án truyền miệng.
- **Giải pháp:** ngân hàng hiện có N1 30 kỳ + N2 30 kỳ (3.649 câu), làm cả đề /
  từng phần / từng 問題 / nhóm nhiều kỳ; timer tự nộp; phiếu trả lời ghim; đánh
  dấu không biết; câu tranh cãi gắn cờ ⚠️; ghi nguồn đáp án tham khảo, không mạo
  danh key chính thức.
- **Gói:** Free làm giới hạn (ví dụ 2 kỳ gần nhất mỗi cấp + xem đáp án); Pro toàn bộ.
- **Phụ thuộc:** DB schema mở rộng, seed dữ liệu hiện có. **Đo:** số phần đề hoàn
  thành/người/tuần, tỷ lệ bỏ dở.

### A3. Giải thích chi tiết tiếng Việt từng lựa chọn — tính năng bán tiền chính
- **Vấn đề:** biết đáp án đúng mà không hiểu vì sao sai thì lần sau sai tiếp;
  phản hồi chỉ đúng/sai gần như vô giá trị học tập (effect size 0,05).
- **Giải pháp:** mỗi câu có giải thích cấu trúc cố định: dịch câu, đáp án đúng +
  chứng cứ, vì sao **từng** lựa chọn còn lại sai, bẫy/dễ nhầm, cách đọc mọi từ.
  Đã có 2.494/3.649 câu; hoàn thiện nốt ~1.155 câu theo lưu lượng học.
- **Bằng chứng:** phản hồi giải thích chi tiết effect size 0,49 (Van der Kleij 2015).
- **Gói:** Free xem đáp án + giải thích rút gọn + một số câu mẫu đầy đủ mỗi ngày;
  **Pro giải thích đầy đủ mọi câu**. Paywall hiện đúng lúc vừa sai.
- **Phụ thuộc:** quy trình biên soạn AI nháp + giáo viên N1 kiểm chứng; nút báo lỗi
  từng câu. **Đo:** % người free chạm paywall giải thích → chuyển đổi; báo lỗi/1.000 lượt xem.

### A4. Liên kết điểm kiến thức trong câu hỏi
- **Vấn đề:** sai câu vì một mẫu ngữ pháp/từ cụ thể nhưng không biết học ở đâu.
- **Giải pháp:** mỗi câu hỏi gắn nhãn từ/mẫu nó kiểm tra; trong thân câu và giải
  thích, từ gạch chân / chip ngữ pháp bấm mở trang chi tiết; cuối giải thích có
  "học bổ khuyết" dẫn thẳng bài học của điểm yếu.
- **Gói:** Free xem trang chi tiết cơ bản; Pro liên kết đầy đủ + bài bổ khuyết.
- **Phụ thuộc:** đồ thị tri thức (entity_relations), annotation. **Đo:** % lượt sai
  có bấm học bổ khuyết.

### A5. Sổ ôn tập tự động + đánh dấu học lại
- **Vấn đề:** người học tự ghi sổ lỗi bằng tay, chép Anki thủ công, rồi bỏ.
- **Giải pháp:** câu sai / không biết tự vào sổ; nút 🔖 đánh dấu mọi thực thể
  (từ, mẫu, câu, bài); một trang gom tất cả, lọc theo loại/cấp độ.
- **Gói:** Free xem sổ; Pro ôn theo lịch SRS. **Đo:** số mục vào sổ, % được ôn lại.

### A6. Ôn tập SRS hàng đợi duy nhất
- **Vấn đề:** nhớ lâu cần ôn ngắt quãng; nhiều hàng đợi rời rạc và tồn đọng gây
  bỏ cuộc (phàn nàn thật ở Bunpro/WaniKani/Mochi).
- **Giải pháp:** một hàng đợi gom từ, mẫu, câu sai, mục đánh dấu; thang giai đoạn
  dễ hiểu (4 giờ → 8 giờ → 1/2 ngày → 1/2 tuần → 1/4 tháng → thuộc hẳn), tự chấm
  Quên/Khó/Nhớ/Dễ; giới hạn mục mới/ngày theo khả năng; chế độ "ôn bắt kịp 10
  phút" sau kỳ nghỉ; dự báo hàng đợi 7 ngày; lịch tính ngược ngày thi khi gần thi.
  Câu ôn giống nhiệm vụ đích: điền khuyết, chọn đáp án dạng JLPT, tự nhớ nghĩa/cách đọc.
- **Bằng chứng:** SRS L2 g≈0,58–0,80; truy hồi g≈0,50.
- **Gói:** Free 10 mục/ngày; **Pro không giới hạn**. **Đo:** mục ôn đúng hạn/tuần
  (ngôi sao bắc đẩu), tỷ lệ tồn đọng, retention D7/D30.

### A7. Bài đọc hiểu nhiều lớp + chú thích chạm xem nghĩa
- **Vấn đề:** đọc hiểu là phần "khó nhằn" nhất, đoạn dài không kịp giờ; dịch sẵn
  không dạy được cách đọc.
- **Giải pháp:** khuôn bài học: mục tiêu → đọc đề trước, gạch từ khóa, định vị
  đoạn liên quan → đoạn văn in đậm từ khóa + bảng vai trò → ngắt câu 5 bước →
  từ vựng/ngữ pháp trong câu bấm mở được → làm câu hỏi loại trừ bằng chứng cứ →
  ôn lại nhanh + micro-quiz cuối bài. Đoạn văn gắn annotation: chạm từ hiện
  nghĩa Việt, cách đọc, thêm vào SRS. Cài đặt 漢字/ふりがな/ひらがな toàn cục,
  furigana giảm dần với từ đã vững.
- **Bằng chứng:** gloss tiếng mẹ đẻ nhớ từ 45,3% vs 26,6% không gloss.
- **Gói:** Free bài mẫu; Pro toàn bộ. **Nội dung:** chuyển Bài 2–4 sang khuôn mới,
  viết tiếp theo dạng bài 問題7–13 và cấp độ N3/N2. **Đo:** hoàn thành bài,
  điểm câu hỏi trong bài trước/sau.

### A8. Trang chi tiết từ vựng và ngữ pháp (đồ thị tri thức)
- **Vấn đề:** từ điển cho nghĩa, không cho hệ thống: cụm cố định, dễ nhầm, xuất
  hiện ở đâu, giáo trình nào.
- **Giải pháp:** từ: cách đọc, nghĩa, từ loại, cụm cố định, ví dụ, đồng/trái/dễ
  nhầm, xuất hiện trong bài đọc/đề thi/giáo trình, mức thành thạo, thêm SRS.
  Mẫu: cấu trúc gắn kết, cách dùng, ví dụ thật, dễ nhầm link trang so sánh, biến
  thể thường/lịch sự/kính ngữ, vị trí giáo trình (metadata đối chiếu), luyện mẫu.
- **Gói:** Free cơ bản; Pro liên kết hai chiều đầy đủ. **Đo:** lượt tra → thêm SRS.

### A9. Dashboard: việc tiếp theo luôn rõ
- **Vấn đề:** mở app không biết làm gì hôm nay là đóng app.
- **Giải pháp:** ba khối chính: tiếp tục học (đúng chỗ dở), hàng đợi ôn đến hạn
  (số mục + ước lượng phút), điểm yếu nổi bật kèm bài bổ khuyết; đếm ngược ngày
  thi; streak ngưỡng thấp + freeze; tiến độ thành thạo. Không nhồi thống kê trang trí.
- **Gói:** Free. **Đo:** % phiên bắt đầu từ dashboard vào học/ôn thật.

### A10. Tìm kiếm toàn hệ thống
- **Giải pháp:** một ô tìm mọi thực thể (từ, mẫu, bài học, câu hỏi, đề), gõ tiếng
  Việt/romaji/tiếng Nhật đều ra, kết quả gom nhóm theo loại. Ctrl+K trên desktop.
- **Gói:** Free. **Đo:** lượt tìm → mở kết quả.

### A11. Thanh toán và gói cước
- **Giải pháp:** VietQR chuyển khoản tự động xác nhận (QR động + webhook, kích
  hoạt ngay) + MoMo; ZaloPay bổ sung; thẻ quốc tế cho người ở Nhật. Giá VNĐ rõ,
  không phí ẩn, chính sách hoàn tiền ngắn rõ. Nhắc gia hạn qua email/Zalo kèm
  bằng chứng tiến bộ.
- **Gói đề xuất:** Free / Pro 99.000đ/tháng / **Pro 599.000đ/năm** / **gói theo
  kỳ thi** (3 tháng 249.000đ, 6 tháng 399.000đ — test) / người ở Nhật ¥980/tháng.
  **Không bán lifetime đại trà ở MVP** (bằng chứng: lifetime 2,5 lần gói năm là
  quá rẻ; tranh cãi lifetime+AI ở Mazii/Todaii). Nếu bán early-bird: giới hạn số
  lượng, ≥1.999.000đ, ghi rõ phạm vi, loại trừ AI/business cao cấp.
- **Đo:** chuyển đổi theo điểm paywall, tỷ lệ thanh toán thành công, gia hạn.

### A12. Chất lượng và niềm tin
- Nút báo lỗi trong từng câu/bài; cam kết sửa công khai; cờ đáp án tranh cãi;
  ghi nguồn; tuyên bố không liên kết JEES/Japan Foundation; không quảng cáo;
  không cắt tính năng gói đã mua — ghi thành cam kết trong điều khoản.
- **Đo:** báo lỗi/1.000 lượt xem, thời gian sửa, đánh giá người dùng.

## B. Sâu hơn, giữ chân qua mùa thi (V1)

### B1. Từ vựng theo chủ đề + nâng cao; ngữ pháp theo chủ đề/giáo trình
Lộ trình theo chủ đề (công việc, xã hội, cảm xúc...), cấp độ, vị trí giáo trình
(metadata). Mỗi cụm kết thúc bằng truy hồi và vào SRS. Pro.

### B2. Trang so sánh ngữ pháp giống nhau/dễ nhầm
Hai mẫu cạnh nhau: điểm giống, điểm khác quyết định, ví dụ đối chiếu, bẫy đề,
luyện phân biệt. Đúng nỗi đau N2/N1 "học thuộc mẫu nhưng không phân biệt sắc
thái gần nghĩa". Pro; một số trang mẫu free để SEO/chia sẻ.

### B3. Nghe hiểu có script chú thích
Audio từng câu, script gắn annotation chạm xem nghĩa, dịch, giải thích vì sao
đáp án đúng/sai, tốc độ chậm/nhanh, nghe lặp đoạn. Ưu tiên N1 (khoảng trống đối
thủ) nhưng **không host audio/script đề thật** — dùng audio tự sản xuất/TTS chất
lượng và đề mô phỏng; link workbook chính thức cho phần chính thức. Pro.

### B4. Thi thử mô phỏng tự soạn + điểm quy đổi + phân tích
Đề tự soạn đúng format (tài sản sở hữu, bán lâu dài), chấm điểm quy đổi ước
tính, phân tích theo dạng bài và điểm kiến thức, so với lần trước, kế hoạch bổ
khuyết. Đây cũng là đường giảm phụ thuộc đề thật về pháp lý. Pro.

### B5. Lộ trình theo ngày thi
Còn X ngày: mỗi ngày học/ôn gì, mốc kiểm tra, giảm tải tuần cuối. Bán kèm gói
theo kỳ thi. Pro.

### B6. Tiến độ, điểm yếu, báo cáo tuần
Mức thành thạo theo điểm kiến thức (chưa học → đã thử → quen → vững → thành
thạo, chỉ tăng qua làm đúng lần ôn sau); điểm yếu cụ thể kèm bài bổ khuyết;
email/Zalo báo cáo tuần: tiến bộ, việc tuần tới. Free xem cơ bản, Pro đầy đủ.

### B7. Thông báo nhân văn
Tối đa 1–2/ngày, theo giờ hay học, nội dung cụ thể ("23 mục đến hạn, ôn 8
phút"), lối vào thẳng phiên ôn. Streak freeze, khôi phục khi quay lại.

## C. Ngách giá trị cao (V2)

### C1. Kính ngữ + business thực chiến
Bài theo tình huống: email, điện thoại, họp, báo cáo Horenso, tiếp khách, xin
lỗi, nhờ vả; đổi dạng thường ↔ lịch sự ↔ tôn kính ↔ khiêm nhường theo quan hệ
người nghe (trong/ngoài công ty); bài tập chuyển đổi câu; mẫu email/câu nói
dùng ngay. Định giá cao hơn, thu yên. Đây là lý do giữ chân sau khi đỗ JLPT.

### C2. Kaiwa theo tình huống đời sống
Kịch bản hội thoại, audio từng lượt, mẫu câu thay thế theo sắc thái, luyện nói
theo kịch bản.

### C3. AI gắn đồ thị tri thức (gói cao hơn, giới hạn dùng)
Chấm viết email kính ngữ chỉ lỗi theo mẫu đã học; hội thoại công sở, lỗi tự
thành thẻ SRS; giải thích thêm dựa nội dung đã kiểm chứng. Không chat tự do
không giới hạn; không nằm trong lifetime.

### C4. B2B lớp học / trung tâm / công ty phái cử
Quản lý học viên, giao bài, báo cáo tiến độ lớp. Chỉ làm khi sản phẩm cá nhân
đã có retention và bằng chứng kết quả.

### C5. PWA/app mobile
PWA trước (cài lên màn hình chính, offline bài đã tải), native sau khi có doanh thu.

## D. Không làm (để không thành lá cải)

- Quảng cáo trong bản free. Hearts/phạt sai/khóa bài vì làm sai. XP cho mở app.
- Paywall sau vài bài học. Cắt tính năng gói đã mua. Lifetime rẻ đại trà.
- AI chat không giới hạn trong gói cơ bản. Quảng bá cấp độ/tính năng chưa xong.
- Bán "truy cập đề thi thật" làm điểm bán chính; mạo danh đáp án chính thức.

## E. Kế hoạch nội dung (nút thắt thật)

| Hạng mục | Khối lượng | Chi phí ước tính (AI nháp + kiểm chứng) |
|---|---|---|
| Giải thích nốt câu chưa có | ~1.155 câu | 30–100 triệuđ, ưu tiên dạng/cấp lưu lượng cao trước |
| Bài đọc hiểu khuôn mới | Bài 2–5 chuyển đổi + viết tiếp theo dạng bài | 0,4–1,4 triệuđ/bài |
| Trang mẫu ngữ pháp | Theo mẫu xuất hiện trong đề/bài đọc trước | 90–450k/mẫu |
| Đề mô phỏng tự soạn | Ngân hàng câu hỏi sở hữu, tăng dần theo doanh thu | 40–150k/câu kèm giải thích |
| Track kính ngữ/business (V2) | Bài tình huống + mẫu email | Giáo viên business 300–500k/giờ kiểm chứng |

Nguyên tắc: AI soạn nháp theo khuôn, giáo viên N1 kiểm chứng mới xuất bản; gắn
cờ tranh cãi thay vì khóa đáp án; đo báo lỗi làm chỉ số chất lượng. Kế hoạch
theo giờ kiểm chứng/tuần, không theo số câu AI sinh được.

## F. Chỉ số và mốc kiểm chứng

- **Kích hoạt:** % người mới làm xong 1 phần đề + xem 1 giải thích ngày đầu.
- **Giữ chân:** D7/D30 (benchmark ngành D30 chỉ 2–3,6% — mục tiêu vượt rõ nhờ
  hàng đợi ôn + đếm ngược kỳ thi); mục ôn đúng hạn/tuần/người hoạt động.
- **Chuyển đổi:** free→Pro mục tiêu 2–3%+; theo từng điểm paywall; gia hạn năm.
- **Chất lượng:** báo lỗi/1.000 lượt xem; % câu có giải thích đầy đủ.
- **Doanh thu mẫu:** 20.000 free × 3% × 599k ≈ 359 triệuđ/năm; 5% ≈ 600 triệuđ,
  chưa tính gói kỳ thi, người ở Nhật, B2B. Hạ tầng ~$45–120/tháng tới 50k user;
  biên lợi nhuận quyết định bởi kỷ luật nội dung.

## G. Thứ tự triển khai đề xuất

1. **Nền:** DB schema mở rộng + Supabase thật + tài khoản + thanh toán VietQR/MoMo.
2. **Vòng lặp MVP:** luyện đề + giải thích + liên kết điểm kiến thức + sổ ôn +
   SRS + dashboard + trang chi tiết từ/mẫu + tìm kiếm, **ngang hàng với hệ thống
   học** (`docs/ke-hoach-he-thong-hoc.md`): track Từ vựng, Ngữ pháp, Đọc hiểu
   theo cấp độ/chủ đề, chia khóa–chương–bài, mỗi bài học mới → luyện tập →
   kiểm tra chốt → vào SRS; giáo trình là metadata đối chiếu.
3. **Ra mắt bán:** landing, gói cước, paywall đúng điểm, báo lỗi/chất lượng,
   pháp lý tối thiểu (hộ kinh doanh/công ty, thông báo TMĐT, điều khoản, thuế).
4. **V1:** so sánh dễ nhầm, nghe hiểu, thi thử mô phỏng, lộ trình ngày thi,
   báo cáo tuần, thông báo.
5. **V2:** kính ngữ/business, kaiwa, AI gắn đồ thị, B2B, PWA.

*Màn hình và liên kết luồng sẽ suy ra từ kế hoạch này ở bước tiếp theo, sau khi
chốt persona, giá và phạm vi MVP.*
