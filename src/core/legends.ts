// 伝説の獣（SPEC §18）。何週もかけて追いつめ、倒すとずっと効く戦利品が手に入る。
import { BALANCE } from '../data/balance';
import { LEGEND_MOODS, LEGENDS } from '../data/legends';
import { getCalendar } from './calendar';
import { record } from './chronicle';
import { crewPower, headcount, type ClampedAssignments } from './commands';
import { fmt } from './format';
import { huntRisk } from './hunting';
import { formatMaterials } from './materials';
import { getModifier } from './modifiers';
import { chance, createRng, float, int, pick, type Rng } from './rng';
import type { GameState, LegendDef, LegendId, LogEntry, MaterialId } from './types';

export function getLegendDef(id: LegendId): LegendDef {
  const d = LEGENDS.find((x) => x.id === id);
  if (!d) throw new Error(`unknown legend: ${id}`);
  return d;
}

/** 今週の狩りの相手が伝説の獣か */
export function isHuntingLegend(state: Pick<GameState, 'legend' | 'huntTarget'>): boolean {
  return !!state.legend && state.huntTarget === 'legend';
}

/** 狩りの相手を切り替える（純粋関数）。伝説の獣がいなければ何もしない */
export function setHuntTarget(state: GameState, target: GameState['huntTarget']): GameState {
  if (state.status !== 'playing' || state.huntTarget === target || (target === 'legend' && !state.legend)) return state;
  return { ...state, huntTarget: target };
}

/** 獣の、今週のようす。セーブを読みなおしても変わらないよう、シードと週から決める */
function legendMood(state: Pick<GameState, 'seed' | 'week'>): { best: string; sign: string } {
  const rng = createRng(Math.imul(state.seed ^ 0x3c6ef372, 0x9e3779b1) ^ Math.imul(state.week + 1, 0xc2b2ae35));
  const mood = pick(rng, LEGEND_MOODS)!;
  return { best: mood.best, sign: mood.signs[int(rng, 0, mood.signs.length - 1)]! };
}

/** 今の構えが、獣のようすに合っているか */
export function readsLegend(state: Pick<GameState, 'seed' | 'week' | 'huntStance'>): boolean {
  return legendMood(state).best === (state.huntStance ?? 'normal');
}

/** 今週その獣と戦うときの、ケガ・死亡のもとの確率 */
export function legendRisk(state: Pick<GameState, 'seed' | 'week' | 'huntStance'>, def: LegendDef): Pick<LegendDef, 'injury' | 'fatal'> {
  const m = readsLegend(state) ? BALANCE.legend.readRisk : 1;
  return { injury: def.injury * m, fatal: def.fatal * m };
}

/** 1 週に与える傷の見込み（揺れと、ようすの読みをのぞく。画面で答えがわからないように）。実効人数 × 道具の補正 × 狩猟の補正 */
export function legendDamage(state: GameState, a: ClampedAssignments): number {
  const workers = headcount(state, a, 'gather') + headcount(state, a, 'hunt');
  const tool = workers > 0 ? 1 + BALANCE.tools.bonusMax * Math.min(1, state.tools / workers) : 1;
  const mig = state.migrating ? BALANCE.migration.yieldMult : 1;
  return crewPower(state, a, 'hunt') * BALANCE.legend.perPower * tool * getModifier(state, 'hunt') * mig;
}

/** 伝説の獣と戦う。倒したら true（state は呼び出し側が所有するコピー） */
export function fightLegend(state: GameState, rng: Rng, a: ClampedAssignments, crew: number, names: string[], log: LogEntry[]): boolean {
  const g = state.legend!;
  const def = getLegendDef(g.id);
  const L = BALANCE.legend;
  const hit = readsLegend(state);
  const read = hit ? '読みがぴたりと当たった。' : '';
  const dmg = legendDamage(state, a) * (hit ? L.readDamage : 1) * float(rng, L.rollMin, L.rollMax);
  g.hp = Math.max(0, g.hp - dmg);
  const base = { scene: 'hunt', animal: def.animal, legend: def.id, crew, prelude: `${crew}人で「${def.name}」に挑む…！` } as const;
  if (g.hp > 0) {
    log.push({ tone: 'event', text: `${read}「${def.name}」に ${fmt(dmg)} の傷を負わせた！（のこり ${Math.ceil(g.hp)}/${g.maxHp}）`, ...base });
    return false;
  }
  state.food += def.food;
  for (const [id, n] of Object.entries(def.drops) as [MaterialId, number][]) state.materials[id] += n;
  state.legendsSlain.push(def.id);
  log.push({ tone: 'good', text: `ついに「${def.name}」をたおした！ 食料 +${def.food}（${formatMaterials(def.drops)}）戦利品「${def.trophy}」（${def.effect}）`, ...base });
  record(state, 'legend', `${names.length > 0 ? names.join('・') : '狩人'}たちが、伝説の獣「${def.name}」をたおした！ 戦利品「${def.trophy}」を手に入れた。`);
  clearLegend(state);
  return true;
}

