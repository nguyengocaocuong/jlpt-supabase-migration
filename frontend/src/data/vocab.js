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
  { id: 'gijiroku', word: '議事録', reading: 'ぎじろく', meaning: 'biên bản cuộc họp', note: '議事録を共有する', fromLesson: 'Từ vựng công việc N2' },
  { id: 'teian', word: '提案', reading: 'ていあん', meaning: 'đề xuất', note: '新しい方法を提案する', fromLesson: 'Từ vựng công việc N2' },
  { id: 'kaiketsu', word: '解決', reading: 'かいけつ', meaning: 'giải quyết', note: '問題を解決する', fromLesson: 'Từ vựng công việc N2' },
  { id: 'kakunin', word: '確認', reading: 'かくにん', meaning: 'xác nhận', note: '確認をお願いします', fromLesson: 'Từ vựng công việc N2' },
  { id: 'kentou', word: '検討', reading: 'けんとう', meaning: 'cân nhắc, xem xét', note: '検討中です', fromLesson: 'Từ vựng công việc N2' },
  { id: 'kyouyuu', word: '共有', reading: 'きょうゆう', meaning: 'chia sẻ', note: '情報を共有する', fromLesson: 'Từ vựng công việc N2' },
  { id: 'chousei', word: '調整', reading: 'ちょうせい', meaning: 'điều chỉnh, sắp xếp', note: '日程を調整する', fromLesson: 'Từ vựng công việc N2' },
  { id: 'houkoku', word: '報告', reading: 'ほうこく', meaning: 'báo cáo', note: '結果を報告する', fromLesson: 'Từ vựng công việc N2' },
  { id: 'renraku', word: '連絡', reading: 'れんらく', meaning: 'liên lạc', note: '連絡を取り合う', fromLesson: 'Từ vựng công việc N2' },
  { id: 'junbi', word: '準備', reading: 'じゅんび', meaning: 'chuẩn bị', note: '準備をしておく', fromLesson: 'Từ vựng công việc N2' },
  { id: 'orikaeshi', word: '折り返し', reading: 'おりかえし', meaning: 'gọi lại ngay sau đó', note: '折り返しご連絡します', fromLesson: 'Từ vựng công việc N2' },
  { id: 'taiou', word: '対応', reading: 'たいおう', meaning: 'xử lý, ứng phó', note: '問題に対応する', fromLesson: 'Từ vựng công việc N2' },
  { id: 'shounin', word: '承認', reading: 'しょうにん', meaning: 'phê duyệt', note: '部長の承認を得る', fromLesson: 'Từ vựng công việc N2' },
  { id: 'shinchoku', word: '進捗', reading: 'しんちょく', meaning: 'tiến độ công việc', note: '進捗を報告する', fromLesson: 'Từ vựng công việc N2' },
  { id: 'setsumei', word: '説明', reading: 'せつめい', meaning: 'giải thích', note: '理由を説明する', fromLesson: 'Từ vựng công việc N2' },
  { id: 'yuusen', word: '優先', reading: 'ゆうせん', meaning: 'ưu tiên', note: '優先順位をつける', fromLesson: 'Từ vựng công việc N2' },
  { id: 'shimekiri', word: '締め切り', reading: 'しめきり', meaning: 'hạn chót', note: '締め切りに間に合う', fromLesson: 'Từ vựng công việc N2' },
  { id: 'fuguai', word: '不具合', reading: 'ふぐあい', meaning: 'lỗi, trục trặc', note: '不具合が見つかる', fromLesson: 'Từ vựng công việc N2' },
  { id: 'shusseki', word: '出席', reading: 'しゅっせき', meaning: 'tham dự', note: '会議に出席する', fromLesson: 'Từ vựng công việc N2' },
  { id: 'kesseki', word: '欠席', reading: 'けっせき', meaning: 'vắng mặt', note: '朝会を欠席する', fromLesson: 'Từ vựng công việc N2' },
  { id: 'hikitsugi', word: '引き継ぎ', reading: 'ひきつぎ', meaning: 'bàn giao', note: '仕事を引き継ぐ', fromLesson: 'Từ vựng công việc N2' },
  { id: 'soudan', word: '相談', reading: 'そうだん', meaning: 'trao đổi, bàn bạc', note: '相談させてください', fromLesson: 'Từ vựng công việc N2' },
  { id: 'irai', word: '依頼', reading: 'いらい', meaning: 'nhờ vả, yêu cầu', note: '修正を依頼する', fromLesson: 'Từ vựng công việc N2' },
  { id: 'kanryou', word: '完了', reading: 'かんりょう', meaning: 'hoàn thành', note: '作業が完了する', fromLesson: 'Từ vựng công việc N2' },
  { id: 'junchou', word: '順調', reading: 'じゅんちょう', meaning: 'thuận lợi', note: '順調に進む', fromLesson: 'Từ vựng công việc N2' },
  { id: 'okure', word: '遅れ', reading: 'おくれ', meaning: 'sự chậm trễ', note: '遅れが出る', fromLesson: 'Từ vựng công việc N2' },
  { id: 'mikomi', word: '見込み', reading: 'みこみ', meaning: 'dự kiến', note: '遅れる見込みです', fromLesson: 'Từ vựng công việc N2' },
  { id: 'shiryou', word: '資料', reading: 'しりょう', meaning: 'tài liệu', note: '資料を共有する', fromLesson: 'Từ vựng công việc N2' },
  { id: 'teishutsu', word: '提出', reading: 'ていしゅつ', meaning: 'nộp, trình', note: '報告書を提出する', fromLesson: 'Từ vựng công việc N2' },
  { id: 'youken', word: '用件', reading: 'ようけん', meaning: 'việc cần trao đổi', note: 'ご用件をお聞かせください', fromLesson: 'Từ vựng công việc N2' },
];

export function getVocab(id) {
  return VOCAB.find((v) => v.id === id) || null;
}
