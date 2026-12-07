// Popup: quét trang làm bài -> hiện bảng đối chiếu tên gốc -> tên mới -> tải về.
let lastScan = null; // {pageUrl, quizId, items}

const $ = (id) => document.getElementById(id);

function sessionOptions() {
  return Object.entries(QUIZ_SESSIONS)
    .sort((a, b) => a[1].session.localeCompare(b[1].session))
    .map(([id, info]) => ({ id: Number(id), ...info }));
}

function fillSessionSelect(quizId) {
  const sel = $("sessionSelect");
  sel.innerHTML = "";
  for (const s of sessionOptions()) {
    const opt = document.createElement("option");
    opt.value = s.session;
    opt.textContent = `${s.session} (quiz ${s.id}, kỳ vọng ${s.expected} file)`;
    if (s.id === quizId) opt.selected = true;
    sel.appendChild(opt);
  }
  const unknown = document.createElement("option");
  unknown.value = "";
  unknown.textContent = "— không rõ kỳ, chọn tay —";
  if (!quizId || !QUIZ_SESSIONS[quizId]) unknown.selected = true;
  sel.appendChild(unknown);
}

function currentSession() {
  return $("sessionSelect").value;
}

function expandItems(items, session) {
  // Mỗi item có thể cho ra 1-2 file đích (vd md5-3 -> 2 file l5-03-1/2).
  // Trả về danh sách tải: [{url, filename, originalName, context, fallbackNote}]
  const out = [];
  for (const it of items) {
    if (!it.targets || it.targets.length === 0) {
      const target = `khac/${it.originalName}`;
      out.push({ ...it, target, filename: `JLPT-N1-listening/${session}/${target}`, unmapped: true });
      continue;
    }
    for (const t of it.targets) {
      out.push({ ...it, target: t, filename: `JLPT-N1-listening/${session}/${t}` });
    }
  }
  return out;
}

async function scan() {
  $("status").textContent = "Đang quét…";
  $("resultBox").classList.add("hidden");
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.url || !tab.url.includes("luyenthitiengnhat.edu.vn")) {
    $("status").textContent = "Tab hiện tại không phải trang luyenthitiengnhat.edu.vn. Mở trang làm bài của kỳ nghe rồi bấm lại.";
    return;
  }
  let res;
  try {
    res = await chrome.tabs.sendMessage(tab.id, { action: "scan" });
  } catch (e) {
    $("status").textContent = "Không gọi được content script — tải lại trang làm bài (F5) rồi bấm Quét lại. (" + e.message + ")";
    return;
  }
  if (!res || !res.ok) {
    $("status").textContent = "Quét lỗi: " + (res && res.error || "không rõ");
    return;
  }
  lastScan = res;
  fillSessionSelect(res.quizId);
  $("sessionBox").classList.remove("hidden");
  render();
  $("status").textContent = res.quizId
    ? `Nhận được quiz id=${res.quizId} (${(QUIZ_SESSIONS[res.quizId] || {}).session || "chưa rõ kỳ"}).`
    : "Không nhận được quiz id — chọn kỳ tay ở ô trên trước khi tải.";
}

