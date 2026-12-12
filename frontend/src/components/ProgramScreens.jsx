import { useEffect, useState } from 'react';
import { loadBjt, loadKeigo, loadKaiwa } from '../lib/crawled.js';

// Màn riêng cho BJT, Tôn kính ngữ, Kaiwa: mỗi chương trình có cấp độ,
// kỹ năng và luyện tập riêng, không chỉ là một tab danh mục.
const BJT_LEVELS = ['J5', 'J4', 'J3', 'J2', 'J1', 'J1+'];

export function BjtHome({ openCatalog, setScreen }) {
  const [level, setLevel] = useState('J3');
  const [count, setCount] = useState(null);
  useEffect(() => { loadBjt().then((b) => setCount(b.length)).catch(() => {}); }, []);
  return (
    <main className="dash">
      <h1>BJT · Tiếng Nhật thương mại</h1>
      <p className="subtitle">Thang điểm 0–800, cấp J5 → J1+. Chọn cấp, rồi học từ vựng công sở, kính ngữ trong công việc và đọc hiểu business.</p>
      <h2 className="dash-section">Cấp độ BJT</h2>
      <div className="list-row">
        {BJT_LEVELS.map((lv) => (
          <button key={lv} className={`level-chip ${level === lv ? 'current' : ''}`} onClick={() => setLevel(lv)}>
            {lv}{lv === level ? ' · đang chọn' : ''}
          </button>
        ))}
      </div>
      <h2 className="dash-section">Học BJT {level} theo kỹ năng</h2>
      <div className="track-grid">
        <button className="track-card" onClick={() => openCatalog('bjt')}>
          <span className="tag" style={{ background: '#efe9ff', color: '#7c5cff' }}>Từ vựng business</span>
          <div className="track-lessons">{count ?? '…'} mục</div>
          <p>Họp hành, báo cáo, email, đàm phán: từ + cụm cố định + ví dụ công sở.</p>
        </button>
        <button className="track-card" onClick={() => setScreen('keigo')}>
          <span className="tag" style={{ background: '#fff3d6', color: '#b97d00' }}>Kính ngữ công sở</span>
          <p>尊敬語・謙譲語・丁寧語 trong email, điện thoại, họp và Horenso.</p>
        </button>
        <button className="track-card" onClick={() => openCatalog('reading')}>
          <span className="tag" style={{ background: '#e0f7f4', color: '#00897b' }}>Đọc hiểu</span>
          <p>Đọc văn bản, nắm ý chính và suy luận như phần đọc của BJT.</p>
        </button>
        <button className="track-card" onClick={() => setScreen('srs')}>
          <span className="tag" style={{ background: '#ffe9e6', color: '#ff5347' }}>Ôn tập SRS</span>
          <p>Ôn các mục business đã đánh dấu chưa biết theo lịch lặp lại ngắt quãng.</p>
        </button>
      </div>
      <section className="dash-card continue" style={{ marginTop: 18 }}>
        <h2>Thi BJT {level} gồm gì?</h2>
        <p className="subtitle">Nghe hiểu, đọc hiểu và tổng hợp nghe–đọc trong bối cảnh công sở. Web đang bổ sung đề mô phỏng BJT tự soạn; trước mắt học chắc từ vựng và kính ngữ ở trên.</p>
      </section>
    </main>
  );
}

