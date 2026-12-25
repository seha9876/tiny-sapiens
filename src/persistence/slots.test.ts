// 2 つのセーブの場所（SPEC §34）
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { newGame, newScenario } from '../core';
import { exportBackup, importBackup } from './backup';
import { clearSave, loadGame, saveGame } from './save';

let map: Map<string, string>;
beforeEach(() => {
  map = new Map();
  vi.stubGlobal('localStorage', { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v), removeItem: (k: string) => void map.delete(k) });
});
afterEach(() => vi.unstubAllGlobals());

it('シナリオと今日の部族は別の場所に残り、ふだんの部族を消さない', () => {
  const main = newGame(1);
  const side = newScenario('giants');
  saveGame(main);
  saveGame(side);
  expect(loadGame()).toEqual(main);
  expect(loadGame('side')).toEqual(side);
  saveGame({ ...newGame(2), daily: '2026-01-01' });
  expect(loadGame('side')?.daily).toBe('2026-01-01');
  const text = exportBackup(1)!;
  clearSave('side');
  expect(loadGame()).toEqual(main);
  expect(loadGame('side')).toBeNull();
  map.clear();
  expect(importBackup(text).ok).toBe(true);
  expect(loadGame('side')?.daily).toBe('2026-01-01');
  expect(loadGame()).toEqual(main);
});
