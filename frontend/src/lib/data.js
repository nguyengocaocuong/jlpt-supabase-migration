// Data layer: 2 mode, cùng output shape exam JSON lồng nhau.
//   - Mode 'supabase': đọc từ Supabase PostgREST khi có
//     VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY (xem api.md ở repo root).
//   - Mode 'json' (fallback, mặc định khi chưa có env): đọc file tĩnh trong
//     public/data/ do scripts/build-data.mjs sinh ra (lazy-load từng đề).
// Cả hai mode trả về đúng shape mà flattenExam() trong lib/exam.js nhận:
//   { id, session, level, title, exam_date, notes, images,
//     sections: [{ id, name, nameVi, timeMinutes, images,
//       parts: [{ id, title, type, instruction, instructionVi,
//         passage, passages, images,
//         questions: [{ id, number, stem, target, options, answer,
//           answerDisputed, answerSource, explanation, audio, script,
//           passageRef, optionCount, images }] }] }] }
// Ảnh: field `images` (mảng URL) được giữ ở mọi cấp nếu có; ảnh nhúng
// trong stem/passage (vd markdown ![alt](url)) đi kèm chuỗi text và được
// UI tách ra render. Schema Supabase hiện chưa có cột `images` — nếu có
// ảnh thì nó nằm trong cột `meta` JSONB, normalizeExam đọc từ đó.
// Bẫy đã biết: part nghe file rời dùng id p1–p5 trùng part ngôn ngữ —
// luôn key bằng (section_id, part_id), không bao giờ dùng part_id một mình.

import { createClient } from '@supabase/supabase-js';
import { flattenExam } from './exam.js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const DATA_MODE = SUPABASE_URL && SUPABASE_ANON_KEY ? 'supabase' : 'json';

const supabase = DATA_MODE === 'supabase'
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const BASE = import.meta.env.BASE_URL || '/';

// Chuẩn hóa 1 exam (từ JSON fallback hoặc ráp từ Supabase) về đúng shape
// camelCase ở trên. Chấp nhận cả tên snake_case (từ DB) lẫn camelCase
// (từ JSON) và cả `date` (file đề gốc) lẫn `exam_date`.
export function normalizeExam(raw) {
  if (!raw) return null;
  const id = raw.id;
  const session = raw.session || (id ? id.replace(/^N[12]-/, '') : null);
  const level = raw.level || (id && id.startsWith('N2-') ? 'N2' : 'N1');
  return {
    id,
    session,
    level,
    title: raw.title || `JLPT ${level} — ${session}`,
    exam_date: raw.exam_date || raw.date || null,
    notes: raw.notes || null,
    // Ảnh ở cấp đề (nếu có): giữ nguyên giá trị (URL tương đối hay tuyệt
    // đối đều giữ nguyên — xem README mục "Ảnh trong đề bài").
    images: raw.images ?? null,
    meta: raw.meta ?? null,
    sections: (raw.sections || []).map((s) => ({
      id: s.id,
      name: s.name ?? null,
      nameVi: s.nameVi ?? s.name_vi ?? null,
      timeMinutes: s.timeMinutes ?? s.time_minutes ?? null,
      images: s.images ?? null,
      meta: s.meta ?? null,
      parts: (s.parts || []).map((p) => ({
        id: p.id,
        title: p.title ?? null,
        type: p.type ?? null,
        instruction: p.instruction ?? null,
        instructionVi: p.instructionVi ?? p.instruction_vi ?? null,
        passage: p.passage ?? null,
        passages: p.passages ?? null,
        images: p.images ?? null,
        meta: p.meta ?? null,
        questions: (p.questions || []).map((q) => ({
          id: q.id,
          // number giữ nguyên dạng TEXT ("3-1"/"3-2" ở 4 câu nghe 問題5-3).
          number: q.number,
          stem: q.stem ?? null,
          target: q.target ?? null,
          options: q.options ?? [],
          answer: q.answer ?? null,
          answerDisputed: q.answerDisputed ?? q.answer_disputed ?? false,
          answerSource: q.answerSource ?? q.answer_source ?? null,
          explanation: q.explanation ?? null,
          audio: q.audio ?? q.audio_url ?? null,
          script: q.script ?? null,
          passageRef: q.passageRef ?? q.passage_ref ?? null,
          optionCount: q.optionCount ?? q.option_count ?? null,
          // Ảnh của câu: field `images` nếu có; nếu map từ Supabase mà
          // bảng chưa có cột images thì ảnh nằm trong meta JSONB.
          images: q.images ?? (q.meta && q.meta.images) ?? null,
          meta: q.meta ?? null,
        })),
      })),
    })),
  };
}

// ---------------------------------------------------------------------------
// (a) Danh sách kỳ thi theo cấp — mới nhất trước, kèm số câu mỗi kỳ.
// ---------------------------------------------------------------------------
export async function listExams(level) {
  if (DATA_MODE === 'supabase') {
    const [{ data: exams, error }, { data: counts, error: countError }] = await Promise.all([
      supabase
        .from('exams')
        .select('id,session,level,title,exam_date,notes')
        .eq('level', level)
        .order('session', { ascending: false }),
      supabase.from('exam_question_counts').select('exam_id,question_count'),
    ]);
    if (error) throw error;
    if (countError) throw countError;
    const countMap = new Map((counts || []).map((c) => [c.exam_id, c.question_count]));
    return (exams || []).map((e) => ({ ...e, questionCount: countMap.get(e.id) ?? null }));
  }
  const res = await fetch(`${BASE}data/index.json`);
  if (!res.ok) throw new Error(`Không tải được data/index.json (HTTP ${res.status}) — chạy "npm run build-data" để sinh public/data/.`);
  const index = await res.json();
  return index
    .filter((e) => e.level === level)
    .sort((a, b) => (a.session < b.session ? 1 : a.session > b.session ? -1 : 0));
}

