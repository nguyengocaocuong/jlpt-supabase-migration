import { useEffect, useMemo, useState } from 'react';
import { loadVocab, loadGrammar, loadKanji, loadSentences } from '../lib/crawled.js';
import { speakJa, saveScore } from '../lib/activity.js';

// Màn học theo bài cho Từ vựng / Ngữ pháp / Kanji:
// học từng thẻ (nghĩa, ví dụ, điểm cần nhớ) -> luyện tập trắc nghiệm
// -> tổng kết, mục chưa biết tự vào lịch ôn SRS. Không còn là bảng thô.
const MARK_KEY = 'mochi-review-marks-v1';
function markUnknown(slug) {
  try {
    const m = JSON.parse(localStorage.getItem(MARK_KEY)) || {};
    m[slug] = 'unknown';
    localStorage.setItem(MARK_KEY, JSON.stringify(m));
  } catch { /* bỏ qua */ }
}

function SessionShell({ title, sub, color, step, total, children, onBack }) {
  return (
    <main className="dash">
      <button className="btn" onClick={onBack}>← Quay lại</button>
      <div className="study-hero" style={{ background: `linear-gradient(135deg, ${color}, ${color}cc)`, marginTop: 14 }}>
        <h1 style={{ margin: 0 }}>{title}</h1>
        <p className="subtitle">{sub}</p>
        <div className="xp-bar" style={{ background: 'rgba(255,255,255,.35)', marginTop: 12, maxWidth: 420 }}>
          <span style={{ width: `${total ? (step / total) * 100 : 0}%`, background: '#fff' }} />
        </div>
        <img className="hero-mascot" src="/assets/mascot-main.webp" alt="" />
      </div>
      <div style={{ marginTop: 20 }}>{children}</div>
    </main>
  );
}

function Quiz({ items, makeQuestion, color, onDone, onBack, title }) {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState([]);
  const q = useMemo(() => (items[idx] ? makeQuestion(items[idx], items) : null), [idx, items]);
  if (!q) return null;
  useEffect(() => { if (idx >= items.length && items.length) saveScore(title, score, items.length); }, [idx]);
  if (idx >= items.length) {
    return (
      <SessionShell title={`${title} — Tổng kết`} sub={`Đúng ${score}/${items.length} câu`} color={color} step={items.length} total={items.length} onBack={onBack}>
        <section className="dash-card continue celebrate">
          <img src="/assets/mascot-celebrate.webp" alt="" />
          <div>{['#ff5347', '#ffb020', '#00b8a9', '#7c5cff', '#3e9bff'].map((c) => <span key={c} className="confetti-dot" style={{ background: c }} />)}</div>
          <h2>{score === items.length ? 'Hoàn hảo, nhớ hết rồi!' : 'Đã xong phiên học'}</h2>
          <div className="stat-strip">
            <div className="stat-chip" style={{ background: '#e0f7f4' }}><div className="num">{score}/{items.length}</div><div>Đúng</div></div>
            <div className="stat-chip" style={{ background: '#fff3d6' }}><div className="num">{wrong.length}</div><div>Vào SRS ôn lại</div></div>
            <div className="stat-chip" style={{ background: '#e3f0ff' }}><div className="num">+{score * 10}</div><div>Điểm học</div></div>
          </div>
          <p className="subtitle">
            {wrong.length
              ? `${wrong.length} mục chưa chắc đã được đánh dấu vào lịch ôn SRS, Mochi sẽ nhắc lại đúng lúc sắp quên.`
              : 'Không có mục nào bị đánh dấu. Sang Ôn tập để củng cố thêm.'}
          </p>
          <div className="dash-actions">
            <button className="btn primary teal" onClick={onDone}>Về màn Học</button>
          </div>
        </section>
      </SessionShell>
    );
  }
  return (
    <SessionShell title={`${title} — Luyện tập`} sub={`Câu ${idx + 1}/${items.length}`} color={color} step={idx} total={items.length} onBack={onBack}>
      <section className="dash-card continue">
        <h2>{q.prompt}</h2>
        {q.sub && <p className="subtitle">{q.sub}</p>}
        <div className="dash-actions" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
          {q.options.map((o) => {
            const state = picked == null ? '' : o === q.answer ? 'tab active' : o === picked ? '' : '';
            return (
              <button key={o} className={`btn ${state}`}
                style={picked != null && o === q.answer ? { borderColor: '#00b8a9', background: '#e0f7f4' } : picked === o ? { borderColor: '#ff5347', background: '#ffe9e6' } : undefined}
                onClick={() => {
                  if (picked != null) return;
                  setPicked(o);
                  if (o === q.answer) setScore((s) => s + 1);
                  else { setWrong((w) => [...w, items[idx]]); markUnknown(items[idx].id); }
                }}>{o}</button>
            );
          })}
        </div>
        {picked != null && (
          <>
            <p className="subtitle feedback-pop" style={{ marginTop: 12, fontSize: 16 }}>
              {picked === q.answer ? 'Đúng rồi! ' : `Chưa đúng. Đáp án: ${q.answer}. `}{q.explain}
            </p>
            <button className="btn primary teal" onClick={() => { setPicked(null); setIdx((i) => i + 1); }}>Câu tiếp theo</button>
          </>
        )}
      </section>
    </SessionShell>
  );
}

