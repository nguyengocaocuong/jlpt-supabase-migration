// App — Luyện thi JLPT N1/N2.
// Màn hình: home (chọn đề / làm nhóm đề / Sổ ôn tập) → quiz → result.
// Tái dùng flow app cũ (timer từng section + tự nộp, phiếu trả lời,
// lưu tiến độ localStorage, xem lại), thêm: N1+N2 đủ 60 kỳ, làm nhóm đề,
// "Xem đáp án ngay khi đang làm", đánh dấu "Không biết làm", Sổ ôn tập.
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  flattenExam, sectionList, scoreQuestions, effectiveTimeMinutes,
  loadProgress, saveProgress, clearProgress,
  loadReviewBook, addToReviewBook, removeFromReviewBook, clearReviewBook,
} from './lib/exam.js';
import { DATA_MODE, listExams, getExam, getQuestionsByIds } from './lib/data.js';
import QuestionView from './components/QuestionView.jsx';
import { ReviewBookList, ReviewQuiz } from './components/ReviewBook.jsx';
import Learn from './components/Learn.jsx';
import Catalog from './components/Catalog.jsx';
import Auth from './components/Auth.jsx';
import Srs from './components/Srs.jsx';
import Shell from './components/Shell.jsx';
import Dashboard from './components/Dashboard.jsx';
import LearnHome from './components/LearnHome.jsx';
import { BjtHome, KeigoHome, KaiwaHome } from './components/ProgramScreens.jsx';
import { VocabStudy, GrammarStudy, KanjiStudy, KanjiGrid } from './components/StudyScreens.jsx';
import Progress from './components/Progress.jsx';
import Settings from './components/Settings.jsx';
import { ItemDetail, ReadingAnnotated } from './components/Detail.jsx';
import Pricing from './components/Pricing.jsx';
import { Landing, Onboarding, Flashcards, ReviewBook, Simple } from './components/Extra.jsx';
import { getSessionUser, onAuthChange, signOut } from './lib/learning.js';

const GROUP_PROGRESS_KEY = 'jlpt-practice-group-v1';

