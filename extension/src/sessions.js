// Bảng quiz Moodle -> kỳ thi, và số file mp3 kỳ vọng.
// Nguồn: ~/workspace/jlpt-practice/moodle-listening-inventory-2026-12-05.md
// (khảo sát 5/12/2026: 28 kỳ có audio, 1.065 file; kỳ 12/2024 trống.)
// Quiz id lấy từ link /mod/quiz/view.php?id=<quizId> trên trang làm bài.
const QUIZ_SESSIONS = {
  1159: { session: "2010-07", expected: 41 },
  1160: { session: "2010-12", expected: 40 },
  1161: { session: "2011-07", expected: 40 },
  1162: { session: "2011-12", expected: 40 },
  1163: { session: "2012-07", expected: 40 },
  1164: { session: "2012-12", expected: 40 },
  1165: { session: "2013-07", expected: 40 },
  1166: { session: "2013-12", expected: 40 },
  1167: { session: "2014-07", expected: 41 },
  1168: { session: "2014-12", expected: 41 },
  1169: { session: "2015-07", expected: 41 },
  1170: { session: "2015-12", expected: 41 },
  1171: { session: "2016-07", expected: 41 },
  1172: { session: "2016-12", expected: 41 },
  1173: { session: "2017-07", expected: 39 },
  1174: { session: "2017-12", expected: 39 },
  1175: { session: "2018-07", expected: 39 },
  1176: { session: "2018-12", expected: 39 },
  1177: { session: "2019-07", expected: 34 },
  1178: { session: "2019-12", expected: 34 },
  1898: { session: "2020-12", expected: 34 },
  1911: { session: "2021-07", expected: 39 },
  3473: { session: "2021-12", expected: 39 },
  3475: { session: "2022-07", expected: 39 },
  3507: { session: "2022-12", expected: 34 },
  3529: { session: "2023-07", expected: 29 },
  3546: { session: "2023-12", expected: 29 },
  3571: { session: "2024-07", expected: 34 },
  3586: { session: "2024-12", expected: 0 } // quiz trống, không có audio
};

// Quy ước đặt tên để ghép vào web luyện thi (xem HƯỚNG-DẪN.md):
//   app/public/audio/listening/<kỳ>/l<phần>-<số>.mp3
//   vd: 問題1 1番 -> l1-01.mp3 ; 問題5 3番 質問1/2 -> l5-03-1.mp3 / l5-03-2.mp3
// Tên gốc trên Moodle là md<phần>-<k>.mp3, với k=0 là audio hướng dẫn của phần đó.
//   mdN-0  -> lN-00.mp3 (giữ lại, không đè lên câu hỏi)
//   mdN-k  -> lN-<kk>.mp3 (kk 2 chữ số)
//   md5-3  -> l5-03-1.mp3 + l5-03-2.mp3 (1 file audio dùng chung cho 2 câu hỏi)
// Ngoại lệ đã biết (ghi trong inventory): ở các kỳ 2019-2022 không có md5-3,
// md5-2 vừa là 2番 vừa là audio của 3番 -> hàm applyP5Fallback() dưới đây
// sẽ nhân đôi md5-2 thành l5-03-1.mp3 + l5-03-2.mp3 khi trên trang không có md5-3.
// Mọi trường hợp nhân đôi đều được ghi rõ trong manifest JSON kèm theo.
function mapTargets(part, index) {
  const p = String(part);
  if (index === 0) return [`l${p}-00.mp3`];
  if (part === 5 && index === 3) return ["l5-03-1.mp3", "l5-03-2.mp3"];
  return [`l${p}-${String(index).padStart(2, "0")}.mp3`];
}

// Phân tích tên file gốc mdN-k (kể cả dạng "md4-11 (1).mp3" do upload trùng tên).
// Trả về { part, index } hoặc null nếu không khớp mẫu md.
function parseMdFilename(decodedName) {
  const m = decodedName.match(/^md(\d)-(\d+)(?:\s*\(\d+\))?\.mp3$/i);
  if (!m) return null;
  return { part: Number(m[1]), index: Number(m[2]) };
}
