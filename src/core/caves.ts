// 洞窟たんけん（SPEC §30）。ネームドを 1 人送り、進むか引き返すかを決める。
// 道と結果は、たんけんごとのシードから決まる（読みなおしても変わらない）。本流の乱数は、はじめるときも使わない。
import { BALANCE } from '../data/balance';
import { CAVE_ACCIDENTS, CAVE_FINDS, CAVE_RISKS } from '../data/caves';
import { record } from './chronicle';
import { gainExp, skillLevel } from './named';
import { getAgeStage, isAssignable } from './population';
import { grantReward, rewardText } from './quests';
import { chance, createRng, float, pick, weightedPick } from './rng';
import type { AgeStage, CaveFindId, CaveRiskId, GameState, LogEntry, MaterialId, Member, QuestReward, TurnResult } from './types';

const C = BALANCE.cave;

const mix = (a: number, b: number) => Math.imul(a ^ (b + 0x9e3779b9), 0x85ebca6b) ^ (a >>> 13);

interface Path {
  find: CaveFindId;
  risk: CaveRiskId;
  sign: string;
  amount: number;
  danger: number;
}

function pathsAt(seed: number, depth: number, scoutLevel: number): Path[] {
  const rng = createRng(mix(seed, depth));
  const finds = [...CAVE_FINDS];
  const risks = [...CAVE_RISKS];
  return Array.from({ length: 2 }, () => {
    const find = pick(rng, finds)!;
    finds.splice(finds.indexOf(find), 1);
    const risk = weightedPick(rng, risks, (r) => r.weight)!;
    risks.splice(risks.indexOf(risk), 1);
    const raw = find.unit * risk.amount * (1 + C.amountPerDepth * depth) * float(rng, 0.85, 1.15);
    return {
      find: find.id,
      risk: risk.id,
      sign: `${find.hint}。${pick(rng, risk.signs)!}`,
      amount: Math.max(1, Math.round(raw)),
      danger: Math.min(0.9, (risk.danger + C.dangerPerDepth * depth) * (1 - C.skillGuard * (scoutLevel - 1))),
    };
  });
}

const heroOf = (s: GameState): Member | undefined => s.members.find((m) => m.id === s.cave?.heroId);
const scoutLevelOf = (m: Member | undefined): number => (m?.named ? skillLevel(m.named.skills.scout) : 1);

function addReward(a: QuestReward, b: QuestReward): QuestReward {
  const materials: Partial<Record<MaterialId, number>> = { ...a.materials };
  for (const [id, n] of Object.entries(b.materials ?? {}) as [MaterialId, number][]) materials[id] = (materials[id] ?? 0) + n;
  const out: QuestReward = { materials };
  for (const k of ['food', 'wisdom', 'tools'] as const) if (a[k] || b[k]) out[k] = (a[k] ?? 0) + (b[k] ?? 0);
  return out;
}

function halve(r: QuestReward): QuestReward {
  const materials: Partial<Record<MaterialId, number>> = {};
  for (const [id, n] of Object.entries(r.materials ?? {}) as [MaterialId, number][]) if (Math.floor(n / 2) > 0) materials[id] = Math.floor(n / 2);
  const out: QuestReward = { materials };
  for (const k of ['food', 'wisdom', 'tools'] as const) if (r[k] && Math.floor(r[k]! / 2) > 0) out[k] = Math.floor(r[k]! / 2);
  return out;
}

export interface CaveView {
  /** たんけんの最中なら、その様子 */
  active: {
    hero: string;
    heroId: number;
    stage: AgeStage;
    depth: number;
    maxDepth: number;
    /** 直前に見つけたもの */
    found: string;
    loot: string;
    paths: { sign: string; risk: CaveRiskId; riskLabel: string }[];
  } | null;
  /** 送り出せるネームド */
  heroes: { id: number; name: string; stage: AgeStage; scoutLevel: number; health: number }[];
  cost: number;
  ok: boolean;
  reason?: string;
}

