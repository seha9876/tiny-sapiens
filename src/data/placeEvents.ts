import type { EventChoice, EventCondition, EventDef, EventOutcome, EventEffect, LogTone, RegionId } from '../core/types';

// 土地ごとのできごと（11 件）と、勝ったあとの物語だけのできごと（6 件）。SPEC §8.1。

const out = (tone: LogTone, text: string, effects: EventEffect[] = [], chance?: number): EventOutcome =>
  chance === undefined ? { text, tone, effects } : { chance, text, tone, effects };
const choice = (label: string, hint: string, outcomes: EventOutcome[], requires?: EventChoice['requires']): EventChoice =>
  requires ? { label, hint, requires, outcomes } : { label, hint, outcomes };
const story = (id: string, title: string, weight: number, condition: EventCondition, text: string, choices: EventChoice[]): EventDef =>
  ({ id, title, weight, condition, text, outcomes: [], choices });
const at = (region: RegionId, rest: EventCondition = {}): EventCondition => ({ region, ...rest });

export const PLACE_EVENTS: EventDef[] = [
  story('place_forest', '倒れた大木', 9, at('riverside_forest'), '大きな古木が倒れて、川に橋をかけている。むこう岸は、まだ誰も見ていない。', [
    choice('渡ってみる', '木の実か、向こうの土地の手がかり。落ちるかも', [
      out('good', 'むこう岸には、手つかずの実りが広がっていた！', [{ type: 'food', amount: 14 }, { type: 'scout', amount: 12 }], 0.75),
      out('bad', 'つるりとすべって、川へ落ちてしまった。', [{ type: 'injure', count: 1 }]),
    ]),
    choice('枝を切り出す', '道具がふえる', [out('good', 'かたい枝がたくさんとれた。よい柄になりそうだ。', [{ type: 'tools', amount: 2 }])]),
  ]),
  story('place_foothills', '黒く光る岩', 9, at('rocky_foothills'), '崖の上のほうに、黒くつやつや光る岩が見える。割れば、すごい刃になりそうだ。', [
    choice('崖をのぼる', '道具と知恵。ケガの危険あり', [
      out('good', 'かかえるほどの黒い石を持ち帰った。指が切れそうにするどい！', [{ type: 'tools', amount: 5 }, { type: 'wisdom', amount: 3 }], 0.65),
      out('bad', '足もとの岩がくずれた。石は少しだけとれた。', [{ type: 'injure', count: 1 }, { type: 'tools', amount: 1 }]),
    ]),
    choice('落ちているかけらを拾う', '道具が少しふえる', [out('good', 'ふもとに落ちていたかけらでも、じゅうぶん使えた。', [{ type: 'tools', amount: 1 }])]),
  ]),
  story('place_grassland', '草原の火', 9, at('grassland', { seasons: ['summer', 'autumn'] }), 'かわいた草に火がついて、風にのって広がっていく。獣たちが、いっせいに逃げてくる！', [
    choice('逃げてくる獣を待ちぶせる', '大きな獲物。ケガの危険あり', [
      out('good', '煙にまかれた獣を、つぎつぎにしとめた！', [{ type: 'food', amount: 26 }, { type: 'material', id: 'hide', amount: 3 }], 0.6),
      out('bad', '獣の群れに押され、火の粉もあびてしまった。', [{ type: 'injure', count: 2 }, { type: 'food', amount: 6 }]),
    ]),
    choice('草を刈って火を止める', '土地を守る。みんな少し疲れる', [out('good', '力を合わせて、火の道を断った。焼けあとから、やがて新しい草がのびた。', [{ type: 'healthAll', amount: -3 }, { type: 'abundance', amount: 0.15 }])]),
  ]),
  story('place_lakeside', '湖にうつる月', 9, at('lakeside'), '風のない夜。湖に、もうひとつの月が浮かんでいる。子どもが「とってくる！」と言いだした。', [
    choice('いっしょに舟をうかべる', '丸太と道具 1。心がなごむ', [out('good', '月はとれなかったけれど、丸太が人を乗せて浮くことがわかった！', [{ type: 'tools', amount: -1 }, { type: 'wisdom', amount: 6 }, { type: 'healthAll', amount: 3 }])], { tools: 1 }),
    choice('岸から、みんなでながめる', '元気になる', [out('good', '静かな夜だった。みんな、よく眠れた。', [{ type: 'healthAll', amount: 5 }])]),
  ]),
  story('place_valley', 'こだまの谷', 9, at('quiet_valley'), '「おーい」と呼ぶと、谷のむこうから「おーい」と返ってくる。あれは誰の声だろう？', [
    choice('声の主をさがしに行く', '知恵か、思わぬ出会い', [
      out('good', '岩かげに、ひとりぼっちの旅人がいた。声をまねて、遊んでいたらしい。', [{ type: 'join', count: 1 }], 0.3),
      out('event', '声の主はいなかった。でも、声がはね返る場所を見つけた。', [{ type: 'wisdom', amount: 4 }]),
    ]),
    choice('みんなで歌ってみる', '元気になる', [out('good', '谷じゅうが歌いだしたようだった。笑い声まで、こだました。', [{ type: 'healthAll', amount: 5 }])]),
  ]),
  story('place_cave', '潮のひいた朝', 9, at('sea_cave'), '海が、見たこともないほど遠くまでひいている。岩のあいだで、貝や魚がはねている。', [
    choice('できるだけ拾う', 'たくさんの食べもの。潮がもどるかも', [
      out('good', 'かかえきれないほどの貝と魚！ 洞窟じゅうに、よいにおいが広がった。', [{ type: 'food', amount: 24 }], 0.65),
      out('bad', '夢中で拾っていたら、波が一気にもどってきた！', [{ type: 'food', amount: 8 }, { type: 'injure', count: 1 }]),
    ]),
    choice('近いところだけ拾う', '安全に少し', [out('good', '波を気にしながら、手ごろな貝を集めた。', [{ type: 'food', amount: 10 }])]),
  ]),
  story('place_highland', '雲の上の朝', 9, at('highland_woods'), '目をさますと、足もとに雲の海が広がっていた。遠くの山なみまで、くっきり見える。', [
    choice('いちばん高い木にのぼる', '遠くの土地がわかる。落ちるかも', [
      out('good', '川のすじ、けむる森、光る水面。行ってみたい場所が、いくつも見えた。', [{ type: 'scout', amount: 30 }, { type: 'wisdom', amount: 2 }], 0.8),
      out('bad', '枝が折れて落ちてしまった。けしきは、しっかり目に焼きついている。', [{ type: 'scout', amount: 15 }, { type: 'injure', count: 1 }]),
    ]),
    choice('朝ごはんにする', '元気になる', [out('good', 'こんなけしきの中で食べると、いつもの木の実もごちそうだ。', [{ type: 'healthAll', amount: 4 }])]),
  ]),
  story('place_wetland', '沼のあわ', 9, at('wetland'), '沼の底から、ぽこぽこと、あわがのぼってくる。何かが沈んでいるようだ。', [
    choice('棒でさぐる', '道具 1 を使う。骨や知恵', [
      out('good', '出てきたのは、大昔の獣の骨！ 泥の中で、少しもくさっていない。', [{ type: 'tools', amount: -1 }, { type: 'material', id: 'bone', amount: 5 }, { type: 'wisdom', amount: 2 }], 0.6),
      out('info', '棒をとられてしまった。あわは、まだぽこぽこ言っている。', [{ type: 'tools', amount: -1 }]),
    ], { tools: 1 }),
    choice('まわりの草をつむ', '薬草が手に入る', [out('good', 'ぬれた土に、よい薬草がたくさん生えていた。', [{ type: 'material', id: 'herb', amount: 4 }])]),
  ]),
  story('place_red', '赤い土', 9, at('red_rocks'), '雨あがりの岩場から、血のように赤い水が流れている。手につけると、なかなか落ちない。', [
    choice('体にぬって踊る', '元気と知恵', [out('good', '赤い模様をつけて踊ると、不思議と力がわいてきた。', [{ type: 'healthAll', amount: 4 }, { type: 'wisdom', amount: 3 }])]),
    choice('岩に手形をのこす', '知恵がたまる', [out('good', '「わたしたちは、ここにいた」。ならんだ手形を、みんなで長いこと見ていた。', [{ type: 'wisdom', amount: 6 }])]),
  ]),
  story('place_nuts', 'リスのかくし場所', 9, at('nut_hill', { seasons: ['autumn', 'winter'] }), '木のうろに、木の実がぎっしりつまっている。リスが、枝の上からじっとこちらを見ている。', [
    choice('ぜんぶもらう', '食料は多い。丘の実りが少しへる', [out('good', 'うろをからっぽにした。リスの声が、いつまでも聞こえていた。', [{ type: 'food', amount: 20 }, { type: 'abundance', amount: -0.1 }])]),
    choice('半分のこしておく', '食料と、丘の実り', [out('good', '半分だけもらった。忘れられた実は、春になれば芽を出すだろう。', [{ type: 'food', amount: 9 }, { type: 'abundance', amount: 0.05 }])]),
  ]),
  story('place_frozen', '氷の中の巨獣', 9, at('frozen_plain'), '氷の壁の中に、大きなマンモスが、立ったままの姿で眠っている。', [
    choice('氷を割って掘り出す', '道具 2 と体力を使う。肉・毛皮・骨', [
      out('good', '凍った肉は、おどろくほど新しかった！ 毛皮も骨も、みごとなものだ。', [{ type: 'tools', amount: -2 }, { type: 'healthAll', amount: -3 }, { type: 'food', amount: 25 }, { type: 'material', id: 'hide', amount: 3 }, { type: 'material', id: 'bone', amount: 3 }], 0.7),
      out('bad', '氷がくずれて、下じきになりかけた。骨だけを持って逃げた。', [{ type: 'tools', amount: -2 }, { type: 'injure', count: 1 }, { type: 'material', id: 'bone', amount: 3 }]),
    ], { tools: 2 }),
    choice('手を合わせて、立ち去る', '知恵がたまる', [out('good', '「どれほど昔から、ここにいたのだろう」。その夜は、火のそばで長い話になった。', [{ type: 'wisdom', amount: 5 }])]),
  ]),

  // ---------- 勝ったあとの物語（SPEC §25） ----------
  story('era_pilgrims', 'うわさを聞いて', 9, { epilogue: true }, '「新しい時代をひらいた部族がいる」。うわさを聞いた人たちが、遠くからたずねてきた。', [
    choice('仲間に迎える', '食料 30 が必要。3 人ふえる', [out('good', '見なれない髪かざりの人たちが、輪に加わった。', [{ type: 'food', amount: -30 }, { type: 'join', count: 3 }])], { food: 30 }),
    choice('知恵をわけあって別れる', '知恵がたまる', [out('good', 'たがいの工夫を教えあった。彼らは、ふるさとへ帰っていった。', [{ type: 'wisdom', amount: 10 }])]),
  ]),
  story('era_glacier', '近づく氷', 9, { epilogue: true, minYearsSinceWin: 2 }, '北の氷が、去年より近くまで来ている。夜になると、きしむ音が聞こえる。', [
    choice('みんなで石垣をつくる', '疲れる。道具 3 が必要', [out('good', '風をふせぐ、長い石垣ができた。土も、少しあたたかい。', [{ type: 'tools', amount: -3 }, { type: 'healthAll', amount: -4 }, { type: 'abundance', amount: 0.25 }])], { tools: 3 }),
    choice('長老の話を聞く', '知恵がたまる。土地の実りはへる', [out('info', '「氷は来て、また帰る。わしのじいさまの、そのまたじいさまが言うておった」', [{ type: 'wisdom', amount: 6 }, { type: 'abundance', amount: -0.1 }])]),
  ]),
  story('era_dispute', '畑のさかいめ', 8, { epilogue: true, minPopulation: 12 }, '「ここからは、うちの場所だ」「いや、うちだ」。人がふえて、はじめての言い争いが起きた。', [
    choice('さかいに石を置く', '知恵がたまる。少し気まずい', [out('event', '石をならべて、決まりをつくった。静かになったが、笑い声もへった。', [{ type: 'wisdom', amount: 9 }, { type: 'healthAll', amount: -3 }])]),
    choice('ぜんぶ、みんなのものにする', '元気になる。食料が少しへる', [out('good', '宴をひらいて、仲なおりした。蓄えは少しへったけれど、まあいい。', [{ type: 'foodPercent', percent: -8 }, { type: 'healthAll', amount: 7 }])]),
  ]),
  story('era_mice', '倉のネズミ', 8, { epilogue: true, seasons: ['autumn', 'winter'] }, '蓄えの山が、どうも前より小さい。よく見ると、小さな歯のあとがいっぱいだ。', [
    choice('夜どおし見張る', 'みんな疲れるが、蓄えは守れる', [out('info', '寝不足だが、ネズミは来なくなった。', [{ type: 'healthAll', amount: -5 }])]),
    choice('ヤマネコをさそいこむ', '食べものでつる。うまくいくかも', [
      out('good', 'ヤマネコが住みついた！ ネズミは消え、子どもたちは大よろこびだ。', [{ type: 'foodPercent', percent: -3 }, { type: 'healthAll', amount: 4 }], 0.6),
      out('bad', 'ヤマネコは魚だけ食べて帰った。ネズミは太った。', [{ type: 'foodPercent', percent: -12 }]),
    ]),
  ]),
  story('era_song', 'はじまりの歌', 8, { epilogue: true, hasChild: true }, '子どもたちが、部族のはじまりを歌にして遊んでいる。ところどころ、まちがっている。', [
    choice('ほんとうの話を教える', '知恵がたまる', [out('good', '長い冬のこと、去っていった人のこと。子どもたちは、目をまるくして聞いていた。', [{ type: 'wisdom', amount: 8 }])]),
    choice('いっしょに歌う', '元気になる', [out('good', '歌の中のご先祖は、マンモスを片手で投げとばしていた。それも、いい。', [{ type: 'healthAll', amount: 7 }])]),
  ]),
  story('era_split', '旅立ちたい若者たち', 8, { epilogue: true, minPopulation: 20 }, '「あたたかい土地をさがしに行きたい」。若者たちが、荷物をまとめて長の前に立った。', [
    choice('蓄えを持たせて送りだす', '食料 20 が必要。知らせが届くかも', [out('good', 'しばらくして、南の土地の絵が届いた。「みんな元気だ」というしるしだ。', [{ type: 'food', amount: -20 }, { type: 'scout', amount: 60 }, { type: 'wisdom', amount: 6 }])], { food: 20 }),
    choice('ここにいてくれと頼む', '若者たちの力で仕事が進む', [out('info', '若者たちはうなずいた。その目は、まだ遠くを見ている。', [{ type: 'tools', amount: 3 }, { type: 'healthAll', amount: -2 }])]),
  ]),
];
