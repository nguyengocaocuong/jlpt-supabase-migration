# Kế hoạch sản phẩm — nền tảng học tiếng Nhật cho người Việt

> Thứ tự đúng: **tính năng → màn hình → liên kết giữa các màn → design**.
> Board vẽ trước khi có kế hoạch là sai cách; tài liệu này làm lại từ đầu theo
> hướng sản phẩm bán được, người dùng thật sự muốn dùng và trả tiền.

---

## 1. Vấn đề thị trường: vì sao "web lá cải" không ai trả tiền

Người Việt học tiếng Nhật hiện phải chắp vá 4–5 công cụ rời rạc:

- **Web đề thi lá cải**: copy đề từ nhau, đáp án sai câu cơ bản (đã kiểm chứng:
  石油 chọn せきあぶら, 将来 chọn じょうれい), quảng cáo dày đặc, không giải thích
  hoặc giải thích máy móc, không biết mình yếu ở đâu sau khi làm xong.
- **Mazii**: tra từ tốt nhưng là từ điển, không phải hệ thống học; premium rẻ
  (~$3.99, trọn đời khoảng 2.200¥ theo review người dùng) vì giá trị cộng thêm mỏng.
- **Todaii**: đọc tin + luyện JLPT, có quảng cáo ở bản free; premium 239.000–
  1.199.000đ, trọn đời 849.000đ.
- **MochiMochi**: học từ/kanji theo SRS tốt, 499.000–699.000đ/năm, trọn đời
  ~1.490.000đ — nhưng chỉ từ vựng, không đề thi, không đọc hiểu, không ngữ pháp sâu.
- **Bunpro / WaniKani** (quốc tế): SRS ngữ pháp $5/tháng, kanji $9/tháng — chất lượng
  cao nhưng **tiếng Anh**, không có giải thích tiếng Việt, không có đề JLPT thật,
  không có kính ngữ/business cho người đi làm Nhật.

Khoảng trống: **không sản phẩm tiếng Việt nào nối được vòng lặp**
*làm đề thật → hiểu vì sao sai bằng tiếng Việt → học đúng điểm yếu đó →
ôn theo lịch → làm lại tốt hơn*. Mỗi app giữ một mảnh; người học tự làm cầu nối
bằng tay (chép từ vào Anki, tự ghi sổ lỗi). Đó là chỗ sản phẩm này thắng.

## 2. Người dùng mục tiêu

| Persona | Nhu cầu | Sẵn sàng trả tiền |
|---|---|---|
| **A. Thí sinh JLPT N3–N1 ở Việt Nam** | Đỗ kỳ thi có deadline; cần đề thật, giải thích rõ, biết điểm yếu | Trung bình–cao theo mùa thi (tháng 7, 12) |
| **B. Người Việt đi làm ở Nhật** | Business Japanese, kính ngữ, email/họp/báo cáo; thu nhập yên | **Cao nhất** — học để giữ việc/thăng tiến |
| **C. Người học dài hạn / du học sinh** | Lộ trình bài bản N5→N1, từ vựng/ngữ pháp theo giáo trình | Trung bình, dài hạn |

Ưu tiên ra tiền: **A trước** (đã có sẵn ngân hàng đề + giải thích), **B ngay sau**
(ngách ít đối thủ tiếng Việt, giá trị cao), C là nền giữ chân dài hạn.

## 3. Định vị và lợi thế khó sao chép

1. **Ngân hàng đề thật đã kiểm chứng + giải thích tiếng Việt đầy đủ từng lựa chọn
   sai** — đã có 3.649 câu (N1 30 kỳ, N2 30 kỳ), 2.494 câu có giải thích. Web lá cải
   copy đề thì nhanh, copy chất lượng giải thích này thì không.
2. **Đồ thị tri thức liên kết**: mỗi câu hỏi gắn với từ/mẫu nó kiểm tra; mỗi từ/mẫu
   gắn với bài học, bài đọc, đề thi chứa nó. Sai một câu là hệ thống biết bạn yếu
   điểm nào và đưa đúng bài học + lịch ôn cho điểm đó. Đây là tính năng lõi,
   không phải trang trí.
3. **Đọc hiểu dạy cách đọc**: đọc đề trước, tách từ khóa, ngắt câu 5 bước — kỹ năng
   chuyển giao được, không chỉ dịch bài.
4. **Kính ngữ / business bằng tiếng Việt** cho người đi làm Nhật: biến thể
   thường ↔ lịch sự ↔ tôn kính ↔ khiêm nhường tra chéo.
5. **Trung thực làm thương hiệu**: đáp án tranh cãi gắn cờ ⚠️, ghi nguồn, không bịa
   key chính thức. Niềm tin là thứ web lá cải không có và người học trả tiền vì nó.
