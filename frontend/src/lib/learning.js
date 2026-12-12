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
