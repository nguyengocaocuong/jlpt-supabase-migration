# Nguồn dữ liệu thư mục crawled/

Ngày thu thập: 2026-12-12. Mọi mục trong các file JSON đều có trường
`source` và `license`. Chỉ dữ liệu thuộc Nhóm 1 được nạp vào web;
Nhóm 2 chỉ là liên kết tham khảo ngoài, không sao chép nội dung.

## Nhóm 1 — Giấy phép mở (được nạp vào web)

### 1. JMdict / EDICT (EDRDG)
- URL: http://ftp.edrdg.org/pub/Nihongo/JMdict_e.gz · trang dự án: https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project
- Giấy phép: CC BY-SA 4.0 (Electronic Dictionary Research and Development Group)
- Dùng cho: nghĩa tiếng Anh gốc để dịch sang tiếng Việt, cờ từ thông dụng trong `vocab.json` (3.464 từ)
- Ghi công bắt buộc: "JMdict, property of the Electronic Dictionary Research and Development Group (EDRDG), used in conformance with the Group's licence (CC BY-SA 4.0)". Dữ liệu phái sinh chia sẻ cùng giấy phép CC BY-SA 4.0.

### 2. JLPT vocabulary lists — Jonathan Waller (tanos.co.uk)
- URL: https://www.tanos.co.uk/jlpt/ · bản chuyển đổi JSON/CSV: https://github.com/jamsinclair/open-anki-jlpt-decks (commit 1ad66734417aca9dbcca6b2d5ee440cb13ab3ba0, file src/n1.csv…n5.csv)
- Giấy phép: CC BY (danh sách của Waller); MIT (repo chuyển đổi của Jamie Sinclair)
- Dùng cho: phân cấp JLPT N5–N1 của `vocab.json`. Lưu ý: JLPT không công bố danh sách từ chính thức từ 2010, đây là danh sách cộng đồng.
- Ghi công: "JLPT vocabulary lists by Jonathan Waller, tanos.co.uk (CC BY)".

### 3. KANJIDIC2 (EDRDG)
- URL: https://www.edrdg.org/kanjidic/kanjidic2.xml.gz · trang dự án: https://www.edrdg.org/wiki/index.php/KANJIDIC_Project
- Giấy phép: CC BY-SA 4.0
- Dùng cho: 2.136 kanji 常用漢字 trong `kanji.json` (cách đọc on/kun, số nét, nghĩa gốc để dịch)
- Ghi công như mục 1, thay JMdict bằng KANJIDIC2.

### 4. kanji-data (David Gouveia)
- URL: https://github.com/davidluzgouveia/kanji-data (commit 00fd7079c3890f430759536f91aa5e854ec0ca4f, file kanji.json)
- Giấy phép: MIT
- Dùng cho: cấp độ JLPT hiện hành (jlpt_new) của kanji, dựa trên danh sách Waller.

### 5. Tatoeba
- URL: https://tatoeba.org/en/downloads · file: https://downloads.tatoeba.org/exports/per_language/jpn/jpn_sentences.tsv.bz2, https://downloads.tatoeba.org/exports/per_language/vie/vie_sentences.tsv.bz2, https://downloads.tatoeba.org/exports/per_language/jpn/jpn-vie_links.tsv.bz2
- Giấy phép: CC BY 2.0 FR (một phần câu CC0; câu lấy ở đây ghi CC BY 2.0 FR)
- Dùng cho: 6.084 cặp câu Nhật–Việt trong `sentences.json`; câu ví dụ gắn cho 1.709 từ trong `vocab.json`
- Ghi công: "Sentences from Tatoeba (tatoeba.org), CC BY 2.0 FR".

