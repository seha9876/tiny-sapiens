import { BALANCE } from '../data/balance';
import { NAMES } from '../data/names';
import { pick, type Rng } from './rng';
import type { AgeStage, GameState, Member } from './types';

export function getAgeStage(member: Pick<Member, 'ageWeeks'>): AgeStage {
  if (member.ageWeeks < BALANCE.age.adultFromWeeks) return 'child';
  if (member.ageWeeks < BALANCE.age.elderFromWeeks) return 'adult';
  return 'elder';
}

/** 歳（48 週 = 1 歳） */
export function ageYears(member: Pick<Member, 'ageWeeks'>): number {
  return Math.floor(member.ageWeeks / BALANCE.calendar.weeksPerSeason / BALANCE.calendar.seasonsPerYear);
}

export function isAssignable(member: Member): boolean {
  return !member.injured && getAgeStage(member) !== 'child';
}

export function getAssignableMembers(state: Pick<GameState, 'members'>): Member[] {
  return state.members.filter(isAssignable);
}

/** 人数で割り振る対象（ネームドでなく、ケガのない大人・老人） */
export function getUnnamedAssignable(state: Pick<GameState, 'members'>): Member[] {
  return state.members.filter((m) => !m.named && isAssignable(m));
}

/** 割り振りの人数の上限（ネームド以外の、割り振れる者の数） */
export function getAssignableCount(state: Pick<GameState, 'members'>): number {
  return getUnnamedAssignable(state).length;
}

/** 悲しみのあいだは作業効率が下がる（SPEC §3.2） */
export function isGrieving(member: Pick<Member, 'griefWeeks'>): boolean {
  return (member.griefWeeks ?? 0) > 0;
}

export function workEfficiency(member: Member): number {
  const stage = getAgeStage(member);
  const base = stage === 'adult' ? BALANCE.efficiency.adult : stage === 'elder' ? BALANCE.efficiency.elder : 0;
  return isGrieving(member) ? base * BALANCE.grief.efficiencyMult : base;
}

/** ネームド以外で割り振れる者の平均作業効率。いなければ 0 */
export function averageEfficiency(state: Pick<GameState, 'members'>): number {
  const list = getUnnamedAssignable(state);
  if (list.length === 0) return 0;
  return list.reduce((s, m) => s + workEfficiency(m), 0) / list.length;
}

/** 週あたりの死亡確率（寿命） */
export function lifespanDeathChance(ageWeeks: number): number {
  const L = BALANCE.lifespan;
  if (ageWeeks >= L.maxWeeks) return 1;
  if (ageWeeks < L.riskStartWeeks) return 0;
  return L.baseRisk + L.riskStepAdd * Math.floor((ageWeeks - L.riskStartWeeks) / L.riskStepWeeks);
}

/** 使われていない名前を優先して選ぶ */
export function pickName(rng: Rng, members: readonly Member[]): string {
  const used = new Set(members.map((m) => m.name));
  const free = NAMES.filter((n) => !used.has(n));
  return pick(rng, free.length > 0 ? free : NAMES) ?? 'ウホ';
}

/** state に新メンバーを追加して返す（state は呼び出し側が所有するコピー） */
export function addMember(state: GameState, rng: Rng, ageWeeks: number, health: number): Member {
  const m: Member = {
    id: state.nextMemberId,
    name: pickName(rng, state.members),
    ageWeeks,
    health,
    injured: false,
  };
  state.nextMemberId += 1;
  state.members.push(m);
  return m;
}

export function removeMember(state: GameState, id: number): void {
  const i = state.members.findIndex((m) => m.id === id);
  if (i >= 0) {
    state.members.splice(i, 1);
    state.stats.deaths += 1;
  }
}
