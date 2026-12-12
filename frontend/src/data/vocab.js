// Ngân hàng từ vựng của mục Học.
// Mỗi từ có id ổn định để bài học link tới bằng [từ](#vocab/<id>) trong
// markdown: chữ được gạch chân, chạm vào hiện nghĩa; chế độ hiển thị
// (kanji / furigana / hiragana) lấy cách đọc từ đây. Từ được gom dần từ
// các bài đọc hiểu; sau này mở rộng theo chủ đề / giáo trình / cấp độ.
export const VOCAB = [
  { id: 'muda', word: '無駄', reading: 'むだ', meaning: 'lãng phí, thừa thãi', note: '無駄なもの = cái thừa', fromLesson: '読解 Bài 1' },
  { id: 'mikiwameru', word: '見極める', reading: 'みきわめる', meaning: 'nhận rõ, nhìn thấu', note: '見 (nhìn) + 極める (đi đến cùng)', fromLesson: '読解 Bài 1', forms: { '見極め': 'みきわめ' } },
  { id: 'yuusendo', word: '優先度', reading: 'ゆうせんど', meaning: 'mức độ ưu tiên', note: '優先 (ưu tiên) + 度 (mức độ)', fromLesson: '読解 Bài 1' },
  { id: 'konasu', word: 'こなす', reading: 'こなす', meaning: 'xử lý xong, làm cho xong (việc)', note: '仕事をこなす là cụm cố định', fromLesson: '読解 Bài 1', forms: { 'こなして': 'こなして', 'こなせる': 'こなせる' } },
  { id: 'kashikoi', word: '賢い', reading: 'かしこい', meaning: 'khôn ngoan', note: '賢く là dạng phó từ', fromLesson: '読解 Bài 1', forms: { '賢く': 'かしこく' } },
  { id: 'seika', word: '成果', reading: 'せいか', meaning: 'thành quả, kết quả', note: '成果を出す = tạo ra kết quả', fromLesson: '読解 Bài 1' },
  { id: 'handan-jiku', word: '判断軸', reading: 'はんだんじく', meaning: 'trục / tiêu chí phán đoán', note: '判断 (phán đoán) + 軸 (trục)', fromLesson: '読解 Bài 1' },
  { id: 'kouritsu-teki', word: '効率的', reading: 'こうりつてき', meaning: 'hiệu quả', note: '効率 (hiệu suất) + 的', fromLesson: '読解 Bài 1' },
  { id: 'motomerareru', word: '求められる', reading: 'もとめられる', meaning: 'được yêu cầu, được đòi hỏi', note: 'Thể bị động của 求める', fromLesson: '読解 Bài 1', forms: { '求められている': 'もとめられている' } },
  { id: 'shigoto-ryou', word: '仕事量', reading: 'しごとりょう', meaning: 'khối lượng công việc', note: '仕事 + 量', fromLesson: '読解 Bài 1' },
  { id: 'jikan-nai', word: '時間内', reading: 'じかんない', meaning: 'trong thời gian (cho phép)', note: '時間 + 内', fromLesson: '読解 Bài 1' },
  { id: 'saidai', word: '最大', reading: 'さいだい', meaning: 'lớn nhất', note: '最 (nhất) + 大 (lớn)', fromLesson: '読解 Bài 1' },
  { id: 'han-i', word: '範囲', reading: 'はんい', meaning: 'phạm vi', note: 'できる範囲 = trong khả năng làm được', fromLesson: '読解 Bài 1' },
  { id: 'muri-no-nai', word: '無理のない', reading: 'むりのない', meaning: 'không quá sức, không gượng ép', note: '無理 (quá sức) + のない', fromLesson: '読解 Bài 1' },
  { id: 'osamaru', word: '収まる', reading: 'おさまる', meaning: 'thu vào, nằm gọn trong', note: '〜に収まる = thu mình trong…', fromLesson: '読解 Bài 1', forms: { '収まって': 'おさまって' } },
  { id: 'me-no-mae', word: '目の前', reading: 'めのまえ', meaning: 'ngay trước mắt', note: '目の前の先輩たち = các anh chị ngay trước mắt', fromLesson: '読解 Bài 1' },
  { id: 'sou-yatte', word: 'そうやって', reading: 'そうやって', meaning: 'làm như vậy, theo cách đó', note: 'そう + やって', fromLesson: '読解 Bài 1' },
];

export function getVocab(id) {
  return VOCAB.find((v) => v.id === id) || null;
}
