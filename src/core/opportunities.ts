// 今週の好機（SPEC §29）。割り振りを変える理由を、週ごとに作る。
import { BALANCE } from '../data/balance';
import { OPPORTUNITIES } from '../data/opportunities';
import { getCalendar } from './calendar';
import { assignMembers, clampAssignments, type ClampedAssignments } from './commands';
import { getRegionDef } from './defs';
import { grantReward, rewardText } from './quests';
import { getAssignableMembers } from './population';
import { chance, createRng, weightedPick } from './rng';
import type { Assignments, GameState, LogEntry, OpportunityDef, QuestReward } from './types';

const O = BALANCE.opportunity;

export function getOpportunityDef(id: string | undefined): OpportunityDef | undefined {
  return OPPORTUNITIES.find((d) => d.id === id);
}

/** 今週の好機。週が変わっていれば無効 */
function currentOpportunity(s: GameState): OpportunityDef | undefined {
  return s.opportunity?.week === s.week ? getOpportunityDef(s.opportunity.id) : undefined;
}

function needed(s: GameState, def: OpportunityDef): number {
  return Math.max(1, Math.ceil(getAssignableMembers(s).length * def.share));
}

/** その仕事に就いている、動ける者の数（休養は、子どもとケガ人を数えない） */
function crewOf(s: GameState, a: ClampedAssignments, def: OpportunityDef): number {
  const able = new Set(getAssignableMembers(s).map((m) => m.id));
  return assignMembers(s, a)[def.work].filter((m) => able.has(m.id)).length;
}

/** 食料は人口に、偵察は今の進みに合わせた、実際のほうび */
function scaledReward(s: GameState, def: OpportunityDef): QuestReward {
  const { food, scout: _scout, ...rest } = def.reward;
  return food ? { ...rest, food: Math.round(food * s.members.length) } : rest;
}

function fullRewardText(s: GameState, def: OpportunityDef): string {
  const scout = def.reward.scout && s.migrationOptions.length === 0 ? `偵察 +${def.reward.scout}` : '';
  return [rewardText(scaledReward(s, def)), scout].filter(Boolean).join('・');
}

/**
 * 週を進めたあとに、新しい週の好機を決める（state は呼び出し側が所有するコピー）。
 * ほかの抽選がずれないように、本流の乱数は使わず、シードと週から作る。
 */
export function rollOpportunity(s: GameState): void {
  const prev = s.opportunity?.id;
  if (s.week < O.fromWeek || s.members.length < O.minMembers) return;
  const rng = createRng(Math.imul(s.seed ^ 0x51ed270b, 0x9e3779b1) ^ Math.imul(s.week + 1, 0x85ebca6b));
  if (!chance(rng, O.chance)) return;
  const season = getCalendar(s.week).season;
  const water = getRegionDef(s.region.id).water === true;
  const pool = OPPORTUNITIES.filter((d) => d.id !== prev && (!d.seasons || d.seasons.includes(season)) && (!d.water || water));
  const def = weightedPick(rng, pool, (d) => d.weight);
  if (def) s.opportunity = { id: def.id, week: s.week };
}

/** ターンの中で、人が集まっていればほうびを渡す。移動中は間に合わない */
export function settleOpportunity(s: GameState, a: ClampedAssignments, log: LogEntry[]): void {
  const def = currentOpportunity(s);
  if (!def || s.migrating || crewOf(s, a, def) < needed(s, def)) return;
  const text = fullRewardText(s, def);
  grantReward(s, scaledReward(s, def));
  if (def.reward.scout && s.migrationOptions.length === 0) {
    // 移住先の発見は、ふだんの偵察にまかせる（しきい値の手前で止める）
    s.scoutProgress = Math.max(s.scoutProgress, Math.min(BALANCE.scout.threshold - 1, s.scoutProgress + def.reward.scout));
  }
  s.stats.opportunities = (s.stats.opportunities ?? 0) + 1;
  log.push({ tone: 'good', text: `好機「${def.title}」をつかんだ！（${text}）`, scene: 'quest', prelude: def.text });
}

export interface OpportunityView {
  title: string;
  text: string;
  work: OpportunityDef['work'];
  need: number;
  have: number;
  met: boolean;
  reward: string;
}

export function getOpportunityView(s: GameState, assignments: Assignments): OpportunityView | null {
  const def = currentOpportunity(s);
  if (!def || s.status !== 'playing' || s.migrating) return null;
  const need = needed(s, def);
  const have = crewOf(s, clampAssignments(s, assignments), def);
  return { title: def.title, text: def.text, work: def.work, need, have, met: have >= need, reward: fullRewardText(s, def) };
}
