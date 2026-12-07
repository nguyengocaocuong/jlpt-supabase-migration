// ============================================================================
// build-data.mjs — Sinh dữ liệu JSON tĩnh cho frontend (mode fallback)
// ============================================================================
// Đọc đúng nguồn như seed.mjs (backend/seed/seed.mjs):
//   - 110 file exam-*.json + mondai7-batch6.json trong
//     ~/workspace/jlpt-practice/data/ (KHÔNG đọc mondai7-batch1..5 —
//     trùng dữ liệu; KHÔNG đọc thư mục fragments/ — answer null).
//   - 60 file explanations/*.json, gộp lời giải theo đúng id câu hỏi.
// Output (khác seed: JSON lồng nhau camelCase thay vì 4 bảng phẳng):
//   - public/data/index.json            — 60 kỳ (id, session, level,
//     title, exam_date, notes, questionCount, hasListening)
//   - public/data/exams/<examId>.json   — 1 file/1 kỳ, đúng shape mà
//     src/lib/data.js normalizeExam() nhận (sections → parts → questions).
// Mọi quyết định gộp (title chuẩn, exam_date ưu tiên, time_minutes,
// suy title/type part, dedupe câu hỏi, options null → [], number TEXT,
// explanation gộp theo id) đều mirror seed.mjs để 2 nguồn (Supabase và
// JSON fallback) cho ra cùng 1 dữ liệu.
//
// ẢNH: giữ lại MỌI field liên quan đến ảnh nếu có trong JSON nguồn:
//   - Field `images` (mảng URL) ở cấp exam/section/part/question được giữ
//     nguyên giá trị (URL tương đối hay tuyệt đối đều giữ nguyên — cách
//     host ảnh xem frontend/README.md mục "Ảnh trong đề bài").
//   - Ảnh nhúng trong stem/passage (vd markdown ![alt](url)) nằm trong
//     chuỗi text nên được giữ nguyên theo text; UI tách ra render.
//   - Mọi key lạ khác (kể cả key ảnh với tên khác, vd `image`, `img`,
//     `figure`) đều được gom vào `meta` ở đúng cấp đó, KHÔNG drop.
//   - Đã kiểm tra 2026-12-07: các file JSON hiện tại chưa chứa URL ảnh
//     nào — code sẵn sàng cho trường hợp đề sau này có ảnh.
//
// Kiểm chứng: in báo cáo và so với kỳ vọng (60 kỳ; N1 30/2.355 câu;
// N2 30/1.294 câu; tổng 3.649; disputed đúng 10 id; có lời giải 2.494;
// chưa có lời giải 1.155). Lệch số nào → exit 1.
//
// Cách chạy (main agent chạy sau, script này chỉ được viết, không chạy ở đây):
//   npm run build-data [-- --data-dir <đường dẫn>] [-- --out-dir <đường dẫn>]
// Yêu cầu: Node >= 18 (ESM).
// ============================================================================

import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));

// Mặc định: data ở ~/workspace/jlpt-practice/data (tính tương đối từ
// vị trí script: frontend/scripts → ../.. = repo → ../.. = workspace).
const DEFAULT_DATA_DIR = path.resolve(
  SCRIPT_DIR, '..', '..', '..', 'jlpt-practice', 'data',
);
const DEFAULT_OUT_DIR = path.resolve(SCRIPT_DIR, '..', 'public', 'data');

// Kỳ vọng (đối chiếu backend/seed/dry-run-report.json).
const EXPECTED = {
  exams: 60, n1Exams: 30, n2Exams: 30,
  n1Questions: 2355, n2Questions: 1294, totalQuestions: 3649,
  disputed: 10, explained: 2494, explanationNull: 1155,
};
const EXPECTED_DISPUTED_IDS = [
  '2015-12-q36', '2015-12-q37', '2015-12-q51', '2015-12-q54', '2015-12-q63',
  '2016-07-q36', '2016-07-q37',
  '2025-07-q8', '2025-07-q15', '2025-07-q20',
];

