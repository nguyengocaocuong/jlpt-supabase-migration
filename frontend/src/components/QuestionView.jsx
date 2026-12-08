// QuestionView — hiển thị 1 câu hỏi (dùng chung cho Quiz, Result review,
// Sổ ôn tập). Port từ app cũ, thêm:
//   - "Xem đáp án" ngay khi đang làm (showAnswer): hiện đáp án đúng +
//     giải thích nhưng vẫn đổi được đáp án trước khi nộp.
//   - Đánh dấu "Không biết làm" (unknown).
//   - Ảnh: render `q.images` + ảnh nhúng markdown ![alt](url) trong
//     stem/passage; ảnh lỗi (404) hiện placeholder text, không crash.
import { useMemo, useState } from 'react';
import { audioUrl } from '../lib/exam.js';
import { splitExplanation, renderInline } from '../lib/explanation.jsx';

// Ảnh an toàn: lazy-load, giới hạn chiều rộng theo màn hình; lỗi tải
// (404, file chưa có) thì hiện placeholder text thay vì vỡ layout.
export function SafeImage({ src, alt }) {
  const [failed, setFailed] = useState(false);
  if (!src) return null;
  if (failed) {
    return (
      <div className="img-missing">
        🖼️ Không tải được ảnh{alt ? ` (${alt})` : ''} — file ảnh chưa có, sẽ cập nhật sau.
      </div>
    );
  }
  return (
    <img
      className="q-img"
      src={src}
      alt={alt || 'Hình minh họa câu hỏi'}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

// Gạch dưới từ mục tiêu (q.target) trong thân câu — như bản tĩnh cũ
// (.tgt: underline 2px). Chỉ lần xuất hiện đầu tiên.
function highlightTarget(text, target, keyPrefix) {
  if (!target || !text || !text.includes(target)) return text;
  const idx = text.indexOf(target);
  return [
    <span key={`${keyPrefix}-a`}>{text.slice(0, idx)}</span>,
    <span key={`${keyPrefix}-t`} className="tgt">{target}</span>,
    <span key={`${keyPrefix}-b`}>{text.slice(idx + target.length)}</span>,
  ];
}

// Từ mục tiêu trong thân câu: ưu tiên q.target; dữ liệu hiện tại không
// có field này nên [xxx] trong thân câu chính là từ gạch dưới (kiểu đề
// 問題1) — bỏ ngoặc và gạch dưới từ đó, như bản tĩnh cũ.
function formatStemText(text, target, bracketTarget, keyPrefix) {
  if (target && text.includes(target)) return highlightTarget(text, target, keyPrefix);
  if (bracketTarget && (text.includes('[') || text.includes('［'))) {
    // Ngoặc nửa độ rộng [xxx] lẫn toàn độ rộng ［xxx］ (dữ liệu 2025-12
    // dùng ngoặc toàn độ rộng).
    const parts = text.split(/[［\[]([^］\]]+)[］\]]/g);
    if (parts.length > 1) {
      return parts.map((p, i) =>
        i % 2 === 1
          ? <span key={`${keyPrefix}-${i}`} className="tgt">{p}</span>
          : <span key={`${keyPrefix}-${i}`}>{p}</span>,
      );
    }
  }
  return text;
}

// Tách ảnh markdown ![alt](url) trong text thành các đoạn text + <img>.
// HTML <img> thô trong text KHÔNG được chèn dạng HTML (tránh XSS) —
// hiện nguyên văn như text; muốn hiển thị ảnh thì dùng markdown hoặc
// field `images` (xem frontend/README.md mục "Ảnh trong đề bài").
export function renderRichText(text, target, bracketTarget) {
  if (!text) return null;
  const pattern = /!\[([^\]]*)\]\(([^)]+)\)/g;
  const parts = [];
  let last = 0;
  let m;
  let key = 0;
  while ((m = pattern.exec(text)) !== null) {
    if (m.index > last) parts.push(<span key={key++}>{formatStemText(text.slice(last, m.index), target, bracketTarget, `t${key}`)}</span>);
    parts.push(<SafeImage key={key++} src={m[2]} alt={m[1]} />);
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(<span key={key++}>{formatStemText(text.slice(last), target, bracketTarget, `t${key}`)}</span>);
  return parts.length > 0 ? parts : text;
}

// Giải thích đáp án tách khối như bản tĩnh cũ (xem src/lib/explanation.js):
// hộp đáp án đúng xanh lá, khối dịch nghiêng nền xám, dòng sai/đúng thụt
// với viền trái đỏ/xanh + ✗/✓, hộp ghi chú vàng, hộp cảnh báo đỏ.
function ExplanationBlocks({ explanation }) {
  const segments = useMemo(() => splitExplanation(explanation), [explanation]);
  if (!segments.length) {
    return <div className="expl-block expl-empty">Chưa có giải thích cho câu này.</div>;
  }
  return segments.map((seg, i) => {
    const mark = seg.kind === 'wrong' ? '✗' : seg.kind === 'right' ? '✓' : null;
    return (
      <div key={i} className={`expl-block expl-${seg.kind}`}>
        {mark && <span className="expl-mark">{mark}</span>}
        {seg.label && <strong className="expl-label">{seg.label} </strong>}
        {renderInline(seg.text, `e${i}`, seg.answerTerm)}
      </div>
    );
  });
}

