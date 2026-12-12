import { useState } from 'react';

// Khung giao diện Mochi theo mockup: sidebar trái thu gọn được,
// drawer avatar đổi theme sáng/tối + màu chủ đạo.
const NAV = [
  { key: 'home', label: 'Trang chủ', icon: '⌂' },
  { key: 'learn', label: 'Học', icon: '📚' },
  { key: 'catalog', label: 'Danh mục học', icon: '🗂' },
  { key: 'srs', label: 'Ôn SRS', icon: '🔁' },
  { key: 'book', label: 'Sổ ôn tập', icon: '📒' },
];

const ACCENTS = [
  { name: 'San hô', value: '#ff5347' },
  { name: 'Vàng nắng', value: '#ffb020' },
  { name: 'Teal', value: '#00b8a9' },
  { name: 'Tím nho', value: '#7c5cff' },
  { name: 'Xanh trời', value: '#3e9bff' },
];

export default function Shell({ screen, setScreen, user, onLogin, onLogout, children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [dark, setDark] = useState(false);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? 'dark' : 'light';
  }

  function setAccent(v) {
    document.documentElement.style.setProperty('--accent', v);
  }

  return (
    <div className={`shell ${collapsed ? 'collapsed' : ''}`}>
      <aside className="sidebar">
        <div className="side-logo">
          <span className="logo-mark">も</span>
          {!collapsed && <strong>Mochi.</strong>}
          <button className="side-toggle" onClick={() => setCollapsed((v) => !v)}
            aria-label="Thu gọn menu">{collapsed ? '›' : '‹'}</button>
        </div>
        <nav className="side-nav">
          {NAV.map((n) => (
            <button key={n.key}
              className={`side-item ${screen === n.key ? 'active' : ''}`}
              onClick={() => setScreen(n.key)}>
              <span className="side-icon">{n.icon}</span>
              {!collapsed && <span>{n.label}</span>}
            </button>
          ))}
        </nav>
        <div className="side-foot">
          <button className="side-user" onClick={() => setDrawer(true)}>
            <span className="avatar">{user ? user.email[0].toUpperCase() : '?'}</span>
            {!collapsed && <span>{user ? user.email : 'Khách'}</span>}
          </button>
        </div>
      </aside>

      <div className="shell-main">{children}</div>

      {drawer && (
        <div className="drawer-backdrop" onClick={() => setDrawer(false)}>
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <span className="avatar big">{user ? user.email[0].toUpperCase() : '?'}</span>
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
                {ACCENTS.map((a) => (
                  <button key={a.value} title={a.name} className="accent-dot"
                    style={{ background: a.value }} onClick={() => setAccent(a.value)} />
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
