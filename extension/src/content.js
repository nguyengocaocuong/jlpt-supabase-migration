// Content script: chạy trên trang làm bài quiz Moodle (/mod/quiz/attempt.php).
// Quét mọi audio mp3 trên trang (kèm câu hỏi chứa nó) và trả về cho popup.
// Không gửi gì ra ngoài, không đọc mật khẩu/cookie — chỉ đọc src của thẻ audio.
(function () {
  function absUrl(u) {
    try { return new URL(u, location.href).href; } catch (e) { return null; }
  }

  function detectQuizId() {
    // 1) link tới trang xem quiz trên trang làm bài
    const links = document.querySelectorAll('a[href*="/mod/quiz/view.php?id="]');
    for (const a of links) {
      const m = a.href.match(/\/mod\/quiz\/view\.php\?id=(\d+)/);
      if (m) return Number(m[1]);
    }
    // 2) tham số id / cmid trên URL hiện tại
    const q = new URLSearchParams(location.search);
    for (const key of ["id", "cmid"]) {
      const v = q.get(key);
      if (v && /^\d+$/.test(v)) return Number(v);
    }
    // 3) tiêu đề trang có dạng "7/2010" / "12/2023" ... -> đối chiếu ngược
    const title = (document.title || "") + " " + (document.body ? document.body.innerText.slice(0, 2000) : "");
    const dm = title.match(/\b(0?[1-9]|1[0-2])\/(20\d\d)\b/);
    if (dm) {
      const want = `${dm[2]}-${String(Number(dm[1])).padStart(2, "0")}`;
      for (const [id, info] of Object.entries(QUIZ_SESSIONS)) {
        if (info.session === want) return Number(id);
      }
    }
    return null;
  }

  function scan() {
    const byUrl = new Map(); // url -> item
    const candidates = [];
    document.querySelectorAll("audio[src], audio source[src]").forEach((el) => {
      candidates.push({ url: el.getAttribute("src"), el });
    });
    document.querySelectorAll('a[href*=".mp3"]').forEach((el) => {
      candidates.push({ url: el.getAttribute("href"), el });
    });
    document.querySelectorAll("[data-src*='.mp3'], [data-url*='.mp3']").forEach((el) => {
      candidates.push({ url: el.getAttribute("data-src") || el.getAttribute("data-url"), el });
    });

    for (const { url: raw, el } of candidates) {
      if (!raw) continue;
      const url = absUrl(raw);
      if (!url || !/\.mp3(\?|#|$)/i.test(url)) continue;
      if (byUrl.has(url)) continue;
      let decodedName = "";
      try {
        decodedName = decodeURIComponent(url.split("/").pop().split("?")[0].split("#")[0]);
      } catch (e) { decodedName = url.split("/").pop(); }
      const md = parseMdFilename(decodedName);
      // Ngữ cảnh: khối câu hỏi Moodle gần nhất (.que) + số câu (1番, 2番...)
      const que = el.closest ? el.closest(".que") : null;
      let context = "";
      if (que) {
        const qno = que.querySelector(".qno");
        const qtext = que.querySelector(".qtext");
        context = [
          qno ? qno.textContent.trim() : "",
          qtext ? qtext.textContent.trim().replace(/\s+/g, " ").slice(0, 80) : ""
        ].filter(Boolean).join(" — ");
      }
      byUrl.set(url, {
        url,
        originalName: decodedName,
        part: md ? md.part : null,
        index: md ? md.index : null,
        targets: md ? mapTargets(md.part, md.index) : [],
        context
      });
    }

    const items = [...byUrl.values()].sort((a, b) => {
      if (a.part !== b.part) return (a.part ?? 99) - (b.part ?? 99);
      if (a.index !== b.index) return (a.index ?? 99) - (b.index ?? 99);
      return a.originalName.localeCompare(b.originalName);
    });

    // Ngoại lệ P5: kỳ không có md5-3 thì md5-2 là audio của cả 2番 lẫn 3番.
    // Chỉ áp dụng khi trên trang có md5-2 mà KHÔNG có md5-3.
    const hasMd53 = items.some((i) => i.part === 5 && i.index === 3);
    const md52 = items.find((i) => i.part === 5 && i.index === 2);
    if (!hasMd53 && md52 && !md52.targets.includes("l5-03-1.mp3")) {
      md52.targets = [...md52.targets, "l5-03-1.mp3", "l5-03-2.mp3"];
      md52.fallbackNote = "Kỳ này không có md5-3: md5-2 được nhân đôi làm audio 3番 (l5-03-1/l5-03-2). Kiểm tra lại trong manifest nếu thấy sai.";
    }

    return {
      pageUrl: location.href,
      quizId: detectQuizId(),
      items
    };
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg && msg.action === "scan") {
      try { sendResponse({ ok: true, ...scan() }); }
      catch (e) { sendResponse({ ok: false, error: String(e && e.message || e) }); }
    }
    return false;
  });
})();
