// シナリオ（SPEC §34）。短い物語のはじまりを作り、週の終わりに達成を判定する。純粋関数だけ。
import { BALANCE } from '../data/balance';
import { REGIONS } from '../data/regions';
import { SCENARIOS } from '../data/scenarios';
import { TRIBES } from '../data/tribes';
import { rollPrey } from './hunting';
import { getLegendDef } from './legends';
import { addMember } from './population';
import { createRng, int } from './rng';
import { newGame } from './setup';
import type { GameState, LogEntry, ScenarioDef, TurnResult } from './types';

export function getScenarioDef(id: string | undefined): ScenarioDef | undefined {
  return SCENARIOS.find((d) => d.id === id);
}

/** シナリオのはじまり。いつも同じ部族・土地・天候の流れになる */
export function newScenario(id: string): GameState {
  const def = getScenarioDef(id);
  if (!def) throw new Error(`unknown scenario: ${id}`);
  const p = def.setup;
  const s = newGame(def.seed, def.difficulty, { origin: p.origin });
  const rng = createRng(s.rngState);
  const I = BALANCE.initial;
  for (let i = 0; i < (p.adults ?? 0); i++) addMember(s, rng, int(rng, I.adultAgeMin, I.adultAgeMax), int(rng, I.healthMin, I.healthMax));
  s.week = def.startWeek;
  const region = REGIONS.find((r) => r.id === p.region);
  if (region) s.region = { ...s.region, id: region.id, name: region.name, abundance: BALANCE.abundance.initial, maxAbundance: BALANCE.abundance.initial };
  // 土地や季節が変わっているので、最初の獲物を選びなおす
  s.prey = rollPrey(rng, s.region.id, s.week);
  s.rngState = rng.state;
  s.scenario = { id: def.id, from: def.startWeek, until: def.startWeek + def.weeks };
  s.quest = null;
  if (p.food !== undefined) s.food = p.food;
  if (p.tools !== undefined) s.tools = p.tools;
  s.materials = { hide: p.hide ?? s.materials.hide, bone: p.bone ?? s.materials.bone, herb: p.herb ?? s.materials.herb };
  s.inventions = [...(p.inventions ?? [])];
  s.winterKind = p.winterKind ?? null;
  if (p.legend) {
    const hp = p.legendHp ?? getLegendDef(p.legend).hp;
    s.legend = { id: p.legend, hp, maxHp: hp, leaveWeek: s.scenario.until };
  }
  s.neighbors = TRIBES.filter((t) => p.neighbors?.includes(t.id)).map((t) => ({ id: t.id, relation: t.initialRelation, strength: t.strength, metWeek: s.week, lastTradePeriod: -1 }));
  s.stats.peakPopulation = s.members.length;
  s.history = [{ week: s.week, population: s.members.length, food: Math.round(s.food) }];
  s.chronicle = [{ week: s.week, kind: 'founding', text: `「${def.name}」— ${def.story}` }];
  return s;
}

function progressOf(s: GameState, def: ScenarioDef): number {
  switch (def.goal.metric) {
    case 'survive': return s.week >= s.scenario!.until ? 1 : 0;
    case 'population': return s.members.length;
    case 'inventions': return s.inventions.length;
    case 'food': return Math.floor(s.food);
    case 'mammoth': return s.stats.kills.mammoth ?? 0;
    case 'cave': return s.stats.deepestCave ?? 0;
    case 'legend': return s.legendsSlain.length;
    case 'pacts': return s.neighbors.filter((n) => n.pact).length;
  }
}

/** 週の終わりに呼ぶ。目標に届けば勝ち、期限が来れば終わり（state は呼び出し側が所有するコピー） */
export function checkScenario(s: GameState, log: LogEntry[]): void {
  const def = getScenarioDef(s.scenario?.id);
  if (!def || s.status !== 'playing') return;
  if (progressOf(s, def) >= def.goal.target) {
    s.status = 'won';
    log.push({ tone: 'good', text: `達成！ ${def.goalText}`, scene: 'quest', prelude: 'みんなの顔に、笑みがひろがる…' });
  } else if (s.week >= s.scenario!.until) {
    s.status = 'lost';
    log.push({ tone: 'bad', text: `時間切れ… 「${def.goalText}」には、とどかなかった。` });
  }
  if ((s.status as string) !== 'playing') {
    s.pendingEvent = null;
    s.blessingOffer = [];
  }
}

/** 週の途中の操作（発明・盟約・洞窟など）で目標に届いたら、その場で達成にする */
export function judgeScenario(r: TurnResult): TurnResult {
  const def = getScenarioDef(r.state.scenario?.id);
  if (!def || r.state.status !== 'playing' || def.goal.metric === 'survive' || progressOf(r.state, def) < def.goal.target) return r;
  const state = structuredClone(r.state);
  const log = [...r.log];
  checkScenario(state, log);
  return { state, log };
}

export interface ScenarioView {
  id: string;
  name: string;
  story: string;
  goalText: string;
  /** 「3/6」のような進み具合。生きのびる目標では空 */
  progress: string;
  weeksLeft: number;
  /** いま達成したときの ★（0〜3。終わっていれば結果） */
  stars: number;
  /** ★3・★2 の条件の文 */
  starTexts: string[];
}

function starsOf(s: GameState, def: ScenarioDef): number {
  if (s.status === 'lost') return 0;
  const value = def.goal.metric === 'survive' ? s.stats.deaths : s.week - s.scenario!.from;
  return value <= def.stars[0] ? 3 : value <= def.stars[1] ? 2 : 1;
}

/** ★ の条件の文（★3、★2 の順） */
function starTexts(def: ScenarioDef): string[] {
  return def.stars.map((n) => (def.goal.metric !== 'survive' ? `${n} 週以内` : n === 0 ? '誰も亡くならない' : `亡くなったのが ${n} 人まで`));
}

export function getScenarioView(s: GameState): ScenarioView | null {
  const def = getScenarioDef(s.scenario?.id);
  if (!def) return null;
  return {
    id: def.id, name: def.name, story: def.story, goalText: def.goalText,
    progress: def.goal.metric === 'survive' || def.goal.target === 1 ? '' : `${Math.min(def.goal.target, progressOf(s, def))}/${def.goal.target}`,
    weeksLeft: Math.max(0, s.scenario!.until - s.week),
    stars: starsOf(s, def),
    starTexts: starTexts(def),
  };
}

export interface ScenarioItem {
  id: string;
  name: string;
  story: string;
  goalText: string;
  weeks: number;
  difficulty: ScenarioDef['difficulty'];
  best: number;
  starTexts: string[];
}

/** タイトル画面用の一覧。best は、これまでの最高の ★ */
export function listScenarios(best: Record<string, number>): ScenarioItem[] {
  return SCENARIOS.map((d) => ({ id: d.id, name: d.name, story: d.story, goalText: d.goalText, weeks: d.weeks, difficulty: d.difficulty, best: best[d.id] ?? 0, starTexts: starTexts(d) }));
}
