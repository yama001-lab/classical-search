// クラシック用の人名・団体名・用語の辞書。
// 日本語の入力をSpotifyで見つかる表記に直すことと、アーティスト名から役割を見分けることに使う。
// 1行 = 「Spotifyでの表記|別表記|別表記…」

const parse = (text) => text.trim().split("\n").map((l) => l.split("|").map((s) => s.trim()));

export const COMPOSERS = parse(`
Johann Sebastian Bach|J.S. Bach|J. S. Bach|Bach|バッハ|大バッハ|ヨハン・セバスティアン・バッハ
Carl Philipp Emanuel Bach|C.P.E. Bach|C. P. E. Bach|カール・フィリップ・エマヌエル・バッハ
Johann Christian Bach|J.C. Bach|J. C. Bach|ヨハン・クリスティアン・バッハ
Ludwig van Beethoven|Beethoven|ベートーヴェン|ベートーベン
Wolfgang Amadeus Mozart|Mozart|W.A. Mozart|W. A. Mozart|モーツァルト|モーツアルト
Johannes Brahms|Brahms|ブラームス
Franz Joseph Haydn|Joseph Haydn|Haydn|ハイドン
Franz Schubert|Schubert|シューベルト
Robert Schumann|Schumann|ロベルト・シューマン|シューマン
Clara Schumann|クララ・シューマン
Felix Mendelssohn|Mendelssohn|Felix Mendelssohn Bartholdy|メンデルスゾーン
Frédéric Chopin|Chopin|ショパン
Franz Liszt|Liszt|フランツ・リスト|リスト
Richard Wagner|Wagner|ワーグナー|ヴァーグナー
Giuseppe Verdi|Verdi|ヴェルディ|ベルディ
Giacomo Puccini|Puccini|プッチーニ
Gioachino Rossini|Rossini|Gioacchino Rossini|ロッシーニ
Gaetano Donizetti|Donizetti|ドニゼッティ
Vincenzo Bellini|Bellini|ベッリーニ
Georges Bizet|Bizet|ビゼー
Anton Bruckner|Bruckner|ブルックナー
Gustav Mahler|Mahler|マーラー
Richard Strauss|R. Strauss|リヒャルト・シュトラウス|R.シュトラウス|R・シュトラウス
Johann Strauss II|Johann Strauss Jr|Johann Strauss|J. Strauss II|ヨハン・シュトラウス2世|ヨハン・シュトラウス
Pyotr Ilyich Tchaikovsky|Tchaikovsky|Peter Ilyich Tchaikovsky|チャイコフスキー
Antonín Dvořák|Dvořák|ドヴォルザーク|ドボルザーク
Bedřich Smetana|Smetana|スメタナ
Leoš Janáček|Janáček|ヤナーチェク
Edvard Grieg|Grieg|グリーグ
Jean Sibelius|Sibelius|シベリウス
Carl Nielsen|Nielsen|ニールセン
Claude Debussy|Debussy|ドビュッシー
Maurice Ravel|Ravel|ラヴェル|ラベル
Gabriel Fauré|Fauré|フォーレ
Camille Saint-Saëns|Saint-Saëns|サン=サーンス|サン＝サーンス|サン・サーンス|サンサーンス
Hector Berlioz|Berlioz|ベルリオーズ
César Franck|Franck|フランク
Erik Satie|Satie|サティ
Francis Poulenc|Poulenc|プーランク
Olivier Messiaen|Messiaen|メシアン
Paul Dukas|Dukas|デュカス
Jules Massenet|Massenet|マスネ
Charles Gounod|Gounod|グノー
Jacques Offenbach|Offenbach|オッフェンバック
Antonio Vivaldi|Vivaldi|ヴィヴァルディ|ビバルディ
George Frideric Handel|Handel|Händel|Georg Friedrich Händel|ヘンデル
Georg Philipp Telemann|Telemann|テレマン
Domenico Scarlatti|Scarlatti|スカルラッティ
Arcangelo Corelli|Corelli|コレッリ
Claudio Monteverdi|Monteverdi|モンテヴェルディ
Henry Purcell|Purcell|パーセル
Jean-Philippe Rameau|Rameau|ラモー
François Couperin|Couperin|クープラン
Christoph Willibald Gluck|Gluck|グルック
Johann Pachelbel|Pachelbel|パッヘルベル
Tomaso Albinoni|Albinoni|アルビノーニ
Giovanni Battista Pergolesi|Pergolesi|ペルゴレージ
Luigi Boccherini|Boccherini|ボッケリーニ
Giovanni Pierluigi da Palestrina|Palestrina|パレストリーナ
Modest Mussorgsky|Mussorgsky|ムソルグスキー
Nikolai Rimsky-Korsakov|Rimsky-Korsakov|リムスキー=コルサコフ|リムスキー＝コルサコフ|リムスキー・コルサコフ
Alexander Borodin|Borodin|ボロディン
Sergei Rachmaninoff|Rachmaninoff|Rachmaninov|Sergei Rachmaninov|ラフマニノフ
Alexander Scriabin|Scriabin|スクリャービン
Igor Stravinsky|Stravinsky|ストラヴィンスキー
Sergei Prokofiev|Prokofiev|プロコフィエフ
Dmitri Shostakovich|Shostakovich|ショスタコーヴィチ|ショスタコーヴィッチ
Aram Khachaturian|Khachaturian|ハチャトゥリアン
Béla Bartók|Bartók|バルトーク
Zoltán Kodály|Kodály|コダーイ
György Ligeti|Ligeti|リゲティ
Arnold Schoenberg|Schoenberg|Schönberg|シェーンベルク
Alban Berg|ベルク
Anton Webern|Webern|ウェーベルン
Paul Hindemith|Hindemith|ヒンデミット
Carl Orff|Orff|オルフ
Carl Maria von Weber|Weber|ウェーバー
Max Bruch|Bruch|ブルッフ
Hugo Wolf|ヴォルフ
Edward Elgar|Elgar|エルガー
Gustav Holst|Holst|ホルスト
Ralph Vaughan Williams|Vaughan Williams|ヴォーン・ウィリアムズ
Benjamin Britten|Britten|ブリテン
William Walton|Walton|ウォルトン
Frederick Delius|Delius|ディーリアス
George Gershwin|Gershwin|ガーシュウィン
Aaron Copland|Copland|コープランド
Samuel Barber|Barber|バーバー
Charles Ives|Ives|アイヴズ
John Adams|ジョン・アダムズ
Philip Glass|フィリップ・グラス
Steve Reich|スティーヴ・ライヒ
John Cage|ジョン・ケージ
Arvo Pärt|Pärt|ペルト
Henryk Górecki|Górecki|グレツキ
Niccolò Paganini|Paganini|パガニーニ
Ottorino Respighi|Respighi|レスピーギ
Isaac Albéniz|Albéniz|アルベニス
Enrique Granados|Granados|グラナドス
Manuel de Falla|Falla|ファリャ
Joaquín Rodrigo|Rodrigo|ロドリーゴ
Heitor Villa-Lobos|Villa-Lobos|ヴィラ=ロボス|ヴィラ＝ロボス
Erich Wolfgang Korngold|Korngold|コルンゴルト
Pablo de Sarasate|Sarasate|サラサーテ
Henryk Wieniawski|Wieniawski|ヴィエニャフスキ
Édouard Lalo|Lalo|ラロ
Ernest Chausson|Chausson|ショーソン
Karol Szymanowski|Szymanowski|シマノフスキ
Witold Lutosławski|Lutosławski|ルトスワフスキ
Mieczysław Weinberg|Weinberg|ヴァインベルク
Toru Takemitsu|Tōru Takemitsu|Takemitsu|武満徹|武満
Akira Ifukube|伊福部昭
Thomas Adès|Adès
George Antheil|Antheil
Malcolm Arnold
Mily Balakirev|Balakirev|バラキレフ
Arnold Bax|Bax
Luciano Berio|Berio|ベリオ
Franz Berwald|Berwald
Heinrich Ignaz Franz von Biber|Heinrich Ignaz Franz Biber|Heinrich Franz von Biber|Biber|ビーバー
Ernest Bloch|Bloch
Ferruccio Busoni|Busoni|ブゾーニ
Dietrich Buxtehude|Dieterich Buxtehude|Buxtehude|ブクステフーデ
William Byrd|Byrd|バード
Elliott Carter
Emmanuel Chabrier|Chabrier|シャブリエ
Marc-Antoine Charpentier|Charpentier|シャルパンティエ
Luigi Cherubini|Cherubini|ケルビーニ
George Crumb|Crumb
César Cui|Cui
Vincent d'Indy|ダンディ
Léo Delibes|Delibes|ドリーブ
Josquin des Prez|Josquin|ジョスカン・デ・プレ
Karl Ditters von Dittersdorf|Carl Ditters von Dittersdorf|Dittersdorf
Ernst von Dohnányi|Ernő Dohnányi|ドホナーニ
John Dowland|Dowland|ダウランド
Guillaume Dufay|Dufay|デュファイ
Maurice Duruflé|Duruflé|デュリュフレ
Henri Dutilleux|Dutilleux|デュティユー
George Enescu|Enescu|エネスク
John Field
Girolamo Frescobaldi|Frescobaldi|フレスコバルディ
Carlo Gesualdo|Gesualdo|ジェズアルド
Alberto Ginastera|Ginastera|ヒナステラ
Alexander Glazunov|Glazunov|グラズノフ
Reinhold Glière|Glière|グリエール
Mikhail Glinka|Mikhail Ivanovich Glinka|Glinka|グリンカ
Karl Goldmark|Goldmark
Percy Grainger|Grainger|グレインジャー
Sofia Gubaidulina|Gubaidulina|グバイドゥーリナ
Howard Hanson
Michael Haydn|ミヒャエル・ハイドン
Fanny Mendelssohn|Fanny Hensel|ファニー・メンデルスゾーン
Hans Werner Henze|Henze|ヘンツェ
Arthur Honegger|Honegger|オネゲル
Johann Nepomuk Hummel|Hummel|フンメル
Engelbert Humperdinck|Humperdinck|フンパーディンク
Jacques Ibert|Ibert|イベール
Scott Joplin|Joplin|ジョプリン
Dmitry Kabalevsky|Kabalevsky|カバレフスキー
Orlande de Lassus|Orlando di Lasso|Lassus|ラッスス
Ruggero Leoncavallo|Leoncavallo|レオンカヴァッロ
Jean-Baptiste Lully|Lully|リュリ
Edward MacDowell|MacDowell|マクダウェル
Guillaume de Machaut|Machaut|マショー
Marin Marais|Marais|マラン・マレ
Alessandro Marcello|マルチェッロ
Benedetto Marcello
Bohuslav Martinů|Martinů|マルティヌー
Pietro Mascagni|Mascagni|マスカーニ
Darius Milhaud|Milhaud|ミヨー
Luigi Nono|Nono|ノーノ
Krzysztof Penderecki|Penderecki|ペンデレツキ
Astor Piazzolla|Piazzolla|ピアソラ
Michael Praetorius|Praetorius|プレトリウス
Johann Joachim Quantz|Quantz|クヴァンツ
Einojuhani Rautavaara|Rautavaara|ラウタヴァーラ
Max Reger|Reger|レーガー
Albert Roussel|Roussel|ルーセル
Antonio Salieri|Salieri|サリエリ
Alessandro Scarlatti|アレッサンドロ・スカルラッティ
Franz Schmidt|フランツ・シュミット
Alfred Schnittke|Schnittke|シュニトケ
Heinrich Schütz|Schütz|シュッツ
Fernando Sor|ソル
Louis Spohr|Spohr|シュポーア
Carl Stamitz|Stamitz|シュターミッツ
Wilhelm Stenhammar|Stenhammar|ステンハンマル
Karlheinz Stockhausen|Stockhausen|シュトックハウゼン
Johann Strauss I|Johann Strauss Sr|ヨハン・シュトラウス1世
Josef Strauss|ヨーゼフ・シュトラウス
Eduard Strauss|エドゥアルト・シュトラウス
Franz von Suppé|Suppé|スッペ
Franz Lehár|Lehár|レハール
Jan Pieterszoon Sweelinck|Sweelinck|スウェーリンク
Thomas Tallis|Tallis|タリス
Francisco Tárrega|Tárrega|タレガ
Giuseppe Tartini|Tartini|タルティーニ
Michael Tippett|Tippett|ティペット
Edgard Varèse|Edgar Varèse|Varèse|ヴァレーズ
Tomás Luis de Victoria|ビクトリア
Kurt Weill|Weill|ワイル
Charles-Marie Widor|Widor|ヴィドール
Iannis Xenakis|Xenakis|クセナキス
Eugène Ysaÿe|Eugene Ysaÿe|Ysaÿe|イザイ
Alexander von Zemlinsky|Alexander Zemlinsky|Zemlinsky|ツェムリンスキー
`);

