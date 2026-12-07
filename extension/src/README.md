# JLPT N1 Listening MP3 Downloader — extension Chrome

Extension tự viết cho web Moodle của Quân: **https://www.luyenthitiengnhat.edu.vn**
(khóa "Đề thi Tiếng nhật JLPT N1 các năm gần đây", course id=23).

## Vấn đề nó giải quyết

- 28 kỳ nghe có audio (2010-07 → 2024-07), tổng **1.065 file mp3**, tên gốc
  `md1-0.mp3`, `md1-1.mp3`… đã khảo sát và đối chiếu từng câu hỏi
  (`moodle-listening-inventory-2026-12-05.md`).
- Nhưng link mp3 đầy đủ (`pluginfile.php/.../md1-0.mp3`) chỉ có trong trang làm
  bài **khi đã đăng nhập**, mỗi câu một ID riêng nên không suy ra từ 1 link mẫu
  được, và trình duyệt trước đó không mở được view-source/DevTools để copy link.
- Extension chạy ngay trên Chrome đã đăng nhập của Quân: quét trang làm bài,
  lấy link mp3 thật của từng câu, tải về và **đặt tên đúng quy ước của web
  luyện thi** để ghép thẳng vào, không phải đổi tên tay.

## Cài đặt (Chrome trên Mac, 1 phút)

1. Giải nén file zip kèm theo email thành thư mục `moodle-mp3-downloader`.
2. Chrome → `chrome://extensions` → bật **Developer mode** (góc phải trên).
3. **Load unpacked** → chọn đúng thư mục `moodle-mp3-downloader`.
4. Đăng nhập sẵn vào https://www.luyenthitiengnhat.edu.vn bằng tài khoản của Quân.
5. Xong: icon extension xuất hiện trên thanh công cụ. Không cần tài khoản hay
   key gì thêm; extension chỉ chạy trên đúng domain này, không gửi dữ liệu đi đâu.

## Cách dùng — làm từng kỳ một

1. Vào khóa học → mở bài nghe của 1 kỳ (vd quiz 7/2010) → bấm **Start attempt** /
   vào trang làm bài (`/mod/quiz/attempt.php?...`). **Đừng nộp bài** — chỉ cần
   trang làm bài hiện đủ câu hỏi và player audio.
2. Bấm icon extension → **Quét trang này**.
3. Kiểm tra ô **Kỳ thi**: extension tự nhận từ quiz id (vd quiz 1159 → 2010-07).
   Nếu sai / trống thì chọn tay cho đúng kỳ.
4. Kiểm tra bảng đối chiếu: cột trái là tên gốc trên Moodle, cột giữa là tên sẽ
   lưu. Số file tìm thấy phải khớp số "kỳ vọng" ghi dưới ô kỳ thi.
   - Nếu thiếu file: có thể bài làm đang **phân trang** (mỗi trang chỉ hiện vài
     câu). Sang trang tiếp theo, quét + tải tiếp — file trùng tên sẽ ghi đè đúng
     file cũ, không nhân đôi.
5. Bấm **Tải tất cả về** (giữ popup mở cho tới khi báo xong).
6. Bấm **Tải manifest JSON** để lưu bảng đối chiếu (`_manifest-<kỳ>.json`) cùng
   thư mục — sau này đối chiếu / ghép file có sai sót thì tra file này.
7. Lặp lại cho kỳ tiếp theo (28 kỳ, trừ 12/2024 là quiz trống, không có audio).

File tải về nằm ở: `Downloads/JLPT-N1-listening/<kỳ>/`, vd
`Downloads/JLPT-N1-listening/2010-07/l1-01.mp3`.

## Quy ước đặt tên (để ghép thẳng vào web luyện thi)

Theo `HƯỚNG-DẪN.md` của web luyện thi, file nghe đặt tại
`app/public/audio/listening/<kỳ>/` và app tự tìm theo tên, không cần sửa JSON:

| File gốc (Moodle) | Tải về thành | Nghĩa |
|---|---|---|
| `md1-0.mp3` | `l1-00.mp3` | Audio hướng dẫn 問題1 (giữ lại, đuôi `-00`) |
| `md1-1.mp3` … `md1-6.mp3` | `l1-01.mp3` … `l1-06.mp3` | 問題1, 1番 … 6番 |
| `md2-0.mp3` … `md2-7.mp3` | `l2-00.mp3` … `l2-07.mp3` | 問題2 |
| `md3-0.mp3` … `md3-6.mp3` | `l3-00.mp3` … `l3-06.mp3` | 問題3 |
| `md4-0.mp3` … `md4-14.mp3` | `l4-00.mp3` … `l4-14.mp3` | 問題4 |
| `md5-0.mp3` | `l5-00.mp3` | Audio hướng dẫn 問題5 |
| `md5-1.mp3` | `l5-01.mp3` | 問題5, 1番 |
| `md5-2.mp3` | `l5-02.mp3` | 問題5, 2番 |
| `md5-3.mp3` | `l5-03-1.mp3` **và** `l5-03-2.mp3` | 問題5, 3番 — 1 file audio dùng chung cho 2 câu hỏi nên extension tải 2 bản cùng nội dung, mỗi câu 1 file, đúng quy ước của web |

