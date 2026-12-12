import { useState } from 'react';
import { SEED, SEED_CARDS, SEED_LISTS } from '../lib/seed.js';

// Landing, onboarding và các màn phụ: flashcards, sổ ôn tập, điểm
// yếu, lộ trình, thành tích, thông báo, thư viện, hồ sơ, trợ giúp.
export function Landing({ setScreen }) {
  return (
    <main className="landing">
      <header className="landing-head">
        <span className="side-logo"><img src="/assets/mascot-main.webp" alt="" className="logo-img" /><strong>Mochi.</strong></span>
        <span className="list-row">
          <button className="btn" onClick={() => setScreen('pricing')}>Gói cước</button>
          <button className="btn primary" onClick={() => setScreen('auth')}>Đăng nhập</button>
        </span>
      </header>
      <section className="landing-hero">
        <div>
          <span className="tag coral">Cho người Việt học tiếng Nhật</span>
          <h1>Làm đề, hiểu vì sao sai, sửa đúng điểm yếu.</h1>
          <p>Giải thích từng phương án sai bằng tiếng Việt, bài học đúng chỗ yếu,
            ôn SRS đúng lúc sắp quên. JLPT N5–N1, BJT, tôn kính ngữ và kaiwa
            trong một hệ thống, không quảng cáo.</p>
          <div className="list-row">
            <button className="btn primary big" onClick={() => setScreen('onboarding')}>Bắt đầu miễn phí</button>
            <button className="btn big" onClick={() => setScreen('exams')}>Thử luyện đề</button>
          </div>
        </div>
        <img src="/assets/hero-learners.webp" alt="" className="landing-img" />
      </section>
      <section className="plan-grid">
        {[
          ['Giải thích từng lựa chọn sai', 'Không chỉ biết đáp án, bạn hiểu vì sao ba lựa chọn còn lại sai.'],
          ['Sai ở đâu, học ở đó', 'Mỗi câu sai thành điểm yếu, điểm yếu thành bài học, bài học vào lịch ôn.'],
          ['Nhiều đường, một tiến độ', 'Theo cấp độ, chủ đề, giáo trình hay lẫn lộn đều dùng chung một kho tri thức.'],
        ].map(([h, p]) => (
          <div key={h} className="dash-card"><h2>{h}</h2><p>{p}</p></div>
        ))}
      </section>
    </main>
  );
}

export function Onboarding({ setScreen }) {
  const [level, setLevel] = useState('N2');
  const [goal, setGoal] = useState('Đỗ JLPT kỳ tới');
  return (
    <main className="dash" style={{ maxWidth: 820 }}>
      <img src="/assets/mascot-main.webp" alt="" style={{ width: 110, borderRadius: '50%' }} />
      <h1>Mochi chào bạn! Bạn đang ở đâu?</h1>
      <p className="subtitle">Chọn cấp độ và mục tiêu, lộ trình sẽ xếp bài đúng chỗ bạn cần.</p>
      <h2>Cấp độ hiện tại</h2>
      <div className="list-row">
        {['N5', 'N4', 'N3', 'N2', 'N1', 'BJT', 'Kính ngữ', 'Kaiwa'].map((lv) => (
          <button key={lv} className={`level-chip ${level === lv ? 'current' : ''}`}
            onClick={() => setLevel(lv)}>{lv}</button>
        ))}
      </div>
      <h2>Mục tiêu</h2>
      <div className="list-row">
        {['Đỗ JLPT kỳ tới', 'Dùng trong công việc', 'Hội thoại hằng ngày', 'Đọc hiểu sâu'].map((g) => (
          <button key={g} className={`level-chip ${goal === g ? 'current' : ''}`}
            onClick={() => setGoal(g)}>{g}</button>
        ))}
      </div>
      <button className="btn primary big" style={{ marginTop: 26 }}
        onClick={() => {
          localStorage.setItem('mochi-onboarded', '1');
          localStorage.setItem('mochi-level', level);
          localStorage.setItem('mochi-goal', goal);
          setScreen('home');
        }}>Vào học {level} · {goal}</button>
    </main>
  );
}

