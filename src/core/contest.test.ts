// わざくらべ（SPEC §37）のテスト
import { describe, expect, it } from 'vitest';
import { CONTEST_MASTER, CONTEST_MAX, CONTEST_ROUNDS, CONTESTS, contestRound, contestShareText, contestVerdict } from './contest';
import { trackState } from './tracking';

describe('わざくらべ', () => {
  it('どのわざも 5 本出題でき、同じシードなら同じ、点は 0〜3', () => {
    for (const { id } of CONTESTS) for (let round = 0; round < CONTEST_ROUNDS; round++) {
      const r = contestRound(id, 7, round);
      expect(r.id).toBe(id);
      expect(r).toEqual(contestRound(id, 7, round));
      const texts = r.id === 'spear' ? r.view.rewards : r.id === 'track' ? r.view.effects : r.view.grades.map((g) => g.effect);
      expect(texts).toEqual(['0 点', '1 点', '2 点', '3 点']);
      expect(r.view.weeksLeft).toBe(0);
    }
  });

  it('本ごとに出題がかわり、後のほうが手ごわい', () => {
    const track = (n: number) => { const r = contestRound('track', 7, n); return r.id === 'track' ? r.view : null!; };
    expect(track(4).path.length).toBeGreaterThan(track(0).path.length);
    expect(track(1).path).not.toEqual(track(2).path);
    expect(trackState(track(4).path, track(4).path).grade).toBe(3);
    const spear = (n: number) => { const r = contestRound('spear', 7, n); return r.id === 'spear' ? r.view.target : null!; };
    expect(spear(4).difficulty * spear(4).pace).toBeGreaterThan(spear(0).difficulty * spear(0).pace);
  });

  it('ひとことは、点が高いほどよくなる', () => {
    expect(new Set([0, 5, 9, CONTEST_MASTER, CONTEST_MAX].map(contestVerdict)).size).toBe(5);
  });

  it('伝える文に、わざの名前と出来と合計が入る', () => {
    expect(contestShareText('knap', [3, 2, 1, 0, 3])).toContain('「石割り」\n◎○△×◎ 9/15 点');
  });
});
