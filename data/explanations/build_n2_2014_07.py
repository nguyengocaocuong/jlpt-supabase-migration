# -*- coding: utf-8 -*-
import json

E = {}

E["2014-07-n2-q1"] = (
    "Dịch câu: \"Giá xăng đã tăng lên大幅 (oohaba) — tăng mạnh, tăng với biên độ lớn.\" "
    "大幅 (おおはば) đọc là oohaba, ghép từ 大 (おお, lớn) + 幅 (はば, bề rộng, mức độ). "
    "Đáp án 1 おおはば là đúng. Lựa chọn 2 おおふく sai vì 幅 không đọc là ふく; 幅 có âm Hán là フク nhưng trong từ ghép quen dùng này luôn đọc kun'yomi はば. "
    "Lựa chọn 3 だいはば sai vì 大 ở đây không đọc on'yomi ダイ mà đọc おお. Lựa chọn 4 だいふく sai cả hai âm. "
    "Từ dễ nhầm: 大福 (だいふく, bánh mochi nhân đậu đỏ) đọc đúng là だいふく, nhưng đó là từ khác hoàn toàn, không liên quan đến 大幅. "
    "Ghi nhớ: 大幅に上がる/下がる là cụm cố định nghĩa là tăng/giảm mạnh."
)

E["2014-07-n2-q2"] = (
    "Dịch câu: \"Hôm qua đã xảy ra một chuyện rất 悔しい (kuyashii) — rất ấm ức, tiếc nuối.\" "
    "悔しい (くやしい) diễn tả cảm giác bực bội, hối tiếc vì thất bại hay bị đối xử bất công mà không làm gì được. "
    "Đáp án 2 くやしい là đúng. Lựa chọn 1 かなしい (buồn) sai vì 悲しい chỉ nỗi buồn, mất mát, không mang sắc thái ấm ức vì thua thiệt. "
    "Lựa chọn 3 はずかしい (xấu hổ) sai vì 恥ずかしい là cảm giác ngượng khi bị người khác nhìn, không phải tiếc nuối. "
    "Lựa chọn 4 おそろしい (đáng sợ) sai vì 恐ろしい chỉ sợ hãi trước nguy hiểm. "
    "Từ dễ nhầm: 悔いる (くいる, hối hận) cùng gốc với 悔しい; còn 悲しい đi với 出来事 buồn như mất mát, còn 悔しい đi với kết quả đáng tiếc như thua trận, trượt kỳ thi."
)

E["2014-07-n2-q3"] = (
    "Dịch câu: \"Tôi đã định viết cho dễ hiểu, vậy mà lại thành một bài văn 幼稚 (yoochi) — non nớt, trẻ con.\" "
    "幼稚 (ようち) đọc là ようち, từ 幼 (よう, trẻ nhỏ) + 稚 (ち, non nớt). "
    "Đáp án 3 ようち là đúng. Lựa chọn 1 ゆうち sai vì 幼 không đọc ゆう trong từ này. "
    "Lựa chọn 2 ようし sai vì 稚 không đọc し. Lựa chọn 4 ゆうし sai cả hai âm. "
    "Từ dễ nhầm: 幼児 (ようじ, trẻ nhỏ), 幼い (おさない, còn nhỏ, ngây thơ) và 幼稚園 (ようちえん, nhà trẻ) đều dùng chữ 幼 với âm よう. "
    "Ghi nhớ: 幼稚な文章/考え方 nghĩa là bài văn/cách nghĩ non nớt như trẻ con, mang sắc thái chê."
)

E["2014-07-n2-q4"] = (
    "Dịch câu: \"Lần này là 圧勝 (asshoo) của tuyển thủ Tanaka — chiến thắng áp đảo.\" "
    "圧勝 (あっしょう) đọc là あっしょう, từ 圧 (あつ, ép, áp đảo, biến âm thành あっ) + 勝 (しょう, thắng). "
    "Đáp án 2 あっしょう là đúng. Lựa chọn 1 ゆうしょう là cách đọc của 優勝 (ゆうしょう, vô địch) — từ khác, nghĩa là giành chức vô địch chứ không phải thắng áp đảo một trận. "
    "Lựa chọn 3 あっしゅう sai vì 勝 không đọc しゅう. Lựa chọn 4 ゆうしゅう sai cả âm đầu lẫn âm cuối. "
    "Từ dễ nhầm: 優勝 (ゆうしょう) và 圧勝 (あっしょう) đều liên quan đến thắng lợi, nhưng 圧勝 nhấn mạnh thắng với cách biệt lớn trong một trận đấu cụ thể."
)

E["2014-07-n2-q5"] = (
    "Dịch câu: \"Vào mùa nóng, đồ ăn dễ bị 傷み (itami) — dễ hỏng, dễ thiu.\" "
    "傷みやすい (いたみやすい): 傷む (いたむ) ở đây nghĩa là đồ ăn bị hỏng, ôi thiu, không phải bị thương. "
    "Đáp án 4 いたみやすい là đúng. Lựa chọn 1 きずみやすい sai vì 傷 đọc きず chỉ vết thương trên cơ thể, không dùng cho đồ ăn bị hỏng. "
    "Lựa chọn 2 きみやすい và lựa chọn 3 いだみやすい đều không phải cách đọc của từ này. "
    "Từ dễ nhầm: 傷 (きず, vết thương) và 傷む (いたむ, hỏng/thiu; cũng có nghĩa đau nhức như 胃が痛む). "
    "Ghi nhớ: mẫu 〜やすい (dễ...) gắn sau động từ masu-bỏ-ます, ví dụ 傷みやすい, 壊れやすい, 分かりやすい."
)

E["2014-07-n2-q6"] = (
    "Dịch câu: \"Đồ giặt vẫn còn しめっぽい — còn ẩm, chưa khô hẳn.\" "
    "しめっぽい là 湿っぽい, từ 湿 (しめ, ẩm ướt) + 〜っぽい (có vẻ, hơi). "
    "Đáp án 4 湿っぽい là đúng. Lựa chọn 1 汚っぽい (きたなっぽい, có vẻ bẩn) sai vì nghĩa là bẩn chứ không phải ẩm. "
    "Lựa chọn 2 泡っぽい (あわっぽい, nhiều bọt) sai vì 泡 nghĩa là bọt, không liên quan đến độ ẩm của quần áo. "
    "Lựa chọn 3 汗っぽい (あせっぽい, đẫm mồ hôi) sai vì 汗 là mồ hôi, chỉ dùng cho cơ thể người chứ không dùng cho đồ giặt chưa khô. "
    "Từ dễ nhầm: 湿る (しめる, bị ẩm), 湿気 (しっけ, độ ẩm) và じめじめ (ẩm thấp, nhớp nháp) đều cùng trường nghĩa ẩm ướt."
)

