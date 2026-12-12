// ============================================================================
// seed.mjs — Seed ngân hàng đề thi JLPT (N1 + N2) vào Supabase
// ============================================================================
// Dữ liệu nguồn: ~/workspace/jlpt-practice/data/
//   - 110 file exam-*.json + mondai7-batch6.json (TUYỆT ĐỐI KHÔNG đọc
//     mondai7-batch1..5.json — trùng dữ liệu mondai7; không đọc thư
//     mục fragments/ — file trung gian có answer null; không đọc file
//     .md hay script .py trong explanations/).
//   - 60 file explanations/*.json, gộp lời giải theo đúng id câu hỏi.
// Sau khi gộp đúng: N1 30 kỳ / 2.355 câu, N2 30 kỳ / 1.294 câu,
// tổng 3.649 câu, id câu hỏi duy nhất toàn cục, 0 trùng.
//
// Cách chạy:
//   node seed.mjs --dry-run     Chỉ transform + in báo cáo kiểm chứng,
//                               KHÔNG gọi Supabase, KHÔNG cần env,
//                               KHÔNG cần npm install (import supabase-js
//                               là lazy, chỉ chạy ở chế độ seed thật).
//   node seed.mjs               Seed thật: upsert exams → sections →
//                               parts → questions theo PK (chạy lại
//                               không nhân đôi). Cần SUPABASE_URL và
//                               SUPABASE_SERVICE_ROLE_KEY (xem .env.example).
//
// Env (đọc từ process.env; có hỗ trợ file .env cùng thư mục seed,
// tự parse thủ công, không cần dependency dotenv):
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, JLPT_DATA_DIR (tùy chọn).
//
// Yêu cầu: Node >= 18 (dùng fetch/file URL API chuẩn, ESM).
// ============================================================================

import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SEED_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPORT_PATH = path.join(SEED_DIR, 'dry-run-report.json');

// Thư mục dữ liệu mặc định: ~/workspace/jlpt-practice/data/
// (tính tương đối từ vị trí script để vẫn đúng khi checkout repo ở chỗ khác).
const DEFAULT_DATA_DIR = path.resolve(
  SEED_DIR, '..', '..', '..', '..', '..', 'jlpt-practice', 'data',
);

const CHUNK_SIZE = 500; // số dòng mỗi lần upsert, tránh vượt giới hạn Supabase

// Id câu hỏi có đáp án tranh cãi (answerDisputed = true) — chỉ để đối chiếu
// trong báo cáo dry-run, KHÔNG dùng để ép dữ liệu (giá trị lấy từ JSON gốc).
const EXPECTED_DISPUTED_IDS = [
  '2015-12-q36', '2015-12-q37', '2015-12-q51', '2015-12-q54', '2015-12-q63',
  '2016-07-q36', '2016-07-q37',
  '2025-07-q8', '2025-07-q15', '2025-07-q20',
];

// Suy type cho part N1 khi JSON gốc thiếu (part N2 để NULL, không bịa type).
const N1_PART_TYPE_BY_ID = {
  p1: 'reading-kanji',
  p2: 'fill-word',
  p3: 'paraphrase',
  p4: 'usage',
  p5: 'grammar',
  p6: 'ordering',
  p7: 'cloze',
  p8: 'reading-short',
  p9: 'reading',
  p10: 'reading',
  p11: 'reading',
  p12: 'reading',
  p13: 'reading',
};

// Thứ tự hiển thị section: ngôn ngữ/đọc trước, nghe sau.
const SECTION_SORT_ORDER = { language: 1, 'language-reading': 1, listening: 2 };

// Các key đã có cột riêng ở từng cấp — key nào ngoài danh sách này sẽ
// được đưa vào cột meta JSONB để không mất thông tin.
const PART_KNOWN_KEYS = new Set([
  'id', 'title', 'type', 'instruction', 'instructionVi',
  'questions', 'passage', 'passages',
]);
const QUESTION_KNOWN_KEYS = new Set([
  'id', 'number', 'stem', 'target', 'options', 'answer', 'answerDisputed',
  'answerSource', 'audio', 'script', 'explanation',
  'passageRef', 'optionCount', 'notes',
]);

// ---------------------------------------------------------------------------
// Tiện ích nhỏ
// ---------------------------------------------------------------------------
const warnings = [];
// exam_date chuẩn hóa từ dạng YYYY-MM (thiếu ngày) về YYYY-MM-01 — xem
// normalizeExamDate() bên dưới. Ghi lại để báo cáo dry-run đối chiếu được.
const normalizedDates = [];
function warn(message) {
  warnings.push(message);
  console.warn(`  ⚠️  ${message}`);
}
function log(message) {
  console.log(message);
}

/** Đọc file .env cùng thư mục seed (nếu có), chỉ set key chưa có sẵn. */
async function loadDotEnv() {
  const envPath = path.join(SEED_DIR, '.env');
  try {
    const text = await fs.readFile(envPath, 'utf8');
    for (const line of text.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      // Bỏ dấu nháy bao quanh giá trị nếu có: KEY="value" / KEY='value'.
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (key && process.env[key] === undefined) process.env[key] = value;
    }
  } catch {
    // Không có file .env là bình thường (dry-run không cần env).
  }
}

/** Lấy số thứ tự trong id part (p7 → 7, l3 → 3); không parse được → null. */
function partNumber(partId) {
  const m = /^([pl])(\d+)$/.exec(partId);
  return m ? Number(m[2]) : null;
}

