import { useState } from 'react';
import { SEED } from '../lib/seed.js';
import Icon from './Icon.jsx';

// Màn Học đúng mockup: chọn chương trình, danh sách đầy đủ, cấp độ,
// trục học (cấp độ/chủ đề/giáo trình/lẫn lộn), track theo kỹ năng.
const AXES = ['Theo cấp độ', 'Theo chủ đề', 'Theo giáo trình', 'Học lẫn lộn'];

export default function LearnHome({ setScreen, openLessons }) {
  const [program, setProgram] = useState('jlpt');
  const [axis, setAxis] = useState(AXES[0]);
  const s = SEED;

  return (
    <main className="dash">
      <h1>Học gì, ở đâu — chọn chương trình của bạn</h1>
      <p className="subtitle">
        Bốn chương trình dùng chung một kho tri thức và tiến độ: học theo cấp độ,
        theo chủ đề hay theo giáo trình đều không phải học lại từ đầu.
      </p>

      <div className="program-grid">
        {s.programs.map((p) => (
          <button key={p.slug}
            className={`program-card ${program === p.slug ? 'selected' : ''}`}
            style={program === p.slug ? { borderColor: p.color } : undefined}
            onClick={() => setProgram(p.slug)}>
            <div className="p-icon" style={{ background: p.soft, color: p.color }}><Icon name={p.icon} size={25} /></div>
            <h3>{p.name}</h3>
            <p>{p.desc}</p>
          </button>
        ))}
      </div>

      <div className="list-row">
        <strong>Danh sách đầy đủ:</strong>
        {s.lists.map((l) => (
          <button key={l.label} className="list-pill" style={{ background: l.color }}
            onClick={() => setScreen('catalog')}>{l.label}</button>
        ))}
      </div>

      <div className="list-row">
        <strong>Cấp độ:</strong>
        {s.levels.map((lv) => (
          <span key={lv.code} className={`level-chip ${lv.current ? 'current' : ''}`}>
            {lv.code}{lv.current ? ' · đang học' : ` · ${lv.pct}%`}
          </span>
        ))}
      </div>

      <div className="axis-tabs">
        {AXES.map((a) => (
          <button key={a} className={`axis-tab ${axis === a ? 'active' : ''}`}
            onClick={() => setAxis(a)}>{a}</button>
        ))}
      </div>

      <div className="track-grid five">
        {s.learnTracks.map((t) => (
          <button key={t.name} className="track-card" onClick={openLessons}>
            <span className="tag" style={{ background: t.soft, color: t.color }}>{t.name}</span>
            <div className="track-lessons">{t.lessons} bài</div>
            <p>{t.sub}</p>
            <div className="progress"><span style={{ width: `${t.progress}%`, background: t.color }} /></div>
          </button>
        ))}
      </div>

      <section className="dash-card continue" style={{ marginTop: 22 }}>
        <div className="dash-actions" style={{ justifyContent: 'space-between', marginTop: 0 }}>
          <h2 style={{ margin: 0 }}>Đang học: Từ vựng N2 — Chủ đề Công việc</h2>
          <span>
            <span className="tag" style={{ background: '#e3f0ff', color: '#3e9bff' }}>Chương 2 · Họp hành</span>{' '}
            <span className="tag" style={{ background: '#fff3d6', color: '#b97d00' }}>Bài 7/12</span>
          </span>
        </div>
        <p className="subtitle">議事録 · 折り返し · 対応 · 承認 — học theo cụm cố định, chạm từ xem nghĩa, đánh dấu chưa biết vào SRS.</p>
        <button className="btn primary teal" onClick={openLessons}>Vào bài học</button>
      </section>
    </main>
  );
}
