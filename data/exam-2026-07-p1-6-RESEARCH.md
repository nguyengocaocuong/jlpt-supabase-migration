# JLPT N1 2026-07 — 問題1–6: RESEARCH MEMO (chưa đủ dữ kiện để ghi file JSON)

> **Kết luận: KHÔNG ghi được `exam-2026-07-p1-6.json`.**
> Đã tìm được **thân câu (stem) của 25/40 câu + mảnh câu của 10 câu ngữ pháp + đáp án đúng (từ/cụm) của hầu hết các câu**,
> nhưng **KHÔNG tìm được bộ 4 lựa chọn (options) đầy đủ của bất kỳ câu nào** từ nguồn text mà agent đọc được.
> Đề đầy đủ chỉ tồn tại dưới dạng **ảnh chụp đề thi / video / app JS cần đăng nhập hoặc trả phí**.
> Bịa options = vi phạm nguyên tắc trung thực của task → không ghi file JSON rỗng/sai.
> File này lưu lại toàn bộ dữ kiện đã xác thực để agent có browser (hoặc user) bổ sung options rồi ghi JSON.

## 1. Phát hiện quan trọng: có 2 bản đề — 日本区 (Nhật) và 海外 (ngoài Nhật)

- Cùng bộ câu hỏi nhưng **thứ tự câu VÀ thứ tự lựa chọn khác nhau** → số đáp án (1·2·3·4) khác nhau giữa 2 bản.
- Thứ tự câu của **trilu.edu.vn khớp với bản 日本区 của PassJapanese**; thứ tự câu của **Uno Japano / Sakura Academy khớp với bản 海外**.
- Các file kỳ trước (vd 2024-12) lấy từ onjlpt.com (site TQ → nhiều khả năng bản 海外), nhưng task lần này không chỉ định bản nào.
  Người dùng thi ở Nhật → **nên dùng bản 日本区** (thứ tự câu theo trilu/PassJapanese-Japan).
