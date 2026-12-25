import type { EventChoice, EventCondition, EventDef, EventEffect, EventOutcome, LogTone } from '../core/types';

// 部族のしてきたことが、あとから返ってくるできごと（形見・洞窟・伝説の獣・食事の量）。SPEC §8.1。
// どれも 1 つの部族に 1 回だけ（食事の 2 件をのぞく）。

const out = (tone: LogTone, text: string, effects: EventEffect[] = [], chance?: number): EventOutcome =>
  chance === undefined ? { text, tone, effects } : { chance, text, tone, effects };
const choice = (label: string, hint: string, outcomes: EventOutcome[], requires?: EventChoice['requires']): EventChoice =>
  requires ? { label, hint, requires, outcomes } : { label, hint, outcomes };
const story = (id: string, title: string, weight: number, condition: EventCondition, text: string, choices: EventChoice[]): EventDef =>
  ({ id, title, weight, condition, text, outcomes: [], choices });
const done = (flag: string): EventEffect => ({ type: 'flag', flag });

export const DEED_EVENTS: EventDef[] = [
  // ---------- 形見 ----------
  story('deed_keepsake', '形見の夜', 14, { minWeek: 6, lacksFlag: 'keepsake_told', deed: { keepsake: true } }, '子どもが「{keepsake}」を持ってきて、火のそばに座った。「ねえ、これはだれのだったの？」', [
    choice('知っていることを、ぜんぶ話す', '知恵がたまる', [out('good', '会ったこともない人たちの話を、みんなが静かに聞いた。火が、すこし大きくなった気がした。', [{ type: 'wisdom', amount: 5 }, done('keepsake_told')])]),
    choice('いっしょに、つづきを考える', 'みんな元気になる', [out('good', '話はどんどん大げさになり、しまいにはマンモスが空を飛んだ。みんな、おなかをかかえて笑った。', [{ type: 'healthAll', amount: 7 }, done('keepsake_told')])]),
  ]),
  story('deed_keepsake_2', '同じしるし', 12, { hasFlag: 'keepsake_told', minFlagAge: 40, lacksFlag: 'keepsake_found', deed: { keepsake: true } }, '古い野営地のあとを見つけた。灰の下から出てきた石に、「{keepsake}」と同じしるしがある。前の人たちは、ここにいたのだ。', [
    choice('ていねいに掘ってみる', '何かが残っているかも', [out('good', '骨の道具と、つぼに入った薬草。だれかのために、残しておいたような置き方だった。', [{ type: 'tools', amount: 4 }, { type: 'material', id: 'herb', amount: 3 }, { type: 'material', id: 'bone', amount: 3 }, done('keepsake_found')])]),
    choice('火をともして、ここで眠る', 'みんな元気に。知恵も', [out('good', 'ふしぎと、だれもこわくなかった。朝、みんなが同じ夢を見たと言った。', [{ type: 'healthAll', amount: 10 }, { type: 'wisdom', amount: 4 }, done('keepsake_found')])]),
  ]),

  // ---------- 洞窟 ----------
  story('deed_cave_child', '壁をぬる子', 9, { lacksFlag: 'cave_child', hasChild: true, deed: { cave: 2 } }, '洞窟の話を聞いた子が、赤い土で、そこらじゅうに手形をつけている。寝ている長老の顔にも。', [
    choice('いっしょに大きな絵をかく', '知恵がたまる', [out('good', '岩いっぱいに、みんなの手形がならんだ。いちばん小さい手が、まんなかだ。', [{ type: 'wisdom', amount: 6 }, done('cave_child')])]),
    choice('その土で、毛皮をそめてみる', '毛皮がふえる', [out('good', '赤い毛皮は、とても目立った。ほしがる者が、あとをたたない。', [{ type: 'material', id: 'hide', amount: 3 }, { type: 'healthAll', amount: 3 }, done('cave_child')])]),
  ]),
  story('deed_cave_winter', '洞窟の冬', 12, { seasons: ['winter'], lacksFlag: 'cave_winter', deed: { cave: 3 } }, '風が骨までしみる。あの洞窟の中なら、すこしはあたたかいはずだ。', [
    choice('みんなで洞窟に移る', 'あたたかい。でも、先客がいるかも', [
      out('good', '奥の間は、うそのようにあたたかかった。外の風の音を聞きながら、ぐっすり眠った。', [{ type: 'healthAll', amount: 14 }, done('cave_winter')], 0.75),
      out('bad', '暗がりで、眠っていたクマのしっぽをふんだ。みんな、ころがるように逃げだした。', [{ type: 'injure', count: 1 }, { type: 'healthAll', amount: 3 }, done('cave_winter')]),
    ]),
    choice('食べものを洞窟にうつす', '食料が長もちする', [out('good', '冷たい岩だなは、食べものをしまうのにちょうどよかった。', [{ type: 'food', amount: 10 }, done('cave_winter')])]),
  ]),
  story('deed_cave_voice', '奥からのこだま', 10, { lacksFlag: 'cave_voice', deed: { cave: 6 } }, 'いちばん奥の間を見てきた者が言う。「壁画のつづきを、描かなきゃいけない気がするんだ」。', [
    choice('みんなの手形を残しにいく', '食料 8 が必要。知恵がたくさん', [out('good', '何千年もならんだ手形のとなりに、今日の手がならんだ。だれも、しばらく口をきかなかった。', [{ type: 'food', amount: -8 }, { type: 'wisdom', amount: 14 }, { type: 'healthAll', amount: 5 }, done('cave_voice')])], { food: 8 }),
    choice('今は、暮らしがだいじだ', '道具がふえる', [out('info', 'かわりに、絵にあった形の刃を作ってみた。おどろくほど、よく切れる。', [{ type: 'tools', amount: 4 }, done('cave_voice')])]),
  ]),

  // ---------- 伝説の獣 ----------
  story('deed_legend_song', '{legend}の歌', 12, { lacksFlag: 'legend_song', deed: { legends: 1 } }, 'だれかが「{legend}」の歌をうたいはじめた。二番からは、話がすこし大きくなっている。', [
    choice('ほんとうのことを歌にする', '知恵がたまる', [out('good', 'こわかったこと。手がふるえたこと。それでも前に出たこと。静かな、いい歌になった。', [{ type: 'wisdom', amount: 7 }, done('legend_song')])]),
    choice('もっともっと、大きくする', 'みんな元気になる', [out('good', '山よりも大きな{legend}を、指一本でたおしたことになった。それでいいのだ。', [{ type: 'healthAll', amount: 9 }, done('legend_song')])]),
  ]),
  story('deed_legend_cub', 'のこされた子', 10, { lacksFlag: 'legend_cub', deed: { legends: 1 } }, '「{legend}」がいたあたりで、小さな鳴き声がする。まだ目もよく開かない、獣の子だ。', [
    choice('食べものをわけて、森へ帰す', '食料 6 が必要。いつか返ってくるかも', [out('event', 'ふり返り、ふり返り、森へ消えていった。', [{ type: 'food', amount: -6 }, done('legend_cub'), done('cub_debt')])], { food: 6 }),
    choice('そっと、その場をはなれる', '何も起きない', [out('info', '鳴き声は、しばらく耳からはなれなかった。', [{ type: 'wisdom', amount: 1 }, done('legend_cub')])]),
  ]),
  story('deed_legend_cub_2', '森のおくりもの', 16, { hasFlag: 'cub_debt', minFlagAge: 30 }, '朝、野営地のはずれに獲物が置いてあった。大きな足あとが、森へつづいている。あの子の足あとだ。', [
    choice('ありがたく、いただく', '食料と素材', [out('good', 'よく見ると、木のかげで、大きな影がこちらを見ていた。もう、すっかりおとなだ。', [{ type: 'food', amount: 24 }, { type: 'material', id: 'hide', amount: 3 }, { type: 'unflag', flag: 'cub_debt' }])]),
    choice('足あとを、たどってみる', '新しい土地が見つかるかも', [out('good', '影は、つかずはなれず前を歩き、だれも知らない道を教えてくれた。', [{ type: 'scout', amount: 45 }, { type: 'food', amount: 10 }, { type: 'unflag', flag: 'cub_debt' }])]),
  ]),
  story('deed_legend_rival', '名をあげたい狩人', 9, { lacksFlag: 'legend_rival', minPopulation: 5, deed: { legends: 2 } }, 'よその若い狩人が、ひとりでやってきた。「伝説をたおした部族があると聞いた。おれを、弟子にしてくれ！」', [
    choice('むかえ入れる', '食料 10 が必要。仲間がふえる', [out('good', '口は悪いが、だれよりも早く起きて、だれよりも遅くまで槍をみがいている。', [{ type: 'food', amount: -10 }, { type: 'join', count: 1 }, done('legend_rival')])], { food: 10 }),
    choice('一日だけ、狩りを教える', '毛皮と骨をもらえる', [out('good', '別れぎわ、かついできた獲物をまるごと置いていった。「これで貸し借りなしだ！」', [{ type: 'material', id: 'hide', amount: 3 }, { type: 'material', id: 'bone', amount: 2 }, done('legend_rival')])]),
  ]),

  // ---------- 食事の量 ----------
  story('deed_thin_soup', 'うすいスープ', 9, { hasChild: true, deed: { meal: 'less' } }, '小さな子が、自分のうつわを年寄りにさし出した。「おなか、いっぱいだから」。おなかが、ぐうと鳴った。', [
    choice('みんなで、すこしずつわけあう', 'みんな少し元気に', [out('good', 'うつわが、ぐるりとひと回りした。もどってきたとき、なぜか前よりふえていた。', [{ type: 'healthAll', amount: 6 }])]),
    choice('今夜だけは、たくさん食べよう', '食料 6 が必要。もっと元気に', [out('good', 'ひさしぶりの、おかわりの声。明日のことは、明日考えよう。', [{ type: 'food', amount: -6 }, { type: 'healthAll', amount: 12 }])], { food: 6 }),
  ]),
  story('deed_full_belly', '満腹の昼さがり', 8, { deed: { meal: 'plenty' } }, 'おなかいっぱいで、だれも立ち上がらない。遠くでは、残りものをねらう鳥たちが集まってきた。', [
    choice('もう、このまま昼寝だ', 'みんな元気になる。食料がすこしへる', [out('good', 'いびきの大合唱。目がさめると、骨のまわりがきれいに片づいていた。', [{ type: 'healthAll', amount: 8 }, { type: 'food', amount: -3 }])]),
    choice('残りものを干しておく', '食料がすこしふえる', [out('good', 'ねむい目をこすって、肉を枝にかけた。いい判断だった。', [{ type: 'food', amount: 7 }])]),
  ]),
];
