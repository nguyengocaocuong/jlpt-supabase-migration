import { useState } from 'react';

// Cài đặt đúng mockup: giao diện, hiển thị chữ Nhật, mục tiêu học.
// Lưu localStorage; đăng nhập sẽ đồng bộ user_settings.
const ACCENTS = ['#ff5347', '#ffb020', '#00b8a9', '#7c5cff', '#3e9bff'];
const KEY = 'mochi-settings-v1';

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}

export default function Settings({ user, onLogin, onLogout }) {
  const init = load();
  const [dark, setDark] = useState(init.dark || false);
  const [accent, setAccent] = useState(init.accent || ACCENTS[0]);
  const [fontSize, setFontSize] = useState(init.fontSize || 'Vừa');
  const [display, setDisplay] = useState(init.display || 'furigana');
  const [goal, setGoal] = useState(init.goal || 'JLPT N1 · 142 ngày');

  function save(next) {
    localStorage.setItem(KEY, JSON.stringify({ dark, accent, fontSize, display, goal, ...next }));
  }

  return (
    <main className="dash" style={{ maxWidth: 900 }}>
      <h1>Cài đặt</h1>
      <p className="subtitle">Giao diện, hiển thị chữ Nhật, mục tiêu học và tài khoản.</p>

      <section className="dash-card settings-card">
        <h2>Giao diện</h2>
        <div className="settings-row">
          <div><strong>Chế độ sáng / tối</strong><p>Đổi ngay toàn bộ giao diện</p></div>
          <button className="btn" onClick={() => {
            const next = !dark; setDark(next); save({ dark: next });
            document.documentElement.dataset.theme = next ? 'dark' : 'light';
          }}>{dark ? 'Tối' : 'Sáng'}</button>
        </div>
        <div className="settings-row">
          <div><strong>Màu chủ đạo</strong><p>Màu nút và điểm nhấn chính</p></div>
          <span className="accent-row">
            {ACCENTS.map((v) => (
              <button key={v} className="accent-dot" style={{ background: v, outline: accent === v ? '3px solid var(--ink)' : 'none' }}
                onClick={() => { setAccent(v); save({ accent: v }); document.documentElement.style.setProperty('--accent', v); }} />
            ))}
          </span>
        </div>
        <div className="settings-row">
          <div><strong>Cỡ chữ</strong><p>Áp dụng cho bài đọc và giải thích</p></div>
          <span className="chip-row">
            {['Nhỏ', 'Vừa', 'Lớn'].map((s) => (
              <button key={s} className={`level-chip ${fontSize === s ? 'current' : ''}`}
                onClick={() => { setFontSize(s); save({ fontSize: s }); }}>{s}</button>
            ))}
          </span>
        </div>
      </section>

      <section className="dash-card settings-card">
        <h2>Hiển thị chữ Nhật</h2>
        <div className="settings-row">
          <div><strong>Cách hiện từ vựng</strong><p>漢字 kèm furigana, chỉ kanji, hoặc hiragana</p></div>
          <span className="chip-row">
            {[['kanji', '漢字'], ['furigana', 'ふりがな'], ['hiragana', 'ひらがな']].map(([v, label]) => (
              <button key={v} className={`level-chip ${display === v ? 'current' : ''}`}
                onClick={() => { setDisplay(v); save({ display: v }); }}>{label}</button>
            ))}
          </span>
        </div>
        <div className="settings-row">
          <div><strong>Mục tiêu</strong><p>Kỳ thi và thời gian còn lại</p></div>
          <span className="tag coral">{goal}</span>
        </div>
      </section>

      <section className="dash-card settings-card">
        <h2>Tài khoản</h2>
        <div className="settings-row">
          <div>
            <strong>{user ? user.email : 'Chưa đăng nhập'}</strong>
            <p>{user ? 'Gói Free · tiến độ đồng bộ theo tài khoản' : 'Đăng nhập để đồng bộ tiến độ giữa các thiết bị'}</p>
          </div>
          {user
            ? <button className="btn" onClick={onLogout}>Đăng xuất</button>
            : <button className="btn primary" onClick={onLogin}>Đăng nhập</button>}
        </div>
      </section>
    </main>
  );
}
