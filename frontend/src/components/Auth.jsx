import { useState } from 'react';
import { signIn, signUp } from '../lib/learning.js';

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
    <div className="app">
      <header className="header">
        <button className="btn" onClick={onBack}>← Trang chủ</button>
        <h1>{mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}</h1>
        <p className="subtitle">Tài khoản để đồng bộ sổ ôn tập, SRS và tiến độ giữa các thiết bị.</p>
      </header>
      <main className="home" style={{ maxWidth: 440 }}>
        <label>Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            style={{ display: 'block', width: '100%', padding: 12, margin: '6px 0 14px' }} />
        </label>
        <label>Mật khẩu
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            style={{ display: 'block', width: '100%', padding: 12, margin: '6px 0 14px' }} />
        </label>
        {msg && <p className="notice">{msg}</p>}
        <button className="btn tab active" disabled={busy || !email || !password} onClick={submit}>
          {busy ? 'Đang xử lý…' : mode === 'login' ? 'Đăng nhập' : 'Đăng ký'}
        </button>
        <p>
          {mode === 'login' ? 'Chưa có tài khoản? ' : 'Đã có tài khoản? '}
          <button className="btn" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'Đăng ký' : 'Đăng nhập'}
          </button>
        </p>
      </main>
    </div>
  );
}
