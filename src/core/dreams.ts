// ネームドの夢（SPEC §38）。ひとりずつ夢をもち、かなうと本人が育ち、部族みんなが元気になる。罰や期限はない。
import { BALANCE } from '../data/balance';
import { DREAMS, type DreamDef, type DreamMetric } from '../data/dreams';
import { record } from './chronicle';
import { getAnimalDef } from './defs';
import { gainExp, skillLevel, WORK_IDS } from './named';
import { getAgeStage } from './population';
import { createRng, pick } from './rng';
import type { AnimalId, Dream, GameState, LogEntry, Member } from './types';

const D = BALANCE.dream;

export interface DreamView {
  text: string;
  wish: string;
  /** 引きついだ夢なら、もとの持ち主 */
  of?: string;
  now: number;
  goal: number;
  /** 0〜1 */
  progress: number;
}

function killsOf(m: Member, ok: (id: AnimalId) => boolean): number {
  return (Object.entries(m.named!.record.kills) as [AnimalId, number][]).reduce((t, [id, n]) => t + (ok(id) ? n : 0), 0);
}

/** その夢の、いまの値 */
function valueOf(state: GameState, m: Member, metric: DreamMetric, mark?: string): number {
  const n = m.named!;
  switch (metric) {
    case 'bigKill': return killsOf(m, (id) => getAnimalDef(id).difficulty >= D.bigDifficulty);
    case 'kills': return killsOf(m, () => true);
    case 'learn': return WORK_IDS.filter((w) => w !== n.specialty).reduce((t, w) => t + skillLevel(n.skills[w]), 0);
    case 'master': return skillLevel(n.skills[n.specialty]);
    case 'newLand': return mark !== undefined && mark !== state.region.id ? 1 : 0;
    case 'stock': return Math.floor(state.food);
    case 'people': return state.members.length;
    case 'friend': return Math.max(0, ...state.neighbors.map((x) => Math.floor(x.relation)));
    case 'invent': return state.inventions.length;
    case 'partner': return n.partnerId === undefined ? 0 : 1;
  }
}

/** 夢を見はじめるときの目標。いまの部族では意味のない夢なら null */
function goalOf(state: GameState, m: Member, metric: DreamMetric): number | null {
  const now = valueOf(state, m, metric);
  switch (metric) {
    case 'bigKill': return now + 1;
    case 'kills': return now + D.kills;
    case 'learn': return now + 1;
    case 'master': return now < D.masterLevel ? D.masterLevel : null;
    case 'newLand': return 1;
    case 'stock': { const goal = Math.round((state.members.length * D.stockPerMember + D.stockBase) / 10) * 10; return now < goal ? goal : null; }
    case 'people': return now + D.people;
    case 'friend': return state.neighbors.length > 0 && now < D.friend ? D.friend : null;
    case 'invent': return now + D.invent;
    case 'partner': return now === 0 && state.members.filter((x) => x.named).length >= 2 ? 1 : null;
  }
}

const defOf = (id: string): DreamDef | undefined => DREAMS.find((d) => d.id === id);

function startDream(state: GameState, m: Member, d: DreamDef, goal: number, of?: string): void {
  const dream: Dream = { id: d.id, goal, from: valueOf(state, m, d.metric), week: state.week };
  if (d.metric === 'newLand') dream.mark = state.region.id;
  if (of !== undefined) dream.of = of;
  m.named!.dream = dream;
  m.named!.lastDream = d.id;
}

/** 週の終わり: かなった夢をたたえ、夢のない者は新しい夢を見る（state は呼び出し側が所有するコピー）。本流の乱数は使わない */
export function updateDreams(state: GameState, log: LogEntry[]): void {
  // シナリオは、決まった始まり方で難しさを合わせてあるので、夢は見ない
  if (state.scenario) return;
  for (const m of state.members) {
    const n = m.named;
    if (!n) continue;
    if (n.promise) {
      const { id, of } = n.promise;
      delete n.promise;
      const d = defOf(id);
      const goal = d ? goalOf(state, m, d.metric) : null;
      if (d && goal !== null) {
        startDream(state, m, d, goal, of);
        const text = `${m.name}は、${of}の夢を引きつぐと誓った。`;
        log.push({ tone: 'good', text: `${text}「${d.text}」` });
        record(state, 'named', text);
        continue;
      }
    }
    const def = n.dream ? defOf(n.dream.id) : undefined;
    if (n.dream && def) {
      if (valueOf(state, m, def.metric, n.dream.mark) < n.dream.goal) {
        // 長くかなわない夢は、べつの夢にかわる（次の週に見る）
        if (state.week - n.dream.week >= D.changeWeeks) delete n.dream;
        continue;
      }
      const text = def.done.replace('{name}', m.name) + (n.dream.of ? `それは、亡き${n.dream.of}の夢でもあった。` : '');
      delete n.dream;
      n.dreamsDone = (n.dreamsDone ?? 0) + 1;
      n.dreamFrom = state.week + D.restWeeks;
      state.stats.dreams = (state.stats.dreams ?? 0) + 1;
      state.wisdom += D.wisdom;
      for (const x of state.members) x.health = Math.min(BALANCE.health.max, x.health + D.health);
      log.push({ tone: 'good', text: `【${m.name}の夢がかなった】${text}（知恵 +${D.wisdom}・みんなの体力 +${D.health}）`, scene: 'quest', event: { id: 'dream', heroId: m.id }, prelude: `${m.name}が、うれしそうにやってくる…` });
      gainExp(state, m, n.specialty, D.exp, log);
      record(state, 'named', `${m.name}の夢がかなった。${text}`);
      continue;
    }
    if (state.week < Math.max(D.fromWeek, n.dreamFrom ?? 0) || getAgeStage(m) === 'child') continue;
    const taken = new Set(state.members.map((x) => x.named?.dream?.id));
    const options = DREAMS.flatMap((d) => {
      const goal = taken.has(d.id) || n.lastDream === d.id ? null : goalOf(state, m, d.metric);
      return goal === null ? [] : [{ d, goal }];
    });
    const rng = createRng(Math.imul(state.seed ^ 0x6a09e667, 0x9e3779b1) ^ Math.imul(m.id * 1024 + state.week, 0x85ebca6b));
    const next = pick(rng, options);
    if (!next) continue;
    startDream(state, m, next.d, next.goal);
    log.push({ tone: 'info', text: `${m.name}が、夢を語った。「${next.d.text}」` });
  }
}

/** 表示用。夢がなければ null */
export function getDreamView(state: GameState, id: number): DreamView | null {
  const m = state.members.find((x) => x.id === id);
  const dream = m?.named?.dream;
  const def = dream && defOf(dream.id);
  if (!m || !dream || !def) return null;
  const now = Math.min(dream.goal, valueOf(state, m, def.metric, dream.mark));
  // 「あと n」の夢は、始めてからの数で見せる
  const counted = def.metric === 'kills' || def.metric === 'invent' || def.metric === 'bigKill' || def.metric === 'learn';
  const base = counted ? dream.from : 0;
  const shownNow = Math.max(0, now - base);
  const shownGoal = dream.goal - base;
  return {
    text: def.text,
    ...(dream.of ? { of: dream.of } : {}),
    wish: def.wish.replace('{n}', String(counted ? Math.max(1, shownGoal - shownNow) : shownGoal)),
    now: shownNow, goal: shownGoal, progress: shownGoal > 0 ? Math.min(1, shownNow / shownGoal) : 1,
  };
}