export const CONDUCTORS = parse(`
Herbert von Karajan|Karajan|カラヤン
Wilhelm Furtwängler|Furtwängler|フルトヴェングラー
Arturo Toscanini|Toscanini|トスカニーニ
Bruno Walter|ブルーノ・ワルター|ワルター
Otto Klemperer|Klemperer|クレンペラー
Karl Böhm|Böhm|ベーム
Leonard Bernstein|Bernstein|バーンスタイン
Georg Solti|Sir Georg Solti|Solti|ショルティ
George Szell|Szell|ジョージ・セル|セル
Fritz Reiner|Reiner|ライナー
Eugene Ormandy|Ormandy|オーマンディ
Charles Munch|Munch|Münch|ミュンシュ
Pierre Monteux|Monteux|モントゥー
Ernest Ansermet|Ansermet|アンセルメ
Ferenc Fricsay|Fricsay|フリッチャイ
Rafael Kubelík|Rafael Kubelik|Kubelik|Kubelík|クーベリック
Eugen Jochum|Jochum|ヨッフム
Günter Wand|Wand|ヴァント
Sergiu Celibidache|Celibidache|チェリビダッケ
Carlos Kleiber|カルロス・クライバー|クライバー
Erich Kleiber|エーリッヒ・クライバー
Hans Knappertsbusch|Knappertsbusch|クナッパーツブッシュ
Carl Schuricht|Schuricht|シューリヒト
Evgeny Mravinsky|Yevgeny Mravinsky|Mravinsky|ムラヴィンスキー
Kirill Kondrashin|Kondrashin|コンドラシン
Evgeny Svetlanov|Svetlanov|スヴェトラーノフ
Gennady Rozhdestvensky|Rozhdestvensky|ロジェストヴェンスキー
Claudio Abbado|Abbado|アバド
Riccardo Muti|Muti|ムーティ
Riccardo Chailly|Chailly|シャイー
Carlo Maria Giulini|Giulini|ジュリーニ
Zubin Mehta|Mehta|メータ
Seiji Ozawa|Ozawa|小澤征爾|小沢征爾
Lorin Maazel|Maazel|マゼール
Bernard Haitink|Haitink|ハイティンク
Colin Davis|Sir Colin Davis|コリン・デイヴィス
Neville Marriner|Sir Neville Marriner|Marriner|マリナー
André Previn|Previn|プレヴィン
Pierre Boulez|Boulez|ブーレーズ
Nikolaus Harnoncourt|Harnoncourt|アーノンクール
John Eliot Gardiner|Sir John Eliot Gardiner|Gardiner|ガーディナー
Christopher Hogwood|Hogwood|ホグウッド
Roger Norrington|Sir Roger Norrington|Norrington|ノリントン
Trevor Pinnock|Pinnock|ピノック
Ton Koopman|Koopman|コープマン
Philippe Herreweghe|Herreweghe|ヘレヴェッヘ
Masaaki Suzuki|鈴木雅明
René Jacobs|ヤーコプス
Karl Richter|カール・リヒター|リヒター
Karl Münchinger|Münchinger|ミュンヒンガー
Herbert Blomstedt|Blomstedt|ブロムシュテット
Kurt Masur|Masur|マズア
Kurt Sanderling|Sanderling|ザンデルリング
Wolfgang Sawallisch|Sawallisch|サヴァリッシュ
Eliahu Inbal|Inbal|インバル
Klaus Tennstedt|Tennstedt|テンシュテット
Giuseppe Sinopoli|Sinopoli|シノーポリ
Charles Dutoit|Dutoit|デュトワ
Neeme Järvi|ネーメ・ヤルヴィ
Paavo Järvi|パーヴォ・ヤルヴィ
Mariss Jansons|Jansons|ヤンソンス
Valery Gergiev|Gergiev|ゲルギエフ
Simon Rattle|Sir Simon Rattle|Rattle|ラトル
Christian Thielemann|Thielemann|ティーレマン
Daniel Barenboim|Barenboim|バレンボイム
Vladimir Ashkenazy|Ashkenazy|アシュケナージ
James Levine|Levine|レヴァイン
Esa-Pekka Salonen|Salonen|サロネン
Michael Tilson Thomas|ティルソン・トーマス
Andris Nelsons|Nelsons|ネルソンス
Yannick Nézet-Séguin|Nézet-Séguin|ネゼ=セガン|ネゼ＝セガン
Gustavo Dudamel|Dudamel|ドゥダメル
Kirill Petrenko|キリル・ペトレンコ
Teodor Currentzis|Currentzis|クルレンツィス
Klaus Mäkelä|Mäkelä|マケラ
François-Xavier Roth|ロト
Iván Fischer|イヴァン・フィッシャー
Ádám Fischer|アダム・フィッシャー
Osmo Vänskä|Vänskä|ヴァンスカ
Manfred Honeck|Honeck|ホーネック
Franz Welser-Möst|Welser-Möst|ウェルザー=メスト|ウェルザー＝メスト
Antal Doráti|Antal Dorati|Dorati|ドラティ
Rudolf Kempe|Kempe|ケンペ
Thomas Beecham|Sir Thomas Beecham|Beecham|ビーチャム
John Barbirolli|Sir John Barbirolli|Barbirolli|バルビローリ
Adrian Boult|Sir Adrian Boult|Boult|ボールト
Leopold Stokowski|Stokowski|ストコフスキー
Willem Mengelberg|Mengelberg|メンゲルベルク
Eduard van Beinum|Beinum|ベイヌム
Václav Neumann|Neumann|ノイマン
Karel Ančerl|Ančerl|アンチェル
Václav Talich|Talich|ターリヒ
István Kertész|Kertész|ケルテス
Jean Martinon|Martinon|マルティノン
André Cluytens|Cluytens|クリュイタンス
Antonio Pappano|Sir Antonio Pappano|Pappano|パッパーノ
Takashi Asahina|朝比奈隆
Ken-Ichiro Kobayashi|小林研一郎
`);

