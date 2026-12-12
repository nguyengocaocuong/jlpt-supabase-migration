import { useEffect, useState } from 'react';
import { fetchDueCards, gradeCard } from '../lib/learning.js';
import { SEED, SEED_CARDS } from '../lib/seed.js';

// Ôn tập đúng mockup: chip còn bao nhiêu mục, thanh tiến độ, thẻ câu
// hỏi lớn, lựa chọn, hộp giải thích, 4 nút chấm lớn. Có thẻ thật từ
// DB khi đăng nhập; chưa có thì chạy thẻ mẫu để xem luồng.
export default function Srs({ user, onBack }) {
  const [cards, setCards] = useState(null);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    if (!user) { setCards(SEED_CARDS); setDemo(true); return; }
    fetchDueCards(user.id)
      .then((due) => {
        if (due.length) {
          setCards(due.map((c) => ({
            type: c.state.entity_type === 'grammar' ? 'Ngữ pháp' : 'Từ vựng',
            front: c.item.word || c.item.pattern,
            sub: c.item.reading || '',
            answerText: c.item.meaning_vi,
            explain: c.item.explanation || '',
            state: c.state,
          })));
        } else { setCards(SEED_CARDS); setDemo(true); }
      })
      .catch(() => { setCards(SEED_CARDS); setDemo(true); });
  }, [user]);

  const card = cards && cards[idx];
  const total = demo ? SEED.due.total : (cards?.length || 0);

  async function grade(g) {
    if (user && card.state) await gradeCard(user.id, card.state, g).catch(() => {});
    setPicked(null);
    setIdx((i) => i + 1);
  }

  return (
    <main className="dash srs-page">
      <div className="srs-head">
        <h1>Ôn tập</h1>
        <span className="tag" style={{ background: '#fff3d6', color: '#b97d00' }}>Còn {Math.max(total - idx, 0)} mục</span>
        <span className="tag" style={{ background: '#e3f0ff', color: '#3e9bff' }}>Từ vựng {SEED.due.vocab}</span>
        <span className="tag coral">Ngữ pháp {SEED.due.grammar}</span>
        <span className="tag teal">Câu sai {SEED.due.wrong}</span>
        <button className="srs-end" onClick={onBack}>Kết thúc sớm ✕</button>
      </div>
      {demo && <p className="subtitle">Thẻ mẫu để xem luồng — đăng nhập và đánh dấu mục chưa biết để ôn thẻ thật của bạn.</p>}
      <div className="progress srs-progress">
        <span style={{ width: `${cards ? (idx / Math.max(cards.length, 1)) * 100 : 0}%`, background: 'var(--accent)' }} />
      </div>

      {cards && idx >= cards.length && (
        <section className="dash-card srs-card" style={{ textAlign: 'center' }}>
          <img src="/assets/mascot-celebrate.webp" alt="" style={{ width: 160, borderRadius: 24 }} />
          <h2>Hết thẻ đến hạn. Làm tốt lắm!</h2>
          <button className="btn primary" onClick={onBack}>Về trang chủ</button>
        </section>
      )}

      {card && (
        <>
          <section className="dash-card srs-card">
            <div style={{ textAlign: 'center' }}>
              <span className="tag coral">{card.type}</span>
            </div>
            <div className="srs-front">{card.front}</div>
            {card.sub && <p className="srs-sub">{card.sub}</p>}

            {card.options ? (
              <div className="srs-options">
                {card.options.map((op, i) => (
                  <button key={op}
                    className={`srs-option ${picked === i ? (i === card.answer ? 'correct' : 'wrong') : ''}`}
                    onClick={() => setPicked(i)}>{op}</button>
                ))}
              </div>
            ) : (
              picked === null && (
                <div style={{ textAlign: 'center' }}>
                  <button className="btn primary" onClick={() => setPicked(0)}>Xem nghĩa</button>
                </div>
              )
            )}

            {picked !== null && (
              <div className="srs-explain">
                <img src="/assets/mascot-celebrate.webp" alt="" />
                <div>
                  <strong>
                    {card.options
                      ? (picked === card.answer ? 'Chính xác!' : 'Chưa đúng, xem lại nhé')
                      : card.answerText}
                  </strong>
                  {card.explain && <p>{card.explain}</p>}
                </div>
              </div>
            )}
          </section>

          {picked === null && <p className="subtitle" style={{ textAlign: 'center' }}>Chọn một đáp án để xem giải thích, rồi chấm mức nhớ của bạn.</p>}
          {picked !== null && (<div className="srs-grades">
            <button className="srs-grade" onClick={() => grade(0)}>Quên rồi<span>10 phút nữa</span></button>
            <button className="srs-grade" onClick={() => grade(1)}>Khó<span>1 ngày</span></button>
            <button className="srs-grade primary" onClick={() => grade(2)}>Nhớ<span>3 ngày</span></button>
            <button className="srs-grade teal" onClick={() => grade(3)}>Dễ<span>7 ngày</span></button>
          </div>)}
          <p className="srs-keys">Phím tắt: 1–4 chọn đáp án · Space hiện giải thích · Enter sang thẻ tiếp</p>
        </>
      )}
    </main>
  );
}