E["2014-07-n2-q7"] = (
    "Dịch câu: \"Máy tính này đã được せつぞく với máy in — đã được kết nối với máy in.\" "
    "せつぞく là 接続 (せつぞく, kết nối), từ 接 (せつ, tiếp xúc, nối) + 続 (ぞく, tiếp tục). "
    "Đáp án 4 接続 là đúng. Lựa chọn 1 設属 sai vì 設 (thiết lập) + 属 (thuộc về) không tạo thành từ có nghĩa này. "
    "Lựa chọn 2 接属 sai vì 属 không đọc ぞく trong từ ghép này và cũng không hợp nghĩa. "
    "Lựa chọn 3 設続 sai vì 設 không phải chữ đầu của từ kết nối. "
    "Từ dễ nhầm: 設置 (せっち, lắp đặt), 接続する (kết nối thiết bị/mạng) và 続く (つづく, tiếp tục). "
    "Ghi nhớ: 接続される là thể bị động của 接続する, thường dùng cho thiết bị, mạng internet."
)

E["2014-07-n2-q8"] = (
    "Dịch câu: \"Tôi đã さからって cha mẹ mà vào đại học — tôi đã chống lại/cãi lại cha mẹ để vào đại học.\" "
    "さからう là 逆らう (さからう, chống đối, làm trái ý), từ 逆 (さか, ngược lại). "
    "Đáp án 1 逆らって là đúng. Lựa chọn 2 敵らって sai vì 敵 (てき, kẻ thù) không tạo thành động từ さからう. "
    "Lựa chọn 3 拒って sai vì 拒む (こばむ, từ chối) đọc khác và nghĩa là từ chối chứ không phải chống đối cha mẹ. "
    "Lựa chọn 4 争って sai vì 争う (あらそう, tranh đấu, cãi nhau) nhấn mạnh sự tranh giành, không phải làm trái ý người trên. "
    "Từ dễ nhầm: 逆らう (chống lại ý muốn), 反対する (はんたいする, phản đối) và 従う (したがう, tuân theo, nghĩa ngược lại)."
)

E["2014-07-n2-q9"] = (
    "Dịch câu: \"Cũng có người ひはん cách làm độc đoán của giám đốc Tanaka — phê phán cách làm độc đoán của giám đốc Tanaka.\" "
    "ひはん là 批判 (ひはん, phê phán, chỉ trích), từ 批 (ひ, phê bình) + 判 (はん, phán đoán). "
    "Đáp án 2 批判 là đúng. Lựa chọn 1 非判 sai vì 非 (ひ, phi, không) + 判 không tạo thành từ này. "
    "Lựa chọn 3 批反 sai vì 反 (はん, phản) đứng sau 批 không đúng chữ Hán của từ phê phán. "
    "Lựa chọn 4 非反 sai cả hai chữ, không phải từ tiếng Nhật. "
    "Từ dễ nhầm: 批評 (ひひょう, bình luận, phê bình), 反対 (はんたい, phản đối) và 非難 (ひなん, khiển trách, lên án). "
    "Ghi nhớ: 批判する là động từ nhóm 3 (suru), dùng khi chỉ ra điểm sai của ai đó một cách lý tính."
)

E["2014-07-n2-q10"] = (
    "Dịch câu: \"Tôi nghĩ sản phẩm của công ty A thì về mặt chức năng おとっている — kém hơn (công ty khác).\" "
    "おとる là 劣る (おとる, kém hơn, thua kém), trong câu dùng thể 劣っている. "
    "Đáp án 3 劣って là đúng. Lựa chọn 1 悪って sai vì 悪 (わる, xấu) không tạo thành động từ おとる. "
    "Lựa chọn 2 負って sai vì 負う (おう, gánh vác) hoặc 負ける (まける, thua) đều khác nghĩa; 負って thường đọc おって (gánh) chứ không mang nghĩa kém hơn về chất lượng. "
    "Lựa chọn 4 乏って sai vì 乏しい (とぼしい, thiếu thốn, nghèo nàn) chỉ sự thiếu hụt về số lượng/tài nguyên, không dùng để so sánh chức năng sản phẩm. "
    "Từ dễ nhầm: 劣る (kém hơn khi so sánh), 優れる (すぐれる, vượt trội, nghĩa ngược lại) và 乏しい (thiếu thốn)."
)

E["2014-07-n2-q11"] = (
    "Dịch câu: \"Tuyển tập các tác phẩm tiêu biểu của tiểu thuyết gia lịch sử Nishimura đã được phát hành.\" "
    "Chỗ trống cần chữ tạo thành 作品集 (さくひんしゅう, tuyển tập tác phẩm): 作品 + 集. "
    "Đáp án 1 集 là đúng. Lựa chọn 2 族 sai vì 作品族 không phải từ tiếng Nhật (族 chỉ gia tộc, dân tộc như 家族, 民族). "
    "Lựa chọn 3 部 sai vì 作品部 không có nghĩa tuyển tập (部 chỉ bộ phận, bộ như 編集部). "
    "Lựa chọn 4 団 sai vì 作品団 không phải từ có nghĩa (団 chỉ đoàn thể như 劇団, 団体). "
    "Từ dễ nhầm: 集 trong 詩集 (ししゅう, tập thơ), 作品集, 全集 (ぜんしゅう, toàn tập) đều chỉ tập hợp tác phẩm thành sách."
)

E["2014-07-n2-q12"] = (
    "Dịch câu: \"Nếu đi từ đây đến ga thì đi con đường 線路沿い — dọc theo đường ray — là nhanh nhất.\" "
    "線路沿い (せんろぞい) nghĩa là dọc theo đường ray; 沿い (ぞい) chỉ vị trí men theo một đường dài. "
    "Đáp án 3 沿い là đúng. Lựa chọn 1 付き sai vì 線路付き không có nghĩa dọc theo (付き chỉ kèm theo như 条件付き). "
    "Lựa chọn 2 並び sai vì 並び (ならび) chỉ sự song song, xếp hàng, không diễn tả đi men theo đường ray. "
    "Lựa chọn 4 従い sai vì 従い (したがい) nghĩa là tuân theo, làm theo, không chỉ vị trí địa lý. "
    "Từ dễ nhầm: 川沿い (かわぞい, dọc bờ sông), 海沿い (うみぞい, dọc bờ biển) và 線路沿い đều dùng 沿い cho vị trí men theo."
)

