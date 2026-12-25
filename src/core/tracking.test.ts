// 足あとたどり（SPEC §36）のテスト
import { describe, expect, it } from 'vitest';
import { BALANCE } from '../data/balance';
import { clampAssignments } from './commands';
import { newGame } from './setup';
import { finishTracking, getTrackView, trackPath, trackState } from './tracking';
import type { Difficulty } from './types';

const T = BALANCE.tracking;
const plan = { gather: 0, hunt: 0, craft: 0, scout: 2 };
const base = (week = 5) => ({ ...newGame(1), week });

describe('足あとたどり', () => {
  it('道すじは、となりのマスへ 1 歩ずつ進み、同じマスを通らず、下の端から上の端へ着く', () => {
    for (const difficulty of ['easy', 'normal', 'hard'] as Difficulty[]) for (let seed = 1; seed <= 400; seed++) {
      const path = trackPath({ seed, week: 6, difficulty });
      expect(path).toEqual(trackPath({ seed, week: 6, difficulty }));
      expect(path).toHaveLength(T.steps[difficulty]);
      expect(new Set(path).size).toBe(path.length);
      expect(Math.floor(path[0]! / T.cols)).toBe(T.rows - 1);
      expect(Math.floor(path[path.length - 1]! / T.cols)).toBe(0);
      for (let i = 1; i < path.length; i++) {
        const [p, q] = [path[i - 1]!, path[i]!];
        expect(Math.abs((p % T.cols) - (q % T.cols)) + Math.abs(Math.floor(p / T.cols) - Math.floor(q / T.cols))).toBe(1);
      }
    }
  });

  it('まちがえるほど出来が下がり、まちがえすぎると見失う', () => {
    const path = trackPath(base());
    const wrong = 999;
    expect(trackState(path, path)).toMatchObject({ grade: 3, over: true });
    expect(trackState(path, [wrong, ...path]).grade).toBe(2);
    expect(trackState(path, [wrong, wrong, ...path]).grade).toBe(1);
    expect(trackState(path, [wrong, wrong, wrong, ...path])).toMatchObject({ grade: 0, steps: 0, over: true });
    expect(trackState(path, path.slice(0, 3))).toMatchObject({ steps: 3, over: false, grade: 0 });
  });

  it('その場で偵察と食料がふえ、間をあけないとまたできない', () => {
    const s = base();
    const a = clampAssignments(s, plan);
    const path = trackPath(s);
    const done = finishTracking(s, a, path);
    expect(done.scoutProgress).toBe(s.scoutProgress + T.rewards[3]!.scout);
    expect(done.food).toBe(s.food + T.rewards[3]!.food);
    expect(done.rngState).toBe(s.rngState);
    expect(finishTracking(done, a, path)).toBe(done);
    expect(getTrackView({ ...done, week: 5 + T.cooldownWeeks }, a)!.weeksLeft).toBe(0);
    // 見つける最後の 1 歩は残す
    expect(finishTracking({ ...s, scoutProgress: 95 }, a, path).scoutProgress).toBe(BALANCE.scout.threshold - 1);
  });

  it('誰も偵察に出ていない週と、移住先が見つかっている週は出ない', () => {
    const s = base();
    const nobody = { ...s, members: s.members.filter((m) => !m.named) };
    expect(getTrackView(nobody, clampAssignments(nobody, { ...plan, scout: 0 }))).toBeNull();
    expect(getTrackView({ ...s, migrationOptions: [{ id: 'highland', abundance: 1 } as never] }, clampAssignments(s, plan))).toBeNull();
  });
});
