// ネームド（名のある仲間）: 仕事ごとの腕前・昇格・仕事の配置・詳細表示のデータ。SPEC §3.1。
import { BALANCE } from '../data/balance';
import { record } from './chronicle';
import { getAnimalDef } from './defs';
import { ageYears, getAgeStage, isAssignable } from './population';
import { pick, type Rng } from './rng';
import type { AgeStage, AnimalDef, CommandId, GameState, LogEntry, Member, WorkId } from './types';

export const WORK_IDS: readonly WorkId[] = ['gather', 'hunt', 'craft', 'scout'];

const WORK_LABELS: Record<WorkId, string> = { gather: '採集', hunt: '狩り', craft: '道具づくり', scout: '偵察' };

export function workLabel(work: WorkId): string {
  return WORK_LABELS[work];
}

/** 経験値からレベル（1〜）を出す */
export function skillLevel(exp: number): number {
  const table = BALANCE.named.levelExp;
  let level = 1;
  for (let i = 1; i < table.length; i++) if (exp >= table[i]!) level = i + 1;
  return level;
}

/** 腕前の倍率。Lv1 で ×1.0、1 レベルごとに +0.1 */
export function skillMult(level: number): number {
  return 1 + BALANCE.named.multPerLevel * (level - 1);
}

export function maxSkillLevel(): number {
  return BALANCE.named.levelExp.length;
}

export function isNamed(m: Member): boolean {
  return m.named !== undefined;
}

export function namedCount(state: Pick<GameState, 'members'>): number {
  return state.members.filter((m) => m.named).length;
}

/** 人口に応じたネームドの目標数 */
export function targetNamedCount(population: number): number {
  return Math.min(BALANCE.named.max, Math.floor(population / BALANCE.named.perPopulation));
}

/** その週の、ネームドの実際の仕事。ケガ・子どもは仕事を残したまま休養になる */
export function effectiveJob(m: Member): CommandId {
  if (!m.named) return 'rest';
  return isAssignable(m) ? m.named.job : 'rest';
}

/** ネームドのうち、その仕事に就いている者 */
export function namedWorkers(state: Pick<GameState, 'members'>, work: WorkId): Member[] {
  return state.members.filter((m) => m.named && effectiveJob(m) === work);
}

/** ネームドではない大人をランダムに 1 人ネームドにする（得意な仕事つき）。いなければ null。state は呼び出し側が所有するコピー */
export function promoteRandom(state: GameState, rng: Rng, log: LogEntry[]): Member | null {
  const m = pick(rng, state.members.filter((x) => !x.named && getAgeStage(x) === 'adult'));
  if (!m) return null;
  const specialty = pick(rng, WORK_IDS) ?? 'gather';
  const skills: Record<WorkId, number> = { gather: 0, hunt: 0, craft: 0, scout: 0 };
  skills[specialty] = BALANCE.named.levelExp[BALANCE.named.specialtyStartLevel - 1] ?? 0;
  m.named = { skills, job: specialty, specialty, record: { weeksWorked: 0, kills: {} } };
  log.push({ tone: 'good', text: `${m.name}が頭角をあらわした！（得意: ${workLabel(specialty)}）` });
  record(state, 'named', `${m.name}が頭角をあらわした（得意: ${workLabel(specialty)}）。`);
  return m;
}

/** 目標数に届いていなければ 1 人昇格させる（降格はしない） */
export function promoteNamed(state: GameState, rng: Rng, log: LogEntry[]): Member | null {
  if (namedCount(state) >= targetNamedCount(state.members.length)) return null;
  return promoteRandom(state, rng, log);
}

/** 経験値を足す。レベルが上がったらログに書く */
export function gainExp(m: Member, work: WorkId, amount: number, log: LogEntry[]): void {
  if (!m.named || amount <= 0) return;
  const before = skillLevel(m.named.skills[work]);
  m.named.skills[work] += amount;
  const after = skillLevel(m.named.skills[work]);
  if (after > before) {
    log.push({ tone: 'good', text: `${m.name}の${workLabel(work)}の腕が上がった！（Lv${after}）` });
  }
}