- onjlpt.com đã kiểm tra: **chưa có dữ liệu kỳ 2026-07** ("Đề thi chưa có dữ liệu", https://onjlpt.com/n1/202607/gengo-chishiki-dokkai).

## 2. Đáp án số (answer key) đã đối chiếu — 2 nguồn độc lập trở lên

### Bản 日本区 (PassJapanese — https://passjapanese.com/en/blog/jlpt-n1-july-2026-answers)

| 問題 | Đáp án (số lựa chọn 1–4) |
|---|---|
| 1 (Q1–6) | 4-3-1-2-1-3 |
| 2 (Q7–13) | 4-2-3-1-4-2-1 |
| 3 (Q14–19) | 4-2-3-1-3-3 |
| 4 (Q20–25) | 4-2-3-4-1-2 |
| 5 (Q26–35) | 2-3-2-3-2-1-4-1-2-3 |
| 6 (Q36–40) | 2-1-4-2-3 |

### Bản 海外 (PassJapanese; khớp learnjapaneseaz.com, nihongoaz.com, tailieutiengnhat.net)

| 問題 | Đáp án (số lựa chọn 1–4) |
|---|---|
| 1 (Q1–6) | 3-1-4-3-2-1 |
| 2 (Q7–13) | 3-4-2-2-1-1-4 |
| 3 (Q14–19) | 3-4-2-3-1-3 |
| 4 (Q20–25) | 2-3-4-2-4-1 |
| 5 (Q26–35) | 2-4-3-1-3-2-1-2-3-4 |
| 6 (Q36–40) | 1-4-2-3-2 |

Nguồn 海外 thứ 3 (Uno Japano, https://unojapano.com/answers-jlpt-n1-07-2026/):
問題2: 3422111 · 問題3: 332312 · 問題4: 323241 · 問題5: 2431321234 · 問題6: 14232 — khớp bảng 海外 của PassJapanese
**trừ 問題3**: Uno ghi 332312 (= Q19 là 2), PassJapanese 海外 ghi ...1-3 (Q19 là 3), tailieutiengnhat/learnjapaneseaz/nihongoaz ghi 3 4 2 3 1 **2** (Q19 là 2).
→ **Q19 (bản 海外) đang tranh chấp: 2 (3 nguồn) vs 3 (PassJapanese).** Cần check ảnh đề gốc.

## 3. Thân câu (stem) đã xác thực — thứ tự BẢN NHẬT (trilu.edu.vn)

Nguồn chính: https://www.trilu.edu.vn/thi-thu/jlpt-07-2026/n1 (bản nhớ lại 回憶版, cộng đồng).
Đối chiếu: thứ tự từ vựng khớp 100% danh sách từ của PassJapanese bản 日本区.

### 問題1 (Q1–6) — từ gạch dưới ［ ］, đáp án = cách đọc đúng
| Q | Stem | Từ | Đọc đúng |
|---|---|---|---|
| 1 | 歴史書は、現代に生きる私たちにも多くの［示唆］を与えてくれる。 | 示唆 | しさ |
| 2 | 相手チームの多彩な攻撃に［翻弄］された。 | 翻弄 | ほんろう |
| 3 | 仲間が裏切ったと［悟った］主人公は、その場から脱出した。 | 悟る | さとる |
| 4 | このクリームを塗ると、肌が［滑らか］になります。 | 滑らか | なめらか |
| 5 | 先に本人の［承諾］を得たほうがいい。 | 承諾 | しょうだく |
| 6 | 社長になってからも、彼は常に［謙虚］だ。 | 謙虚 | けんきょ |

⚠️ Trilu ghi chú ở Q2: "Ảnh gốc OCR trùng ký tự — 4 lựa chọn đã dựng lại chuẩn; đáp án đọc ほんろう" → 4 lựa chọn đọc của Q2 từng có trong ảnh gốc nhưng **không hiện trong text crawl được**.
→ **4 lựa chọn đọc của Q1–6 đều CHƯA lấy được.** Chỉ biết đáp án đúng + vị trí đáp án theo key Nhật (Q1=4, Q2=3, Q3=1, Q4=2, Q5=1, Q6=3).

### 問題2 (Q7–13) — điền từ vào ( )
| Q | Stem | Đáp án đúng |
|---|---|---|
| 7 | このダムは完成までに20年という年月を（ ）。 | 費やす (ついやす) |
| 8 | この劇場は座席が狭くて、足を伸ばすことができず（ ）だった。 | 窮屈 (きゅうくつ) |
| 9 | このゴムのボールは、（ ）があるので、押しても元の形に戻る。 [okjlpt ghi đầy đủ hơn: このゴムのボールは、（ ）があるので、手で押して潰してもすぐに元の形に戻る。] | 弾力 (だんりょく) |
| 10 | 「30年の付き合いなのに相談もしてくれないなんて（ ）なあ」と友人は言った。 | 水くさい (みずくさい) |
| 11 | 予想外の質問にすぐ答えられず、（ ）しまい恥ずかしかった。 | あたふた |
| 12 | 彼のデザインは、花や木などの自然を（ ）にしたものが多い。 | モチーフ |
| 13 | 登山道のあちこちに登山者の注意を（ ）するための看板がある。 | 喚起 (かんき) |

→ 4 lựa chọn của Q7–13 CHƯA lấy được.

### 問題3 (Q14–19) — từ gần nghĩa nhất
| Q | Stem | Từ gạch dưới | Nghĩa gần nhất (đáp án đúng) |
|---|---|---|---|
| 14 | この記事には、うまく仕事を［こなす］方法が書かれている。 | こなす | 処理する (Uno) — ⚠️ Sakura ghi 習得する (xem §5) |
| 15 | 私も［倹約］することにした。 | 倹約 | お金を無駄に使わない |
| 16 | 今年は［不況］で、ボーナスが支給されなかった。 | 不況 | 景気が悪い |
| 17 | 相手側は裁判も辞さないという［構え］だ。 | 構え | 姿勢 |
| 18 | 期待していた試合の内容は［あっけない］ものだった。 | あっけない | ものたりない |
| 19 | その件については、［断固］抗議するつもりだ。 | 断固 | きっぱりと |

→ 4 lựa chọn của Q14–19 CHƯA lấy được.

### 問題4 (Q20–25) — cách dùng từ (stem = từ mục tiêu; 4 câu ví dụ CHƯA lấy được)
| Q (bản Nhật) | Từ | Cách dùng đúng (theo Uno/Sakura, thứ tự bản 海外) |
|---|---|---|
| 20 | 引き締まる | 気持ちが引き締まる (⚠️ Uno ghi "退職の意思を引き締まる" — sai ngữ pháp, xem §5; comment FB Kagami đã sửa thành 気持ちが引き締まる) |
| 21 | 納入 | 衣類を納入する |
| 22 | 格差 | 格差がある |
| 23 | 所定 | 所定の申込書 |
| 24 | はつらつ | 若者たちのはつらつとしたあいさつ |
| 25 | 満喫する | 旅行を満喫する |

→ 4 câu ví dụ (options) của mỗi câu Q20–25 CHƯA lấy được.

### 問題5 (Q26–35) — chỉ có MẢNH câu nhớ lại, chưa có stem đầy đủ + options
Danh sách mảnh câu (Uno Japano / Sakura Academy — thứ tự này là bản 海外, key 海外 2431321234):
- 26. 順調そうだね。——いや、それが、そうでもなくて。 [okjlpt sample đầy đủ hơn: (会社で)A「そっちの課のプロジェクト、順調そうだね。」B「いや、（ ）、そうでもなくて……。」— đáp án đúng có lẽ 「それが」]
- 27. なぜか自分のこととなると
- 28. 記述力の高さもさることながら、強い精神力を持っているからだ。
- 29. 面接は～ではなく、書類審査を通過した方に対してのみ実施します。(Uno ghi "面性は～てはなく" — lỗi đánh máy)
- 30. 騙すつもりはなかったとしても、事実をかくしていたのなら、だましたのと同じだ。
- 31. 写真やテレビでしか見たことのないだけに、～
- 32. 道理で上手なはずだ
- 33. 望むべくもない
- 34. 遅れるにもほどがある
- 35. 私の勘違いかもしれないから、聞かなかったことにしてくれない？
→ Stem đầy đủ + 4 lựa chọn của Q26–35 CHƯA lấy được. Thứ tự câu bản Nhật của 10 mảnh này cũng chưa biết.

### 問題6 (Q36–40) — sắp xếp ★ (dữ kiện từ Uno Japano, thứ tự + option numbers là bản 海外)
- **Q36**: Stem đầy đủ (okjlpt sample): 私は、犬が ___ ___ _★_ ___ のだが、近寄れない。
  Options (bản 海外): 1 分には · 2 若手で · 3 平気な · 4 離れて見ている.
  Thứ tự đúng 2-4-1-3 → ★ = 分には = **đáp án 1 (bản 海外)**; key Nhật Q36 = 2.
  ⚠️ Uno ghi câu không có "私は、" — cần check ảnh gốc.
- **Q37**: Câu ráp đúng: 長年一緒に仕事してきたので、わたしとしてはやめてほしくないが、私が引き止めたところでもう状況は変わらないだろう。
  Thứ tự đúng 3-2-4-1 → ★ = mảnh số 4 (đáp án 4, khớp key 海外 Q37=4; key Nhật Q37=1).
  **4 mảnh lựa chọn (nội dung từng mảnh) CHƯA lấy được.**
- **Q38**: 私がしつけに厳しいのは、会社に出て恥をかかないだけのマナーを身につけさせたい～ (đuôi câu bị cắt).
  Mảnh: 1 しつけに厳しいのは · 2 恥をかかないだけの · 3 会社に出て · 4 マナーを身につけさせたい.
  Thứ tự đúng 1-3-2-4 → ★ = 恥をかかないだけの = **đáp án 2 (khớp key 海外 Q38=2; key Nhật Q38=4)**.
  Đuôi câu sau ★ chưa rõ (cắt ở "～").
- **Q39**: ドライヤーなんて髪を乾かせればどうでもいいと思って安いのを使っていたが、高性能のドライヤーを使ってみたら、～驚いた。(đuôi bị cắt)
  Mảnh: 1 どうでもいいと思って · 2 髪を乾かせれば · 3 安いのを使っていたが · 4 高性能のドライヤーを使ってみたら.
  Thứ tự đúng 2-1-3-4 → ★ = 安いのを使っていたが = **đáp án 3 (khớp key 海外 Q39=3; key Nhật Q39=2)**.
- **Q40**: 最近買った新しい食器は箱から出すことなく押し入れにしまい込んだままになっている。
  Mảnh: 1 箱から出す · 2 ことなく · 3 押し入れにしまい込んだままになっている · 4 食器は.
  Thứ tự đúng 4-1-2-3 → ★ = ことなく = **đáp án 2 (khớp key 海外 Q40=2; key Nhật Q40=3)**.

→ Q36, Q38, Q39, Q40: options (bản 海外) đã khôi phục được từ Uno; Q37 thiếu nội dung 4 mảnh.
→ Thứ tự options + thứ tự câu của 問題6 **bản Nhật** chưa biết (chỉ có key số Nhật: 2-1-4-2-3).

## 4. Nguồn đã thử (kết quả)

| Nguồn | URL | Kết quả |
|---|---|---|
| onjlpt.com | https://onjlpt.com/n1/202607/gengo-chishiki-dokkai | ❌ Chưa có dữ liệu kỳ 2026-07 |
| trilu.edu.vn (Trí Lữ) | https://www.trilu.edu.vn/thi-thu/jlpt-07-2026/n1 | ✅ Stem Q1–25 (bản Nhật) + đáp án ước tính; ❌ options nằm trong JS, text crawl không thấy |
| PassJapanese (blog) | https://passjapanese.com/en/blog/jlpt-n1-july-2026-answers | ✅ Key số đầy đủ 2 bản (Nhật + Hải ngoại) + danh sách từ/đọc; ❌ không đăng đề/options ("no exam passages") |
| PassJapanese (full exam) | https://passjapanese.com/en/jlpt/n1/full-exams/2026-07 | ❌ VIP only (trả phí) — không đọc được đề |
| okjlpt.com | https://okjlpt.com/en/n1/practice (+ /vocabulary, /grammar, /reading) | ⚠️ Đề 2026-07 miễn phí nhưng cần **tài khoản free + app JS**; trang text chỉ hiện 1 câu mẫu/mondai, không options. Sample đã lấy: Q2-Q9 (p2), Q36 stem, Q26 stem |
| Uno Japano — Answers | https://unojapano.com/answers-jlpt-n1-07-2026/ | ✅ Key số + từ đúng + mảnh 問題5/6 (bản 海外) |
| Uno Japano — Question Papers | https://unojapano.com/question-papers-jlpt-n1-07-2026/ | ⚠️ Đề đầy đủ nằm trong **3 ảnh chụp** (image-3, image-9, image-11) — browser.open chỉ trả placeholder, không OCR được |
| Sakura Academy | https://sakuraacademy.net/en/blog/jlpt-july-2026-answer-key-n5-n1-unofficial | ✅ Từ đúng + mảnh ngữ pháp; ❌ không options; Q2 key thiếu 1 số ("34 2211"), Q13 ghi くるくると (mâu thuẫn nguồn khác) |
| learnjapaneseaz / nihongoaz | https://learnjapaneseaz.com/jlpt-n1-7-2026.html · https://nihongoaz.com/jlpt-n1-7-2026.html | ✅ Key số bản 海外 (khớp PassJapanese) |
| tailieutiengnhat.net | https://tailieutiengnhat.net/jlpt | ✅ Key số bản 海外 (Q19=2) |
| gogakueducation.com | https://gogakueducation.com/2026/07/ | ⚠️ Chỉ chép lại nội dung Uno (không options) |
| Bilibili (杜克日语, 小橙学長, 青禾日语秦老师) | BV1M9Ty68EWN, BV12vTC6XExM, BV1nbTy62EqB… | ⚠️ Video/ảnh — không trích text được qua browser.open |
| Facebook Baraka Japanese Academy | https://www.facebook.com/Bajac24/posts/pfbid02AjHDoxgVvkt1T56sQeQtv9dtaqkk3BSfP7C4yLBTGXhxSX9E2kdHmwEMFzSzaTsFl | ⚠️ **Carousel 20 ảnh chụp toàn bộ đề 言語知識 Q1–40 + 読解, đáp án tô đỏ** — chỉ có ảnh, không text |
| Facebook Kagami Nihongo / Sinnara / Learn nihongo with Shopna | (nhiều post) | ✅ Chỉ có đáp án (ảnh key), không options |
| Tìm kiếm: wenku/baidu, zhihu, 小红书, mp.weixin, jlptdb, miwake.app, PDF đề thi | nhiều truy vấn ZH/JA/VI | ❌ Không thấy bản text đầy đủ nào của Q1–40 kèm 4 lựa chọn |

## 5. Điểm tranh chấp / nghi ngờ cần xác minh khi hoàn thiện file

1. **Q14 (bản Nhật) こなす**: Uno ghi đáp án 処理する; Sakura ghi 習得する. (Xét nghĩa "仕事をこなす" = xử lý công việc → 処理する đúng hơn; nhưng cần check ảnh đề.)
2. **Q19 (bản 海外) 断固/あっけない**: key Q19 = 2 (Uno, tailieu, learnjapaneseaz, nihongoaz) vs 3 (PassJapanese 海外). Bản Nhật Q19 = 断固, key Nhật = 3 (PassJapanese duy nhất).
3. **Q20 (bản Nhật) 引き締まる**: Uno ghi "退職の意思を引き締まる" — sai ngữ pháp (引き締まる là nội động từ, không đi với を + 意思); FB Kagami đã sửa thành 「気持ちが引き締まる」. Câu ví dụ đúng thật sự chưa rõ.
4. **Q13 (bản 海外)**: Sakura ghi đáp án くるくると, trong khi mọi nguồn khác ghi あたふた (stem trilu Q11 bản Nhật: 予想外の質問にすぐ答えられず、あたふたしまい...). Sakura có thể nhầm sang câu khác — cần check.
5. **Q36 stem**: okjlpt có "私は、犬が…" còn Uno không có "私は、". Check ảnh gốc.
6. **Q38/Q39**: đuôi câu sau ★ bị cắt trong nguồn Uno ("～").
7. **Thứ tự câu 問題5 bản Nhật** (10 mảnh) chưa biết — chỉ biết key số Nhật 2-3-2-3-2-1-4-1-2-3.
8. Tất cả đáp án đều là **đáp án tham khảo (không chính thức)** — JEES không công bố đáp án chính thức.

## 6. Hướng hoàn thiện (cho agent có browser / user)

Cách nhanh nhất, theo thứ tự:
1. **okjlpt.com — tạo tài khoản miễn phí, mở đề N1 2026-07** (đề này miễn phí): đọc trực tiếp Q1–40 kèm 4 lựa chọn + đáp án + giải thích, chép vào JSON. Đây là nguồn text đầy đủ duy nhất.
2. **Xem ảnh đề gốc**: Uno Japano question-paper images (https://unojapano.com/storage/2026/07/image-3-724x1024.png, image-9-768x1024.png, image-11-761x1024.png) hoặc carousel Facebook Baraka (20 ảnh, Q1–40 + đáp án tô đỏ) — đọc/OCR bằng mắt rồi chép options.
3. **PassJapanese VIP** (trả phí) — phương án cuối.
4. Khi ghi JSON: dùng thứ tự câu **bản Nhật** (mục §3) + key số Nhật (mục §2); các câu còn tranh chấp (§5) để `answerDisputed: true` và ghi rõ trong notes; `answerSource` ghi rõ nguồn thực tế từng câu.

## 7. Bổ sung 2026-12-05 19:14 — kết quả browser task đọc ảnh Uno Japano (THẤT BẠI, không có file)

- 3 ảnh nêu ở §6.2 **không phải ảnh đề thi**: image-3 là **bìa đề** (không có câu hỏi); image-9 là **bảng đáp án bản Nhật** (gốc image-8); image-11 là **bảng đáp án bản Trung Quốc** (gốc image-10). Trang tự ghi "This is not an official exam paper. The questions and answers have been collected and reconstructed". Các ảnh lân cận image-1→15 đã kiểm tra: image-2 bìa Nghe N1, image-4/5 trang ví dụ Nghe, image-6/7 trang tóm tắt từ khóa (xem dưới), image-12→15 bìa Nghe N2, image-1 sơ đồ tiếng Hàn không liên quan. **Không có ảnh trang câu hỏi Q1–Q40 nào.**
- Bảng đáp án Nhật đọc trực tiếp từ ảnh (image-8/9), Q1–40: 問題1: 4,3,1,3,1,3 | 問題2: 4,2,3,1,4,2,1 | 問題3: 4,2,3,1,3,3 | 問題4: 4,2,3,3,3,2 | 問題5: 2,3,2,3,2,1,4,1,2,3 | 問題6: 2,1,4,2,3. ⚠️ **Khác key PassJapanese ở §2 (bản Nhật) tại 2 chỗ: P1 Q4 (ảnh: 3, PassJapanese: 2) và P4 Q4–Q5 (ảnh: 3,3; PassJapanese: 4,1)** — cần xác minh trước khi dùng.
- Bảng đáp án Trung Quốc đọc từ ảnh (image-10/11): 問題1: 3,1,4,3,2,1 | 問題2: 3,4,2,2,1,1,4 | 問題3: 3,4,2,3,1,2 | 問題4: 2,3,4,2,3,1 | 問題5: 2,4,3,1,3,2,2,2,3,4 | 問題6: 1,4,2,3,2. (Cả 2 bảng còn có 問題7: 2,4,3,1.)
- Trang tóm tắt image-6/7 ("学習用・非公式") chỉ liệt kê từ khóa, không có câu gốc/options; thứ tự từ của nó khác thứ tự trang đáp án ở 問題1 (tóm tắt: 翻弄/謙虚/示唆/滑らか/悟る/承諾; trang đáp án: 翻弄/悟った/示唆/謙虚/滑らか/承諾) và mâu thuẫn ở Q13 (tóm tắt: くるくると; trang đáp án: あたふたと), Q17 (tóm tắt: 決断; trang đáp án: 断固). Chuỗi REF trang đáp án (P2 3422111, P3 332312, P4 323241, P5 2431321234, P6 14232) không khớp cả 2 bảng đáp án (chỉ P6 khớp bảng Trung Quốc).
- Q36 bắt đầu bằng "犬が", **không có "私は、"** ở đầu (xác nhận từ trang đáp án). Đuôi Q38/Q39 vẫn cụt như §3.
- **Hướng còn lại:** (a) okjlpt.com — tạo tài khoản miễn phí, đọc đề text đầy đủ (cần user đăng ký); (b) carousel 20 ảnh Facebook Baraka Japanese Academy (đề đầy đủ Q1–40 + đáp án tô đỏ) — cần đăng nhập Facebook, thử qua Chrome của user; (c) PassJapanese VIP (trả phí).
