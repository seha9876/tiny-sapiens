// ゲームロジックとマスタデータの型定義。
// src/core と src/data はこのファイルを共有する。UI もこの型を読むだけで、計算はしない。

export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';
export type WeatherId = 'sunny' | 'rain' | 'storm' | 'heat' | 'coldsnap' | 'snow';
export type CommandId = 'gather' | 'hunt' | 'craft' | 'rest' | 'scout';
export type AgeStage = 'child' | 'adult' | 'elder';
export type InventionId =
  | 'stone_tools'
  | 'fire'
  | 'trap'
  | 'spear'
  | 'fishing'
  | 'bone_needle'
  | 'herbalism'
  | 'smoking'
  | 'burial'
  | 'fur_clothes'
  | 'bow'
  | 'pottery'
  | 'dog'
  | 'cave_painting'
  | 'shelter'
  | 'agriculture'
  | 'pastoralism'
  | 'village';
/** 勝ち方（SPEC §7）。勝利の発明ごとに 1 つと、大集会（SPEC §4.5） */
export type VictoryId = 'agriculture' | 'pastoralism' | 'village' | 'alliance';
/** 素材（SPEC §4.3）。毛皮・骨は狩り、薬草は採集で手に入る */
export type MaterialId = 'hide' | 'bone' | 'herb';
/** 野営地の設備（SPEC §14） */
export type StructureId =
  | 'storage_pit'
  | 'drying_rack'
  | 'windbreak'
  | 'watchtower'
  | 'herb_garden'
  | 'workshop'
  | 'plaza'
  | 'fish_weir';
/** 祖霊の加護（SPEC §15）。冬を越えるたびに 1 つ選ぶ */
export type BlessingId =
  | 'mammoth'
  | 'bear'
  | 'wolf'
  | 'rabbit'
  | 'owl'
  | 'turtle'
  | 'squirrel'
  | 'tree'
  | 'sun'
  | 'river'
  | 'flint'
  | 'raven'
  | 'sabre'
  | 'deer'
  | 'ant';
/** 冬の種類（SPEC §16）。秋のはじめに決まる */
export type WinterKind = 'mild' | 'normal' | 'snowy' | 'bitter' | 'beasts';
/** 伝説の獣（SPEC §18） */
export type LegendId = 'white_mammoth' | 'one_eye_tiger' | 'mountain_bear' | 'great_antler' | 'mist_wolf' | 'stone_back';
/** 部族の起源（SPEC §19） */
export type OriginId = 'wanderers' | 'hunters' | 'forest' | 'river' | 'sages' | 'wolf_friends' | 'last_two' | 'cave_folk' | 'fire_circle';
/** 近くの部族（SPEC §4.4） */
export type TribeId = 'river_folk' | 'stone_clan' | 'wolf_fang' | 'shell_traders';
/** 部族の気質: 友好・用心深い・好戦的・商い好き */
export type Temperament = 'friendly' | 'wary' | 'warlike' | 'merchant';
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

/** 性格（SPEC §3.2） */
export type TraitId = 'brave' | 'careful' | 'diligent' | 'glutton' | 'scholar' | 'swift';

/** 子どもが受け継ぐ腕前（親のネームドが亡くなったとき持たせ、大人になって昇格するときに使う） */
export interface Heir {
  work: WorkId;
  exp: number;
}

/** ネームド（名のある仲間）だけが持つ情報 */
/** ネームドの夢。from は見はじめたときの値、mark は見はじめたときの土地（移住の夢だけ） */
export interface Dream {
  id: string;
  goal: number;
  from: number;
  /** 見はじめた週 */
  week: number;
  /** 引きついだ夢なら、もとの持ち主の名前 */
  of?: string;
  mark?: string;
}

