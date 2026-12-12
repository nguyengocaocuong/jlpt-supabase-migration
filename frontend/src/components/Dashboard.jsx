import { SEED } from '../lib/seed.js';

// Trang chủ: người mới thấy trạng thái bắt đầu thật (chưa có tiến
// độ bịa), người đã học thấy tiếp tục học + ôn đến hạn từ dữ liệu
// thật trên máy (đánh dấu chưa biết, cấp độ đã chọn khi onboarding).
function realState() {
  let marks = {};
  try { marks = JSON.parse(localStorage.getItem('mochi-review-marks-v1')) || {}; } catch { marks = {}; }
  return {
    due: Object.keys(marks).length,
    level: localStorage.getItem('mochi-level') || 'N2',
    goal: localStorage.getItem('mochi-goal') || 'Đỗ JLPT kỳ tới',
  };
}

export default function Dashboard({ setScreen }) {
  const r = realState();
  const fresh = r.due === 0;
  return (
    <main className="dash">
      <div className="dash-hero" style={{ background: 'linear-gradient(135deg, #fff3d6, #ffe9e6)', borderRadius: 24, padding: 22, border: '2px solid rgba(38,34,74,.06)' }}>
        <img className="dash-mascot" src="/assets/mascot-main.webp" alt="Mochi" />
        <div>
          <h1>{fresh ? `Chào bạn! Bắt đầu ${r.level} từ bài đầu tiên nhé` : 'Chào bạn! Hôm nay mình học tiếp nhé'}</h1>
          <p className="subtitle">
            Mục tiêu: {r.goal}
            {fresh
              ? ' · chưa có tiến độ nào, học bài đầu tiên để Mochi xếp lịch ôn cho bạn'
              : ` · ${r.due} mục bạn đã đánh dấu chưa biết đang chờ ôn`}
          </p>
        </div>
      </div>

      <div className="stat-strip">
        <div className="stat-chip" style={{ background: '#fff3d6' }}><div className="num">🔥 12</div><div>Ngày liên tục</div></div>
        <div className="stat-chip" style={{ background: '#e0f7f4' }}><div className="num">{r.due}</div><div>Mục chờ ôn</div></div>
        <div className="stat-chip" style={{ background: '#e3f0ff' }}><div className="num">{r.level}</div><div>Cấp đang học</div></div>
        <div className="stat-chip" style={{ background: '#efe9ff' }}><div className="num">142</div><div>Ngày tới kỳ thi</div></div>
      </div>
      <div className="dash-grid">
        <section className="dash-card continue">
          <span className="tag teal">{fresh ? 'Bài đầu tiên' : 'Tiếp tục học'}</span>
          <h2>{fresh ? `Từ vựng ${r.level} — cụm đầu tiên` : '読解 — Bài 5「二足歩行」'}</h2>
          <p className="subtitle">
            {fresh
              ? 'Học một cụm từ, làm bài kiểm tra ngắn, mục chưa biết tự vào lịch ôn SRS.'
              : '問題9 (3) · Q56–Q58 · khuôn nhiều lớp: từ khóa, ngắt câu, làm theo quy trình.'}
          </p>
          <div className="dash-actions">
            <button className="btn primary teal" onClick={() => setScreen(fresh ? 'catalog' : 'lessons')}>
              {fresh ? 'Học bài đầu tiên' : 'Tiếp tục học'}
            </button>
            <button className="btn" onClick={() => setScreen('learn')}>Xem lộ trình</button>
          </div>
        </section>

        <section className="dash-card due">
          <span className="tag coral">Ôn tập đến hạn</span>
          <div className="due-number">{r.due} mục</div>
          <p className="subtitle">
            {fresh
              ? 'Chưa có mục nào đến hạn. Đánh dấu từ chưa biết khi học, chúng sẽ xuất hiện ở đây.'
              : 'Các mục bạn đánh dấu chưa biết, ôn đúng lúc sắp quên.'}
          </p>
          <button className="btn primary" onClick={() => setScreen(fresh ? 'catalog' : 'srs')}>
            {fresh ? 'Mở danh sách từ vựng' : 'Ôn ngay'}
          </button>
        </section>
      </div>

      <h2 className="dash-section">Nhiệm vụ hôm nay</h2>
      <section className="mission-card" style={{ background: '#fff' }}>
        <div className="mission-row"><span>Học 1 cụm từ vựng {r.level} (10 từ)</span><button className="btn primary teal" onClick={() => setScreen('learn')}>Học ngay</button></div>
        <div className="mission-row"><span>Ôn {r.due} mục đến hạn SRS</span><button className="btn" onClick={() => setScreen('srs')}>Ôn tập</button></div>
        <div className="mission-row"><span>Làm 1 phần luyện đề bấm giờ</span><button className="btn" onClick={() => setScreen('exams')}>Luyện đề</button></div>
      </section>

      <h2 className="dash-section">Track của bạn</h2>
      <div className="track-grid">
        {SEED.tracks.map((t) => (
          <button key={t.name} className="track-card" onClick={() => setScreen('catalog')}>
            <span className="tag" style={{ background: t.soft, color: t.color }}>{t.name}</span>
            <p>{fresh ? 'Chưa bắt đầu' : t.sub}</p>
            <div className="progress"><span style={{ width: `${fresh ? 0 : t.progress}%`, background: t.color }} /></div>
          </button>
        ))}
      </div>

      {!fresh && (
        <section className="weakness">
          <img src="/assets/mascot-reading.webp" alt="" />
          <div>
            <h3>{SEED.weakness.title}</h3>
            <p>{SEED.weakness.sub}</p>
          </div>
          <button className="btn primary" onClick={() => setScreen('catalog')}>Học ngay</button>
        </section>
      )}
    </main>
  );
}
