// Mục Học — học tiếng Nhật theo bài học (không phải đề thi):
// 3 track Từ vựng / Ngữ pháp / 読解, liên kết qua lại:
// - Trong bài đọc, từ vựng hệ thống có giải thích được gạch chân
//   ([từ](#vocab/<id>)): chạm vào hiện popup cách đọc + nghĩa.
// - Mẫu ngữ pháp hiện dạng chip ([〜mẫu](#grammar/<id>)): bấm mở bài học
//   ngữ pháp, quay lại đúng bài đang đọc.
// - Cài đặt hiển thị chữ Nhật động: 漢字 / ふりがな (ruby) / ひらがな,
//   áp dụng cho mọi từ đã gạch chân, lưu localStorage.
// - Đánh dấu "học lại sau" cho từ vựng / ngữ pháp, gom ở trang mục Học.
// Nội dung bài học là markdown tĩnh trong src/data/lessons/, render bằng
// marked (nội dung của mình, không có input người dùng).
import { useEffect, useMemo, useState } from 'react';
import { marked } from 'marked';
import { GRAMMAR_POINTS, getGrammarPoint } from '../data/grammar.js';
import { VOCAB, getVocab } from '../data/vocab.js';
import bai01 from '../data/lessons/dokkai-bai-01.md?raw';
import bai02 from '../data/lessons/dokkai-bai-02.md?raw';
import bai03 from '../data/lessons/dokkai-bai-03.md?raw';
import bai04 from '../data/lessons/dokkai-bai-04.md?raw';
import bai05 from '../data/lessons/dokkai-bai-05.md?raw';

const DOKKAI_LESSONS = [
  {
    id: 'dokkai-01',
    num: 1,
    title: 'Đọc ngắn, tìm ý tác giả muốn nói',
    sub: '問題8 短文 · đề 2015-12 · Q46 — đọc đề trước, từ khóa, ngắt câu 5 bước, từ vựng/ngữ pháp bấm mở được',
    md: bai01,
  },
  {
    id: 'dokkai-02',
    num: 2,
    title: '問題7 điền từ — 「寂しい片耳」',
    sub: 'Đề 2024-12 · Q41–Q44 — xét quan hệ logic trước–sau chỗ trống, 3 họ bẫy thường gặp',
    md: bai02,
  },
  {
    id: 'dokkai-03',
    num: 3,
    title: '問題9 中文 — 「勝負を諦めてはいけない」',
    sub: '押井守 · đề 2015-12 · Q50–Q52 — đọc câu chứa ①② và câu ngay trước–sau nó',
    md: bai03,
  },
  {
    id: 'dokkai-04',
    num: 4,
    title: '問題9 中文 — 「大人の時間はなぜ短いのか」',
    sub: '一川誠 · đề 2015-12 · Q53–Q55 — câu hỏi lý do なぜか và diễn biến thời gian',
    md: bai04,
  },
  {
    id: 'dokkai-05',
    num: 5,
    title: '問題9 中文 — 「二足歩行」',
    sub: 'Đề 2015-12 · Q56–Q58 — khuôn nhiều lớp: đọc đề trước, từ khóa, ngắt câu 5 bước, từ vựng/ngữ pháp trong đoạn',
    md: bai05,
  },
];

const DISPLAY_MODES = [
  { id: 'kanji', label: '漢字' },
  { id: 'furigana', label: 'ふりがな' },
  { id: 'hiragana', label: 'ひらがな' },
];
const DISPLAY_KEY = 'jlpt-learn-display-mode';
const REVIEW_KEY = 'jlpt-learn-review-marks-v1';

function loadReviewMarks() {
  try {
    const raw = localStorage.getItem(REVIEW_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch { return new Set(); }
}

// Render markdown + biến link từ vựng theo chế độ hiển thị:
// kanji: gạch chân; furigana: thêm ruby cách đọc; hiragana: thay bằng cách đọc.
function renderLesson(md, displayMode) {
  let html = marked.parse(md);
  html = html.replace(/<a href="#vocab\/([^"]+)">([^<]+)<\/a>/g, (m, id, surface) => {
    const v = getVocab(id);
    if (!v) return surface;
    const reading = (v.forms && v.forms[surface]) || v.reading;
    if (displayMode === 'furigana' && reading !== surface) {
      return `<a class="vocab-link" href="#vocab/${id}"><ruby>${surface}<rt>${reading}</rt></ruby></a>`;
    }
    if (displayMode === 'hiragana') {
      return `<a class="vocab-link" href="#vocab/${id}">${reading}</a>`;
    }
    return `<a class="vocab-link" href="#vocab/${id}">${surface}</a>`;
  });
  // Bọc bảng trong khung cuộn ngang để mobile không vỡ layout.
  return html
    .replace(/<table>/g, '<div class="table-wrap"><table>')
    .replace(/<\/table>/g, '</table></div>');
}

