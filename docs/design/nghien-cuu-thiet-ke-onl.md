# Nghiên cứu thiết kế web/app học ngôn ngữ hàng đầu — áp dụng cho Mochi

Ngày nghiên cứu: 2026-12-12. Nguồn: xem trực tiếp trang chính thức và tài liệu phân tích thiết kế của từng sản phẩm (Duolingo, Bunpro, WaniKani, Memrise, Brilliant, Khan Academy, Busuu, LingoDeer, Satori Reader, MaruMori).

Mochi hiện tại: React, người học Việt Nam N3–N1 + người đi làm; design system nền kem ấm, đỏ san hô/vàng/teal/tím/xanh trời, Baloo 2 + Be Vietnam Pro + Noto Serif JP, nút chunky bóng đáy, linh vật Mochi. Điểm yếu người dùng đã chỉ: màn học đơn điệu, thô sơ, thiếu chiều sâu thị giác và tương tác.

Nguyên tắc xuyên suốt rút từ cả 10 sản phẩm: **tiến độ phải nhìn thấy được ở mọi tầng, mỗi màn chỉ một hành động chính, phản hồi tức thì và an toàn khi sai, nội dung ngắn 3–5 phút, nhân vật/mascot tạo quan hệ cảm xúc, và mọi thứ học được đều quay lại SRS.**

---

## 1. Duolingo — gamification là ngôn ngữ thiết kế

**Mẫu bố cục đáng học**
- Learning path dạng đường uốn lượn (snake path): node tròn nối nhau, node hiện tại to và phát sáng, node đã xong có màu + dấu tích, node khóa mờ. Không có menu lựa chọn gây tê liệt quyết định.
- Mỗi bài học 3–5 phút, một dạng bài tập mỗi màn, nút hành động chính cố định ở đáy màn hình (thumb zone), thanh tiến độ ở đỉnh cập nhật ngay sau mỗi câu đúng.
- Tiến độ nhiều tầng đồng thời: micro (thanh bài học), meso (mục tiêu ngày, streak), macro (path tổng, cấp độ). Luôn nhìn thấy, không giấu trong menu.
- Phản hồi tức thì: đúng = xanh + nảy + âm thanh; sai = rung nhẹ + giải thích ngắn, không màn hình đỏ trừng phạt.
- Mascot Duo phản ứng theo trạng thái (vui, buồn, cổ vũ) — nhân vật là kênh quan hệ, không phải trang trí.
- Màu bão hòa cao, bo góc 16px+, nút bấm lún (pressed state), confetti khi hoàn thành.

**Vì sao không đơn điệu**: luôn có thứ đang tiến lên (XP, streak, path, huy hiệu); sai không đáng sợ; mỗi màn chỉ hỏi một việc; nhân vật tạo cảm xúc; phần thưởng biến thiên (rương, league).

**Áp dụng vào Mochi**
- Màn Học: thay lưới thẻ phẳng bằng **path uốn lượn theo chương** cho từng cấp độ (node bài học nối bằng đường cong, node hiện tại nhấp nháy nhẹ, node xong có sao theo độ chính xác).
- Mọi màn học/luyện: nút chính cố định đáy (sticky bottom bar), thanh tiến độ đỉnh màn cập nhật theo từng câu.
- Linh vật Mochi xuất hiện phản ứng ở 3 thời điểm: bắt đầu bài, sai 2 lần liên tiếp (động viên + gợi ý), hoàn thành (ăn mừng). Dùng 3 ảnh mascot đã có.
- Thêm lớp tiến độ meso: vòng mục tiêu ngày (ví dụ 15 mục SRS hoặc 1 bài học) ở dashboard và topbar.

## 2. Bunpro — trang ngữ pháp một trang, sidebar tiến độ đi theo