function render() {
  const session = currentSession();
  const items = lastScan.items;
  const expanded = expandItems(items, session || "chua-ro-ky");
  const expected = session
    ? (Object.values(QUIZ_SESSIONS).find((s) => s.session === session) || {}).expected
    : null;
  $("expected").textContent = expected != null
    ? `Kỳ ${session}: kỳ vọng ${expected} file gốc trên trang.`
    : "Chưa chọn kỳ nên chưa đối chiếu được số file kỳ vọng.";
  $("summary").textContent =
    `Tìm thấy ${items.length} file mp3 trên trang → ${expanded.length} file đích` +
    (expected != null ? ` (kỳ vọng ${expected} file gốc).` : ".");
  const rows = $("rows");
  rows.innerHTML = "";
  for (const it of expanded) {
    const tr = document.createElement("tr");
    const td1 = document.createElement("td"); td1.textContent = it.originalName;
    const td2 = document.createElement("td"); td2.textContent = it.target;
    const td3 = document.createElement("td");
    td3.textContent = (it.context || "") + (it.fallbackNote ? "\n⚠ " + it.fallbackNote : "") + (it.unmapped ? "\n⚠ Không khớp mẫu mdN-k — kiểm tra tay." : "");
    tr.append(td1, td2, td3);
    rows.appendChild(tr);
  }
  const missing = expected != null ? expected - items.length : null;
  const warns = [];
  if (missing != null && missing > 0) {
    warns.push(`⚠ Thiếu ${missing} file so với kỳ vọng — có thể trang làm bài đang phân trang (mỗi trang chỉ hiện vài câu) hoặc vài câu chưa load audio. Sang trang tiếp theo của bài làm và quét + tải tiếp (file trùng tên sẽ ghi đè đúng file, không nhân đôi).`);
  }
  if (items.some((i) => !i.targets || i.targets.length === 0)) {
    warns.push("⚠ Có file không khớp mẫu mdN-k — xem cột cuối, đặt tên tay sau khi tải.");
  }
  if (items.some((i) => i.fallbackNote)) {
    warns.push("⚠ Có áp dụng ngoại lệ P5 (md5-2 nhân đôi) — xem ghi chú trong bảng và manifest.");
  }
  $("warn").textContent = warns.join("\n");
  $("resultBox").classList.remove("hidden");
  $("progress").textContent = "";
  $("downloadBtn").disabled = !session;
  if (!session) $("progress").textContent = "Chọn kỳ thi ở ô trên thì nút Tải mới bật.";
}

function downloadManifest() {
  if (!lastScan) return;
  const session = currentSession() || "chua-ro-ky";
  const expanded = expandItems(lastScan.items, session);
  const manifest = {
    tool: "JLPT N1 Listening MP3 Downloader v1.0.0",
    site: "https://www.luyenthitiengnhat.edu.vn",
    session,
    quizId: lastScan.quizId,
    pageUrl: lastScan.pageUrl,
    downloadedAt: new Date().toISOString(),
    downloadFolder: `JLPT-N1-listening/${session}/`,
    mergeInto: `app/public/audio/listening/${session}/`,
    files: expanded.map((e) => ({
      originalName: e.originalName,
      sourceUrl: e.url,
      target: e.target,
      context: e.context || "",
      fallbackNote: e.fallbackNote || "",
      unmapped: !!e.unmapped
    }))
  };
  const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  chrome.downloads.download({
    url,
    filename: `JLPT-N1-listening/${session}/_manifest-${session}.json`,
    conflictAction: "overwrite",
    saveAs: false
  });
}

$("scanBtn").addEventListener("click", scan);
$("sessionSelect").addEventListener("change", () => { if (lastScan) render(); });
$("downloadBtn").addEventListener("click", async () => {
  if (!lastScan) return;
  const session = currentSession();
  if (!session) { $("progress").textContent = "Chọn kỳ thi trước đã."; return; }
  const expanded = expandItems(lastScan.items, session);
  $("progress").textContent = `Đang tải 0/${expanded.length}… (giữ popup mở, tải xong sẽ báo)`;
  $("downloadBtn").disabled = true;
  const res = await chrome.runtime.sendMessage({
    action: "downloadAll",
    items: expanded.map((e) => ({ url: e.url, filename: e.filename }))
  });
  if (!res || !res.ok) {
    $("progress").textContent = "Lỗi: " + (res && res.error || "không gửi được lệnh tải");
    $("downloadBtn").disabled = false;
  }
});
$("manifestBtn").addEventListener("click", downloadManifest);

chrome.runtime.onMessage.addListener((msg) => {
  if (!msg || !msg.type) return;
  if (msg.type === "downloadProgress") {
    $("progress").textContent = `Đang tải ${msg.done + msg.failed}/${msg.total}… (lỗi ${msg.failed})`;
  }
  if (msg.type === "downloadDone") {
    $("progress").textContent = msg.failed === 0
      ? `Xong: tải được ${msg.done}/${msg.total} file về Downloads/JLPT-N1-listening/${currentSession()}/ — nhớ bấm "Tải manifest JSON" để lưu bảng đối chiếu.`
      : `Xong với ${msg.failed} lỗi trên ${msg.total} file: ` + msg.failures.map((f) => `${f.filename} (${f.error})`).join("; ");
    $("downloadBtn").disabled = false;
  }
});