export const ENSEMBLES = parse(`
Berliner Philharmoniker|Berlin Philharmonic Orchestra|Berlin Philharmonic|ベルリン・フィルハーモニー管弦楽団|ベルリン・フィル|ベルリンフィル
Wiener Philharmoniker|Vienna Philharmonic Orchestra|Vienna Philharmonic|ウィーン・フィルハーモニー管弦楽団|ウィーン・フィル|ウィーンフィル
Royal Concertgebouw Orchestra|Concertgebouw Orchestra|Concertgebouworkest|Concertgebouw|ロイヤル・コンセルトヘボウ管弦楽団|コンセルトヘボウ管弦楽団|コンセルトヘボウ
Symphonieorchester des Bayerischen Rundfunks|Bavarian Radio Symphony Orchestra|バイエルン放送交響楽団|バイエルン放送響
Staatskapelle Dresden|シュターツカペレ・ドレスデン|ドレスデン国立管弦楽団
Staatskapelle Berlin|シュターツカペレ・ベルリン
Gewandhausorchester|Gewandhausorchester Leipzig|Leipzig Gewandhaus Orchestra|ライプツィヒ・ゲヴァントハウス管弦楽団|ゲヴァントハウス管弦楽団|ゲヴァントハウス
Münchner Philharmoniker|Munich Philharmonic|ミュンヘン・フィルハーモニー管弦楽団|ミュンヘン・フィル
London Symphony Orchestra|ロンドン交響楽団
London Philharmonic Orchestra|ロンドン・フィルハーモニー管弦楽団|ロンドン・フィル
Philharmonia Orchestra|フィルハーモニア管弦楽団
Royal Philharmonic Orchestra|ロイヤル・フィルハーモニー管弦楽団|ロイヤル・フィル
Academy of St. Martin in the Fields|Academy of St Martin in the Fields|アカデミー室内管弦楽団
Chicago Symphony Orchestra|シカゴ交響楽団
Boston Symphony Orchestra|ボストン交響楽団
New York Philharmonic|ニューヨーク・フィルハーモニック|ニューヨーク・フィル
The Cleveland Orchestra|Cleveland Orchestra|クリーヴランド管弦楽団
The Philadelphia Orchestra|Philadelphia Orchestra|フィラデルフィア管弦楽団
Los Angeles Philharmonic|ロサンゼルス・フィルハーモニック|ロサンゼルス・フィル
Orchestre de Paris|パリ管弦楽団
Orchestre symphonique de Montréal|Montreal Symphony Orchestra|モントリオール交響楽団
Orchestre de la Suisse Romande|スイス・ロマンド管弦楽団
Leningrad Philharmonic Orchestra|レニングラード・フィルハーモニー管弦楽団|レニングラード・フィル
Czech Philharmonic|Czech Philharmonic Orchestra|チェコ・フィルハーモニー管弦楽団|チェコ・フィル
Budapest Festival Orchestra|ブダペスト祝祭管弦楽団
Bach Collegium Japan|バッハ・コレギウム・ジャパン
Saito Kinen Orchestra|サイトウ・キネン・オーケストラ
NHK Symphony Orchestra|NHK交響楽団|N響
Alban Berg Quartett|Alban Berg Quartet|アルバン・ベルク四重奏団
Amadeus Quartet|アマデウス弦楽四重奏団
Emerson String Quartet|エマーソン弦楽四重奏団
Beaux Arts Trio|ボザール・トリオ
MusicAeterna|ムジカエテルナ
The English Concert|イングリッシュ・コンサート
Concentus Musicus Wien|ウィーン・コンツェントゥス・ムジクス
`);

