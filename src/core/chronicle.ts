// 年代記（部族の歴史）。SPEC §8.2。
import { BALANCE } from '../data/balance';
import { getCalendar } from './calendar';
import { getBonus } from './modifiers';
import { ageYears } from './population';
import { skillLevel, workLabel, WORK_IDS } from './named';
import type { ChronicleKind, GameState, Member } from './types';

/** 年代記に 1 件足す。300 件を超えたら、先頭の founding を残して古い順に捨てる（state は呼び出し側が所有するコピー） */
/** 年代記に 1 件足す。week を省くと今の週 */
export function record(state: GameState, kind: ChronicleKind, text: string, week: number = state.week): void {
  state.chronicle.push({ week, kind, text });
  while (state.chronicle.length > BALANCE.chronicle.max) {
    state.chronicle.splice(state.chronicle[0]?.kind === 'founding' ? 1 : 0, 1);
  }
}

/** 死因。hunt は獲物の名前を添える */
export type DeathCause = { type: 'hunt'; animal: string } | { type: 'weak' } | { type: 'age' } | { type: 'event' };

function causeText(cause: DeathCause): string {
  switch (cause.type) {
    case 'hunt':
      return `${cause.animal}にやられて`;
    case 'weak':
      return '衰弱で';
    case 'age':
      return '寿命で';
    case 'event':
      return '思いがけないできごとで';
  }
}

/** 死亡を記録する（埋葬の知恵もここで入れる）。名前や腕前がわかるうちに（removeMember の前に）呼ぶ */
export function recordDeath(state: GameState, m: Member, cause: DeathCause): void {
  let text = `${m.name}（${ageYears(m)} 歳）が${causeText(cause)}亡くなった。`;
  if (m.named) {
    const n = m.named;
    let best = WORK_IDS[0]!;
    for (const w of WORK_IDS) if (n.skills[w] > n.skills[best]) best = w;
    text += `${workLabel(best)} Lv${skillLevel(n.skills[best])} の名手だった。`;
  }
  record(state, 'death', text);
  // 埋葬: 亡くなった者 1 人ごとに知恵（原因を問わない）
  state.wisdom += getBonus(state.inventions, 'burialWisdom');
}

export interface ChronicleGroup {
  year: number;
  seasonName: string;
  entries: { weekOfSeason: number; kind: ChronicleKind; text: string }[];
}

/** UI 用。年・季節ごとにまとめ、新しい順に返す（中の記録も新しい順） */
export function getChronicle(state: Pick<GameState, 'chronicle'>): ChronicleGroup[] {
  const groups: ChronicleGroup[] = [];
  for (let i = state.chronicle.length - 1; i >= 0; i--) {
    const e = state.chronicle[i]!;
    const cal = getCalendar(e.week);
    let g = groups[groups.length - 1];
    if (!g || g.year !== cal.year || g.seasonName !== cal.seasonName) {
      g = { year: cal.year, seasonName: cal.seasonName, entries: [] };
      groups.push(g);
    }
    g.entries.push({ weekOfSeason: cal.weekOfSeason, kind: e.kind, text: e.text });
  }
  return groups;
}
