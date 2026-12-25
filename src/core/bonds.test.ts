// 性格・絆・継承（SPEC §3.2）のテスト
import { describe, expect, it } from 'vitest';
import { TRAITS } from '../data/traits';
import { onDeath } from './chronicle';
import { crewPower } from './commands';
import { computeConsumption, forecastFood } from './food';
import { previewHunt } from './hunting';
import { assignParents, getMemberDetail, promoteNamed, riskMult, setNamedJob } from './named';
import { averageEfficiency, workEfficiency } from './population';
import { createRng } from './rng';
import { newGame } from './setup';
import { advanceTurnWith } from './turn';
import type { Assignments, CommandId, GameState, LogEntry, Member, TraitId, WorkId } from './types';

const none: Assignments = { gather: 0, hunt: 0, craft: 0, scout: 0 };
const WORKS: WorkId[] = ['gather', 'hunt', 'craft', 'scout'];

/** 全員をネームドでなくし、指定の人にだけ性格・仕事をつけてネームドにする */
function rig(
  s: GameState,
  list: { id: number; trait: TraitId; job: CommandId; skills?: Partial<Record<WorkId, number>> }[],
): GameState {
  const t = structuredClone(s);
  for (const m of t.members) {
    delete m.named;
    const r = list.find((x) => x.id === m.id);
    if (r) {
      m.named = {
        skills: { gather: 0, hunt: 0, craft: 0, scout: 0, ...r.skills },
        job: r.job,
        specialty: 'gather',
        trait: r.trait,
        together: {},
        record: { weeksWorked: 0, kills: {} },
      };
    }
  }
  return t;
}

const base = () => newGame(3);
const member = (s: GameState, id: number): Member => s.members.find((m) => m.id === id)!;
/** 食料が尽きて倒れないよう毎週満たしてから 1 週進める */
const step = (s: GameState, a: Assignments = none): GameState => advanceTurnWith({ ...s, food: 800 }, a, { events: false }).state;