E["2014-07-n2-q13"] = (
    "Dịch câu: \"Thầy Tanaka đang nghiên cứu 諸問題 (しょもんだい) về giáo dục tiếng Anh cho trẻ em — nhiều vấn đề khác nhau.\" "
    "諸 (しょ) là tiền tố nghĩa là nhiều, các, dùng trước danh từ: 諸問題 = các vấn đề, nhiều vấn đề. "
    "Đáp án 4 諸 là đúng. Lựa chọn 1 総 sai vì 総問題 không phải từ quen dùng (総 chỉ tổng thể như 総合, 総数). "
    "Lựa chọn 2 複 sai vì 複問題 không có nghĩa (複 chỉ phức, nhiều lần như 複数, 複雑). "
    "Lựa chọn 3 数 sai vì 数問題 không phải từ tiếng Nhật (数 chỉ số lượng như 数字, 人数). "
    "Từ dễ nhầm: 諸国 (しょこく, các nước), 諸説 (しょせつ, các thuyết) và 複数の問題 (nhiều vấn đề) — 複数 đi kèm の chứ không đứng trực tiếp trước 問題."
)

E["2014-07-n2-q14"] = (
    "Dịch câu: \"Tôi muốn đến thư viện lớn nhưng vì xa nên tốn khá nhiều 電車賃 (でんしゃちん) — tiền tàu điện.\" "
    "電車賃 là tiền vé tàu, từ 電車 + 賃 (ちん, tiền công, tiền phí đi lại). "
    "Đáp án 2 賃 là đúng. Lựa chọn 1 金 sai vì 電車金 không phải từ tiếng Nhật (金 chỉ tiền nói chung như お金). "
    "Lựa chọn 3 料 sai vì 電車料 không quen dùng; 料 (りょう) chỉ phí dịch vụ như 手数料, 授業料, còn tiền tàu xe dùng 賃. "
    "Lựa chọn 4 財 sai vì 財 (ざい, tài sản) không chỉ tiền vé tàu. "
    "Từ dễ nhầm: 運賃 (うんちん, tiền vé phương tiện), 家賃 (やちん, tiền thuê nhà) và 賃金 (ちんぎん, tiền lương) đều dùng 賃 cho khoản tiền phải trả định kỳ."
)

E["2014-07-n2-q15"] = (
    "Dịch câu: \"Từ sáng, cả thị trấn đã お祭りムード一色 (いっしょく) — tràn ngập không khí lễ hội.\" "
    "一色 (いっしょく) nghĩa là toàn một màu, tràn ngập một sắc thái: 〜一色だった = cả nơi đó chỉ toàn không khí đó. "
    "Đáp án 4 一色 là đúng. Lựa chọn 1 一例 sai vì 一例 (いちれい, một ví dụ) không hợp ngữ cảnh không khí lễ hội. "
    "Lựa chọn 2 一面 sai vì 一面 (いちめん, một mặt) chỉ một khía cạnh, không diễn tả sự tràn ngập. "
    "Lựa chọn 3 一種 sai vì 一種 (いっしゅ, một loại) chỉ chủng loại, không dùng cho bầu không khí bao trùm. "
    "Từ dễ nhầm: 一色 trong 桜一色 (toàn hoa anh đào), 一面 trong 一面の雪 (tuyết phủ khắp một mặt) — 一面 chỉ bề mặt, còn 一色 nhấn mạnh sự đồng nhất bao trùm."
)

E["2014-07-n2-q16"] = (
    "Dịch câu: \"Cứ nổi giận vì từng trò nghịch ngợm của trẻ con thì cũng chẳng giải quyết được gì.\" "
    "Cụm cố định là 腹を立てる (はらをたてる, nổi giận, tức giận), từ 腹 (はら, bụng) + 立てる. "
    "Đáp án 3 腹 là đúng. Lựa chọn 1 気 sai vì 気を立てる không phải cụm cố định (気 dùng trong 気が立つ thì hiếm và nghĩa khác). "
    "Lựa chọn 2 頭 sai vì 頭を立てる không có nghĩa nổi giận. "
    "Lựa chọn 4 心 sai vì 心を立てる không phải cách nói tiếng Nhật. "
    "Từ dễ nhầm: 腹が立つ (tức giận), 頭に来る (あたまにくる, bực mình) và 気に入る (きにいる, thích) — mỗi bộ phận cơ thể đi với một động từ cố định riêng, không thay thế cho nhau được."
)

E["2014-07-n2-q17"] = (
    "Dịch câu: \"Hệ thống quản lý hàng hóa do công ty A phát triển được đánh giá cao nên đã được 導入 (どうにゅう) ở nhiều công ty — đã được đưa vào áp dụng.\" "
    "導入する nghĩa là đưa một hệ thống, thiết bị, chế độ mới vào sử dụng; 導入されている là thể bị động. "
    "Đáp án 1 導入 là đúng. Lựa chọn 2 引用 sai vì 引用する (いんようする, trích dẫn) chỉ trích lời văn, dữ liệu, không dùng cho hệ thống. "
    "Lựa chọn 3 吸収 sai vì 吸収する (きゅうしゅうする, hấp thụ) chỉ hấp thu kiến thức, công ty sáp nhập, không hợp với hệ thống được các công ty dùng. "
    "Lựa chọn 4 移行 sai vì 移行する (いこうする, chuyển đổi) chỉ chuyển từ trạng thái này sang trạng thái khác, không phải đưa cái mới vào áp dụng. "
    "Từ dễ nhầm: 導入 (đưa vào áp dụng), 採用 (さいよう, tuyển dụng/áp dụng) và 導入する đi với システム・制度・機械."
)

E["2014-07-n2-q18"] = (
    "Dịch câu: \"Tiếng thi công やかましくて (ồn ào quá) nên tôi hoàn toàn không ngủ được.\" "
    "やかましい (ồn ào, inh ỏi) dùng cho âm thanh lớn gây khó chịu, đi với 音・声. "
    "Đáp án 3 やかましくて là đúng. Lựa chọn 1 しつこくて sai vì しつこい (dai dẳng, bám riết) chỉ tính cách hay hành vi lặp đi lặp lại khó chịu, không dùng cho tiếng ồn. "
    "Lựa chọn 2 ずうずうしくて sai vì ずうずうしい (trơ trẽn, mặt dày) chỉ thái độ vô liêm sỉ của con người. "
    "Lựa chọn 4 けわしくて sai vì けわしい (dốc, hiểm trở; nghiêm khắc) dùng cho địa hình núi non hay vẻ mặt nghiêm nghị, không dùng cho âm thanh. "
    "Từ dễ nhầm: やかましい (ồn ào), うるさい (ồn ào, phiền phức) và 騒がしい (さわがしい, ồn ào náo nhiệt) — cả ba đều chỉ tiếng ồn, nhưng やかましい nhấn mạnh sự inh ỏi khó chịu."
)

