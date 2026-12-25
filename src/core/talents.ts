// ネームドの才能（SPEC §3.4）。得意な仕事が一定のレベルになったら、2 つから 1 つを選ぶ。
import { BALANCE } from '../data/balance';
import { TALENTS } from '../data/talents';
import { record } from './chronicle';
import { skillLevel, workLabel } from './named';
import { getAgeStage } from './population';
import type { AgeStage, GameState, Member, TalentDef, TurnResult } from './types';

export function getTalentDef(id: string | undefined): TalentDef | undefined {
  return TALENTS.find((t) => t.id === id);
}

function isReady(m: Member): boolean {
  return !!m.named && m.named.talent === undefined && skillLevel(m.named.skills[m.named.specialty]) >= BALANCE.named.talentLevel;
}

export interface TalentOffer {
  memberId: number;
  name: string;
  stage: AgeStage;
  /** 得意な仕事の名前 */
  work: string;
  options: TalentDef[];
}

/** 才能を選べるネームドがいれば、その 1 人と候補 */
export function getTalentOffer(state: GameState): TalentOffer | null {
  if (state.status !== 'playing') return null;
  const m = state.members.find(isReady);
  if (!m?.named) return null;
  const work = m.named.specialty;
  return { memberId: m.id, name: m.name, stage: getAgeStage(m), work: workLabel(work), options: TALENTS.filter((t) => t.work === work) };
}

export function chooseTalent(state: GameState, memberId: number, id: string): TurnResult {
  const def = getTalentDef(id);
  const target = state.members.find((m) => m.id === memberId);
  if (state.status !== 'playing' || !def || !target || !isReady(target) || def.work !== target.named!.specialty) return { state, log: [] };
  const s = structuredClone(state);
  const m = s.members.find((x) => x.id === memberId)!;
  m.named!.talent = def.id;
  record(s, 'named', `${m.name}の才能「${def.name}」が花ひらいた。`);
  return { state: s, log: [{ tone: 'good', text: `${m.name}の才能「${def.name}」が花ひらいた！（${def.effect}）` }] };
}