export function getCaveView(state: GameState): CaveView {
  const heroes = state.members
    .filter((m) => m.named && isAssignable(m) && m.health >= C.minHealth)
    .map((m) => ({ id: m.id, name: m.name, stage: getAgeStage(m), scoutLevel: scoutLevelOf(m), health: Math.round(m.health) }));
  const wait = state.lastCaveWeek === undefined ? 0 : state.lastCaveWeek + C.cooldownWeeks - state.week;
  const reason = state.status !== 'playing' ? 'ゲームは終わっている'
    : state.week < C.fromWeek ? `あと ${C.fromWeek - state.week} 週で、洞窟が見つかりそうだ`
    : wait > 0 ? `あと ${wait} 週で、またもぐれる`
    : state.food < C.foodCost ? `食料が ${C.foodCost} 必要`
    : heroes.length === 0 ? '元気なネームドがいない'
    : undefined;
  const hero = heroOf(state);
  const c = state.cave;
  return {
    active: c && hero ? {
      heroId: hero.id,
      hero: hero.name,
      stage: getAgeStage(hero),
      depth: c.depth,
      maxDepth: C.maxDepth,
      found: c.found,
      loot: rewardText(c.loot),
      paths: pathsAt(c.seed, c.depth, scoutLevelOf(hero)).map((p) => ({ sign: p.sign, risk: p.risk, riskLabel: CAVE_RISKS.find((r) => r.id === p.risk)!.label })),
    } : null,
    heroes,
    cost: C.foodCost,
    ok: reason === undefined && !c,
    reason,
  };
}

/** たんけんをはじめる */
export function enterCave(state: GameState, heroId: number): GameState {
  const v = getCaveView(state);
  if (!v.ok || !v.heroes.some((h) => h.id === heroId)) return state;
  const s = structuredClone(state);
  s.food -= C.foodCost;
  s.cave = { heroId, depth: 0, seed: mix(mix(s.seed, s.week), heroId) >>> 0, loot: {}, found: '' };
  s.lastCaveWeek = s.week;
  return s;
}

/** 持ち帰ったものを部族のものにして、たんけんを終える（state は呼び出し側が所有するコピー） */
export function closeCave(s: GameState, log: LogEntry[], loot: QuestReward): void {
  const hero = heroOf(s);
  const depth = s.cave?.depth ?? 0;
  delete s.cave;
  if (!hero) return;
  grantReward(s, loot);
  s.stats.deepestCave = Math.max(s.stats.deepestCave ?? 0, depth);
  hero.health = Math.max(1, hero.health - C.fatiguePerDepth * depth);
  gainExp(s, hero, 'scout', depth, log);
}

/** 引き返す */
export function leaveCave(state: GameState): TurnResult {
  if (!state.cave) return { state, log: [] };
  const s = structuredClone(state);
  const { loot, depth } = s.cave!;
  const name = heroOf(s)?.name ?? '仲間';
  const text = rewardText(loot);
  const log: LogEntry[] = [{ tone: text ? 'good' : 'info', text: text ? `${name}が、洞窟の ${depth} の間から帰ってきた！（${text}）` : `${name}は、入り口で引き返してきた。` }];
  closeCave(s, log, loot);
  if (depth >= C.recordDepth) record(s, 'event', `${name}が、洞窟の ${depth} の間まで行って帰ってきた。`);
  return { state: s, log };
}

/** index 番目の道を進む。しくじると、持ち物の半分を失ってケガをして帰る */
export function goDeeper(state: GameState, index: number): TurnResult {
  const c = state.cave;
  const hero = heroOf(state);
  const path = c && hero ? pathsAt(c.seed, c.depth, scoutLevelOf(hero))[index] : undefined;
  if (!c || !hero || !path) return { state, log: [] };
  const s = structuredClone(state);
  const cave = s.cave!;
  const h = heroOf(s)!;
  const rng = createRng(mix(mix(cave.seed, cave.depth + 101), index));
  if (chance(rng, path.danger)) {
    const kept = halve(cave.loot);
    const text = rewardText(kept);
    const log: LogEntry[] = [{ tone: 'bad', text: `${pick(rng, CAVE_ACCIDENTS)!}${h.name}はケガをしながら、なんとか逃げ帰った。${text ? `（持ち帰れたもの: ${text}）` : '（なにも持ち帰れなかった）'}`, scene: 'event' }];
    h.injured = true;
    closeCave(s, log, kept);
    record(s, 'event', `${h.name}が、洞窟でケガをして帰ってきた。`);
    return { state: s, log };
  }
  const def = CAVE_FINDS.find((f) => f.id === path.find)!;
  const reward = def.toReward(path.amount);
  cave.loot = addReward(cave.loot, reward);
  cave.depth += 1;
  cave.found = `${def.name}を見つけた！（${rewardText(reward)}）`;
  if (cave.depth < C.maxDepth) return { state: s, log: [] };
  // いちばん奥
  const loot = addReward(cave.loot, C.treasure);
  const log: LogEntry[] = [{ tone: 'good', text: `${h.name}は、いちばん奥の間で、見わたすかぎりの古い壁画にたどりついた！（${rewardText(loot)}）`, scene: 'quest', prelude: 'たいまつの火が、広い壁を照らしだす…' }];
  closeCave(s, log, loot);
  record(s, 'event', `${h.name}が、洞窟のいちばん奥で、はじまりの壁画を見つけた。`);
  return { state: s, log };
}
