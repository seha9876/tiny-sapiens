// 季節の願い（SPEC §17）のテスト
import { describe, expect, it } from 'vitest';
import { QUESTS } from '../data/quests';
import { build } from './camp';
import { research } from './inventions';
import { addQuestProgress, checkQuest, getQuestView, startQuest } from './quests';
import { createRng } from './rng';
import { newGame } from './setup';
import { advanceTurnWith } from './turn';
import type { GameState, LogEntry, QuestState } from './types';

const idle = { gather: 0, hunt: 0, craft: 0, scout: 0 };
const quest = (id: string, target: number, patch: Partial<QuestState> = {}): QuestState =>
  ({ id, target, progress: 0, baseline: 0, deadline: 12, done: false, ...patch });
const withQuest = (q: QuestState, patch: Partial<GameState> = {}): GameState => ({ ...newGame(1), quest: q, ...patch });

describe('季節の願い', () => {
  it('新しいゲームと、季節の最初の週に 1 つ出る', () => {
    const s = newGame(1);
    expect(s.quest).toMatchObject({ deadline: 12, done: false });
    const n = advanceTurnWith({ ...s, week: 11, food: 500 }, idle, { events: false }).state;
    expect(n.quest).toMatchObject({ deadline: 24 });
    expect(n.quest!.id).not.toBe(s.quest!.id);
  });

  it('前の季節と同じ願いは続けて出ない', () => {
    const s = newGame(1);
    for (let seed = 0; seed < 100; seed++) {
      const prev = s.quest!.id;
      startQuest(s, createRng(seed), []);
      expect(s.quest!.id).not.toBe(prev);
    }
  });

  it('達成するとその場でほうび・回数・年代記。1 回だけ', () => {
    const s = withQuest(quest('many_tools', 7));
    const { food, wisdom } = s;
    const log: LogEntry[] = [];
    addQuestProgress(s, 'tools', 4, log);
    expect(s.quest!.done).toBe(false);
    addQuestProgress(s, 'tools', 4, log);
    addQuestProgress(s, 'tools', 4, log);
    expect(s.quest).toMatchObject({ done: true, progress: 7 });
    expect(s.food).toBe(food + 10);
    expect(s.wisdom).toBe(wisdom + 3);
    expect(s.stats.questsDone).toBe(1);
    expect(s.chronicle.filter((e) => e.kind === 'quest')).toHaveLength(1);
    expect(log).toHaveLength(1);
  });

  it('数えかたが違う進みは入らない', () => {
    const s = withQuest(quest('many_tools', 7));
    addQuestProgress(s, 'food', 100, []);
    expect(s.quest!.progress).toBe(0);
  });

  it('数えて進める願いは、どの数えかたでも量が届けば達成する', () => {
    for (const q of QUESTS.filter((x) => !['population', 'stock', 'survive'].includes(x.metric))) {
      const s = withQuest(quest(q.id, 3));
      addQuestProgress(s, q.metric, 3, []);
      expect(s.quest!.done, q.id).toBe(true);
    }
  });

  it('設備を築く・発明する願いは、その操作で達成する', () => {
    const b = build(withQuest(quest('build_camp', 1), { tools: 5 }), 'storage_pit').state;
    expect(b.quest!.done).toBe(true);
    const r = research(withQuest(quest('new_idea', 1), { wisdom: 500 }), 'stone_tools').state;
    expect(r.quest!.done).toBe(true);
  });

  it('人口とたくわえは、いまの値で見る', () => {
    const p = withQuest(quest('grow', 6));
    checkQuest(p, []);
    expect(p.quest!.done).toBe(true);
    const st = withQuest(quest('winter_store', 80), { food: 50 });
    checkQuest(st, []);
    expect(st.quest).toMatchObject({ done: false, progress: 50 });
    st.food = 80;
    checkQuest(st, []);
    expect(st.quest!.done).toBe(true);
  });

  it('誰も欠けない願いは、期限まで死亡が増えなければ達成', () => {
    const s = withQuest(quest('all_alive', 1, { deadline: 48 }), { week: 47 });
    checkQuest(s, []);
    expect(s.quest!.done).toBe(false);
    s.week = 48;
    checkQuest(s, []);
    expect(s.quest!.done).toBe(true);
  });

  it('誰かが亡くなると失敗の表示になり、期限が来ても達成しない', () => {
    const s = withQuest(quest('all_alive', 1, { deadline: 48 }), { week: 48 });
    s.stats.deaths = 1;
    checkQuest(s, []);
    expect(s.quest!.done).toBe(false);
    expect(getQuestView(s)).toMatchObject({ failed: true, done: false, countable: false });
  });
});
