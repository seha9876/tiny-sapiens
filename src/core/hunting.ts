import { BALANCE } from '../data/balance';
import { REGIONS } from '../data/regions';
import { HUNT_STANCES } from '../data/stances';
import { getCalendar } from './calendar';
import { crewPower, headcount, type ClampedAssignments } from './commands';
import { getAnimalDef, getRegionDef } from './defs';
import { activeWinter, type ClimateState } from './climate';
import { getModifier, type ModSource } from './modifiers';
import { averageEfficiency } from './population';
import { float, weightedPick, type Rng } from './rng';
import type { AnimalDef, AnimalId, GameState, HuntStanceDef, HuntStanceId, RegionDef, RegionId, RegionOption, SeasonId } from './types';

export type DangerLevel = 'safe' | 'caution' | 'danger';

export const DANGER_LABELS: Record<DangerLevel, string> = { safe: '安全', caution: '注意', danger: '危険' };

export function getHuntStanceDef(id: HuntStanceId | undefined): HuntStanceDef {
  return HUNT_STANCES.find((d) => d.id === id) ?? HUNT_STANCES.find((d) => d.id === 'normal')!;
}

export function listHuntStances(): HuntStanceDef[] {
  return HUNT_STANCES;
}

/** 狩りの構えを変える（純粋関数） */
export function setHuntStance(state: GameState, id: HuntStanceId): GameState {
  if (state.status !== 'playing' || state.huntStance === id) return state;
  return { ...state, huntStance: getHuntStanceDef(id).id };
}

/** その季節に出会える獲物と重み。いなければウサギ */
export function seasonalFauna(regionId: RegionId, season: SeasonId): { animal: AnimalId; weight: number }[] {
  const list = getRegionDef(regionId).fauna.filter(
    (f) => !(getAnimalDef(f.animal).absentSeasons ?? []).includes(season),
  );
  return list.length > 0 ? list : [{ animal: 'rabbit', weight: 1 }];
}

/** その週の獲物を抽選する */
export function rollPrey(rng: Rng, regionId: RegionId, week: number): AnimalId {
  const list = seasonalFauna(regionId, getCalendar(week).season);
  return weightedPick(rng, list, (f) => f.weight)?.animal ?? 'rabbit';
}

/** 狩人 1 人あたりのケガ・死亡の確率 */
export function huntRisk(state: ModSource & Partial<ClimateState>, animal: Pick<AnimalDef, 'injury' | 'fatal'>, hunters: number): { injury: number; fatal: number } {
  // 獣の冬は、狩りの危険が増す
  let m = getModifier(state, 'huntInjury') * (activeWinter(state)?.huntInjury ?? 1);
  if (hunters >= BALANCE.hunt.groupSize) m *= BALANCE.hunt.groupInjuryMult;
  return { injury: animal.injury * m, fatal: animal.fatal * m };
}

/** 狩りの成功率。実効人数（crewPower）が minHunters に満たないと比例して下がる */
export function huntSuccessChance(state: GameState, a: Pick<ClampedAssignments, 'hunt'>): number {
  const crew = crewPower(state, a, 'hunt');
  if (crew <= 0) return 0;
  const animal = getAnimalDef(state.prey);
  const p = animal.success * Math.min(1, crew / animal.minHunters) * getModifier(state, 'huntSuccess');
  return Math.min(BALANCE.hunt.maxSuccess, p);
}

export interface HuntPreview {
  animal: AnimalDef;
  /** 狩人の人数（ネームドをふくむ） */
  hunters: number;
  /** 成功率（0〜1） */
  success: number;
  /** 成功率（%、整数。表示用） */
  successPercent: number;
  /** 人手が足りず成功率が下がっているか */
  shortHanded: boolean;
  /** 成功率が下がらない、ネームド以外の割り振り人数の目安（ネームドの狩人の分は引く。老人は半人前で数える） */
  needed: number;
  /** 1 人あたりのケガ・死亡の確率 */
  injury: number;
  fatal: number;
  /** 表示用（%） */
  injuryPercent: number;
  fatalPercent: number;
  /** しとめたら手に入る素材 */
  drops: AnimalDef['drops'];
}