export const SOLOISTS = parse(`
Martha Argerich|Argerich|アルゲリッチ
Maurizio Pollini|Pollini|ポリーニ
Vladimir Horowitz|Horowitz|ホロヴィッツ
Arthur Rubinstein|Rubinstein|ルービンシュタイン
Sviatoslav Richter|スヴャトスラフ・リヒテル|リヒテル
Emil Gilels|Gilels|ギレリス
Glenn Gould|Gould|グレン・グールド|グールド
Alfred Brendel|Brendel|ブレンデル
Wilhelm Kempff|Kempff|ケンプ
Wilhelm Backhaus|Backhaus|バックハウス
Krystian Zimerman|Zimerman|ツィメルマン|ツィマーマン
András Schiff|Schiff|シフ
Murray Perahia|Perahia|ペライア
Mitsuko Uchida|内田光子
Maria João Pires|Pires|ピリス
Radu Lupu|Lupu|ルプー
Arturo Benedetti Michelangeli|Michelangeli|ミケランジェリ
Friedrich Gulda|Gulda|グルダ
Claudio Arrau|Arrau|アラウ
Evgeny Kissin|Kissin|キーシン
Daniil Trifonov|Trifonov|トリフォノフ
Lang Lang|ラン・ラン
Yuja Wang|ユジャ・ワン
Seong-Jin Cho|チョ・ソンジン
Víkingur Ólafsson|オラフソン
Hélène Grimaud|Grimaud|グリモー
Jascha Heifetz|Heifetz|ハイフェッツ
David Oistrakh|Oistrakh|オイストラフ
Nathan Milstein|Milstein|ミルシテイン
Yehudi Menuhin|Menuhin|メニューイン
Henryk Szeryng|Szeryng|シェリング
Arthur Grumiaux|Grumiaux|グリュミオー
Itzhak Perlman|Perlman|パールマン
Isaac Stern|アイザック・スターン
Anne-Sophie Mutter|Mutter|ムター
Gidon Kremer|Kremer|クレーメル
Hilary Hahn|ヒラリー・ハーン
Janine Jansen|ジャニーヌ・ヤンセン
Isabelle Faust|イザベル・ファウスト
Mstislav Rostropovich|Rostropovich|ロストロポーヴィチ
Pablo Casals|Casals|カザルス
Jacqueline du Pré|du Pré|デュ・プレ
Yo-Yo Ma|ヨーヨー・マ
Pierre Fournier|Fournier|フルニエ
Mischa Maisky|Maisky|マイスキー
Janos Starker|János Starker|シュタルケル
Dietrich Fischer-Dieskau|Fischer-Dieskau|フィッシャー=ディースカウ|フィッシャー＝ディースカウ
Maria Callas|Callas|マリア・カラス
Luciano Pavarotti|Pavarotti|パヴァロッティ
Plácido Domingo|Domingo|ドミンゴ
`);

