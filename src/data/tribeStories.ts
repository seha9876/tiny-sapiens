import type { EventChoice, EventCondition, EventDef, EventEffect, EventOutcome, LogTone, TribeId } from '../core/types';

// 部族ごとの、つづきもののできごと（4 部族 × 2 話）。SPEC §8.1。
// 1 話めの選び方がフラグに残り、2 話めの文と結果が変わる。2 話めが終わると begun のほかは片づけるので、もう起きない。

const out = (tone: LogTone, text: string, effects: EventEffect[], rest: Partial<EventOutcome> = {}): EventOutcome => ({ ...rest, text, tone, effects });
const flag = (name: string): EventEffect => ({ type: 'flag', flag: name });
const unflag = (name: string): EventEffect => ({ type: 'unflag', flag: name });
const story = (id: string, title: string, weight: number, condition: EventCondition, text: string, choices: EventChoice[]): EventDef =>
  ({ id, title, weight, condition, text, outcomes: [], choices });

/** 1 話め: まだ始まっていないときだけ */
const first = (tribe: TribeId, key: string): EventCondition => ({ minWeek: 16, lacksFlag: `${key}_begun`, tribe: { id: tribe } });
/** 2 話め: 1 話めから 20 週たって、まだ済んでいないときだけ */
const second = (tribe: TribeId, key: string): EventCondition => ({ hasFlag: `${key}_open`, minFlagAge: 20, tribe: { id: tribe } });
const begin = (key: string): EventEffect[] => [flag(`${key}_begun`), flag(`${key}_open`)];

