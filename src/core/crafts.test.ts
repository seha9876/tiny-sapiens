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

it('最高の出来なら、その仕事のネームドだけが経験を積む', () => {
  const s = { ...newGame(1), week: 8 };
  const named = s.members.filter((m) => m.named);
  const withJob = { ...s, members: s.members.map((m) => (m.named ? { ...m, named: { ...m.named, job: m.id === named[0]!.id ? ('gather' as const) : ('hunt' as const) } } : m)) };
  const a = clampAssignments(withJob, { gather: 1, hunt: 0, craft: 0, scout: 0 });
  const items = berryPlan(withJob);
  const exp = (x: typeof withJob, i: number) => x.members.find((m) => m.id === named[i]!.id)!.named!.skills.gather;
  const best = finishBerries(withJob, a, items.flatMap((x, i) => (x.kind === 'ripe' ? [i] : [])));
  expect(getBerryView(withJob, a)!.pupils).toEqual([named[0]!.name]);
  expect(exp(best, 0) - exp(withJob, 0)).toBe(2);
  expect(exp(best, 1)).toBe(exp(withJob, 1));
  expect(exp(finishBerries(withJob, a, []), 0)).toBe(exp(withJob, 0));
});