export default function QuestionView({
  q, selected, onSelect, review, showAnswer, onToggleShowAnswer,
  unknown, onToggleUnknown, showScript, onToggleScript, disabled,
}) {
  const [audioMissing, setAudioMissing] = useState(false);
  const src = audioUrl(q);
  const passage = q.passageRef
    ? (q.passages || []).find((p) => p.label === q.passageRef)
    : (q.passages || [])[0];
  const isListening = q.partType === 'listening';
  const hasKey = q.answer !== null && q.answer !== undefined;
  const showKey = review || showAnswer; // hiện đáp án đúng + giải thích
  const isCorrect = showKey && hasKey && selected === q.answer;
  const isWrong = showKey && hasKey && selected !== undefined && selected !== null && selected !== q.answer;
  const canChange = !review && !disabled;

  const optionButtons = (count) => Array.from({ length: count }, (_, i) => i).map((i) => {
    let cls = 'opt';
    if (selected === i) cls += ' selected';
    if (showKey && hasKey) {
      if (i === q.answer) cls += ' correct';
      else if (selected === i && i !== q.answer) cls += ' wrong';
    }
    const label = q.options && q.options[i] !== undefined
      ? q.options[i]
      : `Lựa chọn ${i + 1} (được đọc trong file nghe — không in trên giấy)`;
    return (
      <button key={i} className={cls} onClick={() => canChange && onSelect(q.id, i)} disabled={!canChange}>
        <span className="opt-num">{i + 1}</span>
        <span className="opt-text">{label}</span>
        {showKey && hasKey && i === q.answer && <span className="opt-mark">✓ Đáp án đúng</span>}
        {showKey && hasKey && selected === i && i !== q.answer && <span className="opt-mark">✗ Bạn đã chọn</span>}
      </button>
    );
  });

  return (
    <div className="qcard">
      {passage && (
        <details className="passage" open>
          <summary>📖 Đoạn đọc {passage.label ? `(${passage.label})` : ''} — bấm để thu gọn/mở rộng</summary>
          <div className="passage-text">{renderRichText(passage.text)}</div>
          {passage.images && passage.images.length > 0 && (
            <div className="q-images">
              {passage.images.map((url, i) => <SafeImage key={i} src={url} alt={`Hình đoạn đọc ${i + 1}`} />)}
            </div>
          )}
          {passage.note && <div className="passage-note">{passage.note}</div>}
        </details>
      )}

      <div className="q-head">
        <span className="q-num">Câu {q.number}</span>
        <span className="q-part">{q.partTitle} · {q.sectionNameVi || ''}</span>
        {q.answerDisputed && <span className="badge-disputed">⚠️ Đáp án gây tranh cãi giữa các nguồn</span>}
        {unknown && <span className="badge-unknown">? Không biết làm</span>}
        {q.reason === 'wrong' && <span className="badge-wrong">Đã làm sai trước đây</span>}
        {q.reason === 'unknown' && <span className="badge-unknown">Đã đánh dấu không biết trước đây</span>}
      </div>

      {isListening && (
        <div className="audio-box">
          <div className="audio-title">🔊 Nghe — {q.partTitle} {typeof q.number === 'string' ? q.number : `${q.number}番`}</div>
          {src && !audioMissing ? (
            <audio
              controls
              controlsList="nodownload"
              src={src}
              preload="metadata"
              onError={() => setAudioMissing(true)}
            >
              Trình duyệt của bạn không hỗ trợ phát audio.
            </audio>
          ) : (
            <div className="audio-missing">Chưa có file audio cho câu này — sẽ cập nhật sau khi có file nghe. Hiện chỉ làm được phần lựa chọn in trên giấy.</div>
          )}
          {review && (
            <div className="script-box">
              <button className="btn small" onClick={onToggleScript}>
                {showScript ? 'Ẩn script nghe' : 'Xem script nghe'}
              </button>
              {showScript && (
                <div className="script-text">
                  {q.script ? q.script : 'Chưa có script cho câu này — sẽ cập nhật sau.'}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {q.images && q.images.length > 0 && (
        <div className="q-images">
          {q.images.map((url, i) => <SafeImage key={i} src={url} alt={`Hình minh họa câu ${q.number}`} />)}
        </div>
      )}

      {q.stem && <div className="stem">{renderRichText(q.stem, q.target, true)}</div>}
      {!q.stem && !isListening && <div className="stem muted">(Không có đề bài in sẵn — xem đoạn đọc ở trên.)</div>}

      <div className="options">
        {q.options && q.options.length > 0
          ? optionButtons(q.options.length)
          : optionButtons(q.optionCount || 4)}
      </div>

      {!review && (
        <div className="q-tools">
          <button className="btn small" onClick={onToggleShowAnswer}>
            {showAnswer ? 'Ẩn đáp án' : 'Xem đáp án'}
          </button>
          <button className={`btn small ${unknown ? 'active' : ''}`} onClick={onToggleUnknown}>
            {unknown ? '✓ Đã đánh dấu không biết' : 'Không biết làm'}
          </button>
        </div>
      )}

      {showKey && (
        <div className="review-box">
          <div className="expl-head">Giải thích chi tiết</div>
          {!hasKey && <div className="unscored">Chưa có đáp án cho câu này nên chưa chấm được.</div>}
          {hasKey && selected === undefined && <div className="q-verdict muted">Bạn chưa trả lời câu này.</div>}
          {hasKey && isCorrect && <div className="q-verdict ok">✅ Bạn trả lời đúng.</div>}
          {hasKey && isWrong && <div className="q-verdict bad">❌ Bạn trả lời sai. Đáp án đúng là {q.answer + 1}.</div>}
          {q.explanation
            ? <ExplanationBlocks explanation={q.explanation} />
            : <div className="expl-block expl-empty">Chưa có giải thích cho câu này.</div>}
          {q.answerSource && <div className="answer-source">Nguồn đáp án: {q.answerSource}</div>}
        </div>
      )}
    </div>
  );
}
