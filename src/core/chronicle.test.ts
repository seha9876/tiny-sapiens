import { describe, expect, it } from 'vitest';
import { BALANCE } from '../data/balance';
import { getChronicle, record, recordDeath } from './chronicle';
import { research } from './inventions';
import { migrate } from './migration';
import { newGame } from './setup';
import { ageYears } from './population';
import { advanceTurnWith } from './turn';
import type { Assignments, GameState } from './types';

const none: Assignments = { gather: 0, hunt: 0, craft: 0, scout: 0 };

function base(seed = 1): GameState {
  const s = newGame(seed);
  for (const m of s.members) delete m.named;
  s.chronicle = s.chronicle.filter((c) => c.kind === 'founding');
  return s;
}

describe('年代記', () => {
  it('ゲーム開始の 1 件と、最初のネームドの昇格がある', () => {
    const s = newGame(1);
    expect(s.chronicle[0]).toMatchObject({ week: 0, kind: 'founding' });
    expect(s.chronicle[0]!.text).toBe(`${s.region.name}で、6 人の部族の物語がはじまった。`);
    expect(s.chronicle.filter((c) => c.kind === 'named').length).toBe(2);
    expect(s.chronicle[1]!.text).toMatch(/が頭角をあらわした（得意: .+）。/);
  });

  it('寿命・衰弱の死亡が残る（年齢つき）', () => {
    const s = base();
    s.members[0]!.ageWeeks = 575; // 次の加齢で 576 週になり必ず死亡
    const name = s.members[0]!.name;
    const r = advanceTurnWith(s, none, { events: false }).state;
    const e = r.chronicle.find((c) => c.kind === 'death');
    expect(e?.text).toBe(`${name}（70 歳）が寿命で亡くなった。`);

    const t = base();
    t.members[1]!.health = -50; // 休養で回復しても 0 以下
    const r2 = advanceTurnWith({ ...t, food: 500 }, none, { events: false }).state;
    expect(r2.chronicle.some((c) => c.kind === 'death' && c.text.includes('衰弱で亡くなった'))).toBe(true);
  });

  it('ネームドの死亡には、いちばん高い腕前を添える', () => {
    const s = newGame(3);
    const m = s.members.find((x) => x.named)!;
    m.named!.skills.hunt = 12; // Lv3
    m.named!.skills.gather = 0;
    recordDeath(s, m, { type: 'hunt', animal: 'マンモス' });
    const last = s.chronicle[s.chronicle.length - 1]!;
    expect(last.text).toBe(`${m.name}（${ageYears(m)} 歳）がマンモスにやられて亡くなった。狩り Lv3 の名手だった。`);
  });

  it('出生・発明・移住が残る', () => {
    let born: GameState | null = null;
    for (let seed = 1; seed <= 200 && !born; seed++) {
      let s = { ...base(seed), food: 400 };
      for (let i = 0; i < 12 && !born; i++) {
        s = { ...advanceTurnWith({ ...s, food: 400 }, none, { events: false }).state };
        if (s.stats.births > 0) born = s;
      }
    }
    expect(born).not.toBeNull();
    expect(born!.chronicle.some((c) => c.kind === 'birth' && c.text.endsWith('が生まれた。'))).toBe(true);

    const r = research({ ...base(), wisdom: 100 }, 'stone_tools').state;
    expect(r.chronicle[r.chronicle.length - 1]).toMatchObject({ kind: 'invention' });
    expect(r.chronicle[r.chronicle.length - 1]!.text).toMatch(/^『.+』を発明した。$/);

    const m = migrate({ ...base(), migrationOptions: [{ id: 'lakeside', abundance: 1 }] }, 0).state;
    expect(m.chronicle[m.chronicle.length - 1]).toMatchObject({ kind: 'migration', text: '湖のほとりへ移り住んだ。' });
  });

  it('★4 以上の獲物をしとめると残る', () => {
    let found = false;
    for (let seed = 1; seed <= 100 && !found; seed++) {
      const s = newGame(seed);
      s.prey = 'mammoth';
      s.weather = 'sunny';
      for (const m of s.members) if (m.named) m.named.job = 'hunt';
      const r = advanceTurnWith({ ...s, rngState: seed }, { ...none, hunt: 3 }, { events: false }).state;
      const e = r.chronicle.find((c) => c.kind === 'hunt');
      if (e) {
        found = true;
        expect(e.text).toMatch(/たちがマンモスをしとめた！$/);
        expect(e.text).not.toContain('狩人たち');
      }
    }
    expect(found).toBe(true);
  });

  it('300 件を超えると founding を残して古いものから捨てる', () => {
    const s = base();
    for (let i = 0; i < 400; i++) {
      s.week = i;
      record(s, 'event', `記録${i}`);
    }
    expect(s.chronicle.length).toBe(BALANCE.chronicle.max);
    expect(s.chronicle[0]!.kind).toBe('founding');
    expect(s.chronicle[1]!.text).toBe('記録101');
    expect(s.chronicle[s.chronicle.length - 1]!.text).toBe('記録399');
  });

  it('getChronicle は年・季節ごとにまとめて新しい順に返す', () => {
    const s = base();
    s.chronicle = [
      { week: 0, kind: 'founding', text: 'はじまり' },
      { week: 2, kind: 'birth', text: 'A' },
      { week: 12, kind: 'event', text: 'B' }, // 夏 1 週
      { week: 13, kind: 'death', text: 'C' }, // 夏 2 週
      { week: 48, kind: 'invention', text: 'D' }, // 2 年目 春 1 週
    ];
    const g = getChronicle(s);
    expect(g.map((x) => [x.year, x.seasonName])).toEqual([[2, '春'], [1, '夏'], [1, '春']]);
    expect(g[0]!.entries).toEqual([{ weekOfSeason: 1, kind: 'invention', text: 'D' }]);
    expect(g[1]!.entries.map((e) => e.text)).toEqual(['C', 'B']);
    expect(g[2]!.entries.map((e) => [e.weekOfSeason, e.text])).toEqual([[3, 'A'], [1, 'はじまり']]);
  });
});
