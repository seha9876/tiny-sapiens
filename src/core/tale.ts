// 語りつがれる物語（SPEC §12.5）。終わった部族のできごとから、その部族だけの短い物語を作る。純粋関数だけ。
import { BALANCE } from '../data/balance';
import { EPITHETS } from '../data/epithets';
import { TRIBES } from '../data/tribes';
import { getAnimalDef } from './defs';
import { getLegendDef } from './legends';
import { skillLevel, WORK_IDS, workLabel } from './named';
import type { AnimalId, GameState, Member } from './types';

const YEAR = BALANCE.calendar.weeksPerSeason * BALANCE.calendar.seasonsPerYear;
const MAX_LINES = 6;
/** この強さ（★）以上なら、語りつがれる獲物 */
const GREAT_PREY = 4;

function heroLine(state: GameState): string | null {
  const best = (m: Member) => Math.max(...WORK_IDS.map((w) => m.named!.skills[w]));
  const hero = state.members.filter((m) => m.named).sort((a, b) => best(b) - best(a) || a.id - b.id)[0];
  if (hero) {
    const work = [...WORK_IDS].sort((a, b) => hero.named!.skills[b] - hero.named!.skills[a])[0]!;
    if (skillLevel(hero.named!.skills[work]) < 3) return null;
    const epithet = EPITHETS.find((e) => e.id === hero.named!.epithet)?.name;
    const partner = state.members.find((m) => m.id === hero.named!.partnerId);
    return `${epithet ? `「${epithet}」` : ''}${hero.name}の${workLabel(work)}の腕に、かなう者はいなかった。${partner ? `かたわらには、いつも${partner.name}がいた。` : ''}`;
  }
  // 誰も残っていなければ、最後に見送られた名手
  const last = [...state.chronicle].reverse().find((e) => e.kind === 'death' && e.text.includes('名手だった'));
  const m = last?.text.match(/^(?:「(.+?)」)?(.+?)（/);
  return m ? `${m[1] ? `「${m[1]}」` : ''}${m[2]}の名は、草原の風だけがおぼえている。` : null;
}

/** 物語の文（古いことから順に、最大 6 つ）。遊んでいる途中は空 */
export function getTale(state: GameState): string[] {
  if (state.status === 'playing') return [];
  const st = state.stats;
  const lines: string[] = [];
  const from = state.chronicle[0]?.text.match(/^(.+?)で、/)?.[1];
  const moves = state.chronicle.filter((e) => e.kind === 'migration').length;
  const tribe = state.tribeName ?? '小さな部族';
  const to = state.region.name;
  lines.push(
    moves === 0 ? `${tribe}は、${to}をはなれることなく生きた。`
      : from && from !== to ? `${from}に生まれた${tribe}は、${moves} 度の旅のすえ、${to}にたどりついた。`
      : `${tribe}は、${moves} 度の旅をして、${to}に火をともした。`,
  );

  const extra: string[] = [];
  if (state.legendsSlain.length > 0) extra.push(`伝説の獣「${state.legendsSlain.map((id) => getLegendDef(id).name).join('」「')}」をたおした夜のことは、いまも歌になっている。`);
  if ((st.deepestCave ?? 0) >= BALANCE.cave.maxDepth) extra.push('洞窟のいちばん奥で、はじまりの壁画に、自分たちの手形をならべた。');
  const pacts = TRIBES.filter((t) => state.neighbors.some((n) => n.pact && n.id === t.id)).map((t) => t.name);
  if (pacts.length > 0) extra.push(`${pacts.join('と')}とは、かたい盟約で結ばれていた。`);
  else if (st.merges > 0) extra.push('よその火のそばにいた者たちも、いつしか家族になっていた。');
  if (st.perfectWinters > 0) extra.push(st.perfectWinters === 1 ? 'ひとりも欠けずに越えた冬が、いちどだけあった。' : `ひとりも欠けずに越えた冬が、${st.perfectWinters} 度もあった。`);
  const prey = (Object.entries(st.kills) as [AnimalId, number][]).filter(([id, n]) => n > 0 && getAnimalDef(id).difficulty >= GREAT_PREY).sort((a, b) => b[1] - a[1])[0];
  if (prey) extra.push(prey[1] === 1 ? `いちどだけ、${getAnimalDef(prey[0]).name}をしとめた日のさわぎは、今も語り草だ。` : `${getAnimalDef(prey[0]).name}を ${prey[1]} 度もしとめた、おそれを知らない狩人たちだった。`);
  const hero = heroLine(state);
  if (hero) extra.push(hero);
  if (st.births >= 3) extra.push(`${st.births} 人の子が生まれ、${st.deaths > 0 ? `${st.deaths} 人が土にかえった。` : '誰ひとり、欠けることはなかった。'}`);
  lines.push(...extra.slice(0, MAX_LINES - 2));

  const years = Math.floor(state.week / YEAR) + 1;
  lines.push(
    state.status === 'won' ? `そして ${years} 年目、${state.members.length} 人の火は、新しい時代を照らしはじめた。`
      : years === 1 ? 'たった 1 年にもみたない、けれどたしかにあった物語。'
      : `${years} 年目に火は消えた。けれど、灰の下にはまだ、ぬくもりが残っている。`,
  );
  return lines;
}