6. **Không quảng cáo.** Quảng cáo là dấu hiệu lá cải; doanh thu từ gói trả phí.

## 4. Tính năng theo giai đoạn

### MVP — bản đầu tiên bán được (vòng lặp cốt lõi khép kín)

| Tính năng | Vấn đề người dùng | Free / Pro |
|---|---|---|
| Tài khoản + onboarding chọn mục tiêu (cấp độ, ngày thi) | Vào là biết học gì tiếp | Free |
| Luyện đề thật: cả đề / phần / 問題 / nhóm đề, timer, phiếu trả lời | Luyện đúng format thi | Free giới hạn kỳ; Pro toàn bộ |
| Giải thích chi tiết tiếng Việt: dịch, vì sao đúng, vì sao từng lựa chọn sai, bẫy | Hiểu chứ không học vẹt đáp án | Free xem đáp án; **Pro xem giải thích đầy đủ** |
| Liên kết điểm kiến thức trong câu: chạm từ/mẫu mở trang riêng | Sai đâu học đó ngay | Pro |
| Sổ ôn tập tự động: câu sai / không biết tự vào sổ | Không phải tự ghi chép | Free xem; Pro ôn theo lịch |
| Ôn tập SRS: hàng đợi gom từ, mẫu, câu sai; tự chấm mức nhớ | Nhớ lâu, không quên sau kỳ thi | Free 10 mục/ngày; **Pro không giới hạn** |
| Bài đọc hiểu nhiều lớp + chú thích chạm xem nghĩa + cài đặt 漢字/ふりがな/ひらがな | Học cách đọc, tra nghĩa tại chỗ | Free bài mẫu; Pro toàn bộ |
| Trang chi tiết từ vựng / ngữ pháp: nghĩa, cách dùng, ví dụ, dễ nhầm, xuất hiện ở đâu | Tra cứu sâu hơn từ điển | Free cơ bản; Pro liên kết đầy đủ |
| Đánh dấu học lại sau mọi nơi | Tự chủ ôn tập | Free |
| Dashboard: tiếp tục học, hàng đợi ôn, điểm yếu nổi bật | Mở app là biết làm gì | Free |
| Tìm kiếm toàn hệ thống (Việt / romaji / Nhật) | Tìm mọi thứ một chỗ | Free |
| Thanh toán gói Pro (chuyển khoản / thẻ / ví) | — | — |

### V1 — sâu hơn, giữ chân qua mùa thi

- Từ vựng theo chủ đề + nâng cao; ngữ pháp theo chủ đề / giáo trình; trang so sánh
  ngữ pháp giống nhau/dễ nhầm.
- Nghe hiểu: audio + script gắn chú thích, nghe từng câu, tốc độ chậm/nhanh.
- Thi thử tính điểm quy đổi + phân tích theo dạng bài, so với kỳ trước.
- Lộ trình theo ngày thi: còn X ngày, mỗi ngày học gì để kịp.
- Thống kê điểm yếu theo điểm kiến thức; gợi ý bài bổ khuyết tự động.

### V2 — mở rộng ngách tiền

- Track **kính ngữ + business**: bài hội thoại công sở, email mẫu, bài tập đổi dạng
  thường ↔ kính ngữ, tình huống họp/báo cáo/điện thoại.
- Kaiwa theo tình huống đời sống; AI chấm nói/viết (chi phí API tính vào gói cao hơn).
- B2B: lớp học / trung tâm / công ty phái cử — quản lý học viên, giao bài, báo cáo.
- App mobile (PWA trước, native sau khi có doanh thu).

## 5. Kiếm tiền

**Mô hình: freemium, không quảng cáo.** Free đủ tốt để tin tưởng và dùng hằng ngày;
Pro mở khóa phần tạo ra kết quả (giải thích đầy đủ, SRS không giới hạn, toàn bộ
bài học, phân tích điểm yếu).

Giá tham chiếu thị trường đã kiểm chứng: Todaii premium 239.000–849.000đ,
MochiMochi 499.000–699.000đ/năm, Bunpro $5/tháng ($50/năm), WaniKani $9/tháng.

Đề xuất giá:

| Gói | Giá | Ghi chú |
|---|---|---|
| Free | 0đ | Luyện đề giới hạn, xem đáp án, SRS 10 mục/ngày, bài học mẫu |
| **Pro tháng** | 99.000đ/tháng | Dưới ngưỡng "một bữa ăn", dễ quyết định |
| **Pro năm** | 599.000đ/năm (~50.000đ/tháng) | Gói chính; ngang MochiMochi nhưng nhiều hơn hẳn |
| Pro trọn đời | 1.499.000đ | Cho người học dài hạn; bán giới hạn đợt đầu để có tiền mặt |
| Người ở Nhật | ¥980/tháng hoặc ¥7.800/năm | Persona B, thu nhập yên, giá trị business/keigo |

