import { useEffect, useRef, useState } from 'react';
import {
  LEARNING_MODE, listVocabulary, listGrammar, syncMark, fetchMyMarks,
} from '../lib/learning.js';
import { SEED_LISTS } from '../lib/seed.js';
import {
  loadVocab, loadGrammar, loadKanji, loadBjt, loadKeigo, loadKaiwa, loadReading,
} from '../lib/crawled.js';
import { supabase } from '../lib/learning.js';

async function fromDb(table, select, map) {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.from(table).select(select).limit(5000);
    if (error || !data?.length) return null;
    return data.map(map);
  } catch { return null; }
}

// Danh sách đầy đủ đúng mockup: hàng bảng furigana trên đầu, nghĩa +
// cụm ví dụ, chip cấp độ + tag chủ đề, nút Giải thích / Học / Đánh dấu,
// lọc cấp độ, cuộn vô hạn. DB thật khi nối được, seed khi chưa.
const TABS = [
  { key: 'vocabulary', label: 'Từ vựng', color: '#3e9bff' },
  { key: 'grammar', label: 'Ngữ pháp', color: '#ff5347' },
  { key: 'kanji', label: 'Kanji', color: '#ff8fb1' },
  { key: 'reading', label: 'Bài đọc', color: '#00b8a9' },
  { key: 'bjt', label: 'BJT', color: '#7c5cff' },
  { key: 'keigo', label: 'Kính ngữ', color: '#7c5cff' },
  { key: 'kaiwa', label: 'Kaiwa', color: '#ffb020' },
  { key: 'books', label: 'Giáo trình', color: '#ffb020' },
];
const LEVELS = [null, 'jlpt-n5', 'jlpt-n4', 'jlpt-n3', 'jlpt-n2', 'jlpt-n1'];
const PAGE = 12;
const MARK_KEY = 'mochi-review-marks-v1';

function loadMarks() {
  try { return JSON.parse(localStorage.getItem(MARK_KEY)) || {}; } catch { return {}; }
}

