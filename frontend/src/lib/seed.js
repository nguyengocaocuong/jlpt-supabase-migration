// Dữ liệu mẫu (seed) để dựng giao diện đúng mockup khi chưa có dữ liệu
// thật của người dùng. Khi đăng nhập và có tiến độ thật trong DB, các
// số này được thay bằng dữ liệu thật; nội dung học thật nạp sau.
export const SEED = {
  userName: 'クオン',
  streak: 12,
  daysToExam: 142,
  examLabel: 'kỳ thi N1',
  due: { total: 23, vocab: 14, grammar: 6, wrong: 3, minutes: 8 },
  continueLesson: {
    tag: '読解 — Đọc hiểu · đang học',
    title: 'Bài 3: 問題9 中文 — 「勝負を諦めてはいけない」',
    sub: '押井守 · đề 2015-12 · đang ở phần làm Q51 theo quy trình loại trừ',
    progress: 62,
  },
  tracks: [
    { name: 'Từ vựng N2', color: '#3e9bff', soft: '#e3f0ff', sub: 'Chủ đề Công việc · bài 7/12 · 1.284 từ đã vững', progress: 58 },
    { name: 'Ngữ pháp N2', color: '#ff5347', soft: '#ffe9e6', sub: 'Nhóm dễ nhầm · 〜わけだ / 〜はずだ đang yếu', progress: 41 },
    { name: 'Kính ngữ', color: '#7c5cff', soft: '#efe9ff', sub: 'Báo cáo trong 朝会 · bài 4/10', progress: 40 },
  ],
  weakness: {
    title: 'Điểm yếu cần bổ tuần này',
    sub: 'Bạn sai 4/5 câu phân biệt 〜わけだ / 〜はずだ. Học bài so sánh 12 phút rồi luyện 12 câu là gỡ được.',
  },
  programs: [
    { slug: 'jlpt', name: 'JLPT', icon: 'medal', color: '#ff5347', soft: '#ffe9e6', desc: 'N5 → N1 · từ vựng, ngữ pháp, kanji, đọc, nghe, luyện đề' },
    { slug: 'bjt', name: 'BJT', icon: 'briefcase', color: '#7c5cff', soft: '#efe9ff', desc: 'ビジネス日本語 · thang J5 → J1+ · nghe, đọc, tổng hợp công sở' },
    { slug: 'keigo', name: 'Tôn kính ngữ', icon: 'bow', color: '#ffb020', soft: '#fff3d6', desc: '尊敬語 · 謙譲語 · 丁寧語 · email, điện thoại, họp, Horenso' },
    { slug: 'kaiwa', name: 'Kaiwa', icon: 'bulb', color: '#00b8a9', soft: '#e0f7f4', desc: 'Hội thoại hằng ngày theo tình huống: mua sắm, bệnh viện, nhà ở…' },
  ],
  lists: [
    { label: 'Từ vựng · 8.432', color: '#3e9bff', tab: 'vocabulary' },
    { label: 'Ngữ pháp · 612', color: '#ff5347', tab: 'grammar' },
    { label: 'Kanji · 2.136', color: '#ff8fb1', tab: 'kanji' },
    { label: 'Bài đọc · 86', color: '#00b8a9', tab: 'reading' },
    { label: 'Giáo trình · 6 bộ', color: '#ffb020', tab: 'books' },
  ],
  levels: [
    { code: 'N5', pct: 100 }, { code: 'N4', pct: 100 }, { code: 'N3', pct: 82 },
    { code: 'N2', pct: null, current: true }, { code: 'N1', pct: 31 },
  ],
  learnTracks: [
    { name: 'Từ vựng N2', lessons: 36, color: '#3e9bff', soft: '#e3f0ff', sub: 'Chủ đề Công việc · bài 7/12', progress: 58 },
    { name: 'Ngữ pháp N2', lessons: 48, color: '#ff5347', soft: '#ffe9e6', sub: 'Nhóm dễ nhầm · 〜わけだ đang yếu', progress: 41 },
    { name: 'Kanji N2', lessons: 30, color: '#ff8fb1', soft: '#ffeef4', sub: 'Học qua từ ghép · bộ thủ', progress: 35 },
    { name: 'Đọc hiểu N2', lessons: 24, color: '#00b8a9', soft: '#e0f7f4', sub: 'Theo dạng 問題8–12', progress: 52 },
    { name: 'Nghe hiểu N2', lessons: 24, color: '#7c5cff', soft: '#efe9ff', sub: 'Script chú thích · shadowing', progress: 28 },
  ],
};

