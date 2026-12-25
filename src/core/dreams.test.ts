// ネームドの夢（SPEC §38）のテスト
import { describe, expect, it } from 'vitest';
import { BALANCE } from '../data/balance';
import { DREAMS } from '../data/dreams';
import { getDreamView, updateDreams } from './dreams';
import { onDeath } from './chronicle';
import { createRng } from './rng';
import { suggestAssignments } from './advisor';
import { newGame } from './setup';
import { advanceTurn } from './turn';
import { getPendingEvent, resolveEvent } from './events';
import type { GameState, LogEntry } from './types';

const base = (seed = 1): GameState => ({ ...structuredClone(newGame(seed)), week: BALANCE.dream.fromWeek });
const heroOf = (s: GameState) => s.members.find((m) => m.named)!;

describe('ネームドの夢', () => {
  it('はじめのうちは夢を見ず、やがてひとりずつちがう夢を見る。本流の乱数は使わない', () => {
    const early = { ...base(), week: 0 };
    updateDreams(early, []);
    expect(heroOf(early).named!.dream).toBeUndefined();
    for (let seed = 1; seed <= 60; seed++) {
      const s = base(seed);
      const log: LogEntry[] = [];
      const rng = s.rngState;
      updateDreams(s, log);
      const ids = s.members.flatMap((m) => (m.named?.dream ? [m.named.dream.id] : []));
      expect(ids.length).toBe(s.members.filter((m) => m.named).length);
      expect(new Set(ids).size).toBe(ids.length);
      expect(log.length).toBe(ids.length);
      expect(s.rngState).toBe(rng);
      for (const m of s.members) if (m.named) {
        const v = getDreamView(s, m.id)!;
        expect(v.progress).toBeLessThan(1);
        expect(v.wish).not.toContain('{');
      }
    }
  });

  it('かなうと、本人が育ち、知恵と体力がふえ、しばらくしてべつの夢を見る', () => {
    const s = base();
    const m = heroOf(s);
    for (const x of s.members) x.health = 50;
    m.named!.dream = { id: 'stock', goal: 100, from: 40, week: s.week };
    m.named!.lastDream = 'stock';
    s.food = 99;
    updateDreams(s, []);
    expect(m.named!.dream).toBeDefined();
    s.food = 100;
    const wisdom = s.wisdom;
    const exp = m.named!.skills[m.named!.specialty];
    updateDreams(s, []);
    expect(m.named!.dream).toBeUndefined();
    expect(s.wisdom).toBe(wisdom + BALANCE.dream.wisdom);
    expect(s.members[0]!.health).toBe(50 + BALANCE.dream.health);
    expect(m.named!.skills[m.named!.specialty]).toBe(exp + BALANCE.dream.exp);
    expect(s.stats.dreams).toBe(1);
    expect(s.chronicle.at(-1)!.text).toContain('夢がかなった');
    s.week += BALANCE.dream.restWeeks;
    updateDreams(s, []);
    expect(m.named!.dream!.id).not.toBe('stock');
  });

  it('長くかなわない夢は、べつの夢にかわる', () => {
    const s = base();
    updateDreams(s, []);
    const m = heroOf(s);
    const old = m.named!.dream!.id;
    s.week += BALANCE.dream.changeWeeks;
    updateDreams(s, []);
    updateDreams(s, []);
    expect(m.named!.dream!.id).not.toBe(old);
  });

  it('かなわないまま亡くなると、相棒が引きつぐ', () => {
    const s = base();
    const [a, b] = s.members.filter((m) => m.named);
    a!.named!.partnerId = b!.id;
    b!.named!.partnerId = a!.id;
    a!.named!.dream = { id: 'big_game', goal: 1, from: 0, week: s.week };
    onDeath(s, createRng(1), a!, { type: 'age' }, []);
    const log: LogEntry[] = [];
    updateDreams(s, log);
    expect(b!.named!.dream).toMatchObject({ id: 'big_game', of: a!.name });
    expect(b!.named!.promise).toBeUndefined();
    expect(log.some((e) => e.text.includes('引きつぐと誓った'))).toBe(true);
    b!.named!.record.kills.mammoth = 1;
    updateDreams(s, log);
    expect(log.some((e) => e.text.includes(`亡き${a!.name}の夢`))).toBe(true);
  });

  it('シナリオでは夢を見ない', () => {
    const s = { ...base(), scenario: { id: 'giants', from: 0, until: 40 } };
    updateDreams(s, []);
    expect(heroOf(s).named!.dream).toBeUndefined();
  });

  it('移住の夢は、ほかの土地へ移るとかなう', () => {
    const s = base();
    const m = heroOf(s);
    m.named!.dream = { id: 'new_land', goal: 1, from: 0, week: s.week, mark: s.region.id };
    expect(getDreamView(s, m.id)!.progress).toBe(0);
    s.region = { ...s.region, id: s.region.id === 'lakeside' ? 'grassland' : 'lakeside' };
    expect(getDreamView(s, m.id)!.progress).toBe(1);
  });

  it('ふつうに遊んでいて、いろいろな夢がほどよくかなう', () => {
    const done = new Map<string, number>();
    let weeks = 0;
    for (let seed = 1; seed <= 30; seed++) {
      let s = newGame(seed);
      for (let i = 0; i < 100 && s.status === 'playing'; i++) {
        while (s.pendingEvent) s = resolveEvent(s, getPendingEvent(s)!.choices.findIndex((c) => c.ok)).state;
        const before = new Map(s.members.map((m) => [m.id, m.named?.dream?.id]));
        s = advanceTurn(s, suggestAssignments(s)).state;
        weeks++;
        for (const m of s.members) { const was = before.get(m.id); if (was && !m.named?.dream) done.set(was, (done.get(was) ?? 0) + 1); }
      }
    }
    const total = [...done.values()].reduce((a, b) => a + b, 0);
    console.log('DREAM', weeks, total, JSON.stringify([...done]));
    expect(total / weeks).toBeGreaterThan(1 / 100);
    expect(total / weeks).toBeLessThan(1 / 8);
    expect(DREAMS.length).toBe(10);
  });
});
