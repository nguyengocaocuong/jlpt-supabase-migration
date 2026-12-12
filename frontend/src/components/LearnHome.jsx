import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';
import { loadVocab, loadGrammar, loadKanji, loadReading, loadBjt, loadKaiwa } from '../lib/crawled.js';

// Màn Học phân cấp rõ ràng:
// Chương trình -> Cấp độ -> Học hay Thi -> (Học: theo kỹ năng /
// theo giáo trình / lẫn lộn) -> danh sách/bài học đúng cấp đã chọn.
// Cấp mặc định lấy từ lựa chọn onboarding của người dùng, không
// cố định N2.
const PROGRAMS = [
  { slug: 'jlpt', name: 'JLPT', icon: 'medal', color: '#ff5347', soft: '#ffe9e6', desc: 'N5 → N1 · học theo cấp độ rồi luyện đề' },
  { slug: 'bjt', name: 'BJT', icon: 'briefcase', color: '#7c5cff', soft: '#efe9ff', desc: 'Tiếng Nhật thương mại J5 → J1+' },
  { slug: 'keigo', name: 'Tôn kính ngữ', icon: 'bow', color: '#b97d00', soft: '#fff3d6', desc: '尊敬語 · 謙譲語 · 丁寧語 theo tình huống' },
  { slug: 'kaiwa', name: 'Kaiwa', icon: 'bulb', color: '#00897b', soft: '#e0f7f4', desc: 'Hội thoại đời thường theo tình huống' },
];
const JLPT_LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'];
const SKILLS = [
  { key: 'vocabulary', name: 'Từ vựng', color: '#3e9bff', soft: '#e3f0ff', desc: 'Từ + cách đọc + nghĩa + ví dụ, đánh dấu chưa biết vào SRS' },
  { key: 'grammar', name: 'Ngữ pháp', color: '#ff5347', soft: '#ffe9e6', desc: 'Mẫu + cách dùng + ví dụ + điểm dễ nhầm' },
  { key: 'kanji', name: 'Kanji', color: '#ff8fb1', soft: '#ffeef4', desc: 'On/kun, số nét, nghĩa, học qua từ ghép' },
  { key: 'reading', name: 'Đọc hiểu', color: '#00b8a9', soft: '#e0f7f4', desc: 'Bài đọc + bài học 読解 ngắt câu 5 bước' },
  { key: 'lessons', name: 'Bài học 読解', color: '#7c5cff', soft: '#efe9ff', desc: '5 bài học nhiều lớp: từ khóa, ngắt câu, làm theo quy trình' },
];
const BOOKS = [
  { name: 'みんなの日本語 I', range: 'N5 · Bài 1–25' },
  { name: 'みんなの日本語 II', range: 'N4 · Bài 26–50' },
  { name: 'できる日本語', range: 'N5–N3 · theo tình huống' },
  { name: 'まるごと', range: 'N5–N3 · giao tiếp' },
  { name: '新完全マスター', range: 'N3–N1 · luyện thi chuyên sâu' },
  { name: '日本語総まとめ', range: 'N3–N1 · tổng ôn theo tuần' },
];

