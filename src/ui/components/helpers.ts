import { canMigrate, type GameState } from '../../core';

/** 移住ボタンを出すか。判定は core に任せる */
export function canMigrateNow(s: GameState): boolean {
  return s.status === 'playing' && canMigrate(s);
}

/** 難しさ（1〜5）を ★ で表す */
export function stars(n: number): string {
  return '★'.repeat(n) + '☆'.repeat(Math.max(0, 5 - n));
}