E["2014-07-n2-q19"] = (
    "Dịch câu: \"Lốp xe đạp bị パンク (thủng lốp) nên hơi đã xì hết.\" "
    "パンクする là từ katakana chỉ lốp xe bị thủng, xì hơi. "
    "Đáp án 2 パンク là đúng. Lựa chọn 1 ストライキ sai vì ストライキ (đình công) là hành động của công nhân, không liên quan đến lốp xe. "
    "Lựa chọn 3 ダウン sai vì ダウン (hỏng, sập, suy sụp) dùng cho máy móc, hệ thống hay sức khỏe, không chỉ lốp thủng. "
    "Lựa chọn 4 ミス sai vì ミス (lỗi, sai sót) chỉ sai lầm của con người, không phải sự cố của lốp xe. "
    "Từ dễ nhầm: パンク (thủng lốp), 故障 (こしょう, hỏng hóc máy móc) và 空気が抜ける (hơi bị xì ra) — câu này nói rõ 空気が抜けていた nên パンク là từ chính xác nhất."
)

E["2014-07-n2-q20"] = (
    "Dịch câu: \"Sáng ngày hội thảo không có thời gian chuẩn bị nên hãy photo tài liệu あらかじめ (trước) đi nhé.\" "
    "あらかじめ (trước, từ trước) chỉ làm việc gì đó trước thời điểm cần thiết. "
    "Đáp án 2 あらかじめ là đúng. Lựa chọn 1 遅くとも sai vì 遅くとも (muộn nhất là) chỉ giới hạn thời gian muộn nhất, không hợp với lời nhờ chuẩn bị sớm. "
    "Lựa chọn 3 とっくに sai vì とっくに (từ lâu rồi, từ đời nào) chỉ việc đã xong từ trước, không dùng để nhờ làm việc trong tương lai. "
    "Lựa chọn 4 先々 sai vì 先々 (さきざき, sau này, tương lai) chỉ thời điểm xa trong tương lai, ngược với ý cần chuẩn bị trước ngày hội thảo. "
    "Từ dễ nhầm: あらかじめ (trước), 前もって (まえもって, từ trước) và 事前に (じぜんに, trước sự việc) đều gần nghĩa nhau."
)

E["2014-07-n2-q21"] = (
    "Dịch câu: \"Anh Yamaguchi tập judo nên có 体格 (たいかく) vạm vỡ — thể hình vạm vỡ.\" "
    "体格 chỉ thể hình, vóc dáng cơ thể, dùng với がっしりした (vạm vỡ, chắc nịch). "
    "Đáp án 1 体格 là đúng. Lựa chọn 2 姿勢 sai vì 姿勢 (しせい, tư thế) chỉ dáng đứng, dáng ngồi, không chỉ thể hình vạm vỡ. "
    "Lựa chọn 3 格好 sai vì 格好 (かっこう, dáng vẻ, hình thức) chỉ vẻ bề ngoài chung chung, không chuyên chỉ thể hình. "
    "Lựa chọn 4 容姿 sai vì 容姿 (ようし, dung mạo) chỉ khuôn mặt và dáng vẻ, nhấn mạnh vẻ đẹp, không hợp với がっしりした. "
    "Từ dễ nhầm: 体格 (thể hình), 体型 (たいけい, vóc dáng) và 姿勢 (tư thế) — 体格 gắn với to/nhỏ, vạm vỡ hay gầy gò của cơ thể."
)

E["2014-07-n2-q22"] = (
    "Dịch câu: \"Thức khuya đến thế này thì sẽ 差し支える (さしつかえる) công việc ngày mai đấy — sẽ ảnh hưởng đến công việc ngày mai.\" "
    "差し支える nghĩa là gây trở ngại, ảnh hưởng xấu đến việc gì đó; 明日の仕事に差し支える là cụm cố định. "
    "Đáp án 4 差し支える là đúng. Lựa chọn 1 かかわり合う sai vì かかわり合う (có liên quan, dính líu) chỉ mối quan hệ, không mang nghĩa gây trở ngại. "
    "Lựa chọn 2 割り込む sai vì 割り込む (わりこむ, chen ngang) chỉ hành động chen vào hàng hay cuộc trò chuyện, không hợp ngữ cảnh. "
    "Lựa chọn 3 引っかかる sai vì 引っかかる (mắc kẹt, vướng vào) chỉ bị vướng vật gì đó hay bị nghi ngờ, không dùng cho ảnh hưởng đến công việc. "
    "Từ dễ nhầm: 差し支える (gây trở ngại), 支障がある (ししょうがある, có trở ngại) và 影響する (えいきょうする, ảnh hưởng) — 差し支える thường dùng trong câu phủ định hay cảnh báo như 差し支えなければ."
)

E["2014-07-n2-q23"] = (
    "Dịch câu: \"Hãy そろえて (làm cho đều nhau) cỡ chữ.\" "
    "そろえる (揃える) ở đây nghĩa là làm cho bằng nhau, đồng đều, thống nhất. "
    "Đáp án 2 同じにして là đúng, vì 同じにする (làm cho giống nhau) diễn tả đúng ý làm các cỡ chữ bằng nhau. "
    "Lựa chọn 1 大きくして sai vì 大きくする là làm to ra, không phải làm đều nhau. "
    "Lựa chọn 3 調べて sai vì 調べる (điều tra, tra cứu) hoàn toàn khác nghĩa. "
    "Lựa chọn 4 教えて sai vì 教える (dạy, chỉ bảo) không liên quan. "
    "Từ dễ nhầm: 揃える (làm đều, tập hợp đủ) và 揃う (そろう, tự trở nên đều/đủ) — 揃える là tha động từ (ai đó làm đều), 揃う là tự động từ; còn 大きさをそろえる là cụm rất hay gặp trong văn phòng."
)

E["2014-07-n2-q24"] = (
    "Dịch câu: \"Nghe nói ông Nakano đã 買いしめた (mua sạch/mua hết) mảnh đất trống sau khi nhà máy cũ bị phá dỡ.\" "
    "買いしめる (買い占める, かいしめる) nghĩa là mua gom hết, mua sạch toàn bộ số hàng/đất có sẵn. "
    "Đáp án 2 全部買った là đúng, vì 全部買った (mua hết toàn bộ) diễn tả đúng ý mua gom hết mảnh đất. "
    "Lựa chọn 1 無理に買った sai vì 無理に (gượng ép) chỉ mua trong tình thế bị ép, không phải mua hết. "
    "Lựa chọn 3 安く買った sai vì 安く (rẻ) chỉ giá cả, trong khi 買いしめる không nói gì về giá rẻ hay đắt. "
    "Lựa chọn 4 さっそく買った sai vì さっそく (ngay lập tức) chỉ thời gian nhanh chóng, không phải số lượng mua hết. "
    "Từ dễ nhầm: 買い占める (mua gom hết) và 買い込む (かいこむ, mua tích trữ) — cả hai đều liên quan đến mua nhiều, nhưng 買い占める nhấn mạnh mua sạch toàn bộ khiến người khác không mua được nữa."
)