const N1_PART_TYPE_BY_ID = {
  p1: 'reading-kanji', p2: 'fill-word', p3: 'paraphrase', p4: 'usage',
  p5: 'grammar', p6: 'ordering', p7: 'cloze',
  p8: 'reading-short', p9: 'reading', p10: 'reading', p11: 'reading',
  p12: 'reading', p13: 'reading',
};
const SECTION_SORT_ORDER = { language: 1, 'language-reading': 1, listening: 2 };

// Key đã có vị trí riêng ở từng cấp — key ngoài danh sách này được gom
// vào `meta` để không mất thông tin (mirror seed.mjs; thêm `images` vào
// danh sách riêng vì ảnh có field riêng, không gom vào meta).
const EXAM_KNOWN_KEYS = new Set(['id', 'title', 'date', 'notes', 'sections', 'images', 'batch']);
const SECTION_KNOWN_KEYS = new Set(['id', 'name', 'nameVi', 'timeMinutes', 'parts', 'images']);
const PART_KNOWN_KEYS = new Set([
  'id', 'title', 'type', 'instruction', 'instructionVi',
  'questions', 'passage', 'passages', 'images',
]);
const QUESTION_KNOWN_KEYS = new Set([
  'id', 'number', 'stem', 'target', 'options', 'answer', 'answerDisputed',
  'answerSource', 'audio', 'script', 'explanation',
  'passageRef', 'optionCount', 'notes', 'images',
]);

const warnings = [];
function warn(message) { warnings.push(message); console.warn(`  ⚠️  ${message}`); }
function log(message) { console.log(message); }

function partNumber(partId) {
  const m = /^([pl])(\d+)$/.exec(partId);
  return m ? Number(m[2]) : null;
}

function normalizeSession(rawId) {
  return rawId.replace(/-(mondai7|n1|n2)$/, '');
}

function normalizeExamDate(value, examId) {
  if (typeof value !== 'string') return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  if (/^\d{4}-\d{2}$/.test(value)) return `${value}-01`;
  warn(`Kỳ ${examId} có exam_date lạ (${JSON.stringify(value)}) — để exam_date NULL.`);
  return null;
}

/** Gom key lạ của 1 object vào meta (bỏ qua key đã biết); trả về {} nếu không có key lạ. */
function collectMeta(obj, knownKeys) {
  const meta = {};
  for (const [key, value] of Object.entries(obj)) {
    if (!knownKeys.has(key)) meta[key] = value;
  }
  return meta;
}

async function loadExplanations(dataDir) {
  const dir = path.join(dataDir, 'explanations');
  const names = (await fs.readdir(dir)).filter((n) => n.endsWith('.json')).sort();
  const map = new Map();
  let filesRead = 0;
  for (const name of names) {
    const data = JSON.parse(await fs.readFile(path.join(dir, name), 'utf8'));
    filesRead += 1;
    for (const [qid, text] of Object.entries(data)) {
      if (map.has(qid)) { warn(`Lời giải trùng id ${qid} ở nhiều file (file ${name}) — giữ bản đọc trước.`); continue; }
      if (typeof text !== 'string') { warn(`Lời giải của ${qid} trong ${name} không phải chuỗi — bỏ qua.`); continue; }
      map.set(qid, text);
    }
  }
  log(`[1/4] Đã đọc ${filesRead} file lời giải → ${map.size} lời giải (key = id câu hỏi).`);
  return { map, filesRead };
}

async function loadExamFiles(dataDir) {
  const names = (await fs.readdir(dataDir))
    .filter((n) => n.endsWith('.json'))
    .filter((n) => n.startsWith('exam-') || n === 'mondai7-batch6.json')
    .sort();
  const files = [];
  for (const name of names) {
    const data = JSON.parse(await fs.readFile(path.join(dataDir, name), 'utf8'));
    let rawExams;
    if (Array.isArray(data.exams)) rawExams = data.exams;
    else if (Array.isArray(data.sections)) rawExams = [data];
    else { warn(`File ${name} không có dạng exam quen thuộc (thiếu exams/sections) — bỏ qua.`); continue; }
    files.push({ name, rawExams });
  }
  log(`[2/4] Đã đọc ${files.length} file đề thi (110 file exam-*.json + mondai7-batch6.json).`);
  return files;
}