const shuffle = (a) => [...a].sort(() => 0.5 - Math.random());

export function VocabStudy({ level = 'N3', onBack, setScreen }) {
  const [all, setAll] = useState([]);
  const [sentences, setSentences] = useState([]);
  const [phase, setPhase] = useState('learn'); // learn | quiz
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  useEffect(() => {
    loadVocab().then((v) => setAll(v.filter((x) => x.level === level))).catch(() => {});
    loadSentences().then(setSentences).catch(() => {});
  }, [level]);
  const deck = useMemo(() => all.slice(0, 10), [all]);
  const word = deck[idx];
  const exampleVi = useMemo(() => {
    if (!word) return '';
    const s = sentences.find((x) => x.jp === word.example_jp);
    return s ? s.vi : '';
  }, [word, sentences]);

  if (phase === 'quiz') {
    return <Quiz title={`Từ vựng ${level}`} color="#3e9bff" items={deck} onBack={onBack}
      onDone={() => setScreen('learn')}
      makeQuestion={(w, items) => ({
        prompt: `「${w.word}」(${w.reading}) nghĩa là gì?`,
        sub: w.example_jp ? `Ví dụ: ${w.example_jp}` : '',
        options: shuffle([w.meaning_vi, ...shuffle(items.filter((x) => x.id !== w.id)).slice(0, 3).map((x) => x.meaning_vi)]),
        answer: w.meaning_vi,
        explain: `${w.word} đọc là ${w.reading}.`,
      })} />;
  }
  if (!word) return <SessionShell title={`Từ vựng ${level}`} sub="Đang tải…" color="#3e9bff" step={0} total={1} onBack={onBack}><p className="subtitle">Đang tải thẻ học…</p></SessionShell>;
  return (
    <SessionShell title={`Từ vựng ${level} — cụm 10 từ`} sub={`Thẻ ${idx + 1}/${deck.length} · bấm vào thẻ để lật xem nghĩa`} color="#3e9bff" step={idx} total={deck.length} onBack={onBack}>
      <button className="flash-card" style={{ background: flipped ? '#e3f0ff' : '#fff' }}
        onClick={() => setFlipped((f) => !f)}>
        <div style={{ fontSize: 44, fontWeight: 800 }}>{word.word}</div>
        <div className="subtitle" style={{ fontSize: 18 }}>{word.reading} · {level}</div>
        {flipped ? (
          <>
            <h2 style={{ marginTop: 14 }}>{word.meaning_vi}</h2>
            {word.example_jp && (
              <p style={{ fontSize: 17 }}>
                {word.example_jp.split(word.word).map((part, i, arr) => (
                  <span key={i}>{part}{i < arr.length - 1 && <strong style={{ color: '#3e9bff' }}>{word.word}</strong>}</span>
                ))}
              </p>
            )}
            <button className="btn" onClick={(e) => { e.stopPropagation(); speakJa(word.example_jp || word.word); }}>Nghe phát âm</button>
            {exampleVi && <p className="subtitle">{exampleVi}</p>}
          </>
        ) : <p className="subtitle" style={{ marginTop: 14 }}>Bấm để xem nghĩa và ví dụ</p>}
      </button>
      <div className="sticky-actions">
        <button className="btn" onClick={() => { markUnknown(word.id); setFlipped(false); setIdx((i) => Math.min(i + 1, deck.length - 1)); }}>Chưa biết · vào SRS</button>
        <button className="btn primary" onClick={() => { setFlipped(false); if (idx + 1 >= deck.length) setPhase('quiz'); else setIdx(idx + 1); }}>
          {idx + 1 >= deck.length ? 'Luyện tập ngay' : 'Đã nhớ · thẻ tiếp'}
        </button>
      </div>
    </SessionShell>
  );
}