/** 伝説の獣がいなくなった状態にする */
export function clearLegend(state: GameState): void {
  state.legend = null;
  state.huntTarget = 'prey';
  state.nextLegendWeek = state.week + BALANCE.legend.cooldownWeeks;
}

/** 週を進めたあとに呼ぶ。時間切れなら去り、いなければ確率であらわれる */
export function updateLegend(state: GameState, rng: Rng, log: LogEntry[]): void {
  const L = BALANCE.legend;
  if (state.legend) {
    if (state.week >= state.legend.leaveWeek) {
      const name = getLegendDef(state.legend.id).name;
      log.push({ tone: 'info', text: `「${name}」は、どこかへ去っていった…。` });
      record(state, 'legend', `伝説の獣「${name}」は、どこかへ去っていった。`);
      clearLegend(state);
    }
    return;
  }
  if (state.week < Math.max(L.firstWeek, state.nextLegendWeek) || state.members.length < L.minPopulation) return;
  // まだたおしていないうちの、手ごろな 3 頭から選ぶ
  const pool = LEGENDS.filter((d) => !state.legendsSlain.includes(d.id)).sort((x, y) => x.hp - y.hp).slice(0, L.poolSize);
  if (pool.length === 0 || !chance(rng, L.chance)) return;
  const def = pick(rng, pool)!;
  const maxHp = Math.round(def.hp * (1 + L.hpPerYear * (getCalendar(state.week).year - 1)));
  state.legend = { id: def.id, hp: maxHp, maxHp, leaveWeek: state.week + L.stayWeeks };
  log.push({ tone: 'event', text: `伝説の獣「${def.name}」があらわれた！ ${def.description}（${L.stayWeeks} 週のあいだ、狩りの相手に選べる）`, scene: 'event', prelude: '大地が、ふるえている…' });
  record(state, 'legend', `伝説の獣「${def.name}」があらわれた。`);
}

export interface LegendView {
  id: LegendId;
  name: string;
  description: string;
  hp: number;
  maxHp: number;
  hpPercent: number;
  weeksLeft: number;
  targeted: boolean;
  /** 今週のようす。合う構えを読みとる手がかり */
  sign: string;
  /** 今の割り振りで 1 週に与える傷の見込み */
  damage: number;
  /** 今の割り振りで倒すまでの見込みの週。挑んでいなければ null */
  weeksToSlay: number | null;
  injuryPercent: number;
  fatalPercent: number;
  trophy: string;
  effect: string;
}

export function getLegendView(state: GameState, a: ClampedAssignments): LegendView | null {
  const g = state.legend;
  if (!g) return null;
  const def = getLegendDef(g.id);
  const damage = legendDamage(state, a);
  const risk = huntRisk(state, def, headcount(state, a, 'hunt'));
  return {
    id: g.id,
    name: def.name,
    description: def.description,
    hp: Math.ceil(g.hp),
    maxHp: g.maxHp,
    hpPercent: Math.round((g.hp / g.maxHp) * 100),
    weeksLeft: Math.max(0, g.leaveWeek - state.week),
    targeted: state.huntTarget === 'legend',
    sign: legendMood(state).sign,
    damage,
    weeksToSlay: damage > 0 ? Math.ceil(g.hp / damage) : null,
    injuryPercent: Math.round(risk.injury * 100),
    fatalPercent: Math.round(risk.fatal * 1000) / 10,
    trophy: def.trophy,
    effect: def.effect,
  };
}