export function KeigoHome({ openCatalog }) {
  const [data, setData] = useState({ verbs: [], sentences: [] });
  const [quiz, setQuiz] = useState(null);
  useEffect(() => {
    loadKeigo().then((k) => setData(Array.isArray(k) ? { verbs: k, sentences: [] } : k)).catch(() => {});
  }, []);
  function startQuiz() {
    const v = data.verbs[Math.floor(Math.random() * data.verbs.length)];
    if (!v) return;
    const others = data.verbs.filter((x) => x.id !== v.id).sort(() => 0.5 - Math.random()).slice(0, 3);
    const options = [v.sonkeigo, ...others.map((x) => x.sonkeigo)].sort(() => 0.5 - Math.random());
    setQuiz({ v, options, picked: null });
  }
  return (
    <main className="dash">
      <h1>Tôn kính ngữ</h1>
      <p className="subtitle">Ba hệ: 尊敬語 nâng người đối diện, 謙譲語 hạ mình, 丁寧語 lịch sự chung. Chọn theo quan hệ với người nghe, không chọn theo cảm tính.</p>
      <div className="track-grid">
        {[['尊敬語', 'Dùng cho hành động của cấp trên, khách hàng'], ['謙譲語', 'Dùng cho hành động của mình và phe mình'], ['丁寧語', 'です・ます lịch sự trong mọi tình huống']].map(([t, d]) => (
          <div key={t} className="track-card">
            <span className="tag" style={{ background: '#fff3d6', color: '#b97d00' }}>{t}</span>
            <p>{d}</p>
          </div>
        ))}
      </div>
      <h2 className="dash-section">Bảng chuyển đổi {data.verbs.length} động từ</h2>
      <div className="catalog-table">
        {data.verbs.slice(0, 15).map((v) => (
          <div key={v.id} className="catalog-row">
            <div className="catalog-word">{v.plain}</div>
            <div className="catalog-meaning">
              <div>{v.meaning_vi}</div>
              <div className="catalog-example">尊敬語 {v.sonkeigo} · 謙譲語 {v.kenjougo} · 丁寧語 {v.teineigo}</div>
            </div>
          </div>
        ))}
      </div>
      <button className="btn" onClick={() => openCatalog('keigo')}>Xem toàn bộ bảng chuyển đổi</button>
      <h2 className="dash-section">Câu mẫu tình huống công sở</h2>
      <div className="catalog-table">
        {(data.sentences || []).slice(0, 8).map((s, i) => (
          <div key={i} className="catalog-row">
            <div className="catalog-word">{s.jp}</div>
            <div className="catalog-meaning"><div>{s.vi}</div>{s.note_vi && <div className="catalog-example">{s.note_vi}</div>}</div>
          </div>
        ))}
      </div>
      <h2 className="dash-section">Luyện tập nhanh</h2>
      {!quiz && <button className="btn primary" onClick={startQuiz}>Bắt đầu luyện chuyển đổi</button>}
      {quiz && (
        <section className="dash-card continue">
          <h2>「{quiz.v.plain}」({quiz.v.meaning_vi}) — dạng 尊敬語 là gì?</h2>
          <div className="dash-actions">
            {quiz.options.map((o) => (
              <button key={o} className="btn" onClick={() => setQuiz({ ...quiz, picked: o })}>{o}</button>
            ))}
          </div>
          {quiz.picked && (
            <p className="subtitle" style={{ marginTop: 12 }}>
              {quiz.picked === quiz.v.sonkeigo ? 'Đúng rồi! ' : `Chưa đúng, đáp án là ${quiz.v.sonkeigo}. `}
              {quiz.v.note_vi}
            </p>
          )}
          <button className="btn primary teal" onClick={startQuiz}>Câu tiếp theo</button>
        </section>
      )}
    </main>
  );
}

export function KaiwaHome({ openCatalog }) {
  const [list, setList] = useState([]);
  const [open, setOpen] = useState(null);
  useEffect(() => { loadKaiwa().then(setList).catch(() => {}); }, []);
  const current = list.find((c) => c.id === open);
  return (
    <main className="dash">
      <h1>Kaiwa · Hội thoại đời thường</h1>
      <p className="subtitle">{list.length} tình huống: chọn một tình huống, đọc hội thoại có cách đọc và dịch Việt, rồi luyện nói theo từng câu.</p>
      {!current && (
        <div className="track-grid">
          {list.map((c) => (
            <button key={c.id} className="track-card" onClick={() => setOpen(c.id)}>
              <span className="tag" style={{ background: '#e0f7f4', color: '#00897b' }}>{c.level}</span>
              <h3>{c.title_vi}</h3>
              <p>{c.lines?.length} câu thoại</p>
            </button>
          ))}
        </div>
      )}
      {current && (
        <section className="dash-card continue">
          <h2>{current.title_vi} · {current.level}</h2>
          <div className="catalog-table">
            {current.lines.map((l, i) => (
              <div key={i} className="catalog-row">
                <div className="catalog-word">{l.speaker}</div>
                <div className="catalog-meaning">
                  <div>{l.jp}</div>
                  <div className="catalog-example">{l.reading} — {l.vi}</div>
                </div>
              </div>
            ))}
          </div>
          <p className="subtitle">Luyện nói: đọc to từng câu theo cách đọc, che phần dịch rồi tự nói lại ý tiếng Việt bằng tiếng Nhật.</p>
          <div className="dash-actions">
            <button className="btn" onClick={() => setOpen(null)}>Chọn tình huống khác</button>
            <button className="btn primary teal" onClick={() => openCatalog('vocabulary', current.level)}>Học từ vựng {current.level}</button>
          </div>
        </section>
      )}
    </main>
  );
}