### 6. 青空文庫 (Aozora Bunko) — văn bản public domain
- URL: https://www.aozora.gr.jp
- Giấy phép: tác phẩm thuộc public domain tại Nhật (tác giả mất trên 70 năm); Aozora yêu cầu ghi rõ nguồn khi dùng lại.
- Dùng cho: 5 đoạn trích ngắn trong `reading.json`:
  - 芥川龍之介「羅生門」 https://www.aozora.gr.jp/cards/000879/card127.html
  - 夏目漱石「草枕」 https://www.aozora.gr.jp/cards/000148/card776.html
  - 宮沢賢治「銀河鉄道の夜」 https://www.aozora.gr.jp/cards/000081/card456.html
  - 太宰治「斜陽」 https://www.aozora.gr.jp/cards/000035/card1565.html
  - 樋口一葉「たけくらべ」 https://www.aozora.gr.jp/cards/000064/card389.html

### 7. Nội dung tự soạn của Mochi
- `grammar.json` (216 mẫu: 151 mẫu đợt đầu + 65 mẫu bổ sung ngày 2026-12-12 sau đối chiếu danh mục J-nihongo/日本語NET/JLPT Sensei, giải thích/ví dụ tự viết), `bjt.json` (160 mục), `keigo.json` (45 động từ + 32 câu mẫu), `kaiwa.json` (14 hội thoại), 5 bài đọc tự soạn trong `reading.json`, toàn bộ nghĩa tiếng Việt trong `vocab.json`/`kanji.json`: tự viết/tự dịch, ghi `source: "tự soạn"`, `license: "tự soạn"`.

## Nhóm 2 — Nguồn tham khảo ngoài (chỉ liên kết, không sao chép nội dung)

Các trang dưới đây có bản quyền riêng, không có giấy phép mở cho phép
sao chép. Web chỉ gắn liên kết ngoài tới chúng; không lấy giải nghĩa,
ví dụ, câu trắc nghiệm hay bài viết của họ vào dữ liệu.

- **JTest.net** — học tiếng Nhật cho người Việt: 10.000 từ vựng JLPT, 445 mẫu ngữ pháp có giải nghĩa tiếng Việt, trắc nghiệm, tin tức song ngữ.
  - Trang chủ: https://jtest.net/
  - Từ vựng: https://jtest.net/tu-vung
  - Ngữ pháp: https://jtest.net/ngu-phap (N1: https://jtest.net/ngu-phap-n1)
  - Trắc nghiệm: https://jtest.net/trac-nghiem
  - Cách dùng của dự án này: chỉ đối chiếu danh mục (số mẫu theo cấp N1 120, N2 110, N3 100, N4 71, N5 44; từ vựng theo cấp N1 3.000, N2 2.500, N3 2.000, N4 1.500, N5 1.000) làm checklist độ phủ; tên mẫu ngữ pháp là thông tin sự thật, toàn bộ giải thích/ví dụ của web là tự viết.
- **J-nihongo** — thư viện học tiếng Nhật (cũ là「日本語の例文」): công bố 626 văn型 N5–N1, 135教材 đọc hiểu, 2.136 kanji, 1.673 từ vựng, 349 câu JLPTクイズ. Không thấy giấy phép mở công bố trên trang đã xem, coi như có bản quyền, chỉ liên kết.
  - Trang chủ: https://j-nihongo.com/
  - Ngữ pháp: https://j-nihongo.com/grammar/ (theo cấp, ví dụ N5: https://j-nihongo.com/grammar/n5/)
  - Cách dùng của dự án này: đối chiếu danh mục văn型 theo cấp làm checklist độ phủ (chỉ dùng tên mẫu, thông tin sự thật); không lấy ví dụ/giải thích của trang.
- **日本語NET (nihongokyoshi-net.com)** — trang tài liệu cho giáo viên tiếng Nhật: chuyên mục JLPT có 700 bài, trong đó văn pháp N1 128 bài, N2 136 bài, N3 137 bài, N4 75, N5 35; kanji 1.543 bài (N1 483, N2 374, N3 316, N4 196, N5 105); quiz theo cấp (N1 3, N2 23, N3 29, N4 73, N5 34); thêm オノマトペ 272 bài, ことわざ 65 bài, danh sách từ vựng/động từ/tính từ theo cấp. Không thấy giấy phép mở công bố trên trang đã xem, coi như có bản quyền, chỉ liên kết.
  - Chuyên mục JLPT: https://nihongokyoshi-net.com/category/jlpt/
  - Cách dùng của dự án này: đối chiếu tên mẫu văn pháp theo cấp (ví dụ các mẫu N1 〜にかかっては、〜に言わせれば、〜つくす、〜たら〜たで、〜たためしがない、〜わ〜わで) làm checklist; giải thích/ví dụ tự viết.