// Gộp các mảnh file thành exam JSON lồng nhau (mirror logic seed.mjs).
function transform(files, explanations) {
  const examsById = new Map();
  const questionsById = new Map();
  let duplicateQuestionIds = 0;

  for (const { name: fileName, rawExams } of files) {
    const level = fileName.startsWith('exam-n2-') ? 'N2' : 'N1';
    for (const raw of rawExams) {
      const session = normalizeSession(raw.id);
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(session)) {
        warn(`Id thô ${raw.id} trong ${fileName} không chuẩn hóa được session YYYY-MM — bỏ qua kỳ này.`);
        continue;
      }
      const examId = `${level}-${session}`;
      const sectionIds = (raw.sections ?? []).map((s) => s.id);
      let kind = 'other';
      if (sectionIds.includes('language-reading') && sectionIds.includes('listening')) kind = 'full';
      else if (fileName.includes('-p1-6')) kind = 'p1-6';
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
          title: `JLPT ${level} — ${year}年${Number(month)}月`,
          exam_date: null,
          notes: null,
          images: raw.images ?? null,
          meta: collectMeta(raw, EXAM_KNOWN_KEYS),
          _fragments: [],
          _sections: new Map(),
          _isFull: false,
        };
        examsById.set(examId, exam);
      }
      if (kind === 'full') exam._isFull = true;
      if (exam.images === null && raw.images != null) exam.images = raw.images;
      Object.assign(exam.meta, collectMeta(raw, EXAM_KNOWN_KEYS));
      exam._fragments.push({ kind, date: raw.date ?? null, notes: raw.notes ?? null, file: fileName });

      for (const rawSection of raw.sections ?? []) {
        const sectionId = rawSection.id;
        let section = exam._sections.get(sectionId);
        if (!section) {
          section = {
            id: sectionId,
            sort_order: SECTION_SORT_ORDER[sectionId] ?? 99,
            name: rawSection.name ?? null,
            nameVi: rawSection.nameVi ?? null,
            timeMinutes: null,
            images: rawSection.images ?? null,
            meta: collectMeta(rawSection, SECTION_KNOWN_KEYS),
            _fragments: [],
            _parts: new Map(),
          };
          if (!(sectionId in SECTION_SORT_ORDER)) {
            warn(`Section id lạ ${sectionId} ở kỳ ${examId} (file ${fileName}) — sort_order để 99.`);
          }
          exam._sections.set(sectionId, section);
        }
        for (const [rawKey, key] of [['name', 'name'], ['nameVi', 'nameVi']]) {
          const value = rawSection[rawKey] ?? null;
          if (value !== null && section[key] === null) section[key] = value;
          else if (value !== null && section[key] !== null && section[key] !== value) {
            warn(`Section ${sectionId} kỳ ${examId} có ${rawKey} khác nhau giữa các file ("${section[key]}" vs "${value}") — giữ bản đầu.`);
          }
        }
        if (section.images === null && rawSection.images != null) section.images = rawSection.images;
        Object.assign(section.meta, collectMeta(rawSection, SECTION_KNOWN_KEYS));
        section._fragments.push({ timeMinutes: rawSection.timeMinutes ?? null, fromFull: kind === 'full', file: fileName });

        for (const rawPart of rawSection.parts ?? []) {
          const partId = rawPart.id;
          let part = section._parts.get(partId);
          if (!part) {
            const n = partNumber(partId);
            part = {
              id: partId,
              sort_order: n ?? 99,
              title: rawPart.title ?? null,
              type: rawPart.type ?? null,
              instruction: rawPart.instruction ?? null,
              instructionVi: rawPart.instructionVi ?? null,
              passage: rawPart.passage ?? null,
              passages: 'passages' in rawPart ? rawPart.passages : null,
              images: rawPart.images ?? null,
              meta: collectMeta(rawPart, PART_KNOWN_KEYS),
              _questions: [],
            };
            if (n === null) warn(`Part id lạ ${partId} ở ${examId}/${sectionId} — sort_order để 99.`);
            section._parts.set(partId, part);
          }
          Object.assign(part.meta, collectMeta(rawPart, PART_KNOWN_KEYS));
          if (part.title === null && rawPart.title != null) part.title = rawPart.title;
          if (part.type === null && rawPart.type != null) part.type = rawPart.type;
          if (part.passage === null && rawPart.passage != null) part.passage = rawPart.passage;
          if (part.passages === null && 'passages' in rawPart && rawPart.passages !== null) part.passages = rawPart.passages;
          if (part.images === null && rawPart.images != null) part.images = rawPart.images;

          for (const rawQ of rawPart.questions ?? []) {
            if (rawQ.id == null) { warn(`Câu hỏi thiếu id ở ${examId}/${sectionId}/${partId} (file ${fileName}) — bỏ qua.`); continue; }
            if (questionsById.has(rawQ.id)) {
              duplicateQuestionIds += 1;
              warn(`Trùng id câu hỏi ${rawQ.id} (file ${fileName}) — giữ bản đọc trước.`);
              continue;
            }
            if (rawQ.number === null || rawQ.number === undefined) {
              warn(`Câu ${rawQ.id} thiếu number — bỏ qua.`);
              continue;
            }
            let options = rawQ.options;
            if (options === null || options === undefined) options = [];
            const meta = collectMeta(rawQ, QUESTION_KNOWN_KEYS);
            if ('notes' in rawQ && rawQ.notes !== null && rawQ.notes !== undefined) meta.notes = rawQ.notes;
            const audioUrl = typeof rawQ.audio === 'string' && rawQ.audio ? rawQ.audio : null;
            const script = typeof rawQ.script === 'string' && rawQ.script ? rawQ.script : null;
            const question = {
              id: rawQ.id,
              number: String(rawQ.number),
              stem: rawQ.stem ?? null,
              target: rawQ.target ?? null,
              options,
              answer: rawQ.answer ?? null,
              answerDisputed: rawQ.answerDisputed === true,
              answerSource: rawQ.answerSource ?? null,
              explanation: explanations.has(rawQ.id)
                ? explanations.get(rawQ.id)
                : (rawQ.explanation ?? null),
              audio: audioUrl,
              script,
              passageRef: rawQ.passageRef ?? null,
              optionCount: rawQ.optionCount ?? null,
              // Ảnh của câu: giữ nguyên mảng URL nếu có; ảnh nhúng trong
              // stem đi kèm chuỗi text (UI tách ra render).
              images: rawQ.images ?? null,
              meta,
            };
            questionsById.set(rawQ.id, question);
            part._questions.push(question);
          }
        }
      }
    }
  }

  // Hoàn thiện exam_date / notes (ưu tiên full/p1-6, rồi nghe, rồi mondai7).
  const DATE_PRIORITY = { full: 0, 'p1-6': 1, 'p1-7': 1, listening: 2, mondai7: 3, other: 4 };
  for (const exam of examsById.values()) {
    const frags = [...exam._fragments].sort(
      (a, b) => (DATE_PRIORITY[a.kind] ?? 4) - (DATE_PRIORITY[b.kind] ?? 4),
    );
    for (const frag of frags) {
      if (exam.exam_date === null && frag.date) exam.exam_date = normalizeExamDate(frag.date, exam.id);
      if (exam.notes === null && frag.notes) exam.notes = frag.notes;
    }
    const dates = new Set(exam._fragments.map((f) => f.date).filter(Boolean));
    if (dates.size > 1) warn(`Kỳ ${exam.id} có nhiều exam_date khác nhau (${[...dates].join(', ')}) — giữ ${exam.exam_date}.`);
  }

  // Hoàn thiện section: name mặc định + timeMinutes.
  for (const exam of examsById.values()) {
    for (const section of exam._sections.values()) {
      if (section.id === 'listening') {
        if (section.name === null) { section.name = '聴解'; warn(`Section nghe kỳ ${exam.id} thiếu name — mặc định "聴解".`); }
        if (section.nameVi === null) { section.nameVi = 'Nghe hiểu'; warn(`Section nghe kỳ ${exam.id} thiếu nameVi — mặc định "Nghe hiểu".`); }
      } else if (section.name === null || section.nameVi === null) {
        warn(`Section ${section.id} kỳ ${exam.id} thiếu name/nameVi — để NULL.`);
      }
      const fromFull = section._fragments.find((f) => f.fromFull);
      if (fromFull) {
        section.timeMinutes = fromFull.timeMinutes ?? null;
        if (section.timeMinutes === null) warn(`Section ${section.id} kỳ ${exam.id} là đề full nhưng thiếu timeMinutes — để NULL.`);
      } else if (exam.level === 'N2') {
        section.timeMinutes = null;
      } else if (section.id === 'listening') {
        section.timeMinutes = 60;
      } else {
        section.timeMinutes = section._parts.has('p7') ? 75 : 60;
      }
    }
  }

  // Hoàn thiện part: suy title/type còn thiếu (chỉ N1).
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
        }
      }
    }
  }

  // Xếp thành exam JSON lồng nhau, bỏ trường nội bộ (_...).
  const exams = [...examsById.values()]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((exam) => ({
      id: exam.id,
      session: exam.session,
      level: exam.level,
      title: exam.title,
      exam_date: exam.exam_date,
      notes: exam.notes,
      images: exam.images,
      meta: exam.meta,
      sections: [...exam._sections.values()]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((section) => ({
          id: section.id,
          name: section.name,
          nameVi: section.nameVi,
          timeMinutes: section.timeMinutes,
          images: section.images,
          meta: section.meta,
          parts: [...section._parts.values()]
            .sort((a, b) => a.sort_order - b.sort_order)
            .map((part) => ({
              id: part.id,
              title: part.title,
              type: part.type,
              instruction: part.instruction,
              instructionVi: part.instructionVi,
              passage: part.passage,
              passages: part.passages,
              images: part.images,
              meta: part.meta,
              questions: part._questions,
            })),
        })),
    }));

  return { exams, duplicateQuestionIds };
}