Bài toán mẫu (để kiểm chứng, không phải cam kết): 20.000 người dùng free,
tỷ lệ chuyển đổi 3% → 600 người Pro năm × 599.000đ ≈ **359 triệuđ/năm**;
5% → ~600 triệuđ/năm, chưa tính trọn đời và B2B. Chi phí vận hành chính:
Supabase, hosting, sản xuất nội dung (giải thích/bài học), thanh toán.

**Rủi ro bản quyền — phải nói thẳng:** đề JLPT thật là tác phẩm có bản quyền của
JEES. Giá trị bán phải nằm ở **phần của mình**: giải thích tiếng Việt, bài học,
SRS, phân tích điểm yếu, đề thi thử tự soạn — không bán "đề thi" như hàng hóa,
không tuyên bố đáp án chính thức, ghi nguồn rõ ràng. Đây cũng là cách các sản phẩm
nghiêm túc đứng vững lâu dài thay vì bị gỡ như web lá cải.

## 6. Danh mục màn hình (suy ra từ tính năng, chưa vẽ)

| # | Màn hình | Mục đích | Vào từ | Đi tới |
|---|---|---|---|---|
| 1 | Landing / giới thiệu | Thuyết phục đăng ký: vòng lặp học, bằng chứng chất lượng, giá | Ngoài hệ thống | Đăng ký, xem bài mẫu |
| 2 | Đăng ký / đăng nhập | Tạo tài khoản | Landing, paywall | Onboarding |
| 3 | Onboarding mục tiêu | Chọn cấp độ, ngày thi, mục đích (thi / đi làm) | Sau đăng ký | Dashboard |
| 4 | Dashboard | Tiếp tục học, hàng đợi ôn, điểm yếu, tiến độ | Đăng nhập, tab chính | Bài học, Ôn tập, Luyện đề, Điểm yếu |
| 5 | Lộ trình học | Bản đồ bài theo track/chủ đề/giáo trình, trạng thái từng bài | Dashboard, tab Học | Bài học |
| 6 | Danh sách bài học (lọc) | Tìm bài theo dạng/chủ đề/cấp độ/giáo trình | Tab Học, tìm kiếm | Bài học |
| 7 | Bài đọc hiểu | Học nhiều lớp + chú thích + cài đặt hiển thị | Lộ trình, giải thích câu sai, tìm kiếm | Chi tiết từ/mẫu, ôn tập, bài tiếp |
| 8 | Bài từ vựng theo chủ đề | Học cụm từ theo chủ đề, luyện tại chỗ | Lộ trình | Chi tiết từ, ôn tập |
| 9 | Bài ngữ pháp / so sánh dễ nhầm | Học mẫu, đối chiếu mẫu giống nhau | Lộ trình, điểm yếu | Chi tiết mẫu, luyện phân biệt |
| 10 | Chi tiết từ vựng | Nghĩa, cụm cố định, ví dụ, liên quan, xuất hiện ở đâu | Mọi nơi có gạch chân, tìm kiếm | Bài học chứa từ, ôn tập |
| 11 | Chi tiết ngữ pháp | Cấu trúc, cách dùng, biến thể sắc thái, giáo trình | Chip ngữ pháp, tìm kiếm | So sánh, bài kính ngữ, luyện mẫu |
| 12 | Danh sách đề | Chọn kỳ / phần / 問題 / nhóm đề | Tab Luyện đề | Làm đề |
| 13 | Làm đề | Timer, phiếu trả lời, xem đáp án + giải thích, đánh dấu | Danh sách đề, dashboard | Kết quả, chi tiết từ/mẫu |
| 14 | Kết quả + phân tích | Điểm, sai theo dạng, điểm yếu mới, bài bổ khuyết | Nộp bài | Bài học bổ khuyết, sổ ôn, làm lại |
| 15 | Ôn tập SRS | Hàng đợi thẻ, tự chấm mức nhớ | Dashboard, tab Ôn tập | Chi tiết mục ôn, dashboard |
| 16 | Sổ ôn tập / Đã đánh dấu | Mọi mục chờ học lại, lọc theo loại | Tab, dashboard | Ôn tập, chi tiết |
| 17 | Tìm kiếm toàn hệ thống | Một ô tìm mọi thực thể, gom nhóm | Mọi màn (Ctrl+K) | Mọi trang chi tiết/bài |
| 18 | Tiến độ / Điểm yếu | Thành thạo theo điểm kiến thức, lịch sử | Dashboard, hồ sơ | Bài bổ khuyết |
| 19 | Gói cước / Thanh toán | So sánh Free/Pro, trả tiền | Paywall, hồ sơ, landing | Dashboard (đã Pro) |
| 20 | Cài đặt | Hiển thị chữ Nhật, nghĩa Việt, cỡ chữ, thông báo ôn | Hồ sơ, bài học | — |
| 21 | Hồ sơ / Tài khoản | Gói đang dùng, ngày thi, đăng xuất | Tab cá nhân | Gói cước, cài đặt |
| 22 | Bài hội thoại / kính ngữ (V2) | Kịch bản, đổi dạng sắc thái, audio | Lộ trình business | Chi tiết mẫu, ôn tập |
| 23 | Admin nội dung (nội bộ) | Soạn bài, gắn chú thích, kiểm chứng đáp án | Nội bộ | — |

