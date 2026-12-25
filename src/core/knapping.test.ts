// 石割り（SPEC §35）のテスト
import { describe, expect, it } from 'vitest';
import { BALANCE } from '../data/balance';
import { clampAssignments } from './commands';
import { finishKnapping, getKnapView, knapState, type KnapBlow } from './knapping';
import { newGame } from './setup';
import type { Difficulty } from './types';

const plan = { gather: 0, hunt: 0, craft: 2, scout: 0 };
const base = (week = 5) => ({ ...newGame(1), week });
const stones = Array.from({ length: 400 }, (_, i) => ({ seed: i + 1, week: 5, difficulty: 'normal' as Difficulty }));
const rep = (b: KnapBlow, n: number): KnapBlow[] => Array(n).fill(b);

describe('石割り', () => {
  it('そっと打つだけなら割れず、出来は 1 どまり', () => {
    for (const difficulty of ['easy', 'normal', 'hard'] as Difficulty[]) for (const s of stones) {
      expect(knapState({ ...s, difficulty }, rep('soft', 5))).toMatchObject({ broken: false, over: true, grade: 1 });
    }
  });

  it('強く打ちつづけると、割れることも、最高の刃になることもある', () => {
    const four = stones.map((s) => knapState(s, rep('hard', 4)));
    const broken = four.filter((x) => x.broken).length / four.length;
    expect(broken).toBeGreaterThan(0.4);
    expect(broken).toBeLessThan(0.9);
    for (const x of four) expect(x.grade).toBe(x.broken ? 0 : 3);
  });

  it('音をたよりにやめると、むやみに打つより道具がふえる', () => {
    const reward = (g: number) => BALANCE.knapping.rewards[g]!;
    const mean = (f: (s: (typeof stones)[number]) => number) => stones.reduce((n, s) => n + reward(f(s)), 0) / stones.length;
    const listen = mean((s) => {
      const blows: KnapBlow[] = [];
      for (;;) {
        const now = knapState(s, blows);
        if (now.over || now.grade >= 3 || (now.grade >= 1 && now.danger >= 2 && (now.danger === 3 || now.sharp + now.blowsLeft < BALANCE.knapping.grades[now.grade]!))) return now.grade;
        blows.push(now.danger >= 2 ? 'soft' : 'hard');
      }
    });
    const blind = Math.max(...[0, 1, 2, 3, 4, 5].map((h) => mean((s) => knapState(s, [...rep('hard', h), ...rep('soft', 5 - h)]).grade)));
    expect(listen).toBeGreaterThan(blind * 1.15);
  });

  it('割れたあとの打ち方は数えず、回数もこえない', () => {
    const s = stones.find((x) => knapState(x, rep('hard', 3)).broken)!;
    expect(knapState(s, rep('hard', 5))).toEqual(knapState(s, rep('hard', 3)));
    expect(knapState(stones[0]!, rep('soft', 9))).toEqual(knapState(stones[0]!, rep('soft', 5)));
  });

  it('道具がその場でふえ、間をあけないとまたできない。誰も道具を作らない週は出ない', () => {
    const s = base();
    const a = clampAssignments(s, plan);
    const done = finishKnapping(s, a, rep('soft', 5));
    expect(done.tools).toBeCloseTo(s.tools + BALANCE.knapping.rewards[1]!);
    expect(done.rngState).toBe(s.rngState);
    expect(finishKnapping(done, a, rep('soft', 5))).toBe(done);
    expect(finishKnapping(s, a, [])).toBe(s);
    expect(getKnapView({ ...done, week: 5 + BALANCE.knapping.cooldownWeeks }, a)!.weeksLeft).toBe(0);
    const nobody = { ...s, members: s.members.filter((m) => !m.named) };
    expect(getKnapView(nobody, clampAssignments(nobody, { ...plan, craft: 0 }))).toBeNull();
  });
});
