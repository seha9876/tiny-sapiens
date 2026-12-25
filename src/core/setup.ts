import { BALANCE } from '../data/balance';
import { REGIONS } from '../data/regions';
import { TRIBES } from '../data/tribes';
import { getCalendar } from './calendar';
import { record } from './chronicle';
import { getKeepsakeDef } from './keepsakes';
import { TRAITS } from '../data/traits';
import { promoteNamed, promoteRandom } from './named';
import { addMember } from './population';
import { rollPrey, rollRegionOptions } from './hunting';
import { getOriginDef } from './origins';
import { newNeighbor } from './tribes';
import { getTrialDefs } from './trials';
import { startQuest } from './quests';
import { createRng, int, pick } from './rng';
import { getDifficultyDef } from './difficulty';
import type { Difficulty, GameState, GameStats, LogEntry, Member, NamedInfo, OriginId, TrialId, RegionId } from './types';

/** schemaVersion 9 のセーブ（起源・設備・加護・冬の種類・願い・伝説の獣・移り変わりの記録がない） */
export type GameStateV9 = Omit<
  GameState,
  | 'schemaVersion' | 'origin' | 'trials' | 'daily' | 'camp' | 'blessings' | 'blessingOffer' | 'winterKind' | 'quest'
  | 'legend' | 'legendsSlain' | 'nextLegendWeek' | 'huntTarget' | 'huntStance' | 'history' | 'stats'
> & {
  schemaVersion: 9;
  stats: Omit<GameStats, 'structuresBuilt' | 'questsDone' | 'harshWinters'>;
};

/** schemaVersion 8 のセーブ（難易度・シードがなく、stats は births / deaths / peakPopulation だけ） */
export type GameStateV8 = Omit<GameStateV9, 'schemaVersion' | 'difficulty' | 'seed' | 'stats'> & {
  schemaVersion: 8;
  stats: Pick<GameState['stats'], 'births' | 'deaths' | 'peakPopulation'>;
};

/** schemaVersion 7 のセーブ（近くの部族 neighbors がない） */
export type GameStateV7 = Omit<GameStateV8, 'schemaVersion' | 'neighbors'> & { schemaVersion: 7 };

/** schemaVersion 6 のセーブ（ネームドに性格・相棒・連続週がなく、メンバーに親・悲しみ・受け継ぐ腕前がない） */
export type GameStateV6 = Omit<GameStateV7, 'schemaVersion' | 'members'> & {
  schemaVersion: 6;
  members: (Omit<Member, 'named'> & { named?: Omit<NamedInfo, 'trait' | 'together' | 'partnerId'> })[];
};

/** schemaVersion 5 のセーブ（勝ち方 victory がない） */
export type GameStateV5 = Omit<GameStateV6, 'schemaVersion' | 'victory'> & { schemaVersion: 5 };

/** schemaVersion 4 のセーブ（素材がない） */
export type GameStateV4 = Omit<GameStateV5, 'schemaVersion' | 'materials'> & { schemaVersion: 4 };

/** schemaVersion 3 のセーブ（選択待ちのイベント・フラグ・年代記がない） */
export type GameStateV3 = Omit<GameStateV4, 'schemaVersion' | 'pendingEvent' | 'flags' | 'chronicle'> & { schemaVersion: 3 };

/** schemaVersion 2 のセーブ（ネームドなし）。v1 → v2 の変換結果もこの形 */
export type GameStateV2 = Omit<GameStateV3, 'schemaVersion'> & { schemaVersion: 2 };

/** 0 から始まる統計 */
function emptyStats(): GameStats {
  return { births: 0, deaths: 0, peakPopulation: 0, kills: {}, maxSkillLevel: 0, partnerships: 0, inheritances: 0, perfectWinters: 0, merges: 0, raidsRepelled: 0, structuresBuilt: 0, questsDone: 0, harshWinters: 0 };
}

/** v10 で足した欄の最初の値 */
function emptyV10(): Pick<GameState, 'daily' | 'camp' | 'blessings' | 'blessingOffer' | 'winterKind' | 'quest' | 'legend' | 'legendsSlain' | 'nextLegendWeek' | 'huntTarget' | 'huntStance' | 'history'> {
  return {
    daily: null,
    camp: { structures: [], builtWeek: -1 },
    blessings: [],
    blessingOffer: [],
    winterKind: null,
    quest: null,
    legend: null,
    legendsSlain: [],
    nextLegendWeek: 0,
    huntTarget: 'prey',
    huntStance: 'normal',
    history: [],
  };
}

export interface NewGameOptions {
  origin?: OriginId;
  trials?: TrialId[];
  /** 「今日の部族」の日付 */
  daily?: string;
  /** 前の部族の形見（SPEC §31） */
  keepsake?: string;
}

