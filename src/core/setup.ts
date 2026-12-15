import { BALANCE } from '../data/balance';
import { REGIONS } from '../data/regions';
import { addMember } from './population';
import { rollPrey, rollRegionOptions } from './hunting';
import { createRng, int, pick } from './rng';
import type { GameState, RegionId } from './types';

export function newGame(seed: number): GameState {
  const rng = createRng(seed);
  const I = BALANCE.initial;
  const start = pick(rng, REGIONS.filter((r) => r.start)) ?? REGIONS[0];
  if (!start) throw new Error('region table is empty');
  const state: GameState = {
    schemaVersion: 2,
    rngState: 0,
    week: 0,
    weather: 'sunny',
    prey: 'rabbit',
    members: [],
    nextMemberId: 1,
    food: I.food,
    tools: I.tools,
    wisdom: I.wisdom,
    inventions: [],
    scoutProgress: 0,
    region: {
      id: start.id,
      name: start.name,
      abundance: BALANCE.abundance.initial,
      maxAbundance: BALANCE.abundance.initial,
    },
    migrationOptions: [],
    migrating: false,
    status: 'playing',
    stats: { births: 0, deaths: 0, peakPopulation: 0 },
    lastAssignments: { gather: 0, hunt: 0, craft: 0, scout: 0, rest: 0 },
  };
  const health = () => int(rng, I.healthMin, I.healthMax);
  for (let i = 0; i < I.adults; i++) addMember(state, rng, int(rng, I.adultAgeMin, I.adultAgeMax), health());
  for (let i = 0; i < I.elders; i++) addMember(state, rng, I.elderAge, health());
  for (let i = 0; i < I.children; i++) addMember(state, rng, I.childAge, health());
  state.stats.peakPopulation = state.members.length;
  state.prey = rollPrey(rng, state.region.id, state.week);
  state.rngState = rng.state;
  return state;
}

/**
 * schemaVersion 1 のセーブ（土地に id がなく、獲物・移住先の候補がない）を 2 に変換する。
 * 土地は名前から引き当て、見つからなければ開始地の先頭にする。
 */
export function upgradeStateV1(old: unknown): GameState {
  const s = structuredClone(old) as Omit<GameState, 'schemaVersion' | 'region' | 'prey' | 'migrationOptions'> & {
    schemaVersion: number;
    region: { id?: RegionId; name: string; abundance: number; maxAbundance: number };
    prey?: GameState['prey'];
    migrationOptions?: GameState['migrationOptions'];
  };
  const def = REGIONS.find((r) => r.name === s.region.name) ?? REGIONS.find((r) => r.start) ?? REGIONS[0];
  if (!def) throw new Error('region table is empty');
  const rng = createRng(s.rngState);
  const state: GameState = {
    ...s,
    schemaVersion: 2,
    region: { ...s.region, id: def.id, name: def.name },
    prey: 'rabbit',
    migrationOptions: [],
  };
  state.prey = rollPrey(rng, def.id, state.week);
  if (state.scoutProgress >= BALANCE.scout.threshold) {
    state.migrationOptions = rollRegionOptions(rng, def.id, BALANCE.scout.options);
  }
  state.rngState = rng.state;
  return state;
}