E["2014-07-n2-q25"] = (
    "Dịch câu: \"出発間際 (しゅっぱつまぎわ) — ngay trước lúc xuất phát — em gái tôi gọi điện đến.\" "
    "間際 (まぎわ) nghĩa là ngay trước thời điểm nào đó, sát lúc đó; 出発間際 = đúng lúc sắp xuất phát. "
    "Đáp án 1 直前 là đúng, vì 直前 (ちょくぜん, ngay trước đó) tương đương với 間際. "
    "Lựa chọn 2 直後 sai vì 直後 (ちょくご, ngay sau đó) là ngược nghĩa, chỉ thời điểm sau khi xuất phát. "
    "Lựa chọn 3 当日 sai vì 当日 (とうじつ, trong ngày hôm đó) chỉ cả ngày, không nhấn mạnh khoảnh khắc sát giờ xuất phát. "
    "Lựa chọn 4 前日 sai vì 前日 (ぜんじつ, hôm trước) là cả ngày hôm trước, quá xa so với sát lúc xuất phát. "
    "Từ dễ nhầm: 間際 (sát lúc), 直前 (ngay trước) và 寸前 (すんぜん, trong gang tấc) đều chỉ thời điểm rất gần, nhưng 間際 thường đi với danh từ chỉ sự kiện như 出発間際, 締め切り間際."
)

E["2014-07-n2-q26"] = (
    "Dịch câu: \"Uống thuốc vào thì たちまち cơn đau dịu đi — cơn đau dịu đi ngay lập tức.\" "
    "たちまち nghĩa là ngay lập tức, trong chốc lát, diễn tả sự thay đổi xảy ra rất nhanh. "
    "Đáp án 3 すぐに là đúng, vì すぐに (ngay lập tức) tương đương với たちまち. "
    "Lựa chọn 1 すっかり sai vì すっかり (hoàn toàn) chỉ mức độ trọn vẹn, không chỉ tốc độ nhanh. "
    "Lựa chọn 2 やっと sai vì やっと (cuối cùng, mãi mới) chỉ sự việc xảy ra sau thời gian chờ đợi lâu, ngược với ngay lập tức. "
    "Lựa chọn 4 たしかに sai vì たしかに (chắc chắn, quả thật) chỉ sự xác nhận, không liên quan đến tốc độ. "
    "Từ dễ nhầm: たちまち (ngay lập tức), すぐに (ngay) và たちまち〜になる diễn tả biến đổi nhanh; còn やっと mang sắc thái chờ đợi lâu mới đạt được."
)

E["2014-07-n2-q27"] = (
    "Dịch câu: \"Tôi đã お勘定は済ましました (xong phần thanh toán rồi).\" "
    "お勘定 (おかんじょう) là tiền thanh toán ở quán ăn; 勘定を済ます nghĩa là đã trả tiền xong. "
    "Đáp án 4 お金は払いました là đúng, vì đã trả tiền rồi. "
    "Lựa chọn 1 料理は注文しました sai vì 注文する (gọi món) là bước trước khi ăn, không phải thanh toán. "
    "Lựa chọn 2 店は予約しました sai vì 予約する (đặt bàn trước) cũng là bước trước khi đến quán. "
    "Lựa chọn 3 店員は呼びました sai vì 店員を呼ぶ (gọi nhân viên) chỉ là gọi người đến, chưa chắc đã trả tiền. "
    "Từ dễ nhầm: お勘定 (thanh toán), お会計 (おかいけい, tính tiền — cách nói phổ biến hơn hiện nay) và レジで払う (trả tiền ở quầy thu ngân)."
)

E["2014-07-n2-q28"] = (
    "Từ gạch dưới: 頑丈 (がんじょう, chắc chắn, bền vững) — chỉ đồ vật, công trình có kết cấu vững chắc, khó hỏng. "
    "Đáp án 3 \"Cái ghế này rất 頑丈, dù có dùng hơi thô bạo một chút cũng không hỏng\" là đúng, vì ghế là đồ vật cụ thể, hợp với nghĩa chắc chắn về mặt vật lý. "
    "Lựa chọn 1 sai vì 頑丈 không dùng cho tính cách con người; người cứng đầu không đổi ý kiến phải dùng 頑固 (がんこ, ngoan cố). "
    "Lựa chọn 2 sai vì 頑丈に管理する không phải cách nói tự nhiên; việc quản lý tài liệu dùng 厳重に (げんじゅうに, nghiêm ngặt) chứ không dùng 頑丈. "
    "Lựa chọn 4 sai vì 頑丈 không dùng cho quan hệ trừu tượng; quan hệ tin cậy vững chắc phải nói 強い信頼関係 hay 固い信頼関係. "
    "Từ dễ nhầm: 頑丈 (chắc chắn về vật chất), 頑固 (ngoan cố, về tính cách) và 丈夫 (じょうぶ, bền, khỏe — dùng được cả cho đồ vật lẫn cơ thể)."
)

E["2014-07-n2-q29"] = (
    "Từ gạch dưới: 畳む (たたむ, gấp lại) — gấp đồ vật phẳng như quần áo, chăn, khăn để cất đi. "
    "Đáp án 2 \"Cái áo khoác này có thể gấp nhỏ lại nên tiện mang đi du lịch\" là đúng, vì áo khoác là thứ gấp phẳng để cất, đúng collocation của 畳む. "
    "Lựa chọn 1 sai vì gấp giấy làm hạc origami dùng 折る (おる, gấp nếp) chứ không dùng 畳む; 畳む không dùng cho gấp giấy nghệ thuật. "
    "Lựa chọn 3 sai vì tóc không thể gấp lại; muốn nói buộc/vén tóc phải dùng 結ぶ (むすぶ) hay まとめる. "
    "Lựa chọn 4 sai vì khoanh tay suy nghĩ là 腕を組む (うでをくむ, khoanh tay), không phải 腕を畳む. "
    "Từ dễ nhầm: 畳む (gấp đồ để cất: 服・布団・傘) và 折る (gấp nếp: 紙・折り紙); cả hai đều dịch là gấp nhưng đối tượng khác nhau."
)

E["2014-07-n2-q30"] = (
    "Từ gạch dưới: 合図 (あいず, tín hiệu, hiệu lệnh) — dấu hiệu đã hẹn trước để bắt đầu hay báo cho nhau biết, ví dụ hiệu lệnh xuất phát. "
    "Đáp án 1 \"Nghe hiệu lệnh xuất phát, các vận động viên đồng loạt chạy\" là đúng, vì 合図 là tín hiệu ra lệnh bắt đầu. "
    "Lựa chọn 2 sai vì thông báo kiểm tra thiết bị của công ty gas là 連絡 (れんらく) hay 知らせ, không phải 合図 (hiệu lệnh đã hẹn trước). "
    "Lựa chọn 3 sai vì dấu vết con vật đi qua trên đường núi là 足跡 (あしあと) hay 痕跡 (こんせき), không phải 合図. "
    "Lựa chọn 4 sai vì đánh dấu chỗ đã gieo hạt để khỏi quên là 目印 (めじるし, dấu hiệu nhận biết), không phải 合図. "
    "Từ dễ nhầm: 合図 (hiệu lệnh), 目印 (dấu mốc nhận biết) và 信号 (しんごう, tín hiệu đèn/giao thông) — 合図 nhấn mạnh hành động ra hiệu cho ai đó làm gì."
)

