// 補正（掛け算）とボーナス（足し算）の合計。発明・設備・加護・伝説の獣の戦利品・起源・試練をまとめて見る。
import { BALANCE } from '../data/balance';
import { BLESSING_BONDS } from '../data/bonds';
import { BLESSINGS } from '../data/blessings';
import { INVENTIONS } from '../data/inventions';
import { KEEPSAKES } from '../data/keepsakes';
import { MEALS } from '../data/meals';
import { LEGENDS } from '../data/legends';
import { HUNT_STANCES } from '../data/stances';
import { ORIGINS } from '../data/origins';
import { REGIONS } from '../data/regions';
import { RITES } from '../data/rites';
import { STRUCTURES } from '../data/structures';
import { TALENTS } from '../data/talents';
import { TRIBES } from '../data/tribes';
import { TRIALS } from '../data/trials';
import type { BonusType, EffectSource, GameState, InventionId, ModifierTarget } from './types';

/** 補正のもとになる状態。発明の id の配列だけを渡してもよい */
export type ModSource = Partial<Pick<GameState, 'members' | 'inventions' | 'camp' | 'blessings' | 'legendsSlain' | 'origin' | 'trials' | 'huntStance' | 'neighbors' | 'region' | 'epilogueFrom' | 'week' | 'rite' | 'spear' | 'berries' | 'meal' | 'keepsake' | 'warmth'>>;

/** 勝ってから越えた冬の数。勝ったあとの物語でなければ 0 */
export function wintersSinceVictory(s: Partial<Pick<GameState, 'epilogueFrom' | 'week'>>): number {
  if (s.epilogueFrom === undefined || s.week === undefined) return 0;
  const year = BALANCE.calendar.weeksPerSeason * BALANCE.calendar.seasonsPerYear;
  return Math.floor(s.week / year) - Math.floor(s.epilogueFrom / year);
}

/** 大地の実りの割合。越えた冬で減り、寒さへの工夫で増える */
export function earthYield(s: Partial<Pick<GameState, 'epilogueFrom' | 'week' | 'warmth'>>): number {
  const E = BALANCE.epilogue;
  return E.yieldPerWinter ** wintersSinceVictory(s) * E.warmth.yieldMult ** (s.warmth ?? 0);
}

/** 冷えていく大地（SPEC §25） */
function coldEarth(s: ModSource): EffectSource[] {
  const n = wintersSinceVictory(s);
  const crop = earthYield(s);
  if (n === 0 && crop === 1) return [];
  return [{ modifiers: [{ target: 'gather', mult: crop }, { target: 'hunt', mult: crop }, { target: 'spoilage', mult: BALANCE.epilogue.rotPerWinter ** n }] }];
}

/** 今週の木の実つみの出来（SPEC §32） */
function berrySource(s: ModSource): EffectSource[] {
  const mult = s.berries && s.berries.week === s.week ? BALANCE.berries.rewards[s.berries.grade] : undefined;
  return mult ? [{ modifiers: [{ target: 'gather', mult }] }] : [];
}

/** 今週の槍投げで当てた数（SPEC §28） */
function spearSource(s: ModSource): EffectSource[] {
  const reward = s.spear && s.spear.week === s.week ? BALANCE.spear.rewards[s.spear.hits] : undefined;
  return reward ? [{ modifiers: [{ target: 'huntSuccess', mult: reward[0]! }, { target: 'hunt', mult: reward[1]! }] }] : [];
}

/** いま効いている補正のもとを、発明 → 土地 → 設備 → 加護とその結び → ネームドの才能 → 戦利品 → 形見 → 起源 → 盟約 → 行事 → 槍投げ → 木の実つみ → 狩りの構え → 食事の量 → 試練の順に集める */
function activeSources(src: readonly InventionId[] | ModSource): EffectSource[] {
  if (Array.isArray(src)) return INVENTIONS.filter((i) => src.includes(i.id));
  const s = src as ModSource;
  return [
    ...INVENTIONS.filter((i) => s.inventions?.includes(i.id)),
    ...REGIONS.filter((d) => d.id === s.region?.id).map((d) => d.feature),
    ...STRUCTURES.filter((d) => s.camp?.structures.includes(d.id)),
    ...BLESSINGS.filter((d) => s.blessings?.includes(d.id)),
    ...BLESSING_BONDS.filter((d) => d.pair.every((id) => s.blessings?.includes(id))),
    ...(s.members ?? []).flatMap((m) => (m.named?.talent ? TALENTS.filter((t) => t.id === m.named!.talent) : [])),
    ...LEGENDS.filter((d) => s.legendsSlain?.includes(d.id)),
    ...KEEPSAKES.filter((d) => d.id === s.keepsake),
    ...ORIGINS.filter((d) => d.id === s.origin),
    ...TRIBES.filter((d) => s.neighbors?.some((n) => n.pact && n.id === d.id)).map((d) => d.pact),
    ...RITES.filter((d) => s.rite && s.week !== undefined && s.week < s.rite.until && d.id === s.rite.id),
    ...spearSource(s),
    ...berrySource(s),
    ...HUNT_STANCES.filter((d) => d.id === s.huntStance),
    ...MEALS.filter((d) => d.id === s.meal),
    ...TRIALS.filter((d) => s.trials?.includes(d.id)),
    ...coldEarth(s),
  ];
}

/** 効いている補正を target ごとに掛け合わせる */
export function getModifier(src: readonly InventionId[] | ModSource, target: ModifierTarget): number {
  let m = 1;
  for (const e of activeSources(src)) {
    for (const mod of e.modifiers ?? []) if (mod.target === target) m *= mod.mult;
  }
  return m;
}

/** 効いているボーナス（倍率ではない足し込みの効果）を type ごとに合計する */
export function getBonus(src: readonly InventionId[] | ModSource, type: BonusType): number {
  let total = 0;
  for (const e of activeSources(src)) {
    for (const b of e.bonuses ?? []) if (b.type === type) total += b.amount;
  }
  return total;
}