describe('性格の補正', () => {
  const expected: Record<TraitId, Partial<Record<WorkId, number>>> = {
    brave: { hunt: 1.15 },
    careful: { hunt: 0.9 },
    diligent: { gather: 1.05, hunt: 1.05, craft: 1.05, scout: 1.05 },
    glutton: { gather: 1.2 },
    scholar: { craft: 1.2 },
    swift: { scout: 1.4, hunt: 1.05 },
  };
  it('性格は 6 つ', () => {
    expect(TRAITS.map((t) => t.id).sort()).toEqual(['brave', 'careful', 'diligent', 'glutton', 'scholar', 'swift']);
  });
  for (const trait of Object.keys(expected) as TraitId[]) {
    it(`${trait}: 仕事ごとの寄与の倍率`, () => {
      for (const w of WORKS) {
        const s = rig(base(), [{ id: 1, trait, job: w }]);
        expect(crewPower(s, none, w)).toBeCloseTo(1 * (expected[trait][w] ?? 1));
      }
    });
  }
  it('狩りのケガ・死亡の倍率は性格ごと（勇敢 1.3・慎重 0.6・ほかは 1）', () => {
    const m = (trait: TraitId) => riskMult(member(rig(base(), [{ id: 1, trait, job: 'hunt' }]), 1));
    expect(m('brave')).toBe(1.3);
    expect(m('careful')).toBe(0.6);
    expect(m('swift')).toBe(1);
  });
  it('狩りのケガは勇敢のほうが慎重より多い（狩人 1 人ごとに倍率を掛ける）', () => {
    const count = (trait: TraitId) => {
      let injured = 0;
      for (let seed = 1; seed <= 300; seed++) {
        let s = rig(newGame(seed), [{ id: 1, trait, job: 'hunt' }]);
        s = { ...s, prey: 'boar', rngState: seed * 7919 };
        const r = advanceTurnWith({ ...s, food: 800 }, none, { events: false }).state;
        const h = r.members.find((x) => x.id === 1);
        if (!h || h.injured) injured += 1;
      }
      return injured;
    };
    expect(count('brave')).toBeGreaterThan(count('careful'));
  });
  it('働き者は働いた週の健康の減りが半分', () => {
    const loss = (trait: TraitId) => {
      let s = rig(base(), [{ id: 1, trait, job: 'gather' }]);
      s = { ...s, weather: 'sunny', food: 800, region: { ...s.region, id: 'lakeside' } }; // 健康の特色がない土地
      s.members.forEach((m) => (m.health = 80));
      const r = advanceTurnWith(s, none, { events: false }).state;
      return 80 - member(r, 1).health;
    };
    expect(loss('glutton')).toBe(3);
    expect(loss('diligent')).toBe(1.5);
  });
  it('食いしん坊は本人の消費が ×1.4', () => {
    const plain = computeConsumption(rig(base(), [{ id: 1, trait: 'swift', job: 'rest' }]));
    const glutton = computeConsumption(rig(base(), [{ id: 1, trait: 'glutton', job: 'rest' }]));
    expect(glutton - plain).toBeCloseTo(0.4);
  });
  it('物知りの長老は知恵が 2 倍（1 人 0.3 → 0.6）', () => {
    const gain = (trait: TraitId) => {
      const s = rig(base(), [{ id: 5, trait, job: 'rest' }]);
      expect(member(s, 5).ageWeeks).toBeGreaterThanOrEqual(384);
      return step(s).wisdom - s.wisdom;
    };
    expect(gain('scholar') - gain('swift')).toBeCloseTo(0.3);
  });
  it('食料と狩りの見込みにも性格が入る', () => {
    const s = rig(base(), [{ id: 1, trait: 'glutton', job: 'gather' }]);
    const plain = rig(base(), [{ id: 1, trait: 'swift', job: 'gather' }]);
    expect(forecastFood(s, none).production / forecastFood(plain, none).production).toBeCloseTo(1.2);
    const hunt = (trait: TraitId) => previewHunt({ ...rig(base(), [{ id: 1, trait, job: 'hunt' }]), prey: 'deer' }, { hunt: 0 }).success;
    expect(hunt('brave')).toBeGreaterThan(hunt('careful'));
  });
  it('newGame の最初のネームドにも性格が付く', () => {
    for (const seed of [1, 2, 3]) {
      const named = newGame(seed).members.filter((m) => m.named);
      expect(named.length).toBe(2);
      for (const m of named) {
        expect(TRAITS.some((t) => t.id === m.named!.trait)).toBe(true);
        expect(m.named!.together).toEqual({});
      }
    }
  });
});

