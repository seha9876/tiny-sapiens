// 長老の助言・敗因のふり返り・次の目標（SPEC §24）。純粋関数だけ。
import { BALANCE } from '../data/balance';
import { ORIGINS } from '../data/origins';
import { getCalendar } from './calendar';
import { getCaveView } from './caves';
import { getMeal } from './meals';
import { getDeathCounts, type DeathCause } from './chronicle';
import { clampAssignments } from './commands';
import { forecastFood } from './food';
import { previewHunt } from './hunting';
import { canResearch } from './inventions';
import { isHuntingLegend } from './legends';
import { canMigrate } from './migration';
import { listOrigins } from './origins';
import { getAssignableMembers, getUnnamedAssignable, isAssignable } from './population';
import { INVENTIONS } from '../data/inventions';
import type { AchievementId, Assignments, GameState } from './types';

const A = BALANCE.advice;

export interface Advice {
  /** warn = 急ぎ、tip = できれば */
  tone: 'warn' | 'tip';
  text: string;
}

/** 今の割り振りを見て、いちばん大事なことを 1 つだけ言う。とくになければ null */
export function getAdvice(state: GameState, assignments: Assignments): Advice | null {
  if (state.status !== 'playing') return null;
  const a = clampAssignments(state, assignments);

  const net = forecastFood(state, assignments).net;
  if (net < 0) {
    const weeks = Math.floor(state.food / -net);
    if (weeks < A.foodWeeks) {
      return { tone: 'warn', text: weeks < 1 ? '今週、食べものが足りなくなる。採集か狩りに人をまわそう。' : `このままだと、${weeks} 週あまりで食べものがなくなる。` };
    }
  }

  const meal = getMeal(state).id;
  const health = state.members.reduce((t, m) => t + m.health, 0) / Math.max(1, state.members.length);
  if (meal === 'less' && health < A.weakHealth) return { tone: 'warn', text: 'ひかえめな食事で、みんな弱ってきた。食料の印のボタンで、量をもどそう。' };
  if (meal === 'plenty' && net < 0 && state.food / -net < A.foodWeeks * 2) return { tone: 'warn', text: 'たっぷり食べすぎて、たくわえが減ってきた。食事の量をもどそう。' };
  if (meal === 'normal' && net < 0 && health >= A.strongHealth && state.food / -net < A.foodWeeks * 2 && getCalendar(state.week).season === 'winter') {
    return { tone: 'tip', text: 'みんなまだ元気だ。食事を「ひかえめ」にすれば、たくわえが長もちする。' };
  }

  const hunt = previewHunt(state, a);
  if (hunt.fatal > 0 && hunt.hunters > 0 && (hunt.shortHanded || hunt.fatal >= A.fatal) && !isHuntingLegend(state)) {
    return { tone: 'warn', text: `${hunt.animal.name}は命にかかわる。${hunt.shortHanded ? `あと ${hunt.needed - a.hunt} 人ほしい。足りなければ見送ろう。` : '「慎重」に構えるか、今週は見送ろう。'}` };
  }

  const unnamed = getUnnamedAssignable(state);
  const tired = unnamed.filter((m) => m.health < A.tiredHealth).length;
  const tiredNamed = state.members.find((m) => m.named && isAssignable(m) && m.named.job !== 'rest' && m.health < A.tiredHealth);
  if (tiredNamed) return { tone: 'warn', text: `${tiredNamed.name}が疲れきっている。「ネームド」から休ませよう。` };
  if (tired > 0 && a.rest < tired) {
    return { tone: 'warn', text: `疲れた者が ${tired} 人いる。${tired - a.rest} 人は休ませたい。` };
  }

  if (state.region.abundance < A.poorLand) {
    if (canMigrate(state)) return { tone: 'tip', text: 'この土地はやせてきた。見つけた土地へ移るのもよい。' };
    if (a.scout === 0) return { tone: 'tip', text: 'この土地はやせてきた。偵察を出して、次の土地をさがそう。' };
  }

  // 候補が見つかったあとの偵察は、何も進まない
  if (state.migrationOptions.length > 0) {
    const idleScout = state.members.find((m) => m.named?.job === 'scout' && isAssignable(m));
    if (idleScout || a.scout > 0) return { tone: 'tip', text: `移住先はもう見つかっている。${idleScout ? `${idleScout.name}に` : '偵察の者に'}別の仕事をまかせよう。` };
  }

  if (state.tools < getAssignableMembers(state).length * A.toolsPerWorker && a.craft === 0) {
    return { tone: 'tip', text: '道具が足りない。道具づくりに人を出すと、仕事がはかどり、知恵もたまる。' };
  }

  if (state.week < A.beginnerWeeks && INVENTIONS.some((i) => canResearch(state, i.id).ok)) {
    return { tone: 'tip', text: '知恵がたまった。「発明」で部族を強くしよう。' };
  }

  if (state.lastCaveWeek === undefined && getCaveView(state).ok) {
    return { tone: 'tip', text: '近くに洞窟を見つけた。「野営地」から、ネームドをたんけんに出せる。' };
  }

  const idle = a.rest - tired;
  if (idle >= A.idle && idle > unnamed.length / 2) return { tone: 'tip', text: `元気な者が ${idle} 人、手があいている。` };
  return null;
}