E["2014-07-n2-q31"] = (
    "Từ gạch dưới: こつこつ — phó từ chỉ làm việc gì đó một cách cần mẫn, từng chút một, đều đặn không bỏ cuộc. "
    "Đáp án 4 \"Để lấy bằng, suốt một năm nay tôi đã học こつこつ mỗi ngày\" là đúng, vì học hành chăm chỉ từng ngày là đối tượng điển hình của こつこつ. "
    "Lựa chọn 1 sai vì hiểu dần dần phải dùng だんだん (dần dần) hay 徐々に (じょじょに), không dùng こつこつ (こつこつ chỉ sự nỗ lực chăm chỉ, không chỉ mức độ hiểu tăng dần). "
    "Lựa chọn 2 sai vì ăn từng chút một vì đồ ăn nóng phải dùng 少しずつ hay ゆっくり, không phải こつこつ. "
    "Lựa chọn 3 sai vì nhiệt độ tăng dần phải dùng 徐々に hay だんだん; こつこつ không dùng cho hiện tượng tự nhiên thay đổi. "
    "Từ dễ nhầm: こつこつ (cần mẫn, kiên trì) và 少しずつ (từng chút một, về lượng) — こつこつ nhấn mạnh thái độ nỗ lực đều đặn, thường đi với 勉強する・働く・貯金する."
)

E["2014-07-n2-q32"] = (
    "Từ gạch dưới: 縮む (ちぢむ, co lại, rút lại) — chỉ vải, sợi bị co nhỏ lại sau khi giặt hay gặp nhiệt. "
    "Đáp án 3 \"Giặt áo len bằng máy giặt thì nó bị 縮んで, không mặc được nữa\" là đúng, vì áo len co lại sau khi giặt là ví dụ điển hình của 縮む. "
    "Lựa chọn 1 sai vì hộp dưới cùng bị bẹp do sức nặng phải dùng つぶれる (bẹp, méo) chứ không phải 縮む. "
    "Lựa chọn 2 sai vì bút chì ngắn đi do dùng nhiều phải nói 短くなる (みじかくなる), không phải 縮む. "
    "Lựa chọn 4 sai vì vườn hẹp lại sau khi xây nhà phải dùng 狭くなる (せまくなる) hay 小さくなる, không phải 縮む. "
    "Từ dễ nhầm: 縮む (vải co lại — tự động từ), 縮める (ちぢめる, làm co lại — tha động từ) và 縮小する (しゅくしょうする, thu nhỏ quy mô) — 縮む dùng cho vật liệu co rút theo kích thước."
)

E["2014-07-n2-q33"] = (
    "Dịch câu: \"Tôi cũng đã thử làm theo đúng như sách dạy nấu ăn viết, nhưng không hiểu sao vẫn không thành công.\" "
    "Chỗ trống cần mẫu 〜とおりに (như, theo đúng như): 書いてあるとおりに = theo đúng như đã viết. "
    "Đáp án 4 とおりに là đúng. Lựa chọn 1 ようで sai vì 〜ようだ chỉ suy đoán hay ví von (dường như), không diễn tả làm đúng theo hướng dẫn. "
    "Lựa chọn 2 もとで sai vì 〜のもとで (dưới sự...) chỉ điều kiện, hoàn cảnh như 先生のもとで (dưới sự dạy dỗ của thầy), không hợp với sách dạy nấu ăn. "
    "Lựa chọn 3 ほどに sai vì 〜ほど chỉ mức độ (đến mức...), không mang nghĩa làm theo đúng nội dung. "
    "Từ dễ nhầm: 〜とおりに (theo đúng như), 〜ように (để mà, như) và 〜どおりに — とおりに luôn đi sau động từ thể thường chỉ nội dung đã được viết/nói trước."
)

E["2014-07-n2-q34"] = (
    "Dịch câu: Murata: \"Aoki đúng là người thú vị nhỉ.\" Nishino: \"Ừ. Cậu ấy là thiên tài trong việc làm người khác cười.\" "
    "Chỗ trống cần mẫu N + にかけては (về mặt... thì): 人を笑わせることにかけては天才だ = về khoản làm người khác cười thì đúng là thiên tài. "
    "Đáp án 2 かけては là đúng. Lựa chọn 1 向けては sai vì 〜に向けて (hướng tới, nhằm vào) chỉ phương hướng hay mục tiêu, không mang nghĩa về mặt nào đó thì giỏi. "
    "Lựa chọn 3 沿っては sai vì 〜に沿って (dọc theo, theo như) chỉ làm theo kế hoạch hay đường đi, không dùng để đánh giá năng lực. "
    "Lựa chọn 4 わたっては sai vì 〜にわたって (trải khắp, trong suốt) chỉ phạm vi thời gian hay không gian, không hợp ngữ cảnh. "
    "Từ dễ nhầm: 〜にかけては (về mặt... thì nhất), 〜に関しては (về vấn đề...) và 〜においては (trong lĩnh vực...) — にかけては thường đi với lời khen hay đánh giá cao nhất."
)

E["2014-07-n2-q35"] = (
    "Dịch câu: Yamada: \"Em muốn làm nghề nhiếp ảnh gia như anh Aoki. Không biết em có thể xin anh kể cho nghe câu chuyện của anh được không ạ?\" "
    "Chỗ trống cần dạng causative + ていただく: お話を聞かせていただけないでしょうか = xin anh cho tôi được nghe câu chuyện (làm cho tôi nghe). "
    "Đáp án 3 聞かせて là đúng. Lựa chọn 1 聞いて sai vì 聞いていただく nghĩa là nhờ anh nghe (giùm), ngược vai trò: người nghe là Yamada chứ không phải Aoki. "
    "Lựa chọn 2 聞けて sai vì 聞ける là thể khả năng (có thể nghe), không tạo thành mẫu nhờ vả lịch sự 〜させていただく. "
    "Lựa chọn 4 聞かれて sai vì 聞かれる là thể bị động (bị nghe), hoàn toàn sai nghĩa và sai hướng hành động. "
    "Từ dễ nhầm: 〜させていただく (xin phép được làm, mẫu khiêm nhường) và 〜していただけないでしょうか (xin anh làm giúp tôi được không) — ở đây Aoki là người kể nên phải dùng causative 聞かせる."
)

