// Helpers: flatten exam JSON into a question list, scoring, storage keys.
// Tái dùng từ app cũ ~/workspace/jlpt-practice/app/src/lib/exam.js.
// Thay đổi duy nhất so với bản cũ: audioUrl() dùng `session` (YYYY-MM)
// thay cho `examId` thô, vì exam id mới là dạng "N1-2024-12" trong khi
// đường dẫn audio quy ước là audio/listening/<session>/... (vd 2024-12).
// Ngoài ra thêm các helper cho Sổ ôn tập (review book).

export function flattenExam(exam, mode) {
  // mode: { kind: 'full' } | { kind: 'section', sectionId } | { kind: 'part', sectionId, partId }
  const out = [];
  for (const section of exam.sections || []) {
    if (mode.kind === 'section' && section.id !== mode.sectionId) continue;
    for (const part of section.parts || []) {
      if (mode.kind === 'part' && (section.id !== mode.sectionId || part.id !== mode.partId)) continue;
      for (const q of part.questions || []) {
        out.push({
          ...q,
          examId: exam.id,
          session: exam.session,
          level: exam.level,
          sectionId: section.id,
          sectionName: section.name,
          sectionNameVi: section.nameVi,
          sectionTime: section.timeMinutes,
          partId: part.id,
          partTitle: part.title,
          partType: part.type,
          partInstruction: part.instruction,
          partInstructionVi: part.instructionVi,
          passages: part.passages || (part.passage ? [{ label: '', text: part.passage, note: '' }] : []),
        });
      }
    }
  }
  return out;
}

export function sectionList(exam) {
  return (exam.sections || []).map((s) => ({
    id: s.id,
    name: s.name,
    nameVi: s.nameVi,
    timeMinutes: s.timeMinutes,
    count: (s.parts || []).reduce((n, p) => n + (p.questions || []).length, 0),
  }));
}

export function scoreQuestions(questions, answers) {
  let correct = 0, wrong = 0, unscored = 0, unanswered = 0;
  for (const q of questions) {
    const a = answers[q.id];
    if (a === undefined || a === null) { unanswered++; continue; }
    if (q.answer === null || q.answer === undefined) { unscored++; continue; }
    if (a === q.answer) correct++; else wrong++;
  }
  return { correct, wrong, unscored, unanswered, total: questions.length };
}

/**
 * Số phút làm bài cho 1 section.
 * - Có timeMinutes trong dữ liệu thì dùng luôn (N1: 75/60 ngôn ngữ, 60 nghe;
 *   đề full: 110/60).
 * - N2: section time NULL trong nguồn → chia đều 50 phút/kỳ theo số câu
 *   (quy ước của web live: loader 50 phút/thẻ). Tối thiểu 5 phút/section.
 * - N1 mà thiếu timeMinutes (không nên xảy ra) → mặc định 60.
 */
export function effectiveTimeMinutes(section, exam) {
  if (section.timeMinutes !== null && section.timeMinutes !== undefined) return section.timeMinutes;
  if (exam.level === 'N2') {
    const total = (exam.sections || []).reduce(
      (n, s) => n + (s.parts || []).reduce((m, p) => m + (p.questions || []).length, 0),
      0,
    );
    const count = (section.parts || []).reduce((n, p) => n + (p.questions || []).length, 0);
    if (total > 0 && count > 0) return Math.max(5, Math.round((50 * count) / total));
    return 50;
  }
  return 60;
}

export function storageKey(examId) {
  return `jlpt-practice-${examId}-v1`;
}

export function loadProgress(examId) {
  try {
    const raw = localStorage.getItem(storageKey(examId));
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function saveProgress(examId, data) {
  try { localStorage.setItem(storageKey(examId), JSON.stringify(data)); } catch { /* ignore */ }
}

export function clearProgress(examId) {
  try { localStorage.removeItem(storageKey(examId)); } catch { /* ignore */ }
}

// Audio convention: audio/listening/<session>/<partId>-<nn>.mp3
// e.g. audio/listening/2024-12/l1-01.mp3 ; 問題5-3 has two questions: l5-03-1.mp3, l5-03-2.mp3
export function audioUrl(question) {
  if (question.audio) return question.audio;
  // Fall back to the naming convention so dropping files in public/audio/
  // just works without editing JSON. The player hides itself on load error.
  if (question.partType === 'listening') {
    const pad = (n) => String(n).padStart(2, '0');
    const suffix = typeof question.number === 'string'
      ? question.number.split('-').map(pad).join('-')
      : pad(question.number);
    // session YYYY-MM (vd "2024-12"). examId mới dạng "N1-2024-12" nên
    // phải strip tiền tố cấp; dữ liệu cũ (examId đã là session) vẫn chạy.
    const session = question.session
      || (question.examId ? question.examId.replace(/^N[12]-/, '') : null);
    if (!session) return null;
    return `audio/listening/${session}/${question.partId}-${suffix}.mp3`;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Sổ ôn tập (review book) — câu sai + câu đánh dấu "không biết".
// Lưu bền bằng localStorage, key riêng với tiến độ làm bài.
// Entry: { questionId, examId, sectionId, partId, reason: 'wrong'|'unknown', addedAt }
// ---------------------------------------------------------------------------
export const REVIEW_BOOK_KEY = 'jlpt-review-book-v1';

export function loadReviewBook() {
  try {
    const raw = localStorage.getItem(REVIEW_BOOK_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch { return []; }
}

export function saveReviewBook(entries) {
  try { localStorage.setItem(REVIEW_BOOK_KEY, JSON.stringify(entries)); } catch { /* ignore */ }
}

/** Thêm nhiều entry; trùng questionId thì giữ bản cũ (lý do 'wrong' được ưu tiên hơn 'unknown'). */
export function addToReviewBook(newEntries) {
  const book = loadReviewBook();
  let changed = false;
  for (const e of newEntries) {
    const old = book.find((b) => b.questionId === e.questionId);
    if (!old) {
      book.push({ ...e, addedAt: Date.now() });
      changed = true;
    } else if (old.reason !== 'wrong' && e.reason === 'wrong') {
      old.reason = 'wrong';
      changed = true;
    }
  }
  if (changed) saveReviewBook(book);
  return book;
}

export function removeFromReviewBook(questionIds) {
  const ids = new Set(questionIds);
  const next = loadReviewBook().filter((e) => !ids.has(e.questionId));
  saveReviewBook(next);
  return next;
}

export function clearReviewBook() {
  try { localStorage.removeItem(REVIEW_BOOK_KEY); } catch { /* ignore */ }
}