function verify(exams) {
  const byLevel = (key) => {
    const out = {};
    for (const e of exams) out[e[key]] = (out[e[key]] ?? 0) + 1;
    return out;
  };
  let totalQ = 0, n1Q = 0, n2Q = 0, explained = 0, disputed = 0;
  const disputedIds = [];
  const seenIds = new Set();
  let dupIds = 0;
  for (const exam of exams) {
    for (const section of exam.sections) {
      for (const part of section.parts) {
        for (const q of part.questions) {
          totalQ += 1;
          if (exam.level === 'N1') n1Q += 1; else n2Q += 1;
          if (seenIds.has(q.id)) dupIds += 1; else seenIds.add(q.id);
          if (q.explanation !== null && q.explanation !== undefined) explained += 1;
          if (q.answerDisputed === true) { disputed += 1; disputedIds.push(q.id); }
        }
      }
    }
  }
  disputedIds.sort();
  const disputedOk = disputed === EXPECTED.disputed
    && disputedIds.length === EXPECTED_DISPUTED_IDS.length
    && disputedIds.every((id, i) => id === EXPECTED_DISPUTED_IDS[i]);
  const checks = [
    { name: 'N1: 30 kỳ', expected: EXPECTED.n1Exams, actual: byLevel('level').N1 ?? 0 },
    { name: 'N2: 30 kỳ', expected: EXPECTED.n2Exams, actual: byLevel('level').N2 ?? 0 },
    { name: 'Tổng exam: 60 kỳ', expected: EXPECTED.exams, actual: exams.length },
    { name: 'N1: 2.355 câu', expected: EXPECTED.n1Questions, actual: n1Q },
    { name: 'N2: 1.294 câu', expected: EXPECTED.n2Questions, actual: n2Q },
    { name: 'Tổng câu: 3.649', expected: EXPECTED.totalQuestions, actual: totalQ },
    { name: 'Id câu hỏi duy nhất', expected: totalQ, actual: seenIds.size },
    { name: 'Trùng id câu hỏi', expected: 0, actual: dupIds },
    { name: 'answerDisputed = true đúng 10 id đã liệt kê', expected: EXPECTED.disputed, actual: disputed, extra: disputedOk ? undefined : `thực tế: ${disputedIds.join(', ')}` },
    { name: 'Câu có lời giải gộp', expected: EXPECTED.explained, actual: explained },
    { name: 'Câu chưa có lời giải (NULL)', expected: EXPECTED.explanationNull, actual: totalQ - explained },
  ];
  for (const c of checks) c.pass = c.actual === c.expected;
  return { checks, counts: { exams: exams.length, n1Q, n2Q, totalQ, explained, disputed } };
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    log('Dùng: node scripts/build-data.mjs [--data-dir <đường dẫn>] [--out-dir <đường dẫn>]');
    return;
  }
  const dataDirArg = args.indexOf('--data-dir');
  const outDirArg = args.indexOf('--out-dir');
  const dataDir = dataDirArg !== -1 && args[dataDirArg + 1]
    ? path.resolve(args[dataDirArg + 1])
    : (process.env.JLPT_DATA_DIR ? path.resolve(process.env.JLPT_DATA_DIR) : DEFAULT_DATA_DIR);
  const outDir = outDirArg !== -1 && args[outDirArg + 1]
    ? path.resolve(args[outDirArg + 1])
    : DEFAULT_OUT_DIR;

  const { map: explanations, filesRead: explanationFileCount } = await loadExplanations(dataDir);
  const examFiles = await loadExamFiles(dataDir);
  const { exams, duplicateQuestionIds } = transform(examFiles, explanations);
  log(`[3/4] Transform xong: ${exams.length} exams.`);

  // Ghi public/data/index.json + public/data/exams/<examId>.json.
  const examsDir = path.join(outDir, 'exams');
  await fs.mkdir(examsDir, { recursive: true });
  const index = [];
  for (const exam of exams) {
    const questionCount = exam.sections.reduce(
      (n, s) => n + s.parts.reduce((m, p) => m + p.questions.length, 0),
      0,
    );
    index.push({
      id: exam.id,
      session: exam.session,
      level: exam.level,
      title: exam.title,
      exam_date: exam.exam_date,
      notes: exam.notes,
      questionCount,
      hasListening: exam.sections.some((s) => s.id === 'listening'),
    });
    await fs.writeFile(
      path.join(examsDir, `${exam.id}.json`),
      `${JSON.stringify(exam, null, 2)}\n`,
      'utf8',
    );
  }
  index.sort((a, b) => (a.session < b.session ? 1 : a.session > b.session ? -1 : 0));
  await fs.writeFile(path.join(outDir, 'index.json'), `${JSON.stringify(index, null, 2)}\n`, 'utf8');
  log(`[4/4] Đã ghi ${exams.length} file đề + index.json vào ${outDir}.`);

  // Kiểm chứng, đối chiếu dry-run-report.json của seed.
  const { checks, counts } = verify(exams);
  log('\n================ BÁO CÁO BUILD-DATA ================');
  log(`  exams: ${counts.exams} · câu: N1 ${counts.n1Q}, N2 ${counts.n2Q}, tổng ${counts.totalQ}`);
  log(`  có lời giải: ${counts.explained} · disputed: ${counts.disputed} · trùng id khi gộp: ${duplicateQuestionIds}`);
  let failed = 0;
  for (const c of checks) {
    const mark = c.pass ? 'PASS' : 'FAIL';
    if (!c.pass) failed += 1;
    log(`  [${mark}] ${c.name}: kỳ vọng ${c.expected}, thực tế ${c.actual}${c.extra ? ` — ${c.extra}` : ''}`);
  }
  if (warnings.length > 0) {
    log(`\nCảnh báo (${warnings.length}):`);
    for (const w of warnings.slice(0, 50)) log(`  - ${w}`);
    if (warnings.length > 50) log(`  ... và ${warnings.length - 50} cảnh báo khác.`);
  }
  log(`\nKết quả: ${failed === 0 ? 'TẤT CẢ KIỂM CHỨNG ĐỀU PASS' : `${failed} KIỂM CHỨNG FAIL — xem lại trước khi dùng dữ liệu`}`);
  if (failed > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error(`\n❌ Lỗi: ${err.message}`);
  process.exitCode = 1;
});