export function GrammarStudy({ level = 'N3', onBack, setScreen }) {
  const [all, setAll] = useState([]);
  const [phase, setPhase] = useState('learn');
  const [idx, setIdx] = useState(0);
  useEffect(() => { loadGrammar().then((g) => setAll(g.filter((x) => x.level === level))).catch(() => {}); }, [level]);
  const deck = useMemo(() => all.slice(0, 5), [all]);
  const g = deck[idx];
  if (phase === 'quiz') {
    return <Quiz title={`Ngữ pháp ${level}`} color="#ff5347" items={deck} onBack={onBack}
      onDone={() => setScreen('learn')}
      makeQuestion={(x, items) => ({
        prompt: `Mẫu nào nghĩa là “${x.meaning_vi}”?`,
        sub: x.example_jp ? `Ví dụ: ${x.example_jp}` : '',
        options: shuffle([x.pattern, ...shuffle(items.filter((y) => y.id !== x.id)).slice(0, 3).map((y) => y.pattern)]),
        answer: x.pattern,
        explain: x.usage || '',
      })} />;
  }
  if (!g) return <SessionShell title={`Ngữ pháp ${level}`} sub="Đang tải…" color="#ff5347" step={0} total={1} onBack={onBack}><p className="subtitle">Đang tải bài học…</p></SessionShell>;
  return (
    <SessionShell title={`Ngữ pháp ${level} — bài ${idx + 1}/${deck.length}`} sub="Học mẫu, xem cách dùng và ví dụ, cuối bài luyện tập" color="#ff5347" step={idx} total={deck.length} onBack={onBack}>
      <section className="dash-card continue">
        <span className="tag" style={{ background: '#ffe9e6', color: '#ff5347' }}>{level}</span>
        <h2 style={{ fontSize: 30, marginTop: 10 }}>{g.pattern}</h2>
        <h3>{g.meaning_vi}</h3>
        <p>{g.usage}</p>
        {g.example_jp && (
          <div className="catalog-detail" style={{ marginTop: 12 }}>
            <strong>Ví dụ</strong>
            <p style={{ fontSize: 17 }}>{g.example_jp}</p>
            {g.example_vi && <p className="subtitle">{g.example_vi}</p>}
          </div>
        )}
      </section>
      <div className="sticky-actions">
        <button className="btn" onClick={() => { markUnknown(g.id); setIdx((i) => Math.min(i + 1, deck.length - 1)); }}>Chưa chắc · vào SRS</button>
        <button className="btn primary" onClick={() => { if (idx + 1 >= deck.length) setPhase('quiz'); else setIdx(idx + 1); }}>
          {idx + 1 >= deck.length ? 'Luyện tập ngay' : 'Mẫu tiếp theo'}
        </button>
      </div>
    </SessionShell>
  );
}