export default function Learn({ onBack }) {
  const [openLessonId, setOpenLessonId] = useState(null);
  const [openGrammarId, setOpenGrammarId] = useState(null);
  const [openVocabId, setOpenVocabId] = useState(null);
  const [grammarReturnLessonId, setGrammarReturnLessonId] = useState(null);
  const [vocabPopupId, setVocabPopupId] = useState(null);
  const [displayMode, setDisplayMode] = useState(
    () => localStorage.getItem(DISPLAY_KEY) || 'kanji',
  );
  const [reviewMarks, setReviewMarks] = useState(loadReviewMarks);

  useEffect(() => {
    localStorage.setItem(DISPLAY_KEY, displayMode);
  }, [displayMode]);
  useEffect(() => {
    localStorage.setItem(REVIEW_KEY, JSON.stringify([...reviewMarks]));
  }, [reviewMarks]);

  const lesson = DOKKAI_LESSONS.find((l) => l.id === openLessonId) || null;
  const grammar = openGrammarId ? getGrammarPoint(openGrammarId) : null;
  const vocabDetail = openVocabId ? getVocab(openVocabId) : null;
  const vocabPopup = vocabPopupId ? getVocab(vocabPopupId) : null;
  const lessonHtml = useMemo(
    () => (lesson ? renderLesson(lesson.md, displayMode) : ''),
    [lesson, displayMode],
  );

  function toggleReviewMark(key) {
    setReviewMarks((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  }

  function openLesson(id) {
    setOpenGrammarId(null);
    setOpenVocabId(null);
    setVocabPopupId(null);
    setOpenLessonId(id);
    window.scrollTo({ top: 0 });
  }

  function openGrammar(id, fromLessonId) {
    setGrammarReturnLessonId(fromLessonId || null);
    setOpenVocabId(null);
    setVocabPopupId(null);
    setOpenGrammarId(id);
    window.scrollTo({ top: 0 });
  }

  function openVocab(id) {
    setOpenGrammarId(null);
    setVocabPopupId(null);
    setOpenVocabId(id);
    window.scrollTo({ top: 0 });
  }

  // Bấm link trong thân bài học: #vocab/<id> mở popup nghĩa,
  // #grammar/<id> mở bài học ngữ pháp.
  function onLessonBodyClick(e) {
    const a = e.target.closest('a[href^="#vocab/"], a[href^="#grammar/"]');
    if (!a) return;
    e.preventDefault();
    const href = a.getAttribute('href');
    if (href.startsWith('#vocab/')) {
      const id = href.replace('#vocab/', '');
      if (getVocab(id)) setVocabPopupId(id);
    } else {
      const id = href.replace('#grammar/', '');
      if (getGrammarPoint(id)) openGrammar(id, openLessonId);
    }
  }

  function reviewMarkButton(key) {
    const marked = reviewMarks.has(key);
    return (
      <button
        className={`btn small ${marked ? 'primary' : ''}`}
        onClick={() => toggleReviewMark(key)}
      >
        {marked ? '🔖 Đã đánh dấu học lại' : '🔖 Đánh dấu học lại sau'}
      </button>
    );
  }

  const displayToolbar = (
    <div className="display-toolbar">
      <span>Hiển thị chữ Nhật:</span>
      <div className="display-modes">
        {DISPLAY_MODES.map((m) => (
          <button
            key={m.id}
            className={`chip ${displayMode === m.id ? 'active' : ''}`}
            onClick={() => setDisplayMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
    </div>
  );

  // ---------- Chi tiết từ vựng ----------
  if (vocabDetail) {
    return (
      <>
        <header className="header small">
          <h1>Học — Từ vựng</h1>
          <button className="btn" onClick={() => setOpenVocabId(null)}>← Mục Học</button>
        </header>
        <main className="learn">
          <article className="grammar-detail">
            <div className="grammar-pattern">{vocabDetail.word}</div>
            <div className="grammar-reading">{vocabDetail.reading}</div>
            <div className="grammar-meaning">{vocabDetail.meaning}</div>
            <h3>Ghi nhớ</h3>
            <p>{vocabDetail.note}</p>
            <div className="detail-actions">
              {reviewMarkButton(`vocab:${vocabDetail.id}`)}
            </div>
            <div className="grammar-from">Gặp trong: {vocabDetail.fromLesson}</div>
          </article>
        </main>
      </>
    );
  }

  // ---------- Bài học ngữ pháp ----------
  if (grammar) {
    return (
      <>
        <header className="header small">
          <h1>Học — Ngữ pháp</h1>
          <button
            className="btn"
            onClick={() => {
              setOpenGrammarId(null);
              if (grammarReturnLessonId) setOpenLessonId(grammarReturnLessonId);
            }}
          >
            {grammarReturnLessonId ? '← Quay lại bài đọc hiểu' : '← Mục Học'}
          </button>
        </header>
        <main className="learn">
          <article className="grammar-detail">
            <div className="grammar-pattern">{grammar.pattern}</div>
            <div className="grammar-reading">{grammar.reading}</div>
            <div className="grammar-meaning">{grammar.meaning}</div>
            <h3>Cách dùng</h3>
            <p>{grammar.usage}</p>
            <h3>Ví dụ trong bài đọc</h3>
            <div className="grammar-example">
              <div className="grammar-example-jp">{grammar.exampleJp}</div>
              <div className="grammar-example-vi">{grammar.exampleVi}</div>
            </div>
            <h3>Dễ nhầm</h3>
            <p>{grammar.confusable}</p>
            <div className="detail-actions">
              {reviewMarkButton(`grammar:${grammar.id}`)}
            </div>
            <div className="grammar-from">Gặp trong: {grammar.fromLesson}</div>
          </article>
        </main>
      </>
    );
  }

  // ---------- Bài học 読解 ----------
  if (lesson) {
    return (
      <>
        <header className="header small">
          <h1>Học — 読解 Bài {lesson.num}</h1>
          <button className="btn" onClick={() => setOpenLessonId(null)}>← Danh sách bài học</button>
        </header>
        <main className="learn">
          {displayToolbar}
          <article
            className="lesson-body"
            onClick={onLessonBodyClick}
            dangerouslySetInnerHTML={{ __html: lessonHtml }}
          />
          <div className="nav-buttons">
            <button
              className="btn"
              disabled={lesson.num === 1}
              onClick={() => openLesson(DOKKAI_LESSONS[lesson.num - 2].id)}
            >
              ← Bài trước
            </button>
            <span className="nav-pos">Bài {lesson.num} / {DOKKAI_LESSONS.length}</span>
            <button
              className="btn primary"
              disabled={lesson.num === DOKKAI_LESSONS.length}
              onClick={() => openLesson(DOKKAI_LESSONS[lesson.num].id)}
            >
              Bài sau →
            </button>
          </div>
        </main>
        {vocabPopup && (
          <>
            <div className="vocab-popup-backdrop" onClick={() => setVocabPopupId(null)} />
            <div className="vocab-popup" role="dialog">
              <button className="vocab-popup-close" onClick={() => setVocabPopupId(null)}>✕</button>
              <div className="vocab-popup-word">
                {vocabPopup.word}
                <span className="vocab-popup-reading">{vocabPopup.reading}</span>
              </div>
              <div className="vocab-popup-meaning">{vocabPopup.meaning}</div>
              <div className="vocab-popup-note">{vocabPopup.note}</div>
              <div className="detail-actions">
                {reviewMarkButton(`vocab:${vocabPopup.id}`)}
                <button className="btn small" onClick={() => openVocab(vocabPopup.id)}>
                  Mở trang từ vựng →
                </button>
              </div>
            </div>
          </>
        )}
      </>
    );
  }

  // ---------- Trang mục Học ----------
  const markedVocab = VOCAB.filter((v) => reviewMarks.has(`vocab:${v.id}`));
  const markedGrammar = GRAMMAR_POINTS.filter((g) => reviewMarks.has(`grammar:${g.id}`));

  return (
    <>
      <header className="header small">
        <h1>Học tiếng Nhật</h1>
        <button className="btn" onClick={onBack}>← Về trang chủ</button>
      </header>
      <main className="learn">
        <p className="subtitle">
          Học theo bài, không phải làm đề: đọc đề trước để định vị đoạn liên quan,
          tách từ khóa quyết định ý, ngắt câu để dịch, học từ vựng và ngữ pháp ngay
          trong câu, rồi làm câu hỏi theo quy trình loại trừ bằng chứng cứ.
          Từ vựng và ngữ pháp liên kết qua lại giữa các bài; đánh dấu được để học lại sau.
        </p>
        {displayToolbar}

        {(markedVocab.length > 0 || markedGrammar.length > 0) && (
          <section className="track-card review-card">
            <div className="track-head">
              <h2>🔖 Đã đánh dấu học lại</h2>
              <span className="stat">{markedVocab.length + markedGrammar.length} mục</span>
            </div>
            <div className="grammar-list">
              {markedVocab.map((v) => (
                <button key={v.id} className="grammar-item" onClick={() => openVocab(v.id)}>
                  <span className="grammar-item-pattern">{v.word}（{v.reading}）</span>
                  <span className="grammar-item-meaning">{v.meaning}</span>
                  <span className="lesson-item-go">Học →</span>
                </button>
              ))}
              {markedGrammar.map((g) => (
                <button key={g.id} className="grammar-item" onClick={() => openGrammar(g.id, null)}>
                  <span className="grammar-item-pattern">{g.pattern}</span>
                  <span className="grammar-item-meaning">{g.meaning}</span>
                  <span className="lesson-item-go">Học →</span>
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="track-card">
          <div className="track-head">
            <h2>読解 — Đọc hiểu</h2>
            <span className="stat">{DOKKAI_LESSONS.length} bài</span>
          </div>
          <p className="track-desc">
            Các dạng bài đọc hiểu N1 (問題7 điền từ, 問題8 ngắn, 問題9 vừa…):
            cách đọc đề trước, tìm đoạn liên quan, phân tích đoạn văn và ngắt câu
            theo 5 bước, điểm cần chú ý khi làm đề.
          </p>
          <div className="lesson-list">
            {DOKKAI_LESSONS.map((l) => (
              <button key={l.id} className="lesson-item" onClick={() => openLesson(l.id)}>
                <span className="lesson-num">{l.num}</span>
                <span className="lesson-item-text">
                  <strong>{l.title}</strong>
                  <span className="lesson-item-sub">{l.sub}</span>
                </span>
                <span className="lesson-item-go">Học →</span>
              </button>
            ))}
          </div>
        </section>

        <section className="track-card">
          <div className="track-head">
            <h2>Ngữ pháp</h2>
            <span className="stat">{GRAMMAR_POINTS.length} mẫu</span>
          </div>
          <p className="track-desc">
            Mẫu ngữ pháp gặp trong các bài đọc hiểu, gom dần thành bài học riêng:
            cách dùng, ví dụ thật trong bài và mẫu dễ nhầm. Trong bài 読解, bấm vào
            mẫu ngữ pháp là mở thẳng tới đây.
          </p>
          <div className="grammar-list">
            {GRAMMAR_POINTS.map((g) => (
              <button key={g.id} className="grammar-item" onClick={() => openGrammar(g.id, null)}>
                <span className="grammar-item-pattern">{g.pattern}</span>
                <span className="grammar-item-meaning">{g.meaning}</span>
                <span className="lesson-item-go">Học →</span>
              </button>
            ))}
          </div>
        </section>

        <section className="track-card">
          <div className="track-head">
            <h2>Từ vựng</h2>
            <span className="stat">{VOCAB.length} từ</span>
          </div>
          <p className="track-desc">
            Từ vựng gặp trong các bài đọc hiểu, gom dần thành ngân hàng riêng.
            Trong bài đọc, từ có gạch chân là từ ở đây: chạm vào để xem nghĩa.
            Sau này mở rộng theo chủ đề, cấp độ và giáo trình.
          </p>
          <div className="vocab-grid">
            {VOCAB.map((v) => (
              <button key={v.id} className="vocab-chip" onClick={() => openVocab(v.id)}>
                <span className="vocab-chip-word">{v.word}</span>
                <span className="vocab-chip-reading">{v.reading}</span>
              </button>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
