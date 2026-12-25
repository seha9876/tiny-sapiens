// 年代記（部族の歴史）。SPEC §8.2。
import { BALANCE } from '../data/balance';
import { EPITHETS } from '../data/epithets';
import { getCalendar } from './calendar';
import { getBonus } from './modifiers';
import { ageYears, removeMember } from './population';
import { namedCount, promoteRandom, skillLevel, workLabel, WORK_IDS } from './named';
import type { Rng } from './rng';
import type { ChronicleKind, GameState, LogEntry, Member, WorkId } from './types';

/** 年代記に 1 件足す。300 件を超えたら、先頭の founding を残して古い順に捨てる（state は呼び出し側が所有するコピー） */
/** 年代記に 1 件足す。week を省くと今の週 */
export function record(state: GameState, kind: ChronicleKind, text: string, week: number = state.week): void {
  state.chronicle.push({ week, kind, text });
  while (state.chronicle.length > BALANCE.chronicle.max) {
    state.chronicle.splice(state.chronicle[0]?.kind === 'founding' ? 1 : 0, 1);
  }
}

function getEpithetName(id: string | undefined): string | undefined {
  return EPITHETS.find((e) => e.id === id)?.name;
}

/** 死因。hunt は獲物の名前を添える */
export type DeathCause = { type: 'hunt'; animal: string } | { type: 'weak' } | { type: 'age' } | { type: 'event' };

function causeText(cause: DeathCause): string {
  switch (cause.type) {
    case 'hunt':
      return `${cause.animal}にやられて`;
    case 'weak':
      return '衰弱で';
    case 'age':
      return '寿命で';
    case 'event':
      return '思いがけないできごとで';
  }
}

/** 年代記から、死因ごとの人数を数える（死因の文で見分ける。古い記録が捨てられていれば、そのぶん少ない） */
export function getDeathCounts(state: Pick<GameState, 'chronicle'>): Record<DeathCause['type'], number> {
  const counts = { hunt: 0, weak: 0, age: 0, event: 0 };
  for (const e of state.chronicle) {
    if (e.kind !== 'death') continue;
    const type = (['weak', 'age', 'event'] as const).find((t) => e.text.includes(causeText({ type: t })));
    if (type) counts[type] += 1;
    else if (e.text.includes('にやられて')) counts.hunt += 1;
  }
  return counts;
}

/** そのネームドのいちばん高い腕前の仕事（同じなら gather, hunt, craft, scout の順で先） */
function bestWork(m: Member): WorkId {
  const skills = m.named!.skills;
  let best = WORK_IDS[0]!;
  for (const w of WORK_IDS) if (skills[w] > skills[best]) best = w;
  return best;
}

/** 死亡を記録する（埋葬の知恵もここで入れる）。名前や腕前がわかるうちに（removeMember の前に）呼ぶ。grievers は悲しむ人の名前 */
export function recordDeath(state: GameState, m: Member, cause: DeathCause, grievers: string[] = []): void {
  const epithet = getEpithetName(m.named?.epithet);
  let text = `${epithet ? `「${epithet}」` : ''}${m.name}（${ageYears(m)} 歳）が${causeText(cause)}亡くなった。`;
  if (m.named) {
    const best = bestWork(m);
    text += `${workLabel(best)} Lv${skillLevel(m.named.skills[best])} の名手だった。`;
  }
  if (grievers.length > 0) text += `${grievers.join('・')}が深く悲しんだ。`;
  record(state, 'death', text);
  // 埋葬: 亡くなった者 1 人ごとに知恵（原因を問わない）
  state.wisdom += getBonus(state, 'burialWisdom');
}

/**
 * 誰かが亡くなったときの共通の処理（SPEC §3.2）。死亡のログは呼び出し側が先に出しておく。
 * 年代記に残し、メンバーから外し、悲しみ（相棒・親・子）・相棒の解除・継承をまとめて行う。
 * ターンでもイベントでも、死亡はすべてここを通す。state は呼び出し側が所有するコピー。
 */
export function onDeath(state: GameState, rng: Rng, m: Member, cause: DeathCause, log: LogEntry[]): void {
  // 悲しむ人: 相棒・親・子のうち、今も生きている者
  const grieving = state.members.filter(
    (x) =>
      x.id !== m.id &&
      (x.named?.partnerId === m.id || m.named?.partnerId === x.id || m.parentIds?.includes(x.id) || x.parentIds?.includes(m.id)),
  );
  recordDeath(state, m, cause, grieving.map((x) => x.name));
  removeMember(state, m.id);
  for (const x of grieving) {
    x.griefWeeks = BALANCE.grief.weeks;
    log.push({ tone: 'bad', text: `${x.name}は深い悲しみに沈んでいる…` });
  }
  // 相棒を解除し、数えていた連続の週も消す
  for (const x of state.members) {
    if (!x.named) continue;
    if (x.named.partnerId === m.id) delete x.named.partnerId;
    delete x.named.together[m.id];
  }
  if (m.named) inheritSkill(state, rng, m, log);
  // かなわなかった夢は、悲しむネームド（相棒を先に）が引きつぐ（SPEC §38）
  const dream = m.named?.dream;
  const follower = grieving.filter((x) => x.named && x.id !== m.id).sort((x, y) => Number(m.named?.partnerId === y.id) - Number(m.named?.partnerId === x.id))[0];
  if (dream && follower?.named) follower.named.promise = { id: dream.id, of: m.name };
}

/** 亡くなったネームドのいちばん高い腕前を、子の 1 人（生きていてネームドでない者のうち、いちばん年上）に受け継がせる */
function inheritSkill(state: GameState, rng: Rng, m: Member, log: LogEntry[]): void {
  const child = state.members
    .filter((x) => !x.named && x.parentIds?.includes(m.id))
    .sort((x, y) => y.ageWeeks - x.ageWeeks || x.id - y.id)[0];
  if (!child) return;
  const work = bestWork(m);
  const heir = { work, exp: Math.floor(m.named!.skills[work] / 2) };
  const text = `${m.name}の${workLabel(work)}の腕を、子の${child.name}が受け継いだ。`;
  // 大人・老人ならすぐ昇格（目標数は無視、上限は守る）。上限なら大人になる前の子と同じく heir に持たせる
  if (child.ageWeeks >= BALANCE.age.adultFromWeeks && namedCount(state) < BALANCE.named.max) {
    promoteRandom(state, rng, log, { member: child, heir });
  } else if (!child.heir || child.heir.exp < heir.exp) {
    child.heir = heir;
  }
  log.push({ tone: 'good', text });
  record(state, 'named', text);
  state.stats.inheritances += 1;
}

export interface ChronicleGroup {
  year: number;
  seasonName: string;
  entries: { weekOfSeason: number; kind: ChronicleKind; text: string }[];
}

/** UI 用。年・季節ごとにまとめ、新しい順に返す（中の記録も新しい順） */
export function getChronicle(state: Pick<GameState, 'chronicle'>): ChronicleGroup[] {
  const groups: ChronicleGroup[] = [];
  for (let i = state.chronicle.length - 1; i >= 0; i--) {
    const e = state.chronicle[i]!;
    const cal = getCalendar(e.week);
    let g = groups[groups.length - 1];
    if (!g || g.year !== cal.year || g.seasonName !== cal.seasonName) {
      g = { year: cal.year, seasonName: cal.seasonName, entries: [] };
      groups.push(g);
    }
    g.entries.push({ weekOfSeason: cal.weekOfSeason, kind: e.kind, text: e.text });
  }
  return groups;
}
