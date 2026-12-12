import { SEED } from '../lib/seed.js';

// Trang chủ đúng mockup dashboard: chào + tiếp tục học + ôn đến hạn
// + track của bạn + điểm yếu tuần này. Số liệu seed, thay bằng dữ
// liệu thật khi có tiến độ người dùng.
export default function Dashboard({ setScreen }) {
  const s = SEED;
  return (
    <main className="dash">
      <div className="dash-hero">
        <img className="dash-mascot" src="/assets/mascot-main.webp" alt="Mochi" />
        <div>
          <h1>Chào {s.userName}! Hôm nay mình học tiếp nhé</h1>
          <p className="subtitle">
            Còn <strong className="accent-text">{s.daysToExam} ngày</strong> tới {s.examLabel}
            {' · '}{s.due.total} mục đến hạn ôn · bài đọc hiểu đang dở ở Bài 3
          </p>
        </div>
      </div>

      <div className="dash-grid">
        <section className="dash-card continue">
          <span className="tag teal">{s.continueLesson.tag}</span>
          <h2>{s.continueLesson.title}</h2>
          <p className="subtitle">{s.continueLesson.sub}</p>
          <div className="progress"><span style={{ width: `${s.continueLesson.progress}%`, background: '#00b8a9' }} /></div>
          <div className="dash-actions">
            <button className="btn primary teal" onClick={() => setScreen('learn')}>▶ Tiếp tục học</button>
            <button className="btn" onClick={() => setScreen('learn')}>Xem lộ trình</button>
          </div>
        </section>

        <section className="dash-card due">
          <span className="tag coral">Ôn tập đến hạn</span>
          <div className="due-number">{s.due.total} mục</div>
          <p className="subtitle">
            {s.due.vocab} từ vựng · {s.due.grammar} mẫu ngữ pháp · {s.due.wrong} câu sai
          </p>
          <button className="btn primary" onClick={() => setScreen('srs')}>
            ↻ Ôn ngay · khoảng {s.due.minutes} phút
          </button>
        </section>
      </div>

      <h2 className="dash-section">Track của bạn</h2>
      <div className="track-grid">
        {s.tracks.map((t) => (
          <button key={t.name} className="track-card" onClick={() => setScreen('catalog')}>
            <span className="tag" style={{ background: t.soft, color: t.color }}>{t.name}</span>
            <p>{t.sub}</p>
            <div className="progress"><span style={{ width: `${t.progress}%`, background: t.color }} /></div>
          </button>
        ))}
      </div>

      <section className="weakness">
        <img src="/assets/mascot-reading.webp" alt="" />
        <div>
          <h3>{s.weakness.title}</h3>
          <p>{s.weakness.sub}</p>
        </div>
        <button className="btn primary amber" onClick={() => setScreen('catalog')}>
          Học bài so sánh →
        </button>
      </section>
    </main>
  );
}
