// Tách giải thích đáp án — port từ explSegments()/explKind() của bản
// HTML tĩnh cũ (luyen-thi-jlpt-n1). Dữ liệu gốc là 1 đoạn văn dài trong
// JSON; bản cũ không render nó như một khối đều mà tách theo nhãn thành
// các khối có cấu trúc, mỗi khối một kiểu trình bày riêng:
//   lead   — phần mở đầu trước nhãn đầu tiên (từ cần xét, từ mục tiêu...)
//   trans  — "Dịch:" / "Dịch câu:" (khối dịch, nền xám, in nghiêng)
//   answer — "Đáp án đúng là" / "Đáp án:" / "Câu N đúng:" (hộp xanh lá)
//   wrong  — "Lựa chọn N" / "Câu N sai:" / "Vì sao các ... sai:" / số ①②③④
//            (dòng thụt, viền trái đỏ, tiền tố ✗)
//   right  — lựa chọn đúng trong nhóm (viền trái xanh, tiền tố ✓)
//   note   — "Dễ nhầm:" / "Từ dễ nhầm:" / "Mẹo:" (hộp vàng)
//   sub    — "Cụm hay gặp:" / "Đây là ..." (dòng thụt, viền trái xám)
//   warn   — "Lưu ý:" / "Đáp án theo" (hộp đỏ nhạt, cảnh báo nguồn đáp án)
// Nội dung gốc KHÔNG được sửa — chỉ thay đổi cách tách và trình bày.
import React from 'react';

// Nhãn tách đoạn, theo thứ tự ưu tiên khi trùng vị trí (nhãn dài hơn
// thắng, vd "Đáp án đúng là" thắng "Đáp án:").
const MARKERS = [
  { re: /Đáp án đúng là|Đáp án là|Đáp án:/, kind: 'answer' },
  { re: /Câu \d+ đúng[:：]/, kind: 'answer' },
  { re: /Câu \d+ sai[:：]/, kind: 'wrong' },
  { re: /Vì sao các (?:câu|đáp án) khác sai:/, kind: 'wrong' },
  { re: /Lựa chọn \d+/, kind: 'wrong' },
  { re: /Dịch(?: câu)?:/, kind: 'trans' },
  { re: /Dễ nhầm:|Từ dễ nhầm:/, kind: 'note' },
  { re: /Cụm hay gặp:/, kind: 'sub' },
  { re: /Lưu ý:|Đáp án theo/, kind: 'warn' },
  { re: /Mẹo[:：]/, kind: 'note' },
  { re: /Đây là /, kind: 'sub' },
];

// Tìm nhãn sớm nhất trong text từ vị trí `from`. Trả về null nếu không có.
function findNextMarker(text, from) {
  let best = null;
  for (const m of MARKERS) {
    const re = new RegExp(m.re.source, 'g');
    re.lastIndex = from;
    const hit = re.exec(text);
    if (!hit) continue;
    if (
      !best ||
      hit.index < best.index ||
      (hit.index === best.index && hit[0].length > best.text.length)
    ) {
      best = { index: hit.index, text: hit[0], kind: m.kind };
    }
  }
  return best;
}

// Tách các lựa chọn con trong một đoạn 'wrong'/'answer' tại dấu "; "
// hoặc dấu câu trước số thứ tự (vd "Lựa chọn 1. ...; 2. ..." hay
// "② ... ① ...; ③ ..."). Trả về mảng { kind, label, text }.
function splitOptionLines(seg) {
  const splitRe = /;\s+(?=(?:\d+\.|[①②③④])\s)|(?<=[.;。])\s+(?=[①②③④]\s)/;
  const parts = seg.text.split(splitRe);
  if (parts.length <= 1) return [seg];
  return parts.map((p, i) => {
    const t = p.trim();
    if (i === 0) return { ...seg, text: t };
    const labelMatch = t.match(/^(?:Lựa chọn \d+|\d+\.|[①②③④])/);
    let kind = 'sub';
    if (/sai|không liên quan|không hợp|không dùng|không phải/.test(t)) kind = 'wrong';
    else if (/đúng/.test(t.slice(0, 60))) kind = 'right';
    // Bỏ số thứ tự khỏi text vì đã hiện ở nhãn (tránh "3. 3. ...").
    const body = labelMatch ? t.slice(labelMatch[0].length).replace(/^\.\s*/, '').trim() : t;
    return { kind, label: labelMatch ? labelMatch[0] : null, text: body };
  });
}

// Tách phần "Vì sao các ... sai:" thành tiêu đề + từng dòng ①②③④.
function splitWhyWrong(seg) {
  const m = seg.text.match(/^(Vì sao các (?:câu|đáp án) khác sai:)\s*/);
  if (!m) return [seg];
  const rest = seg.text.slice(m[0].length);
  const lines = rest.split(/(?=[①②③④]\s)/).map((s) => s.trim()).filter(Boolean);
  if (lines.length <= 1) return [seg];
  return [
    { kind: 'wrong', label: m[1], text: '' },
    ...lines.map((line) => {
      const lm = line.match(/^[①②③④]/);
      return {
        kind: 'wrong',
        label: lm ? lm[0] : null,
        text: lm ? line.slice(1).replace(/^\.\s*/, '').trim() : line,
      };
    }),
  ];
}

