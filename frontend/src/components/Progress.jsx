import Icon from './Icon.jsx';
import { realStreak, markCount, scores, examCountdown } from '../lib/activity.js';

// Tiến độ & điểm yếu đúng mockup. Số liệu seed, thay bằng dữ liệu
// thật từ attempts/srs_states khi có tiến độ người dùng.
function tracks() {
  const s = scores();
  const pct = (kind) => {
    const v = s[kind];
    return v && v.total ? Math.round((v.correct / v.total) * 100) : 0;
  };
  return [
    { name: 'Từ vựng', pct: pct('Từ vựng N1') || pct('Từ vựng N2') || pct('Từ vựng N3'), color: '#3e9bff', soft: '#e3f0ff' },
    { name: 'Ngữ pháp', pct: pct('Ngữ pháp N1') || pct('Ngữ pháp N2') || pct('Ngữ pháp N3'), color: '#ff5347', soft: '#ffe9e6' },
    { name: 'Kanji', pct: pct('Kanji N1') || pct('Kanji N2') || pct('Kanji N3'), color: '#ff8fb1', soft: '#ffeef4' },
    { name: 'Đọc hiểu', pct: 0, color: '#00b8a9', soft: '#e0f7f4' },
    { name: 'Nghe hiểu', pct: 0, color: '#7c5cff', soft: '#efe9ff' },
    { name: 'Kính ngữ', pct: 0, color: '#ffb020', soft: '#fff3d6' },
  ];
}
const WEAK = [
  { title: '〜わけだ / 〜はずだ', sub: 'Sai 4/5 · bài so sánh 12 phút', cta: 'Học ngay', soft: '#ffe9e6', color: '#ff5347' },
  { title: 'Đọc hiểu 問題9 中文', sub: 'Đúng 40% · Bài 3–4 読解', cta: 'Học ngay', soft: '#e0f7f4', color: '#00897b' },
  { title: 'Nghe hiểu 問題3 概要理解', sub: 'Chưa luyện tuần này', cta: 'Luyện', soft: '#efe9ff', color: '#7c5cff' },
];

export default function Progress({ setScreen }) {
  return (
    <main className="dash">
      <h1>Tiến độ &amp; điểm yếu</h1>
      <p className="subtitle">Bản đồ thành thạo theo điểm kiến thức, không chỉ theo bài đã xem.</p>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-num amber"><Icon name="flame" size={34} /> {realStreak()}</div>
          <p>ngày học liên tiếp</p>
        </div>
        <div className="stat-card"><div className="stat-num">{markCount()}</div><p>mục đang chờ ôn SRS</p></div>
        <div className="stat-card"><div className="stat-num">{Object.values(scores()).reduce((a, v) => a + v.sessions, 0)}</div><p>phiên luyện tập đã xong</p></div>
        <div className="stat-card"><div className="stat-num accent">{examCountdown().days}</div><p>ngày tới kỳ thi JLPT gần nhất</p></div>
      </div>

      <div className="progress-grid">
        <section className="dash-card">
          <h2 style={{ marginTop: 0 }}>Thành thạo theo track</h2>
          {tracks().map((t) => (
            <div key={t.name} className="mastery-row">
              <div className="mastery-head">
                <span className="tag" style={{ background: t.soft, color: t.color }}>{t.name}</span>
                <strong>{t.pct}%</strong>
              </div>
              <div className="progress"><span style={{ width: `${t.pct}%`, background: t.color }} /></div>
            </div>
          ))}
        </section>

        <section className="dash-card">
          <h2 style={{ marginTop: 0 }}>Điểm yếu cần bổ</h2>
          {WEAK.map((w) => (
            <div key={w.title} className="weak-row">
              <div>
                <strong>{w.title}</strong>
                <p>{w.sub}</p>
              </div>
              <button className="tag weak-cta" style={{ background: w.soft, color: w.color }}
                onClick={() => setScreen('catalog')}>{w.cta}</button>
            </div>
          ))}
          <p className="subtitle" style={{ marginTop: 16 }}>
            Báo cáo tuần gửi mỗi Chủ nhật: tiến độ, điểm yếu mới, mục sắp quên.
          </p>
        </section>
      </div>
    </main>
  );
}