/** Bỏ hậu tố khỏi id thô: 2024-12-mondai7 / 2024-12-n1 / 2024-12-n2 → 2024-12. */
function normalizeSession(rawId) {
  return rawId.replace(/-(mondai7|n1|n2)$/, '');
}

/**
 * Chuẩn hóa exam_date về dạng YYYY-MM-DD để đưa vào cột DATE.
 * - "2024-12-01" → giữ nguyên.
 * - "2010-07" (chỉ có YYYY-MM — gặp ở 16 file N2 2010-07..2017-07 và
 *   2022-07) → "2010-07-01". Đây là chuẩn hóa định dạng, KHÔNG phải bịa
 *   ngày: tháng giữ nguyên, ngày lấy mùng 1 giống hệt mọi file batch
 *   khác (toàn bộ file batch còn lại đều ghi ngày mùng 1 tháng).
 * - Dạng khác → NULL + cảnh báo (không đưa chuỗi lạ vào cột DATE).
 */
function normalizeExamDate(value, examId) {
  if (typeof value !== 'string') return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  if (/^\d{4}-\d{2}$/.test(value)) {
    normalizedDates.push(`${examId}: ${value} → ${value}-01`);
    return `${value}-01`;
  }
  warn(`Kỳ ${examId} có exam_date lạ (${JSON.stringify(value)}) — để exam_date NULL.`);
  return null;
}

// ---------------------------------------------------------------------------
// Bước 1: đọc file lời giải (explanations/*.json)
// ---------------------------------------------------------------------------
async function loadExplanations(dataDir) {
  const dir = path.join(dataDir, 'explanations');
  const names = (await fs.readdir(dir))
    .filter((n) => n.endsWith('.json'))
    .sort();
  const map = new Map(); // id câu hỏi → chuỗi lời giải tiếng Việt
  let filesRead = 0;
  for (const name of names) {
    const data = JSON.parse(
      await fs.readFile(path.join(dir, name), 'utf8'),
    );
    filesRead += 1;
    for (const [qid, text] of Object.entries(data)) {
      if (map.has(qid)) {
        warn(`Lời giải trùng id ${qid} ở nhiều file (file ${name}) — giữ bản đọc trước.`);
        continue;
      }
      if (typeof text !== 'string') {
        warn(`Lời giải của ${qid} trong ${name} không phải chuỗi — bỏ qua.`);
        continue;
      }
      map.set(qid, text);
    }
  }
  log(`[1/4] Đã đọc ${filesRead} file lời giải → ${map.size} lời giải (key = id câu hỏi).`);
  return { map, filesRead };
}

// ---------------------------------------------------------------------------
// Bước 2: đọc + gộp file đề thi thành exam/section/part/question
// ---------------------------------------------------------------------------
async function loadExamFiles(dataDir) {
  const names = (await fs.readdir(dataDir))
    .filter((n) => n.endsWith('.json'))
    .filter((n) => n.startsWith('exam-') || n === 'mondai7-batch6.json')
    .sort();
  // Kiểm tra an toàn: không bao giờ đọc batch1–5 / fragments / file .md / .py.
  // (readdir + filter ở trên đã loại chúng; nếu ai đó thêm file lạ vào
  // thư mục data thì nó cũng không lọt vào danh sách này.)
  const excluded = (await fs.readdir(dataDir)).filter(
    (n) =>
      /^mondai7-batch[1-5]\.json$/.test(n) ||
      n === 'exam-2026-07-p1-6-RESEARCH.md',
  );
  if (excluded.length > 0) {
    log(`[2/4] Đã bỏ qua đúng các file không được đọc: ${excluded.join(', ')}`);
  }

  const files = [];
  for (const name of names) {
    const data = JSON.parse(await fs.readFile(path.join(dataDir, name), 'utf8'));
    // File có 2 dạng: { exams: [...] } (file batch) hoặc exam đơn
    // { id, title, date, notes, sections } (đề full, mondai7 rời).
    let rawExams;
    if (Array.isArray(data.exams)) rawExams = data.exams;
    else if (Array.isArray(data.sections)) rawExams = [data];
    else {
      warn(`File ${name} không có dạng exam quen thuộc (thiếu exams/sections) — bỏ qua.`);
      continue;
    }
    files.push({ name, rawExams });
  }
  log(`[2/4] Đã đọc ${files.length} file đề thi (110 file exam-*.json + mondai7-batch6.json).`);
  return files;
}