/** 今週の狩りの見込み（UI 表示用） */
export function previewHunt(state: GameState, a: Pick<ClampedAssignments, 'hunt'>): HuntPreview {
  const animal = getAnimalDef(state.prey);
  const eff = averageEfficiency(state);
  const crew = crewPower(state, a, 'hunt');
  const hunters = headcount(state, a, 'hunt');
  const risk = huntRisk(state, animal, hunters);
  const success = huntSuccessChance(state, a);
  // ネームドの狩人がすでに出せる分を引いた、残りに必要なネームド以外の人数
  const namedPower = crew - a.hunt * eff;
  const remaining = animal.minHunters - namedPower;
  return {
    animal,
    hunters,
    success,
    successPercent: Math.round(success * 100),
    shortHanded: hunters > 0 && crew < animal.minHunters,
    needed: remaining <= 1e-9 ? 0 : eff > 0 ? Math.ceil(remaining / eff - 1e-9) : Math.ceil(remaining),
    injury: risk.injury,
    fatal: risk.fatal,
    injuryPercent: Math.round(risk.injury * 100),
    fatalPercent: Math.round(risk.fatal * 1000) / 10,
    drops: animal.drops,
  };
}

/** 成功したときの収穫の揺れ */
export function rollHuntYield(rng: Rng): number {
  return float(rng, BALANCE.hunt.rollMin, BALANCE.hunt.rollMax);
}

/** 土地の危険度。獲物の (ケガ率 + 死亡率 × 重み) の加重平均で決める */
export function regionDanger(def: RegionDef): DangerLevel {
  const D = BALANCE.danger;
  const total = def.fauna.reduce((t, f) => t + f.weight, 0);
  if (total <= 0) return 'safe';
  const score =
    def.fauna.reduce((t, f) => {
      const a = getAnimalDef(f.animal);
      return t + f.weight * (a.injury + a.fatal * D.fatalWeight);
    }, 0) / total;
  return score >= D.danger ? 'danger' : score >= D.caution ? 'caution' : 'safe';
}

export type RichnessLevel = 'poor' | 'normal' | 'rich';
export const RICHNESS_LABELS: Record<RichnessLevel, string> = { poor: '少ない', normal: 'ふつう', rich: '多い' };

export function richness(abundance: number): RichnessLevel {
  return abundance >= 1.05 ? 'rich' : abundance >= 0.85 ? 'normal' : 'poor';
}

export interface RegionInfo {
  id: RegionId;
  name: string;
  description: string;
  abundance: number;
  richness: RichnessLevel;
  richnessLabel: string;
  danger: DangerLevel;
  dangerLabel: string;
  /** 水辺か（釣りが効く） */
  water: boolean;
  /** 土地の特色 */
  feature: { name: string; effect: string };
  /** 出会う獲物。percent は 1 年を通した出現率（%、整数） */
  fauna: { animal: AnimalDef; percent: number }[];
}

/** 土地の情報（移住先の比較・現在地の表示用） */
export function getRegionInfo(id: RegionId, abundance: number): RegionInfo {
  const def = getRegionDef(id);
  const total = def.fauna.reduce((t, f) => t + f.weight, 0);
  const danger = regionDanger(def);
  const rich = richness(abundance);
  return {
    id,
    name: def.name,
    description: def.description,
    abundance,
    richness: rich,
    richnessLabel: RICHNESS_LABELS[rich],
    danger,
    dangerLabel: DANGER_LABELS[danger],
    water: def.water === true,
    feature: { name: def.feature.name, effect: def.feature.effect },
    fauna: [...def.fauna]
      .sort((x, y) => y.weight - x.weight)
      .map((f) => ({ animal: getAnimalDef(f.animal), percent: total > 0 ? Math.round((f.weight / total) * 100) : 0 })),
  };
}

/** 移住先の候補を作る（今いる土地は除く） */
export function rollRegionOptions(rng: Rng, currentId: RegionId, count: number): RegionOption[] {
  const pool = REGIONS.filter((r) => r.id !== currentId);
  const out: RegionOption[] = [];
  while (out.length < count && pool.length > 0) {
    const i = Math.floor(float(rng, 0, pool.length));
    const def = pool.splice(Math.min(i, pool.length - 1), 1)[0]!;
    out.push({ id: def.id, abundance: Math.round(float(rng, def.abundanceMin, def.abundanceMax) * 100) / 100 });
  }
  return out;
}