E["2014-07-n2-q36"] = (
    "Dịch câu: \"Chuyến du lịch Kyoto lần này tuy nhiều ngày thời tiết xấu, nhưng tôi đã đến được ngôi chùa muốn đến, và ( ) cũng đã vui chơi thỏa thích.\" "
    "Chỗ trống cần それなりに (cũng khá, tương đối, ở mức độ vừa phải): dù thời tiết xấu nhưng vẫn vui ở mức tương đối. "
    "Đáp án 2 それなりに là đúng. Lựa chọn 1 そのうえ sai vì そのうえ (thêm nữa, hơn nữa) dùng để cộng thêm thông tin cùng chiều, nhưng câu này có sắc thái nhượng bộ (dù xấu nhưng vẫn vui), không phải liệt kê thêm. "
    "Lựa chọn 3 そのころに sai vì そのころ (vào lúc đó) chỉ thời điểm trong quá khứ, không hợp với ý đánh giá mức độ vui chơi. "
    "Lựa chọn 4 それどころか sai vì それどころか (trái lại, chẳng những không...) dùng để phủ định và đưa ra sự thật ngược lại mạnh hơn, không hợp với ý vẫn vui vẻ ở mức vừa phải. "
    "Từ dễ nhầm: それなりに (ở mức tương đối), かなり (khá nhiều) và なかなか (khá, tương đối) — それなりに mang sắc thái chấp nhận được trong hoàn cảnh không hoàn hảo."
)

E["2014-07-n2-q37"] = (
    "Dịch câu: \"Khi tôi đến bến xe buýt thì vừa lúc có chuyến xe đến sân bay trước giờ xuất phát một tiếng, nên tôi định lên xe, nhưng xe đã đầy nên không lên được, cuối cùng tôi lỡ chuyến bay.\" "
    "Chỗ trống cần 乗ろうとした (định lên xe): ý chí định làm nhưng bị cản trở bởi 満員で乗れず. "
    "Đáp án 4 乗ろうとした là đúng. Lựa chọn 1 乗っている途中だった sai vì 途中だった nghĩa là đang trong lúc lên xe, mâu thuẫn với 乗れず (không lên được). "
    "Lựa chọn 2 乗ったところだ sai vì ところだ chỉ vừa mới làm xong, mâu thuẫn với việc không lên được xe. "
    "Lựa chọn 3 乗っているつもりだった sai vì つもりだった chỉ cứ tưởng là đang làm gì, không diễn tả ý định bị ngăn cản. "
    "Từ dễ nhầm: 〜ようとした (định làm nhưng không thành), 〜ところだった (suýt nữa thì) và 〜つもりだった (cứ tưởng là) — mẫu 〜ようとした thường đi với kết quả thất bại như 〜が、〜できなかった."
)

E["2014-07-n2-q38"] = (
    "Dịch câu: \"Trong số bạn bè tôi, có người nói rằng vào ngày nghỉ làm mà không có việc gì làm thì 暇でしょうがない — rảnh đến mức không chịu nổi.\" "
    "Chỗ trống cần mẫu N + でしょうがない (đến mức không chịu nổi, cực kỳ...): 暇でしょうがない = rảnh không chịu được. "
    "Đáp án 1 でしょうがない là đúng. Lựa chọn 2 そうにない sai vì 〜そうにない (có vẻ không...) chỉ dự đoán tiêu cực, không diễn tả mức độ cảm xúc mạnh. "
    "Lựa chọn 3 にすぎない sai vì 〜にすぎない (chỉ là...) dùng để hạ thấp, giới hạn (chỉ là rảnh thôi), không diễn tả cảm giác khó chịu vì quá rảnh. "
    "Lựa chọn 4 すらない sai vì 〜すらない (thậm chí còn không có...) chỉ sự thiếu vắng hoàn toàn, không hợp với 暇 đứng trước. "
    "Từ dễ nhầm: 〜てしょうがない (quá... đến mức không chịu nổi, đi sau động từ/tính từ) và 〜でしょうがない (đi sau danh từ/tính từ-na) — cả hai đều nhấn mạnh mức độ cảm xúc cực độ."
)

E["2014-07-n2-q39"] = (
    "Dịch câu: Morita: \"Anh Murayama, trưởng phòng Kawase của công ty Y đã ( ) rồi ạ. Ông ấy đang đợi ở phòng họp.\" Murayama: \"Tôi biết rồi.\" "
    "Chỗ trống cần kính ngữ của 来る (đến): お見えになる, dạng quá khứ khiêm tốn trong lời báo cáo là 見えました (đã đến). "
    "Đáp án 3 見えました là đúng. Lựa chọn 1 参りました sai vì 参る là khiêm nhường ngữ (kenjougo) dùng khi chính người nói hoặc người trong nhóm mình đến, không dùng cho khách bên ngoài. "
    "Lựa chọn 2 承りました sai vì 承る (うけたまわる) nghĩa là đã nhận/đã nghe rõ (nhận lời, nhận yêu cầu), không phải đã đến. "
    "Lựa chọn 4 伺いました sai vì 伺う cũng là khiêm nhường ngữ (đi đến chỗ người trên / hỏi), chỉ dùng cho hành động của chính mình, không dùng để nói khách đã đến. "
    "Từ dễ nhầm: 見える (kính ngữ của 来る・いる), 参る (khiêm nhường ngữ của 来る・行く) và 伺う (khiêm nhường ngữ của 行く・聞く・訪ねる) — hướng tôn kính ngược nhau nên không thay thế được."
)

E["2014-07-n2-q40"] = (
    "Dịch câu: Bác sĩ: \"Nếu đến ngày mai mà sốt vẫn không hạ thì hãy uống thuốc này nhé.\" "
    "Chỗ trống cần mẫu 〜ようであれば (nếu như...): 熱が下がらないようであれば = nếu như sốt không hạ. "
    "Đáp án 1 ようであれば là đúng. Lựa chọn 2 からであれば sai vì からであれば không phải mẫu điều kiện tự nhiên; から chỉ lý do, không dùng để giả định tình huống tương lai. "
    "Lựa chọn 3 というようには sai vì というようには (theo như cách nói...) dùng để trích dẫn cách diễn đạt, không tạo thành mệnh đề điều kiện. "
    "Lựa chọn 4 というからには sai vì 〜からには (vì đã... thì phải...) chỉ nghĩa vụ, lý do bắt buộc dựa trên sự thật đã rõ, không dùng cho giả định chưa xảy ra như sốt có hạ hay không. "
    "Từ dễ nhầm: 〜ようであれば (nếu như, cách nói lịch sự của 〜たら), 〜ば (nếu) và 〜からには (một khi đã... thì) — ようであれば thường dùng trong hướng dẫn, chỉ dẫn y tế, văn bản trang trọng."
)

