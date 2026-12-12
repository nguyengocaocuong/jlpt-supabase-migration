// Mục Học — học tiếng Nhật theo bài học (không phải đề thi):
// 3 track Từ vựng / Ngữ pháp / 読解. 読解 đã có bài học thật (soạn từ
// đoạn văn đề thật + phương pháp ngắt câu 5 bước); Từ vựng và Ngữ pháp
// chờ chọn nguồn tư liệu nên tạm ghi "sắp có", không bịa nội dung.
// Nội dung bài học là file markdown tĩnh trong src/data/lessons/,
// render bằng marked (nội dung của mình, không có input người dùng).
import { useMemo, useState } from 'react';
import { marked } from 'marked';
import bai01 from '../data/lessons/dokkai-bai-01.md?raw';
import bai02 from '../data/lessons/dokkai-bai-02.md?raw';
import bai03 from '../data/lessons/dokkai-bai-03.md?raw';
import bai04 from '../data/lessons/dokkai-bai-04.md?raw';

const DOKKAI_LESSONS = [
  {
    id: 'dokkai-01',
    num: 1,
    title: 'Đọc ngắn, tìm ý tác giả muốn nói',
    sub: '問題8 短文 · đề 2015-12 · Q46 — tổng quan 7 dạng bài 読解 + cách ngắt câu 5 bước',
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
  const [openId, setOpenId] = useState(null);
  const lesson = DOKKAI_LESSONS.find((l) => l.id === openId) || null;
  const lessonHtml = useMemo(
    () => (lesson ? renderLesson(lesson.md) : ''),
    [lesson],
  );

  function openLesson(id) {
    setOpenId(id);
    window.scrollTo({ top: 0 });
  }

  if (lesson) {
    return (
      <>
        <header className="header small">
          <h1>Học — 読解 Bài {lesson.num}</h1>
          <button className="btn" onClick={() => setOpenId(null)}>← Danh sách bài học</button>
        </header>
        <main className="learn">
          <article
            className="lesson-body"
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

  return (
    <>
      <header className="header small">
        <h1>Học tiếng Nhật</h1>
        <button className="btn" onClick={onBack}>← Về trang chủ</button>
      </header>
      <main className="learn">
        <p className="subtitle">
          Học theo bài, không phải làm đề: lý thuyết cách làm từng dạng bài,
          phân tích ngắt câu để dịch, giải thích từng lựa chọn và bảng từ vựng kèm cách đọc.
        </p>

        <section className="track-card">
          <div className="track-head">
            <h2>読解 — Đọc hiểu</h2>
            <span className="stat">{DOKKAI_LESSONS.length} bài</span>
          </div>
          <p className="track-desc">
            Các dạng bài đọc hiểu N1 (問題7 điền từ, 問題8 ngắn, 問題9 vừa…):
            cách phân tích đoạn văn, ngắt câu theo 5 bước, điểm cần chú ý khi làm đề.
          </p>
          <div className="lesson-list">
            {DOKKAI_LESSONS.map((l) => (
              <button key={l.id} className="lesson-item" onClick={() => openLesson(l.id)}>
                <span className="lesson-num">{l.num}</span>
                <span className="lesson-item-text">
                  <strong>{l.title}</strong>
                  <span className="lesson-item-sub">{l.sub}</span>
                </span>
                <span className="lesson-item-go">Đọc →</span>
              </button>
            ))}
          </div>
        </section>

        <div className="track-grid">
          <section className="track-card soon">
            <div className="track-head">
              <h2>Từ vựng</h2>
              <span className="soon-badge">Sắp có</span>
            </div>
            <p className="track-desc">
              Học từ theo chủ đề và cụm hay gặp, kèm cách đọc và điểm dễ nhầm.
              Đang chờ chọn nguồn tư liệu để biên soạn.
            </p>
          </section>
          <section className="track-card soon">
            <div className="track-head">
              <h2>Ngữ pháp</h2>
              <span className="soon-badge">Sắp có</span>
            </div>
            <p className="track-desc">
              Mẫu ngữ pháp N1 theo nhóm ý nghĩa, cách dùng và mẫu dễ nhầm lẫn.
              Đang chờ chọn nguồn tư liệu để biên soạn.
            </p>
          </section>
        </div>
      </main>
    </>
  );
}