/** ネームドの仕事を変える。ネームドでない・不明な仕事なら state をそのまま返す（純粋関数） */
export function setNamedJob(state: GameState, id: number, job: CommandId): GameState {
  if (state.status !== 'playing') return state;
  const target = state.members.find((m) => m.id === id);
  if (!target?.named || target.named.job === job) return state;
  if (job !== 'rest' && !WORK_IDS.includes(job)) return state;
  const s = structuredClone(state);
  const m = s.members.find((x) => x.id === id);
  if (m?.named) m.named.job = job;
  return s;
}

// ---------- 表示用のデータ（UI は計算せず、これを読む） ----------

export interface NamedRow {
  id: number;
  name: string;
  stage: AgeStage;
  /** 選んでいる仕事 */
  job: CommandId;
  /** 今週は自動で休養になるか（ケガ・子ども） */
  forcedRest: boolean;
  injured: boolean;
  /** 選んでいる仕事のレベル。休養なら null */
  level: number | null;
  specialty: WorkId;
  /** 仕事ごとのレベル（仕事のチップに出す） */
  levels: Record<WorkId, number>;
}

/** AssignPanel のネームド欄・NamedSheet */
export function getNamedRows(state: Pick<GameState, 'members'>): NamedRow[] {
  return state.members
    .filter((m) => m.named)
    .map((m) => {
      const n = m.named!;
      return {
        id: m.id,
        name: m.name,
        stage: getAgeStage(m),
        job: n.job,
        forcedRest: !isAssignable(m),
        injured: m.injured,
        level: n.job === 'rest' ? null : skillLevel(n.skills[n.job as WorkId]),
        specialty: n.specialty,
        levels: {
          gather: skillLevel(n.skills.gather),
          hunt: skillLevel(n.skills.hunt),
          craft: skillLevel(n.skills.craft),
          scout: skillLevel(n.skills.scout),
        },
      };
    });
}

/** コマンドごとのネームドの人数（割り振りの人数にはふくまれない分）。UI の「＋ネームド n人」用 */
export function getNamedAssignedCounts(state: Pick<GameState, 'members'>): Record<WorkId, number> {
  const out: Record<WorkId, number> = { gather: 0, hunt: 0, craft: 0, scout: 0 };
  for (const w of WORK_IDS) out[w] = namedWorkers(state, w).length;
  return out;
}

export interface SkillDetail {
  work: WorkId;
  label: string;
  level: number;
  exp: number;
  /** 次のレベルのしきい値。最大レベルなら null */
  nextExp: number | null;
  /** 今のレベルから次のレベルまでの進み具合（0〜1）。最大レベルは 1 */
  progress: number;
  mult: number;
  specialty: boolean;
}

export interface MemberDetail {
  id: number;
  name: string;
  stage: AgeStage;
  years: number;
  health: number;
  injured: boolean;
  named: boolean;
  job: CommandId | null;
  skills: SkillDetail[];
  weeksWorked: number;
  kills: { animal: AnimalDef; count: number }[];
}

export function getMemberDetail(state: Pick<GameState, 'members'>, id: number): MemberDetail | null {
  const m = state.members.find((x) => x.id === id);
  if (!m) return null;
  const n = m.named;
  const table = BALANCE.named.levelExp;
  const skills: SkillDetail[] = n
    ? WORK_IDS.map((work) => {
        const exp = n.skills[work];
        const level = skillLevel(exp);
        const nextExp = table[level] ?? null;
        const base = table[level - 1] ?? 0;
        return {
          work,
          label: workLabel(work),
          level,
          exp,
          nextExp,
          progress: nextExp === null ? 1 : Math.max(0, Math.min(1, (exp - base) / (nextExp - base))),
          mult: skillMult(level),
          specialty: n.specialty === work,
        };
      })
    : [];
  const kills = n
    ? (Object.entries(n.record.kills) as [keyof typeof n.record.kills, number][])
        .filter(([, c]) => c > 0)
        .map(([id2, count]) => ({ animal: getAnimalDef(id2), count }))
        .sort((x, y) => y.count - x.count)
    : [];
  return {
    id: m.id,
    name: m.name,
    stage: getAgeStage(m),
    years: ageYears(m),
    health: Math.round(m.health),
    injured: m.injured,
    named: !!n,
    job: n ? n.job : null,
    skills,
    weeksWorked: n?.record.weeksWorked ?? 0,
    kills,
  };
}