export const TRIBE_STORIES: EventDef[] = [
  // ---------- 川の民: 流されてきた子 ----------
  story('river_child', '流されてきた子', 7, first('river_folk', 'river'), '丸太につかまった子どもが、川を流れてきた。首には{tribe}のしるしの、魚の骨の飾り。', [
    { label: '送りとどける', hint: '遠い道のり。みんな少し疲れる', outcomes: [
      out('good', '三日かけて送りとどけた。母親は、何も言わずにただ手をにぎった。', [{ type: 'healthAll', amount: -4 }, { type: 'relation', amount: 20 }, flag('river_kind'), ...begin('river')]),
    ] },
    { label: '迎えが来るまで、ここで世話する', hint: '食料 8 が必要', requires: { food: 8 }, outcomes: [
      out('good', 'その子はよく食べ、よく笑った。迎えが来た日、少しだけ泣いた。', [{ type: 'food', amount: -8 }, { type: 'relation', amount: 12 }, ...begin('river')]),
    ] },
  ]),
  story('river_child_2', '川からの使い', 12, second('river_folk', 'river'), 'すっかり背ののびたあの子が、{tribe}の舟に乗ってやってきた。「おぼえてる？」', [
    { label: 'もちろん！ と宴をひらく', hint: 'なつかしい再会', outcomes: [
      out('good', '「送ってくれた道を、ぜんぶおぼえてたんだ」。その子は、ここでくらしたいと言った。', [{ type: 'join', count: 1 }, { type: 'food', amount: 12 }, { type: 'relation', amount: 10 }, unflag('river_kind'), unflag('river_open')], { when: { hasFlag: 'river_kind' } }),
      out('good', '舟いっぱいの魚を置いて、手をふりながら帰っていった。', [{ type: 'food', amount: 22 }, { type: 'relation', amount: 10 }, unflag('river_open')]),
    ] },
    { label: '魚のとり方を教わる', hint: '知恵がたまる', outcomes: [
      out('good', '川の流れの読み方を、身ぶり手ぶりで教えてくれた。', [{ type: 'wisdom', amount: 10 }, { type: 'relation', amount: 5 }, unflag('river_kind'), unflag('river_open')]),
    ] },
  ]),

  // ---------- 石の一族: 言葉のない勝負 ----------
  story('stone_duel', '言葉のない勝負', 7, first('stone_clan', 'stone'), '{tribe}の年寄りが、ふらりと現れて座りこんだ。石をひとつ割り、「やってみろ」という顔でこちらを見る。', [
    { label: '受けて立つ', hint: '道具 2 を使う。認められるかも', requires: { tools: 2 }, outcomes: [
      out('good', '夜まで石を打ちつづけた。年寄りは、一度だけ、深くうなずいた。', [{ type: 'tools', amount: -2 }, { type: 'wisdom', amount: 5 }, { type: 'relation', amount: 18 }, flag('stone_respect'), ...begin('stone')], { chance: 0.6 }),
      out('info', '石はこなごな。年寄りは、ふんと鼻を鳴らして帰った。くやしいが、手の形はおぼえた。', [{ type: 'tools', amount: -2 }, { type: 'wisdom', amount: 5 }, { type: 'relation', amount: 5 }, ...begin('stone')]),
    ] },
    { label: 'となりに座って、だまって見る', hint: '知恵が少し', outcomes: [
      out('good', '日が暮れるまで、石の音だけがひびいた。悪くない一日だった。', [{ type: 'wisdom', amount: 4 }, { type: 'relation', amount: 8 }, ...begin('stone')]),
    ] },
  ]),
  story('stone_duel_2', '年寄りの置きみやげ', 12, second('stone_clan', 'stone'), '{tribe}の若者が、包みを持ってやってきた。「じいさまが、死ぬ前に、これをと」。', [
    { label: '包みをひらく', outcomes: [
      out('good', '見たこともないほど薄く、美しい石の刃だった。あの日のうなずきの、つづきだ。', [{ type: 'tools', amount: 9 }, { type: 'wisdom', amount: 8 }, { type: 'relation', amount: 10 }, unflag('stone_respect'), unflag('stone_open')], { when: { hasFlag: 'stone_respect' } }),
      out('good', '使いこまれた、石を打つための石。手に取ると、しっくりなじんだ。', [{ type: 'tools', amount: 5 }, { type: 'relation', amount: 8 }, unflag('stone_open')]),
    ] },
    { label: 'いっしょにお墓へ行く', hint: '仲が深まる', outcomes: [
      out('event', '岩山のてっぺんに、割った石をひとつ供えた。若者が、はじめて笑った。', [{ type: 'relation', amount: 24 }, { type: 'healthAll', amount: 3 }, unflag('stone_respect'), unflag('stone_open')]),
    ] },
  ]),

  // ---------- 狼の牙: 傷ついた戦士 ----------
  story('wolf_warrior', '傷ついた戦士', 8, first('wolf_fang', 'wolf'), '茂みの中に、{tribe}の戦士が倒れている。にらみつけてくるが、もう槍を持ちあげる力もない。', [
    { label: '薬草で手当てする', hint: '薬草 2 が必要', requires: { materials: { herb: 2 } }, outcomes: [
      out('event', '戦士は、ひとことも礼を言わなかった。朝には、いなくなっていた。', [{ type: 'material', id: 'herb', amount: -2 }, { type: 'relation', amount: 15 }, flag('wolf_saved'), ...begin('wolf')]),
    ] },
    { label: '槍だけもらって立ち去る', hint: '道具がふえる。うらまれるかも', outcomes: [
      out('info', 'りっぱな槍を手に入れた。背中に、ずっと視線を感じた。', [{ type: 'tools', amount: 3 }, { type: 'relation', amount: -10 }, flag('wolf_grudge'), ...begin('wolf')]),
    ] },
    { label: '見なかったことにする', outcomes: [
      out('info', 'そっと、その場をはなれた。', begin('wolf')),
    ] },
  ]),
  story('wolf_warrior_2', '夜の足音', 12, second('wolf_fang', 'wolf'), '月のない夜、野営地のはずれに人かげが立った。首の牙が、火の光をはね返す。あの戦士だ。', [
    { label: '火のそばへまねく', outcomes: [
      out('good', '戦士は、肩にかついだ獲物をどさりと下ろした。「借りは返す」。朝まで、狩りの話をしていった。', [{ type: 'food', amount: 24 }, { type: 'material', id: 'hide', amount: 3 }, { type: 'relation', amount: 25 }, unflag('wolf_saved'), unflag('wolf_open')], { when: { hasFlag: 'wolf_saved' } }),
      out('bad', '「おれの槍だ」。戦士は槍をうばい返し、行きがけに蓄えをけちらしていった。', [{ type: 'tools', amount: -3 }, { type: 'foodPercent', percent: -10 }, unflag('wolf_grudge'), unflag('wolf_open')], { when: { hasFlag: 'wolf_grudge' } }),
      out('info', '「あの日、おまえを見た」。それだけ言って、火にあたって帰った。', [{ type: 'relation', amount: 8 }, unflag('wolf_open')]),
    ] },
    { label: '見張りをふやして追い返す', hint: 'みんな少し疲れる', outcomes: [
      out('info', '人かげは、しばらくこちらを見ていたが、闇に消えた。', [{ type: 'healthAll', amount: -3 }, unflag('wolf_saved'), unflag('wolf_grudge'), unflag('wolf_open')]),
    ] },
  ]),

  // ---------- 貝の商人: ふしぎな約束 ----------
  story('shell_promise', 'ふしぎな約束', 7, first('shell_traders', 'shell'), '{tribe}の男が、にこにこしながら言う。「食べものを少し貸してくれたら、いつか倍にして返すよ」', [
    { label: '信じて貸す', hint: '食料 15 が必要。返ってくるかは、わからない', requires: { food: 15 }, outcomes: [
      out('event', '男は貝をひとつ置いて、口笛をふきながら去った。……だいじょうぶだろうか。', [{ type: 'food', amount: -15 }, { type: 'relation', amount: 10 }, flag('shell_lent'), ...begin('shell')]),
    ] },
    { label: '「うちも苦しい」とことわる', outcomes: [
      out('info', '男は気を悪くするでもなく、「また来るよ」と手をふった。', begin('shell')),
    ] },
  ]),
  story('shell_promise_2', '口笛がきこえる', 12, second('shell_traders', 'shell'), '遠くから、聞きおぼえのある口笛。{tribe}の男が、大きな荷をしょって歩いてくる。', [
    { label: '出むかえる', outcomes: [
      out('good', '「倍と言ったろう？」。荷の中から、干し肉と木の実がざくざく出てきた！', [{ type: 'food', amount: 32 }, { type: 'relation', amount: 12 }, unflag('shell_lent'), unflag('shell_open')], { when: { hasFlag: 'shell_lent' }, chance: 0.8 }),
      out('info', '「すまん、舟が沈んでね」。男は、いちばん大事にしていた貝の首かざりを差しだした。', [{ type: 'wisdom', amount: 9 }, { type: 'relation', amount: 12 }, unflag('shell_lent'), unflag('shell_open')], { when: { hasFlag: 'shell_lent' } }),
      out('good', '男は旅先の話をたっぷり聞かせて、薬草をひとつかみ置いていった。', [{ type: 'wisdom', amount: 4 }, { type: 'material', id: 'herb', amount: 3 }, { type: 'relation', amount: 5 }, unflag('shell_open')]),
    ] },
    { label: '旅の話をせがむ', hint: '遠くの土地がわかる', outcomes: [
      out('good', '砂に指で絵をかきながら、山のむこうの話をしてくれた。', [{ type: 'scout', amount: 40 }, { type: 'relation', amount: 6 }, unflag('shell_lent'), unflag('shell_open')]),
    ] },
  ]),
];