describe('相棒', () => {
  const two = (job: CommandId = 'gather', job2: CommandId = job) =>
    rig(base(), [
      { id: 1, trait: 'swift', job },
      { id: 2, trait: 'scholar', job: job2 },
    ]);

  it('同じ仕事で 8 週続けて働くと相棒になる（ログと年代記に残る）', () => {
    let s = two();
    const logs: LogEntry[] = [];
    for (let i = 0; i < 8; i++) {
      expect(member(s, 1).named!.partnerId).toBeUndefined();
      const r = advanceTurnWith({ ...s, food: 800 }, none, { events: false });
      s = r.state;
      logs.push(...r.log);
      if (i < 7) expect(member(s, 1).named!.together[2]).toBe(i + 1);
    }
    expect(member(s, 1).named!.partnerId).toBe(2);
    expect(member(s, 2).named!.partnerId).toBe(1);
    const text = `${member(s, 1).name}と${member(s, 2).name}は相棒になった。`;
    expect(logs.some((l) => l.text === text)).toBe(true);
    expect(s.chronicle.some((c) => c.text === text)).toBe(true);
  });
  it('違う仕事の週は連続の週が 0 に戻る', () => {
    let s = two();
    for (let i = 0; i < 5; i++) s = step(s);
    expect(member(s, 1).named!.together[2]).toBe(5);
    s = setNamedJob(s, 2, 'craft');
    s = step(s);
    expect(member(s, 1).named!.together[2]).toBe(0);
    expect(member(s, 2).named!.together[1]).toBe(0);
    for (let i = 0; i < 7; i++) s = step(setNamedJob(s, 2, 'gather'));
    expect(member(s, 1).named!.partnerId).toBeUndefined();
    s = step(s);
    expect(member(s, 1).named!.partnerId).toBe(2);
  });
  it('休養の週は数えない', () => {
    let s = two('rest');
    for (let i = 0; i < 9; i++) s = step(s);
    expect(member(s, 1).named!.partnerId).toBeUndefined();
  });
  it('相棒は 1 人に 1 人まで', () => {
    let s = rig(base(), [
      { id: 1, trait: 'swift', job: 'gather' },
      { id: 2, trait: 'swift', job: 'gather' },
      { id: 3, trait: 'swift', job: 'gather' },
    ]);
    for (let i = 0; i < 12; i++) s = step(s);
    const partners = [1, 2, 3].map((id) => member(s, id).named!.partnerId);
    expect(partners.filter((p) => p !== undefined).length).toBe(2);
    expect(partners[0]).toBe(2);
    expect(partners[2]).toBeUndefined();
  });
  it('相棒と同じ仕事で働くと寄与が ×1.1（相棒が休んでいれば掛からない）', () => {
    let s = two();
    member(s, 1).named!.partnerId = 2;
    member(s, 2).named!.partnerId = 1;
    expect(crewPower(s, none, 'gather')).toBeCloseTo(2.2);
    s = setNamedJob(s, 2, 'craft');
    expect(crewPower(s, none, 'gather')).toBeCloseTo(1);
    expect(crewPower(s, none, 'craft')).toBeCloseTo(1.2 * 1.0);
    s = setNamedJob(s, 2, 'gather');
    member(s, 2).injured = true;
    expect(crewPower(s, none, 'gather')).toBeCloseTo(1);
  });
  it('相手が亡くなると、残った側の相棒が外れる', () => {
    const s = two();
    member(s, 1).named!.partnerId = 2;
    member(s, 2).named!.partnerId = 1;
    member(s, 1).named!.together[2] = 9;
    onDeath(s, createRng(1), member(s, 2), { type: 'weak' }, []);
    expect(member(s, 1).named!.partnerId).toBeUndefined();
    expect(member(s, 1).named!.together).toEqual({});
  });
});

describe('悲しみ', () => {
  it('相棒・親・子が悲しむ。ログと年代記に残り、作業効率が ×0.7 になる', () => {
    const s = rig(base(), [
      { id: 1, trait: 'swift', job: 'gather' },
      { id: 2, trait: 'swift', job: 'gather' },
    ]);
    member(s, 1).named!.partnerId = 2;
    member(s, 2).named!.partnerId = 1;
    member(s, 6).parentIds = [1]; // 子ども
    member(s, 3).parentIds = [1]; // 大人の子
    const log: LogEntry[] = [];
    const dead = member(s, 1);
    onDeath(s, createRng(1), dead, { type: 'weak' }, log);
    const name = (id: number) => member(s, id).name;
    for (const id of [2, 3, 6]) expect(member(s, id).griefWeeks).toBe(4);
    expect(member(s, 4).griefWeeks).toBeUndefined();
    expect(log.some((l) => l.text === `${name(2)}は深い悲しみに沈んでいる…`)).toBe(true);
    const entry = s.chronicle.find((c) => c.kind === 'death')!;
    expect(entry.text).toContain('が深く悲しんだ。');
    expect(entry.text).toContain(name(2));
    expect(s.members.some((m) => m.id === 1)).toBe(false);
    // ネームド（相棒）の寄与
    expect(workEfficiency(member(s, 2))).toBeCloseTo(0.7);
  });
  it('ネームド以外の平均作業効率にも悲しみが入る', () => {
    const s = rig(base(), []);
    const before = averageEfficiency(s);
    member(s, 4).griefWeeks = 2;
    expect(before - averageEfficiency(s)).toBeCloseTo(0.3 / 5);
  });
  it('4 週で消える（週を進めるたびに 1 ずつ減る）', () => {
    let s = rig(base(), [{ id: 1, trait: 'swift', job: 'rest' }]);
    member(s, 2).griefWeeks = 4;
    expect(crewPower(rig(s, [{ id: 2, trait: 'swift', job: 'gather' }]), none, 'gather')).toBeCloseTo(0.7);
    const seen: (number | undefined)[] = [];
    for (let i = 0; i < 5; i++) {
      s = step(s);
      seen.push(member(s, 2).griefWeeks);
    }
    expect(seen).toEqual([3, 2, 1, undefined, undefined]);
  });
  it('その週に亡くなった人を悲しむ者は、そこから 4 週ぶん続く', () => {
    let s = rig(base(), [{ id: 1, trait: 'swift', job: 'rest' }]);
    member(s, 2).parentIds = [1];
    onDeath(s, createRng(5), member(s, 1), { type: 'weak' }, []);
    const seen: (number | undefined)[] = [member(s, 2).griefWeeks];
    for (let i = 0; i < 4; i++) {
      s = step(s);
      seen.push(member(s, 2).griefWeeks);
    }
    expect(seen).toEqual([4, 3, 2, 1, undefined]);
  });
});

