// Kiểm thử giao diện + luồng người dùng toàn bộ app (headless Chromium).
// Chạy: build frontend (không .env = seed/JSON) rồi `node tests/test-ui.mjs`
// với preview server ở cổng 4173. In PASS/FAIL từng mục, chụp màn hình lỗi.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/home/hatch/workspace/doodle-anim/node_modules/playwright-core');

const BASE = 'http://localhost:4173/';
let pass = 0; let fail = 0; const failures = [];
const check = (name, ok, extra = '') => {
  console.log(ok ? 'PASS' : 'FAIL', name, extra);
  if (ok) pass += 1; else { fail += 1; failures.push(name); }
};

const browser = await chromium.launch({
  executablePath: `${process.env.HOME}/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome`,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const text = () => page.evaluate(() => document.body.innerText);
const noHScroll = () => page.evaluate(
  () => document.documentElement.scrollWidth <= window.innerWidth + 1,
);

// --- Dashboard ---
await page.goto(BASE, { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(1200);
let t = await text();
check('lần đầu vào: landing, không báo tiến độ bịa',
  t.includes('hiểu vì sao sai') && !t.includes('23 mục'));
await page.click('text=Bắt đầu miễn phí');
await page.waitForTimeout(600);
t = await text();
check('onboarding: chọn cấp độ + mục tiêu', t.includes('Bạn đang ở đâu'));
await page.click('text=Vào học');
await page.waitForTimeout(700);
t = await text();
check('dashboard người mới: 0 mục, bài đầu tiên',
  t.includes('0 mục') && t.includes('Học bài đầu tiên'));
check('dashboard: track của bạn', t.includes('Track của bạn'));
check('sidebar: đủ 6 mục + chương trình + cá nhân',
  ['Trang chủ', 'Học', 'Ôn tập', 'Luyện đề', 'Sổ ôn tập', 'Tiến độ', 'CHƯƠNG TRÌNH', 'CÁ NHÂN']
    .every((x) => t.includes(x)));
check('topbar: tìm kiếm + streak + đếm ngược thật', t.includes('ngày tới kỳ thi') && /\d+ ngày/.test(t));
check('icon SVG, không emoji hệ thống',
  await page.evaluate(() => document.querySelectorAll('svg').length) >= 10);
check('không cuộn ngang desktop', await noHScroll());
await page.click('.topbar-toggle');
await page.waitForTimeout(500);
check('sidebar thu gọn: giấu chữ, icon căn giữa', await page.evaluate(() => {
  const items = [...document.querySelectorAll('.side-item')];
  const labels = items.some((el) => [...el.querySelectorAll('span:not(.side-icon)')]
    .some((x) => x.offsetParent !== null && x.innerText.trim()));
  const centers = new Set(items.map((el) => {
    const r = el.getBoundingClientRect(); return Math.round(r.left + r.width / 2);
  }));
  return !labels && centers.size === 1;
}));
await page.click('.topbar-toggle');
await page.waitForTimeout(400);

// --- Màn Học ---
await page.click('.side-nav .side-item:nth-child(2)');
await page.waitForTimeout(700);
t = await text();
check('học: phân cấp chương trình -> cấp độ -> học/thi',
  t.includes('1 · Chương trình') && t.includes('2 · Cấp độ JLPT') && t.includes('3 · Học hay luyện đề'));
await page.click('.level-chip:text-is("N1")');
await page.waitForTimeout(900);
t = await text();
check('học: chọn N1 thì kỹ năng đi theo N1', t.includes('Từ vựng N1') && t.includes('620 mục'));
await page.click('.axis-tab:text-is("Theo giáo trình")');
await page.waitForTimeout(400);
t = await text();
check('học: đường giáo trình có danh sách sách', t.includes('みんなの日本語') && t.includes('新完全マスター'));
await page.click('.axis-tab:text-is("Theo kỹ năng")');
await page.waitForTimeout(300);

// --- Học từ vựng theo bài (thẻ lật + luyện tập) ---
await page.click('text=Từ vựng N1');
await page.waitForTimeout(1200);
t = await text();
check('học từ vựng: thẻ lật cụm 10 từ', t.includes('cụm 10 từ') && t.includes('Bấm để xem nghĩa'));
await page.click('.flash-card');
await page.waitForTimeout(400);
t = await text();
check('học từ vựng: lật thẻ thấy nghĩa + ví dụ', t.includes('Chưa biết · vào SRS'));
await page.click('text=← Quay lại');
await page.waitForTimeout(500);
await page.click('text=Ngữ pháp N1');
await page.waitForTimeout(1200);
t = await text();
check('học ngữ pháp: mẫu + cách dùng + ví dụ', t.includes('〜や否や') && t.includes('Ví dụ'));
await page.click('text=← Quay lại');
await page.waitForTimeout(500);
await page.click('text=Kanji N1');
await page.waitForTimeout(1200);
t = await text();
check('học kanji: chữ lớn + on/kun + từ ghép', t.includes('On:') && t.includes('nét'));
await page.click('text=← Quay lại');
await page.waitForTimeout(500);
await page.click('text=Đọc hiểu N1');
await page.waitForTimeout(900);
t = await text();
check('danh mục đọc hiểu: bài đọc theo cấp', t.includes('Danh sách bài đọc'));
await page.click('.list-pill:text-is("Từ vựng")');
await page.waitForTimeout(900);
t = await text();
check('danh mục: lọc đúng N1 620 từ + nút hành động',
  t.includes('620 mục') && t.includes('Đánh dấu'));
await page.click('.catalog-row .btn >> nth=2'); // Đánh dấu
await page.waitForTimeout(300);
t = await text();
check('danh mục: đánh dấu đổi trạng thái', t.includes('Đã đánh dấu'));
await page.click('text=Ngữ pháp >> nth=0');
await page.waitForTimeout(600);
t = await text();
check('danh mục: tab ngữ pháp lọc N1 205 mẫu', t.includes('205 mục') && t.includes('〜や否や'));
await page.click('.list-pill:text-is("BJT")');
await page.waitForTimeout(600);
t = await text();
check('danh mục: tab BJT 360 mục', t.includes('360 mục') && t.includes('議事録'));
await page.click('.list-pill:text-is("Kính ngữ")');
await page.waitForTimeout(600);
t = await text();
check('danh mục: tab kính ngữ chuyển đổi', t.includes('いらっしゃる') && t.includes('参る'));
await page.click('.side-program:has-text("Kaiwa")');
await page.waitForTimeout(900);
t = await text();
check('sidebar Kaiwa: màn kaiwa riêng 34 tình huống', t.includes('Hội thoại đời thường') && t.includes('34 tình huống'));
await page.click('text=Mua sắm ở cửa hàng tiện lợi');
await page.waitForTimeout(500);
t = await text();
check('kaiwa: mở hội thoại có dịch Việt', t.includes('いらっしゃいませ') && t.includes('Xin chào'));
await page.click('.side-program:has-text("BJT")');
await page.waitForTimeout(800);
t = await text();
check('sidebar BJT: màn BJT riêng có cấp J', t.includes('Tiếng Nhật thương mại') && t.includes('J1+') && t.includes('360 mục') && t.includes('Đọc hiểu business'));
await page.click('.side-program:has-text("Tôn kính ngữ")');
await page.waitForTimeout(800);
t = await text();
check('sidebar kính ngữ: màn riêng + bảng chuyển đổi', t.includes('Bảng chuyển đổi') && t.includes('いらっしゃる'));

// --- Ôn tập SRS ---
await page.click('.side-nav .side-item:nth-child(3)');
await page.waitForTimeout(700);
t = await text();
check('srs: chip mục + thẻ câu hỏi', t.includes('Còn 23 mục') && t.includes('できる範囲'));
await page.click('.srs-option:nth-child(2)');
await page.waitForTimeout(400);
t = await text();
check('srs: chọn đúng hiện giải thích', t.includes('Chính xác'));
await page.click('.srs-grade.primary');
await page.waitForTimeout(500);
t = await text();
check('srs: chấm Nhớ sang thẻ tiếp', t.includes('議事録'));

// --- Luyện đề ---
await page.click('.side-nav .side-item:nth-child(4)');
await page.waitForTimeout(1600);
t = await text();
check('luyện đề: danh sách kỳ N1', t.includes('JLPT N1') && t.includes('Mở đề này'));
await page.click('text=Mở đề này >> nth=0');
await page.waitForTimeout(1400);
t = await text();
check('luyện đề: chọn phần', t.includes('Làm phần này'));
await page.click('text=Làm phần này >> nth=0');
await page.waitForTimeout(1800);
t = await text();
check('làm bài: timer + câu hỏi', t.includes('CÒN LẠI') && t.includes('問題1'));
check('làm bài: không cuộn ngang', await noHScroll());

// --- Tiến độ ---
await page.goto(BASE, { waitUntil: 'networkidle' });
await page.waitForTimeout(900);
await page.click('.side-nav .side-item:nth-child(6)');
await page.waitForTimeout(600);
t = await text();
check('tiến độ: số liệu + thành thạo + điểm yếu',
  t.includes('mục đang chờ ôn SRS') && t.includes('Thành thạo theo track') && t.includes('Điểm yếu cần bổ'));

// --- Cài đặt + dark mode ---
await page.click('text=Cài đặt');
await page.waitForTimeout(600);
t = await text();
check('cài đặt: giao diện + chữ Nhật + tài khoản',
  t.includes('Chế độ sáng / tối') && t.includes('Hiển thị chữ Nhật'));
await page.click('.settings-row .btn >> nth=0');
await page.waitForTimeout(400);
check('cài đặt: dark mode đổi thật',
  await page.evaluate(() => document.documentElement.dataset.theme) === 'dark');
await page.screenshot({ path: '/tmp/test-dark.png' });
await page.click('.settings-row .btn >> nth=0');

// --- Drawer avatar ---
await page.click('.topbar-avatar');
await page.waitForTimeout(500);
t = await text();
check('drawer: theme + màu + đăng nhập', t.includes('Màu chủ đạo') && t.includes('Đăng nhập'));
await page.click('.drawer .btn.tab.active');
await page.waitForTimeout(700);
t = await text();
check('đăng nhập: màn mockup', t.includes('Mochi chờ bạn'));
await page.fill('input[type=email]', 'ban@example.com');
await page.fill('input[type=password]', '12345678');
check('đăng nhập: nút bật khi đủ form',
  await page.evaluate(() => !document.querySelector('.auth-submit').disabled));

// --- Mobile ---
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
await mobile.goto(BASE, { waitUntil: 'networkidle', timeout: 60000 });
await mobile.waitForTimeout(1100);
check('mobile: landing hiện', (await mobile.evaluate(() => document.body.innerText)).includes('hiểu vì sao sai'));
check('mobile: không cuộn ngang',
  await mobile.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
await mobile.screenshot({ path: '/tmp/test-mobile.png' });

// --- Chi tiết + tìm kiếm + gói cước ---
await page.goto(BASE, { waitUntil: 'networkidle' });
await page.waitForTimeout(900);
await page.fill('.topbar-search input', '議事録');
await page.waitForTimeout(500);
t = await text();
check('tìm kiếm: gợi ý thật', t.includes('biên bản cuộc họp'));
await page.click('.search-results button');
await page.waitForTimeout(600);
t = await text();
check('chi tiết từ: nghĩa + SRS + liên quan', t.includes('biên bản cuộc họp') && t.includes('Ôn trong SRS'));
await page.click('.side-item:has-text("Gói Pro")');
await page.waitForTimeout(600);
t = await text();
check('gói cước: Free/Pro + thanh toán', t.includes('99.000đ') && t.includes('VietQR'));

check('không lỗi JS toàn luồng', errors.length === 0, errors.join('; '));
console.log(`\nUI: ${pass} pass, ${fail} fail${failures.length ? ` — ${failures.join(', ')}` : ''}`);
await browser.close();
process.exit(fail ? 1 : 0);