## 7. Liên kết màn ↔ tính năng: vòng lặp cốt lõi

Sản phẩm sống bằng một vòng lặp; mọi màn hình phải phục vụ nó:

```
Dashboard ──► Làm đề ──► Sai câu ──► Giải thích (vì sao sai)
   ▲                                      │
   │                                      ▼
   │                            Chạm từ/mẫu trong câu
   │                                      │
   │                                      ▼
   │                            Bài học điểm yếu đó
   │                                      │
   │                                      ▼
   └──── Tiến độ cập nhật ◄── Ôn tập SRS ◄── Tự vào hàng đợi
```

- **Mọi giải thích** đều có lối sang bài học của điểm kiến thức bị sai.
- **Mọi bài học** đều kết thúc bằng "thêm vào ôn tập" + bài luyện liên quan.
- **Mọi mục ôn** đều mở được trang chi tiết và bài học gốc.
- **Dashboard** chỉ hiện ba thứ: học tiếp gì, ôn gì đến hạn, yếu ở đâu.
- Paywall xuất hiện đúng lúc giá trị rõ nhất: khi người dùng muốn xem giải thích
  đầy đủ của câu vừa sai, hoặc ôn vượt giới hạn ngày — không chặn cửa ngay từ đầu.

## 8. Nguyên tắc design (để không xấu, không lá cải)

Board trước xấu vì: icon emoji, thẻ phẳng giống mọi template SaaS, không hệ
typography, không cá tính thương hiệu, vẽ màn trước khi biết luồng. Chuẩn mới:

1. **Công cụ chuyên nghiệp, không đồ chơi**: tham chiếu chất lượng Brilliant,
   Linear, Readwise Reader, Craft — mật độ thông tin cao nhưng thoáng, chữ là nhân vật chính.
2. **Typography nghiêm túc**: một font Việt + một serif Nhật, thang cỡ chữ rõ ràng,
   dòng Nhật đủ cao cho furigana; không chữ trang trí.
3. **Icon thật, không emoji**: bộ icon nét mảnh thống nhất (Lucide/Phosphor).
4. **Màu tiết chế**: nền giấy ấm + mực đen + một màu nhấn; màu theo loại thực thể
   chỉ dùng làm dấu hiệu nhỏ (gạch chân, chip), không sơn cả thẻ.
5. **Chuyển động có chủ đích**: chuyển màn, popup nghĩa, thẻ ôn lật — nhanh, êm,
   không hiệu ứng thừa.
6. **Mọi trạng thái đều được thiết kế**: rỗng, đang tải, lỗi, hết hạn ôn, chưa có
   dữ liệu — chỗ web lá cải bỏ mặc nhất.
7. **Quy trình**: chốt luồng + danh mục màn (tài liệu này) → wireframe vòng lặp
   cốt lõi → design system (token, component) → vẽ màn theo thứ tự vòng lặp →
   đưa người học thật dùng thử → mới vẽ phần còn lại.

## 9. Chỉ số đo thành công

- **Kích hoạt**: người dùng mới làm xong 1 phần đề + xem ít nhất 1 giải thích
  trong ngày đầu.
- **Giữ chân**: D7/D30; số ngày có ôn tập mỗi tuần.
- **Chuyển đổi**: % free → Pro; điểm paywall nào chuyển đổi tốt nhất.
- **Ngôi sao bắc đẩu**: số mục ôn đúng hạn mỗi tuần trên mỗi người dùng hoạt động —
  nó đo cả học thật lẫn thói quen quay lại.

## 10. Quyết định cần chốt trước khi vẽ lại

1. Persona chính cho MVP: thí sinh JLPT (A) — đề xuất chốt A, B là V2.
2. Giá Pro và giới hạn Free (mục 5) — chốt để thiết kế paywall đúng chỗ.
3. Tên thương hiệu + tên miền (ảnh hưởng logo, landing, niềm tin).
4. Mức đầu tư nội dung mỗi tuần: bao nhiêu bài học/giải thích mới — quyết định
   tốc độ dày ngân hàng và lịch ra mắt.
