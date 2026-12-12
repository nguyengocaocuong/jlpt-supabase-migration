import { useState } from 'react';
import { SEED_LISTS } from '../lib/seed.js';

// Chi tiết một mục học + so sánh dễ nhầm + chi tiết giáo trình +
// bài học theo bước + đọc hiểu chú thích.
const MARK_KEY = 'mochi-review-marks-v1';

export function ItemDetail({ item, tab, setScreen, onOpen }) {
  const [marks, setMarks] = useState(() => {
    try { return JSON.parse(localStorage.getItem(MARK_KEY)) || {}; } catch { return {}; }
  });
  const related = (SEED_LISTS[tab] || [])
    .filter((r) => r.slug !== item.slug && r.level_id === item.level_id).slice(0, 4);
  const isCompare = item.slug === 'wake-da' || item.slug === 'hazu-da';

  function toggle() {
    const next = { ...marks };
    if (next[item.slug]) delete next[item.slug]; else next[item.slug] = 'unknown';
    setMarks(next); localStorage.setItem(MARK_KEY, JSON.stringify(next));
  }

  if (tab === 'books') return <BookDetail item={item} setScreen={setScreen} />;

  return (
    <main className="dash" style={{ maxWidth: 980 }}>
      <button className="btn" onClick={() => setScreen('catalog')}>← Danh sách</button>
      <section className="dash-card detail-head">
        <div className="detail-word">
          {item.reading
            ? <ruby>{item.word || item.pattern}<rt>{item.reading}</rt></ruby>
            : (item.word || item.pattern)}
        </div>
        <p className="detail-meaning">{item.meaning_vi}</p>
        <div className="list-row">
          <span className="tag" style={{ background: '#e3f0ff', color: '#3e9bff' }}>
            {(item.level_id || '').replace('jlpt-', '').toUpperCase()}
          </span>
          {item.topic && <span className="tag teal">{item.topic}</span>}
        </div>
        {item.example && <p className="detail-example">{item.example}</p>}
        {item.explanation && <p>{item.explanation}</p>}
        <div className="list-row" style={{ marginTop: 18 }}>
          <button className="btn primary" onClick={() => setScreen('srs')}>Ôn trong SRS</button>
          <button className={`btn ${marks[item.slug] ? 'tab active' : ''}`} onClick={toggle}>
            {marks[item.slug] ? 'Đã đánh dấu ✓' : 'Đánh dấu chưa biết'}
          </button>
          <button className="btn" onClick={() => setScreen('lessons')}>Mở bài học liên quan</button>
        </div>
      </section>

      {isCompare && (
        <section className="dash-card" style={{ marginTop: 20 }}>
          <h2 style={{ marginTop: 0 }}>So sánh dễ nhầm: 〜わけだ / 〜はずだ</h2>
          <div className="compare-grid">
            <div className="compare-col coral-soft">
              <strong>〜わけだ</strong>
              <p>Thấy thực tế rồi rút kết luận. “Thảo nào, hóa ra là…”</p>
              <p className="jp">窓が開いている。誰か入ったわけだ。</p>
              <p>Cửa sổ đang mở. Hóa ra có ai đã vào.</p>
            </div>
            <div className="compare-col blue-soft">
              <strong>〜はずだ</strong>
              <p>Kỳ vọng theo logic, chưa kiểm chứng. “Chắc là, đáng lẽ…”</p>
              <p className="jp">彼はもう着いたはずだ。</p>
              <p>Anh ấy chắc đã đến rồi (theo lịch).</p>
            </div>
          </div>
          <p><strong>Mẹo:</strong> có bằng chứng trước mắt → わけだ; suy luận từ điều kiện → はずだ.</p>
        </section>
      )}

      {!!related.length && (
        <section className="dash-card" style={{ marginTop: 20 }}>
          <h2 style={{ marginTop: 0 }}>Học tiếp cùng cấp độ</h2>
          <div className="list-row">
            {related.map((r) => (
              <button key={r.slug} className="level-chip" onClick={() => onOpen(r, tab)}>
                {r.word || r.pattern} · {r.meaning_vi}
              </button>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

const BOOK_LESSONS = {
  'minna-2': Array.from({ length: 10 }, (_, i) => ({
    n: 26 + i,
    title: ['〜んです', '可能形', '〜ながら', '〜し', '〜てしまう・〜ておく',
      '意向形', '命令形・禁止形', '〜とおりに', '〜ば', '受身形'][i],
    done: i < 4, current: i === 4,
  })),
};

export function BookDetail({ item, setScreen }) {
  const lessons = BOOK_LESSONS[item.slug]
    || Array.from({ length: 8 }, (_, i) => ({ n: i + 1, title: `Bài ${i + 1}`, done: i < 2, current: i === 2 }));
  const [playing, setPlaying] = useState(null);
  if (playing) return <LessonPlayer lesson={playing} book={item} back={() => setPlaying(null)} setScreen={setScreen} />;
  return (
    <main className="dash" style={{ maxWidth: 980 }}>
      <button className="btn" onClick={() => setScreen('catalog')}>← Giáo trình</button>
      <h1>{item.word}</h1>
      <p className="subtitle">{item.meaning_vi} · {item.example} · tiến độ dùng chung với học theo cấp độ</p>
      <div className="catalog-table">
        {lessons.map((l) => (
          <div key={l.n} className="catalog-row" style={{ gridTemplateColumns: '70px 1fr auto auto' }}>
            <strong>Bài {l.n}</strong>
            <div>{l.title}</div>
            <span className={`tag ${l.done ? 'teal' : l.current ? 'coral' : ''}`}
              style={l.done || l.current ? {} : { background: '#f1ead9', color: '#8a7a52' }}>
              {l.done ? 'Đã xong' : l.current ? 'Đang học' : 'Chưa học'}
            </span>
            <button className="btn primary" onClick={() => setPlaying(l)}>
              {l.done ? 'Ôn lại' : 'Học'}
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}

const STEPS = ['Mục tiêu', 'Học mới', 'Luyện tập', 'Kiểm tra', 'Tổng kết'];

export function LessonPlayer({ lesson, book, back, setScreen }) {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState(null);
  return (
    <main className="dash" style={{ maxWidth: 920 }}>
      <button className="btn" onClick={back}>← {book.word}</button>
      <h1>Bài {lesson.n}: {lesson.title}</h1>
      <div className="list-row">
        {STEPS.map((s, i) => (
          <button key={s} className={`level-chip ${step === i ? 'current' : ''}`}
            onClick={() => setStep(i)}>{i + 1}. {s}</button>
        ))}
      </div>
      <div className="progress" style={{ margin: '18px 0' }}>
        <span style={{ width: `${((step + 1) / STEPS.length) * 100}%`, background: '#00b8a9' }} />
      </div>
      <section className="dash-card">
        {step === 0 && <>
          <h2 style={{ marginTop: 0 }}>Mục tiêu bài học</h2>
          <p>Sau bài này bạn dùng được <strong>{lesson.title}</strong> trong câu thật,
            phân biệt với mẫu dễ nhầm và trả lời đúng câu dạng đề thi.</p>
        </>}
        {step === 1 && <>
          <h2 style={{ marginTop: 0 }}>Học mới</h2>
          <p className="jp" style={{ fontSize: 22 }}>宿題を忘れてしまいました。</p>
          <p>Em lỡ quên bài tập rồi. <strong>〜てしまう</strong> mang sắc thái tiếc nuối khi lỡ làm điều không mong muốn.</p>
          <p className="jp" style={{ fontSize: 22 }}>旅行の前に、ホテルを予約しておきます。</p>
          <p>Trước chuyến đi, tôi đặt sẵn khách sạn. <strong>〜ておく</strong> là làm sẵn để chuẩn bị.</p>
        </>}
        {step === 2 && <>
          <h2 style={{ marginTop: 0 }}>Luyện tập</h2>
          <p className="jp" style={{ fontSize: 22 }}>財布を落として＿＿。</p>
          <div className="srs-options" style={{ justifyContent: 'flex-start' }}>
            {['しまいました', 'おきました', 'みました', 'いきました'].map((op, i) => (
              <button key={op} className={`srs-option ${picked === i ? (i === 0 ? 'correct' : 'wrong') : ''}`}
                onClick={() => setPicked(i)}>{op}</button>
            ))}
          </div>
          {picked !== null && <p>{picked === 0
            ? 'Chính xác! Lỡ đánh rơi ví, sắc thái tiếc nuối → 〜てしまう.'
            : 'Chưa đúng. Đánh rơi ví là điều không mong muốn, dùng 〜てしまう.'}</p>}
        </>}
        {step === 3 && <>
          <h2 style={{ marginTop: 0 }}>Kiểm tra chốt</h2>
          <p>Đạt từ 80% để mở bài tiếp theo. Sai câu nào, mục đó tự vào lịch ôn SRS.</p>
          <button className="btn primary" onClick={() => setScreen('exams')}>Làm câu dạng đề thi</button>
        </>}
        {step === 4 && <>
          <h2 style={{ marginTop: 0 }}>Tổng kết</h2>
          <p>Bạn đã học <strong>{lesson.title}</strong>. Các mục mới đã vào lịch ôn SRS,
            ngày mai Mochi nhắc ôn lại đúng lúc sắp quên.</p>
          <button className="btn primary" onClick={() => setScreen('srs')}>Ôn ngay</button>
        </>}
      </section>
      <div className="list-row" style={{ marginTop: 18, justifyContent: 'space-between' }}>
        <button className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>← Bước trước</button>
        <button className="btn primary" disabled={step === STEPS.length - 1}
          onClick={() => setStep(step + 1)}>Bước tiếp →</button>
      </div>
    </main>
  );
}

const ANNOTATED = [
  { jp: '勝負を諦めてはいけない。', vi: 'Không được từ bỏ trận đấu.',
    words: [['勝負', 'しょうぶ', 'trận đấu, thắng thua'], ['諦める', 'あきらめる', 'từ bỏ']] },
  { jp: '負ける理由はいつも自分の中にある。', vi: 'Lý do thua cuộc luôn nằm trong chính mình.',
    words: [['理由', 'りゆう', 'lý do'], ['自分', 'じぶん', 'bản thân']] },
];

export function ReadingAnnotated({ setScreen }) {
  const [open, setOpen] = useState(null);
  return (
    <main className="dash" style={{ maxWidth: 920 }}>
      <button className="btn" onClick={() => setScreen('lessons')}>← Bài đọc hiểu</button>
      <h1>Đọc hiểu chú thích</h1>
      <p className="subtitle">Chạm từ gạch chân để xem nghĩa, dịch từng đoạn, rồi mới làm câu hỏi.</p>
      {ANNOTATED.map((p, i) => (
        <section key={p.jp} className="dash-card" style={{ marginTop: 18 }}>
          <p className="jp" style={{ fontSize: 24, lineHeight: 1.9 }}>
            {p.jp.split('').length && p.words.reduce((acc, [w, r, m]) => acc, null)}
            {p.jp}
          </p>
          <div className="list-row">
            {p.words.map(([w, r, m]) => (
              <button key={w} className="annotated-word"
                onClick={() => setOpen(open === w ? null : w)}>{w}</button>
            ))}
          </div>
          {p.words.filter(([w]) => open === w).map(([w, r, m]) => (
            <p key={w} className="catalog-detail" style={{ borderRadius: 14, marginTop: 12 }}>
              <strong>{w}</strong> ({r}) — {m}
              {' '}<button className="tag teal weak-cta">Đánh dấu học lại</button>
            </p>
          ))}
          <p style={{ color: 'var(--ink-2)' }}>{p.vi}</p>
          {i === ANNOTATED.length - 1 && (
            <button className="btn primary" onClick={() => setScreen('lessons')}>
              Làm câu hỏi của bài này
            </button>
          )}
        </section>
      ))}
    </main>
  );
}
