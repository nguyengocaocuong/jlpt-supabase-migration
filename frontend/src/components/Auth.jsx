import { useState } from 'react';
import { signIn, signUp } from '../lib/learning.js';

// Màn đăng nhập đúng mockup: nền chấm bi, mascot trái, thẻ form phải.
export default function Auth({ onBack, onDone }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true); setMsg(null);
    try {
      if (mode === 'login') {
        await signIn(email.trim(), password);
        onDone();
      } else {
        const data = await signUp(email.trim(), password);
        if (data.session) onDone();
        else setMsg('Đã tạo tài khoản. Kiểm tra hộp thư để xác nhận email rồi đăng nhập.');
      }
    } catch (e) {
      setMsg(e.message || 'Có lỗi, thử lại sau.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <button className="auth-logo" onClick={onBack}>
        <img src="/assets/mascot-main.webp" alt="" />
        <strong>Mochi<span className="logo-dot">.</span></strong>
      </button>
      <div className="auth-grid">
        <div className="auth-hero">
          <img src="/assets/mascot-main.webp" alt="Mochi" />
          <h1>Mochi chờ bạn từ nãy giờ</h1>
          <p>Đăng nhập để tiếp tục đúng bài đang dở và lịch ôn hôm nay.</p>
        </div>
        <div className="auth-card">
          <div className="auth-tabs">
            <button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Đăng nhập</button>
            <button className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Đăng ký</button>
          </div>
          <label>Email
            <input type="email" value={email} placeholder="ban@example.com"
              onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label>Mật khẩu
            <input type="password" value={password}
              onChange={(e) => setPassword(e.target.value)} />
          </label>
          {msg && <p className="notice">{msg}</p>}
          <button className="btn primary auth-submit" disabled={busy || !email || !password} onClick={submit}>
            {busy ? 'Đang xử lý…' : mode === 'login' ? 'Đăng nhập →' : 'Tạo tài khoản →'}
          </button>
          <p className="auth-foot">Quên mật khẩu? · Điều khoản · Quyền riêng tư</p>
        </div>
      </div>
    </div>
  );
}
