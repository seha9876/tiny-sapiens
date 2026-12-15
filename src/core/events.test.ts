import { describe, expect, it } from 'vitest';
import { EVENTS } from '../data/events';
import { canChoose, getPendingEvent, resolveEvent } from './events';
import { newGame } from './setup';
import { advanceTurn, advanceTurnWith } from './turn';
import type { Assignments, GameState } from './types';

const none: Assignments = { gather: 0, hunt: 0, craft: 0, scout: 0 };

/** ネームドを外した状態から始める（人数の割り振りだけで考えるため） */
function base(seed = 1): GameState {
  const s = newGame(seed);
  for (const m of s.members) delete m.named;
  return s;
}

function pending(id: string, patch: Partial<GameState> = {}, seed = 1): GameState {
  return { ...base(seed), pendingEvent: { id }, ...patch };
}

describe('選択肢つきイベント', () => {
  it('当たると pendingEvent がセットされ、advanceTurn が止まる', () => {
    let found: { before: GameState; after: GameState; log: ReturnType<typeof advanceTurn>['log'] } | null = null;
    for (let seed = 1; seed <= 500 && !found; seed++) {
      const s = base(seed);
      const r = advanceTurn(s, none);
      if (r.state.pendingEvent) found = { before: s, after: r.state, log: r.log };
    }
    expect(found).not.toBeNull();
    const { after, log } = found!;
    const def = EVENTS.find((e) => e.id === after.pendingEvent!.id)!;
    expect(def.choices?.length).toBeGreaterThan(0);
    const line = log.find((e) => e.text.startsWith(`【${def.title}】`));
    expect(line).toMatchObject({ tone: 'event', scene: 'event', prelude: '……おや？' });
    expect(line!.text).toBe(`【${def.title}】${def.text}`);
    // 止まる: 何も変わらず、ログも出ない
    const again = advanceTurn(after, { ...none, gather: 3 });
    expect(again.state).toBe(after);
    expect(again.log).toEqual([]);
    // 選択式のときは、効果が適用されていない（年代記にも event は残らない）
    expect(after.chronicle.some((c) => c.kind === 'event')).toBe(false);
  });

  it('resolveEvent で効果が入り、pendingEvent が null になり、年代記に残る', () => {
    const s = pending('wanderer');
    const r = resolveEvent(s, 0);
    expect(r.state.food).toBe(s.food - 10);
    expect(r.state.members.length).toBe(s.members.length + 1);
    expect(r.state.pendingEvent).toBeNull();
    expect(r.state.week).toBe(s.week);
    expect(r.log[0]).toMatchObject({ tone: 'good', scene: 'event' });
    expect(r.log[0]!.text.startsWith('【迷い人】')).toBe(true);
    expect(r.log[0]!.prelude).toBeUndefined();
    const last = r.state.chronicle[r.state.chronicle.length - 1]!;
    expect(last.kind).toBe('event');
    expect(last.text).toContain('【迷い人】『迎え入れる』— ');
    // 入力は変更されない
    expect(s.pendingEvent).toEqual({ id: 'wanderer' });
    // 解決したあとは、またターンを進められる
    expect(advanceTurn(r.state, none).state.week).toBe(s.week + 1);
  });

  it('フラグの効果は重複しない', () => {
    const s = pending('wolf_pup');
    const r = resolveEvent(s, 0);
    expect(r.state.flags).toEqual(['wolf_pup']);
    expect(r.state.food).toBe(s.food - 10);
    const again = resolveEvent({ ...r.state, pendingEvent: { id: 'wolf_pup' } }, 0);
    expect(again.state.flags).toEqual(['wolf_pup']);
  });

  it('requires が足りないと選べない', () => {
    const s = pending('wanderer', { food: 5 });
    const def = EVENTS.find((e) => e.id === 'wanderer')!;
    expect(canChoose(s, def.choices![0]!)).toEqual({ ok: false, reason: '食料が 10 必要' });
    expect(canChoose(s, def.choices![1]!)).toEqual({ ok: true });
    const r = resolveEvent(s, 0);
    expect(r.state).toBe(s);
    expect(r.log[0]!.text).toBe('食料が 10 必要');
    expect(r.state.pendingEvent).toEqual({ id: 'wanderer' });
    const view = getPendingEvent(s)!;
    expect(view.title).toBe('迷い人');
    expect(view.choices[0]).toMatchObject({ ok: false, reason: '食料が 10 必要' });
    expect(view.choices[1]).toMatchObject({ ok: true });
    // 道具
    const t = pending('storm_warning', { tools: 0 });
    expect(getPendingEvent(t)!.choices[0]).toMatchObject({ ok: false, reason: '道具が 1 必要' });
    expect(getPendingEvent(base())).toBeNull();
  });

  it('chance つきの outcome がシードで決まる', () => {
    const results = new Set<number>();
    for (let seed = 0; seed < 100; seed++) {
      const s = pending('ember', { rngState: seed, wisdom: 0 });
      const a = resolveEvent(s, 0);
      const b = resolveEvent(s, 0);
      expect(a.state).toEqual(b.state); // 同じシードなら同じ結果
      results.add(a.state.wisdom);
      if (a.state.wisdom === 8) expect(a.state.members.some((m) => m.injured)).toBe(false);
      else expect(a.state.members.filter((m) => m.injured).length).toBe(1);
    }
    expect([...results].sort()).toEqual([3, 8]);
  });

  it('chance が 0.5 の outcome は when を満たすものだけ当たりを引く（herd）', () => {
    const hunt: Assignments = { ...none, hunt: 2 };
    let wins2 = 0;
    let wins0 = 0;
    for (let seed = 0; seed < 200; seed++) {
      const s2 = pending('herd', { rngState: seed, lastAssignments: { ...hunt, rest: 0 }, food: 0 });
      if (resolveEvent(s2, 0).state.food === 25) wins2++;
      const s0 = pending('herd', { rngState: seed, food: 0 });
      if (resolveEvent(s0, 0).state.food === 25) wins0++;
    }
    // 狩人 2 人以上は 80%、いなければ 50%（余分に引き直さない）
    expect(wins2 / 200).toBeGreaterThan(0.7);
    expect(wins2 / 200).toBeLessThan(0.9);
    expect(wins0 / 200).toBeGreaterThan(0.4);
    expect(wins0 / 200).toBeLessThan(0.6);
  });

  it('健康 0 以下の者は衰弱で亡くなり、年代記に残る', () => {
    // 見知らぬ実を食べて外れると全員の健康 -8
    let checked = false;
    for (let seed = 0; seed < 100 && !checked; seed++) {
      const s = pending('strange_fruit', { rngState: seed });
      s.members[0]!.health = 5;
      const r = resolveEvent(s, 0);
      if (r.state.members.length === s.members.length) continue; // 当たりの実だった
      checked = true;
      expect(r.state.members.length).toBe(s.members.length - 1);
      expect(r.state.status).toBe('playing');
      expect(r.state.stats.deaths).toBe(s.stats.deaths + 1);
      expect(r.log.some((l) => l.text.includes('衰弱で亡くなった'))).toBe(true);
      expect(r.state.chronicle.some((c) => c.kind === 'death' && c.text.includes('衰弱で亡くなった'))).toBe(true);
    }
    expect(checked).toBe(true);
  });

  it('全滅すると lost になる', () => {
    let checked = false;
    for (let seed = 0; seed < 100 && !checked; seed++) {
      const s = pending('strange_fruit', { rngState: seed });
      for (const m of s.members) m.health = 5;
      const r = resolveEvent(s, 0);
      if (r.state.members.length > 0) continue;
      checked = true;
      expect(r.state.status).toBe('lost');
      expect(r.state.pendingEvent).toBeNull();
      expect(r.log.some((l) => l.text.includes('最後のひとり'))).toBe(true);
    }
    expect(checked).toBe(true);
  });

  it('pendingEvent がないとき・範囲外の選択は何もしない', () => {
    const s = base();
    expect(resolveEvent(s, 0).state).toBe(s);
    const p = pending('wanderer');
    expect(resolveEvent(p, 5).state).toBe(p);
  });
});

describe('保存データに残った知らないイベント', () => {
  it('今のイベントにない id の pendingEvent ではターンが止まらず、捨てられる', () => {
    const s = { ...newGame(5), pendingEvent: { id: 'no_such_event' } };
    const r = advanceTurnWith(s, { gather: 1, hunt: 0, craft: 0, scout: 0 }, { events: false });
    expect(r.state.week).toBe(1);
    expect(r.state.pendingEvent).toBeNull();
  });
});
