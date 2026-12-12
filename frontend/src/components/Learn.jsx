// Mục Học — học tiếng Nhật theo bài học (không phải đề thi):
// 3 track Từ vựng / Ngữ pháp / 読解. Bài 読解 dạy nhiều lớp: đọc đề trước
// + định vị đoạn liên quan, từ khóa quyết định ý, ngắt câu 5 bước để dịch,
// từ vựng + ngữ pháp trong câu, làm câu hỏi theo quy trình loại trừ bằng
// chứng cứ. Mẫu ngữ pháp trong bài link tới bài học ngữ pháp tương ứng
// (markdown [〜mẫu](#grammar/<id>), dữ liệu ở src/data/grammar.js).
// Nội dung bài học là file markdown tĩnh trong src/data/lessons/,
// render bằng marked (nội dung của mình, không có input người dùng).
import { useMemo, useState } from 'react';
import { marked } from 'marked';
import { GRAMMAR_POINTS, getGrammarPoint } from '../data/grammar.js';
import bai01 from '../data/lessons/dokkai-bai-01.md?raw';
import bai02 from '../data/lessons/dokkai-bai-02.md?raw';
import bai03 from '../data/lessons/dokkai-bai-03.md?raw';
import bai04 from '../data/lessons/dokkai-bai-04.md?raw';

const DOKKAI_LESSONS = [
  {
    id: 'dokkai-01',
    num: 1,
    title: 'Đọc ngắn, tìm ý tác giả muốn nói',
    sub: '問題8 短文 · đề 2015-12 · Q46 — đọc đề trước, từ khóa, ngắt câu 5 bước, ngữ pháp bấm mở được',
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
];

function renderLesson(md) {
  const html = marked.parse(md);
  // Bọc bảng trong khung cuộn ngang để mobile không vỡ layout.
  return html
    .replace(/<table>/g, '<div class="table-wrap"><table>')
    .replace(/<\/table>/g, '</table></div>');
}

export default function Learn({ onBack }) {
  const [openLessonId, setOpenLessonId] = useState(null);
  const [openGrammarId, setOpenGrammarId] = useState(null);
  // Quay lại từ bài ngữ pháp: về bài đọc hiểu đang đọc, hoặc về mục Học.
  const [grammarReturnLessonId, setGrammarReturnLessonId] = useState(null);

  const lesson = DOKKAI_LESSONS.find((l) => l.id === openLessonId) || null;
  const grammar = openGrammarId ? getGrammarPoint(openGrammarId) : null;
  const lessonHtml = useMemo(
    () => (lesson ? renderLesson(lesson.md) : ''),
    [lesson],
  );

  function openLesson(id) {
    setOpenGrammarId(null);
    setOpenLessonId(id);
    window.scrollTo({ top: 0 });
  }

  function openGrammar(id, fromLessonId) {
    setGrammarReturnLessonId(fromLessonId || null);
    setOpenGrammarId(id);
    window.scrollTo({ top: 0 });
  }

  // Bấm link ngữ pháp trong thân bài học: [〜mẫu](#grammar/<id>)
  function onLessonBodyClick(e) {
    const a = e.target.closest('a[href^="#grammar/"]');
    if (!a) return;
    e.preventDefault();
    const id = a.getAttribute('href').replace('#grammar/', '');
    if (getGrammarPoint(id)) openGrammar(id, openLessonId);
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
      </>
    );
  }

  // ---------- Trang mục Học ----------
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
        </p>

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

        <section className="track-card soon">
          <div className="track-head">
            <h2>Từ vựng</h2>
            <span className="soon-badge">Sắp có</span>
          </div>
          <p className="track-desc">
            Học từ theo chủ đề và cụm hay gặp, kèm cách đọc và điểm dễ nhầm.
            Hiện tại từ vựng nằm trong bảng ở cuối mỗi bài 読解; track riêng đang
            chờ chọn nguồn tư liệu để biên soạn.
          </p>
        </section>
      </main>
    </>
  );
}