// Span đáp án đúng ở đầu khối answer, để gạch chân (vd "1. がんじょう",
// "② 厚かましい", "2 — おおらか", "4."). Từ đi kèm số phải bắt đầu bằng
// ký tự Nhật thì mới lấy, tránh lấy nhầm từ Việt ("2. Từ khóa: ..."
// chỉ gạch chân "2.").
const ANSWER_TERM_RE =
  /^([①②③④]|\d+)(?:\s*[—–-]\s*|\.\s*)([\u3040-\u30FF\u4E00-\u9FFF\u3400-\u4DBF][^\s.,;，、。:：]*)?/;

export function splitExplanation(text) {
  if (!text || !text.trim()) return [];
  const segments = [];
  let pos = 0;
  let current = { kind: 'lead', label: null, text: '' };

  const push = () => {
    let t = current.text.trim();
    // Nhãn tách không nuốt dấu "." sau nó (vd "Lựa chọn 2. ..." → text
    // bắt đầu bằng ". ...") — bỏ dấu chấm thừa ở đầu đoạn.
    if (current.label) t = t.replace(/^\.\s*/, '');
    if (t) segments.push({ ...current, text: t });
  };

  for (;;) {
    const hit = findNextMarker(text, pos);
    if (!hit) break;
    // Văn bản trước nhãn thuộc về đoạn hiện tại.
    current.text += text.slice(pos, hit.index);
    push();
    current = { kind: hit.kind, label: hit.text.trim(), text: '' };
    pos = hit.index + hit.text.length;
  }
  current.text += text.slice(pos);
  push();

  // Hậu xử lý: tách dòng lựa chọn con + khối "Vì sao ... sai:".
  const out = [];
  for (const seg of segments) {
    if (seg.kind === 'wrong' && /^Vì sao/.test(seg.label || '')) {
      out.push(...splitWhyWrong(seg));
    } else if (seg.kind === 'wrong' || seg.kind === 'answer') {
      out.push(...splitOptionLines(seg));
    } else {
      out.push(seg);
    }
  }

  // Ghi lại span đáp án đúng trong khối answer để gạch chân.
  for (const seg of out) {
    if (seg.kind !== 'answer') continue;
    const m = seg.text.match(ANSWER_TERM_RE);
    if (m) seg.answerTerm = m[0].trim();
  }
  return out;
}

// Định dạng inline trong một đoạn giải thích:
//   **...** → in đậm; cụm tiếng Nhật ngắn (2–12 ký tự) → in đậm, font
//   serif Nhật; số tròn ①②③④ → màu accent. Trả về mảng React node.
const JP_RUN = /[\u3040-\u30FF\u4E00-\u9FFF\u3400-\u4DBF]+/g;

function formatRuns(text, keyPrefix) {
  const nodes = [];
  let last = 0;
  let key = 0;
  const pushText = (s) => {
    if (!s) return;
    // Tách số tròn ①②③④ ra khỏi text thường để tô màu.
    const parts = s.split(/([①②③④])/g);
    for (const p of parts) {
      if (!p) continue;
      if (/^[①②③④]$/.test(p)) {
        nodes.push(<span key={`${keyPrefix}-${key++}`} className="expl-cnum">{p}</span>);
      } else {
        nodes.push(<span key={`${keyPrefix}-${key++}`}>{p}</span>);
      }
    }
  };
  let m;
  JP_RUN.lastIndex = 0;
  while ((m = JP_RUN.exec(text)) !== null) {
    if (m.index > last) pushText(text.slice(last, m.index));
    const run = m[0];
    if (run.length >= 2 && run.length <= 12) {
      nodes.push(<strong key={`${keyPrefix}-${key++}`} className="expl-jp">{run}</strong>);
    } else {
      pushText(run);
    }
    last = m.index + run.length;
  }
  if (last < text.length) pushText(text.slice(last));
  return nodes;
}

export function renderInline(text, keyPrefix, answerTerm) {
  if (!text) return null;
  // **bold** (phòng khi dữ liệu có markdown) + gạch chân đáp án đúng.
  const chunks = [];
  let key = 0;
  const pushChunk = (s) => {
    if (!s) return;
    if (answerTerm && s.includes(answerTerm)) {
      const idx = s.indexOf(answerTerm);
      if (idx > 0) chunks.push(...formatRuns(s.slice(0, idx), `${keyPrefix}-b${key++}`));
      chunks.push(
        <span key={`${keyPrefix}-ans${key++}`} className="ans-term">{answerTerm}</span>,
      );
      if (idx + answerTerm.length < s.length) {
        chunks.push(...formatRuns(s.slice(idx + answerTerm.length), `${keyPrefix}-b${key++}`));
      }
    } else {
      chunks.push(...formatRuns(s, `${keyPrefix}-b${key++}`));
    }
  };
  const boldRe = /\*\*([^*]+)\*\*/g;
  let last = 0;
  let bm;
  while ((bm = boldRe.exec(text)) !== null) {
    if (bm.index > last) pushChunk(text.slice(last, bm.index));
    chunks.push(<strong key={`${keyPrefix}-s${key++}`}>{bm[1]}</strong>);
    last = bm.index + bm[0].length;
  }
  if (last < text.length) pushChunk(text.slice(last));
  return chunks;
}
