// ネームド（名のある仲間）: 仕事ごとの腕前・昇格・仕事の配置・詳細表示のデータ。SPEC §3.1。
import { BALANCE } from '../data/balance';
import { record } from './chronicle';
import { EPITHETS } from '../data/epithets';
import { TALENTS } from '../data/talents';
import { TRAITS } from '../data/traits';
import { getAnimalDef, getTraitDef } from './defs';
import { ageYears, getAgeStage, isAssignable, workEfficiency } from './population';
import { int, pick, type Rng } from './rng';
import type { AgeStage, AnimalDef, CommandId, GameState, Heir, LogEntry, Member, TraitDef, WorkId } from './types';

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

/** その人の性格のマスタ。ネームドでなければ undefined */
export function traitOf(m: Pick<Member, 'named'>): TraitDef | undefined {
  return m.named ? TRAITS.find((x) => x.id === m.named!.trait) : undefined;
}

/**
 * ネームド 1 人分の寄与。作業効率 × 腕前倍率 × 性格 × 相棒 × 悲しみ（SPEC §3.2）。
 * 相棒の ×1.1 は、相棒がその週に同じ仕事へ実際に就いているときだけ。悲しみは workEfficiency に入っている。
 */
export function namedWorkPower(state: Pick<GameState, 'members'>, m: Member, work: WorkId): number {
  const n = m.named;
  if (!n) return 0;
  const partner = n.partnerId === undefined ? undefined : state.members.find((x) => x.id === n.partnerId);
  const withPartner = partner !== undefined && effectiveJob(partner) === work;
  return (
    workEfficiency(m) *
    skillMult(skillLevel(n.skills[work])) *
    (traitOf(m)?.work?.[work] ?? 1) *
    (withPartner ? BALANCE.bond.workMult : 1)
  );
}

/** 狩りのケガ・死亡の確率に、その人の分だけ掛ける倍率 */
export function riskMult(m: Member): number {
  return traitOf(m)?.risk ?? 1;
}

/** 働いた週の健康の減りの倍率 */
export function fatigueMult(m: Member): number {
  return traitOf(m)?.fatigue ?? 1;
}

/** 本人の食料消費の倍率 */
export function foodUseMult(m: Member): number {
  return traitOf(m)?.foodUse ?? 1;
}

/** 老人 1 人ぶんの、毎週の長老の知恵（物知りは倍） */
export function elderWisdom(m: Member): number {
  return BALANCE.elderWisdomPerWeek * (traitOf(m)?.elderWisdom ?? 1);
}

/** 受け継ぐ腕前の経験値に下限（得意の初期値）を掛ける */
function heirExp(exp: number): number {
  return Math.max(BALANCE.named.levelExp[BALANCE.named.specialtyStartLevel - 1] ?? 0, exp);
}

export interface PromoteOptions {
  /** 昇格させる人。省くと、ネームドでない大人からランダムに 1 人 */
  member?: Member;
  /** 受け継ぐ腕前。省くと member.heir を使う。あれば得意と経験値を上書きする */
  heir?: Heir;
}

/** ネームドではない大人をネームドにする（性格・得意な仕事つき）。いなければ null。state は呼び出し側が所有するコピー */
export function promoteRandom(state: GameState, rng: Rng, log: LogEntry[], opts: PromoteOptions = {}): Member | null {
  const m = opts.member ?? pick(rng, state.members.filter((x) => !x.named && getAgeStage(x) === 'adult'));
  if (!m) return null;
  const heir = opts.heir ?? m.heir;
  const drawn = pick(rng, WORK_IDS) ?? 'gather';
  const trait = pick(rng, TRAITS)?.id ?? 'diligent';
  const specialty = heir?.work ?? drawn;
  const skills: Record<WorkId, number> = { gather: 0, hunt: 0, craft: 0, scout: 0 };
  skills[specialty] = heir
    ? heirExp(heir.exp)
    : (BALANCE.named.levelExp[BALANCE.named.specialtyStartLevel - 1] ?? 0);
  m.named = { skills, job: specialty, specialty, trait, together: {}, record: { weeksWorked: 0, kills: {} } };
  delete m.heir;
  const traitName = getTraitDef(trait).name;
  log.push({ tone: 'good', text: `${m.name}が頭角をあらわした！（得意: ${workLabel(specialty)}・${traitName}）` });
  record(state, 'named', `${m.name}が頭角をあらわした（得意: ${workLabel(specialty)}・${traitName}）。`);
  return m;
}

/**
 * 目標数に届いていなければ 1 人昇格させる（降格はしない）。
 * 受け継ぐ腕前を持つ大人がいれば先に昇格させ、その人は目標数を無視する（上限は守る）。
 */
export function promoteNamed(state: GameState, rng: Rng, log: LogEntry[]): Member | null {
  const count = namedCount(state);
  if (count >= BALANCE.named.max) return null;
  const heir = state.members
    .filter((x) => !x.named && x.heir && getAgeStage(x) === 'adult')
    .sort((x, y) => y.ageWeeks - x.ageWeeks || x.id - y.id)[0];
  if (heir) return promoteRandom(state, rng, log, { member: heir });
  if (count >= targetNamedCount(state.members.length)) return null;
  return promoteRandom(state, rng, log);
}

