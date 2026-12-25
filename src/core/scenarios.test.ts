// シナリオ（SPEC §34）のテスト
import { describe, expect, it } from 'vitest';
import { SCENARIOS } from '../data/scenarios';
import { checkAchievements } from './achievements';
import { canContinue } from './epilogue';
import { checkScenario, getScenarioView, judgeScenario, listScenarios, newScenario } from './scenarios';
import { buildShareText } from './report';
import { advanceTurnWith } from './turn';

const plan = { gather: 3, hunt: 0, craft: 0, scout: 0 };

describe('シナリオ', () => {
  it('どれも同じはじまりで、すぐには終わらない', () => {
    for (const d of SCENARIOS) {
      const s = newScenario(d.id);
      expect(s).toEqual(newScenario(d.id));
      expect(s.quest).toBeNull();
      const r = advanceTurnWith(s, plan, { events: false }).state;
      expect(r.status, d.id).toBe('playing');
      expect(getScenarioView(r)!.weeksLeft).toBe(d.weeks - 1);
      expect(d.stars[0]).toBeLessThan(d.stars[1]);
    }
  });

  it('目標に届けば達成。早さで ★ が変わる', () => {
    const s = newScenario('bright_minds');
    s.inventions = ['stone_tools', 'fire', 'trap', 'spear', 'fishing', 'bone_needle'];
    s.week = 30;
    checkScenario(s, []);
    expect(s.status).toBe('won');
    expect(getScenarioView(s)!.stars).toBe(3);
    expect(getScenarioView({ ...s, week: 35 })!.stars).toBe(2);
    expect(getScenarioView({ ...s, week: 45 })!.stars).toBe(1);
    expect(canContinue(s)).toBe(false);
    expect(buildShareText(s)).toContain('★★★ 発明を 6 つする（30 週');
    const got = checkAchievements(s);
    expect(got).toContain('scenario_star');
    expect(got).not.toContain('fast');
  });

  it('期限が来れば終わり。生きのびる目標は、期限まで生きれば達成', () => {
    const late = newScenario('two_alone');
    late.week = 72;
    checkScenario(late, []);
    expect(late.status).toBe('lost');
    expect(getScenarioView(late)!.stars).toBe(0);
    const snow = newScenario('first_snow');
    snow.week = 48;
    snow.stats.deaths = 2;
    checkScenario(snow, []);
    expect(snow.status).toBe('won');
    expect(getScenarioView(snow)!.stars).toBe(2);
    expect(checkAchievements(snow)).not.toContain('first_winter');
  });

  it('一覧に、これまでの最高の ★ が出る', () => {
    expect(listScenarios({ horn_king: 2 }).find((x) => x.id === 'horn_king')!.best).toBe(2);
  });
});

describe('週の途中の達成', () => {
  it('目標に届いていれば、その場で達成になる。生きのびる目標では変わらない', () => {
    const s = newScenario('painted_depths');
    expect(judgeScenario({ state: s, log: [] }).state).toBe(s);
    s.stats.deepestCave = 6;
    const r = judgeScenario({ state: s, log: [] });
    expect(r.state.status).toBe('won');
    expect(r.log).toHaveLength(1);
    expect(s.status).toBe('playing');
    const snow = { ...newScenario('first_snow'), week: 48 };
    expect(judgeScenario({ state: snow, log: [] }).state).toBe(snow);
  });
});