// ---------------------------------------------------------------------------
// Bước 3: transform — gộp các mảnh file thành 4 bảng
// ---------------------------------------------------------------------------
function transform(files, explanations) {
  // examsById: examId DB ("N1-2024-12") → bản ghi exam đang gộp.
  const examsById = new Map();
  const questionsById = new Map(); // id câu hỏi → bản ghi question
  let duplicateQuestionIds = 0;

  for (const { name: fileName, rawExams } of files) {
    // Level suy từ tên file, KHÔNG suy từ id thô (id thô không thống nhất):
    // exam-n2-* → N2, còn lại (kể cả mondai7-batch6.json) → N1.
    const level = fileName.startsWith('exam-n2-') ? 'N2' : 'N1';

    for (const raw of rawExams) {
      const session = normalizeSession(raw.id);
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(session)) {
        warn(`Id thô ${raw.id} trong ${fileName} không chuẩn hóa được session YYYY-MM — bỏ qua kỳ này.`);
        continue;
      }
      const examId = `${level}-${session}`;

      // Loại file của mảnh này: full = 1 file chứa cả 2 section
      // (chỉ exam-2015-12.json và exam-2016-07.json); còn lại suy từ tên file.
      const sectionIds = (raw.sections ?? []).map((s) => s.id);
      let kind = 'other';
      if (sectionIds.includes('language-reading') && sectionIds.includes('listening')) {
        kind = 'full';
      } else if (fileName.includes('-p1-6')) kind = 'p1-6';
      else if (fileName.includes('-p1-7')) kind = 'p1-7';
      else if (fileName.includes('-listening')) kind = 'listening';
      else if (fileName.includes('mondai7')) kind = 'mondai7';

      let exam = examsById.get(examId);
      if (!exam) {
        const [year, month] = session.split('-');
        exam = {
          id: examId,
          session,
          level,
          // Title chuẩn, tự sinh — bỏ qua title khác nhau của từng file
          // (... — 問題1–6 / ... — 聴解 / ... — 問題7).
          title: `JLPT ${level} — ${year}年${Number(month)}月`,
          exam_date: null,
          notes: null,
          // Mảnh thô giữ lại để tính exam_date/notes/time_minutes sau.
          _fragments: [], // { kind, date, notes, file }
          _sections: new Map(), // sectionId → section đang gộp
          _isFull: false,
        };
        examsById.set(examId, exam);
      }
      if (kind === 'full') exam._isFull = true;
      exam._fragments.push({ kind, date: raw.date ?? null, notes: raw.notes ?? null, file: fileName });

      for (const rawSection of raw.sections ?? []) {
        const sectionId = rawSection.id;
        let section = exam._sections.get(sectionId);
        if (!section) {
          section = {
            exam_id: examId,
            id: sectionId,
            sort_order: SECTION_SORT_ORDER[sectionId] ?? 99,
            name: rawSection.name ?? null,
            name_vi: rawSection.nameVi ?? null,
            time_minutes: null, // tính sau khi gộp xong (cần biết có p7 không)
            _fragments: [], // { timeMinutes, fromFull, file }
            _parts: new Map(), // partId → part đang gộp
          };
          if (!(sectionId in SECTION_SORT_ORDER)) {
            warn(`Section id lạ ${sectionId} ở kỳ ${examId} (file ${fileName}) — sort_order để 99.`);
          }
          exam._sections.set(sectionId, section);
        }
        // name/nameVi: giữ bản đầu tiên khác null; khác nhau thì cảnh báo.
        for (const [rawKey, key] of [['name', 'name'], ['nameVi', 'name_vi']]) {
          const value = rawSection[rawKey] ?? null;
          if (value !== null && section[key] === null) section[key] = value;
          else if (value !== null && section[key] !== null && section[key] !== value) {
            warn(`Section ${sectionId} kỳ ${examId} có ${rawKey} khác nhau giữa các file ("${section[key]}" vs "${value}") — giữ bản đầu.`);
          }
        }
        section._fragments.push({
          timeMinutes: rawSection.timeMinutes ?? null,
          fromFull: kind === 'full',
          file: fileName,
        });

        for (const rawPart of rawSection.parts ?? []) {
          // Part id giữ nguyên như file: nghe rời dùng p1–p5, đề full
          // dùng l1–l5 (schema.sql quy định PK gồm cả section_id nên
          // p1 nghe và p1 ngôn ngữ cùng kỳ không đụng nhau).
          const partId = rawPart.id;
          let part = section._parts.get(partId);
          if (!part) {
            const n = partNumber(partId);
            part = {
              exam_id: examId,
              section_id: sectionId,
              id: partId,
              sort_order: n ?? 99, // thứ tự theo số trong id (p1..p13 / l1..l5)
              title: rawPart.title ?? null,
              type: rawPart.type ?? null,
              instruction: rawPart.instruction ?? null,
              instruction_vi: rawPart.instructionVi ?? null,
              passage: rawPart.passage ?? null,
              // [] giữ nguyên [], thiếu key (hoặc null) → NULL.
              passages: 'passages' in rawPart ? rawPart.passages : null,
              meta: {},
              _questions: [],
            };
            if (n === null) {
              warn(`Part id lạ ${partId} ở ${examId}/${sectionId} — sort_order để 99.`);
            }
            section._parts.set(partId, part);
          }

          // Key lạ ở part → meta (uncertain, note, timeMinutes...).
          for (const [key, value] of Object.entries(rawPart)) {
            if (!PART_KNOWN_KEYS.has(key)) part.meta[key] = value;
          }
          // title/type: nếu mảnh sau có mà mảnh trước thiếu thì bổ sung.
          if (part.title === null && rawPart.title != null) part.title = rawPart.title;
          if (part.type === null && rawPart.type != null) part.type = rawPart.type;
          if (part.passage === null && rawPart.passage != null) part.passage = rawPart.passage;
          if (part.passages === null && 'passages' in rawPart && rawPart.passages !== null) {
            part.passages = rawPart.passages;
          }

          for (const rawQ of rawPart.questions ?? []) {
            if (rawQ.id == null) {
              warn(`Câu hỏi thiếu id ở ${examId}/${sectionId}/${partId} (file ${fileName}) — bỏ qua.`);
              continue;
            }
            if (questionsById.has(rawQ.id)) {
              duplicateQuestionIds += 1;
              warn(`Trùng id câu hỏi ${rawQ.id} (file ${fileName}) — giữ bản đọc trước.`);
              continue;
            }
            // number lưu dạng TEXT: số nguyên → "41", chuỗi "3-1" giữ nguyên.
            if (rawQ.number === null || rawQ.number === undefined) {
              warn(`Câu ${rawQ.id} thiếu number — bỏ qua (cột number NOT NULL).`);
              continue;
            }
            // options: schema đặt NOT NULL nên null → [] (ghi rõ ở báo cáo).
            let options = rawQ.options;
            let optionsWasNull = false;
            if (options === null || options === undefined) {
              options = [];
              optionsWasNull = true;
            }
            // Key lạ ở câu hỏi → meta (notes: 2 câu; key lạ khác nếu có).
            const meta = {};
            for (const [key, value] of Object.entries(rawQ)) {
              if (!QUESTION_KNOWN_KEYS.has(key)) meta[key] = value;
            }
            if ('notes' in rawQ && rawQ.notes !== null && rawQ.notes !== undefined) {
              meta.notes = rawQ.notes;
            }
            // audio/script trong JSON đều null → NULL (bước audio làm sau).
            const audioUrl = typeof rawQ.audio === 'string' && rawQ.audio ? rawQ.audio : null;
            if (rawQ.audio !== null && rawQ.audio !== undefined && audioUrl === null) {
              warn(`Câu ${rawQ.id} có audio không phải chuỗi URL (${JSON.stringify(rawQ.audio)}) — để audio_url NULL.`);
            }
            const script = typeof rawQ.script === 'string' && rawQ.script ? rawQ.script : null;
            if (rawQ.script !== null && rawQ.script !== undefined && script === null) {
              warn(`Câu ${rawQ.id} có script không phải chuỗi — để script NULL.`);
            }
            // answer: int 0-based; dữ liệu hiện tại không có null.
            if (
              rawQ.answer !== null &&
              rawQ.answer !== undefined &&
              (!Number.isInteger(rawQ.answer) || rawQ.answer < 0 || rawQ.answer > 3)
            ) {
              warn(`Câu ${rawQ.id} có answer lạ (${JSON.stringify(rawQ.answer)}) — giữ nguyên để DB CHECK bắt lỗi.`);
            }
            const question = {
              id: rawQ.id,
              exam_id: examId,
              section_id: sectionId,
              part_id: partId,
              number: String(rawQ.number),
              sort_order: part._questions.length + 1, // thứ tự câu trong part
              stem: rawQ.stem ?? null,
              target: rawQ.target ?? null,
              options,
              answer: rawQ.answer ?? null,
              answer_disputed: rawQ.answerDisputed === true,
              answer_source: rawQ.answerSource ?? null,
              // Lời giải gộp từ explanations/*.json theo đúng id;
              // inline explanation trong file đề luôn null nên không dùng.
              explanation: explanations.has(rawQ.id)
                ? explanations.get(rawQ.id)
                : (rawQ.explanation ?? null),
              audio_url: audioUrl,
              script,
              passage_ref: rawQ.passageRef ?? null,
              option_count: rawQ.optionCount ?? null,
              meta,
              _optionsWasNull: optionsWasNull,
            };
            if (rawQ.explanation !== null && rawQ.explanation !== undefined && !explanations.has(rawQ.id)) {
              warn(`Câu ${rawQ.id} có explanation inline (không qua file explanations/) — đã dùng bản inline.`);
            }
            questionsById.set(rawQ.id, question);
            part._questions.push(question);
          }
        }
      }
    }
  }

  // --- Hoàn thiện exam: exam_date / notes (ưu tiên p1-6/full, rồi nghe) ---
  const DATE_PRIORITY = { full: 0, 'p1-6': 1, 'p1-7': 1, listening: 2, mondai7: 3, other: 4 };
  for (const exam of examsById.values()) {
    const frags = [...exam._fragments].sort(
      (a, b) => (DATE_PRIORITY[a.kind] ?? 4) - (DATE_PRIORITY[b.kind] ?? 4),
    );
    for (const frag of frags) {
      if (exam.exam_date === null && frag.date) exam.exam_date = normalizeExamDate(frag.date, exam.id);
      if (exam.notes === null && frag.notes) exam.notes = frag.notes;
    }
    // Cảnh báo nếu các mảnh cho ngày khác nhau (vd ngày mùng 1 tháng ở
    // file batch vs ngày thi thật ở đề full — giữ nguyên như nguồn).
    const dates = new Set(exam._fragments.map((f) => f.date).filter(Boolean));
    if (dates.size > 1) {
      warn(`Kỳ ${exam.id} có nhiều exam_date khác nhau (${[...dates].join(', ')}) — giữ ${exam.exam_date}.`);
    }
  }

  // --- Hoàn thiện section: name mặc định + time_minutes ---
  for (const exam of examsById.values()) {
    for (const section of exam._sections.values()) {
      if (section.id === 'listening') {
        if (section.name === null) {
          section.name = '聴解';
          warn(`Section nghe kỳ ${exam.id} thiếu name — mặc định "聴解".`);
        }
        if (section.name_vi === null) {
          section.name_vi = 'Nghe hiểu';
          warn(`Section nghe kỳ ${exam.id} thiếu nameVi — mặc định "Nghe hiểu".`);
        }
      } else if (section.name === null || section.name_vi === null) {
        warn(`Section ${section.id} kỳ ${exam.id} thiếu name/nameVi — để NULL (schema cho phép).`);
      }

      const fromFull = section._fragments.find((f) => f.fromFull);
      if (fromFull) {
        // Đề full: giữ nguyên giờ trong file (110 ngôn ngữ / 60 nghe).
        section.time_minutes = fromFull.timeMinutes ?? null;
        if (section.time_minutes === null) {
          warn(`Section ${section.id} kỳ ${exam.id} là đề full nhưng thiếu timeMinutes — để NULL.`);
        }
      } else if (exam.level === 'N2') {
        section.time_minutes = null; // N2 giữ nguyên như nguồn (luôn NULL).
      } else if (section.id === 'listening') {
        section.time_minutes = 60;
      } else {
        // N1 gộp: ngôn ngữ = 75 nếu có cả p1-6 và p7, 60 nếu chỉ p1-6.
        section.time_minutes = section._parts.has('p7') ? 75 : 60;
      }
    }
  }

  // --- Hoàn thiện part: suy title/type còn thiếu (chỉ N1) ---
  for (const exam of examsById.values()) {
    for (const section of exam._sections.values()) {
      for (const part of section._parts.values()) {
        if (part.title === null) {
          const n = partNumber(part.id);
          if (n !== null) part.title = `問題${n}`;
          else warn(`Part ${part.id} ở ${exam.id}/${section.id} thiếu title và không suy được số — để NULL.`);
        }
        if (part.type === null) {
          if (exam.level === 'N1') {
            if (section.id === 'listening') part.type = 'listening';
            else if (part.id in N1_PART_TYPE_BY_ID) part.type = N1_PART_TYPE_BY_ID[part.id];
            else warn(`Part ${part.id} ở ${exam.id}/${section.id} thiếu type và không suy được — để NULL.`);
          }
          // N2: type để NULL, không bịa type cho N2.
        }
      }
    }
  }

  // --- Xếp thành mảng phẳng theo đúng thứ tự seed (exams → sections → parts → questions) ---
  const exams = [...examsById.values()]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map(({ _fragments, _sections, _isFull, ...rest }) => rest);
  const sections = [];
  const parts = [];
  const questions = [];
  for (const exam of [...examsById.values()].sort((a, b) => a.id.localeCompare(b.id))) {
    for (const section of [...exam._sections.values()].sort((a, b) => a.sort_order - b.sort_order)) {
      const { _fragments, _parts, ...sectionRow } = section;
      sections.push(sectionRow);
      for (const part of [...section._parts.values()].sort((a, b) => a.sort_order - b.sort_order)) {
        const { _questions, ...partRow } = part;
        parts.push(partRow);
        questions.push(..._questions);
      }
    }
  }

  return { exams, sections, parts, questions, duplicateQuestionIds };
}