- **JLPT Sensei** — blog + cơ sở dữ liệu ngữ pháp JLPT bằng tiếng Anh: danh sách ngữ pháp N1 253 mẫu, N2 197 mẫu, N3 182 mẫu (trang ghi rõ JLPT không có danh sách chính thức, danh sách dựa trên đề các năm trước); danh sách kanji/từ vựng N5–N3, đề luyện tập miễn phí N5–N1, ebook/flashcard qua Patreon. Không có giấy phép mở cho phép sao chép, chỉ liên kết.
  - Trang chủ: https://jlptsensei.com/
  - Ngữ pháp N1: https://jlptsensei.com/jlpt-n1-grammar-list/ · N2: https://jlptsensei.com/jlpt-n2-grammar-list/ · N3: https://jlptsensei.com/jlpt-n3-grammar-list/
  - Cách dùng của dự án này: đối chiếu tên mẫu theo cấp làm checklist độ phủ; không lấy ghi chú/ví dụ của trang.

## Đối chiếu độ phủ với J-nihongo / 日本語NET / JLPT Sensei (2026-12-12)

- Quy mô danh mục của các trang: J-nihongo 626 văn型 (N5–N1); 日本語NET văn pháp N1 128 / N2 136 / N3 137 bài; JLPT Sensei N1 253 / N2 197 / N3 182 mẫu (danh sách của họ gồm nhiều mục từ vựng/trạng từ lẻ, không chỉ mẫu ngữ pháp thuần).
- Sau đối chiếu, `grammar.json` được bổ sung 65 mẫu phổ biến còn thiếu (N1 +25, N2 +20, N3 +20), nâng tổng từ 151 lên 216 mẫu (N1 85, N2 70, N3 61). Toàn bộ giải thích và ví dụ của 65 mẫu này tự viết, không sao chép câu chữ của bất kỳ trang nào.
- Từ vựng: kho hiện có 3.464 từ (N1 620, N2 680, N3 780) từ nguồn mở JMdict/Waller; các trang trên không được dùng làm nguồn sao chép từ vựng, chỉ tham khảo phạm vi chủ đề/cấp độ.

- **Mazii** — từ điển Nhật–Việt thương mại: https://mazii.net (chỉ liên kết).
- **Todaii** — ứng dụng học tiếng Nhật: https://todaii.com (chỉ liên kết).
- **JLPT chính thức (JEES / Japan Foundation)**: https://www.jlpt.jp — đề thi thật thuộc bản quyền JEES, không sao chép nguyên văn; web chỉ liên kết tới trang chính thức.
- **みんなの日本語 và giáo trình thương mại khác** (3A Corporation): chỉ nhắc tên/metadata vị trí bài học, không sao chép nội dung sách.

## Đối chiếu độ phủ với danh mục JTest (2026-12-12)

- Ngữ pháp: JTest có 445 mẫu (N1 120, N2 110, N3 100, N4 71, N5 44). `grammar.json` sau bổ sung 2026-12-12 có 216 mẫu tự soạn tập trung N1–N3 (N1 85, N2 70, N3 61) — phủ các mẫu phổ biến nhất của mỗi cấp; phần còn lại là hướng mở rộng tiếp theo.
- Từ vựng: JTest theo sách N1 3.000 / N2 2.500 / N3 2.000 / N4 1.500 / N5 1.000. `vocab.json` có 3.464 từ chọn từ danh sách mở Waller/JMdict (N5 718, N4 666, N3 780, N2 680, N1 620), ưu tiên từ thông dụng và từ công việc; kho nguồn mở đầy đủ còn ~4.500 từ chưa nạp.
- Kanji: 2.136/2.136 常用漢字. Câu ví dụ: 6.084 cặp ja–vi (toàn bộ cặp trực tiếp lấy được từ bản xuất Tatoeba ngày lấy).