**Mẫu bố cục đáng học**
- Trang mẫu ngữ pháp là một trang cuộn liền: cấu trúc + giải thích trước, ví dụ, tài nguyên; header thu gọn khi cuộn để luôn biết đang học gì; sidebar "tiến độ của bạn" dính theo khi đọc (desktop), thành drawer trên mobile.
- Reader: bấm vào từ/mẫu trong câu ví dụ hiện popover — furigana bật/tắt theo từng từ và ghi nhớ lựa chọn, xem mẫu liên quan, thêm vào SRS ngay trong popover.
- Ghost Reviews: câu sai sinh "bóng ma" quay lại ôn riêng cho tới khi diệt hết — biến lỗi sai thành đối tượng nhìn thấy được.
- Cram: chọn nội dung ôn tự do theo cấp/bài/mẫu khó trong 2 cú bấm, không phá lịch SRS chính.
- Phím tắt D/E/R nhảy mục; summary phiên ôn xem lại được 24h, lọc đúng/sai.

**Vì sao không đơn điệu**: ngữ pháp không nằm yên trên trang — mọi câu ví dụ đều bấm được, mọi mẫu đều có trạng thái sống (đang học, ghost, đã thuộc), tiến độ luôn kề bên nội dung.

**Áp dụng vào Mochi**
- Màn chi tiết ngữ pháp: bố cục một trang cuộn (Cấu trúc → Nghĩa → Cách dùng → Ví dụ → Dễ nhầm → Luyện ngay), header thu gọn, sidebar dính hiện trạng thái SRS của mẫu + nút "Thêm vào ôn".
- Mọi câu ví dụ trong web: từ/mẫu gạch chân bấm mở popover (đã có ở mục Học 読解 — mở rộng ra danh mục, chi tiết, bài đọc).
- "Ghost" phiên bản Mochi: câu sai trong luyện đề/quiz sinh thẻ "câu ma" trong Sổ ôn tập, hiện số lần còn phải đúng để diệt.
- Chế độ Cram: nút "Ôn tự do" chọn cấp + kỹ năng trong 2 bấm, không tính vào lịch SRS.

## 3. WaniKani — cấp độ là boss fight, SRS có giai đoạn đặt tên

**Mẫu bố cục đáng học**
- 60 cấp độ, mỗi cấp ~30 kanji: học bộ thủ → kanji → mở khóa từ vựng. Lên cấp là sự kiện lớn, có ngưỡng rõ (guru 90% kanji của cấp).
- Giai đoạn SRS có tên và màu riêng: Apprentice → Guru → Master → Enlightened → Burned. Người học nhìn thấy "đội quân" mục của mình đang ở đâu qua lưới màu.
- Dashboard chỉ hai việc: Lessons (số bài mới) và Reviews (số đến hạn) — hai nút lớn, số đếm rõ, giờ ôn tiếp theo.
- Mnemonic câu chuyện cho từng bộ thủ/kanji/từ — nội dung ghi nhớ được thiết kế, không phải trường dữ liệu trống.
- Lưới kanji toàn bộ theo màu giai đoạn: bản đồ thành tựu nhìn một phát biết mình đã đi bao xa.

**Vì sao không đơn điệu**: tiến độ có hình dạng (lưới màu đầy dần), cấp độ tạo nhịp "boss fight" định kỳ, mỗi mục có câu chuyện riêng.

**Áp dụng vào Mochi**
- Màn Tiến độ: thêm **lưới kanji 2.136 chữ tô màu theo giai đoạn SRS** (chưa học xám, đang học xanh trời, nhớ chắc teal, thuộc lòng vàng) — bấm chữ mở chi tiết.
- Đặt tên giai đoạn SRS tiếng Việt thân thiện: Mới gặp → Đang nhớ → Nhớ chắc → Thuộc lòng, màu nhất quán khắp web (thẻ SRS, danh mục, tiến độ).
- Kanji: thêm trường "câu chuyện ghi nhớ" tự soạn ngắn cho kanji N3–N1 hay gặp (ưu tiên 300 chữ đầu), hiện trong màn học kanji.
- Dashboard: hai nút hành động lớn "Bài mới hôm nay" và "Ôn đến hạn" kèm số đếm thật và giờ ôn tiếp theo.

## 4. Memrise — video người thật và "mems"

