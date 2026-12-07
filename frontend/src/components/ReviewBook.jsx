// Sổ ôn tập — danh sách câu sai / câu đánh dấu "không biết" + ôn lại.
// Entry: { questionId, examId, sectionId, partId, reason: 'wrong'|'unknown', addedAt }
import { useState } from 'react';
import QuestionView from './QuestionView.jsx';

export function ReviewBookList({ entries, onPractice, onRemove, onClear, onBack }) {
  const [filter, setFilter] = useState('all'); // all | wrong | unknown
  const shown = entries.filter((e) => filter === 'all' || e.reason === filter);
  const wrongCount = entries.filter((e) => e.reason === 'wrong').length;
  const unknownCount = entries.filter((e) => e.reason === 'unknown').length;

  return (
    <div className="book">
      <div className="book-head">
        <button className="btn small" onClick={onBack}>← Về trang chủ</button>
        <h2>📒 Sổ ôn tập ({entries.length} câu)</h2>
      </div>
      <p className="book-note">
        Câu làm sai và câu đánh dấu "không biết" tự gom vào đây mỗi lần nộp bài.
        Ôn lại: trả lời đúng thì câu tự rời khỏi sổ.
      </p>
      <div className="book-filters">
        <button className={`btn small ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
          Tất cả ({entries.length})
        </button>
        <button className={`btn small ${filter === 'wrong' ? 'active' : ''}`} onClick={() => setFilter('wrong')}>
          Chỉ câu sai ({wrongCount})
        </button>
        <button className={`btn small ${filter === 'unknown' ? 'active' : ''}`} onClick={() => setFilter('unknown')}>
          Chỉ câu chưa biết ({unknownCount})
        </button>
        {entries.length > 0 && (
          <button className="btn small danger" onClick={onClear}>Xóa sổ ôn tập</button>
        )}
      </div>
      {entries.length === 0 ? (
        <div className="empty">Sổ đang trống — làm bài và nộp để câu sai / câu chưa biết tự gom vào đây.</div>
      ) : (
        <>
          <button className="btn primary" onClick={() => onPractice(filter)} disabled={shown.length === 0}>
            ▶ Ôn lại {filter === 'all' ? 'tất cả' : filter === 'wrong' ? 'câu sai' : 'câu chưa biết'} ({shown.length} câu)
          </button>
          <ul className="book-list">
            {shown.map((e) => (
              <li key={e.questionId} className="book-item">
                <span className={`book-reason ${e.reason}`}>
                  {e.reason === 'wrong' ? '❌ Sai' : '? Chưa biết'}
                </span>
                <span className="book-id">{e.questionId}</span>
                <span className="book-exam">{e.examId}</span>
                <button className="btn small danger" onClick={() => onRemove(e.questionId)} title="Bỏ câu này khỏi sổ">×</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

// Ôn lại các câu trong sổ: trả lời từng câu; đúng → câu tự rời sổ ngay.
export function ReviewQuiz({ questions, onCorrect, onDone }) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState({}); // qid -> đã xem đáp án
  const [scriptOpen, setScriptOpen] = useState({});
  const [results, setResults] = useState({}); // qid -> true/false
  const q = questions[idx];

  function selectAnswer(qid, i) {
    if (results[qid] !== undefined) return; // đã chấm câu này thì không đổi nữa
    setAnswers((p) => ({ ...p, [qid]: i }));
    const correct = q.answer !== null && q.answer !== undefined && i === q.answer;
    setResults((p) => ({ ...p, [qid]: correct }));
    setChecked((p) => ({ ...p, [qid]: true }));
    if (correct) onCorrect(qid);
  }

  if (!q) {
    return (
      <div className="book">
        <h2>📒 Ôn lại Sổ ôn tập</h2>
        <div className="empty">Không có câu nào để ôn.</div>
        <button className="btn primary" onClick={onDone}>Quay lại Sổ ôn tập</button>
      </div>
    );
  }

  const doneCount = Object.keys(results).length;
  const correctCount = Object.values(results).filter(Boolean).length;

  return (
    <div className="book-quiz">
      <div className="book-head">
        <button className="btn small" onClick={onDone}>← Quay lại Sổ ôn tập</button>
        <h2>📒 Ôn lại — câu {idx + 1} / {questions.length}</h2>
        <span className="book-progress">Đã ôn: {doneCount} · Đúng: {correctCount}</span>
      </div>
      <div className="sheet-grid review-nav">
        {questions.map((qq, i) => {
          let cls = 'sheet-cell';
          if (results[qq.id] === true) cls += ' correct-cell';
          else if (results[qq.id] === false) cls += ' wrong-cell';
          if (i === idx) cls += ' current';
          return (
            <button key={qq.id} className={cls} onClick={() => setIdx(i)}>
              {qq.number}
            </button>
          );
        })}
      </div>
      <QuestionView
        q={q}
        selected={answers[q.id]}
        onSelect={selectAnswer}
        review={false}
        showAnswer={!!checked[q.id]}
        onToggleShowAnswer={() => setChecked((p) => ({ ...p, [q.id]: !p[q.id] }))}
        unknown={false}
        onToggleUnknown={() => {}}
        showScript={!!scriptOpen[q.id]}
        onToggleScript={() => setScriptOpen((p) => ({ ...p, [q.id]: !p[q.id] }))}
      />
      <div className="nav-buttons">
        <button className="btn" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>← Câu trước</button>
        <span className="nav-pos">Câu {idx + 1} / {questions.length}</span>
        {idx < questions.length - 1 ? (
          <button className="btn primary" onClick={() => setIdx(idx + 1)}>Câu sau →</button>
        ) : (
          <button className="btn primary" onClick={onDone}>Xong — quay lại Sổ ôn tập</button>
        )}
      </div>
    </div>
  );
}