export function KanjiGrid({ onBack, setScreen }) {
  const [all, setAll] = useState([]);
  const [level, setLevel] = useState('N3');
  const [marks] = useState(() => {
    try { return JSON.parse(localStorage.getItem(MARK_KEY)) || {}; } catch { return {}; }
  });
  useEffect(() => { loadKanji().then(setAll).catch(() => {}); }, []);
  const rows = all.filter((k) => k.level === level);
  const stage = (k) => (marks[k.id] ? ['Đang học', 'mastery-learning'] : ['Mới', 'mastery-new']);
  return (
    <main className="dash">
      <button className="btn" onClick={onBack}>← Quay lại</button>
      <div className="study-hero" style={{ background: 'linear-gradient(135deg, #ff8fb1, #ff8fb1cc)', marginTop: 14 }}>
        <h1 style={{ margin: 0 }}>Bản đồ kanji</h1>
        <p className="subtitle">2.136 chữ 常用漢字 tô màu theo giai đoạn thành thạo: Mới → Đang học → Quen → Thuộc. Bấm một chữ để học ngay.</p>
        <img className="hero-mascot" src="/assets/mascot-main.webp" alt="" />
      </div>
      <div className="list-row" style={{ marginTop: 16 }}>
        {['N5', 'N4', 'N3', 'N2', 'N1'].map((lv) => (
          <button key={lv} className={`level-chip ${level === lv ? 'current' : ''}`} onClick={() => setLevel(lv)}>{lv}</button>
        ))}
        <span className="subtitle">{rows.length} chữ {level}</span>
      </div>
      <div className="kanji-grid">
        {rows.map((k) => {
          const [label, cls] = stage(k);
          return (
            <button key={k.id} className="kanji-cell" title={`${k.meaning_vi} · ${label}`}
              onClick={() => setScreen('study-kanji')}>
              {k.kanji}<small className={cls} style={{ borderRadius: 99 }}>{label}</small>
            </button>
          );
        })}
      </div>
    </main>
  );
}

export function KanjiStudy({ level = 'N3', onBack, setScreen }) {
  const [all, setAll] = useState([]);
  const [vocab, setVocab] = useState([]);
  const [phase, setPhase] = useState('learn');
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    loadKanji().then((k) => setAll(k.filter((x) => x.level === level))).catch(() => {});
    loadVocab().then(setVocab).catch(() => {});
  }, [level]);
  const deck = useMemo(() => all.slice(0, 8), [all]);
  const k = deck[idx];
  const compounds = useMemo(() => (k ? vocab.filter((v) => v.word.includes(k.kanji)).slice(0, 4) : []), [k, vocab]);
  if (phase === 'quiz') {
    return <Quiz title={`Kanji ${level}`} color="#ff8fb1" items={deck} onBack={onBack}
      onDone={() => setScreen('learn')}
      makeQuestion={(x, items) => ({
        prompt: `Kanji 「${x.kanji}」nghĩa là gì?`,
        sub: `On: ${x.on || '—'} · Kun: ${x.kun || '—'}`,
        options: shuffle([x.meaning_vi, ...shuffle(items.filter((y) => y.id !== x.id)).slice(0, 3).map((y) => y.meaning_vi)]),
        answer: x.meaning_vi,
        explain: `${x.kanji} có ${x.strokes || '?'} nét.`,
      })} />;
  }
  if (!k) return <SessionShell title={`Kanji ${level}`} sub="Đang tải…" color="#ff8fb1" step={0} total={1} onBack={onBack}><p className="subtitle">Đang tải bài học…</p></SessionShell>;
  return (
    <SessionShell title={`Kanji ${level} — chữ ${idx + 1}/${deck.length}`} sub="Học qua cách đọc và từ ghép thật, cuối bài luyện tập" color="#ff8fb1" step={idx} total={deck.length} onBack={onBack}>
      <section className="dash-card continue" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 96, fontWeight: 800, lineHeight: 1.1 }}>{k.kanji}</div>
        <h2>{k.meaning_vi}</h2>
        <p className="subtitle">On: {k.on || '—'} · Kun: {k.kun || '—'} · {k.strokes} nét · {level}</p>
        {!!compounds.length && (
          <div className="catalog-detail" style={{ marginTop: 12, textAlign: 'left' }}>
            <strong>Từ ghép có chữ này</strong>
            {compounds.map((v) => <p key={v.id}>{v.word} ({v.reading}) — {v.meaning_vi}</p>)}
          </div>
        )}
      </section>
      <div className="sticky-actions">
        <button className="btn" onClick={() => { markUnknown(k.id); setIdx((i) => Math.min(i + 1, deck.length - 1)); }}>Chưa biết · vào SRS</button>
        <button className="btn primary" onClick={() => { if (idx + 1 >= deck.length) setPhase('quiz'); else setIdx(idx + 1); }}>
          {idx + 1 >= deck.length ? 'Luyện tập ngay' : 'Chữ tiếp theo'}
        </button>
      </div>
    </SessionShell>
  );
}
