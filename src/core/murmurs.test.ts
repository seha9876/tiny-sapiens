// 部族のつぶやき（SPEC §20）のテスト
import { describe, expect, it } from 'vitest';
import { MURMURS } from '../data/murmurs';
import { getMurmurs } from './murmurs';
import { newGame } from './setup';
import type { GameState } from './types';

const many = (seed: number, patch: Partial<GameState> = {}) => ({ ...newGame(seed), ...patch });

describe('つぶやき', () => {
  it('同じ state なら同じ結果で、state を変えない', () => {
    const s = many(4, { week: 5 });
    const before = structuredClone(s);
    expect(getMurmurs(s, 3)).toEqual(getMurmurs(s, 3));
    expect(s).toEqual(before);
  });

  it('count 以下・存在するメンバー・人も文も重複なし', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const s = many(seed, { week: seed, food: seed % 2 ? 0 : 1000 });
      const list = getMurmurs(s, 4);
      expect(list.length).toBeLessThanOrEqual(4);
      expect(new Set(list.map((m) => m.memberId)).size).toBe(list.length);
      expect(new Set(list.map((m) => m.text)).size).toBe(list.length);
      for (const m of list) expect(s.members.some((x) => x.id === m.memberId)).toBe(true);
    }
  });

  it('既定は 2 人まで', () => {
    expect(getMurmurs(many(1)).length).toBeLessThanOrEqual(2);
  });

  it('ケガ人はケガの話をする', () => {
    const s = many(1);
    for (const m of s.members) m.injured = true;
    const list = getMurmurs(s, 2);
    expect(list.length).toBeGreaterThan(0);
    for (const m of list) expect(MURMURS.injured as readonly string[]).toContain(m.text);
  });

  it('性格・相棒・行事の言葉も話す（相棒の名前が入る）', () => {
    const texts = new Set<string>();
    for (let seed = 1; seed <= 150; seed++) {
      const s = many(seed, { food: 20, rite: { id: 'budding', heldWeek: 0, until: 6, count: 1 } });
      const [a, b] = s.members.filter((m) => m.named);
      a!.named!.partnerId = b!.id;
      a!.named!.trait = 'glutton';
      a!.name = 'アアア';
      b!.name = 'イイイ';
      for (const m of getMurmurs(s, 3)) texts.add(m.text);
    }
    const all = [...texts];
    expect(all.some((t) => t.includes('イイイ'))).toBe(true);
    expect(all.join()).not.toContain('{');
    expect(all).toContain('次のごはん、なに？');
    expect(all).toContain('祭りだ、祭りだ！');
  });

  it('誰もいなければ空', () => {
    expect(getMurmurs(many(1, { members: [] }))).toEqual([]);
  });

  it('同じ話題でも、つづけて同じことは言わない', () => {
    for (let seed = 1; seed <= 40; seed++) for (let week = 0; week < 11; week++) {
      const s = many(seed);
      const now = getMurmurs({ ...s, week }, 6).map((m) => m.text);
      const next = getMurmurs({ ...s, week: week + 1 }, 6).map((m) => m.text);
      expect(now.filter((x) => next.includes(x))).toEqual([]);
    }
  });
});
