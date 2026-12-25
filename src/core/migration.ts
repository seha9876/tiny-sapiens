import { BALANCE } from '../data/balance';
import { dismantleCamp } from './camp';
import { record } from './chronicle';
import { getAnimalDef, getRegionDef } from './defs';
import { rollPrey } from './hunting';
import { clearLegend, getLegendDef } from './legends';
import { createRng } from './rng';
import { leaveNeighbors } from './tribes';
import type { GameState, LogEntry, TurnResult } from './types';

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
  record(s, 'migration', `${def.name}へ移り住んだ。`);
  const log: LogEntry[] = [
    { tone: 'event', text: `${def.name}へ移住することにした！ 引っ越しの間、採集と狩猟は思うように進まない。` },
    { tone: 'info', text: `このあたりでは${getAnimalDef(s.prey).name}の気配がする。` },
  ];
  dismantleCamp(s, log);
  if (s.legend) {
    log.push({ tone: 'info', text: `「${getLegendDef(s.legend.id).name}」のなわばりから離れた。` });
    clearLegend(s);
  }
  // 近くの部族とは、仲が半分になり、離ればなれになることもある（乱数は獲物の抽選のあと）
  leaveNeighbors(s, rng, log);
  s.rngState = rng.state;
  return { state: s, log };
}

/** 候補を見送って、偵察をやり直す */
export function discardMigrationOptions(state: GameState): TurnResult {
  if (!canMigrate(state)) return { state, log: [] };
  const s = structuredClone(state);
  s.migrationOptions = [];
  s.scoutProgress = 0;
  return { state: s, log: [{ tone: 'info', text: `候補の土地は見送った。偵察は 0/${BALANCE.scout.threshold} からやり直し。` }] };
}