Ghép vào web: copy cả thư mục `<kỳ>` vào `app/public/audio/listening/`,
vd `app/public/audio/listening/2010-07/l1-01.mp3`, rồi chạy lại `npm run build`
trong `app/` (hoặc `npm run dev` tự nhận). Không cần sửa JSON vì app đã tìm
file theo đúng tên này; các câu nghe trong JSON đang để `audio: null` sẽ tự
hiện player khi có file.

## Các trường hợp đặc biệt đã xử lý sẵn

- **File trùng tên dạng `md4-11 (1).mp3`** (7/2011 Q30, 7/2012 Q18, 7/2014 Q30,
  12/2016 Q26, 12/2017 hướng dẫn P2, 7/2018 Q2): extension nhận ra mẫu
  `mdN-k (1).mp3` và đặt tên đích như file thường.
- **File dùng chung cho 2 câu**: 7/2011 Q29 dùng lại `md4-1.mp3` của Q20,
  7/2016 Q1 dùng `md1-0.mp3`, 12/2021 Q9+Q10 cùng `md2-4.mp3` — vì extension
  đối chiếu theo **câu hỏi chứa audio** chứ không chỉ theo tên file, mỗi câu
  vẫn có đúng 1 file đích riêng.
- **Kỳ không có `md5-3`** (2019–2022): `md5-2` vừa là 2番 vừa là audio của
  3番. Extension tự nhân đôi `md5-2` thành `l5-02.mp3`, `l5-03-1.mp3`,
  `l5-03-2.mp3` và ghi rõ `fallbackNote` trong bảng + manifest để Quân kiểm
  tra lại. Nếu thấy sai thì xóa 2 file `l5-03-*` đi là xong, các file còn lại
  không ảnh hưởng.
- **Kỳ thiếu file so với kỳ vọng** (vd 7/2011 thiếu md4-10, md4-14; 7/2016
  thiếu md1-1; 12/2021 thiếu md2-3; 7/2013 thiếu md2-7; 07/2023 thiếu md3-4):
  extension báo số thiếu ngay trong popup — đó là thiếu thật trên Moodle, không
  phải lỗi tải. Ghi chú lại để tra sau, đừng tự bịa file.
- **12/2024 (quiz 3586) là quiz trống**, không có câu hỏi/audio — extension sẽ
  báo 0 file, là đúng.
- **File không khớp mẫu `mdN-k`**: extension vẫn tải về thư mục `khac/` với tên
  gốc và đánh dấu ⚠ để Quân đặt tên tay sau.

## Giới hạn cần biết

- Chỉ tải được khi **Quân đã đăng nhập** trên Chrome đó (link `pluginfile.php`
  yêu cầu đăng nhập; khách chưa đăng nhập sẽ bị đẩy về trang login). Tải xong
  phải copy file vào web luyện thi để nghe được công khai — không hot-link
  trực tiếp link Moodle vào web công khai.
- Extension chỉ đọc `src` của thẻ audio trên trang làm bài, không đọc/đổi mật
  khẩu, không gửi dữ liệu ra ngoài. Toàn bộ quá trình tải chạy local trên máy Quân.
- Nếu Moodle đổi giao diện player (audio load sau khi bấm play), bấm play 1 lần
  cho câu đó rồi quét lại — content script quét cả `<audio>`, `<source>` và
  link `.mp3` trên trang.
- Chưa kiểm chứng thực tế trên 1 kỳ thật (chưa có Chrome đã đăng nhập ở đây để
  thử). Kỳ đầu tiên tải xong, Quân mở thử 2–3 file (vd `l1-01.mp3`,
  `l5-03-1.mp3`) nghe có tiếng và đúng câu thì các kỳ sau cứ thế làm tiếp;
  nếu popup báo 0 file hoặc tên kỳ sai thì chụp màn hình trang làm bài gửi lại.

## File trong gói

- `manifest.json` — khai báo extension MV3, chỉ xin quyền `downloads` và host
  `https://www.luyenthitiengnhat.edu.vn/*`.
- `sessions.js` — bảng quiz id → kỳ thi + số file kỳ vọng, và hàm đặt tên
  `mdN-k` → `lN-kk`.
- `content.js` — quét audio trên trang làm bài, nhận diện quiz id.
- `popup.html` / `popup.js` / `popup.css` — giao diện quét, bảng đối chiếu,
  nút tải và manifest.
- `background.js` — tải lần lượt từng file (giãn 300ms/file), popup đóng giữa
  chừng vẫn tải tiếp.
- `README.md` — file này.