**Mẫu bố cục đáng học**
- Learn with Locals: clip ngắn người bản xứ nói cụm từ trong bối cảnh thật, ngay trong thẻ học — từ vựng gắn với khuôn mặt, giọng nói, tình huống.
- "Mems": ảnh/câu ghi nhớ kỳ quặc do cộng đồng tạo, hiện trên thẻ — mỗi từ có một móc nhớ thị giác.
- Thẻ học đa giác quan: chữ + âm thanh + video + chọn đáp án xen kẽ, phiên 10–15 phút.
- Điểm, streak, bảng xếp hạng, thử thách tính giờ.

**Vì sao không đơn điệu**: từ vựng không phải dòng chữ — nó có mặt người, giọng nói, câu chuyện cười. Đa dạng dạng bài trong một phiên giữ nhịp.

**Áp dụng vào Mochi**
- Thẻ từ vựng: thêm nút nghe phát âm (TTS tiếng Nhật sẵn trong trình duyệt) và câu ví dụ có nút nghe; về sau thay bằng audio thu sẵn cho từ công việc.
- Trường "móc nhớ" tự soạn cho từ khó N1/N2 (liên tưởng âm tiếng Việt, ví dụ: 折り返し "gấp lại → gọi lại"): hiện ở mặt sau thẻ.
- Phiên học từ vựng xen kẽ 3 dạng: lật thẻ → nghe chọn nghĩa → điền từ vào câu ví dụ (cloze), thay vì chỉ lật thẻ.

## 5. Brilliant — học bằng thao tác trực tiếp, không giảng bài

**Mẫu bố cục đáng học**
- Đơn vị học là bài toán tương tác: kéo, chạm, sắp xếp trực tiếp trên hình; không video giảng. Phản hồi và gợi ý ngay tại chỗ, gợi ý từng nấc không lộ đáp án.
- Cấu trúc Concept (5–10 phút, kết bằng Skills Check) → Unit (kết bằng bài ôn 10–15 câu) → Topic. Mỗi concept là một mạch vấn đề tăng dần.
- Hình minh họa là nội dung học, không phải trang trí: thay đổi hình = thay đổi khái niệm.
- Kiểm tra thành thạo (mastery check) định kỳ điều chỉnh lộ trình.

**Vì sao không đơn điệu**: người học luôn đang *làm* một việc có ý nghĩa thị giác; độ khó tăng theo từng bước nhỏ; "à há" đến từ thao tác của chính mình.

**Áp dụng vào Mochi**
- Ngữ pháp: bài tập **sắp xếp cụm từ thành câu** (kéo thả/chạm theo thứ tự) và **chọn trợ từ điền vào chỗ trống trên câu có hình minh họa tình huống**.
- Đọc hiểu: thao tác "kéo đoạn văn về đúng câu hỏi" và "bấm chọn câu chứa đáp án" — biến quy trình đọc đề trước thành tương tác thật.
- Kanji: bài tập ghép bộ thủ thành chữ (chọn 2–3 bộ thủ đúng) trước khi học nghĩa.
- Mỗi bài học kết bằng Skills Check 3 câu; đạt ≥80% mới đánh dấu hoàn thành (đúng khuôn bài 7 bước đã chốt).

## 6. Khan Academy — mastery nhìn thấy được, nhiệm vụ rõ ràng

**Mẫu bố cục đáng học**
- Mức thành thạo 4 nấc có icon riêng: Attempted → Familiar → Proficient → Mastered; icon xuất hiện nhất quán ở path, danh sách, kết quả, dashboard.
- Course progress ở đầu trang khóa: "x/y kỹ năng đạt Proficient", mở rộng xem từng unit.
- Nhiệm vụ ngày/tuần (missions) biến tiến độ trừu tượng thành việc cụ thể phải làm hôm nay.
- Kết quả sau mỗi hoạt động báo ngay mức thành thạo vừa đạt.

**Vì sao không đơn điệu**: người học luôn biết mình đang ở nấc nào, còn bao xa tới nấc tiếp, và hôm nay phải làm gì. Không có phần trăm vô hồn.

