import { useEffect, useRef, useState } from 'react';
import {
  LEARNING_MODE, listPrograms, listBooks, listVocabulary, listGrammar, syncMark, fetchMyMarks,
} from '../lib/learning.js';

// Danh mục học đọc từ DB thật: chương trình, giáo trình, danh sách
// từ vựng / ngữ pháp lọc cấp độ + cuộn vô hạn + đánh dấu chưa biết
// (lưu localStorage, sau nối tài khoản sẽ đồng bộ review_marks).
const LEVELS = [
  { id: null, label: 'Tất cả' },
  { id: 'jlpt-n5', label: 'N5' }, { id: 'jlpt-n4', label: 'N4' },
  { id: 'jlpt-n3', label: 'N3' }, { id: 'jlpt-n2', label: 'N2' },
  { id: 'jlpt-n1', label: 'N1' },
];
const PAGE = 10;
const MARK_KEY = 'mochi-review-marks-v1';

function loadMarks() {
  try { return JSON.parse(localStorage.getItem(MARK_KEY)) || {}; } catch { return {}; }
}

export default function Catalog({ user, onBack }) {
  const [programs, setPrograms] = useState([]);
  const [books, setBooks] = useState([]);
  const [tab, setTab] = useState('vocabulary');
  const [levelId, setLevelId] = useState(null);
  const [rows, setRows] = useState([]);
  const [done, setDone] = useState(false);
  const [marks, setMarks] = useState(loadMarks);
  const [error, setError] = useState(null);
  const sentinel = useRef(null);
  const loading = useRef(false);

  useEffect(() => {
    if (user) {
      fetchMyMarks(user.id).then((m) => setMarks((prev) => ({ ...prev, ...m }))).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    listPrograms().then(setPrograms).catch((e) => setError(e.message));
    listBooks().then(setBooks).catch((e) => setError(e.message));
  }, []);

  async function loadMore(reset = false) {
    if (loading.current) return;
    loading.current = true;
    try {
      const offset = reset ? 0 : rows.length;
      const fn = tab === 'vocabulary' ? listVocabulary : listGrammar;
      const batch = await fn({ levelId, offset, limit: PAGE });
      setRows((prev) => (reset ? batch : [...prev, ...batch]));
      setDone(batch.length < PAGE);
    } catch (e) {
      setError(e.message);
    } finally {
      loading.current = false;
    }
  }

  useEffect(() => { setRows([]); setDone(false); loadMore(true); }, [tab, levelId]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return undefined;
    const ob = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting && !done) loadMore(); },
      { rootMargin: '320px' },
    );
    ob.observe(el);
    return () => ob.disconnect();
  }, [rows, done, tab, levelId]);

  function toggleMark(slug) {
    setMarks((prev) => {
      const next = { ...prev };
      if (next[slug]) delete next[slug]; else next[slug] = 'unknown';
      localStorage.setItem(MARK_KEY, JSON.stringify(next));
      if (user) {
        syncMark(user.id, tab === 'vocabulary' ? 'vocabulary' : 'grammar', slug, !!next[slug])
          .catch(() => {});
      }
      return next;
    });
  }

  return (
    <div className="app">
      <header className="header">
        <button className="btn" onClick={onBack}>← Trang chủ</button>
        <h1>Danh mục học</h1>
        <p className="subtitle">
          Nguồn dữ liệu: {LEARNING_MODE === 'supabase' ? 'Supabase API' : 'chưa nối DB'}
        </p>
      </header>
      <main className="home">
        {error && <p className="notice">Lỗi tải dữ liệu: {error}</p>}

        <h3>Chương trình</h3>
        <div className="chip-row">
          {programs.map((p) => (
            <span key={p.slug} className="chip">{p.name_vi || p.name}</span>
          ))}
        </div>

        <h3 style={{ marginTop: 24 }}>Giáo trình</h3>
        <div className="chip-row">
          {books.map((b) => (
            <span key={b.slug} className="chip" title={b.description || ''}>
              {b.title} · {b.level_from}{b.level_to !== b.level_from ? `–${b.level_to}` : ''}
            </span>
          ))}
        </div>

        <div className="level-tabs" style={{ marginTop: 28 }}>
          <button className={`btn tab ${tab === 'vocabulary' ? 'active' : ''}`}
            onClick={() => setTab('vocabulary')}>Từ vựng</button>
          <button className={`btn tab ${tab === 'grammar' ? 'active' : ''}`}
            onClick={() => setTab('grammar')}>Ngữ pháp</button>
          {LEVELS.map((lv) => (
            <button key={lv.label}
              className={`btn tab ${levelId === lv.id ? 'active' : ''}`}
              onClick={() => setLevelId(lv.id)}>{lv.label}</button>
          ))}
        </div>

        <div>
          {rows.map((r) => (
            <div key={r.slug} className="group-card"
              style={{ display: 'flex', gap: 16, alignItems: 'center', marginTop: 12 }}>
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: 19 }}>
                  {tab === 'vocabulary'
                    ? <ruby>{r.word}<rt>{r.reading}</rt></ruby>
                    : r.pattern}
                </strong>
                <div>{r.meaning_vi}</div>
                {r.explanation && <div className="subtitle">{r.explanation}</div>}
              </div>
              <span className="chip">{(r.level_id || '').replace('jlpt-', '').toUpperCase()}</span>
              <button className="btn" onClick={() => toggleMark(r.slug)}>
                {marks[r.slug] ? 'Đã vào sổ ôn tập ✓' : 'Đánh dấu chưa biết'}
              </button>
            </div>
          ))}
          {!rows.length && !error && <p>Đang tải…</p>}
        </div>
        <div ref={sentinel} style={{ textAlign: 'center', padding: 24 }}>
          {done ? 'Đã hiện tất cả' : 'Cuộn xuống để tải thêm'}
        </div>
      </main>
    </div>
  );
}