// ---------------------------------------------------------------------------
// Bước 4a: dry-run — kiểm chứng, in báo cáo, ghi dry-run-report.json
// ---------------------------------------------------------------------------
function buildReport({ exams, sections, parts, questions, duplicateQuestionIds, filesRead, explanationsRead }) {
  const byLevel = (rows, key) => {
    const out = {};
    for (const r of rows) out[r[key]] = (out[r[key]] ?? 0) + 1;
    return out;
  };
  const examById = new Map(exams.map((e) => [e.id, e]));
  const levelOf = (q) => examById.get(q.exam_id)?.level ?? '?';

  const questionsByLevel = { N1: 0, N2: 0 };
  for (const q of questions) questionsByLevel[levelOf(q)] += 1;

  const distinctIds = new Set(questions.map((q) => q.id)).size;
  const disputed = questions.filter((q) => q.answer_disputed).map((q) => q.id).sort();
  const disputedExpected = [...EXPECTED_DISPUTED_IDS].sort();
  const disputedOk =
    disputed.length === disputedExpected.length &&
    disputed.every((id, i) => id === disputedExpected[i]);

  const stringNumber = questions
    .filter((q) => !/^\d+$/.test(q.number))
    .map((q) => ({ id: q.id, number: q.number }));
  const optionsWasNull = questions.filter((q) => q._optionsWasNull).map((q) => q.id);
  const answerNull = questions.filter((q) => q.answer === null || q.answer === undefined).length;
  const optionsEmpty = questions.filter((q) => Array.isArray(q.options) && q.options.length === 0).length;

  // Lời giải: số câu có / không có, và nhóm của các câu chưa có.
  const explNull = questions.filter((q) => q.explanation === null || q.explanation === undefined);
  const explNullByGroup = { listening: 0, mondai7_p7: 0, reading_p8_p13: 0, other: 0 };
  const explNullOtherIds = [];
  for (const q of explNull) {
    if (q.section_id === 'listening') explNullByGroup.listening += 1;
    else if (q.part_id === 'p7') explNullByGroup.mondai7_p7 += 1;
    else if (/^p([89]|1[0-3])$/.test(q.part_id)) explNullByGroup.reading_p8_p13 += 1;
    else {
      explNullByGroup.other += 1;
      explNullOtherIds.push(q.id);
    }
  }

  // Câu nghe: toàn bộ phải có audio_url NULL (chưa có audio).
  const listeningQs = questions.filter((q) => q.section_id === 'listening');
  const listeningWithAudio = listeningQs.filter((q) => q.audio_url !== null).length;

  // Trùng (level, session): exam id đã là LEVEL-SESSION nên trùng id = trùng cặp này.
  const examIdCounts = byLevel(exams, 'id');
  const dupExams = Object.entries(examIdCounts).filter(([, n]) => n > 1).map(([id]) => id);

  const sectionsNullTime = sections
    .filter((s) => s.time_minutes === null || s.time_minutes === undefined)
    .map((s) => `${s.exam_id}/${s.id}`);
  const sectionsNullTimeNonN2 = sectionsNullTime.filter((s) => !s.startsWith('N2-'));

  const partsNullTitle = parts.filter((p) => p.title === null || p.title === undefined).length;
  const partsNullTypeN1 = parts.filter(
    (p) => (p.type === null || p.type === undefined) && examById.get(p.exam_id)?.level === 'N1',
  ).length;
  const partsNullTypeN2 = parts.filter(
    (p) => (p.type === null || p.type === undefined) && examById.get(p.exam_id)?.level === 'N2',
  ).length;

  const stemNull = questions.filter((q) => q.stem === null || q.stem === undefined).length;
  // exam_date đưa vào cột DATE nên phải đúng dạng YYYY-MM-DD; ngày dạng
  // "2010-12" (chỉ YYYY-MM, gặp ở vài file nghe) sẽ làm seed thật lỗi
  // nên phải phát hiện ở dry-run. Dữ liệu hiện tại: mọi kỳ đều lấy ngày
  // từ file p1-6/full nên không gặp trường hợp này.
  const badExamDates = exams
    .filter((e) => e.exam_date !== null && !/^\d{4}-\d{2}-\d{2}$/.test(e.exam_date))
    .map((e) => `${e.id}=${e.exam_date}`);
  const targetCount = questions.filter((q) => q.target !== null && q.target !== undefined).length;
  const passageRefCount = questions.filter((q) => q.passage_ref !== null && q.passage_ref !== undefined).length;
  const optionCountCount = questions.filter((q) => q.option_count !== null && q.option_count !== undefined).length;
  const metaNotesCount = questions.filter((q) => q.meta && 'notes' in q.meta).length;
  const passagesEmpty = parts.filter((p) => Array.isArray(p.passages) && p.passages.length === 0).length;
  const passagesArray = parts.filter((p) => Array.isArray(p.passages) && p.passages.length > 0).length;
  const passagesNull = parts.filter((p) => p.passages === null || p.passages === undefined).length;
  const passageTextCount = parts.filter((p) => p.passage !== null && p.passage !== undefined).length;
  const partMetaCount = parts.filter((p) => p.meta && Object.keys(p.meta).length > 0).length;

  // Lời giải mồ côi (key trong explanations/ nhưng không có câu hỏi nào khớp).
  const questionIds = new Set(questions.map((q) => q.id));
  const orphanExplanations = [...explanationsRead.keys()].filter((id) => !questionIds.has(id));

  const checks = [
    { name: 'N1: 30 kỳ', expected: 30, actual: byLevel(exams, 'level').N1 ?? 0 },
    { name: 'N2: 30 kỳ', expected: 30, actual: byLevel(exams, 'level').N2 ?? 0 },
    { name: 'Tổng exam: 60 kỳ', expected: 60, actual: exams.length },
    { name: 'N1: 2.355 câu', expected: 2355, actual: questionsByLevel.N1 },
    { name: 'N2: 1.294 câu', expected: 1294, actual: questionsByLevel.N2 },
    { name: 'Tổng câu: 3.649', expected: 3649, actual: questions.length },
    { name: 'Id câu hỏi duy nhất (distinct = tổng)', expected: questions.length, actual: distinctIds },
    { name: 'Trùng id câu hỏi khi gộp', expected: 0, actual: duplicateQuestionIds },
    { name: 'answerDisputed = true đúng 10 id đã liệt kê', expected: 10, actual: disputed.length, extra: disputedOk ? undefined : `lệch danh sách (thực tế: ${disputed.join(', ')})` },
    { name: 'Câu có lời giải gộp', expected: 2494, actual: questions.length - explNull.length },
    { name: 'Câu chưa có lời giải (NULL)', expected: 1155, actual: explNull.length },
    { name: 'Câu chưa có lời giải ngoài 3 nhóm nghe/mondai7/đọc hiểu', expected: 0, actual: explNullByGroup.other },
    { name: 'Câu nghe có audio_url khác NULL', expected: 0, actual: listeningWithAudio },
    { name: 'Câu answer NULL', expected: 0, actual: answerNull },
    { name: 'Câu number dạng chuỗi (3-1/3-2)', expected: 4, actual: stringNumber.length },
    { name: 'Exam trùng (level, session)', expected: 0, actual: dupExams.length },
    // Câu nghe options = [] trong NGUỒN (không tính 22 câu null → [] do
    // schema NOT NULL — 22 câu đó đã được đếm riêng ở optionsNullConvertedToEmpty).
    { name: 'Câu nghe options = [] (trong nguồn)', expected: 549, actual: questions.filter((q) => q.section_id === 'listening' && Array.isArray(q.options) && q.options.length === 0 && !q._optionsWasNull).length },
    { name: 'Section time NULL ngoài N2', expected: 0, actual: sectionsNullTimeNonN2.length },
    { name: 'Part N1 thiếu title sau khi suy', expected: 0, actual: partsNullTitle },
    { name: 'Part N1 thiếu type sau khi suy', expected: 0, actual: partsNullTypeN1 },
    { name: 'Lời giải mồ côi (không khớp câu hỏi nào)', expected: 0, actual: orphanExplanations.length },
    { name: 'exam_date sai định dạng YYYY-MM-DD (cột DATE sẽ lỗi)', expected: 0, actual: badExamDates.length, extra: badExamDates.length > 0 ? badExamDates.join(', ') : undefined },
  ];
  for (const c of checks) c.pass = c.actual === c.expected;

  return {
    generatedAt: new Date().toISOString(),
    mode: 'dry-run',
    dataDir: filesRead.dataDir,
    filesRead: {
      examFiles: filesRead.examFiles,
      examFileCount: filesRead.examFiles.length,
      explanationFileCount: filesRead.explanationFileCount,
      explanationEntries: explanationsRead.size,
    },
    counts: {
      exams: { total: exams.length, byLevel: byLevel(exams, 'level') },
      sections: { total: sections.length, bySectionId: byLevel(sections, 'id') },
      parts: { total: parts.length },
      questions: { total: questions.length, byLevel: questionsByLevel },
    },
    checks,
    details: {
      disputedIds: disputed,
      disputedIdsExpected: disputedExpected,
      stringNumberQuestions: stringNumber,
      optionsNullConvertedToEmpty: optionsWasNull,
      optionsNullConvertedToEmptyCount: optionsWasNull.length,
      optionsEmptyCount: optionsEmpty,
      explanationNullByGroup: explNullByGroup,
      explanationNullOtherIds: explNullOtherIds,
      listeningQuestions: listeningQs.length,
      listeningWithAudio,
      sectionsWithNullTime: sectionsNullTime,
      sectionsWithNullTimeNonN2: sectionsNullTimeNonN2,
      partsNullTitle,
      partsNullTypeN1,
      partsNullTypeN2,
      stemNull,
      targetCount,
      passageRefCount,
      optionCountCount,
      metaNotesQuestions: metaNotesCount,
      passages: { emptyArray: passagesEmpty, nonEmptyArray: passagesArray, null: passagesNull },
      partsWithPassageText: passageTextCount,
      partsWithMeta: partMetaCount,
      orphanExplanations,
      duplicateExamIds: dupExams,
      badExamDates,
      examDatesNormalized: normalizedDates,
    },
    warnings,
  };
}

