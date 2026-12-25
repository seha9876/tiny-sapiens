// 部族の起源（SPEC §19）のテスト
import { describe, expect, it } from 'vitest';
import { ORIGINS } from '../data/origins';
import { getRegionDef } from './defs';
import { listOrigins } from './origins';
import { getAgeStage } from './population';
import { computeScore } from './score';
import { newGame } from './setup';
import type { GameState } from './types';

const count = (s: GameState, stage: string) => s.members.filter((m) => getAgeStage(m) === stage).length;

describe('起源ごとの最初の状態', () => {
  it('指定しなければ旅の民', () => {
    expect(newGame(1).origin).toBe('wanderers');
  });

  it('語り部の一族は老人 3 人・大人 3 人・知恵 8', () => {
    const s = newGame(1, 'normal', { origin: 'sages' });
    expect([count(s, 'adult'), count(s, 'elder'), s.wisdom]).toEqual([3, 3, 8]);
  });

  it('さいごのふたりは大人 2 人だけで、食料 +10', () => {
    const s = newGame(1, 'normal', { origin: 'last_two' });
    expect(s.members).toHaveLength(2);
    expect(count(s, 'adult')).toBe(2);
    expect(s.food).toBe(newGame(1).food + 10);
  });

  it('森の民は薬草 2、オオカミの友はオオカミの子がいる', () => {
    expect(newGame(1, 'normal', { origin: 'forest' }).materials.herb).toBe(2);
    expect(newGame(1, 'normal', { origin: 'wolf_friends' }).flags).toEqual(['wolf_pup']);
  });

  it('水辺の民は、どのシードでも水辺からはじまる', () => {
    for (let seed = 1; seed <= 50; seed++) {
      expect(getRegionDef(newGame(seed, 'normal', { origin: 'river' }).region.id).water).toBe(true);
    }
  });
});

describe('解放と得点', () => {
  it('実績がないと旅の民と森の民だけが選べて、ほかはヒントが出る', () => {
    const list = listOrigins({});
    expect(list.filter((o) => o.unlocked).map((o) => o.id)).toEqual(['wanderers', 'forest']);
    for (const o of list.filter((x) => !x.unlocked)) expect(o.unlockHint).toContain('解放');
  });

  it('実績を解除すると選べる', () => {
    const all = Object.fromEntries(ORIGINS.flatMap((o) => (o.unlock ? [[o.unlock, {}]] : [])));
    expect(listOrigins(all).every((o) => o.unlocked && o.unlockHint === null)).toBe(true);
  });

  it('さいごのふたりは得点が ×1.5', () => {
    const s = newGame(1);
    expect(computeScore({ ...s, origin: 'last_two' }).multiplier).toBeCloseTo(computeScore(s).multiplier * 1.5);
  });
});