function fmtTime(sec) {
  sec = Math.max(0, sec);
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function readSavedGroup() {
  try {
    const raw = localStorage.getItem(GROUP_PROGRESS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

// Xem lại 1 danh sách câu (dùng ở màn kết quả): chấm màu đúng/sai từng ô.
function ReviewList({ questions, answers, title, onClose }) {
  const [idx, setIdx] = useState(0);
  const [scriptOpen, setScriptOpen] = useState({});
  const q = questions[idx];
  return (
    <div className="review-list">
      <div className="review-list-head">
        <h3>{title} ({questions.length} câu)</h3>
        <button className="btn small" onClick={onClose}>Đóng xem lại ✕</button>
      </div>
      <div className="sheet-grid review-nav">
        {questions.map((qq, i) => {
          const hasKey = qq.answer !== null && qq.answer !== undefined;
          const sel = answers[qq.id];
          let cls = 'sheet-cell';
          if (hasKey && sel !== undefined) cls += sel === qq.answer ? ' correct-cell' : ' wrong-cell';
          else if (!hasKey) cls += ' unscored-cell';
          if (i === idx) cls += ' current';
          return (
            <button key={qq.id} className={cls} onClick={() => setIdx(i)}>
              {qq.number}
            </button>
          );
        })}
      </div>
      {q && (
        <QuestionView
          q={q}
          selected={answers[q.id]}
          onSelect={() => {}}
          review
          showAnswer={false}
          onToggleShowAnswer={() => {}}
          unknown={false}
          onToggleUnknown={() => {}}
          showScript={!!scriptOpen[q.id]}
          onToggleScript={() => setScriptOpen((p) => ({ ...p, [q.id]: !p[q.id] }))}
        />
      )}
      <div className="nav-buttons">
        <button className="btn" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>← Câu trước</button>
        <span className="nav-pos">Câu {idx + 1} / {questions.length}</span>
        <button className="btn primary" disabled={idx === questions.length - 1} onClick={() => setIdx(idx + 1)}>Câu sau →</button>
      </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState(
    () => (localStorage.getItem('mochi-onboarded') ? 'home' : 'landing'),
  );
  const [catalogTab, setCatalogTab] = useState('vocabulary');
  const [catalogLevel, setCatalogLevel] = useState(null);
  const openCatalog = (tab, lv) => {
    setCatalogTab(tab);
    setCatalogLevel(lv ? `jlpt-${lv.toLowerCase()}` : null);
    setScreen('catalog');
  };
  const [studyLevel, setStudyLevel] = useState('N3');
  const openStudy = (skill, lv) => { setStudyLevel(lv || 'N3'); setScreen(`study-${skill}`); };
  const openProgram = (program) => {
    if (program === 'jlpt') { setScreen('learn'); return; }
    setScreen(program); // bjt | keigo | kaiwa: màn riêng từng chương trình
  };
  const [detail, setDetail] = useState(null);
  const openDetail = (item, tab) => { setDetail({ item, tab }); setScreen('detail'); }; // home | quiz | result | book | learn | catalog | auth | srs
  const [user, setUser] = useState(null);
  useEffect(() => {
    getSessionUser().then(setUser).catch(() => {});
    return onAuthChange(setUser);
  }, []);
  const [level, setLevel] = useState('N1');
  const [examList, setExamList] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState(null);
  const [listReload, setListReload] = useState(0); // tăng để tải lại danh sách kỳ
  const [groupParts, setGroupParts] = useState([]); // 問題 của section ngôn ngữ (kỳ mới nhất)
  const [book, setBook] = useState(() => loadReviewBook());
  const [savedGroup, setSavedGroup] = useState(() => readSavedGroup());

  const examCacheRef = useRef({});

  // Run hiện tại: { kind: 'single'|'group', mode?, title, examIds,
  //   partIds? (group), queue: [{ examId, sectionId, partId, minutes, label }],
  //   questions: [câu đã flatten] }
  const [run, setRun] = useState(null);
  const [qi, setQi] = useState(0);
  const [answers, setAnswers] = useState({});
  const [unknown, setUnknown] = useState(new Set());
  const [showAnswer, setShowAnswer] = useState(new Set());
  const [submittedSections, setSubmittedSections] = useState({});
  const [submittedAll, setSubmittedAll] = useState(false);
  const [endsAt, setEndsAt] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [currentQ, setCurrentQ] = useState(0);
  const [scriptOpen, setScriptOpen] = useState({});
  const [sheetOpen, setSheetOpen] = useState(true);
  const [reviewMode, setReviewMode] = useState(false);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewQuestions, setReviewQuestions] = useState(null); // null = chưa mở xem lại
  const [bookPractice, setBookPractice] = useState(null); // câu đang ôn trong Sổ (null = xem danh sách)
  const [bookLoading, setBookLoading] = useState(false);
  const [groupSel, setGroupSel] = useState({ parts: [], exams: [] });
  const [showGroupPicker, setShowGroupPicker] = useState(false);
  const timerRef = useRef(null);

  async function loadExamCached(examId) {
    if (examCacheRef.current[examId]) return examCacheRef.current[examId];
    const exam = await getExam(examId);
    examCacheRef.current = { ...examCacheRef.current, [examId]: exam };
    return exam;
  }

  // Tải danh sách kỳ theo cấp + 問題 của kỳ mới nhất (cho làm nhóm đề).
  useEffect(() => {
    let cancelled = false;
    setListLoading(true);
    setListError(null);
    listExams(level)
      .then(async (list) => {
        if (cancelled) return;
        setExamList(list);
        setListLoading(false);
        if (list.length > 0) {
          try {
            const newest = await loadExamCached(list[0].id);
            if (cancelled) return;
            const lang = (newest.sections || []).find((s) => s.id.startsWith('language'));
            setGroupParts(
              (lang?.parts || []).map((p) => ({
                sectionId: lang.id, partId: p.id, title: p.title || p.id,
              })),
            );
          } catch { /* không chặn danh sách kỳ nếu đề mới nhất lỗi */ }
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setListError(err.message || String(err));
        setListLoading(false);
      });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, listReload]);

  // Đồng hồ 1 giây.
  useEffect(() => {
    timerRef.current = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  const queueItem = run?.queue?.[qi] || null;
  const currentQuestions = useMemo(() => {
    if (!run) return [];
    if (run.kind === 'group') return run.questions;
    if (!queueItem) return [];
    return run.questions.filter(
      (q) => q.sectionId === queueItem.sectionId && q.examId === queueItem.examId
        && (!queueItem.partId || q.partId === queueItem.partId),
    );
  }, [run, qi, queueItem]);

  // Hết giờ → tự nộp (section hiện tại, hoặc toàn bộ nhóm đề).
  useEffect(() => {
    if (screen === 'quiz' && run && endsAt && now >= endsAt) {
      if (run.kind === 'group') {
        if (!submittedAll) submitRun(true);
      } else if (queueItem) {
        const key = `${queueItem.examId}|${queueItem.sectionId}|${queueItem.partId || ''}`;
        if (!submittedSections[key]) submitSection(true);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now]);

  // Lưu tiến độ làm dở (single: theo examId; group: key riêng).
  useEffect(() => {
    if (run && run.kind === 'single' && screen !== 'home') {
      saveProgress(run.examIds[0], {
        kind: 'single', mode: run.mode, queue: run.queue, qi,
        answers, submittedSections, endsAt, screen,
      });
    }
  }, [answers, submittedSections, run, qi, endsAt, screen]);
  useEffect(() => {
    if (run && run.kind === 'group' && screen !== 'home') {
      try {
        localStorage.setItem(GROUP_PROGRESS_KEY, JSON.stringify({
          kind: 'group', partIds: run.partIds, examIds: run.examIds,
          answers, unknown: [...unknown], endsAt, screen,
        }));
      } catch { /* ignore */ }
    }
  }, [answers, unknown, run, endsAt, screen]);

  function resetAttemptState() {
    setAnswers({});
    setUnknown(new Set());
    setShowAnswer(new Set());
    setSubmittedSections({});
    setSubmittedAll(false);
    setCurrentQ(0);
    setReviewMode(false);
    setReviewQuestions(null);
    setScriptOpen({});
  }

  async function startSingle(examId, mode) {
    const exam = await loadExamCached(examId);
    let queue;
    let questions;
    let title;
    if (mode.kind === 'full') {
      queue = exam.sections.map((s) => ({
        examId, sectionId: s.id, partId: null,
        minutes: effectiveTimeMinutes(s, exam), label: s.nameVi || s.name || s.id,
      }));
      questions = flattenExam(exam, { kind: 'full' });
      title = `${exam.title} — toàn bộ đề`;
    } else if (mode.kind === 'section') {
      const s = exam.sections.find((x) => x.id === mode.sectionId);
      if (!s) return;
      queue = [{ examId, sectionId: s.id, partId: null, minutes: effectiveTimeMinutes(s, exam), label: s.nameVi || s.name || s.id }];
      questions = flattenExam(exam, { kind: 'section', sectionId: s.id });
      title = `${exam.title} — ${s.nameVi || s.name}`;
    } else {
      const s = exam.sections.find((x) => x.id === mode.sectionId);
      const p = s?.parts.find((x) => x.id === mode.partId);
      if (!s || !p) return;
      queue = [{ examId, sectionId: s.id, partId: p.id, minutes: effectiveTimeMinutes(s, exam), label: p.title || p.id }];
      questions = flattenExam(exam, { kind: 'part', sectionId: s.id, partId: p.id });
      title = `${exam.title} — ${p.title || p.id}`;
    }
    if (!queue.length || !questions.length) return;
    resetAttemptState();
    setRun({ kind: 'single', mode, title, examIds: [examId], queue, questions });
    setQi(0);
    setEndsAt(Date.now() + queue[0].minutes * 60 * 1000);
    setScreen('quiz');
    window.scrollTo(0, 0);
  }

  function resumeSingle(examId) {
    const p = loadProgress(examId);
    if (!p) return;
    loadExamCached(examId).then((exam) => {
      const queue = p.queue || [];
      if (!queue.length) return;
      resetAttemptState();
      setRun({ kind: 'single', mode: p.mode || { kind: 'full' }, title: exam.title, examIds: [examId], queue, questions: flattenExam(exam, { kind: 'full' }) });
      setQi(p.qi || 0);
      setAnswers(p.answers || {});
      setSubmittedSections(p.submittedSections || {});
      setEndsAt(p.endsAt || null);
      setScreen(p.screen === 'result' ? 'result' : 'quiz');
    }).catch(() => {});
  }

  async function startGroup(partIds, examIds, saved) {
    const exams = [];
    for (const id of examIds) exams.push(await loadExamCached(id));
    const questions = [];
    const involved = new Map(); // "examId|sectionId" -> minutes
    for (const exam of exams) {
      const lang = exam.sections.find((s) => s.id.startsWith('language'));
      if (!lang) continue;
      for (const partId of partIds) {
        const part = lang.parts.find((p) => p.id === partId);
        if (!part) continue;
        questions.push(...flattenExam(exam, { kind: 'part', sectionId: lang.id, partId }));
        const key = `${exam.id}|${lang.id}`;
        if (!involved.has(key)) involved.set(key, effectiveTimeMinutes(lang, exam));
      }
    }
    if (!questions.length) return;
    const totalMinutes = [...involved.values()].reduce((a, b) => a + b, 0) || 60;
    const partLabel = partIds.map((id) => `問題${id.replace(/^p/, '')}`).join(', ');
    resetAttemptState();
    setRun({
      kind: 'group', partIds, examIds,
      title: `Làm nhóm đề — ${partLabel} × ${examIds.length} kỳ`,
      queue: [{ examId: examIds[0], sectionId: 'group', partId: null, minutes: totalMinutes, label: 'Làm nhóm đề' }],
      questions,
    });
    setQi(0);
    if (saved) {
      setAnswers(saved.answers || {});
      setUnknown(new Set(saved.unknown || []));
      setEndsAt(saved.endsAt || Date.now() + totalMinutes * 60 * 1000);
    } else {
      setEndsAt(Date.now() + totalMinutes * 60 * 1000);
    }
    setScreen('quiz');
    window.scrollTo(0, 0);
  }

  function resumeGroup() {
    const saved = readSavedGroup();
    if (!saved || !saved.partIds?.length || !saved.examIds?.length) return;
    startGroup(saved.partIds, saved.examIds, saved).catch(() => {});
  }

  function collectBookEntries(qs) {
    const wrong = qs.filter(
      (q) => answers[q.id] !== undefined && q.answer !== null && q.answer !== undefined
        && answers[q.id] !== q.answer,
    );
    const unk = qs.filter((q) => unknown.has(q.id));
    return [
      ...wrong.map((q) => ({ questionId: q.id, examId: q.examId, sectionId: q.sectionId, partId: q.partId, reason: 'wrong' })),
      ...unk.map((q) => ({ questionId: q.id, examId: q.examId, sectionId: q.sectionId, partId: q.partId, reason: 'unknown' })),
    ];
  }

  function submitSection(auto = false) {
    if (!run || !queueItem) return;
    const key = `${queueItem.examId}|${queueItem.sectionId}|${queueItem.partId || ''}`;
    setSubmittedSections((prev) => ({ ...prev, [key]: true }));
    const entries = collectBookEntries(currentQuestions);
    if (entries.length) setBook(addToReviewBook(entries));
    if (qi + 1 < run.queue.length) {
      const next = run.queue[qi + 1];
      setQi(qi + 1);
      setCurrentQ(0);
      setEndsAt(Date.now() + next.minutes * 60 * 1000);
      if (!auto) window.scrollTo(0, 0);
    } else {
      setScreen('result');
    }
  }

  function submitRun(auto = false) {
    if (!run) return;
    setSubmittedAll(true);
    const entries = collectBookEntries(run.questions);
    if (entries.length) setBook(addToReviewBook(entries));
    try { localStorage.removeItem(GROUP_PROGRESS_KEY); } catch { /* ignore */ }
    setSavedGroup(null);
    setScreen('result');
  }

  function selectAnswer(qid, idx) {
    setAnswers((prev) => ({ ...prev, [qid]: idx }));
  }

  function toggleUnknown(qid) {
    setUnknown((prev) => {
      const next = new Set(prev);
      if (next.has(qid)) next.delete(qid); else next.add(qid);
      return next;
    });
  }

  function toggleShowAnswer(qid) {
    setShowAnswer((prev) => {
      const next = new Set(prev);
      if (next.has(qid)) next.delete(qid); else next.add(qid);
      return next;
    });
  }

  function backHome() {
    setScreen('home');
    setRun(null);
    setReviewMode(false);
    setReviewQuestions(null);
  }

  async function openBookPractice(filter) {
    const entries = book.filter((e) => filter === 'all' || e.reason === filter);
    if (!entries.length) return;
    setBookLoading(true);
    try {
      const qs = await getQuestionsByIds(entries);
      setBookPractice(qs);
    } catch (err) {
      alert(`Không tải được câu trong Sổ ôn tập: ${err.message || err}`);
    } finally {
      setBookLoading(false);
    }
  }

  function onBookCorrect(qid) {
    setBook(removeFromReviewBook([qid]));
  }

  // Kỳ tiếp theo cho làm nhóm đề: kỳ cùng cấp, session lớn hơn kỳ mới
  // nhất trong nhóm hiện tại, giữ nguyên các 問題 đã chọn.
  function nextGroupExam() {
    if (!run || run.kind !== 'group') return null;
    const sessions = run.examIds.map((id) => id.replace(/^N[12]-/, ''));
    const maxSession = sessions.sort().reverse()[0];
    const candidates = examList
      .filter((e) => e.session > maxSession)
      .sort((a, b) => (a.session < b.session ? -1 : 1));
    return candidates[0] || null;
  }

  const timeLeft = endsAt ? Math.max(0, Math.floor((endsAt - now) / 1000)) : 0;
  const timeUp = endsAt && now >= endsAt;
  const q = currentQuestions[currentQ];
  const answeredCount = currentQuestions.filter((qq) => answers[qq.id] !== undefined).length;

  const shellProps = {
    onProgram: openProgram,
    screen, setScreen, user, onOpen: openDetail,
    onLogin: () => setScreen('auth'),
    onLogout: () => signOut(),
  };

  // ---------- HOME (dashboard mockup) ----------
  if (screen === 'home') {
    return (
      <Shell {...shellProps}>
        <Dashboard setScreen={setScreen} />
      </Shell>
    );
  }

  // ---------- LUYỆN ĐỀ ----------
  if (screen === 'exams') {
    return (
      <Shell {...shellProps}>
      <div className="app">
        <header className="header">
          <h1>Luyện đề JLPT</h1>
          <p className="subtitle">Làm bài bấm giờ như thi thật, chấm điểm và xem giải thích từng câu.</p>
          <div className="header-row">
            <span className="mode-badge">
              Nguồn dữ liệu: {DATA_MODE === 'supabase' ? 'Supabase API' : 'JSON tĩnh (fallback)'}
            </span>
            {user ? (
              <button className="btn" onClick={() => signOut()}>
                {user.email} · Đăng xuất
              </button>
            ) : (
              <button className="btn" onClick={() => setScreen('auth')}>
                Đăng nhập
              </button>
            )}
          </div>
        </header>
        <main className="home">
          <div className="level-tabs">
            {['N1', 'N2'].map((lv) => (
              <button
                key={lv}
                className={`btn tab ${level === lv ? 'active' : ''}`}
                onClick={() => { setLevel(lv); setShowGroupPicker(false); setGroupSel({ parts: [], exams: [] }); }}
              >
                JLPT {lv}
              </button>
            ))}
            <button className="btn" onClick={() => setShowGroupPicker((v) => !v)}>
              {showGroupPicker ? 'Ẩn làm nhóm đề ✕' : '🧩 Làm nhóm đề (nhiều 問題 × nhiều kỳ)'}
            </button>
          </div>

          {showGroupPicker && (
            <div className="group-card">
              <h3>Làm nhóm đề {level} — chọn 問題 rồi chọn kỳ, làm 1 mạch, chấm chung 1 lần</h3>
              <div className="group-label">1. Chọn 問題 (phần ngôn ngữ):</div>
              <div className="chip-row">
                {groupParts.map((p) => {
                  const on = groupSel.parts.includes(p.partId);
                  return (
                    <button
                      key={p.partId}
                      className={`chip mondai-chip ${on ? 'active' : ''}`}
                      onClick={() => setGroupSel((prev) => ({
                        ...prev,
                        parts: on ? prev.parts.filter((x) => x !== p.partId) : [...prev.parts, p.partId],
                      }))}
                    >
                      {p.title}
                    </button>
                  );
                })}
                {groupParts.length === 0 && <span className="muted">Đang tải danh sách 問題…</span>}
              </div>
              <div className="group-label">2. Chọn kỳ:</div>
              <div className="chip-row">
                <button
                  className="chip"
                  onClick={() => setGroupSel((prev) => ({
                    ...prev,
                    exams: prev.exams.length === examList.length ? [] : examList.map((e) => e.id),
                  }))}
                >
                  {groupSel.exams.length === examList.length ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
                </button>
                {examList.map((e) => {
                  const on = groupSel.exams.includes(e.id);
                  return (
                    <button
                      key={e.id}
                      className={`chip pick-item ${on ? 'active' : ''}`}
                      onClick={() => setGroupSel((prev) => ({
                        ...prev,
                        exams: on ? prev.exams.filter((x) => x !== e.id) : [...prev.exams, e.id],
                      }))}
                    >
                      {e.session}
                      <span className="pick-sub">{e.questionCount ?? '?'} câu{on ? ' ✓' : ''}</span>
                    </button>
                  );
                })}
              </div>
              <div className="group-actions">
                <button
                  className="btn primary group-start"
                  disabled={groupSel.parts.length === 0 || groupSel.exams.length === 0}
                  onClick={() => startGroup(groupSel.parts, groupSel.exams)}
                >
                  ▶ Bắt đầu làm nhóm ({groupSel.parts.length} 問題 × {groupSel.exams.length} kỳ)
                </button>
                {savedGroup && savedGroup.examIds?.length > 0 && (
                  <button className="btn" onClick={resumeGroup}>
                    Tiếp tục nhóm đang làm dở ({savedGroup.examIds.length} kỳ)
                  </button>
                )}
              </div>
            </div>
          )}

          {listLoading && <div className="empty">Đang tải danh sách kỳ thi…</div>}
          {listError && (
            <div className="error-box">
              Không tải được danh sách kỳ: {listError}
              <button className="btn small" onClick={() => setListReload((n) => n + 1)}>Thử lại</button>
            </div>
          )}
          {!listLoading && !listError && (
            <div className="exam-grid">
              {examList.map((item) => (
                <ExamCard
                  key={item.id}
                  item={item}
                  onStart={startSingle}
                  onResume={resumeSingle}
                />
              ))}
            </div>
          )}
          <div className="help-box">
            <h3>ℹ️ Lưu ý</h3>
            <ul>
              <li>Phần nghe (聴解) chưa có file audio — mỗi câu nghe sẽ hiện thông báo và chỉ làm được phần lựa chọn in trên giấy. Khi có file audio, copy vào thư mục <code>public/audio/listening/&lt;YYYY-MM&gt;/</code> theo quy ước tên file (vd <code>l1-01.mp3</code>, <code>l5-03-1.mp3</code>).</li>
              <li>Câu nào chưa có đáp án sẽ được xếp loại “chưa chấm được”, không tính đúng/sai.</li>
              <li>Câu có đáp án gây tranh cãi giữa các nguồn sẽ được gắn cờ ⚠️.</li>
              <li>Tiến độ và đáp án được lưu tự động vào trình duyệt (localStorage) — làm dở có thể tiếp tục sau.</li>
              <li>Nút “Xem đáp án” hiện đáp án + giải thích ngay khi đang làm, vẫn đổi được đáp án trước khi nộp. Nút “Không biết làm” đánh dấu câu để ôn lại trong Sổ ôn tập.</li>
            </ul>
          </div>
        </main>
      </div>
      </Shell>
    );
  }

  // ---------- HỌC ----------
  if (screen === 'learn') {
    return (
      <Shell {...shellProps}>
        <LearnHome setScreen={setScreen} openLessons={() => setScreen('lessons')}
          openCatalog={openCatalog} openProgram={openProgram} openStudy={openStudy}
          openExams={(lv) => { if (lv === 'N1' || lv === 'N2') setLevel(lv); setScreen('exams'); }} />
      </Shell>
    );
  }
  if (screen === 'kanji-grid') {
    return <Shell {...shellProps}><KanjiGrid onBack={() => setScreen('learn')} setScreen={setScreen} /></Shell>;
  }
  if (screen === 'study-vocabulary') {
    return <Shell {...shellProps}><VocabStudy level={studyLevel} onBack={() => setScreen('learn')} setScreen={setScreen} /></Shell>;
  }
  if (screen === 'study-grammar') {
    return <Shell {...shellProps}><GrammarStudy level={studyLevel} onBack={() => setScreen('learn')} setScreen={setScreen} /></Shell>;
  }
  if (screen === 'study-kanji') {
    return <Shell {...shellProps}><KanjiStudy level={studyLevel} onBack={() => setScreen('learn')} setScreen={setScreen} /></Shell>;
  }
  if (screen === 'bjt') {
    return <Shell {...shellProps}><BjtHome openCatalog={openCatalog} setScreen={setScreen} /></Shell>;
  }
  if (screen === 'keigo') {
    return <Shell {...shellProps}><KeigoHome openCatalog={openCatalog} /></Shell>;
  }
  if (screen === 'kaiwa') {
    return <Shell {...shellProps}><KaiwaHome openCatalog={openCatalog} /></Shell>;
  }
  if (screen === 'lessons') {
    return (
      <Shell {...shellProps}>
        <div className="app">
          <Learn onBack={() => setScreen('learn')} />
        </div>
      </Shell>
    );
  }

  // ---------- DANH MỤC HỌC (DB) ----------
  if (screen === 'catalog') {
    return <Shell {...shellProps}><Catalog user={user} initialTab={catalogTab} initialLevel={catalogLevel} onStudy={(tab) => openStudy(tab, catalogLevel ? catalogLevel.replace('jlpt-', '').toUpperCase() : 'N3')} onBack={() => setScreen('home')} /></Shell>;
  }

  if (screen === 'progress') {
    return <Shell {...shellProps}><Progress setScreen={setScreen} /></Shell>;
  }
  if (screen === 'settings') {
    return (
      <Shell {...shellProps}>
        <Settings user={user} onLogin={() => setScreen('auth')} onLogout={() => signOut()} />
      </Shell>
    );
  }

  if (screen === 'detail' && detail) {
    return <Shell {...shellProps}><ItemDetail item={detail.item} tab={detail.tab} setScreen={setScreen} onOpen={openDetail} /></Shell>;
  }
  if (screen === 'pricing') return <Shell {...shellProps}><Pricing setScreen={setScreen} /></Shell>;
  if (screen === 'landing') return <Landing setScreen={setScreen} />;
  if (screen === 'onboarding') return <Shell {...shellProps}><Onboarding setScreen={setScreen} /></Shell>;
  if (screen === 'flashcards') return <Shell {...shellProps}><Flashcards setScreen={setScreen} /></Shell>;
  if (screen === 'reviewbook') return <Shell {...shellProps}><ReviewBook setScreen={setScreen} /></Shell>;
  if (screen === 'reading') return <Shell {...shellProps}><ReadingAnnotated setScreen={setScreen} /></Shell>;
  if (['weakness','roadmap','achievements','notifications','library','help','profile'].includes(screen)) {
    return <Shell {...shellProps}><Simple kind={screen} setScreen={setScreen} user={user} /></Shell>;
  }

  // ---------- TÀI KHOẢN / SRS ----------
  if (screen === 'auth') {
    return <Auth onBack={() => setScreen('home')} onDone={() => setScreen('home')} />;
  }
  if (screen === 'srs') {
    return <Shell {...shellProps}><Srs user={user} onBack={() => setScreen('home')} onLogin={() => setScreen('auth')} /></Shell>;
  }

  // ---------- SỔ ÔN TẬP ----------
  if (screen === 'book') {
    return (
      <div className="app">
        <header className="header small">
          <h1>Sổ ôn tập</h1>
          <button className="btn" onClick={backHome}>← Về trang chủ</button>
        </header>
        <main>
          {bookLoading && <div className="empty">Đang tải câu trong sổ…</div>}
          {!bookLoading && bookPractice ? (
            <ReviewQuiz
              questions={bookPractice}
              onCorrect={onBookCorrect}
              onDone={() => setBookPractice(null)}
            />
          ) : (
            <ReviewBookList
              entries={book}
              onPractice={openBookPractice}
              onRemove={(qid) => setBook(removeFromReviewBook([qid]))}
              onClear={() => { clearReviewBook(); setBook([]); }}
              onBack={backHome}
            />
          )}
        </main>
      </div>
    );
  }

  // ---------- RESULT ----------
  if (screen === 'result' && run) {
    const examForResult = run.kind === 'single'
      ? examCacheRef.current[run.examIds[0]]
      : null;
    const totalScore = scoreQuestions(run.questions, answers);
    const nextExam = run.kind === 'group' ? nextGroupExam() : null;
    return (
      <div className="app">
        <header className="header small">
          <h1>Kết quả — {run.title}</h1>
          <button className="btn" onClick={backHome}>← Về trang chủ</button>
        </header>
        <main className="result">
          <div className="score-box">
            <h2>Kết quả làm bài</h2>
            <div className="big-score">{totalScore.correct} / {totalScore.correct + totalScore.wrong} đúng</div>
            <div className="score-line">✅ Đúng: <strong>{totalScore.correct}</strong> / {totalScore.total} câu đã chấm được</div>
            <div className="score-line">❌ Sai: <strong>{totalScore.wrong}</strong></div>
            <div className="score-line">⏳ Chưa chấm được (chưa có đáp án): <strong>{totalScore.unscored}</strong></div>
            <div className="score-line">⬜ Chưa trả lời: <strong>{totalScore.unanswered}</strong></div>
            <div className="score-pct">
              Tỉ lệ đúng trong số câu đã chấm: {totalScore.correct + totalScore.wrong > 0
                ? Math.round((totalScore.correct / (totalScore.correct + totalScore.wrong)) * 100)
                : 0}%
            </div>
          </div>

          {run.kind === 'single' && examForResult ? (
            <div className="result-sections">
              {sectionList(examForResult).map((s) => {
                const qs = run.questions.filter((q) => q.sectionId === s.id);
                const sc = scoreQuestions(qs, answers);
                return (
                  <div key={s.id} className="result-section-row">
                    <div>{s.nameVi || s.name} — Đúng {sc.correct}/{sc.correct + sc.wrong} · Sai {sc.wrong} · Chưa chấm được {sc.unscored} · Chưa trả lời {sc.unanswered}</div>
                    <button
                      className="btn small"
                      onClick={() => {
                        setReviewQuestions(qs);
                        setReviewTitle(`Xem lại — ${s.nameVi || s.name}`);
                        setReviewMode(true);
                      }}
                    >
                      Xem lại phần này
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="result-sections">
              {run.examIds.map((examId) => {
                const qs = run.questions.filter((q) => q.examId === examId);
                const sc = scoreQuestions(qs, answers);
                return (
                  <div key={examId} className="result-section-row">
                    <div>{examId.replace(/^N[12]-/, '')} — Đúng {sc.correct}/{sc.correct + sc.wrong} · Sai {sc.wrong} · Chưa chấm được {sc.unscored} · Chưa trả lời {sc.unanswered}</div>
                    <button
                      className="btn small"
                      onClick={() => {
                        setReviewQuestions(qs);
                        setReviewTitle(`Xem lại — kỳ ${examId.replace(/^N[12]-/, '')}`);
                        setReviewMode(true);
                      }}
                    >
                      Xem lại kỳ này
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {nextExam && (
            <button
              className="btn primary"
              onClick={() => startGroup(run.partIds, [nextExam.id])}
            >
              Next → kỳ tiếp theo ({nextExam.session}) với cùng các 問題 đã chọn
            </button>
          )}
          {!reviewMode && (
            <button
              className="btn primary"
              onClick={() => {
                setReviewQuestions(run.questions);
                setReviewTitle('Xem lại tất cả các câu');
                setReviewMode(true);
              }}
            >
              Xem lại tất cả các câu
            </button>
          )}
          {reviewMode && reviewQuestions && (
            <ReviewList
              questions={reviewQuestions}
              answers={answers}
              title={reviewTitle}
              onClose={() => setReviewMode(false)}
            />
          )}
        </main>
      </div>
    );
  }

  // ---------- QUIZ ----------
  if (screen === 'quiz' && run) {
    const secScore = currentQuestions.length ? scoreQuestions(currentQuestions, answers) : null;
    return (
      <div className="app">
        <header className="quiz-header">
          <div className="quiz-title">
            <button className="btn small" onClick={backHome}>← Thoát</button>
            <strong>{run.title}</strong>
            <span className="mode-tag">
              {run.kind === 'group'
                ? 'Làm nhóm đề'
                : queueItem
                  ? `${queueItem.label}${run.queue.length > 1 ? ` · Phần ${qi + 1}/${run.queue.length}` : ''}`
                  : ''}
            </span>
          </div>
          <div className={`timer ${timeLeft <= 600 ? 'low' : ''}`}>
            <span className="timer-label">CÒN LẠI</span>
            {fmtTime(timeLeft)}
            <span className="timer-total">/ {queueItem?.minutes ?? '?'} phút</span>
            {timeUp && ' — Hết giờ!'}
          </div>
        </header>

        <div className="quiz-layout">
          <main className="quiz-main">
            {q ? (
              <>
                <div className="part-head">
                  <h2>{q.partTitle}</h2>
                  {q.partInstruction && <div className="part-instr">{q.partInstruction}</div>}
                  {q.partInstructionVi && <div className="part-instr-vi">{q.partInstructionVi}</div>}
                </div>
                <QuestionView
                  q={q}
                  selected={answers[q.id]}
                  onSelect={selectAnswer}
                  review={false}
                  showAnswer={showAnswer.has(q.id)}
                  onToggleShowAnswer={() => toggleShowAnswer(q.id)}
                  unknown={unknown.has(q.id)}
                  onToggleUnknown={() => toggleUnknown(q.id)}
                  showScript={!!scriptOpen[q.id]}
                  onToggleScript={() => setScriptOpen((p) => ({ ...p, [q.id]: !p[q.id] }))}
                />
                <div className="nav-buttons">
                  <button className="btn" disabled={currentQ === 0} onClick={() => setCurrentQ(currentQ - 1)}>← Câu trước</button>
                  <span className="nav-pos">Câu {currentQ + 1} / {currentQuestions.length} · Đã trả lời {answeredCount}</span>
                  {currentQ < currentQuestions.length - 1 ? (
                    <button className="btn primary" onClick={() => setCurrentQ(currentQ + 1)}>Câu sau →</button>
                  ) : run.kind === 'group' ? (
                    <button className="btn primary" onClick={() => submitRun(false)}>Nộp bài & xem kết quả</button>
                  ) : (
                    <button className="btn primary" onClick={() => submitSection(false)}>
                      {qi + 1 < run.queue.length ? 'Nộp phần này → sang phần sau' : 'Nộp bài & xem kết quả'}
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="empty">Phần này chưa có câu hỏi nào trong dữ liệu.</div>
            )}
          </main>

          <aside className={`answer-sheet ${sheetOpen ? 'open' : ''}`}>
            <button className="sheet-toggle" onClick={() => setSheetOpen(!sheetOpen)}>
              {sheetOpen ? 'Ẩn phiếu trả lời ✕' : '☰ Phiếu trả lời'}
            </button>
            {sheetOpen && (
              <>
                <h3>Phiếu trả lời</h3>
                <div className="sheet-grid">
                  {currentQuestions.map((qq, i) => (
                    <button
                      key={qq.id}
                      className={`sheet-cell ${answers[qq.id] !== undefined ? 'answered' : ''} ${unknown.has(qq.id) ? 'unknown-cell' : ''} ${i === currentQ ? 'current' : ''}`}
                      onClick={() => setCurrentQ(i)}
                      title={unknown.has(qq.id) ? 'Đã đánh dấu không biết làm' : `Câu ${qq.number}`}
                    >
                      {unknown.has(qq.id) ? '?' : qq.number}
                    </button>
                  ))}
                </div>
                <div className="sheet-legend">
                  <span><i className="dot answered" /> Đã trả lời ({answeredCount})</span>
                  <span><i className="dot" /> Chưa trả lời ({currentQuestions.length - answeredCount})</span>
                  <span><i className="dot unknown-dot" /> Không biết ({currentQuestions.filter((qq) => unknown.has(qq.id)).length})</span>
                </div>
                {run.kind === 'group' ? (
                  <button className="btn primary wide" onClick={() => submitRun(false)}>Nộp bài & xem kết quả</button>
                ) : (
                  <button className="btn primary wide" onClick={() => submitSection(false)}>
                    {qi + 1 < run.queue.length ? 'Nộp phần này' : 'Nộp bài & xem kết quả'}
                  </button>
                )}
                {secScore && (
                  <div className="sheet-hint">Phần này: {currentQuestions.length} câu · {queueItem?.minutes} phút</div>
                )}
              </>
            )}
          </aside>
        </div>
      </div>
    );
  }

  // Rơi vào đây chỉ khi state lệch (vd reload giữa chừng mà run đã mất).
  return (
    <div className="app">
      <header className="header small"><h1>📝 Luyện thi JLPT N1/N2</h1></header>
      <main><div className="empty">Không có bài đang làm. <button className="btn primary" onClick={backHome}>Về trang chủ</button></div></main>
    </div>
  );
}

// Thẻ 1 kỳ thi ở trang chủ: làm từng phần / từng 問題 / toàn bộ đề.
function ExamCard({ item, onStart, onResume }) {
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Chỉ tải chi tiết đề khi mở thẻ (lazy) — danh sách 60 kỳ không cần
  // tải hết 3.649 câu cùng lúc.
  async function ensureExam() {
    if (exam) return exam;
    setLoading(true);
    setError(null);
    try {
      const ex = await getExam(item.id);
      setExam(ex);
      return ex;
    } catch (err) {
      setError(err.message || String(err));
      return null;
    } finally {
      setLoading(false);
    }
  }

  const progress = loadProgress(item.id);
  const hasAttempt = progress && Object.keys(progress.answers || {}).length > 0;
  const totalMinutes = exam
    ? exam.sections.reduce((n, s) => n + effectiveTimeMinutes(s, exam), 0)
    : null;

  return (
    <div className="exam-card">
      <span className="tag" style={{ background: '#e0f7f4', color: '#00897b' }}>Có giải thích tiếng Việt</span>
      {hasAttempt && <span className="tag" style={{ background: '#fff3d6', color: '#b97d00' }}>Đang làm dở · {Object.keys(progress.answers || {}).length} câu đã trả lời</span>}
      <h2>{item.title}</h2>
      <div className="exam-stats">
        <span className="stat">Kỳ {item.session}</span>
        <span className="stat">{item.questionCount ?? '?'} câu</span>
        {totalMinutes !== null && <span className="stat">{totalMinutes} phút</span>}
        {item.exam_date && <span className="stat">{item.exam_date}</span>}
      </div>
      {!exam && (
        <button className="btn" onClick={ensureExam} disabled={loading}>
          {loading ? 'Đang tải đề…' : 'Mở đề này'}
        </button>
      )}
      {error && <div className="error-box">Không tải được đề: {error}</div>}
      {exam && (
        <>
          <div className="sections">
            {sectionList(exam).map((s) => {
              const section = exam.sections.find((x) => x.id === s.id);
              return (
                <div key={s.id} className="section-row">
                  <div>
                    <strong>{s.nameVi || s.name}</strong> ({s.name}) — {s.count} câu · {effectiveTimeMinutes(section, exam)} phút
                  </div>
                  <button className="btn" onClick={() => onStart(exam.id, { kind: 'section', sectionId: s.id })}>
                    Làm phần này
                  </button>
                  <div className="part-buttons">
                    {(section.parts || []).map((p) => (
                      <button
                        key={`${s.id}|${p.id}`}
                        className="btn small"
                        title={p.title || p.id}
                        onClick={() => onStart(exam.id, { kind: 'part', sectionId: s.id, partId: p.id })}
                      >
                        {p.title || p.id}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="exam-actions">
            <button className="btn primary" onClick={() => onStart(exam.id, { kind: 'full' })}>
              ▶ Làm toàn bộ đề ({totalMinutes} phút)
            </button>
            {hasAttempt && (
              <>
                <button className="btn" onClick={() => onResume(exam.id)}>Tiếp tục bài đang làm</button>
                <button className="btn danger" onClick={() => { clearProgress(exam.id); window.location.reload(); }}>Làm lại từ đầu</button>
              </>
            )}
          </div>
          {/* Ghi chú nguồn dài (vd kỳ 2025-12) KHÔNG hiện trên thẻ — như bản
              tĩnh cũ, chỉ hiện ở dòng nguồn trong màn xem lại từng câu.
              Dữ liệu vẫn giữ nguyên trong JSON. */}
        </>
      )}
    </div>
  );
}