export function newGame(seed: number, difficulty: Difficulty = 'normal', options: NewGameOptions = {}): GameState {
  const origin = getOriginDef(options.origin);
  const rng = createRng(seed);
  const I = BALANCE.initial;
  const start = pick(rng, REGIONS.filter((r) => r.start && (!origin.water || r.water))) ?? REGIONS[0];
  if (!start) throw new Error('region table is empty');
  const M = origin.materials ?? {};
  const keepsake = getKeepsakeDef(options.keepsake);
  const K = keepsake?.start ?? {};
  const state: GameState = {
    ...emptyV10(),
    schemaVersion: 10,
    origin: origin.id,
    trials: getTrialDefs(options.trials).map((d) => d.id),
    daily: options.daily ?? null,
    ...(keepsake ? { keepsake: keepsake.id } : {}),
    difficulty,
    seed,
    rngState: 0,
    week: 0,
    weather: 'sunny',
    prey: 'rabbit',
    members: [],
    nextMemberId: 1,
    food: getDifficultyDef(difficulty).food + (origin.food ?? 0) + (K.food ?? 0),
    materials: { hide: I.materials.hide + (M.hide ?? 0) + (K.hide ?? 0), bone: I.materials.bone + (M.bone ?? 0) + (K.bone ?? 0), herb: I.materials.herb + (M.herb ?? 0) },
    tools: I.tools + (origin.tools ?? 0) + (K.tools ?? 0),
    wisdom: I.wisdom + (origin.wisdom ?? 0) + (K.wisdom ?? 0),
    inventions: [],
    scoutProgress: 0,
    region: {
      id: start.id,
      name: start.name,
      abundance: BALANCE.abundance.initial,
      maxAbundance: BALANCE.abundance.initial,
    },
    migrationOptions: [],
    migrating: false,
    status: 'playing',
    victory: null,
    stats: emptyStats(),
    lastAssignments: { gather: 0, hunt: 0, craft: 0, scout: 0, rest: 0 },
    neighbors: origin.knowsTribes ? TRIBES.map((t) => newNeighbor(t, 0)) : [],
    pendingEvent: null,
    flags: [...(origin.flags ?? [])],
    chronicle: [],
  };
  const health = () => int(rng, I.healthMin, I.healthMax);
  for (let i = 0; i < (origin.adults ?? I.adults); i++) addMember(state, rng, int(rng, I.adultAgeMin, I.adultAgeMax), health());
  for (let i = 0; i < (origin.elders ?? I.elders); i++) addMember(state, rng, I.elderAge, health());
  for (let i = 0; i < (origin.children ?? I.children); i++) addMember(state, rng, I.childAge, health());
  state.stats.peakPopulation = state.members.length;
  record(state, 'founding', `${start.name}で、${state.members.length} 人の部族の物語がはじまった。`);
  // 最初のネームド
  for (let i = 0; i < BALANCE.named.initial; i++) promoteRandom(state, rng, []);
  state.prey = rollPrey(rng, state.region.id, state.week);
  startQuest(state, rng, []);
  state.history.push({ week: 0, population: state.members.length, food: Math.round(state.food) });
  state.rngState = rng.state;
  return state;
}

/**
 * schemaVersion 1 のセーブ（土地に id がなく、獲物・移住先の候補がない）を 2 に変換する。
 * 土地は名前から引き当て、見つからなければ開始地の先頭にする。
 */
export function upgradeStateV1(old: unknown): GameStateV2 {
  const s = structuredClone(old) as Omit<GameState, 'schemaVersion' | 'region' | 'prey' | 'migrationOptions'> & {
    schemaVersion: number;
    region: { id?: RegionId; name: string; abundance: number; maxAbundance: number };
    prey?: GameState['prey'];
    migrationOptions?: GameState['migrationOptions'];
  };
  const def = REGIONS.find((r) => r.name === s.region.name) ?? REGIONS.find((r) => r.start) ?? REGIONS[0];
  if (!def) throw new Error('region table is empty');
  const rng = createRng(s.rngState);
  const state: GameStateV2 = {
    ...s,
    schemaVersion: 2,
    region: { ...s.region, id: def.id, name: def.name },
    prey: 'rabbit',
    migrationOptions: [],
  };
  state.prey = rollPrey(rng, def.id, state.week);
  if (state.scoutProgress >= BALANCE.scout.threshold) {
    state.migrationOptions = rollRegionOptions(rng, def.id, BALANCE.scout.options);
  }
  state.rngState = rng.state;
  return state;
}

/**
 * schemaVersion 2 のセーブ（ネームドがいない）を 3 に変換する。
 * 人口に応じた目標数まで、ネームドでない大人から昇格させる。
 */