export function Flashcards({ setScreen }) {
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const card = SEED_CARDS[i % SEED_CARDS.length];
  return (
    <main className="dash" style={{ maxWidth: 820, textAlign: 'center' }}>
      <h1>Flashcards</h1>
      <p className="subtitle">Chạm thẻ để lật xem nghĩa và giải thích.</p>
      <section className="dash-card srs-card" onClick={() => setFlip(!flip)} style={{ cursor: 'pointer' }}>
        <span className="tag coral">{card.type}</span>
        <div className="srs-front">{flip ? (card.options ? card.options[card.answer] : card.answerText) : card.front}</div>
        <p className="srs-sub">{flip ? card.explain : card.sub}</p>
      </section>
      <div className="list-row" style={{ justifyContent: 'center', marginTop: 18 }}>
        <button className="btn" onClick={() => { setI(i + 1); setFlip(false); }}>Thẻ tiếp</button>
        <button className="btn primary" onClick={() => setScreen('srs')}>Ôn SRS đến hạn</button>
      </div>
    </main>
  );
}

export function ReviewBook({ setScreen }) {
  let marks = {};
  try { marks = JSON.parse(localStorage.getItem('mochi-review-marks-v1')) || {}; } catch { marks = {}; }
  const all = [...SEED_LISTS.vocabulary, ...SEED_LISTS.grammar];
  const rows = all.filter((r) => marks[r.slug]);
  return (
    <main className="dash" style={{ maxWidth: 980 }}>
      <h1>Sổ ôn tập</h1>
      <p className="subtitle">Mục bạn đánh dấu chưa biết và câu làm sai, giữ qua các lần mở web.</p>
      {rows.length ? (
        <div className="catalog-table">
          {rows.map((r) => (
            <div key={r.slug} className="catalog-row" style={{ gridTemplateColumns: '220px 1fr auto' }}>
              <div className="catalog-word">{r.word || r.pattern}</div>
              <div>{r.meaning_vi}</div>
              <button className="btn primary" onClick={() => setScreen('srs')}>Ôn ngay</button>
            </div>
          ))}
        </div>
      ) : (
        <section className="dash-card" style={{ textAlign: 'center' }}>
          <img src="/assets/mascot-reading.webp" alt="" style={{ width: 140, borderRadius: 24 }} />
          <h2>Sổ đang trống</h2>
          <p>Đánh dấu mục chưa biết trong danh sách, chúng sẽ nằm ở đây chờ bạn ôn.</p>
          <button className="btn primary" onClick={() => setScreen('catalog')}>Mở danh sách học</button>
        </section>
      )}
    </main>
  );
}

export function Simple({ kind, setScreen, user }) {
  const PAGES = {
    weakness: ['Điểm yếu của bạn', '〜わけだ / 〜はずだ sai 4/5, đọc hiểu 問題9 đúng 40%. Học bài so sánh rồi luyện 12 câu là gỡ được.', 'catalog', 'Học bài so sánh'],
    roadmap: ['Lộ trình tới kỳ thi', `Còn ${SEED.daysToExam} ngày. Mỗi ngày 23 mục ôn, 1 bài học mới, cuối tuần 1 đề mô phỏng.`, 'learn', 'Xem track học'],
    achievements: ['Thành tích', `Chuỗi ${SEED.streak} ngày, 1.284 từ đã vững, 186 mẫu ngữ pháp. Huy hiệu tiếp theo: 30 ngày liên tiếp.`, 'progress', 'Xem tiến độ'],
    notifications: ['Thông báo', '23 mục đến hạn ôn hôm nay. Báo cáo tuần gửi mỗi Chủ nhật.', 'srs', 'Ôn ngay'],
    library: ['Thư viện của bạn', 'Giáo trình đang học, bài đọc đã lưu và sổ ôn tập ở một chỗ.', 'catalog', 'Mở danh mục'],
    help: ['Trợ giúp', 'Học theo cấp độ, chủ đề hoặc giáo trình đều dùng chung tiến độ. Đánh dấu chưa biết để mục vào lịch ôn SRS. Gặp đáp án tranh cãi, web gắn cờ ⚠️ thay vì giấu.', 'learn', 'Bắt đầu học'],
    profile: ['Hồ sơ', user ? `${user.email} · gói Free · mục tiêu JLPT N1` : 'Chưa đăng nhập. Đăng nhập để đồng bộ tiến độ.', 'settings', 'Mở cài đặt'],
  };
  const [title, body, target, cta] = PAGES[kind] || PAGES.help;
  return (
    <main className="dash" style={{ maxWidth: 820 }}>
      <h1>{title}</h1>
      <section className="dash-card">
        <p style={{ fontSize: 18, lineHeight: 1.7 }}>{body}</p>
        <button className="btn primary" onClick={() => setScreen(target)}>{cta}</button>
      </section>
    </main>
  );
}
