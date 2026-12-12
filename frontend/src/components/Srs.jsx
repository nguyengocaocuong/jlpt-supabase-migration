import { useEffect, useState } from 'react';
import { fetchDueCards, gradeCard } from '../lib/learning.js';

// Ôn SRS: thẻ đến hạn từ srs_states, lật xem nghĩa, chấm 4 mức.
export default function Srs({ user, onBack, onLogin }) {
  const [cards, setCards] = useState(null);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) return;
    fetchDueCards(user.id).then(setCards).catch((e) => setError(e.message));
  }, [user]);

  if (!user) {
    return (
      <div className="app">
        <header className="header">
          <button className="btn" onClick={onBack}>← Trang chủ</button>
          <h1>Ôn tập SRS</h1>
          <p className="subtitle">Đăng nhập để ôn các mục bạn đã đánh dấu chưa biết.</p>
          <button className="btn tab active" onClick={onLogin}>Đăng nhập</button>
        </header>
      </div>
    );
  }

  const card = cards && cards[idx];

  async function grade(g) {
    await gradeCard(user.id, card.state, g).catch((e) => setError(e.message));
    setFlipped(false);
    setIdx((i) => i + 1);
  }

  return (
    <div className="app">
      <header className="header">
        <button className="btn" onClick={onBack}>← Trang chủ</button>
        <h1>Ôn tập SRS</h1>
        <p className="subtitle">
          {cards === null ? 'Đang tải thẻ đến hạn…'
            : idx >= cards.length ? 'Hết thẻ đến hạn. Làm tốt lắm!'
              : `Thẻ ${idx + 1} / ${cards.length}`}
        </p>
      </header>
      <main className="home" style={{ maxWidth: 560 }}>
        {error && <p className="notice">{error}</p>}
        {card && (
          <div className="group-card" style={{ textAlign: 'center', padding: 36 }}>
            <div style={{ fontSize: 34, fontWeight: 700 }}>
              {card.item.word
                ? <ruby>{card.item.word}<rt>{card.item.reading}</rt></ruby>
                : card.item.pattern}
            </div>
            {flipped ? (
              <>
                <p style={{ fontSize: 20 }}>{card.item.meaning_vi}</p>
                {card.item.explanation && <p className="subtitle">{card.item.explanation}</p>}
                <div className="chip-row" style={{ justifyContent: 'center' }}>
                  <button className="btn" onClick={() => grade(0)}>Quên</button>
                  <button className="btn" onClick={() => grade(1)}>Khó</button>
                  <button className="btn" onClick={() => grade(2)}>Nhớ</button>
                  <button className="btn" onClick={() => grade(3)}>Dễ</button>
                </div>
              </>
            ) : (
              <button className="btn tab active" onClick={() => setFlipped(true)}>Xem nghĩa</button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