// ---------------------------------------------------------------------------
// (b) Một đề đầy đủ.
// ---------------------------------------------------------------------------
export async function getExam(examId) {
  if (DATA_MODE === 'supabase') return getExamSupabase(examId);
  const res = await fetch(`${BASE}data/exams/${examId}.json`);
  if (!res.ok) throw new Error(`Không tải được đề ${examId} (HTTP ${res.status})`);
  return normalizeExam(await res.json());
}

async function getExamSupabase(examId) {
  const [exRes, secRes, partRes, qRes] = await Promise.all([
    supabase.from('exams').select('*').eq('id', examId).single(),
    supabase.from('sections').select('*').eq('exam_id', examId).order('sort_order', { ascending: true }),
    supabase.from('parts').select('*').eq('exam_id', examId)
      .order('section_id', { ascending: true })
      .order('sort_order', { ascending: true }),
    supabase.from('questions').select('*').eq('exam_id', examId).order('sort_order', { ascending: true }),
  ]);
  for (const r of [exRes, secRes, partRes, qRes]) {
    if (r.error) throw r.error;
  }
  const exam = exRes.data;
  if (!exam) throw new Error(`Không tìm thấy đề ${examId}`);
  // Ráp lồng nhau, luôn kèm section_id khi gom part/question (bẫy id part
  // nghe trùng id part ngôn ngữ).
  const sections = (secRes.data || []).map((s) => ({
    ...s,
    parts: (partRes.data || [])
      .filter((p) => p.section_id === s.id)
      .map((p) => ({
        ...p,
        questions: (qRes.data || []).filter(
          (q) => q.section_id === s.id && q.part_id === p.id,
        ),
      })),
  }));
  return normalizeExam({ ...exam, sections });
}

// ---------------------------------------------------------------------------
// (c) Tìm câu cho Sổ ôn tập theo danh sách entry.
// entries: [{ questionId, examId, sectionId, partId, reason }]
// Trả về câu đã flatten (kèm examId/sectionId/partId/passages/reason),
// đúng thứ tự entries ban đầu.
// ---------------------------------------------------------------------------
export async function getQuestionsByIds(entries) {
  if (!entries.length) return [];
  if (DATA_MODE === 'supabase') {
    const ids = entries.map((e) => e.questionId);
    const rows = [];
    for (let i = 0; i < ids.length; i += 100) {
      const chunk = ids.slice(i, i + 100);
      const { data, error } = await supabase
        .from('questions')
        .select('id,exam_id,section_id,part_id,number,stem,target,options,answer,answer_disputed,answer_source,explanation,audio_url,script,passage_ref,option_count,meta')
        .in('id', chunk);
      if (error) throw error;
      rows.push(...(data || []));
    }
    // Đoạn văn nằm ở parts, không nằm ở questions — lấy thêm 1 lần cho
    // tất cả exam liên quan, rồi match theo (exam_id, section_id, part_id).
    const examIds = [...new Set(entries.map((e) => e.examId))];
    const { data: parts, error: partError } = await supabase
      .from('parts')
      .select('exam_id,section_id,id,passage,passages')
      .in('exam_id', examIds);
    if (partError) throw partError;
    const partMap = new Map(
      (parts || []).map((p) => [`${p.exam_id}|${p.section_id}|${p.id}`, p]),
    );
    const byId = new Map(rows.map((q) => [q.id, q]));
    return entries
      .map((e) => {
        const q = byId.get(e.questionId);
        if (!q) return null;
        const part = partMap.get(`${q.exam_id}|${q.section_id}|${q.part_id}`);
        const passages = part?.passages
          ?? (part?.passage ? [{ label: '', text: part.passage, note: '' }] : []);
        return {
          ...q,
          examId: q.exam_id,
          session: q.exam_id.replace(/^N[12]-/, ''),
          sectionId: q.section_id,
          partId: q.part_id,
          answerDisputed: q.answer_disputed,
          answerSource: q.answer_source,
          audio: q.audio_url,
          passageRef: q.passage_ref,
          optionCount: q.option_count,
          // Ảnh: bảng hiện chưa có cột images nên đọc từ meta JSONB nếu có.
          images: q.images ?? (q.meta && q.meta.images) ?? null,
          passages,
          reason: e.reason,
        };
      })
      .filter(Boolean);
  }
  // Fallback JSON: load từng exam chứa câu rồi lọc theo id.
  const byExam = new Map();
  for (const e of entries) {
    if (!byExam.has(e.examId)) byExam.set(e.examId, []);
    byExam.get(e.examId).push(e);
  }
  const out = [];
  for (const [examId, list] of byExam) {
    const exam = await getExam(examId);
    const flat = flattenExam(exam, { kind: 'full' });
    const map = new Map(flat.map((q) => [q.id, q]));
    for (const e of list) {
      const q = map.get(e.questionId);
      if (q) out.push({ ...q, reason: e.reason });
    }
  }
  const order = new Map(entries.map((e, i) => [e.questionId, i]));
  return out.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
}
