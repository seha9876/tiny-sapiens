import { expect, it } from 'vitest';
import { berryPlan, finishBerries, getBerryView } from './berries';
import { clampAssignments } from './commands';
import { finishKnapping, getKnapView } from './knapping';
import { newGame } from './setup';
import { getTrackView } from './tracking';

it('わざは 1 週に 1 つだけ。次の週には、ほかのわざができる', () => {
  const s = { ...newGame(1), week: 8 };
  const a = clampAssignments(s, { gather: 1, hunt: 0, craft: 1, scout: 1 });
  expect([getBerryView(s, a), getKnapView(s, a), getTrackView(s, a)].map((v) => v?.weeksLeft)).toEqual([0, 0, 0]);
  const done = finishBerries(s, a, berryPlan(s).map((_, i) => i));
  expect([getKnapView(done, a), getTrackView(done, a)].map((v) => v?.weeksLeft)).toEqual([1, 1]);
  expect(finishKnapping(done, a, ['soft'])).toBe(done);
  const next = { ...done, week: 9 };
  expect([getKnapView(next, a), getTrackView(next, a)].map((v) => v?.weeksLeft)).toEqual([0, 0]);
});