export default function LearnHome({ setScreen, openLessons, openCatalog, openExams, openProgram, openStudy }) {
  const [program, setProgram] = useState('jlpt');
  const [level, setLevel] = useState(() => localStorage.getItem('mochi-level') || 'N3');
  const [mode, setMode] = useState('hoc'); // hoc | thi
  const [path, setPath] = useState('kynang'); // kynang | giaotrinh | lon
  const [counts, setCounts] = useState({});

  useEffect(() => {
    let alive = true;
    Promise.all([loadVocab(), loadGrammar(), loadKanji(), loadReading(), loadBjt(), loadKaiwa()])
      .then(([v, g, k, r, b, kw]) => {
        if (!alive) return;
        const byLevel = (arr) => arr.filter((x) => x.level === level).length;
        setCounts({
          vocabulary: byLevel(v), grammar: byLevel(g), kanji: byLevel(k),
          reading: byLevel(r), bjt: b.length, kaiwa: kw.length,
        });
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [level]);

  function chooseProgram(slug) {
    if (slug === 'jlpt') { setProgram('jlpt'); return; }
    openProgram && openProgram(slug);
  }

  return (
    <main className="dash">
      <h1>Học tiếng Nhật</h1>
      <p className="subtitle">Đi theo từng tầng: chọn chương trình, chọn cấp độ, rồi học hoặc luyện đề. Mọi lựa chọn dưới đây đi theo đúng cấp bạn đã chọn.</p>

      <h2 className="dash-section">1 · Chương trình</h2>
      <div className="program-grid">
        {PROGRAMS.map((p) => (
          <button key={p.slug}
            className={`program-card ${program === p.slug ? 'selected' : ''}`}
            style={program === p.slug ? { borderColor: p.color } : undefined}
            onClick={() => chooseProgram(p.slug)}>
            <div className="p-icon" style={{ background: p.soft, color: p.color }}><Icon name={p.icon} size={25} /></div>
            <h3>{p.name}</h3>
            <p>{p.desc}</p>
          </button>
        ))}
      </div>

      <h2 className="dash-section">2 · Cấp độ JLPT</h2>
      <div className="list-row">
        {JLPT_LEVELS.map((lv) => (
          <button key={lv} className={`level-chip ${level === lv ? 'current' : ''}`}
            onClick={() => { setLevel(lv); localStorage.setItem('mochi-level', lv); }}>
            {lv}{lv === level ? ' · đang chọn' : ''}
          </button>
        ))}
      </div>

      <h2 className="dash-section">3 · Học hay luyện đề {level}?</h2>
      <div className="program-grid">
        <button className={`program-card ${mode === 'hoc' ? 'selected' : ''}`}
          style={mode === 'hoc' ? { borderColor: '#00b8a9' } : undefined}
          onClick={() => setMode('hoc')}>
          <h3>Học {level}</h3>
          <p>Học kiến thức theo kỹ năng hoặc theo giáo trình, mục chưa biết tự vào lịch ôn.</p>
        </button>
        <button className={`program-card ${mode === 'thi' ? 'selected' : ''}`}
          style={mode === 'thi' ? { borderColor: '#ff5347' } : undefined}
          onClick={() => setMode('thi')}>
          <h3>Luyện đề {level}</h3>
          <p>Làm đề bấm giờ, chấm điểm, xem giải thích từng câu, câu sai vào Sổ ôn tập.</p>
        </button>
      </div>

      {mode === 'thi' && (
        <section className="dash-card continue" style={{ marginTop: 18 }}>
          <h2>Đề {level} sẵn sàng</h2>
          <p className="subtitle">
            {level === 'N1' || level === 'N2'
              ? `Kho đề ${level} có 30 kỳ, làm cả đề, từng phần hoặc từng 問題, có giải thích tiếng Việt.`
              : `Kho đề hiện có N1 và N2; đề ${level} đang bổ sung. Trong lúc chờ, học kiến thức ${level} ở mục Học.`}
          </p>
          <button className="btn primary" onClick={() => openExams && openExams(level)}>
            Vào luyện đề {level}
          </button>
        </section>
      )}

      {mode === 'hoc' && (
        <>
          <h2 className="dash-section">4 · Học {level} theo đường nào?</h2>
          <div className="axis-tabs">
            {[['kynang', 'Theo kỹ năng'], ['giaotrinh', 'Theo giáo trình'], ['lon', 'Học lẫn lộn']].map(([k, label]) => (
              <button key={k} className={`axis-tab ${path === k ? 'active' : ''}`} onClick={() => setPath(k)}>{label}</button>
            ))}
          </div>

          {path === 'kynang' && (
            <>
            <div className="path-wrap">
              {SKILLS.map((sk, i) => (
                <button key={sk.key} className={`path-node ${i % 2 ? 'offset-r' : 'offset-l'}`}
                  onClick={() => (sk.key === 'lessons' ? openLessons() : sk.key === 'reading' ? openCatalog('reading', level) : openStudy(sk.key, level))}>
                  <span className="node-dot" style={{ background: sk.color }}>{i + 1}</span>
                  <span className="node-card">
                    <h3>{sk.name} {level} · {counts[sk.key] ?? '…'} mục</h3>
                    <p>{sk.desc}</p>
                  </span>
                  {i === 0 && <img className="node-mascot" src="/assets/mascot-main.webp" alt="" />}
                </button>
              ))}
            </div>
            <div className="track-grid five">
              {SKILLS.map((sk) => (
                <button key={sk.key} className="track-card"
                  onClick={() => (sk.key === 'lessons' ? openLessons() : sk.key === 'reading' ? openCatalog('reading', level) : openStudy(sk.key, level))}>
                  <span className="tag" style={{ background: sk.soft, color: sk.color }}>{sk.name} {level}</span>
                  <div className="track-lessons">{counts[sk.key] ?? '…'} mục</div>
                  <p>{sk.desc}</p>
                </button>
              ))}
            </div>
            </>
          )}

          {path === 'kynang' && (
            <button className="btn" style={{ marginTop: 6 }} onClick={() => setScreen('kanji-grid')}>
              Xem bản đồ 2.136 kanji tô màu theo thành thạo
            </button>
          )}

          {path === 'giaotrinh' && (
            <div className="track-grid">
              {BOOKS.map((b) => (
                <button key={b.name} className="track-card" onClick={() => openCatalog('books', level)}>
                  <span className="tag" style={{ background: '#fff3d6', color: '#b97d00' }}>{b.name}</span>
                  <p>{b.range}</p>
                  <p className="subtitle">Học theo giáo trình dùng chung tiến độ với học theo cấp độ, không học lại từ đầu.</p>
                </button>
              ))}
            </div>
          )}

          {path === 'lon' && (
            <section className="dash-card continue">
              <h2>Học lẫn lộn {level}</h2>
              <p className="subtitle">Trộn từ vựng, ngữ pháp, kanji và câu sai của {level} vào một phiên ôn SRS, đúng cách não nhớ lâu nhất.</p>
              <div className="dash-actions">
                <button className="btn primary teal" onClick={() => setScreen('srs')}>Vào ôn tập SRS</button>
                <button className="btn" onClick={() => openCatalog('vocabulary', level)}>Xem danh sách {level}</button>
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}
