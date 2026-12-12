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
    { slug: 'jlpt', name: 'JLPT', icon: '🏅', color: '#ff5347', soft: '#ffe9e6', desc: 'N5 → N1 · từ vựng, ngữ pháp, kanji, đọc, nghe, luyện đề' },
    { slug: 'bjt', name: 'BJT', icon: '💼', color: '#7c5cff', soft: '#efe9ff', desc: 'ビジネス日本語 · thang J5 → J1+ · nghe, đọc, tổng hợp công sở' },
    { slug: 'keigo', name: 'Tôn kính ngữ', icon: '🙇', color: '#ffb020', soft: '#fff3d6', desc: '尊敬語 · 謙譲語 · 丁寧語 · email, điện thoại, họp, Horenso' },
    { slug: 'kaiwa', name: 'Kaiwa', icon: '💡', color: '#00b8a9', soft: '#e0f7f4', desc: 'Hội thoại hằng ngày theo tình huống: mua sắm, bệnh viện, nhà ở…' },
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