// Danh sách mẫu khi chưa nối DB (DB thật có cùng nội dung ở seed-learning.sql)
export const SEED_LISTS = {
  vocabulary: [
    ['gijiroku','議事録','ぎじろく','biên bản cuộc họp','議事録を共有する','N2','Họp'],
    ['setsumei','説明','せつめい','giải thích','理由を説明する','N2','Họp'],
    ['teian','提案','ていあん','đề xuất','新しい方法を提案する','N2','Công việc'],
    ['kaiketsu','解決','かいけつ','giải quyết','問題を解決する','N2','Công việc'],
    ['kakunin','確認','かくにん','xác nhận','確認をお願いします','N2','Công việc'],
    ['kentou','検討','けんとう','cân nhắc, xem xét','検討中です','N2','Công việc'],
    ['kyouyuu','共有','きょうゆう','chia sẻ','情報を共有する','N2','Công việc'],
    ['chousei','調整','ちょうせい','điều chỉnh, sắp xếp','日程を調整する','N2','Lịch trình'],
    ['houkoku','報告','ほうこく','báo cáo','結果を報告する','N2','朝会'],
    ['renraku','連絡','れんらく','liên lạc','連絡を取り合う','N2','Điện thoại'],
    ['junbi','準備','じゅんび','chuẩn bị','準備をしておく','N2','Đời sống'],
    ['orikaeshi','折り返し','おりかえし','gọi lại ngay sau đó','折り返しご連絡します','N2','Điện thoại'],
    ['taiou','対応','たいおう','xử lý, ứng phó','問題に対応する','N2','Công việc'],
    ['shounin','承認','しょうにん','phê duyệt','部長の承認を得る','N2','Công việc'],
    ['shinchoku','進捗','しんちょく','tiến độ công việc','進捗を報告する','N1','Họp'],
    ['kowareru','壊れる','こわれる','bị hỏng','','N4','Đời sống'],
    ['katazukeru','片付ける','かたづける','dọn dẹp','机を片付ける','N4','Đời sống'],
  ].map(([slug,word,reading,meaning_vi,example,level,topic]) =>
    ({ slug, word, reading, meaning_vi, example, level_id:'jlpt-'+level.toLowerCase(), topic })),
  grammar: [
    ['wake-da','〜わけだ','kết luận từ thực tế: thảo nào, hóa ra là','Thấy thực tế rồi mới hiểu lý do.','N2','dễ nhầm'],
    ['hazu-da','〜はずだ','kỳ vọng theo logic: chắc là, đáng lẽ phải','Dự đoán có căn cứ, chưa kiểm chứng.','N2','dễ nhầm'],
    ['te-shimau','〜てしまう','làm xong hẳn, hoặc lỡ làm điều không mong muốn','みんなの日本語 II bài 29.','N4','giáo trình'],
    ['te-oku','〜ておく','làm sẵn để chuẩn bị trước','みんなの日本語 II bài 29.','N4','giáo trình'],
    ['zaru-wo-enai','〜ざるを得ない','buộc phải làm, không còn lựa chọn khác','Văn viết trang trọng.','N1','văn viết'],
    ['itadakemasu-ka','〜いただけますか','nhờ vả lịch sự với cấp trên, khách hàng','Khiêm nhường ngữ.','N2','kính ngữ'],
  ].map(([slug,pattern,meaning_vi,explanation,level,topic]) =>
    ({ slug, pattern, meaning_vi, explanation, level_id:'jlpt-'+level.toLowerCase(), topic })),
  kanji: [
    ['議','ギ','','bàn bạc','言 · 20 nét','N2'],['認','ニン','みとめる','thừa nhận','言 · 14 nét','N2'],
    ['応','オウ','こたえる','ứng phó','心 · 7 nét','N2'],['承','ショウ','うけたまわる','tiếp nhận','手 · 8 nét','N2'],
    ['渉','ショウ','','giao thiệp','水 · 11 nét','N1'],['請','セイ','こう','thỉnh cầu','言 · 15 nét','N1'],
    ['情','ジョウ','なさけ','tình cảm','心 · 11 nét','N2'],['報','ホウ','むくいる','thông báo','土 · 12 nét','N2'],
  ].map(([slug,on,kun,meaning_vi,example,level]) =>
    ({ slug, word:slug, reading:[on,kun].filter(Boolean).join(' · '), meaning_vi, example, level_id:'jlpt-'+level.toLowerCase(), topic:'kanji' })),
  reading: [
    ['reading-n1-l1','Bài 1 · 問題8 — Ý chính của đoạn văn','2015-12 Q46','N1','問題8'],
    ['reading-n1-l2','Bài 2 · 問題7 「寂しい片耳」','2024-12 Q41–44','N1','問題7'],
    ['reading-n1-l3','Bài 3 · 問題9 押井守「勝負を諦めてはいけない」','2015-12 Q50–52','N1','問題9'],
    ['reading-n1-l4','Bài 4 · 問題9 — Tâm lý học và quyết định','2015-12 Q53–55','N1','問題9'],
  ].map(([slug,word,example,level,topic]) =>
    ({ slug, word, reading:'', meaning_vi:example, example:'', level_id:'jlpt-'+level.toLowerCase(), topic })),
  books: [
    ['minna-1','みんなの日本語 I','Minna no Nihongo I','Bài 1–25','N5','giáo trình'],
    ['minna-2','みんなの日本語 II','Minna no Nihongo II','Bài 26–50','N4','giáo trình'],
    ['dekiru','できる日本語','Dekiru Nihongo','Tình huống giao tiếp thật','N5','giáo trình'],
    ['marugoto','まるごと','Marugoto','Ngôn ngữ + văn hóa','N5','giáo trình'],
    ['shinkanzen','新完全マスター','Shin Kanzen Master','Luyện thi theo tuần','N3','giáo trình'],
    ['somatome','日本語総まとめ','Nihongo So-matome','Ôn cấp tốc 6–8 tuần','N3','giáo trình'],
  ].map(([slug,word,meaning_vi,example,level,topic]) =>
    ({ slug, word, reading:'', meaning_vi, example, level_id:'jlpt-'+level.toLowerCase(), topic })),
};

export const SEED_CARDS = [
  { type:'Ngữ pháp · điền vào chỗ trống', front:'できる範囲のこと、無理のないことに収まっていって ＿＿ のです。',
    sub:'Họ cứ thu mình lại trong những việc nằm trong khả năng. (sắc thái tiếc nuối)',
    options:['〜ておく','〜てしまう','〜てみる','〜ていく'], answer:1,
    explain:'収まっていってしまう — sắc thái tiếc nuối, báo hiệu thái độ chê của tác giả.' },
  { type:'Từ vựng · chọn nghĩa', front:'議事録', sub:'ぎじろく',
    options:['biên bản cuộc họp','lịch họp','phòng họp','người chủ trì'], answer:0,
    explain:'議事録を共有する — chia sẻ biên bản họp.' },
  { type:'Ngữ pháp · dễ nhầm', front:'窓が開いている。誰か入った＿＿。', sub:'Cửa sổ đang mở. Chắc có ai đã vào.',
    options:['はずだ','わけだ','ものだ','ことだ'], answer:1,
    explain:'Thấy thực tế rồi rút kết luận: 〜わけだ. 〜はずだ là kỳ vọng theo logic.' },
];
