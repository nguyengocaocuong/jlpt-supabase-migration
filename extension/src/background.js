// Background service worker (MV3): nhận danh sách file từ popup và tải lần lượt
// bằng chrome.downloads (trình duyệt tự kèm cookie đăng nhập Moodle nên link
// pluginfile.php vốn yêu cầu đăng nhập vẫn tải được). Popup có thể đóng giữa
// chừng — quá trình tải vẫn chạy tiếp trong background.
let running = false;

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || msg.action !== "downloadAll") return false;
  if (running) { sendResponse({ ok: false, error: "Đang tải một đợt khác, chờ xong rồi bấm lại." }); return false; }
  running = true;
  const items = msg.items || []; // [{url, filename}]
  let done = 0, failed = 0;
  const failures = [];
  (async () => {
    for (const item of items) {
      try {
        await chrome.downloads.download({
          url: item.url,
          filename: item.filename,
          conflictAction: "overwrite",
          saveAs: false
        });
        done++;
      } catch (e) {
        failed++;
        failures.push({ filename: item.filename, error: String(e && e.message || e) });
      }
      chrome.runtime.sendMessage({ type: "downloadProgress", done, failed, total: items.length }).catch(() => {});
      await new Promise((r) => setTimeout(r, 300)); // giãn nhịp, tránh dội server
    }
    running = false;
    chrome.runtime.sendMessage({ type: "downloadDone", done, failed, total: items.length, failures }).catch(() => {});
  })();
  sendResponse({ ok: true, total: items.length });
  return false;
});
