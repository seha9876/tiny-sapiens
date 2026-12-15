import type { EventDef } from '../core/types';

export const EVENTS: EventDef[] = [
  {
    id: 'bumper_crop', title: '豊作', weight: 10,
    condition: { seasons: ['spring', 'summer', 'autumn'] },
    outcomes: [{ text: '木の実がたわわに実っていた！みんなで拾い集めた。', tone: 'good', effects: [{ type: 'food', amount: 15 }, { type: 'abundance', amount: 0.1 }] }],
  },
  {
    id: 'beast_attack', title: '獣の襲来', weight: 8, bad: true, condition: { minPopulation: 3 },
    text: '大きな獣が、野営地に近づいてきた！どうする？',
    outcomes: [],
    choices: [
      {
        label: '立ち向かう', hint: '狩人が多いほど有利',
        outcomes: [
          { when: { assigned: { command: 'hunt', min: 2 } }, text: '狩人たちが獣を追い払った。お礼に肉が手に入った！', tone: 'good', effects: [{ type: 'food', amount: 8 }] },
          { chance: 0.5, text: 'なんとか追い払えた。逃げた獣の落とし物をひろった。', tone: 'good', effects: [{ type: 'food', amount: 5 }] },
          { text: '獣に押されて、ケガ人が出てしまった。', tone: 'bad', effects: [{ type: 'injure', count: 2 }] },
        ],
      },
      {
        label: 'みんなで逃げる', hint: '食料をおいていく',
        outcomes: [{ text: '蓄えをおいて逃げた。獣は食料をあさって去っていった。', tone: 'bad', effects: [{ type: 'foodPercent', percent: -15 }] }],
      },
    ],
  },
  {
    id: 'plague', title: '流行り病', weight: 5, bad: true, condition: { minWeek: 24, minPopulation: 3 },
    outcomes: [
      { when: { hasInvention: 'fire' }, text: '病がはやったけれど、火のおかげで軽くすんだ。', tone: 'bad', effects: [{ type: 'healthAll', amount: -5 }] },
      { text: '病がはやって、みんなの具合が悪くなった…。', tone: 'bad', effects: [{ type: 'healthAll', amount: -12 }] },
    ],
  },
  {
    id: 'strange_stone', title: '不思議な石', weight: 6,
    outcomes: [{ text: '光る不思議な石を見つけた。みんなで眺めて、いろいろ思いついた。', tone: 'event', effects: [{ type: 'wisdom', amount: 3 }] }],
  },
  {
    id: 'wanderer', title: '迷い人', weight: 5, condition: { minPopulation: 2 },
    text: '道に迷った旅人が、野営地の前でうずくまっている。',
    outcomes: [],
    choices: [
      {
        label: '迎え入れる', hint: '食料 10 が必要', requires: { food: 10 },
        outcomes: [{ text: '旅人にあたたかい食事をふるまった。そのまま仲間になった。', tone: 'good', effects: [{ type: 'food', amount: -10 }, { type: 'join', count: 1 }] }],
      },
      {
        label: '断る',
        outcomes: [{ text: '旅人は何度も頭を下げて、去っていった。', tone: 'info', effects: [] }],
      },
    ],
  },
  {
    id: 'flood', title: '川の氾濫', weight: 5, bad: true, condition: { seasons: ['spring', 'summer'] },
    text: '大雨で川がふくれあがって、野営地に水が迫ってきた！',
    outcomes: [],
    choices: [
      {
        label: '蓄えを運び出す', hint: 'ケガ人が出るかもしれない',
        outcomes: [
          { chance: 0.7, text: '総出で運び出した。少しぬれたけれど、ほとんど無事だった。', tone: 'bad', effects: [{ type: 'foodPercent', percent: -10 }, { type: 'abundance', amount: -0.1 }] },
          { text: '足をとられて転んだ人がいた。蓄えも少し流されてしまった。', tone: 'bad', effects: [{ type: 'foodPercent', percent: -10 }, { type: 'injure', count: 1 }, { type: 'abundance', amount: -0.1 }] },
        ],
      },
      {
        label: '高台へ逃げる', hint: '蓄えをおいていく',
        outcomes: [{ text: '全員で高台へ逃げた。蓄えの多くが流されてしまった…。', tone: 'bad', effects: [{ type: 'foodPercent', percent: -25 }, { type: 'abundance', amount: -0.1 }] }],
      },
    ],
  },
  {
    id: 'herd', title: '獣の群れ', weight: 8, condition: { seasons: ['autumn'] },
    text: '遠くの草原を、獣の大きな群れが通っていく。',
    outcomes: [],
    choices: [
      {
        label: '総出で追う', hint: '狩人が多いほど当たりやすい。はずれるとケガ人が出る',
        outcomes: [
          { when: { assigned: { command: 'hunt', min: 2 } }, chance: 0.8, text: '狩人たちが息を合わせて、大物をしとめた！', tone: 'good', effects: [{ type: 'food', amount: 25 }] },
          { when: { assigned: { command: 'hunt', min: 2 } }, text: '追いかけたけれど、逃げられた。転んでケガをした人がいる。', tone: 'bad', effects: [{ type: 'injure', count: 1 }] },
          { chance: 0.5, text: '人手は少なかったけれど、運よく大物をしとめた！', tone: 'good', effects: [{ type: 'food', amount: 25 }] },
          { text: '追いかけたけれど、逃げられた。転んでケガをした人がいる。', tone: 'bad', effects: [{ type: 'injure', count: 1 }] },
        ],
      },
      {
        label: '見送る',
        outcomes: [{ text: '群れが遠ざかるのを、みんなでながめていた。', tone: 'info', effects: [] }],
      },
    ],
  },
  {
    id: 'tool_break', title: '道具の破損', weight: 6, bad: true, condition: { minTools: 1 },
    outcomes: [{ text: '使っていた道具が割れてしまった。', tone: 'bad', effects: [{ type: 'tools', amount: -1 }] }],
  },
  {
    id: 'ember', title: '雷の火種', weight: 4, condition: { lacksInvention: 'fire' },
    text: '雷が木に落ちて、赤い火が燃えている。ふしぎな光に、みんな見入っている。',
    outcomes: [],
    choices: [
      {
        label: '火を持ち帰る', hint: 'ケガをするかもしれない',
        outcomes: [
          { chance: 0.6, text: '燃える枝を慎重に持ち帰った。火のあつかいが、少しわかってきた！', tone: 'good', effects: [{ type: 'wisdom', amount: 8 }] },
          { text: '火の粉がはねて、ケガ人が出てしまった。それでも、火のことがわかってきた。', tone: 'bad', effects: [{ type: 'wisdom', amount: 3 }, { type: 'injure', count: 1 }] },
        ],
      },
      {
        label: '遠くから眺める',
        outcomes: [{ text: '遠くから、燃える木をじっと観察した。', tone: 'event', effects: [{ type: 'wisdom', amount: 3 }] }],
      },
    ],
  },
  {
    id: 'bitter_night', title: '極寒の夜', weight: 10, bad: true, condition: { seasons: ['winter'] },
    outcomes: [
      { when: { hasInvention: 'fur_clothes' }, text: '凍える夜だったけれど、毛皮の服のおかげでへっちゃらだった。', tone: 'info', effects: [] },
      { text: '凍えるような夜で、みんなの体力が削られた…。', tone: 'bad', effects: [{ type: 'healthAll', amount: -10 }] },
    ],
  },
  {
    id: 'elder_tale', title: '長老の語り', weight: 8, condition: { hasElder: true },
    outcomes: [{ text: '長老が昔の話を聞かせてくれた。たくさんのことを学んだ。', tone: 'good', effects: [{ type: 'wisdom', amount: 2 }] }],
  },
  {
    id: 'injured_traveler', title: '傷ついた旅人', weight: 4, condition: { minWeek: 6 },
    text: '傷ついた旅人が、野営地のそばでたおれている。',
    outcomes: [],
    choices: [
      {
        label: '手当てする', hint: '食料 8 が必要', requires: { food: 8 },
        outcomes: [
          { chance: 0.6, text: '手当てをすると、旅人は元気になった。お礼に、旅の話を教えてくれて、そのまま仲間になった。', tone: 'good', effects: [{ type: 'food', amount: -8 }, { type: 'wisdom', amount: 2 }, { type: 'join', count: 1 }] },
          { text: '手当てをすると、旅人は元気になった。お礼に、遠い土地の話を教えてくれて、去っていった。', tone: 'good', effects: [{ type: 'food', amount: -8 }, { type: 'wisdom', amount: 3 }] },
        ],
      },
      {
        label: 'そっとしておく',
        outcomes: [{ text: '旅人は、朝には姿を消していた。', tone: 'info', effects: [] }],
      },
    ],
  },
  {
    id: 'cave_noise', title: '洞窟の物音', weight: 5,
    text: '近くの洞窟から、なにかの物音が聞こえてくる。',
    outcomes: [],
    choices: [
      {
        label: '見に行く', hint: 'ケガをするかもしれない',
        outcomes: [
          { chance: 0.5, text: '洞窟の奥で、古い道具と不思議な絵を見つけた！', tone: 'good', effects: [{ type: 'wisdom', amount: 5 }, { type: 'tools', amount: 1 }] },
          { chance: 0.6, text: '洞窟には、だれかがためておいた食べ物があった。ありがたくいただいた。', tone: 'good', effects: [{ type: 'food', amount: 10 }] },
          { text: '暗がりから獣が飛び出してきた！ケガ人が出てしまった。', tone: 'bad', effects: [{ type: 'injure', count: 1 }] },
        ],
      },
      {
        label: '近づかない',
        outcomes: [{ text: '物音はやがて聞こえなくなった。なんだったのだろう。', tone: 'info', effects: [] }],
      },
    ],
  },
  {
    id: 'strange_fruit', title: '見知らぬ実', weight: 5, condition: { seasons: ['spring', 'summer', 'autumn'] },
    text: 'いままで見たことのない、赤い実がなっている。食べられるのだろうか。',
    outcomes: [],
    choices: [
      {
        label: '食べてみる', hint: 'おなかをこわすかもしれない',
        outcomes: [
          { chance: 0.55, text: 'あまくて、おいしい実だった！あたりに生えている分を集めてきた。', tone: 'good', effects: [{ type: 'food', amount: 12 }, { type: 'abundance', amount: 0.05 }] },
          { text: '食べたら、おなかをこわしてしまった…。', tone: 'bad', effects: [{ type: 'healthAll', amount: -8 }] },
        ],
      },
      {
        label: '長老に聞く', hint: '老人がいれば',
        outcomes: [
          { when: { hasElder: true }, text: '長老が「これは食べられる」と教えてくれた。安心して集めた。', tone: 'good', effects: [{ type: 'food', amount: 6 }] },
          { text: '聞ける人がいなくて、けっきょくわからなかった。', tone: 'info', effects: [] },
        ],
      },
      {
        label: '捨てる',
        outcomes: [{ text: 'あぶないものには近づかない。実はそのままにした。', tone: 'info', effects: [] }],
      },
    ],
  },
  {
    id: 'wolf_pup', title: 'オオカミの子', weight: 4, condition: { minWeek: 24, lacksFlag: 'wolf_pup' },
    text: '親とはぐれたオオカミの子が、野営地のそばでふるえている。',
    outcomes: [],
    choices: [
      {
        label: '育てる', hint: '食料 10 が必要', requires: { food: 10 },
        outcomes: [{ text: 'オオカミの子に食べ物をあげた。すっかりなついて、みんなの人気者になった。', tone: 'good', effects: [{ type: 'food', amount: -10 }, { type: 'wisdom', amount: 2 }, { type: 'flag', flag: 'wolf_pup' }] }],
      },
      {
        label: '森に返す',
        outcomes: [{ text: 'オオカミの子を森へ連れていった。親が迎えにきたようだ。', tone: 'info', effects: [] }],
      },
    ],
  },
  {
    id: 'storm_warning', title: '嵐の前ぶれ', weight: 5, bad: true, condition: { seasons: ['summer', 'autumn'] },
    text: '西の空が黒くなってきた。風も強くなってきた。嵐がくるかもしれない。',
    outcomes: [],
    choices: [
      {
        label: '備えをする', hint: '道具 1 が必要', requires: { tools: 1 },
        outcomes: [{ text: '道具を使って、屋根と壁をしっかり補強した。みんな安心して休めた。', tone: 'good', effects: [{ type: 'tools', amount: -1 }, { type: 'healthAll', amount: 5 }] }],
      },
      {
        label: '気にしない', hint: '体力を失うかもしれない',
        outcomes: [
          { chance: 0.5, text: '嵐はそれて、なにごともなかった。', tone: 'info', effects: [] },
          { text: '夜中に嵐がきた！みんなずぶぬれで、体力を失ってしまった。', tone: 'bad', effects: [{ type: 'healthAll', amount: -8 }] },
        ],
      },
    ],
  },
  {
    id: 'frozen_river', title: '凍った川', weight: 5, condition: { seasons: ['winter'] },
    text: '川が分厚く凍っている。氷の下に、魚の影が見える。',
    outcomes: [],
    choices: [
      {
        label: '氷を割って魚をとる', hint: 'ケガをするかもしれない',
        outcomes: [
          { chance: 0.6, text: '氷に穴をあけて、魚をたくさんつかまえた！', tone: 'good', effects: [{ type: 'food', amount: 12 }] },
          { text: '氷がわれて、川に落ちた人がいた。ケガをしてしまった。', tone: 'bad', effects: [{ type: 'injure', count: 1 }] },
        ],
      },
      {
        label: '近づかない',
        outcomes: [{ text: '氷の上は、あぶない。みんなで火のそばにいた。', tone: 'info', effects: [] }],
      },
    ],
  },
  {
    id: 'elder_request', title: '長老の頼み', weight: 4, condition: { hasElder: true },
    text: '長老が、みんなを集めて言った。「わしの話を、聞いてくれんか」',
    outcomes: [],
    choices: [
      {
        label: '話を聞く', hint: '食料 5 が必要', requires: { food: 5 },
        outcomes: [{ text: '食べ物を囲んで、長老の昔話に耳をかたむけた。たくさんのことを学んで、みんな元気になった。', tone: 'good', effects: [{ type: 'food', amount: -5 }, { type: 'wisdom', amount: 4 }, { type: 'healthAll', amount: 3 }] }],
      },
      {
        label: '今はいそがしい',
        outcomes: [{ text: '長老は少しさびしそうに、うなずいた。', tone: 'info', effects: [] }],
      },
    ],
  },
  {
    id: 'cold_wind', title: '冷たい風', weight: 6, bad: true, condition: { seasons: ['winter'] },
    text: '北から冷たい風が吹きつけてきた。みんな身をちぢめている。',
    outcomes: [],
    choices: [
      {
        label: '毛皮を配る', hint: '毛皮 3 が必要', requires: { materials: { hide: 3 } },
        outcomes: [{ text: '蓄えた毛皮をみんなにまとわせた。体がぽかぽかして、元気が出てきた。', tone: 'good', effects: [{ type: 'material', id: 'hide', amount: -3 }, { type: 'healthAll', amount: 8 }] }],
      },
      {
        label: 'がまんする',
        outcomes: [{ text: '身をよせ合ってたえたけれど、風に体力を奪われてしまった。', tone: 'bad', effects: [{ type: 'healthAll', amount: -6 }] }],
      },
    ],
  },
  {
    id: 'bone_flute', title: '骨の笛', weight: 4, condition: { minWeek: 12 },
    text: '子どもが、拾った骨に穴をあけて遊んでいる。いい音がしそうだ。',
    outcomes: [],
    choices: [
      {
        label: '笛を作る', hint: '骨 2 が必要', requires: { materials: { bone: 2 } },
        outcomes: [{ text: '骨をけずって笛を作った。澄んだ音色に、みんなの心がなごんだ。', tone: 'good', effects: [{ type: 'material', id: 'bone', amount: -2 }, { type: 'wisdom', amount: 4 }, { type: 'healthAll', amount: 3 }] }],
      },
      {
        label: '作らない',
        outcomes: [{ text: '骨はそのまま、しまっておくことにした。', tone: 'info', effects: [] }],
      },
    ],
  },
  {
    id: 'cave_shelter', title: '洞窟ごもり', weight: 5, condition: { seasons: ['winter'] },
    text: '吹雪がひどくなってきた。近くに大きな洞窟がある。',
    outcomes: [],
    choices: [
      {
        label: '身を寄せあう', hint: '食料 5 が必要', requires: { food: 5 },
        outcomes: [{ text: '洞窟の奥で、みんなで身を寄せあって夜をこした。少しの食べ物を分けあい、体があたたまった。', tone: 'good', effects: [{ type: 'food', amount: -5 }, { type: 'healthAll', amount: 6 }] }],
      },
      {
        label: '外で過ごす',
        outcomes: [{ text: '吹雪の中でひと晩をこした。体がすっかり冷えきってしまった。', tone: 'bad', effects: [{ type: 'healthAll', amount: -4 }] }],
      },
    ],
  },
  {
    id: 'storyteller', title: '語り部の夜', weight: 4, condition: { seasons: ['winter'], hasInvention: 'fire', minPopulation: 4 },
    text: '長い冬の夜。火のまわりで、誰かが昔の話をはじめたそうにしている。',
    outcomes: [],
    choices: [
      {
        label: '火を囲んで語る',
        outcomes: [{ text: '火を囲んで、夜がふけるまで語りあった。たくさんのことを思い出し、心もからだもあたたまった。', tone: 'good', effects: [{ type: 'wisdom', amount: 4 }, { type: 'healthAll', amount: 3 }] }],
      },
      {
        label: '早く寝る',
        outcomes: [{ text: '今夜は早めに休むことにした。ぐっすり眠って、元気が出てきた。', tone: 'good', effects: [{ type: 'healthAll', amount: 5 }] }],
      },
    ],
  },
  {
    id: 'ice_fishing', title: '凍った湖の魚', weight: 5, condition: { seasons: ['winter'], water: true },
    text: '湖がすっかり凍っている。氷の下を、大きな魚の影が泳いでいく。',
    outcomes: [],
    choices: [
      {
        label: '氷に穴を開けて釣る', hint: '道具 1 が必要・ケガをするかもしれない', requires: { tools: 1 },
        outcomes: [
          { chance: 0.7, text: '氷に穴を開けて糸をたらすと、大きな魚がつぎつぎにかかった！', tone: 'good', effects: [{ type: 'food', amount: 15 }] },
          { text: '氷がわれて、湖に落ちた人がいた。ケガをしてしまった。', tone: 'bad', effects: [{ type: 'injure', count: 1 }] },
        ],
      },
      {
        label: 'やめておく',
        outcomes: [{ text: '氷の上は、あぶない。今日は見ているだけにした。', tone: 'info', effects: [] }],
      },
    ],
  },
  // ---- 近くの部族（SPEC §4.4）。{tribe} は相手の部族の名前になる ----
  {
    id: 'tribe_trade', title: '交易の申し出', weight: 6, condition: { tribe: { minRelation: -10 } },
    text: '{tribe}の使いが、荷物をかかえてやってきた。「いらないものを、交換しないか」と身ぶりで伝えている。',
    outcomes: [],
    choices: [
      {
        label: '交換する', hint: '毛皮 3 が必要', requires: { materials: { hide: 3 } },
        outcomes: [{ text: '毛皮をわたすと、{tribe}はたくさんの食べ物をわけてくれた。', tone: 'good', effects: [{ type: 'material', id: 'hide', amount: -3 }, { type: 'food', amount: 15 }, { type: 'relation', amount: 5 }] }],
      },
      {
        label: '断る',
        outcomes: [{ text: '{tribe}の使いは、少しがっかりして帰っていった。', tone: 'info', effects: [{ type: 'relation', amount: -2 }] }],
      },
    ],
  },
  {
    id: 'tribe_gift', title: '贈り物', weight: 4, condition: { tribe: { minRelation: 10 } },
    text: '{tribe}の人たちが、野営地の入口に贈り物を置いていってくれた。',
    outcomes: [],
    choices: [
      {
        label: 'お返しをする', hint: '食料 5 が必要', requires: { food: 5 },
        outcomes: [{ text: 'お返しに食べ物をわたすと、{tribe}は木の実をたくさん持たせてくれた。', tone: 'good', effects: [{ type: 'food', amount: -5 }, { type: 'food', amount: 10 }, { type: 'relation', amount: 10 }] }],
      },
      {
        label: 'ありがたく受け取る',
        outcomes: [{ text: '贈り物をありがたく受け取った。{tribe}は満足そうにうなずいた。', tone: 'good', effects: [{ type: 'food', amount: 10 }, { type: 'relation', amount: 2 }] }],
      },
    ],
  },
  {
    id: 'tribe_festival', title: '祭りへのさそい', weight: 3, condition: { tribe: { minRelation: 30 } },
    text: '{tribe}が、実りをいわう祭りにさそってくれた。',
    outcomes: [],
    choices: [
      {
        label: '参加する', hint: '食料 8 が必要', requires: { food: 8 },
        outcomes: [{ text: '{tribe}の人たちと歌い、おどり、夜がふけるまで楽しんだ。心もからだも軽くなった。', tone: 'good', effects: [{ type: 'food', amount: -8 }, { type: 'healthAll', amount: 8 }, { type: 'wisdom', amount: 3 }, { type: 'relation', amount: 8 }] }],
      },
      {
        label: '見送る',
        outcomes: [{ text: '今回は見送ることにした。{tribe}は、少しさみしそうだった。', tone: 'info', effects: [{ type: 'relation', amount: -3 }] }],
      },
    ],
  },
  {
    id: 'tribe_merge', title: '合流の申し出', weight: 2, condition: { tribe: { minRelation: 60 } },
    text: '{tribe}の長が、「いっしょに暮らさないか」と言ってきた。',
    outcomes: [],
    choices: [
      {
        label: '迎え入れる', hint: '食料 15 が必要', requires: { food: 15 },
        outcomes: [
          { chance: 0.5, text: '{tribe}の人たち 3 人が、荷物をまとめて仲間になった。', tone: 'good', effects: [{ type: 'food', amount: -15 }, { type: 'join', count: 3 }, { type: 'merge' }] },
          { text: '{tribe}の人たち 2 人が、仲間になった。', tone: 'good', effects: [{ type: 'food', amount: -15 }, { type: 'join', count: 2 }, { type: 'merge' }] },
        ],
      },
      {
        label: '今のままでいい',
        outcomes: [{ text: '「今はこのままがいい」と伝えた。{tribe}は、残念そうに帰っていった。', tone: 'info', effects: [{ type: 'relation', amount: -5 }] }],
      },
    ],
  },
  {
    id: 'tribe_raid', title: '略奪', weight: 5, warlikeBoost: true, condition: { tribe: { maxRelation: -20 } },
    text: '{tribe}の人たちが、武器をもって野営地に近づいてくる。食べ物をねらっているようだ！',
    outcomes: [],
    choices: [
      {
        label: '迎え撃つ', hint: '守りの力しだい。負けるとケガ人が出る',
        outcomes: [{ text: 'みんなで武器をとり、{tribe}を迎え撃った！', tone: 'event', effects: [{ type: 'raidFight' }] }],
      },
      {
        label: '差し出す', hint: '食料の 30% を差し出す',
        outcomes: [{ text: '食べ物をさし出すと、{tribe}はそれを持って引き上げていった。', tone: 'bad', effects: [{ type: 'foodPercent', percent: -30 }, { type: 'relation', amount: 10 }] }],
      },
      {
        label: '隠れる', hint: '食料の 45% をうばわれる',
        outcomes: [{ text: '息をひそめて隠れていると、{tribe}は蓄えをあさって去っていった。', tone: 'bad', effects: [{ type: 'foodPercent', percent: -45 }] }],
      },
    ],
  },
  {
    id: 'tribe_quarrel', title: 'いざこざ', weight: 4, bad: true, condition: { tribe: {} },
    text: '{tribe}との間で、獲物の取りあいからいざこざが起きた。',
    outcomes: [],
    choices: [
      {
        label: '謝りに行く', hint: '食料 5 が必要', requires: { food: 5 },
        outcomes: [{ text: '食べ物を持って謝りに行くと、{tribe}はゆるしてくれた。', tone: 'good', effects: [{ type: 'food', amount: -5 }, { type: 'relation', amount: 6 }] }],
      },
      {
        label: '放っておく',
        outcomes: [{ text: '放っておくと、{tribe}との間に溝ができてしまった。', tone: 'bad', effects: [{ type: 'relation', amount: -8 }] }],
      },
    ],
  },
  {
    id: 'distant_smoke', title: '遠くの煙', weight: 3, condition: { unmetTribe: true, minWeek: 12 },
    text: '遠くの山のほうに、細い煙が立ちのぼっている。誰かが暮らしているのかもしれない。',
    outcomes: [],
    choices: [
      {
        label: '様子を見に行く',
        outcomes: [
          { chance: 0.6, text: '煙をたどっていくと、ほかの部族の野営地を見つけた！', tone: 'event', effects: [{ type: 'meetTribe' }] },
          { text: '煙のもとまで行ってみたが、ただの野火のあとだった。', tone: 'info', effects: [] },
        ],
      },
      {
        label: '近づかない',
        outcomes: [{ text: '知らない相手に近づくのはやめておいた。', tone: 'info', effects: [] }],
      },
    ],
  },
];