function printReport(report) {
  log('\n================ BÁO CÁO DRY-RUN ================');
  log(`Thư mục dữ liệu: ${report.dataDir}`);
  log(`File đề thi đã đọc: ${report.filesRead.examFileCount} (exam-*.json + mondai7-batch6.json)`);
  log(`File lời giải đã đọc: ${report.filesRead.explanationFileCount} → ${report.filesRead.explanationEntries} lời giải`);
  log(`\nSố lượng transform được:`);
  log(`  exams:    ${report.counts.exams.total} (N1 ${report.counts.exams.byLevel.N1 ?? 0}, N2 ${report.counts.exams.byLevel.N2 ?? 0})`);
  log(`  sections: ${report.counts.sections.total} (${Object.entries(report.counts.sections.bySectionId).map(([k, v]) => `${k} ${v}`).join(', ')})`);
  log(`  parts:    ${report.counts.parts.total}`);
  log(`  questions: ${report.counts.questions.total} (N1 ${report.counts.questions.byLevel.N1}, N2 ${report.counts.questions.byLevel.N2})`);
  log(`\nKiểm chứng:`);
  let failed = 0;
  for (const c of report.checks) {
    const mark = c.pass ? 'PASS' : 'FAIL';
    if (!c.pass) failed += 1;
    log(`  [${mark}] ${c.name}: kỳ vọng ${c.expected}, thực tế ${c.actual}${c.extra ? ` — ${c.extra}` : ''}`);
  }
  const d = report.details;
  log(`\nChi tiết:`);
  log(`  - answerDisputed=true: ${d.disputedIds.join(', ')}`);
  log(`  - number dạng chuỗi: ${d.stringNumberQuestions.map((q) => `${q.id}="${q.number}"`).join(', ')}`);
  log(`  - options null → [] (schema NOT NULL): ${d.optionsNullConvertedToEmptyCount} câu (vd ${d.optionsNullConvertedToEmpty.slice(0, 3).join(', ')}...)`);
  log(`  - câu options=[] sau transform: ${d.optionsEmptyCount} (549 gốc + 22 null→[]); câu nghe: ${d.listeningQuestions} (audio_url khác NULL: ${d.listeningWithAudio})`);
  log(`  - exam_date chuẩn hóa YYYY-MM → YYYY-MM-01: ${d.examDatesNormalized.length} kỳ (vd ${d.examDatesNormalized.slice(0, 3).join('; ')}${d.examDatesNormalized.length > 3 ? '; ...' : ''})`);
  log(`  - lời giải NULL theo nhóm: nghe ${d.explanationNullByGroup.listening}, mondai7 p7 ${d.explanationNullByGroup.mondai7_p7}, đọc hiểu p8–p13 ${d.explanationNullByGroup.reading_p8_p13}, khác ${d.explanationNullByGroup.other}`);
  log(`  - section time NULL: ${d.sectionsWithNullTime.length} (toàn bộ là N2: ${d.sectionsWithNullTimeNonN2.length === 0 ? 'đúng' : 'SAI — có section N1: ' + d.sectionsWithNullTimeNonN2.join(', ')})`);
  log(`  - part N2 thiếu type (để NULL theo quy định): ${d.partsNullTypeN2}`);
  log(`  - passages: [] ${d.passages.emptyArray} part, mảng có nội dung ${d.passages.nonEmptyArray} part, NULL ${d.passages.null} part; passage TEXT: ${d.partsWithPassageText} part; part có meta: ${d.partsWithMeta}`);
  log(`  - stem NULL: ${d.stemNull} câu; target: ${d.targetCount} câu; passage_ref: ${d.passageRefCount} câu; option_count: ${d.optionCountCount} câu; notes → meta: ${d.metaNotesQuestions} câu`);
  if (report.warnings.length > 0) {
    log(`\nCảnh báo (${report.warnings.length}):`);
    for (const w of report.warnings.slice(0, 50)) log(`  - ${w}`);
    if (report.warnings.length > 50) log(`  ... và ${report.warnings.length - 50} cảnh báo khác (xem dry-run-report.json).`);
  } else {
    log(`\nKhông có cảnh báo.`);
  }
  log(`\nKết quả: ${failed === 0 ? 'TẤT CẢ KIỂM CHỨNG ĐỀU PASS' : `${failed} KIỂM CHỨNG FAIL — xem lại trước khi seed thật`}`);
  log(`Báo cáo chi tiết đã ghi vào: ${REPORT_PATH}`);
  return failed;
}