// 作品の愛称 → 検索語。composer があれば、作曲家が未入力のときに補う。
const NICKNAMES = [
  ["運命", "Symphony No. 5", "Beethoven"], ["英雄", "Eroica"], ["田園", "Pastoral"],
  ["合唱付き", "Symphony No. 9", "Beethoven"], ["第九", "Symphony No. 9", "Beethoven"], ["超絶技巧練習曲", "Transcendental Études"],
  ["皇帝", "Emperor"], ["月光", "Moonlight"], ["悲愴ソナタ", "Pathétique Sonata"], ["悲愴", "Pathétique"], ["熱情", "Appassionata"],
  ["新世界より", "From the New World"], ["新世界", "From the New World"], ["未完成", "Unfinished"], ["ザ・グレート", "Symphony No. 9", "Schubert"],
  ["ジュピター", "Jupiter"], ["巨人", "Titan"], ["復活", "Resurrection"], ["大地の歌", "Das Lied von der Erde"],
  ["幻想交響曲", "Symphonie fantastique"], ["四季", "Four Seasons"], ["惑星", "The Planets"], ["展覧会の絵", "Pictures at an Exhibition"],
  ["春の祭典", "The Rite of Spring"], ["火の鳥", "The Firebird"], ["ペトルーシュカ", "Petrushka"], ["ボレロ", "Boléro"], ["海", "La mer"],
  ["ゴルトベルク変奏曲", "Goldberg Variations"], ["平均律クラヴィーア曲集", "Well-Tempered Clavier"], ["ブランデンブルク協奏曲", "Brandenburg Concerto"],
  ["マタイ受難曲", "St. Matthew Passion"], ["ヨハネ受難曲", "St. John Passion"], ["ロ短調ミサ", "Mass in B Minor"], ["管弦楽組曲", "Orchestral Suite"],
  ["白鳥の湖", "Swan Lake"], ["くるみ割り人形", "The Nutcracker"], ["眠れる森の美女", "The Sleeping Beauty"],
  ["フィガロの結婚", "Le nozze di Figaro"], ["魔笛", "Die Zauberflöte"], ["ドン・ジョヴァンニ", "Don Giovanni"], ["椿姫", "La traviata"], ["蝶々夫人", "Madama Butterfly"],
  ["ニーベルングの指環", "Der Ring des Nibelungen"], ["トリスタンとイゾルデ", "Tristan und Isolde"], ["カルメン", "Carmen"], ["トスカ", "Tosca"], ["ボエーム", "La bohème"],
  ["ツァラトゥストラはかく語りき", "Also sprach Zarathustra"], ["アルプス交響曲", "Eine Alpensinfonie"], ["英雄の生涯", "Ein Heldenleben"],
  ["わが祖国", "Má vlast"], ["モルダウ", "Moldau"], ["シェエラザード", "Scheherazade"], ["フィンランディア", "Finlandia"], ["ペール・ギュント", "Peer Gynt"],
  ["冬の旅", "Winterreise"], ["ます", "Trout"], ["死と乙女", "Death and the Maiden"], ["革命", "Revolutionary"], ["威風堂々", "Pomp and Circumstance"], ["エニグマ変奏曲", "Enigma Variations"],
  ["カルミナ・ブラーナ", "Carmina Burana"], ["動物の謝肉祭", "Le carnaval des animaux"], ["ダフニスとクロエ", "Daphnis et Chloé"],
];

