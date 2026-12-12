// Ngân hàng mẫu ngữ pháp của mục Học.
// Mỗi mẫu có id ổn định để bài học 読解 / Từ vựng link tới bằng
// [〜mẫu](#grammar/<id>) trong markdown. Mẫu được gom dần từ các bài
// đọc hiểu đã học; sau này bổ sung theo giáo trình khi có nguồn tư liệu.
export const GRAMMAR_POINTS = [
  {
    id: 'ika-ni-ka',
    pattern: '〜いかに〜か',
    reading: 'いかに〜か',
    meaning: 'làm thế nào để… / …đến mức nào',
    usage:
      'いかに nghĩa là "như thế nào, đến mức nào", trang trọng hơn どう / どれほど, hay gặp trong văn viết. Cấu trúc: いかに + trạng từ / tính từ + động từ + か. Cả cụm thành một mệnh đề nghi vấn nhúng trong câu ("việc làm thế nào để…").',
    exampleJp: 'いかにスピーディーに仕事をこなしていくか。',
    exampleVi: 'Làm việc nhanh gọn như thế nào (để xử lý hết công việc).',
    confusable:
      'いかに (như thế nào) khác いくつ (bao nhiêu cái) và いくら (bao nhiêu tiền / dù thế nào). Gặp いかに trong bài đọc, cứ dịch là "thế nào / đến mức nào" rồi gắn với động từ phía sau.',
    fromLesson: '読解 Bài 1 — câu 1',
  },
  {
    id: 'no-dewa-nai-ka-to-omou',
    pattern: '〜のではないかと思う',
    reading: 'のではないかとおもう',
    meaning: 'tôi nghĩ có lẽ là…',
    usage:
      'Cách nói dè dặt, giảm nhẹ khẳng định: thay vì nói thẳng "là như vậy", người nói nói "tôi nghĩ có lẽ là như vậy". Cấu trúc: mệnh đề thể thường + のではないかと思う. Hay gặp khi tác giả đưa nhận xét cá nhân trong bài đọc.',
    exampleJp: 'そうやって働いている人も多いのではないかと思います。',
    exampleVi: 'Tôi nghĩ cũng có nhiều người làm việc như vậy.',
    confusable:
      'のではないか (có lẽ là…) khác のではない (không phải là…). Thêm か vào cuối biến phủ định thành phỏng đoán mềm — đây là bẫy hay gặp: thấy ない đừng vội dịch phủ định.',
    fromLesson: '読解 Bài 1 — câu 3',
  },
  {
    id: 'to-iu-koto-da',
    pattern: '〜ということだ',
    reading: 'ということだ',
    meaning: 'là chuyện… / tức là…',
    usage:
      'Đóng gói cả một mệnh đề thành một nhận định, kết luận: "vấn đề là…", "tức là…". Cấu trúc: mệnh đề thể thường + ということだ / ということです. Trong bài đọc, câu kết thúc bằng ということだ thường là câu chốt ý của đoạn.',
    exampleJp: '仕事の判断軸が自分になるということです。',
    exampleVi: 'Trục phán đoán trong công việc trở thành chính bản thân họ (đó là vấn đề).',
    confusable:
      'ということだ (kết luận của chính người nói) khác とのことだ (nghe nói rằng… — truyền đạt lại tin từ người khác). Nhầm hai mẫu này là nhầm luôn ai là người đưa ra nhận định.',
    fromLesson: '読解 Bài 1 — câu 4',
  },
  {
    id: 'ka-ka',
    pattern: '〜か〜か',
    reading: 'か〜か',
    meaning: 'việc có… hay không / A hay B (cụm nghi vấn làm chủ ngữ)',
    usage:
      'Hai mệnh đề kết thúc bằng か đứng cạnh nhau tạo thành một cụm danh từ nghi vấn: "việc A hay việc B", rồi cả cụm làm chủ ngữ (が) hoặc tân ngữ (を) của câu chính. Động từ trước か để thể thường, không đảo trật tự như câu hỏi tiếng Anh.',
    exampleJp: '自分が効率的に働けるか、自分が求められている仕事量を時間内にこなせるかが最大の判断軸になっていく。',
    exampleVi: 'Việc "mình có làm hiệu quả được không, mình có xử lý hết khối lượng việc được yêu cầu trong thời gian không" trở thành trục phán đoán lớn nhất.',
    confusable:
      'か ở đây không phải câu hỏi trực tiếp chờ trả lời, mà là một phần của câu trần thuật. Thấy hai か liên tiếp rồi đến が thì gần như chắc chắn cả cụm phía trước là chủ ngữ.',
    fromLesson: '読解 Bài 1 — câu 5',
  },
  {
    id: 'te-shimau',
    pattern: '〜てしまう',
    reading: 'てしまう',
    meaning: 'làm xong hẳn / (tiếc là) cứ… mất rồi',
    usage:
      'Hai nghĩa chính: (1) hoàn thành triệt để — 食べてしまった (ăn hết rồi); (2) sắc thái tiếc nuối, không hay, kết quả ngoài ý muốn. Trong bài đọc hiểu, nghĩa (2) hay gặp hơn và thường báo hiệu thái độ chê / lo ngại của tác giả. Cấu trúc: động từ て形 + しまう. Kết hợp ていってしまう = cứ dần dần trở thành như vậy (xu hướng + tiếc nuối).',
    exampleJp: 'できる範囲のこと、無理のないことに収まっていってしまうのです。',
    exampleVi: 'Họ cứ thu mình lại trong những việc nằm trong khả năng, những việc không quá sức.',
    confusable:
      'てしまう (tiếc / xong hẳn) khác ておく (làm trước để chuẩn bị) và てみる (thử làm). Gặp てしまう ở câu kết luận, hãy kiểm tra xem tác giả đang chê hay đang lo — đó thường là ý chính.',
    fromLesson: '読解 Bài 1 — câu 6',
  },
];

export function getGrammarPoint(id) {
  return GRAMMAR_POINTS.find((g) => g.id === id) || null;
}