E["2014-07-n2-q41"] = (
    "Dịch câu: (Trong buổi tập hát) Thầy: \"Lúc đầu chắc em sẽ căng thẳng, không hát to được. Nhưng ( ) thì dần dần em sẽ hát to được thôi.\" "
    "Chỗ trống cần 練習していくうちに (trong quá trình luyện tập dần dần): 〜ていくうちに diễn tả sự thay đổi dần dần theo thời gian khi tiếp tục làm gì. "
    "Đáp án 1 練習していくうちに là đúng. Lựa chọn 2 練習してでも sai vì 〜てでも (dù phải...) nhấn mạnh quyết tâm làm bằng mọi giá, không diễn tả sự thay đổi dần dần. "
    "Lựa chọn 3 練習するのに対して sai vì 〜のに対して (đối lập với...) dùng để đối chiếu hai sự việc trái ngược, không hợp với ý tiến bộ dần dần. "
    "Lựa chọn 4 練習するのに比べて sai vì 〜のに比べて (so với việc...) dùng để so sánh, không diễn tả quá trình thay đổi theo thời gian. "
    "Từ dễ nhầm: 〜ていくうちに (trong lúc tiếp tục làm thì dần dần...), 〜につれて (càng... càng...) và 〜てくる (dần dần trở nên) — うちに nhấn mạnh sự thay đổi xảy ra trong quá trình lặp lại hành động."
)

E["2014-07-n2-q42"] = (
    "Dịch câu: Huấn luyện viên: \"Mọi người, hôm nay các em đã làm rất tốt. Cứ đà này, trận chung kết ngày mai cũng cố lên nhé. Chúng ta mà thắng thì sẽ làm cho cả thế giới phải kinh ngạc đấy chứ.\" "
    "Chỗ trống cần causative + てやる: 世間を驚かせてやろう = làm cho thế gian phải kinh ngạc (chúng ta là chủ thể gây ra sự kinh ngạc). "
    "Đáp án 3 驚かせてやろう là đúng. Lựa chọn 1 驚いてやろう sai vì 驚く là tự động từ (tự mình ngạc nhiên); 世間を驚く sai ngữ pháp vì 驚く không nhận tân ngữ を là đối tượng bị làm cho ngạc nhiên. "
    "Lựa chọn 2 驚いてもらおう sai vì 〜てもらう nghĩa là nhờ người khác làm giúp mình, mà ở đây không ai nhờ thế gian ngạc nhiên giùm. "
    "Lựa chọn 4 驚かせてもらおう sai vì 〜させてもらう nghĩa là xin phép được làm (ai đó cho phép mình làm), ngược hướng với ý chủ động làm cho người khác kinh ngạc. "
    "Từ dễ nhầm: 〜てやる (làm cho ai đó, giọng thân mật/nam tính), 〜させる (khiến cho) và 〜てもらう (nhờ ai làm) — muốn nói làm cho đối tượng cảm thấy gì thì phải dùng causative 驚かせる."
)

E["2014-07-n2-q43"] = (
    "Dịch câu: \"Cuộc họp dự định bắt đầu lúc 9 giờ, nhưng đến giờ bắt đầu chỉ có 3 người đến. Hỏi những người đến muộn lý do thì hóa ra giờ bắt đầu đã không được truyền đạt đúng cho họ.\" "
    "Chỗ trống cần 伝わっていなかったらしい (dường như đã không được truyền đạt): 伝わる là tự động từ (được truyền đạt), dạng 伝わっていなかった + らしい (dường như, suy đoán từ lời kể). "
    "Đáp án 4 伝わっていなかったらしい là đúng. Lựa chọn 1 伝わらないはずだった sai vì はずだった chỉ kỳ vọng trong quá khứ (lẽ ra không truyền), không hợp với kết quả thực tế là giờ họp đã không đến được với mọi người. "
    "Lựa chọn 2 伝えなかったらしい sai vì 伝える là tha động từ (ai đó không truyền), nhưng chủ ngữ ở đây là 開始時刻 (giờ bắt đầu) nên phải dùng tự động từ 伝わる. "
    "Lựa chọn 3 伝えていないはずだった sai vì vừa sai tha/tự động từ, vừa sai về はずだった (kỳ vọng), không diễn tả suy đoán từ lời kể của người đến muộn. "
    "Từ dễ nhầm: 伝わる (tự động từ, được truyền đạt) và 伝える (tha động từ, truyền đạt) — chủ ngữ là thông tin thì dùng 伝わる."
)

E["2014-07-n2-q44"] = (
    "Dịch câu: Em gái: \"Chị ơi, cho em mượn máy tính.\" Chị: \"Được. À, lát nữa chị cũng dùng nên nguồn điện thì cứ để nguyên như vậy nhé.\" Em gái: \"Em biết rồi.\" "
    "Chỗ trống cần 入れたままにしておいて (cứ để cắm điện như vậy): 〜たままにする nghĩa là giữ nguyên trạng thái đã làm. "
    "Đáp án 2 入れたままにしておいて là đúng. Lựa chọn 1 入れてからにして sai vì 〜てからにする (sau khi làm xong rồi hãy...) chỉ thứ tự hành động, không phải giữ nguyên trạng thái; máy tính đã đang bật sẵn rồi. "
    "Lựa chọn 3 入れたつもりでいて sai vì 〜たつもりでいる (cứ tưởng là đã làm) chỉ trạng thái tưởng tượng, không phải yêu cầu giữ nguyên nguồn điện. "
    "Lựa chọn 4 入れなきゃならなくて sai vì 〜なきゃならない (phải làm) chỉ nghĩa vụ bắt buộc, mà ở đây chị chỉ nhờ em đừng tắt nguồn, không phải bắt em phải bật nguồn. "
    "Từ dễ nhầm: 〜たままにしておく (giữ nguyên trạng thái), 〜ておく (làm sẵn, chuẩn bị) và 〜たつもり (cứ ngỡ là đã làm) — まま nhấn mạnh không thay đổi trạng thái hiện tại."
)

import os
out = os.path.expanduser("~/workspace/jlpt-practice/data/explanations/exam-n2-2014-07-p1-7-explanations.json")
os.makedirs(os.path.dirname(out), exist_ok=True)
with open(out, "w", encoding="utf-8") as f:
    json.dump(E, f, ensure_ascii=False, indent=2)

# Validate against source
src = json.load(open(os.path.expanduser("~/workspace/jlpt-practice/data/exam-n2-2014-07-p1-7.json"), encoding="utf-8"))
ids = []
for ex in src["exams"]:
    for sec in ex["sections"]:
        for part in sec["parts"]:
            for q in part["questions"]:
                ids.append(q["id"])
print("source count:", len(ids))
print("explanations count:", len(E))
missing = [i for i in ids if i not in E]
extra = [k for k in E if k not in ids]
empty = [k for k, v in E.items() if not v or not v.strip()]
print("missing:", missing)
print("extra:", extra)
print("empty:", empty)
print("file bytes:", os.path.getsize(out))
print("word counts min/max:", min(len(v.split()) for v in E.values()), max(len(v.split()) for v in E.values()))
print("VALID" if len(E) == 44 and not missing and not extra and not empty else "INVALID")
