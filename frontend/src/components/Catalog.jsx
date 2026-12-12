import { useEffect, useRef, useState } from 'react';
import {
  LEARNING_MODE, listVocabulary, listGrammar, syncMark, fetchMyMarks,
} from '../lib/learning.js';
import { SEED_LISTS } from '../lib/seed.js';

// Danh sách đầy đủ đúng mockup: hàng bảng furigana trên đầu, nghĩa +
// cụm ví dụ, chip cấp độ + tag chủ đề, nút Giải thích / Học / Đánh dấu,
// lọc cấp độ, cuộn vô hạn. DB thật khi nối được, seed khi chưa.
const TABS = [
  { key: 'vocabulary', label: 'Từ vựng', color: '#3e9bff' },
  { key: 'grammar', label: 'Ngữ pháp', color: '#ff5347' },
  { key: 'kanji', label: 'Kanji', color: '#ff8fb1' },
  { key: 'reading', label: 'Bài đọc', color: '#00b8a9' },
  { key: 'books', label: 'Giáo trình', color: '#ffb020' },
];
const LEVELS = [null, 'jlpt-n5', 'jlpt-n4', 'jlpt-n3', 'jlpt-n2', 'jlpt-n1'];
const PAGE = 12;
const MARK_KEY = 'mochi-review-marks-v1';

function loadMarks() {
  try { return JSON.parse(localStorage.getItem(MARK_KEY)) || {}; } catch { return {}; }
}

export default function Catalog({ user, onOpen }) {
  const [tab, setTab] = useState('vocabulary');
  const [levelId, setLevelId] = useState(null);
  const [rows, setRows] = useState([]);
  const [shown, setShown] = useState(PAGE);
  const [marks, setMarks] = useState(loadMarks);
  const [open, setOpen] = useState(null);
  const [source, setSource] = useState('seed');
  const sentinel = useRef(null);

  useEffect(() => {
    if (user) {
      fetchMyMarks(user.id)
        .then((m) => setMarks((prev) => ({ ...prev, ...m })))
        .catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    let alive = true;
    setShown(PAGE); setOpen(null);
    const seedRows = (SEED_LISTS[tab] || [])
      .filter((r) => !levelId || r.level_id === levelId);
    setRows(seedRows); setSource('seed');
    if (LEARNING_MODE === 'supabase' && (tab === 'vocabulary' || tab === 'grammar')) {
      const fn = tab === 'vocabulary' ? listVocabulary : listGrammar;
      fn({ levelId, offset: 0, limit: 200 })
        .then((data) => {
          if (!alive || !data.length) return;
          setRows(data.map((r) => ({
            ...r,
            example: r.collocations?.[0]?.jp || r.explanation || '',
            topic: r.topic_slug || '',
          })));
          setSource('db');
        })
        .catch(() => {});
    }
    return () => { alive = false; };
  }, [tab, levelId]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return undefined;
    const ob = new IntersectionObserver(
      (e) => { if (e[0].isIntersecting) setShown((v) => v + PAGE); },
      { rootMargin: '360px' },
    );
    ob.observe(el);
    return () => ob.disconnect();
  }, [rows]);

  function toggleMark(slug) {
    setMarks((prev) => {
      const next = { ...prev };
      if (next[slug]) delete next[slug]; else next[slug] = 'unknown';
      localStorage.setItem(MARK_KEY, JSON.stringify(next));
      if (user) {
        syncMark(user.id, tab === 'grammar' ? 'grammar' : 'vocabulary', slug, !!next[slug])
          .catch(() => {});
      }
      return next;
    });
  }

  const tabMeta = TABS.find((t) => t.key === tab);
  const visible = rows.slice(0, shown);

  return (
    <main className="dash">
      <h1>Danh sách {tabMeta.label.toLowerCase()} đầy đủ</h1>
      <p className="subtitle">
        {rows.length} mục · nguồn {source === 'db' ? 'Supabase DB thật' : 'dữ liệu mẫu'}
        {' '}· cuộn xuống tự tải thêm, không phân trang
      </p>

      <div className="list-row">
        {TABS.map((t) => (
          <button key={t.key} className="list-pill"
            style={{ background: t.color, opacity: tab === t.key ? 1 : 0.45 }}
            onClick={() => setTab(t.key)}>{t.label}</button>
        ))}
      </div>
      <div className="list-row">
        <strong>Cấp độ:</strong>
        {LEVELS.map((lv) => (
          <button key={lv || 'all'}
            className={`level-chip ${levelId === lv ? 'current' : ''}`}
            onClick={() => setLevelId(lv)}>
            {lv ? lv.replace('jlpt-', '').toUpperCase() : 'Tất cả'}
          </button>
        ))}
      </div>

      <div className="catalog-table">
        {visible.map((r) => (
          <div key={r.slug}>
            <div className="catalog-row">
              <div className="catalog-word">
                {r.reading
                  ? <ruby>{r.word || r.pattern}<rt>{r.reading}</rt></ruby>
                  : (r.word || r.pattern)}
              </div>
              <div className="catalog-meaning">
                <div>{r.meaning_vi}</div>
                {r.example && <div className="catalog-example">{r.example}</div>}
              </div>
              <div className="catalog-tags">
                <span className="tag" style={{ background: '#e3f0ff', color: '#3e9bff' }}>
                  {(r.level_id || '').replace('jlpt-', '').toUpperCase()}
                </span>
                {r.topic && (
                  <span className="tag" style={{ background: '#e0f7f4', color: '#00897b' }}>{r.topic}</span>
                )}
              </div>
              <div className="catalog-actions">
                <button className="btn" onClick={() => setOpen(open === r.slug ? null : r.slug)}>
                  Giải thích
                </button>
                <button className="btn primary" style={{ background: tabMeta.color, borderColor: tabMeta.color, boxShadow: '0 3px 0 rgba(0,0,0,.2)' }}
                  onClick={() => onOpen && onOpen(r, tab)}>
                  Học
                </button>
                <button className={`btn ${marks[r.slug] ? 'tab active' : ''}`}
                  onClick={() => toggleMark(r.slug)}>
                  {marks[r.slug] ? 'Đã đánh dấu ✓' : 'Đánh dấu'}
                </button>
              </div>
            </div>
            {open === r.slug && (
              <div className="catalog-detail">
                <strong>{r.word || r.pattern}</strong>
                {r.reading && <> ({r.reading})</>} — {r.meaning_vi}
                {r.explanation && <p>{r.explanation}</p>}
                {r.example && <p className="catalog-example">{r.example}</p>}
                <p className="subtitle">Đánh dấu chưa biết để mục này vào lịch ôn SRS.</p>
              </div>
            )}
          </div>
        ))}
        {!visible.length && <p className="subtitle">Chưa có mục nào ở cấp độ này.</p>}
      </div>
      <div ref={sentinel} className="catalog-more">
        {shown < rows.length ? `Đang hiện ${visible.length}/${rows.length} · cuộn để tải thêm` : `Đã hiện tất cả ${rows.length} mục`}
      </div>
    </main>
  );
}