const TERMS = [
  ["ヴァイオリン協奏曲", "Violin Concerto"], ["バイオリン協奏曲", "Violin Concerto"], ["ピアノ協奏曲", "Piano Concerto"], ["チェロ協奏曲", "Cello Concerto"],
  ["クラリネット協奏曲", "Clarinet Concerto"], ["フルート協奏曲", "Flute Concerto"], ["ホルン協奏曲", "Horn Concerto"],
  ["ヴァイオリンソナタ", "Violin Sonata"], ["ヴァイオリン・ソナタ", "Violin Sonata"], ["ピアノソナタ", "Piano Sonata"], ["ピアノ・ソナタ", "Piano Sonata"],
  ["チェロソナタ", "Cello Sonata"], ["チェロ・ソナタ", "Cello Sonata"], ["無伴奏チェロ組曲", "Cello Suite"], ["無伴奏ヴァイオリン", "Solo Violin"],
  ["弦楽四重奏曲", "String Quartet"], ["弦楽五重奏曲", "String Quintet"], ["弦楽六重奏曲", "String Sextet"], ["ピアノ三重奏曲", "Piano Trio"], ["ピアノ四重奏曲", "Piano Quartet"], ["ピアノ五重奏曲", "Piano Quintet"], ["クラリネット五重奏曲", "Clarinet Quintet"],
  ["弦楽セレナーデ", "Serenade for Strings"], ["セレナーデ", "Serenade"], ["交響詩", "Symphonic Poem"], ["交響曲", "Symphony"], ["協奏曲", "Concerto"],
  ["序曲", "Overture"], ["前奏曲", "Prelude"], ["練習曲", "Étude"], ["夜想曲", "Nocturne"], ["ノクターン", "Nocturne"], ["バラード", "Ballade"], ["ワルツ", "Waltz"], ["円舞曲", "Waltz"],
  ["ポロネーズ", "Polonaise"], ["マズルカ", "Mazurka"], ["即興曲", "Impromptu"], ["変奏曲", "Variations"], ["組曲", "Suite"], ["レクイエム", "Requiem"], ["ミサ曲", "Mass"], ["ミサ", "Mass"], ["カンタータ", "Cantata"], ["ソナタ", "Sonata"],
];
const KEYS = { ハ: "C", ニ: "D", ホ: "E", ヘ: "F", ト: "G", イ: "A", ロ: "B" };

