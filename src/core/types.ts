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
/** 素材（SPEC §4.3）。毛皮・骨は狩り、薬草は採集で手に入る */
export type MaterialId = 'hide' | 'bone' | 'herb';
export type AnimalId = 'rabbit' | 'deer' | 'boar' | 'wolf' | 'rhino' | 'mammoth' | 'bear' | 'tiger' | 'sloth';
export type RegionId =
  | 'riverside_forest'
  | 'rocky_foothills'
  | 'grassland'
  | 'lakeside'
  | 'quiet_valley'
  | 'sea_cave'
  | 'highland_woods'
  | 'wetland'
  | 'red_rocks'
  | 'nut_hill'
  | 'frozen_plain';

// ---------- 状態 ----------

/** 仕事（休養をのぞく）。ネームドの腕前はこの単位で持つ */
export type WorkId = Exclude<CommandId, 'rest'>;

/** ネームド（名のある仲間）だけが持つ情報 */
export interface NamedInfo {
  /** 仕事ごとの経験値。レベルはしきい値から計算する */
  skills: Record<WorkId, number>;
  /** 今の仕事。ターンをまたいで維持する（休養を含む） */
  job: CommandId;
  /** 得意な仕事（Lv2 から始まった） */
  specialty: WorkId;
  record: {
    /** 働いた週の数（休養はふくまない） */
    weeksWorked: number;
    /** しとめた獲物ごとの数 */
    kills: Partial<Record<AnimalId, number>>;
  };
}

export interface Member {
  id: number;
  name: string;
  ageWeeks: number;
  /** 0-100。0 以下で死亡 */
  health: number;
  injured: boolean;
  /** あればネームド */
  named?: NamedInfo;
}

export interface Region {
  id: RegionId;
  name: string;
  /** 土地の豊かさ。0.3〜max */
  abundance: number;
  /** 回復の上限（移住したときの初期値） */
  maxAbundance: number;
}

/** 偵察で見つけた移住先の候補 */
export interface RegionOption {
  id: RegionId;
  /** 移住したときの豊かさ（= 回復の上限） */
  abundance: number;
}

export type GameStatus = 'playing' | 'won' | 'lost';

export interface GameStats {
  births: number;
  deaths: number;
  peakPopulation: number;
}

/** 割り振り。ネームド以外の人数だけを表す。rest は省略可（残りは自動で休養） */
export type Assignments = Record<WorkId, number> & { rest?: number };

export interface GameState {
  /** セーブデータ互換用のスキーマ番号 */
  schemaVersion: 5;
  /** シード付き乱数の内部状態（mulberry32 の 32bit 整数） */
  rngState: number;
  /** 0 始まりの通算週 */
  week: number;
  /** 今週の天候（ターン開始時に判明している） */
  weather: WeatherId;
  /** 今週、狩りで出会う獲物（ターン開始時に判明している） */
  prey: AnimalId;
  members: Member[];
  nextMemberId: number;
  food: number;
  /** 素材の持ち数（腐らない。表示は切り捨て） */
  materials: Record<MaterialId, number>;
  tools: number;
  wisdom: number;
  inventions: InventionId[];
  scoutProgress: number;
  region: Region;
  /** 偵察ポイントがたまったときに見つかる移住先の候補。空なら未発見 */
  migrationOptions: RegionOption[];
  /** true なら次のターンは移動中（採集・狩猟 ×0.3） */
  migrating: boolean;
  status: GameStatus;
  stats: GameStats;
  /** 前ターンの割り振り（UI の初期値に使う） */
  lastAssignments: Assignments;
  /** 選択待ちのイベント。あるあいだ advanceTurn は進まない（SPEC §8.1） */
  pendingEvent: { id: string } | null;
  /** イベントで立てた印（例: 'wolf_pup'）。重複しない */
  flags: string[];
  /** 部族の歴史（SPEC §8.2）。古いものから並ぶ */
  chronicle: ChronicleEntry[];
}

export type ChronicleKind = 'founding' | 'named' | 'death' | 'birth' | 'invention' | 'migration' | 'hunt' | 'event';

export interface ChronicleEntry {
  /** 記録した通算週 */
  week: number;
  kind: ChronicleKind;
  text: string;
}

// ---------- ログ ----------

export type LogTone = 'info' | 'good' | 'bad' | 'event';

export type SceneKind = 'gather' | 'hunt' | 'craft' | 'scout' | 'hunger' | 'weather' | 'event' | 'death' | 'birth';

export interface LogEntry {
  tone: LogTone;
  text: string;
  /** あれば演出で場面として出す。なければ一覧にだけ出る */
  scene?: SceneKind;
  /** 溜めのあいだに出す文（あれば場面の先頭） */
  prelude?: string;
  /** 狩りの場面で描く獲物 */
  animal?: AnimalId;
  /** 場面に描く人数（狩人・採集者など） */
  crew?: number;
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
  | 'huntSuccess'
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
  /** 発明するときに知恵と一緒に消費する素材 */
  materials?: Partial<Record<MaterialId, number>>;
  /** true ならこの発明で勝利 */
  victory?: boolean;
}

export interface MaterialDef {
  id: MaterialId;
  name: string;
  description: string;
}

export interface AnimalDef {
  id: AnimalId;
  name: string;
  description: string;
  /** 狩りの難しさ（1〜5）。表示用 */
  difficulty: number;
  /** 狩りの成功率（実効人数が minHunters 以上のとき） */
  success: number;
  /** この実効人数に満たないと、成功率が人数に比例して下がる */
  minHunters: number;
  /** 成功したときの、実効人数 1 人あたりの食料の倍率（基本値 hunt.yieldPerPerson に掛ける） */
  yield: number;
  /** 狩人 1 人ごとのケガの確率 */
  injury: number;
  /** 狩人 1 人ごとの死亡の確率 */
  fatal: number;
  /** 狩りに成功したときに手に入る素材（人数には比例しない） */
  drops: Partial<Record<MaterialId, number>>;
  /** 出現しない季節（例: 冬眠） */
  absentSeasons?: SeasonId[];
}

export interface RegionDef {
  id: RegionId;
  name: string;
  description: string;
  /** 移住したときの豊かさの範囲 */
  abundanceMin: number;
  abundanceMax: number;
  /** true ならゲーム開始時の土地の候補 */
  start?: boolean;
  /** 出会う獲物と出現の重み */
  fauna: { animal: AnimalId; weight: number }[];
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
  hasFlag?: string;
  lacksFlag?: string;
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
  | { type: 'abundance'; amount: number }
  | { type: 'scout'; amount: number }
  | { type: 'flag'; flag: string }
  | { type: 'material'; id: MaterialId; amount: number };

export interface EventOutcome {
  when?: EventCondition;
  text: string;
  tone: LogTone;
  effects: EventEffect[];
  /** 0〜1。あれば、when を満たしたうえでこの確率に当たったときだけ成立する */
  chance?: number;
}

/** 選択肢つきイベントの選択肢（SPEC §8.1） */
export interface EventChoice {
  /** ボタンの文 */
  label: string;
  /** 小さく添える見込み（「危険あり」など） */
  hint?: string;
  /** 足りなければ選べない */
  requires?: { food?: number; tools?: number; materials?: Partial<Record<MaterialId, number>> };
  outcomes: EventOutcome[];
}

export interface EventDef {
  id: string;
  title: string;
  weight: number;
  condition?: EventCondition;
  /** 選択式の説明文 */
  text?: string;
  /** あれば選択式。outcomes は使わない（空でよい） */
  choices?: EventChoice[];
  outcomes: EventOutcome[];
}