export function upgradeStateV2(old: unknown): GameStateV3 {
  const s = structuredClone(old) as GameStateV2;
  // 昇格の記録先として、v4 の欄を一時的に足す（変換後は v3 の形に戻す）
  const work = { ...s, schemaVersion: 3, pendingEvent: null, flags: [], chronicle: [] } as unknown as GameState & { schemaVersion: number };
  const rng = createRng(work.rngState);
  const log: LogEntry[] = [];
  while (promoteNamed(work, rng, log)) {
    // 目標数に届くか、昇格できる大人がいなくなるまで
  }
  work.rngState = rng.state;
  const { pendingEvent: _p, flags: _f, chronicle: _c, ...rest } = work;
  return rest as unknown as GameStateV3;
}

/**
 * schemaVersion 3 のセーブ（年代記なし）を 4 に変換する。
 * 選択待ちのイベントなし・フラグなし・年代記は最初の 1 件だけ。
 */
export function upgradeStateV3(old: unknown): GameStateV4 {
  const s = structuredClone(old) as GameStateV3;
  // 年代記の記録先として、v5 の欄を一時的に足す（変換後は v4 の形に戻す）
  const work = { ...s, schemaVersion: 4, pendingEvent: null, flags: [], chronicle: [], materials: { hide: 0, bone: 0, herb: 0 } } as unknown as GameState & { schemaVersion: number };
  record(work, 'founding', 'ここから記録がはじまる。');
  const { materials: _m, ...rest } = work;
  return rest as unknown as GameStateV4;
}

/**
 * schemaVersion 4 のセーブ（素材なし）を 5 に変換する。素材は 0 で足す。
 */
export function upgradeStateV4(old: unknown): GameStateV5 {
  const s = structuredClone(old) as GameStateV4;
  return { ...s, schemaVersion: 5, materials: { hide: 0, bone: 0, herb: 0 } };
}

/**
 * schemaVersion 5 のセーブ（勝ち方なし）を 6 に変換する。
 * すでに勝っていたら（当時の勝利は農耕だけ）'agriculture'、まだなら null。
 */
export function upgradeStateV5(old: unknown): GameStateV6 {
  const s = structuredClone(old) as GameStateV5;
  return { ...s, schemaVersion: 6, victory: s.status === 'won' ? 'agriculture' : null };
}

/**
 * schemaVersion 6 のセーブ（ネームドに性格がない）を 7 に変換する。
 * 今いるネームドに性格を抽選して付ける（すでにある者は残す）。
 * together は空、partnerId / parentIds / griefWeeks / heir はなし。
 */
export function upgradeStateV6(old: unknown): GameStateV7 {
  const s = structuredClone(old) as GameStateV6;
  const rng = createRng(s.rngState);
  const members = s.members.map((m): Member => {
    if (!m.named) return m as Member;
    const n = m.named as Partial<NamedInfo> & Omit<NamedInfo, 'trait' | 'together' | 'partnerId'>;
    const trait = n.trait ?? pick(rng, TRAITS)?.id ?? 'diligent';
    return { ...m, named: { ...n, trait, together: n.together ?? {} } };
  });
  return { ...s, schemaVersion: 7, members, rngState: rng.state };
}

/**
 * schemaVersion 7 のセーブ（近くの部族がない）を 8 に変換する。出会った部族は 0（neighbors: []）。
 */
export function upgradeStateV7(old: unknown): GameStateV8 {
  const s = structuredClone(old) as GameStateV7;
  return { ...s, schemaVersion: 8, neighbors: [] };
}

/**
 * schemaVersion 8 のセーブ（難易度・シードがない）を 9 に変換する。
 * 難易度は 'normal'、シードは 0。新しい stats は 0 で、kills だけは生きているネームドの戦績の合計から始める。
 */
export function upgradeStateV8(old: unknown): GameStateV9 {
  const s = structuredClone(old) as GameStateV8;
  const { structuresBuilt: _s, questsDone: _q, harshWinters: _h, ...base } = emptyStats();
  const stats = { ...base, ...s.stats };
  for (const m of s.members) {
    if (!m.named) continue;
    for (const [id, n] of Object.entries(m.named.record.kills) as [keyof GameStats['kills'], number][]) {
      stats.kills[id] = (stats.kills[id] ?? 0) + n;
    }
  }
  return { ...s, schemaVersion: 9, difficulty: 'normal', seed: 0, stats };
}

/**
 * schemaVersion 9 のセーブを 10 に変換する。起源は「旅の民」、設備・加護・伝説の獣はなし。
 * 冬の種類は「いつもの冬」（秋か冬のとき）、願いは次の季節のはじめから。
 */
export function upgradeStateV9(old: unknown): GameState {
  const s = structuredClone(old) as GameStateV9;
  const season = getCalendar(s.week).season;
  return {
    ...s,
    ...emptyV10(),
    schemaVersion: 10,
    origin: 'wanderers',
    trials: [],
    winterKind: season === 'autumn' || season === 'winter' ? 'normal' : null,
    history: [{ week: s.week, population: s.members.length, food: Math.round(s.food) }],
    stats: { ...emptyStats(), ...s.stats },
  };
}