**Áp dụng vào Mochi**
- Gắn **icon thành thạo 4 nấc** cho từng kỹ năng/mẫu/từ: Chưa học, Đã gặp, Làm được, Thuộc lòng — hiện ở thẻ kỹ năng, danh mục, kết quả quiz.
- Đầu màn Học theo cấp: thanh "N2: 132/680 từ đạt Làm được" mở rộng theo kỹ năng.
- Nhiệm vụ ngày trên dashboard: 3 việc cụ thể (ôn 10 mục đến hạn, học 1 bài ngữ pháp, làm 10 câu đề) tự tích khi xong.

## 7. Busuu — kế hoạch học có ngày đích, người thật sửa bài

**Mẫu bố cục đáng học**
- Study plan: chọn mục tiêu + ngày đích + số phút/ngày → lịch học và ngày hoàn thành dự kiến; tiến độ đo theo kế hoạch, trượt kế hoạch thì điều chỉnh.
- Bài học trộn 4 kỹ năng trong một mạch: video người thật → mẹo ngữ pháp → nghe/đọc/viết/nói; cuối bài có điểm %, sao, và recap từ vựng nghe lại được.
- Thẻ bài học là ô ảnh thật (photo tile), nhìn như lớp học chứ không như game trẻ con — hợp người đi làm.
- Smart Review xếp mục theo độ mạnh, yếu trước.

**Vì sao không đơn điệu**: có đích đến theo thời gian thật (ngày thi), bài học đa dạng kỹ năng, hình ảnh người thật tạo cảm giác "đang học nghiêm túc".

**Áp dụng vào Mochi**
- Onboarding thêm bước: ngày thi mục tiêu + phút/ngày → dashboard hiện "còn X ngày, hôm nay cần Y phút để kịp" và thanh tiến độ theo kế hoạch.
- Kết quả bài học: điểm %, sao 1–3, recap các mục vừa học kèm nút nghe/ôn lại.
- Thẻ kỹ năng/bài học dùng ảnh minh họa thật theo chủ đề (đã có bộ ảnh mascot/hero; bổ sung ảnh chủ đề công việc, đời sống).

## 8. LingoDeer — cấu trúc chặt, mẹo ngữ pháp trong từng unit

**Mẫu bố cục đáng học**
- Ba tab rõ vai: LEARN (khóa chính theo path), REVIEW (SRS + nhiều chế độ ôn), BOOSTER (drill bổ trợ: từ theo chủ đề, collocation, ngữ pháp, đọc/nghe không dịch).
- Mỗi unit có grammar tips giải thích logic, audio bản xứ, nhiều chế độ luyện trong cùng unit (nghe, nói, đánh vần).
- Tùy biến độ khó ngay trong bài: tắt autoplay, ẩn bản dịch để đắm chìm.
- Giải thích lỗi sai (mistake explanation) sau mỗi câu sai.

**Vì sao không đơn điệu**: cùng một nội dung được luyện qua nhiều giác quan và chế độ; người học tự chỉnh độ khó nên không chán cũng không nản.

**Áp dụng vào Mochi**
- Tách rõ 3 vùng điều hướng phụ trong màn Học: Học bài mới / Ôn SRS / Luyện bổ trợ (drill collocation, drill trợ từ, nghe–chọn).
- Trong bài học: công tắc "Ẩn bản dịch" và "Tắt furigana" ngay trên màn, nhớ lựa chọn.
- Mọi câu sai đều có hộp giải thích "vì sao sai" (đã có ở luyện đề — đưa vào quiz học và SRS).

## 9. Satori Reader — văn bản sống, hiển thị thích ứng theo người đọc

**Mẫu bố cục đáng học**
- Thư viện truyện theo series + tập, tranh minh họa và giọng đọc riêng từng tập — "Netflix cho học tiếng Nhật": có lý do quay lại mỗi tuần.
- Bấm từ bất kỳ: định nghĩa đúng nghĩa trong ngữ cảnh câu đó (không phải mọi nghĩa từ điển); gạch chân xám mở chú thích ngữ pháp/văn hóa dài.
- Hiển thị thích ứng: kanji/furigana theo đúng những chữ người học đã biết ("According to your knowledge"), chỉnh ngay khi đang đọc.
- Thẻ ôn tạo từ từ đang đọc mang theo cả câu gốc + audio + ghi chú; một từ gom nhiều câu.
- Dịch từng câu thiên về sát cấu trúc để người học tự kiểm tra hiểu biết.