const DEFEAT_TIPS: Record<DeathCause['type'], { title: string; tip: string }> = {
  weak: { title: '衰弱', tip: '飢えと疲れは、少しずつ命をけずる。体力の低い者は休ませ、秋のうちに食料をためておこう。' },
  hunt: { title: '狩りの傷', tip: '「命の危険」が出ている獲物は、人手をそろえるか、「慎重」に構えるか、見送ろう。' },
  age: { title: '寿命', tip: '子どもは、食料に余裕があり、元気な大人が多いほど生まれやすい。若い世代を育てよう。' },
  event: { title: '思いがけないできごと', tip: 'できごとは、道具や薬草、人手があると切り抜けやすい。少し余裕を持っておこう。' },
};

/** 絶滅したとき、いちばん多かった死因と、次に向けたひとこと */
export function reviewDefeat(state: GameState): { cause: string; count: number; winter: boolean; tip: string } | null {
  if (state.status !== 'lost') return null;
  const counts = getDeathCounts(state);
  const top = (Object.keys(DEFEAT_TIPS) as DeathCause['type'][]).sort((x, y) => counts[y] - counts[x])[0]!;
  if (counts[top] === 0) return null;
  return { cause: DEFEAT_TIPS[top].title, count: counts[top], winter: getCalendar(state.week).season === 'winter', tip: DEFEAT_TIPS[top].tip };
}

export interface Goal {
  title: string;
  hint: string;
}

/** 次に遊ぶときの目標。まだの勝ち方と、解放できる起源から、手の届きやすい順に limit 件まで */
export function getNextGoals(achievements: Partial<Record<AchievementId, unknown>>, limit = 3): Goal[] {
  const has = (id: AchievementId) => achievements[id] !== undefined;
  const goals: Goal[] = [];
  if (!has('first_winter')) goals.push({ title: '冬を 1 回越える', hint: `起源「${ORIGINS.find((o) => o.unlock === 'first_winter')!.name}」が選べるようになる` });
  const wins: [AchievementId, string, string][] = [
    ['win_agriculture', '「農耕」で勝つ', '土器をつくり、知恵をためる。いちばん早い道'],
    ['win_pastoralism', '「牧畜」で勝つ', '犬の家畜化から、獣とともに生きる道'],
    ['win_alliance', '「大集会」で勝つ', '好きな素材を贈り、3 つの部族と盟約を結ぶ'],
    ['win_village', '「村づくり」で勝つ', '住居を築き、大きな部族を育てる'],
  ];
  for (const [id, title, hint] of wins) if (!has(id)) goals.push({ title, hint });
  for (const o of listOrigins(achievements)) {
    if (o.unlockHint && o.unlock !== 'first_winter' && !o.unlock!.startsWith('win_')) goals.push({ title: `起源「${o.name}」を解放する`, hint: o.unlockHint });
  }
  if (!has('hard_win')) goals.push({ title: '「きびしい」で勝つ', hint: '得点の倍率も高くなる' });
  if (!has('trial_one')) goals.push({ title: '試練を重ねて勝つ', hint: '一度勝つと、はじめるときに選べる' });
  if (!has('trial_all')) goals.push({ title: '試練をすべて重ねて勝つ', hint: '氷河の伝説になる' });
  return goals.slice(0, limit);
}
