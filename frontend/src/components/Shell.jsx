import { useEffect, useState } from 'react';
import { SEED_LISTS } from '../lib/seed.js';
import { realStreak, markCount, examCountdown } from '../lib/activity.js';
import { loadVocab, loadGrammar, loadKanji } from '../lib/crawled.js';
import Icon from './Icon.jsx';

// Khung giao diện Mochi đúng mockup: sidebar phân mục + thanh trên
// (tìm kiếm, streak, đếm ngược kỳ thi, avatar mở drawer cài đặt).
const NAV = [
  { key: 'home', label: 'Trang chủ', icon: 'home' },
  { key: 'learn', label: 'Học', icon: 'book' },
  { key: 'srs', label: 'Ôn tập', icon: 'refresh', badge: markCount() || null },
  { key: 'exams', label: 'Luyện đề', icon: 'pen' },
  { key: 'book', label: 'Sổ ôn tập', icon: 'bookmark' },
  { key: 'progress', label: 'Tiến độ', icon: 'chart' },
];

const PROGRAM_PILLS = [
  { key: 'jlpt', label: 'JLPT', sub: 'N5–N1', color: '#ff5347', soft: '#ffe9e6' },
  { key: 'bjt', label: 'BJT', sub: 'J5–J1+', color: '#7c5cff', soft: '#efe9ff' },
  { key: 'keigo', label: 'Tôn kính ngữ', sub: '', color: '#b97d00', soft: '#fff3d6' },
  { key: 'kaiwa', label: 'Kaiwa', sub: '', color: '#00897b', soft: '#e0f7f4' },
];

const ACCENTS = ['#ff5347', '#ffb020', '#00b8a9', '#7c5cff', '#3e9bff'];

export default function Shell({ screen, setScreen, user, onLogin, onLogout, onOpen, onProgram, children }) {
  const [query, setQuery] = useState('');
  const [pool, setPool] = useState([]);
  useEffect(() => {
    Promise.all([loadVocab(), loadGrammar(), loadKanji()]).then(([v, g, k]) => {
      setPool([
        ...v.map((x) => ({ slug: x.id, word: x.word, reading: x.reading, meaning_vi: x.meaning_vi, tab: 'vocabulary' })),
        ...g.map((x) => ({ slug: x.id, pattern: x.pattern, reading: '', meaning_vi: x.meaning_vi, tab: 'grammar' })),
        ...k.map((x) => ({ slug: x.id, word: x.kanji, reading: x.on, meaning_vi: x.meaning_vi, tab: 'kanji' })),
        ...Object.entries(SEED_LISTS).flatMap(([tab, rows]) => rows.map((r) => ({ ...r, tab }))),
      ]);
    }).catch(() => {});
  }, []);
  const results = query.trim() ? pool
    .filter((r) => `${r.word || r.pattern} ${r.reading || ''} ${r.meaning_vi}`
      .toLowerCase().includes(query.trim().toLowerCase()))
    .slice(0, 8) : [];
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [dark, setDark] = useState(false);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? 'dark' : 'light';
  }

  return (
    <div className={`shell ${collapsed ? 'collapsed' : ''}`}>
      <aside className="sidebar">
        <div className="side-logo">
          <img className="logo-img" src="/assets/mascot-main.webp" alt="Mochi" />
          {!collapsed && <strong>Mochi<span className="logo-dot">.</span></strong>}
        </div>
        <nav className="side-nav">
          {NAV.map((n) => (
            <button key={n.key}
              className={`side-item ${screen === n.key ? 'active' : ''}`}
              onClick={() => setScreen(n.key)}>
              <span className="side-icon"><Icon name={n.icon} /></span>
              {!collapsed && <span>{n.label}</span>}
              {!collapsed && n.badge && <span className="side-badge">{n.badge}</span>}
            </button>
          ))}
        </nav>

        {!collapsed && (
          <>
            <div className="side-section">CHƯƠNG TRÌNH</div>
            <div className="side-programs">
              {PROGRAM_PILLS.map((p) => (
                <button key={p.label} className="side-program" onClick={() => (onProgram ? onProgram(p.key) : setScreen('learn'))}>
                  <span className="program-pill" style={{ background: p.soft, color: p.color }}>{p.label}</span>
                  <span className="program-sub">{p.sub}</span>
                </button>
              ))}
            </div>
            <div className="side-section">CÁ NHÂN</div>
            <nav className="side-nav">
              <button className={`side-item ${screen === 'pricing' ? 'active' : ''}`} onClick={() => setScreen('pricing')}>
                <span className="side-icon"><Icon name="star" /></span><span>Gói Pro</span>
              </button>
              <button className={`side-item ${screen === 'settings' ? 'active' : ''}`} onClick={() => setScreen('settings')}>
                <span className="side-icon"><Icon name="gear" /></span><span>Cài đặt</span>
              </button>
            </nav>
          </>
        )}
      </aside>

      <div className="shell-main">
        <div className="topbar">
          <button className="topbar-toggle" onClick={() => setCollapsed((v) => !v)}
            aria-label="Thu gọn menu"><Icon name="panel" /></button>
          <div className="topbar-search">
            <Icon name="search" size={19} />
            <input placeholder="Tìm từ vựng, ngữ pháp, bài học…" value={query}
              onChange={(e) => setQuery(e.target.value)} />
            <kbd>Ctrl K</kbd>
            {!!results.length && (
              <div className="search-results">
                {results.map((r) => (
                  <button key={`${r.tab}-${r.slug}`} onClick={() => { setQuery(''); onOpen && onOpen(r, r.tab); }}>
                    <strong>{r.word || r.pattern}</strong>
                    <span>{r.meaning_vi}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <span className="topbar-chip streak"><Icon name="flame" size={17} /> {realStreak()} ngày</span>
          <span className="topbar-chip countdown">{examCountdown().days} ngày tới kỳ thi</span>
          <button className="topbar-avatar" onClick={() => setDrawer(true)}>
            <img src="/assets/mascot-main.webp" alt="Tài khoản" />
          </button>
        </div>
        {children}
      </div>

      {drawer && (
        <div className="drawer-backdrop" onClick={() => setDrawer(false)}>
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <img className="drawer-avatar" src="/assets/mascot-main.webp" alt="" />
              <div>
                <strong>{user ? user.email : 'Chưa đăng nhập'}</strong>
                <div className="subtitle">Gói Free</div>
              </div>
              <button className="btn" onClick={() => setDrawer(false)}>✕</button>
            </div>
            <div className="drawer-row">
              <span>Giao diện tối</span>
              <button className="btn" onClick={toggleTheme}>{dark ? 'Bật' : 'Tắt'}</button>
            </div>
            <div className="drawer-row">
              <span>Màu chủ đạo</span>
              <span className="accent-row">
                {ACCENTS.map((v) => (
                  <button key={v} className="accent-dot" style={{ background: v }}
                    onClick={() => document.documentElement.style.setProperty('--accent', v)} />
                ))}
              </span>
            </div>
            {user
              ? <button className="btn" onClick={() => { setDrawer(false); onLogout(); }}>Đăng xuất</button>
              : <button className="btn tab active" onClick={() => { setDrawer(false); onLogin(); }}>Đăng nhập</button>}
          </div>
        </div>
      )}
    </div>
  );
}
