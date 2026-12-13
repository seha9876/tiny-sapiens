// ゲームロジックとマスタデータの型定義。
// src/core と src/data はこのファイルを共有する。UI もこの型を読むだけで、計算はしない。

export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';
export type WeatherId = 'sunny' | 'rain' | 'storm' | 'heat' | 'coldsnap' | 'snow';
export type CommandId = 'gather' | 'hunt' | 'craft' | 'rest' | 'scout';
export type AgeStage = 'child' | 'adult' | 'elder';
export type InventionId =
  | 'stone_tools'
  | 'fire'
  | 'spear'
  | 'fur_clothes'
  | 'pottery'
  | 'agriculture';

// ---------- 状態 ----------

export interface Member {
  id: number;
  name: string;
  ageWeeks: number;
  /** 0-100。0 以下で死亡 */
  health: number;
  injured: boolean;
}

export interface Region {
  name: string;
  /** 土地の豊かさ。0.3〜max */
  abundance: number;
  /** 回復の上限（移住したときの初期値） */
  maxAbundance: number;
}

export type GameStatus = 'playing' | 'won' | 'lost';

export interface GameStats {
  births: number;
  deaths: number;
  peakPopulation: number;
}

/** 割り振り。rest は省略可（残りは自動で休養） */
export type Assignments = Record<Exclude<CommandId, 'rest'>, number> & { rest?: number };

export interface GameState {
  /** セーブデータ互換用のスキーマ番号 */
  schemaVersion: 1;
  /** シード付き乱数の内部状態（mulberry32 の 32bit 整数） */
  rngState: number;
  /** 0 始まりの通算週 */
  week: number;
  /** 今週の天候（ターン開始時に判明している） */
  weather: WeatherId;
  members: Member[];
  nextMemberId: number;
  food: number;
  tools: number;
  wisdom: number;
  inventions: InventionId[];
  scoutProgress: number;
  region: Region;
  /** true なら次のターンは移動中（採集・狩猟 ×0.3） */
  migrating: boolean;
  status: GameStatus;
  stats: GameStats;
  /** 前ターンの割り振り（UI の初期値に使う） */
  lastAssignments: Assignments;
}

// ---------- ログ ----------

export type LogTone = 'info' | 'good' | 'bad' | 'event';

export interface LogEntry {
  tone: LogTone;
  text: string;
}

export interface TurnResult {
  state: GameState;
  log: LogEntry[];
}

// ---------- マスタデータ ----------

export interface SeasonDef {
  id: SeasonId;
  name: string;
  gather: number;
  hunt: number;
  consumption: number;
  /** 天候の出現の重み */
  weatherWeights: Partial<Record<WeatherId, number>>;
}

export interface WeatherDef {
  id: WeatherId;
  name: string;
  gather: number;
  hunt: number;
  consumptionAdd: number;
  healthDamage: number;
}

export interface CommandDef {
  id: CommandId;
  name: string;
  description: string;
}

export type ModifierTarget =
  | 'gather'
  | 'hunt'
  | 'craft'
  | 'huntInjury'
  | 'consumption'
  | 'winterConsumption'
  | 'weatherDamage'
  | 'spoilage';

export interface Modifier {
  target: ModifierTarget;
  mult: number;
}

export interface InventionDef {
  id: InventionId;
  name: string;
  description: string;
  cost: number;
  requires: InventionId[];
  modifiers: Modifier[];
  /** true ならこの発明で勝利 */
  victory?: boolean;
}

export interface EventCondition {
  seasons?: SeasonId[];
  minWeek?: number;
  minPopulation?: number;
  hasInvention?: InventionId;
  lacksInvention?: InventionId;
  hasElder?: boolean;
  assigned?: { command: CommandId; min: number };
  minTools?: number;
}

export type EventEffect =
  | { type: 'food'; amount: number }
  | { type: 'foodPercent'; percent: number }
  | { type: 'tools'; amount: number }
  | { type: 'wisdom'; amount: number }
  | { type: 'injure'; count: number }
  | { type: 'kill'; count: number }
  | { type: 'healthAll'; amount: number }
  | { type: 'join'; count: number }
  | { type: 'abundance'; amount: number };

export interface EventOutcome {
  when?: EventCondition;
  text: string;
  tone: LogTone;
  effects: EventEffect[];
}

export interface EventDef {
  id: string;
  title: string;
  weight: number;
  condition?: EventCondition;
  outcomes: EventOutcome[];
}
