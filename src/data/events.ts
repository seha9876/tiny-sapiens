import type { EventDef } from '../core/types';
import { DEED_EVENTS } from './deedEvents';
import { PLACE_EVENTS } from './placeEvents';
import { TRIBE_STORIES } from './tribeStories';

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
    id: 'tribe_merge', title: '合流の申し出', weight: 2, condition: { tribe: { minRelation: 60, pact: false } },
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
    text: '{tribe}の人たちが、武器をもって野営地をねらっている！ {sign}どう迎える？',
    outcomes: [],
    choices: [
      {
        label: '左右から囲む', hint: '勝ち目 {odds}% ・ 突っこんでくる相手に強い',
        outcomes: [{ text: '二手に分かれて待ちぶせ、{tribe}をはさみこんだ！', tone: 'event', effects: [{ type: 'raidFight', tactic: 'surround' }] }],
      },
      {
        label: '火をたいて照らす', hint: '勝ち目 {odds}% ・ 忍びよる相手に強い',
        outcomes: [{ text: '野営地じゅうに火をたき、{tribe}の姿をあぶり出した！', tone: 'event', effects: [{ type: 'raidFight', tactic: 'fire' }] }],
      },
      {
        label: '先に打って出る', hint: '勝ち目 {odds}% ・ 待ちかまえる相手に強い',
        outcomes: [{ text: 'こちらから飛び出し、{tribe}に向かっていった！', tone: 'event', effects: [{ type: 'raidFight', tactic: 'strike' }] }],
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
  // ---- 連続する物語（フラグでつながる）----
  {
    id: 'lost_calf', title: '迷子の子マンモス', weight: 5, condition: { minWeek: 16, lacksFlag: 'calf_done' },
    text: '群れからはぐれた子マンモスが、さびしそうに鳴いている。まんまるの目で、こちらを見ている。',
    outcomes: [],
    choices: [
      {
        label: '育てる', hint: '食料 8 が必要。いつか恩返しがあるかも', requires: { food: 8 },
        outcomes: [
          { text: '木の葉や実を分けてあげると、子マンモスは鼻をすりよせてきた。大きくなるまで見守ろう。', tone: 'good', effects: [{ type: 'food', amount: -8 }, { type: 'flag', flag: 'calf' }, { type: 'flag', flag: 'calf_done' }] },
        ],
      },
      {
        label: '群れへ返す', hint: '知恵が少し増える',
        outcomes: [
          { text: '遠くの群れのそばまで送った。親の呼ぶ声がして、子マンモスは走っていった。', tone: 'event', effects: [{ type: 'wisdom', amount: 3 }] },
        ],
      },
      {
        label: '食べる', hint: '食料が増えるが、健康が少し下がる',
        outcomes: [
          { text: '今日を生きるために、いただくことにした。おなかは満ちたけれど、みんなの心は重い。', tone: 'bad', effects: [{ type: 'food', amount: 18 }, { type: 'healthAll', amount: -3 }] },
        ],
      },
    ],
  },
  {
    id: 'calf_returns', title: '帰ってきたマンモス', weight: 14, condition: { minWeek: 40, hasFlag: 'calf' },
    text: 'ずしん、ずしんと地面がゆれる。大きくなったあのマンモスが、鼻をふって帰ってきた！',
    outcomes: [],
    choices: [
      {
        label: 'いっしょに荷を運ぶ', hint: '食料と骨が増える',
        outcomes: [
          { text: 'マンモスは背中にたくさんの荷を乗せてくれた。骨や実を運び終えると、手を振るように鼻を上げて帰っていった。', tone: 'good', effects: [{ type: 'food', amount: 28 }, { type: 'material', id: 'bone', amount: 4 }, { type: 'unflag', flag: 'calf' }, { type: 'flag', flag: 'calf_done' }] },
        ],
      },
      {
        label: 'なでて見送る', hint: '健康と知恵が増える',
        outcomes: [
          { text: 'みんなでそっと鼻をなでた。マンモスはうれしそうに鳴いて、ゆっくりと群れへ帰っていった。', tone: 'good', effects: [{ type: 'healthAll', amount: 10 }, { type: 'wisdom', amount: 8 }, { type: 'unflag', flag: 'calf' }, { type: 'flag', flag: 'calf_done' }] },
        ],
      },
    ],
  },
  {
    id: 'painted_cave', title: '古い壁画の洞窟', weight: 5, condition: { minWeek: 8, lacksFlag: 'painted_cave' },
    text: '岩の裂け目の先に、洞窟を見つけた。壁に、赤い手形がならんでいる。',
    outcomes: [],
    choices: [
      {
        label: '奥まで調べる', hint: '知恵が大きく増えるかも。ケガをするかもしれない',
        outcomes: [
          { chance: 0.6, text: '奥の壁いっぱいに、獣と人の絵が描かれていた。昔の人の知恵にふれた気がする。', tone: 'good', effects: [{ type: 'wisdom', amount: 6 }, { type: 'flag', flag: 'painted_cave' }] },
          { text: '暗い足場で転んで、ケガ人が出た。それでも、奥の絵はしっかり目に焼きついた。', tone: 'bad', effects: [{ type: 'injure', count: 1 }, { type: 'flag', flag: 'painted_cave' }] },
        ],
      },
      {
        label: '入口だけ見る', hint: '安全。知恵が少し増える',
        outcomes: [
          { text: '入口の手形に、自分の手を重ねてみた。ふしぎな気持ちになった。', tone: 'event', effects: [{ type: 'wisdom', amount: 2 }] },
        ],
      },
    ],
  },
  {
    id: 'cave_secret', title: '壁画のなぞ', weight: 13, condition: { hasFlag: 'painted_cave', lacksFlag: 'cave_secret', hasElder: true },
    text: '長老が、ひざを打った。「あの洞窟の絵は、道しるべじゃ。宝のありかを描いておる」',
    outcomes: [],
    choices: [
      {
        label: '絵の示す場所へ行く', hint: '骨・毛皮・知恵が手に入るかも。迷うと体力を失う',
        outcomes: [
          { chance: 0.7, text: '絵のとおりに岩をどけると、昔の人の蓄えがあった！骨と毛皮がぎっしりだ。', tone: 'good', effects: [{ type: 'material', id: 'bone', amount: 4 }, { type: 'material', id: 'hide', amount: 4 }, { type: 'wisdom', amount: 4 }, { type: 'flag', flag: 'cave_secret' }] },
          { text: '道に迷って、くたくたになって帰ってきた。絵のなぞは、そのまま胸にしまった。', tone: 'bad', effects: [{ type: 'healthAll', amount: -4 }, { type: 'flag', flag: 'cave_secret' }] },
        ],
      },
      {
        label: '忘れる', hint: 'なにも起きない',
        outcomes: [
          { text: '昔の人の宝は、昔の人のもの。そっとしておくことにした。', tone: 'info', effects: [{ type: 'flag', flag: 'cave_secret' }] },
        ],
      },
    ],
  },
  {
    id: 'rival_boast', title: '若者の力くらべ', weight: 4,
    text: '若者ふたりが「おれのほうが強い！」と胸をはって、にらみ合っている。',
    outcomes: [],
    choices: [
      {
        label: '勝負をさせる', hint: '元気になるかも。ケガをするかもしれない',
        outcomes: [
          { chance: 0.5, text: '石を持ち上げ、走り、大声で笑いあった。勝ち負けより、仲が深まったようだ。', tone: 'good', effects: [{ type: 'healthAll', amount: 4 }, { type: 'wisdom', amount: 2 }] },
          { text: 'はりきりすぎて、ケガ人が出てしまった。', tone: 'bad', effects: [{ type: 'injure', count: 1 }] },
        ],
      },
      {
        label: '止める', hint: 'なにも起きない',
        outcomes: [
          { text: 'なだめると、ふたりはしぶしぶ座った。', tone: 'info', effects: [] },
        ],
      },
    ],
  },
  // ---- 遠い焼けあと → 若者のお礼 ----
  {
    id: 'burnt_camp', title: '焼けた野営地', weight: 5, condition: { minWeek: 12, lacksFlag: 'burnt_camp' },
    text: '灰になった野営地で、若者がひとり、ひざをかかえていた。よその部族の生き残りらしい。',
    outcomes: [],
    choices: [
      {
        label: '仲間にむかえる', hint: '食料 6 が必要。1 人加わる', requires: { food: 6 },
        outcomes: [
          { text: '毛皮をかけてやると、若者は声をあげて泣いた。その夜から、火のそばの顔がひとつ増えた。', tone: 'good', effects: [{ type: 'food', amount: -6 }, { type: 'join', count: 1 }, { type: 'flag', flag: 'burnt_camp' }] },
        ],
      },
      {
        label: '食料を持たせて送り出す', hint: '食料 10 が必要。いつか恩が返ってくるかも', requires: { food: 10 },
        outcomes: [
          { text: '若者は何度もふり返りながら、親せきのいる谷へ歩いていった。', tone: 'event', effects: [{ type: 'food', amount: -10 }, { type: 'wisdom', amount: 2 }, { type: 'flag', flag: 'burnt_camp' }, { type: 'flag', flag: 'youth_debt' }] },
        ],
      },
      {
        label: 'そっと離れる', hint: 'なにも起きない',
        outcomes: [
          { text: '声をかけられないまま、引き返した。煙のにおいが、しばらく鼻に残った。', tone: 'info', effects: [{ type: 'flag', flag: 'burnt_camp' }] },
        ],
      },
    ],
  },
  {
    id: 'youth_thanks', title: 'あの日の若者', weight: 14, condition: { minWeek: 30, hasFlag: 'youth_debt' },
    text: 'たくましくなったあの若者が、仲間をつれて丘をこえてきた。「あの日の食べものの味を、忘れたことはない」',
    outcomes: [],
    choices: [
      {
        label: 'ともにくらす', hint: '2 人加わる',
        outcomes: [
          { text: '若者は連れ合いの手をひいて、部族の火のそばに腰をおろした。', tone: 'good', effects: [{ type: 'join', count: 2 }, { type: 'unflag', flag: 'youth_debt' }] },
        ],
      },
      {
        label: 'みやげ話を聞く', hint: '食料と毛皮、知恵がもらえる',
        outcomes: [
          { text: '背おってきた荷をほどくと、干し肉と毛皮がこぼれ出た。遠い土地の話は、夜ふけまでつづいた。', tone: 'good', effects: [{ type: 'food', amount: 22 }, { type: 'material', id: 'hide', amount: 5 }, { type: 'wisdom', amount: 6 }, { type: 'unflag', flag: 'youth_debt' }] },
        ],
      },
    ],
  },
  // ---- 石の輪（3 回で完成）----
  {
    id: 'stone_ring', title: '立つ石', weight: 5, condition: { minWeek: 20, minPopulation: 6, lacksFlag: 'stone_ring' },
    text: '子どもが、細長い大岩を指さした。「これ、立てたら空にとどくかな」 みんなの目が、かがやいた。',
    outcomes: [],
    choices: [
      {
        label: '力を合わせて立てる', hint: '道具 2 が必要。みんな疲れる。つづきがある', requires: { tools: 2 },
        outcomes: [
          { text: 'かけ声をそろえて縄をひく。ぐらりとゆれて、大岩が立った！ あと何本か立てれば、輪になりそうだ。', tone: 'good', effects: [{ type: 'tools', amount: -2 }, { type: 'healthAll', amount: -4 }, { type: 'wisdom', amount: 3 }, { type: 'flag', flag: 'stone_ring' }, { type: 'flag', flag: 'ring_1' }] },
        ],
      },
      {
        label: 'ながめるだけにする', hint: 'なにも起きない',
        outcomes: [{ text: '大岩は、今日も草の中でねむっている。', tone: 'info', effects: [] }],
      },
    ],
  },
  {
    id: 'stone_ring_2', title: '石の輪のつづき', weight: 13, condition: { hasFlag: 'ring_1' },
    text: '立てた石のそばに、ちょうどよい大岩がいくつも見つかった。輪をとじるなら、今だ。',
    outcomes: [],
    choices: [
      {
        label: '輪をとじる', hint: '道具 3 が必要。みんな疲れる', requires: { tools: 3 },
        outcomes: [
          { chance: 0.75, text: '日がしずむころ、さいごの石が立った。影が、輪のまんなかで重なった。', tone: 'good', effects: [{ type: 'tools', amount: -3 }, { type: 'healthAll', amount: -5 }, { type: 'wisdom', amount: 4 }, { type: 'unflag', flag: 'ring_1' }, { type: 'flag', flag: 'ring_done' }] },
          { text: 'さいごの石がたおれて、ケガ人が出た。それでも輪は、なんとか形になった。', tone: 'bad', effects: [{ type: 'tools', amount: -3 }, { type: 'injure', count: 1 }, { type: 'unflag', flag: 'ring_1' }, { type: 'flag', flag: 'ring_done' }] },
        ],
      },
      {
        label: 'また今度にする', hint: 'なにも起きない',
        outcomes: [{ text: '石の輪は、まだ半分のまま。夕日が、すきまからさしている。', tone: 'info', effects: [] }],
      },
    ],
  },
  {
    id: 'stone_ring_light', title: '石の輪にさす光', weight: 14, condition: { seasons: ['spring', 'summer'], hasFlag: 'ring_done' },
    text: '朝日が、石と石のあいだをまっすぐに通りぬけた。輪のまんなかに、光の道ができている。',
    outcomes: [],
    choices: [
      {
        label: '季節をよみとる', hint: '知恵がとても増える',
        outcomes: [
          { text: '「日の出の場所が、季節をおしえてくれるんだ！」 空のきまりを、ひとつ手に入れた。', tone: 'good', effects: [{ type: 'wisdom', amount: 16 }, { type: 'unflag', flag: 'ring_done' }] },
        ],
      },
      {
        label: '光の中でおどる', hint: '健康がとても増える',
        outcomes: [
          { text: '光の道を、みんなで手をつないで歩いた。つかれも痛みも、朝つゆのように消えていった。', tone: 'good', effects: [{ type: 'healthAll', amount: 22 }, { type: 'cure', count: 3 }, { type: 'wisdom', amount: 4 }, { type: 'unflag', flag: 'ring_done' }] },
        ],
      },
    ],
  },
  // ---- 川の主 ----
  {
    id: 'river_lord', title: '川の主', weight: 6, condition: { water: true, minWeek: 10, lacksFlag: 'river_lord' },
    text: '水面が大きくもり上がり、人より長い魚の背が見えた。長く生きた、この水の主にちがいない。',
    outcomes: [],
    choices: [
      {
        label: 'すぐに飛びかかる', hint: '大漁か、ずぶぬれか',
        outcomes: [
          { chance: 0.35, text: 'もみ合いのすえ、岸に引きずり上げた！ 何日も食べられる大きさだ。', tone: 'good', effects: [{ type: 'food', amount: 30 }, { type: 'flag', flag: 'river_lord' }] },
          { text: 'しっぽのひとふりで、みんな水の中。主は、ゆうゆうと消えていった。', tone: 'bad', effects: [{ type: 'healthAll', amount: -4 }, { type: 'flag', flag: 'river_lord' }, { type: 'flag', flag: 'lord_seen' }] },
        ],
      },
      {
        label: '通り道をしらべる', hint: '知恵が少し増える。次に会ったとき有利',
        outcomes: [
          { text: '岩かげから、じっと見はった。主は毎日、同じ道を通るようだ。', tone: 'event', effects: [{ type: 'wisdom', amount: 2 }, { type: 'flag', flag: 'river_lord' }, { type: 'flag', flag: 'lord_seen' }, { type: 'flag', flag: 'lord_path' }] },
        ],
      },
    ],
  },
  {
    id: 'river_lord_again', title: '川の主、ふたたび', weight: 13, condition: { water: true, hasFlag: 'lord_seen' },
    text: 'あの大きな背が、また水面をわった。主は、こちらを見ているようだ。',
    outcomes: [],
    choices: [
      {
        label: '石で道をふさいで捕まえる', hint: '道具 2 が必要。通り道を知っていれば、うまくいきやすい', requires: { tools: 2 },
        outcomes: [
          { when: { hasFlag: 'lord_path' }, chance: 0.85, text: '読みどおり！ 主は石の囲いに飛びこんだ。岸辺は、お祭りさわぎだ。', tone: 'good', effects: [{ type: 'tools', amount: -2 }, { type: 'food', amount: 34 }, { type: 'material', id: 'bone', amount: 3 }, { type: 'unflag', flag: 'lord_seen' }] },
          { when: { lacksFlag: 'lord_path' }, chance: 0.5, text: 'あてずっぽうの囲いに、主がかかった！ 運も力のうちだ。', tone: 'good', effects: [{ type: 'tools', amount: -2 }, { type: 'food', amount: 30 }, { type: 'unflag', flag: 'lord_seen' }] },
          { text: '主は囲いを体あたりでくずし、深い水へ帰っていった。', tone: 'bad', effects: [{ type: 'tools', amount: -2 }, { type: 'unflag', flag: 'lord_seen' }] },
        ],
      },
      {
        label: '花をながして見送る', hint: '知恵と健康が増える。土地が少し豊かになる',
        outcomes: [
          { text: '主はゆっくりと輪をえがいて、しずんでいった。それから、川の魚が増えた気がする。', tone: 'good', effects: [{ type: 'wisdom', amount: 5 }, { type: 'healthAll', amount: 5 }, { type: 'abundance', amount: 0.12 }, { type: 'unflag', flag: 'lord_seen' }] },
        ],
      },
    ],
  },
  // ---- 夜の足あと ----
  {
    id: 'night_steps', title: '夜の足あと', weight: 5, condition: { minWeek: 14, lacksFlag: 'night_steps' },
    text: '朝、たくわえのそばに小さな足あとがあった。干した実が、ふたつぶ消えている。',
    outcomes: [],
    choices: [
      {
        label: '見はりを立てる', hint: '正体がわかるかも。みんな少し疲れる',
        outcomes: [
          { text: '月あかりの中、やって来たのはカラスの子だった。くわえた実のかわりに、光る石を置いていった。', tone: 'event', effects: [{ type: 'healthAll', amount: -2 }, { type: 'tools', amount: 1 }, { type: 'flag', flag: 'night_steps' }, { type: 'flag', flag: 'crow_friend' }] },
        ],
      },
      {
        label: '実をもう少し置いておく', hint: '食料 3 が必要', requires: { food: 3 },
        outcomes: [
          { text: '次の朝、実は消えて、きれいな羽が一枚のこっていた。', tone: 'event', effects: [{ type: 'food', amount: -3 }, { type: 'healthAll', amount: 2 }, { type: 'flag', flag: 'night_steps' }, { type: 'flag', flag: 'crow_friend' }] },
        ],
      },
      {
        label: 'たくわえを高くつるす', hint: '安全。なにも起きない',
        outcomes: [
          { text: '足あとは、それきり見かけなくなった。', tone: 'info', effects: [{ type: 'flag', flag: 'night_steps' }] },
        ],
      },
    ],
  },
  {
    id: 'crow_guide', title: 'カラスのみちびき', weight: 13, condition: { hasFlag: 'crow_friend' },
    text: '大きくなったカラスが、野営地の上で輪をえがいている。「カア」 ついて来い、と言っているようだ。',
    outcomes: [],
    choices: [
      {
        label: '遠くまでついて行く', hint: '偵察が大きく進む',
        outcomes: [
          { text: 'カラスは峰から峰へと飛んだ。追いかけるうちに、見たことのない土地が開けた。', tone: 'good', effects: [{ type: 'scout', amount: 45 }, { type: 'wisdom', amount: 2 }, { type: 'unflag', flag: 'crow_friend' }] },
        ],
      },
      {
        label: '近くの茂みをさがす', hint: '食料と薬草が手に入る',
        outcomes: [
          { text: '茂みの奥は、だれも知らない実りの庭だった。カラスにも、いちばん赤い実をひとつ。', tone: 'good', effects: [{ type: 'food', amount: 18 }, { type: 'material', id: 'herb', amount: 3 }, { type: 'unflag', flag: 'crow_friend' }] },
        ],
      },
    ],
  },
  // ---- ネームドが主役のできごと（文の {hero} は主役、{partner} はその相棒の名前になる）----
  {
    id: 'hero_brave', title: 'ひとり狩りの{hero}', weight: 4, condition: { minWeek: 6, hero: { trait: 'brave' } },
    text: '「おれひとりで、しとめてみせる」 {hero}が槍をかついで、もう歩きだしている。',
    outcomes: [],
    choices: [
      {
        label: '行かせる', hint: '獲物か、ケガか。{hero}の狩りの腕が上がる',
        outcomes: [
          { chance: 0.55, text: '日がくれたころ、{hero}が獲物を引きずって帰ってきた。胸をはった影が、長くのびている。', tone: 'good', effects: [{ type: 'food', amount: 14 }, { type: 'material', id: 'hide', amount: 2 }, { type: 'heroExp', work: 'hunt', amount: 4 }] },
          { text: 'ぼろぼろの{hero}を、みんなで迎えに行った。「次は、しとめる」 目は、まだ燃えていた。', tone: 'bad', effects: [{ type: 'heroInjure' }, { type: 'heroExp', work: 'hunt', amount: 2 }] },
        ],
      },
      {
        label: '仲間をつけて行かせる', hint: '食料が少し増える',
        outcomes: [
          { text: '文句を言いながらも、{hero}は仲間の先頭を歩いた。', tone: 'good', effects: [{ type: 'food', amount: 6 }, { type: 'heroExp', work: 'hunt', amount: 2 }] },
        ],
      },
    ],
  },
  {
    id: 'hero_careful', title: '{hero}のいやな予感', weight: 4, condition: { minWeek: 6, hero: { trait: 'careful' } },
    text: '{hero}が、しきりに空と地面を見くらべている。「なんだか、いやな感じがする」',
    outcomes: [],
    choices: [
      {
        label: '予感を信じて場所をうつす', hint: 'みんなの健康が少し増え、偵察が進む',
        outcomes: [
          { text: '寝床をうつした夜、もとの場所に岩がくずれ落ちた。{hero}は、だまって火を見つめていた。', tone: 'good', effects: [{ type: 'healthAll', amount: 3 }, { type: 'scout', amount: 8 }, { type: 'heroExp', amount: 2 }] },
        ],
      },
      {
        label: '気にせず働く', hint: '食料が増えるか、みんなが弱るか',
        outcomes: [
          { chance: 0.5, text: '何ごともなく日がくれた。{hero}は、少しだけばつが悪そうだ。', tone: 'event', effects: [{ type: 'food', amount: 10 }] },
          { text: 'その夜、冷たい風と土けむりが野営地をおそった。', tone: 'bad', effects: [{ type: 'healthAll', amount: -5 }] },
        ],
      },
    ],
  },
  {
    id: 'hero_diligent', title: '休まない{hero}', weight: 4, condition: { minWeek: 6, hero: { trait: 'diligent' } },
    text: 'みんなが眠ったあとも、{hero}だけが手を動かしている。目の下に、くまができている。',
    outcomes: [],
    choices: [
      {
        label: 'むりにでも休ませる', hint: '{hero}の健康が大きく増える',
        outcomes: [
          { text: '毛皮をかぶせると、{hero}はあっという間に寝息をたてた。', tone: 'good', effects: [{ type: 'heroHealth', amount: 30 }, { type: 'healthAll', amount: 1 }] },
        ],
      },
      {
        label: '思うままにさせる', hint: '道具と腕前が増えるが、{hero}がつかれる',
        outcomes: [
          { text: '朝、並んでいたのは見事な道具だった。そのとなりで、{hero}が大の字になっている。', tone: 'good', effects: [{ type: 'tools', amount: 2 }, { type: 'heroExp', amount: 4 }, { type: 'heroHealth', amount: -15 }] },
        ],
      },
    ],
  },
  {
    id: 'hero_glutton', title: '消えた干し肉', weight: 4, condition: { minWeek: 6, hero: { trait: 'glutton' } },
    text: 'つるしておいた干し肉が、ひとつ足りない。{hero}の口のまわりが、つやつやしている。',
    outcomes: [],
    choices: [
      {
        label: '笑ってゆるす', hint: '食料が少し減り、みんなの健康が増える',
        outcomes: [
          { text: 'みんなが笑いだすと、{hero}もつられて笑った。火のまわりが、いっそう明るくなった。', tone: 'good', effects: [{ type: 'food', amount: -3 }, { type: 'healthAll', amount: 5 }] },
        ],
      },
      {
        label: '料理番にする', hint: 'うまくいけば食料が増える',
        outcomes: [
          { chance: 0.65, text: '{hero}の鼻は、うまい実りをつぎつぎと見つけだした。', tone: 'good', effects: [{ type: 'food', amount: 12 }, { type: 'heroExp', work: 'gather', amount: 3 }] },
          { text: '味見のしすぎで、できあがるころには半分になっていた。', tone: 'bad', effects: [{ type: 'food', amount: -5 }, { type: 'heroHealth', amount: 8 }] },
        ],
      },
    ],
  },
  {
    id: 'hero_scholar', title: '{hero}の考えごと', weight: 4, condition: { minWeek: 6, hero: { trait: 'scholar' } },
    text: '{hero}が地面に小石をならべて、うなっている。「月の形と、獣の道……つながりがあるはずなんだ」',
    outcomes: [],
    choices: [
      {
        label: '気のすむまで考えさせる', hint: '知恵が大きく増えるが、{hero}がつかれる',
        outcomes: [
          { text: '三日目の朝、{hero}がさけんだ。「わかった！」 その声で、部族じゅうが目をさました。', tone: 'good', effects: [{ type: 'wisdom', amount: 8 }, { type: 'heroHealth', amount: -12 }, { type: 'heroExp', work: 'craft', amount: 2 }] },
        ],
      },
      {
        label: 'みんなで話を聞く', hint: '知恵と健康が増える',
        outcomes: [
          { text: 'むずかしい話だったけれど、火を囲んで聞く夜は楽しかった。', tone: 'good', effects: [{ type: 'wisdom', amount: 4 }, { type: 'healthAll', amount: 3 }] },
        ],
      },
    ],
  },
  {
    id: 'hero_swift', title: '風とかける{hero}', weight: 4, condition: { minWeek: 6, hero: { trait: 'swift' } },
    text: '丘の上で、{hero}がシカの群れとならんで走っている。まるで、風のようだ。',
    outcomes: [],
    choices: [
      {
        label: '群れを追わせる', hint: '食料が増えるか、{hero}がつかれるか',
        outcomes: [
          { chance: 0.6, text: '{hero}は群れを谷へ追いこんだ。待ちかまえた仲間が、いっせいに立ち上がった。', tone: 'good', effects: [{ type: 'food', amount: 15 }, { type: 'heroExp', work: 'hunt', amount: 3 }] },
          { text: 'シカのほうが、一枚うわてだった。{hero}は草の上にひっくり返って笑った。', tone: 'info', effects: [{ type: 'heroHealth', amount: -12 }, { type: 'heroExp', work: 'scout', amount: 2 }] },
        ],
      },
      {
        label: '遠くを見てきてもらう', hint: '偵察が進む',
        outcomes: [
          { text: '日がかたむく前に、{hero}は三つの丘のむこうを見て帰ってきた。', tone: 'good', effects: [{ type: 'scout', amount: 25 }, { type: 'heroExp', work: 'scout', amount: 3 }] },
        ],
      },
    ],
  },
  {
    id: 'hero_partners', title: '{hero}と{partner}のけんか', weight: 4, condition: { minWeek: 6, hero: { partner: true } },
    text: 'いつもいっしょの{hero}と{partner}が、背中を向けてすわっている。獲物の分け方でもめたらしい。',
    outcomes: [],
    choices: [
      {
        label: 'ふたりの話を聞く', hint: 'みんなの健康と知恵が増える',
        outcomes: [
          { text: '話すうちに、どちらも相手に多くゆずろうとしていたことがわかった。', tone: 'good', effects: [{ type: 'healthAll', amount: 4 }, { type: 'wisdom', amount: 3 }, { type: 'heroHealth', amount: 8 }] },
        ],
      },
      {
        label: 'ふたりで狩りに行かせる', hint: '食料が増えるか、{hero}がケガをするか',
        outcomes: [
          { chance: 0.7, text: 'ふたりは肩を組んで帰ってきた。けんかの理由は、もう忘れたらしい。', tone: 'good', effects: [{ type: 'food', amount: 18 }, { type: 'heroExp', work: 'hunt', amount: 3 }] },
          { text: '息が合わず、{hero}が足をすべらせた。{partner}が、背おって帰ってきた。', tone: 'bad', effects: [{ type: 'heroInjure' }, { type: 'wisdom', amount: 2 }] },
        ],
      },
    ],
  },
  {
    id: 'hero_teacher', title: '{hero}に弟子入り', weight: 4, condition: { minWeek: 6, hero: {}, hasChild: true },
    text: '「ぼくにも、おしえて！」 子どもが{hero}のあとを、どこまでもついて歩いている。',
    outcomes: [],
    choices: [
      {
        label: 'しっかり教えさせる', hint: '{hero}の腕が上がり、知恵が増える',
        outcomes: [
          { text: '教えることは、学ぶことでもある。{hero}の手つきまで、前よりよくなった。', tone: 'good', effects: [{ type: 'heroExp', amount: 4 }, { type: 'wisdom', amount: 3 }] },
        ],
      },
      {
        label: 'いっしょに遊ばせる', hint: 'みんなの健康が増える',
        outcomes: [
          { text: '{hero}の肩の上で、子どもが空に手をのばした。笑い声が、谷にひびいた。', tone: 'good', effects: [{ type: 'healthAll', amount: 5 }] },
        ],
      },
    ],
  },
  {
    id: 'hero_crafter', title: '{hero}の自信作', weight: 4, condition: { minWeek: 6, hero: { work: 'craft' } },
    text: '{hero}が、毛皮にくるんだ何かをそっと差しだした。「うまくできたと、思うんだけど……」',
    outcomes: [],
    choices: [
      {
        label: 'みんなで使う', hint: '道具が増える',
        outcomes: [
          { text: 'にぎった者が、みな目を丸くした。手にすいつくような、いい道具だ。', tone: 'good', effects: [{ type: 'tools', amount: 2.5 }, { type: 'heroExp', work: 'craft', amount: 2 }] },
        ],
      },
      {
        label: '宝物としてかざる', hint: '知恵が増え、{hero}が元気になる',
        outcomes: [
          { text: '洞窟のいちばん明るいところに、それは置かれた。{hero}は、何度もふり返って見ていた。', tone: 'good', effects: [{ type: 'wisdom', amount: 5 }, { type: 'heroHealth', amount: 15 }] },
        ],
      },
    ],
  },
  {
    id: 'hero_gatherer', title: '{hero}のひみつの場所', weight: 4, condition: { minWeek: 6, hero: { work: 'gather' } },
    text: '{hero}が声をひそめた。「だれにも言ってない、いい場所があるんだ」',
    outcomes: [],
    choices: [
      {
        label: 'みんなで大切に育てる', hint: '土地が豊かになる',
        outcomes: [
          { text: '根をのこし、種をまいてから帰る。{hero}の決めたきまりを、みんなが守った。', tone: 'good', effects: [{ type: 'abundance', amount: 0.12 }, { type: 'heroExp', work: 'gather', amount: 2 }] },
        ],
      },
      {
        label: '今すぐとりに行く', hint: '食料と薬草が増える',
        outcomes: [
          { text: 'かごがいくつあっても足りない。口のまわりを赤くして、みんなで帰った。', tone: 'good', effects: [{ type: 'food', amount: 14 }, { type: 'material', id: 'herb', amount: 2 }, { type: 'heroExp', work: 'gather', amount: 2 }] },
        ],
      },
    ],
  },
  {
    id: 'hero_rival', title: '{hero}と片耳のオオカミ', weight: 4, condition: { minWeek: 6, hero: { work: 'hunt' } },
    text: '何度も獲物を横どりしてきた、片耳のオオカミ。今日は岩の上から、{hero}をじっと見ている。',
    outcomes: [],
    choices: [
      {
        label: '決着をつける', hint: '勝てば毛皮と骨。{hero}がケガをするかも',
        outcomes: [
          { chance: 0.5, text: '長いにらみ合いのすえ、{hero}の槍がとどいた。{hero}はその牙に、そっと手を合わせた。', tone: 'good', effects: [{ type: 'material', id: 'hide', amount: 4 }, { type: 'material', id: 'bone', amount: 3 }, { type: 'heroExp', work: 'hunt', amount: 5 }] },
          { text: 'するどい牙が、{hero}の腕をかすめた。オオカミは、しずかに森へ消えた。', tone: 'bad', effects: [{ type: 'heroInjure' }, { type: 'heroExp', work: 'hunt', amount: 2 }] },
        ],
      },
      {
        label: '獲物を分けてやる', hint: '食料が少し減り、知恵が増える',
        outcomes: [
          { text: '肉をひときれ、岩の下に置いた。それから、横どりはぴたりとやんだ。', tone: 'event', effects: [{ type: 'food', amount: -4 }, { type: 'wisdom', amount: 6 }] },
        ],
      },
    ],
  },
  {
    id: 'hero_lost', title: '帰らない{hero}', weight: 4, condition: { minWeek: 6, hero: { work: 'scout' } },
    text: '偵察に出た{hero}が、約束の日になっても帰ってこない。',
    outcomes: [],
    choices: [
      {
        label: 'みんなでさがしに行く', hint: 'みんなが少しつかれる。{hero}は無事',
        outcomes: [
          { text: 'のろしを上げると、遠くの丘で{hero}が手をふった。帰り道の話は、長くなりそうだ。', tone: 'good', effects: [{ type: 'healthAll', amount: -3 }, { type: 'scout', amount: 15 }, { type: 'heroHealth', amount: 8 }] },
        ],
      },
      {
        label: '信じて待つ', hint: '大きな発見か、{hero}がケガをするか',
        outcomes: [
          { chance: 0.65, text: '四日目の朝、{hero}は見たことのない花をくわえて帰ってきた。「すごい所を見つけた！」', tone: 'good', effects: [{ type: 'scout', amount: 35 }, { type: 'heroExp', work: 'scout', amount: 5 }] },
          { text: '足を引きずった{hero}が、夜ふけに帰ってきた。火のそばで、やっと笑った。', tone: 'bad', effects: [{ type: 'heroInjure' }, { type: 'heroHealth', amount: -10 }, { type: 'scout', amount: 10 }] },
        ],
      },
    ],
  },
  // ---- そのほかの出来事 ----
  {
    id: 'star_shower', title: '星の降る夜', weight: 4,
    text: '夜空を、光の粒がつぎつぎに流れていく。みんな、口をあけて見上げている。',
    outcomes: [],
    choices: [
      {
        label: 'みんなで見上げる', hint: '健康と知恵が増える',
        outcomes: [
          { text: '寝ころんで、流れる星を数えた。心がすっと軽くなった。', tone: 'good', effects: [{ type: 'healthAll', amount: 4 }, { type: 'wisdom', amount: 2 }] },
        ],
      },
      {
        label: '星をたよりに歩く', hint: '偵察が進む',
        outcomes: [
          { text: '星の明かりをたよりに遠くまで歩き、新しい道を見つけた。', tone: 'event', effects: [{ type: 'scout', amount: 20 }] },
        ],
      },
    ],
  },
  {
    id: 'eclipse', title: '日食', weight: 3, condition: { minWeek: 24 },
    text: '昼なのに、おひさまが欠けていく。あたりが暗くなって、みんなが騒ぎだした。',
    outcomes: [],
    choices: [
      {
        label: '祈る', hint: '老人がいれば知恵が増える。いないと体力を失う',
        outcomes: [
          { when: { hasElder: true }, text: '長老の声にあわせて祈ると、おひさまが戻ってきた。長老はこの日のことを語り伝えるという。', tone: 'good', effects: [{ type: 'wisdom', amount: 5 }, { type: 'healthAll', amount: 2 }] },
          { text: '祈り方がわからず、みんなおびえて眠れなかった。', tone: 'bad', effects: [{ type: 'healthAll', amount: -4 }] },
        ],
      },
      {
        label: 'いつも通り働く', hint: '知恵が増えるか、体力を失う',
        outcomes: [
          { chance: 0.5, text: '怖がらずに空を見ていると、やがておひさまは戻った。なるほど、また戻るのだ。', tone: 'good', effects: [{ type: 'wisdom', amount: 3 }] },
          { text: '暗い中で働いて、みんな不安で疲れてしまった。', tone: 'bad', effects: [{ type: 'healthAll', amount: -5 }] },
        ],
      },
    ],
  },
  {
    id: 'honey', title: '蜂の巣', weight: 5, condition: { seasons: ['spring', 'summer'] },
    text: '高い木の上に、大きな蜂の巣がある。あまい匂いがする。ぶんぶんと音もする。',
    outcomes: [],
    choices: [
      {
        label: '煙でいぶす', hint: '火があれば安全。ないとケガをする',
        outcomes: [
          { when: { hasInvention: 'fire' }, text: '火の煙で蜂をおとなしくさせた。とろりとあまい蜜を、みんなでなめた！', tone: 'good', effects: [{ type: 'food', amount: 15 }, { type: 'healthAll', amount: 3 }] },
          { text: '火がないまま手をのばして、さんざん刺された。それでも蜜は少しとれた。', tone: 'bad', effects: [{ type: 'injure', count: 1 }, { type: 'food', amount: 8 }] },
        ],
      },
      {
        label: 'あきらめる', hint: 'なにも起きない',
        outcomes: [
          { text: '蜂を怒らせないように、そっと離れた。', tone: 'info', effects: [] },
        ],
      },
    ],
  },
  {
    id: 'child_adventure', title: '子どもの冒険', weight: 4, condition: { hasChild: true },
    text: '子どもの姿が見えない。「ちょっと冒険してくる」と言っていたらしい。',
    outcomes: [],
    choices: [
      {
        label: '探しに行く', hint: '偵察が進むかも。ケガをするかもしれない',
        outcomes: [
          { chance: 0.75, text: '子どもは丘の上で得意そうに手を振っていた。おかげで、遠くの様子がよくわかった。', tone: 'good', effects: [{ type: 'scout', amount: 15 }, { type: 'wisdom', amount: 2 }] },
          { text: '急いで探すうちに、足をくじいた人がいた。子どもは無事だった。', tone: 'bad', effects: [{ type: 'injure', count: 1 }] },
        ],
      },
      {
        label: '待つ', hint: '何もないか、体力を失う',
        outcomes: [
          { chance: 0.5, text: '日が暮れるころ、子どもは何もなかった顔で帰ってきた。', tone: 'info', effects: [] },
          { text: '心配で、みんな一晩じゅう眠れなかった。子どもは朝に帰ってきた。', tone: 'bad', effects: [{ type: 'healthAll', amount: -5 }] },
        ],
      },
    ],
  },
  {
    id: 'feast', title: '宴のさそい', weight: 4, condition: { seasons: ['autumn', 'winter'], minPopulation: 5 },
    text: '誰かが言いだした。「たまには、腹いっぱい食べて笑いたい！」',
    outcomes: [],
    choices: [
      {
        label: 'ごちそうを出す', hint: '食料 12 が必要。健康が大きく増える', requires: { food: 12 },
        outcomes: [
          { text: '蓄えをふるまって、歌って笑った。みんなの顔がつやつやしている。', tone: 'good', effects: [{ type: 'food', amount: -12 }, { type: 'healthAll', amount: 12 }] },
        ],
      },
      {
        label: 'つつましく', hint: '健康が少し増える',
        outcomes: [
          { text: '少しの食べ物を囲んで、静かに語りあった。', tone: 'good', effects: [{ type: 'healthAll', amount: 2 }] },
        ],
      },
    ],
  },
  {
    id: 'earthquake', title: '地震', weight: 3, bad: true, condition: { minWeek: 20 },
    outcomes: [
      { when: { hasStructure: 'storage_pit' }, text: '地面が大きくゆれた！道具が壊れ、みんな青ざめた。でも貯蔵穴の食べ物は、ほとんど無事だった。', tone: 'bad', effects: [{ type: 'tools', amount: -1 }, { type: 'healthAll', amount: -3 }, { type: 'foodPercent', percent: -5 }] },
      { text: '地面が大きくゆれた！道具が壊れ、蓄えもくずれて土まみれになった。', tone: 'bad', effects: [{ type: 'tools', amount: -1 }, { type: 'healthAll', amount: -3 }, { type: 'foodPercent', percent: -15 }] },
    ],
  },
  {
    id: 'locusts', title: '虫の大群', weight: 4, bad: true, condition: { seasons: ['summer', 'autumn'] },
    text: '空が暗くなるほどの虫の群れが、こちらに向かってくる！蓄えがねらわれる。',
    outcomes: [],
    choices: [
      {
        label: '火で追い払う', hint: '火があれば被害が少ない',
        outcomes: [
          { when: { hasInvention: 'fire' }, text: 'たいまつを振って追い払った。被害は少しですんだ。', tone: 'good', effects: [{ type: 'foodPercent', percent: -5 }] },
          { text: '火がないので、手で追うしかなかった。蓄えをかじられてしまった。', tone: 'bad', effects: [{ type: 'foodPercent', percent: -15 }] },
        ],
      },
      {
        label: '虫を食べる', hint: '食料が増えるが、体力を失う',
        outcomes: [
          { text: '虫をつかまえて食べた。おなかは満ちたけれど、なんだか気分がわるい。', tone: 'bad', effects: [{ type: 'food', amount: 8 }, { type: 'healthAll', amount: -4 }] },
        ],
      },
    ],
  },
  {
    id: 'stranger_healer', title: '旅の薬師', weight: 4, condition: { minWeek: 12 },
    text: '草の束をたくさん背負った旅人がやってきた。薬草にくわしいようだ。',
    outcomes: [],
    choices: [
      {
        label: '薬草を渡して習う', hint: '薬草 2 が必要。ケガを治し、知恵が増える', requires: { materials: { herb: 2 } },
        outcomes: [
          { text: '薬草をわたすと、手当てのしかたを教えてくれた。ケガ人の顔色もよくなった。', tone: 'good', effects: [{ type: 'material', id: 'herb', amount: -2 }, { type: 'cure', count: 2 }, { type: 'wisdom', amount: 3 }] },
        ],
      },
      {
        label: '食料と交換', hint: '食料 6 が必要。薬草が手に入る', requires: { food: 6 },
        outcomes: [
          { text: 'あたたかい食事のお礼に、薬草をたくさん分けてくれた。', tone: 'good', effects: [{ type: 'food', amount: -6 }, { type: 'material', id: 'herb', amount: 4 }] },
        ],
      },
      {
        label: '見送る', hint: 'なにも起きない',
        outcomes: [
          { text: '薬師は軽く手を振って、道を歩いていった。', tone: 'info', effects: [] },
        ],
      },
    ],
  },
  {
    id: 'watch_alert', title: '見張りの知らせ', weight: 6, condition: { hasStructure: 'watchtower' },
    text: '見張り台から声がした。「おーい！向こうに獣の群れがいるぞ！」',
    outcomes: [],
    choices: [
      {
        label: '群れをねらう', hint: '食料が増える',
        outcomes: [
          { text: '見張りの合図にあわせて、うまく獲物をしとめた！', tone: 'good', effects: [{ type: 'food', amount: 14 }] },
        ],
      },
      {
        label: '道を調べる', hint: '偵察が進む',
        outcomes: [
          { text: '群れの通り道をたどって、遠くの土地の様子がわかった。', tone: 'event', effects: [{ type: 'scout', amount: 15 }] },
        ],
      },
    ],
  },
  {
    id: 'workshop_idea', title: '作業場のひらめき', weight: 5, condition: { hasStructure: 'workshop' },
    text: '作業場で石をけずっていた者が、急に立ち上がった。「もっといい形を思いついた！」',
    outcomes: [],
    choices: [
      {
        label: '新しい道具を試す', hint: 'うまくいけば道具と知恵が増える。失敗すると道具が減る',
        outcomes: [
          { chance: 0.7, text: '新しい形の道具は、よく切れた！作り方をみんなで覚えた。', tone: 'good', effects: [{ type: 'tools', amount: 2 }, { type: 'wisdom', amount: 3 }] },
          { text: '力を入れたとたん、ぱきんと割れた。使っていた道具も一緒に壊れてしまった。', tone: 'bad', effects: [{ type: 'tools', amount: -1 }] },
        ],
      },
      {
        label: 'いつもの道具を作る', hint: '道具が 1 増える',
        outcomes: [
          { text: '手なれた形の道具を、ていねいに仕上げた。', tone: 'good', effects: [{ type: 'tools', amount: 1 }] },
        ],
      },
    ],
  },
  {
    id: 'plaza_dance', title: '広場のおどり', weight: 5, condition: { hasStructure: 'plaza' },
    text: '広場で、だれかが石を打ち鳴らしはじめた。足が自然に動きだす。',
    outcomes: [],
    choices: [
      {
        label: 'おどる', hint: '健康が増える',
        outcomes: [
          { text: '土ぼこりをあげて、へとへとになるまでおどった。体の底から元気がわいた。', tone: 'good', effects: [{ type: 'healthAll', amount: 7 }] },
        ],
      },
      {
        label: '語り合う', hint: '知恵が増える',
        outcomes: [
          { text: '広場に座りこんで、狩りや星の話をした。知らないことが、まだたくさんある。', tone: 'good', effects: [{ type: 'wisdom', amount: 4 }] },
        ],
      },
    ],
  },
  {
    id: 'thin_ice', title: 'うすい氷', weight: 5, bad: true, condition: { seasons: ['winter'], water: true },
    text: '向こう岸に食べ物がありそうだ。でも、道をふさぐ氷はうすく、みしみし鳴っている。',
    outcomes: [],
    choices: [
      {
        label: '回り道をする', hint: '安全だが、体力を失う',
        outcomes: [
          { text: '遠回りをして帰ってきた。寒さで、みんなくたくただ。', tone: 'bad', effects: [{ type: 'healthAll', amount: -3 }] },
        ],
      },
      {
        label: 'わたる', hint: '食料が増えるかも。落ちるとケガをする',
        outcomes: [
          { chance: 0.65, text: '息を止めて、そろりそろりと渡った。向こう岸で食べ物を見つけた！', tone: 'good', effects: [{ type: 'food', amount: 10 }] },
          { text: '氷が割れて、冷たい水に落ちた人がいた。', tone: 'bad', effects: [{ type: 'injure', count: 1 }, { type: 'healthAll', amount: -3 }] },
        ],
      },
    ],
  },
  {
    id: 'old_tool', title: '埋もれた石斧', weight: 4,
    text: '土の中から、古い石斧が出てきた。ずっと昔の誰かが作ったものだ。',
    outcomes: [],
    choices: [
      {
        label: '使ってみる', hint: '道具が 1 増える',
        outcomes: [
          { text: '握ってみると、手にしっくりなじんだ。まだまだ使えそうだ。', tone: 'good', effects: [{ type: 'tools', amount: 1 }] },
        ],
      },
      {
        label: '飾って学ぶ', hint: '知恵が増える',
        outcomes: [
          { text: 'けずり跡をじっくり眺めて、作り方のこつを学んだ。', tone: 'event', effects: [{ type: 'wisdom', amount: 3 }] },
        ],
      },
    ],
  },
  ...PLACE_EVENTS,
  ...DEED_EVENTS,
  ...TRIBE_STORIES,
];
