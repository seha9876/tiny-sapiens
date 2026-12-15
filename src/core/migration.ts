import { BALANCE } from '../data/balance';
import { record } from './chronicle';
import { getAnimalDef, getRegionDef } from './defs';
import { rollPrey } from './hunting';
import { createRng } from './rng';
import type { GameState, TurnResult } from './types';

/** 移住先の候補が見つかっているか（偵察ポイントが threshold に達すると候補ができる） */
export function canMigrate(state: GameState): boolean {
  return state.status === 'playing' && state.migrationOptions.length > 0;
}

/** 候補の index 番目の土地へ移住する */
export function migrate(state: GameState, index: number): TurnResult {
  const option = canMigrate(state) ? state.migrationOptions[index] : undefined;
  if (!option) {
    return { state, log: [{ tone: 'info', text: 'まだ移住先が見つかっていない。' }] };
  }
  const s = structuredClone(state);
  const rng = createRng(s.rngState);
  const def = getRegionDef(option.id);
  s.region = { id: def.id, name: def.name, abundance: option.abundance, maxAbundance: option.abundance };
  s.scoutProgress = 0;
  s.migrationOptions = [];
  s.migrating = true;
  // 獲物は新しい土地のものに変わる
  s.prey = rollPrey(rng, s.region.id, s.week);
  s.rngState = rng.state;
  record(s, 'migration', `${def.name}へ移り住んだ。`);
  return {
    state: s,
    log: [
      { tone: 'event', text: `${def.name}へ移住することにした！ 引っ越しの間、採集と狩猟は思うように進まない。` },
      { tone: 'info', text: `このあたりでは${getAnimalDef(s.prey).name}の気配がする。` },
    ],
  };
}

/** 候補を見送って、偵察をやり直す */
export function discardMigrationOptions(state: GameState): TurnResult {
  if (!canMigrate(state)) return { state, log: [] };
  const s = structuredClone(state);
  s.migrationOptions = [];
  s.scoutProgress = 0;
  return { state: s, log: [{ tone: 'info', text: `候補の土地は見送った。偵察は 0/${BALANCE.scout.threshold} からやり直し。` }] };
}