**Vì sao không đơn điệu**: đọc là trải nghiệm nội dung thật có cốt truyện, mọi chữ đều tương tác được, độ khó tự khớp với người đọc nên không bao giờ quá sức.

**Áp dụng vào Mochi**
- Màn Đọc hiểu: chế độ hiển thị theo kiến thức — furigana chỉ trên kanji chưa thuộc (dựa trên giai đoạn SRS), chỉnh ngay trên thanh công cụ đọc.
- Bấm từ trong bài đọc: popover nghĩa theo ngữ cảnh + nút "Thêm vào SRS" mang theo câu gốc.
- Tổ chức bài đọc thành series theo chủ đề (công sở, đời sống, văn học) có ảnh bìa và tiến độ từng series.

## 10. MaruMori — thế giới phiêu lưu, mọi kỹ năng trong một hành trình

**Mẫu bố cục đáng học**
- MaruVerse: bản đồ thế giới, vùng đất = cấp độ; ngữ pháp, đọc, kanji, từ vựng mở khóa phối hợp trong một hành trình thay vì app rời rạc.
- Sau mỗi bài ngữ pháp có bài tập SRS riêng; cứ 5 bài ngữ pháp có một bài đọc có audio + dịch.
- Minigame, luyện chia động từ (conjugation trainer), luyện kana — drill chuyên biệt cho từng kỹ năng nhỏ.
- Thống kê giàu: heatmap hoạt động, biểu đồ, huy hiệu, danh hiệu, hồ sơ công khai tùy biến.
- Giải thích đáp án được chấp nhận trong SRS ngữ pháp: câu khác đáp án mẫu vẫn được giải thích vì sao đúng/sai.

**Vì sao không đơn điệu**: học là đi qua một thế giới có bản đồ, mở khóa, phần thưởng; kỹ năng nhỏ nào cũng có sân chơi riêng.

**Áp dụng vào Mochi**
- Màn Học: bản đồ hành trình theo cấp độ (vùng N3 → N2 → N1) với mốc mở khóa: học đủ X mẫu ngữ pháp mở bài đọc tổng hợp.
- Nhịp cố định: sau mỗi 5 bài ngữ pháp, gợi ý 1 bài đọc dùng đúng các mẫu đó.
- Thêm drill chuyên biệt: luyện chia động từ (て形, ない形, kính ngữ), luyện trợ từ — dạng bài ngắn 2 phút.
- Màn Tiến độ: heatmap hoạt động theo ngày (kiểu GitHub) + huy hiệu cột mốc (100 từ thuộc lòng, 7 ngày liên tục...).

---

## 12 cải tiến thiết kế ưu tiên cho Mochi (xếp theo tác động)

Mỗi cải tiến ghi: màn áp dụng, nội dung cụ thể, cách đo thành công.

