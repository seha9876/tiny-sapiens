// 季節の願い（SPEC §17）。季節のはじめに 1 つ選ばれ、期限までにかなえるとほうびが入る。
import { BALANCE } from '../data/balance';
import { QUESTS } from '../data/quests';
import { getCalendar } from './calendar';
import { record } from './chronicle';
import { clampAssignments, headcounts } from './commands';
import { meetsCondition } from './events';
import { formatMaterials } from './materials';
import { weightedPick, type Rng } from './rng';
import type { GameState, LogEntry, MaterialId, QuestDef, QuestMetric, QuestReward } from './types';

export function getQuestDef(id: string): QuestDef | undefined {
  return QUESTS.find((q) => q.id === id);
}

export function rewardText(r: QuestReward): string {
  const parts: string[] = [];
  if (r.food) parts.push(`食料 +${r.food}`);
  if (r.wisdom) parts.push(`知恵 +${r.wisdom}`);
  if (r.tools) parts.push(`道具 +${r.tools}`);
  if (r.health) parts.push(`健康 +${r.health}`);
  const m = formatMaterials(r.materials ?? {});
  if (m) parts.push(m);
  return parts.join('・');
}

/** 新しい季節の願いを選ぶ。前の季節と同じものは続けて選ばない（state は呼び出し側が所有するコピー） */
export function startQuest(state: GameState, rng: Rng, log: LogEntry[]): void {
  // シナリオの目標だけに集中できるよう、願いは出さない
  if (state.scenario) return;
  const prev = state.quest?.id;
  const heads = headcounts(state, clampAssignments(state, state.lastAssignments));
  const pool = QUESTS.filter((q) => q.id !== prev && meetsCondition(state, q.condition, heads));
  const def = weightedPick(rng, pool, (q) => q.weight);
  if (!def) {
    state.quest = null;
    return;
  }
  const W = BALANCE.calendar.weeksPerSeason;
  state.quest = {
    id: def.id,
    target: Math.ceil(def.base + (def.perMember ?? 0) * state.members.length),
    progress: 0,
    baseline: def.metric === 'survive' ? state.stats.deaths : 0,
    deadline: (Math.floor(state.week / W) + 1) * W,
    done: false,
  };
  log.push({ tone: 'info', text: `季節の願い「${def.title}」: ${questText(state)}` });
}

function questText(state: Pick<GameState, 'quest'>): string {
  const def = state.quest ? getQuestDef(state.quest.id) : undefined;
  return def && state.quest ? def.text.split('{n}').join(String(state.quest.target)) : '';
}

/** ほうびを渡す（state は呼び出し側が所有するコピー） */
export function grantReward(state: GameState, r: QuestReward): void {
  state.food += r.food ?? 0;
  state.wisdom += r.wisdom ?? 0;
  state.tools += r.tools ?? 0;
  for (const [id, n] of Object.entries(r.materials ?? {}) as [MaterialId, number][]) state.materials[id] += n;
  if (r.health) for (const m of state.members) m.health = Math.min(BALANCE.health.max, m.health + r.health);
}

function complete(state: GameState, def: QuestDef, log: LogEntry[]): void {
  const q = state.quest!;
  q.done = true;
  q.progress = q.target;
  state.stats.questsDone += 1;
  const r = def.reward;
  grantReward(state, r);
  log.push({ tone: 'good', text: `季節の願い「${def.title}」がかなった！（${rewardText(r)}）`, scene: 'quest', prelude: 'みんなの願いが…' });
  record(state, 'quest', `季節の願い「${def.title}」をかなえた。`);
}

/** 数えかたが metric の願いを amount だけ進める。届いたらその場でほうび */
export function addQuestProgress(state: GameState, metric: QuestMetric, amount: number, log: LogEntry[]): void {
  const q = state.quest;
  if (!q || q.done || amount <= 0) return;
  const def = getQuestDef(q.id);
  if (!def || def.metric !== metric) return;
  q.progress = Math.min(q.target, q.progress + amount);
  // 小数の足し込みの誤差で、ぴったり届かないことがないようにする
  if (q.progress >= q.target - 1e-6) complete(state, def, log);
}

/** 週の終わりに、いまの値で見る願い（人口・たくわえ・誰も欠けない）を確かめる。week を進めたあとに呼ぶ */
export function checkQuest(state: GameState, log: LogEntry[]): void {
  const q = state.quest;
  const def = q ? getQuestDef(q.id) : undefined;
  if (!q || !def || q.done || state.members.length === 0) return;
  if (def.metric === 'population') q.progress = Math.min(q.target, state.members.length);
  else if (def.metric === 'stock') q.progress = Math.min(q.target, state.food);
  else if (def.metric === 'survive') q.progress = state.week >= q.deadline && state.stats.deaths === q.baseline ? q.target : 0;
  else return;
  if (q.progress >= q.target) complete(state, def, log);
}

export interface QuestView {
  title: string;
  text: string;
  /** 表示用（切り捨て） */
  progress: number;
  target: number;
  /** 0〜100 */
  percent: number;
  weeksLeft: number;
  done: boolean;
  /** もうかなわない（誰も欠けない願いで、誰かが亡くなった） */
  failed: boolean;
  reward: string;
  /** 進み具合のバーを出すか（誰も欠けない願いでは出さない） */
  countable: boolean;
}

export function getQuestView(state: GameState): QuestView | null {
  const q = state.quest;
  const def = q ? getQuestDef(q.id) : undefined;
  if (!q || !def) return null;
  const now = q.done ? q.target
    : def.metric === 'population' ? Math.min(q.target, state.members.length)
    : def.metric === 'stock' ? Math.min(q.target, state.food)
    : q.progress;
  return {
    title: def.title,
    text: questText(state),
    progress: Math.floor(now + 1e-6),
    target: q.target,
    percent: Math.min(100, Math.round((now / q.target) * 100)),
    weeksLeft: Math.max(0, q.deadline - state.week),
    done: q.done,
    failed: !q.done && def.metric === 'survive' && state.stats.deaths > q.baseline,
    reward: rewardText(def.reward),
    countable: def.metric !== 'survive',
  };
}

/** 今が季節の最初の週か */
export function isSeasonStart(week: number): boolean {
  return getCalendar(week).weekOfSeason === 1;
}