export default function Catalog({ user, onOpen, onStudy, initialTab = 'vocabulary', initialLevel = null }) {
  const [tab, setTab] = useState(initialTab);
  useEffect(() => { setTab(initialTab); }, [initialTab]);
  const [levelId, setLevelId] = useState(initialLevel);
  useEffect(() => { setLevelId(initialLevel); }, [initialLevel]);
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
    const lv = levelId ? levelId.replace('jlpt-', '').toUpperCase() : null;
    const loaders = {
      vocabulary: async () => (await fromDb('vocabulary', 'slug,word,reading,meaning_vi,level_id,collocations,source', (v) => ({
        slug: v.slug, word: v.word, reading: v.reading, meaning_vi: v.meaning_vi,
        example: v.collocations?.[0]?.jp || '', level_id: v.level_id,
        topic: '', source: v.source, license: '',
      }))) || (await loadVocab()).map((v) => ({
        slug: v.id, word: v.word, reading: v.reading, meaning_vi: v.meaning_vi,
        example: v.example_jp || '', level_id: `jlpt-${(v.level || '').toLowerCase()}`,
        topic: '', source: v.source, license: v.license,
      })),
      grammar: async () => (await fromDb('grammar_points', 'slug,pattern,meaning_vi,level_id,explanation,forms,source', (g) => ({
        slug: g.slug, pattern: g.pattern, reading: '', meaning_vi: g.meaning_vi,
        example: g.forms?.example_jp || '', explanation: g.explanation || '',
        level_id: g.level_id, topic: '', source: g.source, license: '',
      }))) || (await loadGrammar()).map((g) => ({
        slug: g.id, pattern: g.pattern, reading: '', meaning_vi: g.meaning_vi,
        example: g.example_jp || '', explanation: g.usage || '',
        level_id: `jlpt-${(g.level || '').toLowerCase()}`, topic: '',
        source: g.source || 'tự soạn', license: g.license || 'tự soạn',
      })),
      kanji: async () => (await fromDb('kanji', 'slug,on_reading,kun_reading,meaning_vi,strokes,level_id', (k) => ({
        slug: k.slug, word: k.slug, reading: [k.on_reading, k.kun_reading].filter(Boolean).join(' / '),
        meaning_vi: k.meaning_vi, example: k.strokes ? `${k.strokes} nét` : '',
        level_id: k.level_id, topic: '', source: 'KANJIDIC2 (EDRDG)', license: 'CC BY-SA 4.0',
      }))) || (await loadKanji()).map((k) => ({
        slug: k.id, word: k.kanji, reading: [k.on, k.kun].filter(Boolean).join(' / '),
        meaning_vi: k.meaning_vi, example: k.strokes ? `${k.strokes} nét` : '',
        level_id: `jlpt-${(k.level || '').toLowerCase()}`, topic: '',
        source: k.source, license: k.license,
      })),
      reading: async () => (await fromDb('reading_passages', 'slug,title,level_id,body,source', (r) => ({
        slug: r.slug, word: r.title, reading: '', meaning_vi: `Bài đọc ${(r.level_id || '').replace('jlpt-', '').toUpperCase()}`,
        example: (r.body || '').slice(0, 70) + '…', level_id: r.level_id, topic: '',
        source: r.source, license: '',
      }))) || (await loadReading()).map((r) => ({
        slug: r.id, word: r.title, reading: '', meaning_vi: `Bài đọc ${r.level || ''}`,
        example: (r.passage_jp || '').slice(0, 70) + '…',
        level_id: `jlpt-${(r.level || '').toLowerCase()}`, topic: '',
        source: r.source, license: r.license,
      })),
      bjt: async () => (await loadBjt()).map((b) => ({
        slug: b.id, word: b.word, reading: b.reading, meaning_vi: b.meaning_vi,
        example: b.example_jp || '', level_id: 'bjt', topic: b.topic || 'BJT',
        source: b.source || 'tự soạn', license: b.license || 'tự soạn',
      })),
      keigo: async () => {
        const k = await loadKeigo();
        const verbs = Array.isArray(k) ? k : (k.verbs || []);
        return verbs.map((v) => ({
          slug: v.id, word: v.plain, reading: '',
          meaning_vi: `${v.meaning_vi} · 尊敬語 ${v.sonkeigo} · 謙譲語 ${v.kenjougo}`,
          example: v.teineigo || '', level_id: 'keigo', topic: 'Kính ngữ',
          explanation: v.note_vi || '', source: 'tự soạn', license: 'tự soạn',
        }));
      },
      kaiwa: async () => (await loadKaiwa()).map((c) => ({
        slug: c.id, word: c.title_vi, reading: '', meaning_vi: `Hội thoại ${c.level || ''}`,
        example: c.lines?.[0]?.jp || '', level_id: `jlpt-${(c.level || '').toLowerCase()}`,
        topic: 'Kaiwa', explanation: (c.lines || []).map((l) => `${l.speaker}: ${l.jp} — ${l.vi}`).join('\n'),
        source: 'tự soạn', license: 'tự soạn',
      })),
    };
    if (loaders[tab]) {
      setRows([]); setSource('crawled');
      loaders[tab]()
        .then((data) => {
          if (!alive) return;
          const jlptTabs = ['vocabulary', 'grammar', 'kanji', 'reading'];
          setRows(data.filter((r) => !lv || !jlptTabs.includes(tab) || r.level_id === levelId));
        })
        .catch(() => {});
    } else {
      setRows((SEED_LISTS[tab] || []).filter((r) => !levelId || r.level_id === levelId));
      setSource('seed');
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
        {rows.length} mục · nguồn {source === 'crawled' ? 'DB Supabase / kho tài liệu giấy phép mở + tự soạn (ghi nguồn từng mục)' : 'dữ liệu mẫu'}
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
                  onClick={() => (['vocabulary', 'grammar', 'kanji'].includes(tab) && onStudy ? onStudy(tab) : onOpen && onOpen(r, tab))}>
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
                {r.source && <p className="subtitle">Nguồn: {r.source} · Giấy phép: {r.license}</p>}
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
