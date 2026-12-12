// Tiến độ thật trên máy: ngày học, mục đánh dấu, kết quả luyện tập.
// Mọi số liệu hiển thị (streak, mục chờ ôn, tiến độ) lấy từ đây,
// không dùng số mẫu bịa.
const DAYS_KEY = 'mochi-study-days';
const MARKS_KEY = 'mochi-review-marks-v1';
const SCORES_KEY = 'mochi-study-scores';

export function touchToday() {
  try {
    const days = JSON.parse(localStorage.getItem(DAYS_KEY)) || [];
    const today = new Date().toISOString().slice(0, 10);
    if (!days.includes(today)) {
      days.push(today);
      localStorage.setItem(DAYS_KEY, JSON.stringify(days.slice(-365)));
    }
  } catch { /* bỏ qua */ }
}

export function realStreak() {
  try {
    const days = new Set(JSON.parse(localStorage.getItem(DAYS_KEY)) || []);
    let streak = 0;
    const d = new Date();
    if (!days.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1);
    while (days.has(d.toISOString().slice(0, 10))) {
      streak += 1;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  } catch { return 0; }
}

export function markCount() {
  try { return Object.keys(JSON.parse(localStorage.getItem(MARKS_KEY)) || {}).length; } catch { return 0; }
}

export function saveScore(kind, correct, total) {
  touchToday();
  try {
    const s = JSON.parse(localStorage.getItem(SCORES_KEY)) || {};
    const prev = s[kind] || { correct: 0, total: 0, sessions: 0 };
    s[kind] = { correct: prev.correct + correct, total: prev.total + total, sessions: prev.sessions + 1 };
    localStorage.setItem(SCORES_KEY, JSON.stringify(s));
  } catch { /* bỏ qua */ }
}

export function scores() {
  try { return JSON.parse(localStorage.getItem(SCORES_KEY)) || {}; } catch { return {}; }
}

export function examCountdown() {
  // Kỳ JLPT gần nhất: tháng 7 và tháng 12 hằng năm.
  const now = new Date();
  const candidates = [];
  for (const y of [now.getFullYear(), now.getFullYear() + 1]) {
    candidates.push(new Date(y, 6, 5), new Date(y, 11, 6));
  }
  const next = candidates.find((d) => d > now);
  return { days: Math.ceil((next - now) / 86400000), date: next };
}

export function speakJa(text) {
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    u.rate = 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  } catch { /* trình duyệt không hỗ trợ */ }
}
