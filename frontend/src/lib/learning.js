// Data layer hệ thống học: đọc programs/books/vocabulary/grammar_points
// từ Supabase (schema-learning.sql). Không có env thì trả mảng rỗng để UI
// hiện trạng thái chưa nối DB thay vì lỗi.
import { createClient } from '@supabase/supabase-js';

const URL_ = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = URL_ && KEY ? createClient(URL_, KEY) : null;

export const LEARNING_MODE = supabase ? 'supabase' : 'offline';

async function select(table, build) {
  if (!supabase) return [];
  let q = supabase.from(table).select('*');
  if (build) q = build(q);
  const { data, error } = await q;
  if (error) throw error;
  return data || [];
}

export const listPrograms = () =>
  select('programs', (q) => q.order('sort_order'));

export const listBooks = () =>
  select('books', (q) => q.order('sort_order'));

export const listLessons = (courseSlug) =>
  select('lessons', (q) => q.eq('course_slug', courseSlug).order('sort_order'));

// Danh sách cuộn vô hạn: lấy từng đợt bằng range, lọc theo cấp độ.
export async function listVocabulary({ levelId, offset = 0, limit = 20 } = {}) {
  return select('vocabulary', (q) => {
    let qq = q.order('sort_order').range(offset, offset + limit - 1);
    if (levelId) qq = qq.eq('level_id', levelId);
    return qq;
  });
}

export async function listGrammar({ levelId, offset = 0, limit = 20 } = {}) {
  return select('grammar_points', (q) => {
    let qq = q.order('sort_order').range(offset, offset + limit - 1);
    if (levelId) qq = qq.eq('level_id', levelId);
    return qq;
  });
}

// ===== Tài khoản + đồng bộ tiến độ =====
export { supabase };

export async function getSessionUser() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user || null;
}

export function onAuthChange(cb) {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange((_e, session) => cb(session?.user || null));
  return () => data.subscription.unsubscribe();
}

export async function signUp(email, password) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  return data; // session null = cần xác nhận email
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.user;
}

export async function signOut() {
  if (supabase) await supabase.auth.signOut();
}

// Đánh dấu chưa biết: ghi review_marks + tạo srs_states đến hạn ngay.
export async function syncMark(userId, entityType, slug, marked) {
  if (!supabase || !userId) return;
  if (marked) {
    await supabase.from('review_marks').upsert({
      user_id: userId, entity_type: entityType, entity_slug: slug, reason: 'unknown',
    });
    await supabase.from('srs_states').upsert({
      user_id: userId, entity_type: entityType, entity_slug: slug,
      due_at: new Date().toISOString(),
    }, { onConflict: 'user_id,entity_type,entity_slug', ignoreDuplicates: true });
  } else {
    await supabase.from('review_marks').delete()
      .eq('user_id', userId).eq('entity_type', entityType).eq('entity_slug', slug);
  }
}

export async function fetchMyMarks(userId) {
  if (!supabase || !userId) return {};
  const { data, error } = await supabase.from('review_marks')
    .select('entity_type, entity_slug').eq('user_id', userId);
  if (error) throw error;
  const out = {};
  (data || []).forEach((r) => { out[r.entity_slug] = r.entity_type; });
  return out;
}

// Thẻ SRS đến hạn + nội dung từ/mẫu tương ứng.
export async function fetchDueCards(userId) {
  if (!supabase || !userId) return [];
  const { data: states, error } = await supabase.from('srs_states')
    .select('*').eq('user_id', userId)
    .lte('due_at', new Date().toISOString()).order('due_at').limit(50);
  if (error) throw error;
  const cards = [];
  for (const s of states || []) {
    const table = s.entity_type === 'grammar' ? 'grammar_points' : 'vocabulary';
    const { data } = await supabase.from(table).select('*').eq('slug', s.entity_slug).single();
    if (data) cards.push({ state: s, item: data });
  }
  return cards;
}

// Chấm thẻ: grade 0 quên (10 phút), 1 khó (1 ngày), 2 nhớ (3 ngày), 3 dễ (7 ngày)
export async function gradeCard(userId, state, grade) {
  if (!supabase || !userId) return;
  const days = [0, 1, 3, 7][grade] ?? 1;
  const due = new Date(Date.now() + (grade === 0 ? 10 * 60e3 : days * 86400e3));
  await supabase.from('srs_states').update({
    due_at: due.toISOString(),
    interval_days: days,
    reps: (state.reps || 0) + 1,
    lapses: (state.lapses || 0) + (grade === 0 ? 1 : 0),
    updated_at: new Date().toISOString(),
  }).eq('user_id', userId).eq('entity_type', state.entity_type)
    .eq('entity_slug', state.entity_slug);
  await supabase.from('review_logs').insert({
    user_id: userId, entity_type: state.entity_type,
    entity_slug: state.entity_slug, grade,
  });
}