// ---------------------------------------------------------------------------
// Bước 4b: seed thật — upsert theo PK, chia chunk 500 dòng
// ---------------------------------------------------------------------------
async function seedReal({ exams, sections, parts, questions }) {
  // Lazy import: dry-run chạy được ngay cả khi chưa npm install.
  const { createClient } = await import('@supabase/supabase-js');
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      'Thiếu SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY. ' +
      'Copy .env.example thành .env và điền service_role key (KHÔNG dùng anon key — anon bị RLS chặn ghi).',
    );
  }
  const supabase = createClient(url, key, { auth: { persistSession: false } });

  async function upsertChunked(table, rows, onConflict, label) {
    let done = 0;
    for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
      const chunk = rows.slice(i, i + CHUNK_SIZE);
      const { error } = await supabase.from(table).upsert(chunk, { onConflict });
      if (error) {
        throw new Error(`Upsert ${table} (dòng ${i + 1}–${i + chunk.length}) lỗi: ${error.message}`);
      }
      done += chunk.length;
      log(`  ... ${label}: ${done}/${rows.length}`);
    }
    return done;
  }

  // Bỏ trường nội bộ _optionsWasNull trước khi upsert.
  const cleanQuestions = questions.map(({ _optionsWasNull, ...q }) => q);

  log('[4/4] Seed thật vào Supabase (service_role, bypass RLS)...');
  log('  exams...'); await upsertChunked('exams', exams, 'id', 'exams');
  log('  sections...'); await upsertChunked('sections', sections, 'exam_id,id', 'sections');
  log('  parts...'); await upsertChunked('parts', parts, 'exam_id,section_id,id', 'parts');
  log('  questions...'); await upsertChunked('questions', cleanQuestions, 'id', 'questions');
  log(`Seed xong: ${exams.length} exams, ${sections.length} sections, ${parts.length} parts, ${cleanQuestions.length} questions.`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const exportArg = args.indexOf('--export');
  const dataDirArg = args.indexOf('--data-dir');
  if (args.includes('--help') || args.includes('-h')) {
    log('Dùng: node seed.mjs [--dry-run] [--data-dir <đường dẫn>]');
    log('  --dry-run   Chỉ transform + báo cáo kiểm chứng, không gọi Supabase.');
    log('  --data-dir  Thư mục dữ liệu JSON (mặc định: ~/workspace/jlpt-practice/data).');
    return;
  }

  await loadDotEnv();
  const dataDir = dataDirArg !== -1 && args[dataDirArg + 1]
    ? path.resolve(args[dataDirArg + 1])
    : (process.env.JLPT_DATA_DIR ? path.resolve(process.env.JLPT_DATA_DIR) : DEFAULT_DATA_DIR);

  const { map: explanations, filesRead: explanationFileCount } = await loadExplanations(dataDir);
  const examFiles = await loadExamFiles(dataDir);
  const transformed = transform(examFiles, explanations);
  log(`[3/4] Transform xong: ${transformed.exams.length} exams, ${transformed.sections.length} sections, ${transformed.parts.length} parts, ${transformed.questions.length} questions.`);

  if (exportArg !== -1 && args[exportArg + 1]) {
    const out = path.resolve(args[exportArg + 1]);
    const clean = (rows) => rows.map(({ _optionsWasNull, ...row }) => row);
    await fs.writeFile(out, JSON.stringify({
      exams: clean(transformed.exams),
      sections: clean(transformed.sections),
      parts: clean(transformed.parts),
      questions: clean(transformed.questions),
    }), 'utf8');
    log(`Đã export rows ra ${out}`);
    return;
  }

  if (dryRun) {
    const report = buildReport({
      ...transformed,
      filesRead: {
        dataDir,
        examFiles: examFiles.map((f) => f.name),
        explanationFileCount,
      },
      explanationsRead: explanations,
    });
    const failed = printReport(report);
    await fs.writeFile(REPORT_PATH, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
    if (failed > 0) process.exitCode = 1;
    return;
  }

  await seedReal(transformed);
}

main().catch((err) => {
  console.error(`\n❌ Lỗi: ${err.message}`);
  process.exitCode = 1;
});