const half = (s) => s.replace(/[０-９Ａ-Ｚａ-ｚ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/　/g, " ");
const isJa = (s) => /[぀-ヿ㐀-鿿]/.test(s);

// 作曲家と個人名は姓だけのほうがSpotifyで見つかりやすい。別表記に短い欧文があればそれを使う。
function searchName(list, main, alt) {
  if (list === ENSEMBLES) return main;
  return alt.find((a) => !isJa(a) && !/[.]/.test(a) && main.includes(a) && !a.startsWith("Sir ")) || main;
}

// 日本語 → 欧文の対応表。長い語から順に調べるので「ゴルトベルク」の中の「ベルク」などを誤って拾わない。
const JA = new Map([
  ...TERMS.map(([ja, en]) => [ja, { en }]),
  ...NICKNAMES.map(([ja, en, by]) => [ja, { en, by }]),
  ...[SOLOISTS, ENSEMBLES, CONDUCTORS, COMPOSERS].flatMap((list) => list.flatMap(([main, ...alt]) => alt.filter(isJa).map((ja) => [ja, { en: searchName(list, main, alt) }]))),
]);
// ほかの語の一部になりやすい短い語は、前後に日本語が続かないときだけ置き換える
const SHORT = new Set(["海", "ます", "セル", "リスト", "ロト", "ラロ", "シフ", "ラベル", "ミサ", "ソル", "タリス", "バード", "イザイ", "ワイル", "リュリ", "ノーノ", "ダンディ", "ビクトリア", "ビーバー"]);
const JA_CHAR = "[ぁ-のは-ゖァ-ヺー一-鿿]";
const JA_RE = new RegExp([...JA.keys()].sort((a, b) => b.length - a.length)
  .map((k) => (SHORT.has(k) ? `(?<!${JA_CHAR})${k}(?!${JA_CHAR})` : k)).join("|"), "g");

// 日本語まじりの検索語を欧文に直す。戻り値の composer は「運命」などの愛称から分かった作曲家。
export function translate(text) {
  let s = half(text || "").replace(/[“”"「」『』]/g, " ");
  let composer = "";
  if (isJa(s)) {
    s = s.replace(/(変|嬰)?([ハニホヘトイロ])(長|短)調/g, (all, acc, k, m) => (s.includes(all + "ミサ") ? all :
      ` ${KEYS[k]}${acc === "変" ? "-Flat" : acc === "嬰" ? "-Sharp" : ""} ${m === "長" ? "Major" : "Minor"} `));
    s = s.replace(JA_RE, (ja) => { const { en, by } = JA.get(ja); composer ||= by || ""; return ` ${en} `; });
    s = s.replace(/作品\s*(\d+)/g, " Op. $1 ").replace(/第?\s*(\d+)\s*番/g, " No. $1 ").replace(/[・、]|の(?=\s|$)/g, " ");
  }
  return { text: s.replace(/\s+/g, " ").trim(), composer };
}

export const fold = (s) =>
  (s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/ł/g, "l").replace(/ø/g, "o").replace(/ß/g, "ss").replace(/[“”"'’‘]/g, "").replace(/\s+/g, " ").trim();

const index = (list) => new Map(list.flatMap((names) => names.filter((n) => !isJa(n)).map((n) => [fold(n), names])));
const composerIndex = index(COMPOSERS);
const conductorIndex = index(CONDUCTORS);
const ensembleIndex = index(ENSEMBLES);
const soloistIndex = index(SOLOISTS);

export const findComposer = (name) => {
  const hit = composerIndex.get(fold(name));
  return hit ? hit[0] : null;
};
export const isConductor = (name) => conductorIndex.has(fold(name));
export const isSoloist = (name) => soloistIndex.has(fold(name));
export const canonicalEnsemble = (name) => (ensembleIndex.get(fold(name)) || [name])[0];
// 同一人物・同一団体の判定に使うキー
export const personKey = (name) => {
  const f = fold(name);
  const hit = conductorIndex.get(f) || soloistIndex.get(f) || ensembleIndex.get(f) || composerIndex.get(f);
  return hit ? fold(hit[0]) : f.replace(/^(sir|dame) /, "").replace(/^the /, "");
};
// その語が指しうる欧文表記すべて（例: Berlin Philharmonic → Berliner Philharmoniker なども含む）
export const variants = (term) => {
  const f = fold(term);
  const hit = ensembleIndex.get(f) || conductorIndex.get(f) || soloistIndex.get(f) || composerIndex.get(f);
  return hit ? hit.filter((n) => !isJa(n)).map(fold) : [f];
};
export const composerJa = (name) => {
  const hit = composerIndex.get(fold(name));
  const ja = hit ? hit.filter(isJa) : [];
  // 姓だけの表記があればそれを使う
  return ja.find((n) => !/[・.]/.test(n)) || ja[0] || "";
};

// 自由入力の中から、作曲家と演奏者の名前を取り出す。残りは作品名などの語として返す。
const NAMES = [[COMPOSERS, "composer"], [CONDUCTORS, "performer"], [ENSEMBLES, "performer"], [SOLOISTS, "performer"]]
  .flatMap(([list, type]) => list.flatMap((ns) => ns.filter((n) => !isJa(n)).map((n) => ({ words: fold(n).split(" "), type }))))
  .sort((a, b) => b.words.length - a.words.length);
export function extractNames(text) {
  const src = text.split(/\s+/).filter(Boolean);
  const cmp = src.map((w) => fold(w).replace(/^[,;]+|[,;]+$/g, ""));
  const out = { composer: "", performers: [], rest: [] };
  for (let i = 0; i < src.length;) {
    const hit = NAMES.find((n) => (n.type !== "composer" || !out.composer) && n.words.every((w, j) => cmp[i + j] === w));
    if (!hit) { out.rest.push(src[i++]); continue; }
    const name = src.slice(i, i + hit.words.length).join(" ").replace(/[,;]+$/, "");
    if (hit.type === "composer") out.composer = name;
    else out.performers.push(name);
    i += hit.words.length;
  }
  return { ...out, rest: out.rest.join(" ") };
}

const CHOIR = /\b(choir|chor|chorus|choeur|coro|singers|singverein|singakademie|rundfunkchor|kammerchor|domspatzen|vocal ensemble|chorale)\b|chor\b/i;
const ENSEMBLE = /orchest|orkest|philharmon|symphoni(ker|ke|eorch)|sinfoni|staatskapelle|kapelle|camerata|academy|akademie|consort|concert(us|o|gebouw)?\b|ensemble|quartet|quartett|quatuor|quintet|trio\b|solisten|soloists|virtuosi|musici|musica|players|kammer|chamber|collegium|filarmonica|orquesta|symphony|band\b|les arts florissants|les siecles|il giardino/i;

export function ensembleKind(name) {
  const f = fold(name);
  if (ensembleIndex.has(f)) return "ensemble";
  if (CHOIR.test(f)) return "choir";
  return ENSEMBLE.test(f) ? "ensemble" : null;
}