1. **Path học uốn lượn thay lưới thẻ phẳng** (Màn Học). Node bài học nối đường cong theo chương của cấp đã chọn; node hiện tại phát sáng + nhãn "Tiếp tục", node xong tô màu kèm sao theo độ chính xác, node chưa mở mờ kèm điều kiện mở. Đo: tỉ lệ người dùng bấm vào bài tiếp theo từ màn Học tăng; thời gian tới cú bấm đầu tiên giảm.
2. **Nút chính cố định đáy + thanh tiến độ đỉnh ở mọi màn học/luyện** (Từ vựng, Ngữ pháp, Kanji, SRS, Luyện đề). Một hành động chính mỗi màn, tiến độ cập nhật từng câu. Đo: tỉ lệ hoàn thành phiên học tăng, bỏ dở giữa bài giảm.
3. **Phản hồi sai an toàn + giải thích từng lựa chọn** (Quiz học, SRS, Luyện đề). Sai: rung nhẹ, hộp giải thích "vì sao đáp án này sai" bằng tiếng Việt, mascot động viên; không màn hình đỏ, không trừ điểm. Đo: tỉ lệ làm lại câu sai trong cùng phiên; độ chính xác lần ôn sau.
4. **Giai đoạn thành thạo 4 nấc có tên + màu nhất quán** (Danh mục, Tiến độ, Kết quả, SRS). Chưa học / Đã gặp / Làm được / Thuộc lòng với icon riêng; thẻ kỹ năng hiện "x/y đạt Làm được". Đo: người dùng tự báo cáo biết mình đang ở đâu (khảo sát 1 câu trong app); tỉ lệ quay lại ôn mục "Đang nhớ".
5. **Lưới kanji 2.136 chữ tô màu theo giai đoạn** (Tiến độ, Kanji). Bản đồ thành tựu bấm được, lọc theo cấp/giai đoạn. Đo: số lần mở màn Tiến độ/tuần; số kanji chuyển giai đoạn/tuần.
6. **Bài tập thao tác trực tiếp kiểu Brilliant** (Ngữ pháp, Kanji, Đọc hiểu). Sắp xếp cụm thành câu, ghép bộ thủ thành kanji, bấm chọn câu chứa đáp án trong đoạn. Đo: độ chính xác bài kiểm tra cuối bài so với dạng trắc nghiệm thuần.
7. **Đọc hiểu thích ứng theo kiến thức** (Đọc hiểu). Furigana chỉ trên kanji chưa thuộc, bấm từ mở nghĩa theo ngữ cảnh + thêm SRS kèm câu gốc, series bài đọc có bìa và tiến độ. Đo: số từ thêm vào SRS từ bài đọc; tỉ lệ đọc hết bài.
8. **Nhiệm vụ ngày + kế hoạch theo ngày thi** (Dashboard, Onboarding). Chọn ngày thi + phút/ngày; dashboard hiện 3 nhiệm vụ hôm nay tự tích, thanh tiến độ kế hoạch. Đo: tỉ lệ ngày hoàn thành đủ nhiệm vụ; streak trung bình.
9. **Mascot phản ứng theo ngữ cảnh** (mọi màn học). 3 trạng thái: bắt đầu, động viên khi sai 2 lần, ăn mừng khi xong bài/mốc; câu thoại ngắn tiếng Việt. Đo: tỉ lệ hoàn thành bài sau khi nhận động viên.
10. **Kết quả bài học giàu thông tin** (Kết quả quiz/đề). Điểm %, sao, recap mục vừa học, danh sách câu sai kèm nút "Ôn ngay các câu này", gợi ý bài học bổ điểm yếu. Đo: tỉ lệ bấm ôn lại từ màn kết quả.
11. **Heatmap hoạt động + huy hiệu cột mốc** (Tiến độ). Lịch nhiệt 12 tuần, huy hiệu 100/500/1000 mục thuộc lòng, 7/30 ngày liên tục. Đo: tần suất mở màn Tiến độ; streak dài hạn.
12. **Drill chuyên biệt 2 phút** (Luyện bổ trợ). Chia động từ, trợ từ, collocation công việc, nghe–chọn nghĩa; vào từ màn Học mục Luyện bổ trợ. Đo: số phiên drill/tuần; độ chính xác 問題 tương ứng trong luyện đề.

### Thứ tự triển khai gợi ý
- Đợt 1 (nền tảng cảm giác): 1, 2, 3, 9 — đổi cảm giác toàn web nhanh nhất.
- Đợt 2 (tiến độ nhìn thấy): 4, 5, 8, 11 — trả lời "tôi đang ở đâu".
- Đợt 3 (chiều sâu học): 6, 7, 10, 12 — nâng chất lượng học thật.

### Điều không sao chép
- Hearts/phạt sai và XP mở app của Duolingo (phản tác dụng với người lớn ôn thi — đã chốt trong kế hoạch sản phẩm).
- Khóa cứng tiến trình tuyệt đối kiểu WaniKani (người ôn thi cần nhảy cóc theo điểm yếu).
- Bảng xếp hạng cạnh tranh gay gắt (hợp người đi làm hơn là thi đua; thay bằng huy hiệu cá nhân).