export interface NamedInfo {
  /** 仕事ごとの経験値。レベルはしきい値から計算する */
  skills: Record<WorkId, number>;
  /** 今の仕事。ターンをまたいで維持する（休養を含む） */
  job: CommandId;
  /** 得意な仕事（Lv2 から始まった） */
  specialty: WorkId;
  /** 性格 */
  trait: TraitId;
  /** 異名の id（SPEC §3.3）。まだなければ省略 */
  epithet?: string;
  /** 選んだ才能の id（SPEC §3.4）。まだなら省略 */
  talent?: string;
  /** いま見ている夢（SPEC §38）。dreamFrom の週から次の夢を見る。lastDream はつづけて同じ夢を見ないため */
  dream?: Dream;
  /** 亡くなった者から引きつぐことになった夢。週の終わりに自分の夢になる */
  promise?: { id: string; of: string };
  dreamsDone?: number;
  dreamFrom?: number;
  lastDream?: string;
  /** 相棒の id（1 人に 1 人まで） */
  partnerId?: number;
  /** 相手のネームドの id → 同じ仕事で働いた連続の週 */
  together: Record<number, number>;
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
  /** 親の id（生まれたとき大人の中から 1〜2 人）。親が亡くなっても残る */
  parentIds?: number[];
  /** 悲しみの残りの週。0 より大きいあいだ作業効率が下がる */
  griefWeeks?: number;
  /** 受け継ぐ腕前。子どものうちに持ち、大人になったら優先して昇格する */
  heir?: Heir;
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

/** 難易度（SPEC §12.1） */
export type Difficulty = 'easy' | 'normal' | 'hard';

/** 実績の id（SPEC §12.3） */
export type AchievementId =
  | 'cave_deep'
  | 'scenario_one'
  | 'scenario_star'
  | 'scenario_all'
  | 'bonded'
  | 'opportunist'
  | 'spear_perfect'
  | 'berry_perfect'
  | 'knap_perfect'
  | 'track_perfect'
  | 'contest_master'
  | 'dream_five'
  | 'festival'
  | 'warmth_five'
  | 'codex_half'
  | 'codex_all'
  | 'win_alliance'
  | 'epilogue_ten'
  | 'trial_one'
  | 'trial_all'
  | 'first_winter'
  | 'three_winters'
  | 'perfect_winter'
  | 'mammoth'
  | 'mammoth10'
  | 'tiger'
  | 'big_family'
  | 'master'
  | 'partners'
  | 'heir'
  | 'win_agriculture'
  | 'win_pastoralism'
  | 'win_village'
  | 'fast'
  | 'hard_win'
  | 'merge'
  | 'defender'
  | 'legend'
  | 'legend_all'
  | 'builder'
  | 'wishes'
  | 'blessed'
  | 'harsh_winter'
  | 'lightning'
  | 'last_two_win';

export interface GameStats {
  births: number;
  deaths: number;
  peakPopulation: number;
  /** しとめた獲物ごとの回数（狩りの成功 1 回につき 1） */
  kills: Partial<Record<AnimalId, number>>;
  /** ネームドの腕前の最高レベル */
  maxSkillLevel: number;
  /** 相棒ができた回数 */
  partnerships: number;
  /** 腕前を子が受け継いだ回数 */
  inheritances: number;
  /** 誰も亡くさずに冬を越えた回数 */
  perfectWinters: number;
  /** ほかの部族と合流した回数 */
  merges: number;
  /** 略奪を迎え撃って追い払った回数 */
  raidsRepelled: number;
  /** 設備を築いた回数 */
  structuresBuilt: number;
  /** かなえた季節の願いの数 */
  questsDone: number;
  /** 大雪・厳寒・獣の冬を越えた回数 */
  harshWinters: number;
  /** 洞窟でたどりついた、いちばん深い間（SPEC §30） */
  /** かなったネームドの夢の数（SPEC §38） */
  dreams?: number;
  deepestCave?: number;
  /** つかんだ好機の数（SPEC §29） */
  opportunities?: number;
}

/** 季節の願い（SPEC §17）の進み具合 */
export interface QuestState {
  id: string;
  target: number;
  progress: number;
  /** 「誰も欠けない」を見るための、願いがはじまったときの死亡の数 */
  baseline: number;
  /** この週になったら期限切れ（次の季節の最初の週） */
  deadline: number;
  done: boolean;
}

/** 今あらわれている伝説の獣（SPEC §18） */
export interface LegendState {
  id: LegendId;
  hp: number;
  maxHp: number;
  /** この週になったら去る */
  leaveWeek: number;
}

/** 移り変わりの記録（結果画面のグラフ用） */
export interface HistoryPoint {
  week: number;
  population: number;
  food: number;
}

/** 割り振り。ネームド以外の人数だけを表す。rest は省略可（残りは自動で休養） */
export type Assignments = Record<WorkId, number> & { rest?: number };

export interface GameState {
  /** セーブデータ互換用のスキーマ番号 */
  schemaVersion: 10;
  /** 難易度（SPEC §12.1） */
  difficulty: Difficulty;
  /** 新しいゲームを作ったときのシード（表示・共有用。乱数の進みは rngState） */
  seed: number;
  /** 部族の起源（SPEC §19） */
  origin: OriginId;
  /** はじめるときに選んだ試練（SPEC §22） */
  trials: TrialId[];
  /** 「今日の部族」で遊んでいるなら、その日付（YYYY-MM-DD） */
  daily: string | null;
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
  /** 勝ったときの勝ち方（status が 'won' のとき入る） */
  victory: VictoryId | null;
  /** 勝ったあとの物語（SPEC §25）を始めた週。始めていなければ省略。このとき status は playing に戻り、victory は残る */
  epilogueFrom?: number;
  /** フラグを立てた週（SPEC §8.1）。ない古いセーブでは、十分に前とみなす */
  flagWeeks?: Record<string, number>;
  /** 前の部族から受けついだ形見の id（SPEC §31） */
  keepsake?: string;
  /** いまもぐっている洞窟（SPEC §30） */
  cave?: { heroId: number; depth: number; seed: number; loot: QuestReward; found: string };
  lastCaveWeek?: number;
  /** 今週の好機（SPEC §29）。week が今週のときだけ有効 */
  opportunity?: { id: string; week: number };
  /** 最後の槍投げ（SPEC §28）。hits はその週の狩りにだけ効く。perfects は全部当てた回数 */
  /** 遊んでいるシナリオ（SPEC §34）。from から until の週まで */
  scenario?: { id: string; from: number; until: number };
  /** 食事の量（SPEC §33）。なければ「ふつう」 */
  meal?: MealId;
  /** 木の実つみ（SPEC §32）。week につんだときの出来 */
  berries?: { week: number; grade: number; perfects: number };
  /** 足あとたどり（SPEC §36）。week にたどった出来 */
  tracking?: { week: number; grade: number; perfects: number };
  /** 石割り（SPEC §35）。week に作った刃の出来 */
  knapping?: { week: number; grade: number; perfects: number };
  spear?: { week: number; hits: number; perfects: number };
  /** 選択式のできごとが最後に起きた週（SPEC §8.1） */
  eventWeeks?: Record<string, number>;
  /** プレイヤーがつけた部族の名前（SPEC §27） */
  tribeName?: string;
  /** 寒さへの工夫の段数（SPEC §25） */
  warmth?: number;
  /** 最後に開いた行事（SPEC §26）。until の週より前なら効いている */
  rite?: { id: string; heldWeek: number; until: number; count: number };
  stats: GameStats;
  /** 前ターンの割り振り（UI の初期値に使う） */
  lastAssignments: Assignments;
  /** 出会った近くの部族（SPEC §4.4）。出会った順に並ぶ */
  neighbors: Neighbor[];
  /** 選択待ちのイベント。あるあいだ advanceTurn は進まない（SPEC §8.1）。tribeId は相手の部族（部族のイベントだけ）、heroId は主役のネームド（主役のいるイベントだけ） */
  pendingEvent: { id: string; tribeId?: TribeId; heroId?: number; raid?: { approach: RaidApproach; sign: number } } | null;
  /** イベントで立てた印（例: 'wolf_pup'）。重複しない */
  flags: string[];
  /** 部族の歴史（SPEC §8.2）。古いものから並ぶ */
  chronicle: ChronicleEntry[];
  /** 今の土地に築いた設備。移住すると失う（SPEC §14）。builtWeek は最後に築いた週（なければ -1） */
  camp: { structures: StructureId[]; builtWeek: number };
  /** 授かった加護と、選べる加護の候補（空なら選ぶものはない）（SPEC §15） */
  blessings: BlessingId[];
  blessingOffer: BlessingId[];
  /** 次の（いまの）冬の種類。秋になるまでは null（SPEC §16） */
  winterKind: WinterKind | null;
  /** 今の季節の願い（SPEC §17） */
  quest: QuestState | null;
  /** あらわれている伝説の獣・倒したもの・次にあらわれうる週（SPEC §18） */
  legend: LegendState | null;
  legendsSlain: LegendId[];
  nextLegendWeek: number;
  /** 狩りの相手。伝説の獣がいないあいだは常に 'prey' として扱う */
  huntTarget: 'prey' | 'legend';
  /** 狩りの構え（SPEC §4.2） */
  huntStance: HuntStanceId;
  /** 人口・食料の移り変わり */
  history: HistoryPoint[];
}

/** 出会った部族ひとつぶんの状態 */
export interface Neighbor {
  id: TribeId;
  /** 仲。-100〜100 */
  relation: number;
  /** 強さ。迎え撃ちに勝つと下がる */
  strength: number;
  /** 出会った通算週 */
  metWeek: number;
  /** 最後に交易した季節の通し番号（floor(週 ÷ 12)）。まだなら -1 */
  lastTradePeriod: number;
  /** 最後に贈り物をした通算週（まだなら省略） */
  lastGiftWeek?: number;
  /** 盟約を結んでいるか（SPEC §4.5） */
  pact?: boolean;
}

export type ChronicleKind = 'founding' | 'named' | 'death' | 'birth' | 'invention' | 'migration' | 'hunt' | 'event' | 'winter' | 'tribe' | 'camp' | 'blessing' | 'quest' | 'legend';

export interface ChronicleEntry {
  /** 記録した通算週 */
  week: number;
  kind: ChronicleKind;
  text: string;
}

// ---------- ログ ----------

export type LogTone = 'info' | 'good' | 'bad' | 'event';

export type SceneKind = 'gather' | 'hunt' | 'craft' | 'scout' | 'hunger' | 'weather' | 'event' | 'death' | 'birth' | 'season' | 'quest';

export interface LogEntry {
  tone: LogTone;
  text: string;
  /** あれば演出で場面として出す。なければ一覧にだけ出る */
  scene?: SceneKind;
  /** 溜めのあいだに出す文（あれば場面の先頭） */
  prelude?: string;
  /** 狩りの場面で描く獲物 */
  animal?: AnimalId;
  /** 伝説の獣との戦いなら、その獣（animal より優先して描く） */
  legend?: LegendId;
  /** できごとの場面なら、その挿絵のもとになるもの */
  event?: { id: string; tribeId?: TribeId; heroId?: number };
  /** 場面に描く人数（狩人・採集者など） */
  crew?: number;
  /** 一覧で見出しとして出す（まとめて進めたときの「春 3週」） */
  heading?: boolean;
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

/** 性格のマスタ。数値は倍率（なければ ×1） */
export interface TraitDef {
  id: TraitId;
  name: string;
  description: string;
  /** 仕事ごとの寄与の倍率 */
  work?: Partial<Record<WorkId, number>>;
  /** 本人のケガ・死亡の確率の倍率 */
  risk?: number;
  /** 働いた週の健康の減りの倍率 */
  fatigue?: number;
  /** 本人の食料消費の倍率 */
  foodUse?: number;
  /** 老人になったときの長老の知恵の倍率 */
  elderWisdom?: number;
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
  | 'spoilage'
  | 'waterGather'
  | 'herbGather'
  | 'scout'
  | 'birth'
  | 'raid'
  | 'researchCost';

/** 発明のボーナス（倍率ではなく足し込む効果）。getBonus で合計する */
export type BonusType = 'trapFood' | 'wisdomPerWeek' | 'burialWisdom' | 'herbCure' | 'herbPerWeek' | 'healthPerWeek';

export interface Bonus {
  type: BonusType;
  amount: number;
}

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
  /** 段（1〜5）。InventionSheet は段ごとに並べる */
  tier: number;
  /** この人口以上のときだけ発明できる */
  minPopulation?: number;
  /** flag が立っているとき、知恵のコストに mult を掛ける（割引） */
  discount?: { flag: string; mult: number };
  /** 倍率ではない効果（罠の食料・毎週の知恵・埋葬の知恵・薬草の治癒） */
  bonuses?: Bonus[];
  /** あればこの発明で勝利し、この勝ち方になる */
  victory?: VictoryId;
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
  /** true なら水辺（釣りが効く） */
  water?: boolean;
  /** 土地の特色（SPEC §4.1）。その土地にいるあいだだけ効く */
  feature: EffectSource & { name: string; effect: string };
  /** 出会う獲物と出現の重み */
  fauna: { animal: AnimalId; weight: number }[];
}

/** 部族を相手にするイベントの条件（SPEC §4.4）。出会っている部族のうち満たすものから 1 つを相手に選ぶ */
export interface TribeCondition {
  /** この部族だけ */
  id?: TribeId;
  minRelation?: number;
  maxRelation?: number;
  temperament?: Temperament;
  /** false なら、盟約を結んでいない相手だけ */
  pact?: boolean;
}

/** ネームドが主役のイベントの条件（SPEC §8.1）。動けるネームドのうち満たすものから 1 人を主役に選ぶ */
export interface HeroCondition {
  trait?: TraitId;
  /** 今週その仕事に就いている */
  work?: WorkId;
  /** 相棒がいる */
  partner?: boolean;
}

export interface EventCondition {
  /** 満たすネームドがいるときだけ。主役は pendingEvent.heroId に入り、文の {hero} と {partner} が名前になる */
  hero?: HeroCondition;
  /** 出会っている部族に、条件を満たす相手がいるときだけ。相手は pendingEvent.tribeId に入る */
  tribe?: TribeCondition;
  /** true ならまだ出会っていない部族がいるときだけ */
  unmetTribe?: boolean;
  /** true なら今の土地が水辺のときだけ（false なら水辺でないときだけ） */
  water?: boolean;
  /** 今の土地がここのときだけ */
  region?: RegionId;
  /** true なら、勝ったあとの物語のあいだだけ（SPEC §25） */
  epilogue?: boolean;
  /** 勝ってから、これだけ冬を越えたあとだけ */
  minYearsSinceWin?: number;
  seasons?: SeasonId[];
  minWeek?: number;
  minPopulation?: number;
  hasInvention?: InventionId;
  lacksInvention?: InventionId;
  hasElder?: boolean;
  assigned?: { command: CommandId; min: number };
  minTools?: number;
  /** 今の土地にこの設備があるときだけ */
  hasStructure?: StructureId;
  /** 子どもがいる（true）・いない（false）ときだけ */
  hasChild?: boolean;
  /** hasFlag のフラグが立ってから、これだけ週がたっている */
  minFlagAge?: number;
  hasFlag?: string;
  lacksFlag?: string;
  /** 部族のしてきたこと。cave = たどりついた深さ、legends = たおした数、keepsake = 形見がある、meal = 今の食事の量 */
  deed?: { cave?: number; legends?: number; keepsake?: boolean; meal?: MealId };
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
  /** フラグを消す（連続するイベントの終わりに使う） */
  | { type: 'unflag'; flag: string }
  /** ケガ人を count 人まで治す */
  | { type: 'cure'; count: number }
  | { type: 'material'; id: MaterialId; amount: number }
  /** 主役の経験値。work を省くと得意な仕事 */
  | { type: 'heroExp'; work?: WorkId; amount: number }
  | { type: 'heroHealth'; amount: number }
  | { type: 'heroInjure' }
  /** 相手の部族との仲を ± する */
  | { type: 'relation'; amount: number }
  /** 相手の部族と合流する（neighbors から外して年代記に残す） */
  | { type: 'merge' }
  /** 相手の部族の略奪を迎え撃つ判定 */
  | { type: 'raidFight'; tactic: RaidTactic }
  /** まだ出会っていない部族からランダムに 1 つと出会う */
  | { type: 'meetTribe' };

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
  /** true なら悪いイベント。難易度で重みが変わる（SPEC §12.1） */
  bad?: boolean;
  /** true なら、相手の部族が好戦的なとき重みが BALANCE.tribe.warlikeWeightMult 倍になる（略奪用） */
  warlikeBoost?: boolean;
  /** 選択式の説明文。部族のイベントでは {tribe} が相手の名前になる */
  text?: string;
  /** あれば選択式。outcomes は使わない（空でよい） */
  choices?: EventChoice[];
  outcomes: EventOutcome[];
}

/** 近くの部族のマスタ（SPEC §4.4） */
export interface TribeDef {
  id: TribeId;
  name: string;
  description: string;
  temperament: Temperament;
  /** 好む素材（交易で高く買ってくれる） */
  likes: MaterialId;
  strength: number;
  initialRelation: number;
  /** 仲が毎週ここへ 1 ずつ近づく */
  baseline: number;
  /** 旗の色（#rrggbb） */
  color: string;
  /** 盟約を結んでいるあいだの力（SPEC §4.5） */
  pact: EffectSource & { effect: string };
}

/** 補正（倍率）とボーナス（足し込み）を持つもの。発明・設備・加護・戦利品・起源に共通 */
export interface EffectSource {
  modifiers?: Modifier[];
  bonuses?: Bonus[];
}

/** 野営地の設備のマスタ（SPEC §14） */
export interface StructureDef extends EffectSource {
  id: StructureId;
  name: string;
  description: string;
  /** 効果の短い説明 */
  effect: string;
  cost: { food?: number; tools?: number; materials?: Partial<Record<MaterialId, number>> };
  requires?: InventionId;
  /** true なら水辺の土地にだけ築ける */
  water?: boolean;
}

/** 加護のマスタ（SPEC §15） */
export interface BlessingDef extends EffectSource {
  id: BlessingId;
  name: string;
  description: string;
  effect: string;
}

/** ネームドの才能のマスタ（SPEC §3.4） */
export interface TalentDef extends EffectSource {
  id: string;
  work: WorkId;
  name: string;
  description: string;
  effect: string;
}

/** 加護の結びのマスタ（SPEC §15） */
export interface BlessingBondDef extends EffectSource {
  id: string;
  name: string;
  pair: [BlessingId, BlessingId];
  effect: string;
}

/** 冬の種類のマスタ（SPEC §16） */
export interface WinterKindDef {
  id: WinterKind;
  name: string;
  /** 秋のはじめに出る前ぶれの文 */
  omen: string;
  effect: string;
  gather: number;
  hunt: number;
  consumption: number;
  weatherDamage: number;
  huntInjury: number;
  /** 出現の重み（1 年目 / 2 年目以降） */
  firstWeight: number;
  weight: number;
  harsh: boolean;
}

/** 願いの数えかた。counter 系はその季節に増えた量、population / stock はいまの値、survive は期限まで誰も亡くさない */
export type QuestMetric =
  | 'food'
  | 'huntSuccess'
  | 'tools'
  | 'wisdom'
  | 'herb'
  | 'build'
  | 'research'
  | 'trade'
  | 'scout'
  | 'population'
  | 'stock'
  | 'survive'
  | 'rite'
  | 'gift'
  | 'hide';

export interface QuestReward {
  food?: number;
  wisdom?: number;
  tools?: number;
  health?: number;
  materials?: Partial<Record<MaterialId, number>>;
}

/** 略奪のとき、相手の近づき方と、こちらの迎え撃ち方（SPEC §4.4） */
export type RaidApproach = 'charge' | 'sneak' | 'siege';
export type RaidTactic = 'surround' | 'fire' | 'strike';

/** シナリオのマスタ（SPEC §34） */
export interface ScenarioDef {
  id: string;
  name: string;
  story: string;
  goalText: string;
  goal: { metric: 'survive' | 'population' | 'inventions' | 'legend' | 'pacts' | 'food' | 'mammoth' | 'cave'; target: number };
  weeks: number;
  /** ★3・★2 の上限（survive は亡くなった人数、ほかはかかった週） */
  stars: [number, number];
  seed: number;
  difficulty: Difficulty;
  startWeek: number;
  setup: {
    origin?: OriginId; food?: number; tools?: number; hide?: number; bone?: number; herb?: number;
    /** 起源の人数に足す大人 */
    adults?: number;
    inventions?: InventionId[]; winterKind?: WinterKind; region?: RegionId; legend?: LegendId; legendHp?: number; neighbors?: TribeId[];
  };
}

export type MealId = 'less' | 'normal' | 'plenty';

/** 食事の量のマスタ（SPEC §33） */
export interface MealDef extends EffectSource {
  id: MealId;
  name: string;
  effect: string;
}

/** 形見のマスタ（SPEC §31） */
export interface KeepsakeDef extends EffectSource {
  id: string;
  name: string;
  story: string;
  effect: string;
  icon: 'birth' | 'food' | 'craft' | 'hunt' | 'gather' | 'wisdom' | 'bone' | 'hide' | 'scout' | 'legend' | 'cave' | 'tribe';
  /** はじめに増えるもの */
  start?: { food?: number; tools?: number; wisdom?: number; hide?: number; bone?: number };
}

/** 洞窟で見つかるもの・道のあぶなさ（SPEC §30） */
export type CaveFindId = 'mushroom' | 'flint' | 'painting' | 'bones' | 'moss';
export type CaveRiskId = 'calm' | 'odd' | 'beast';

/** 今週の好機のマスタ（SPEC §29） */
export interface OpportunityDef {
  id: string;
  title: string;
  text: string;
  work: CommandId;
  /** 動ける人のうち、この割合以上（切り上げ）を集める */
  share: number;
  weight: number;
  seasons?: SeasonId[];
  /** 水辺の土地だけ */
  water?: boolean;
  /** food は人口 1 人あたり。scout は偵察の進み */
  reward: QuestReward & { scout?: number };
}

export interface QuestDef {
  id: string;
  title: string;
  /** {n} は目標の数に置きかわる */
  text: string;
  metric: QuestMetric;
  /** 目標 = base + perMember × 人口（切り上げ） */
  base: number;
  perMember?: number;
  weight: number;
  condition?: EventCondition;
  reward: QuestReward;
}

/** 伝説の獣のマスタ（SPEC §18） */
export interface LegendDef extends EffectSource {
  id: LegendId;
  name: string;
  description: string;
  /** 演出に使う、元になる獲物 */
  animal: AnimalId;
  hp: number;
  injury: number;
  fatal: number;
  food: number;
  drops: Partial<Record<MaterialId, number>>;
  /** 倒したときの戦利品の名前と効果の説明 */
  trophy: string;
  effect: string;
}

/** 季節の行事（SPEC §26） */
export interface RiteDef extends EffectSource {
  id: string;
  season: SeasonId;
  name: string;
  description: string;
  effect: string;
}

export type HuntStanceId = 'careful' | 'normal' | 'bold';

/** 狩りの構えのマスタ（SPEC §4.2） */
export interface HuntStanceDef extends EffectSource {
  id: HuntStanceId;
  name: string;
  effect: string;
  /** 狩りの実効人数 1 人につき、土地がやせる量 */
  abundanceCost?: number;
}

export type TrialId = 'long_ice' | 'thin_soil' | 'fierce_beasts' | 'far_wisdom' | 'silent_spirits';

/** 試練のマスタ（SPEC §22） */
export interface TrialDef extends EffectSource {
  id: TrialId;
  name: string;
  effect: string;
  /** 得点の倍率への上乗せ */
  score: number;
  /** true なら冬を越えても加護の候補が出ない */
  noBlessings?: boolean;
}

/** 部族の起源のマスタ（SPEC §19） */
export interface OriginDef extends EffectSource {
  id: OriginId;
  name: string;
  description: string;
  effect: string;
  /** この実績を解除すると選べる。なければ最初から選べる */
  unlock?: AchievementId;
  adults?: number;
  elders?: number;
  children?: number;
  /** 最初の値への足し込み */
  food?: number;
  tools?: number;
  wisdom?: number;
  materials?: Partial<Record<MaterialId, number>>;
  flags?: string[];
  /** true なら水辺の土地からはじまる */
  water?: boolean;
  /** true なら、すべての部族とはじめから知りあい */
  knowsTribes?: boolean;
  /** スコアの倍率（なければ 1） */
  score?: number;
}