// ---------- 絆 ----------

/** 生まれたての子に、大人の中からランダムに 1〜2 人を親として付ける。大人がいなければ付けない */
export function assignParents(state: Pick<GameState, 'members'>, rng: Rng, baby: Member): void {
  const pool = state.members.filter((x) => x.id !== baby.id && getAgeStage(x) === 'adult');
  const count = Math.min(int(rng, 1, 2), pool.length);
  const parents: number[] = [];
  for (let i = 0; i < count; i++) {
    const p = pick(rng, pool);
    if (!p) break;
    pool.splice(pool.indexOf(p), 1);
    parents.push(p.id);
  }
  if (parents.length > 0) baby.parentIds = parents;
}

/**
 * ネームド同士が同じ仕事で働いた連続の週を数え、BALANCE.bond.weeksToPartner になったら相棒にする。
 * worked は、その週に各ネームドが実際に働いた仕事（休養・ケガ・子どもは入れない）。
 * すでに相棒がいる者は数えない。違う仕事の週は 0 に戻す。
 */
export function updatePartners(state: GameState, worked: ReadonlyMap<number, WorkId>, log: LogEntry[]): void {
  const named = state.members.filter((m) => m.named);
  for (let i = 0; i < named.length; i++) {
    for (let j = i + 1; j < named.length; j++) {
      const a = named[i]!;
      const b = named[j]!;
      const an = a.named!;
      const bn = b.named!;
      if (an.partnerId !== undefined || bn.partnerId !== undefined) continue;
      const wa = worked.get(a.id);
      const wb = worked.get(b.id);
      if (wa !== undefined && wa === wb) {
        const weeks = (an.together[b.id] ?? 0) + 1;
        an.together[b.id] = weeks;
        bn.together[a.id] = weeks;
        if (weeks >= BALANCE.bond.weeksToPartner) {
          an.partnerId = b.id;
          bn.partnerId = a.id;
          state.stats.partnerships += 1;
          log.push({ tone: 'good', text: `${a.name}と${b.name}は相棒になった。` });
          record(state, 'named', `${a.name}と${b.name}は相棒になった。`);
        }
      } else if (an.together[b.id] !== undefined || bn.together[a.id] !== undefined) {
        an.together[b.id] = 0;
        bn.together[a.id] = 0;
      }
    }
  }
}

/** 経験値を足す。レベルが上がったらログに書き、最高レベルの記録（stats.maxSkillLevel）も更新する */
export function gainExp(state: Pick<GameState, 'stats'>, m: Member, work: WorkId, amount: number, log: LogEntry[]): void {
  if (!m.named || amount <= 0) return;
  const before = skillLevel(m.named.skills[work]);
  m.named.skills[work] += amount;
  const after = skillLevel(m.named.skills[work]);
  state.stats.maxSkillLevel = Math.max(state.stats.maxSkillLevel, after);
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
  /** 性格の名前（小さく添える） */
  traitName: string;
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
        traitName: traitOf(m)?.name ?? '',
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

export interface RelativeRef {
  id: number;
  name: string;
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
  /** 性格。ネームドでなければ null */
  trait: { name: string; description: string } | null;
  /** 異名。まだなければ null */
  epithet: { name: string; reason: string } | null;
  /** 才能。まだなければ null */
  talent: { name: string; effect: string } | null;
  /** 相棒・親・子（生きている者だけ） */
  partner: RelativeRef | null;
  parents: RelativeRef[];
  children: RelativeRef[];
  /** 悲しみの残りの週。悲しんでいなければ 0 */
  griefWeeks: number;
  /** 受け継ぐ腕前（子どものうちに持つ）。なければ null */
  heir: { work: WorkId; label: string; level: number } | null;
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
  const ref = (x: Member): RelativeRef => ({ id: x.id, name: x.name });
  const partner = n?.partnerId === undefined ? undefined : state.members.find((x) => x.id === n.partnerId);
  const trait = traitOf(m);
  const talent = TALENTS.find((t) => t.id === n?.talent);
  const epithet = EPITHETS.find((e) => e.id === n?.epithet);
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
    trait: trait ? { name: trait.name, description: trait.description } : null,
    epithet: epithet ? { name: epithet.name, reason: epithet.reason } : null,
    talent: talent ? { name: talent.name, effect: talent.effect } : null,
    partner: partner ? ref(partner) : null,
    parents: (m.parentIds ?? []).flatMap((pid) => state.members.filter((x) => x.id === pid)).map(ref),
    children: state.members.filter((x) => x.parentIds?.includes(m.id)).map(ref),
    griefWeeks: m.griefWeeks ?? 0,
    heir: m.heir ? { work: m.heir.work, label: workLabel(m.heir.work), level: skillLevel(heirExp(m.heir.exp)) } : null,
  };
}
