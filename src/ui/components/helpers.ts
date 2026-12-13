import { canMigrate, type GameState } from '../../core';

/** 移住ボタンを出すか。判定は core に任せる */
export function canMigrateNow(s: GameState): boolean {
  return s.status === 'playing' && canMigrate(s);
}