describe('親子と継承', () => {
  it('assignParents: 大人の中から 1〜2 人。大人がいなければ空', () => {
    const s = base();
    const baby = member(s, 6);
    for (let seed = 1; seed <= 30; seed++) {
      delete baby.parentIds;
      assignParents(s, createRng(seed), baby);
      expect(baby.parentIds!.length).toBeGreaterThanOrEqual(1);
      expect(baby.parentIds!.length).toBeLessThanOrEqual(2);
      expect(new Set(baby.parentIds).size).toBe(baby.parentIds!.length);
      for (const id of baby.parentIds!) expect(member(s, id).ageWeeks).toBeGreaterThanOrEqual(48);
    }
    const lone = { ...s, members: [baby] };
    delete baby.parentIds;
    assignParents(lone, createRng(1), baby);
    expect(baby.parentIds).toBeUndefined();
  });
  it('出生で親が決まる', () => {
    let s = base();
    s = { ...s, week: 0 };
    for (let i = 0; i < 300 && s.stats.births === 0; i++) {
      s = step(s);
      s.members.forEach((m) => (m.health = 90));
      if (s.week % 48 >= 36) s = { ...s, week: s.week + 12 };
    }
    expect(s.stats.births).toBeGreaterThan(0);
    const baby = s.members.find((m) => m.ageWeeks < 48 && m.parentIds)!;
    expect(baby.parentIds!.length).toBeGreaterThanOrEqual(1);
    expect(new Set(baby.parentIds).size).toBe(baby.parentIds!.length);
  });

  const dying = (s: GameState) => member(s, 1);
  it('大人の子は、いちばん高い腕前を受け継いですぐ昇格する（経験値は半分・最低は得意の初期値）', () => {
    const s = rig(base(), [{ id: 1, trait: 'swift', job: 'hunt', skills: { hunt: 21, gather: 5 } }]);
    member(s, 3).parentIds = [1];
    member(s, 6).parentIds = [1]; // 子どもより大人が先
    const log: LogEntry[] = [];
    onDeath(s, createRng(2), dying(s), { type: 'weak' }, log);
    const heir = member(s, 3);
    expect(heir.named).toBeDefined();
    expect(heir.named!.specialty).toBe('hunt');
    expect(heir.named!.job).toBe('hunt');
    expect(heir.named!.skills.hunt).toBe(10);
    expect(TRAITS.some((t) => t.id === heir.named!.trait)).toBe(true);
    expect(member(s, 6).heir).toBeUndefined();
    expect(log.some((l) => l.text.includes('狩りの腕を、子の') && l.text.includes('が受け継いだ。'))).toBe(true);
    expect(s.chronicle.some((c) => c.text.includes('が受け継いだ。'))).toBe(true);
  });
  it('経験値が少なくても、得意の初期値（Lv2 の 4）は下回らない', () => {
    const s = rig(base(), [{ id: 1, trait: 'swift', job: 'hunt', skills: { craft: 3 } }]);
    member(s, 3).parentIds = [1];
    onDeath(s, createRng(2), member(s, 1), { type: 'weak' }, []);
    expect(member(s, 3).named!.specialty).toBe('craft');
    expect(member(s, 3).named!.skills.craft).toBe(4);
  });
  it('目標数を超えていても昇格するが、上限 5 は守る（上限なら heir を持たせる）', () => {
    const five = [1, 2, 3, 4, 5].map((id) => ({ id, trait: 'swift' as TraitId, job: 'rest' as CommandId, skills: { hunt: 8 } }));
    // 6 人目を作る（子どもではなく大人を追加）
    const s = rig(base(), five);
    member(s, 6).ageWeeks = 100;
    member(s, 6).named = structuredClone(member(s, 5).named!);
    const kid = { ...member(s, 6), id: 99, name: 'テスト', parentIds: [1], named: undefined };
    delete kid.named;
    s.members.push(kid);
    // 亡くなると 5 人（上限）→ 子は昇格できず heir になる
    onDeath(s, createRng(3), member(s, 1), { type: 'weak' }, []);
    expect(s.members.filter((m) => m.named).length).toBe(5);
    expect(member(s, 99).named).toBeUndefined();
    expect(member(s, 99).heir).toEqual({ work: 'hunt', exp: 4 });
    // 4 人なら昇格する
    const s2 = rig(base(), five.slice(0, 4));
    member(s2, 5).parentIds = [1];
    onDeath(s2, createRng(3), member(s2, 1), { type: 'weak' }, []);
    expect(s2.members.filter((m) => m.named).length).toBe(4);
    expect(member(s2, 5).named).toBeDefined();
  });
  it('子どもは heir を持ち、大人になったら、ほかの大人より先に昇格する', () => {
    for (let seed = 1; seed <= 6; seed++) {
      let s = rig(newGame(seed), [
        { id: 1, trait: 'swift', job: 'craft', skills: { craft: 13 } },
        { id: 2, trait: 'swift', job: 'rest' },
      ]);
      const kid = member(s, 6);
      kid.parentIds = [1];
      kid.ageWeeks = 47;
      onDeath(s, createRng(seed), member(s, 1), { type: 'weak' }, []);
      expect(kid.heir).toEqual({ work: 'craft', exp: 6 });
      expect(kid.named).toBeUndefined();
      // 子どものうちは、目標数に空きがあっても昇格しない
      s = step(s);
      const after = member(s, 6);
      expect(after.ageWeeks).toBe(48);
      expect(after.named).toBeDefined();
      expect(after.named!.specialty).toBe('craft');
      expect(after.named!.skills.craft).toBe(6);
      expect(after.heir).toBeUndefined();
    }
  });
  it('上限まで named のときは heir の大人も昇格しない', () => {
    const five = [1, 2, 3, 4, 5].map((id) => ({ id, trait: 'swift' as TraitId, job: 'rest' as CommandId }));
    const s = rig(base(), five);
    member(s, 6).ageWeeks = 100;
    member(s, 6).heir = { work: 'gather', exp: 5 };
    expect(promoteNamed(s, createRng(1), [])).toBeNull();
  });
  it('MemberDetail に性格・相棒・親・子・悲しみ・受け継ぐ腕前が入る', () => {
    const s = rig(base(), [
      { id: 1, trait: 'brave', job: 'hunt' },
      { id: 2, trait: 'swift', job: 'hunt' },
    ]);
    member(s, 1).named!.partnerId = 2;
    member(s, 6).parentIds = [1, 4];
    member(s, 6).griefWeeks = 3;
    member(s, 6).heir = { work: 'hunt', exp: 10 };
    const d1 = getMemberDetail(s, 1)!;
    expect(d1.trait).toMatchObject({ name: '勇敢' });
    expect(d1.partner).toEqual({ id: 2, name: member(s, 2).name });
    expect(d1.children).toEqual([{ id: 6, name: member(s, 6).name }]);
    const d6 = getMemberDetail(s, 6)!;
    expect(d6.trait).toBeNull();
    expect(d6.parents.map((p) => p.id)).toEqual([1, 4]);
    expect(d6.griefWeeks).toBe(3);
    expect(d6.heir).toEqual({ work: 'hunt', label: '狩り', level: 3 });
    expect(getMemberDetail(s, 3)!.heir).toBeNull();
  });
});
