// Dữ liệu học thu thập từ nguồn giấy phép mở (JMdict, KANJIDIC2,
// Tatoeba, 青空文庫...) + nội dung tự soạn. Tải lười từ
// public/data/crawled để không phình bundle chính. Nguồn/giấy phép
// từng mục nằm trong chính dữ liệu, hiển thị ở màn chi tiết.
const cache = {};
async function load(name) {
  if (!cache[name]) {
    cache[name] = fetch(`/data/crawled/${name}.json`)
      .then((r) => (r.ok ? r.json() : []))
      .catch(() => []);
  }
  return cache[name];
}

export const loadVocab = () => load('vocab');
export const loadGrammar = () => load('grammar');
export const loadKanji = () => load('kanji');
export const loadBjt = () => load('bjt');
export const loadKeigo = () => load('keigo');
export const loadKaiwa = () => load('kaiwa');
export const loadReading = () => load('reading');
export const loadSentences = () => load('sentences');

// Chuẩn hóa về dạng hàng danh mục dùng chung.
export function vocabRow(v) {
  return {
    kind: 'vocab', id: v.id, head: v.word, reading: v.reading,
    meaning: v.meaning_vi, example: v.example_jp || '',
    level: v.level, source: v.source, license: v.license,
  };
}
export function grammarRow(g) {
  return {
    kind: 'grammar', id: g.id, head: g.pattern, reading: '',
    meaning: g.meaning_vi, example: g.example_jp || '',
    exampleVi: g.example_vi || '', usage: g.usage || '',
    level: g.level, source: g.source || 'tự soạn', license: g.license || 'tự soạn',
  };
}
export function kanjiRow(k) {
  return {
    kind: 'kanji', id: k.id, head: k.kanji, reading: [k.on, k.kun].filter(Boolean).join(' / '),
    meaning: k.meaning_vi, example: k.strokes ? `${k.strokes} nét` : '',
    level: k.level, source: k.source, license: k.license,
  };
}
export function readingRow(r) {
  return {
    kind: 'reading', id: r.id, head: r.title, reading: '',
    meaning: r.level ? `Bài đọc ${r.level}` : 'Bài đọc',
    example: (r.passage_jp || '').slice(0, 60) + '…',
    level: r.level, source: r.source, license: r.license,
  };
}
