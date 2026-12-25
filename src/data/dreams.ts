// ネームドの夢（SPEC §38）。text は本人のことば、wish は一覧に出す短い目標（{n} は目標の数）
export type DreamMetric = 'bigKill' | 'kills' | 'learn' | 'master' | 'newLand' | 'stock' | 'people' | 'friend' | 'invent' | 'partner';

export interface DreamDef {
  id: string;
  metric: DreamMetric;
  /** 野営地でのつぶやき */
  talk: string;
  text: string;
  wish: string;
  /** かなったときの文。{name} は本人 */
  done: string;
}

export const DREAMS: DreamDef[] = [
  { id: 'big_game', metric: 'bigKill', talk: 'でっかい獣、しとめたいな', text: '山みたいにでっかい獣を、この手でしとめたいんだ。', wish: '狩りに出て、サイほど手ごわい獣をしとめる', done: '{name}は、しとめた大きな獣のそばで、いつまでも立っていた。' },
  { id: 'hunter', metric: 'kills', talk: '次も、しとめてみせる', text: 'みんなの腹を、おれの槍でいっぱいにしたい。', wish: '狩りに出て、あと {n} 回しとめる', done: '{name}の槍が、またみんなの夕ごはんになった。' },
  { id: 'learn', metric: 'learn', talk: 'ほかの仕事も、やってみたい', text: '得意なことばかりじゃ、つまらない。ほかのことも覚えたい。', wish: '得意でない仕事のレベルを上げる', done: '{name}は、あたらしい仕事が手になじんできたと笑った。' },
  { id: 'master', metric: 'master', talk: 'いちばんの腕前になるぞ', text: 'だれにも負けないうでまえになりたい。', wish: '得意な仕事を Lv{n} にする', done: '{name}のうでまえを、もうだれもうたがわない。' },
  { id: 'new_land', metric: 'newLand', talk: '山のむこうを、見てみたい', text: 'あの山のむこうに、なにがあるんだろう。', wish: '部族で、ほかの土地へ移り住む', done: '{name}は丘にのぼり、はじめての景色を、だまって見ていた。' },
  { id: 'stock', metric: 'stock', talk: '食べものの山で、ひるねしたい', text: '食べものの山のとなりで、ひるねがしてみたい。', wish: '食料を {n} たくわえる', done: '{name}は、食べものの山のとなりで、しあわせそうに眠っている。' },
  { id: 'people', metric: 'people', talk: 'もっと、にぎやかがいいな', text: 'もっとにぎやかな野営地で、くらしたいな。', wish: '部族を {n} 人にする', done: '{name}は、ふえた顔をかぞえて、とちゅうでわからなくなった。' },
  { id: 'friend', metric: 'friend', talk: 'よその人とも、友だちに', text: 'よその部族とも、いっしょに火をかこめたらいいのに。', wish: '近くの部族との仲を {n} にする', done: '{name}は、よその部族の友だちと、夜おそくまで話しこんだ。' },
  { id: 'invent', metric: 'invent', talk: 'まだ誰も見たことのないものを…', text: 'まだだれも見たことのないものを、作ってみたい。', wish: 'あと {n} つ発明する', done: '{name}は、できあがったものを、なんどもなでている。' },
  { id: 'partner', metric: 'partner', talk: '相棒が、ほしいなあ', text: '背中をまかせられる、相棒がほしい。', wish: 'ほかのネームドと同じ仕事をつづけ、相棒になる', done: '{name}に、背中をまかせられる相棒ができた。' },
];
