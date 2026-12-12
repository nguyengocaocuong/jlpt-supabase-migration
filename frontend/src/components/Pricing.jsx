import { useState } from 'react';

// Gói cước + checkout giao diện. Thanh toán thật cần backend giữ
// secret key (VietQR/MoMo) — nút thanh toán ghi rõ trạng thái chờ.
const PLANS = [
  { name: 'Free', price: '0đ', per: 'mãi mãi', color: '#3e9bff',
    features: ['Luyện đề cơ bản', 'Xem đáp án đúng/sai', 'Ôn SRS giới hạn mỗi ngày', 'Danh sách từ vựng/ngữ pháp'] },
  { name: 'Pro tháng', price: '99.000đ', per: '/tháng', color: '#ff5347', hot: true,
    features: ['Giải thích từng phương án sai', 'SRS không giới hạn', 'Bài học điểm yếu cá nhân', 'Đọc hiểu chú thích đầy đủ', 'Báo cáo tuần'] },
  { name: 'Pro năm', price: '599.000đ', per: '/năm', color: '#7c5cff',
    features: ['Toàn bộ Pro tháng', 'Tiết kiệm 50% so với theo tháng', 'Ưu tiên tính năng mới'] },
];

export default function Pricing({ setScreen }) {
  const [plan, setPlan] = useState(PLANS[1]);
  const [method, setMethod] = useState('VietQR');
  const [done, setDone] = useState(false);
  return (
    <main className="dash">
      <h1>Gói Pro — hiểu vì sao mình sai</h1>
      <p className="subtitle">Free giúp biết sai. Pro giúp hiểu vì sao sai và sửa đúng điểm yếu. Không quảng cáo, hủy bất cứ lúc nào.</p>
      <div className="plan-grid">
        {PLANS.map((p) => (
          <section key={p.name} className={`dash-card plan-card ${plan.name === p.name ? 'selected' : ''}`}
            style={{ borderColor: plan.name === p.name ? p.color : undefined }}>
            {p.hot && <span className="tag coral">Được chọn nhiều nhất</span>}
            <h2>{p.name}</h2>
            <div className="plan-price" style={{ color: p.color }}>{p.price}<span>{p.per}</span></div>
            <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            <button className="btn primary" style={{ background: p.color, borderColor: p.color, boxShadow: '0 3px 0 rgba(0,0,0,.2)' }}
              onClick={() => setPlan(p)}>Chọn gói này</button>
          </section>
        ))}
      </div>

      <section className="dash-card" style={{ marginTop: 22, maxWidth: 720 }}>
        <h2 style={{ marginTop: 0 }}>Thanh toán {plan.name} · {plan.price}{plan.per}</h2>
        <div className="list-row">
          {['VietQR', 'MoMo', 'Thẻ quốc tế'].map((m) => (
            <button key={m} className={`level-chip ${method === m ? 'current' : ''}`}
              onClick={() => setMethod(m)}>{m}</button>
          ))}
        </div>
        {done ? (
          <p style={{ marginTop: 18 }}>
            <strong>Đã ghi nhận lựa chọn.</strong> Cổng thanh toán thật đang chờ nối
            backend giữ khóa bí mật, chưa trừ tiền của bạn.
          </p>
        ) : (
          <button className="btn primary" style={{ marginTop: 18 }} onClick={() => setDone(true)}>
            Thanh toán bằng {method}
          </button>
        )}
        <p className="subtitle" style={{ marginTop: 14 }}>
          Hoàn tiền trong 7 ngày nếu chưa dùng tính năng Pro. Giá đang là đề xuất, chốt trước khi mở bán.
        </p>
        <button className="btn" onClick={() => setScreen('home')}>Để sau, học tiếp đã</button>
      </section>
    </main>
  );
}
