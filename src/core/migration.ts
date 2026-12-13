import { BALANCE } from '../data/balance';
import { REGIONS } from '../data/regions';
import { createRng, float, pick } from './rng';
import type { GameState, TurnResult } from './types';

export function canMigrate(state: GameState): boolean {
  return state.status === 'playing' && state.scoutProgress >= BALANCE.scout.threshold;
}

export function migrate(state: GameState): TurnResult {
  if (!canMigrate(state)) {
    return { state, log: [{ tone: 'info', text: 'まだ新しい土地の手がかりが足りない。' }] };
  }
  const s = structuredClone(state);
  const rng = createRng(s.rngState);
  const name = pick(rng, REGIONS.filter((r) => r !== s.region.name)) ?? s.region.name;
  const abundance = Math.round(float(rng, BALANCE.abundance.newRegionMin, BALANCE.abundance.newRegionMax) * 100) / 100;
  s.region = { name, abundance, maxAbundance: abundance };
  s.scoutProgress = 0;
  s.migrating = true;
  s.rngState = rng.state;
  return {
    state: s,
    log: [{ tone: 'event', text: `${name}へ移住することにした！ 引っ越しの間、採集と狩猟は思うように進まない。` }],
  };
}
