// 近くの部族（SPEC §4.4）。出会い・仲の落ち着き・移住・迎え撃ち・交易・贈り物・盟約・大集会。
import { BALANCE } from '../data/balance';
import { RAID_APPROACHES } from '../data/raids';
import { TEMPERAMENT_LABELS, TRIBES } from '../data/tribes';
import { record } from './chronicle';
import type { ClampedAssignments } from './commands';
import { getMaterialDef, getTribeDef } from './defs';
import { getModifier } from './modifiers';
import { isAssignable } from './population';
import { addQuestProgress } from './quests';
import { chance, pick, type Rng } from './rng';
import type {
  GameState,
  LogEntry,
  MaterialId,
  Neighbor,
  RaidApproach,
  RaidTactic,
  SceneKind,
  Temperament,
  TribeCondition,
  TribeDef,
  TribeId,
  TurnResult,
} from './types';

const T = BALANCE.tribe;

/** 仲の段階の言葉（−40 未満「敵対」、0 未満「冷たい」、30 未満「ふつう」、60 未満「友好」、それ以上「親友」） */
export function relationLabel(relation: number): string {
  if (relation < T.relation.hostile) return '敵対';
  if (relation < T.relation.cold) return '冷たい';
  if (relation < T.relation.normal) return 'ふつう';
  if (relation < T.relation.friendly) return '友好';
  return '親友';
}

export function getNeighbor(state: Pick<GameState, 'neighbors'>, id: TribeId): Neighbor | undefined {
  return state.neighbors.find((n) => n.id === id);
}

/** まだ出会っていない部族 */
export function unmetTribes(state: Pick<GameState, 'neighbors'>): TribeDef[] {
  return TRIBES.filter((t) => !state.neighbors.some((n) => n.id === t.id));
}

/** 出会っている部族のうち、条件を満たすもの（イベントの相手の候補） */
export function eligibleNeighbors(state: Pick<GameState, 'neighbors'>, c: TribeCondition): Neighbor[] {
  return state.neighbors.filter((n) => {
    if (c.id !== undefined && n.id !== c.id) return false;
    if (c.minRelation !== undefined && n.relation < c.minRelation) return false;
    if (c.maxRelation !== undefined && n.relation > c.maxRelation) return false;
    if (c.pact !== undefined && (n.pact === true) !== c.pact) return false;
    if (c.temperament !== undefined && getTribeDef(n.id).temperament !== c.temperament) return false;
    return true;
  });
}

function clampRelation(v: number): number {
  return Math.min(T.relation.max, Math.max(T.relation.min, v));
}

/** 相手との仲を ± する（いなければ何もしない） */
export function changeRelation(state: GameState, id: TribeId | undefined, amount: number): void {
  const n = id ? getNeighbor(state, id) : undefined;
  if (n) n.relation = clampRelation(n.relation + amount);
}

/** 部族を neighbors から外す（合流・離ればなれ） */
export function removeNeighbor(state: GameState, id: TribeId): void {
  state.neighbors = state.neighbors.filter((n) => n.id !== id);
}

// ---------- 出会い ----------

/** はじめて会ったときの、部族とのつきあい */
export function newNeighbor(def: TribeDef, week: number): Neighbor {
  return { id: def.id, relation: def.initialRelation, strength: def.strength, metWeek: week, lastTradePeriod: -1 };
}

/** まだ出会っていない部族からランダムに 1 つと出会う（なければ何もしない。乱数は 1 回） */
export function meetTribe(state: GameState, rng: Rng, log: LogEntry[], scene: SceneKind): Neighbor | undefined {
  const def = pick(rng, unmetTribes(state));
  if (!def) return undefined;
  const n = newNeighbor(def, state.week);
  state.neighbors.push(n);
  log.push({ tone: 'event', text: `${def.name}と出会った。「部族」から様子を見られる。`, scene });
  record(state, 'tribe', `${def.name}と出会った。`);
  return n;
}

/**
 * 偵察で移住先の候補が出たときに呼ぶ。まだ出会っていない部族がいれば、50% で 1 つと出会う。
 * 乱数: 全員に出会い済みなら使わない。そうでなければ 確率の判定 1 回（当たれば meetTribe の 1 回）。
 */
export function maybeMeetTribe(state: GameState, rng: Rng, log: LogEntry[], scene: SceneKind): void {
  if (unmetTribes(state).length === 0) return;
  if (!chance(rng, T.meetChance)) return;
  meetTribe(state, rng, log, scene);
}

// ---------- 毎週・移住 ----------

/** 毎週（手順 12）、仲が落ち着く仲へ 1 ずつ近づく。行きすぎない */
export function settleRelations(state: GameState): void {
  for (const n of state.neighbors) {
    const base = n.pact ? Math.max(T.pact.settleAt, getTribeDef(n.id).baseline) : getTribeDef(n.id).baseline;
    if (n.relation < base) n.relation = Math.min(base, n.relation + T.settleStep);
    else if (n.relation > base) n.relation = Math.max(base, n.relation - T.settleStep);
  }
}

/**
 * 移住のとき（SPEC §4.4）。仲を半分（0 に向けて）にし、50% で離ればなれになる（neighbors から外れて、また出会える）。
 * 盟約を結んだ部族は、仲も変わらず離れない。
 * 乱数: 盟約のない部族ごとに 1 回（neighbors の順）。
 */
export function leaveNeighbors(state: GameState, rng: Rng, log: LogEntry[]): void {
  const kept: Neighbor[] = [];
  for (const n of state.neighbors) {
    // 盟約の相手とは、離れてもつながっている
    if (n.pact) {
      kept.push(n);
      continue;
    }
    // + 0 は -0 を 0 にするため
    n.relation = Math.trunc(n.relation * T.migration.relationKeep) + 0;
    if (chance(rng, T.migration.separateChance)) {
      const name = getTribeDef(n.id).name;
      log.push({ tone: 'info', text: `${name}とは離ればなれになった。` });
      record(state, 'tribe', `${name}とは離ればなれになった。`);
    } else {
      kept.push(n);
    }
  }
  state.neighbors = kept;
}

// ---------- 迎え撃ち ----------

/**
 * 守りの力 = 前の週の狩猟の人数 × 1.0 + 偵察の人数 × 0.7 + そのほかの働ける大人の人数 × 0.3。
 * 投げ槍・弓があれば、それぞれ ×1.2。a は headcounts（ネームドをふくむ人数）。
 * 「働ける」はケガをしていない大人・老人（割り振れる者）。
 */
export function raidPower(state: GameState, a: Pick<ClampedAssignments, 'hunt' | 'scout'>): number {
  const R = T.raid;
  const others = Math.max(0, state.members.filter(isAssignable).length - a.hunt - a.scout);
  let power = a.hunt * R.hunt + a.scout * R.scout + others * R.other;
  for (const w of R.weapons) if (state.inventions.includes(w)) power *= R.weaponMult;
  return power * getModifier(state, 'raid');
}

/** 迎え撃ちに勝つ確率 = clamp(守りの力 ÷ (守りの力 + 相手の強さ × 0.6), 0.1, 0.9) */
export function raidWinChance(state: GameState, tribeId: TribeId, a: Pick<ClampedAssignments, 'hunt' | 'scout'>, mult = 1): number {
  const R = T.raid;
  const strength = getNeighbor(state, tribeId)?.strength ?? getTribeDef(tribeId).strength;
  const power = raidPower(state, a) * mult;
  const p = power + strength * R.strengthCoef > 0 ? power / (power + strength * R.strengthCoef) : R.minChance;
  return Math.min(R.maxChance, Math.max(R.minChance, p));
}

/** 迎え撃ち方による守りの力の倍率。近づき方がわからなければ 1 */
export function raidTacticMult(approach: RaidApproach | undefined, tactic: RaidTactic): number {
  const def = RAID_APPROACHES.find((x) => x.id === approach);
  if (!def) return 1;
  return tactic === def.best ? T.raid.readMult : tactic === def.worst ? T.raid.misreadMult : 1;
}

/** 迎え撃ちに勝ったときの相手の変化: 強さ −2（最低 2）、仲 +5 */
export function applyRaidWin(state: GameState, tribeId: TribeId): void {
  const R = T.raid;
  const n = getNeighbor(state, tribeId);
  if (n) n.strength = Math.max(Math.min(n.strength, R.minStrength), n.strength - R.winStrength);
  changeRelation(state, tribeId, R.winRelation);
}

// ---------- 交易 ----------

export type TradeItem = { type: 'food'; amount: number } | { type: 'material'; id: MaterialId; amount: number };

export interface TradeOffer {
  give: TradeItem;
  get: TradeItem;
  /** 「毛皮 2 → 食料 13」のような表示用の文 */
  label: string;
  ok: boolean;
  /** できない理由 */
  reason?: string;
}

function itemText(item: TradeItem): string {
  return item.type === 'food' ? `食料 ${item.amount}` : `${getMaterialDef(item.id).name} ${item.amount}`;
}

/** 今の季節の通し番号（floor(週 ÷ 12)） */
function tradePeriod(state: Pick<GameState, 'week'>): number {
  return Math.floor(state.week / BALANCE.calendar.weeksPerSeason);
}

function offerReason(state: GameState, n: Neighbor, give: TradeItem): string | undefined {
  if (state.status !== 'playing') return 'ゲームは終わっている';
  if (n.lastTradePeriod === tradePeriod(state)) return 'この季節はもう交易した';
  if (n.relation < T.trade.minRelation) return '仲が悪くて交易できない';
  if (give.type === 'food') return state.food < give.amount ? '食料が足りない' : undefined;
  return state.materials[give.id] < give.amount ? `${getMaterialDef(give.id).name}が足りない` : undefined;
}

/**
 * 交易の申し出 3 つ。比率 r = 1 + 仲 ÷ 200、食料は四捨五入。
 *  1. 好む素材 2 → 食料 2 × 6 × r
 *  2. 好む素材でない毛皮か骨 2 → 食料 2 × 3.5 × r（毛皮と骨のどちらも好まないときは、持ち数の多いほう。同じなら毛皮）
 *  3. 食料 15 → 好む素材 round(2 × r)
 * 会っていない部族なら空。
 */
export function getTradeOffers(state: GameState, tribeId: TribeId): TradeOffer[] {
  const n = getNeighbor(state, tribeId);
  if (!n) return [];
  const X = T.trade;
  const likes = getTribeDef(tribeId).likes;
  const r = 1 + n.relation / X.relationDivisor;
  const others = (['hide', 'bone'] as const).filter((m) => m !== likes);
  const other = others.reduce((best, m) => (state.materials[m] > state.materials[best] ? m : best), others[0]!);
  const raw: { give: TradeItem; get: TradeItem }[] = [
    {
      give: { type: 'material', id: likes, amount: X.materialBatch },
      get: { type: 'food', amount: Math.round(X.materialBatch * X.likedFood * r) },
    },
    {
      give: { type: 'material', id: other, amount: X.materialBatch },
      get: { type: 'food', amount: Math.round(X.materialBatch * X.otherFood * r) },
    },
    {
      give: { type: 'food', amount: X.foodBatch },
      get: { type: 'material', id: likes, amount: Math.round(X.materialReturn * r) },
    },
  ];
  return raw.map((o) => {
    const reason = offerReason(state, n, o.give);
    return { ...o, label: `${itemText(o.give)} → ${itemText(o.get)}`, ok: reason === undefined, reason };
  });
}

/** index 番目の申し出で交換する。仲 +2、lastTradePeriod を今の季節にする。できないときは state をそのまま返す */
export function trade(state: GameState, tribeId: TribeId, index: number): TurnResult {
  const offer = getTradeOffers(state, tribeId)[index];
  if (!offer) return { state, log: [{ tone: 'info', text: 'その部族とは交易できない。' }] };
  if (!offer.ok) return { state, log: [{ tone: 'info', text: offer.reason ?? '交易できない' }] };
  const s = structuredClone(state);
  const n = getNeighbor(s, tribeId)!;
  for (const [item, sign] of [[offer.give, -1], [offer.get, 1]] as const) {
    if (item.type === 'food') s.food = Math.max(0, s.food + sign * item.amount);
    else s.materials[item.id] = Math.max(0, s.materials[item.id] + sign * item.amount);
  }
  n.relation = clampRelation(n.relation + T.trade.relationGain);
  n.lastTradePeriod = tradePeriod(s);
  const log: LogEntry[] = [{ tone: 'good', text: `${getTribeDef(tribeId).name}と交換した（${offer.label}）。仲が少しよくなった。` }];
  addQuestProgress(s, 'trade', 1, log);
  return { state: s, log };
}

// ---------- 贈り物・盟約・大集会（SPEC §4.5） ----------

export interface TribeAction {
  label: string;
  ok: boolean;
  reason?: string;
}

function toAction(label: string, reason: string | undefined): TribeAction {
  return reason === undefined ? { label, ok: true } : { label, ok: false, reason };
}

export function getGiftAction(state: GameState, n: Neighbor): TribeAction {
  const G = T.gift;
  const likes = getTribeDef(n.id).likes;
  const name = getMaterialDef(likes).name;
  const wait = n.lastGiftWeek === undefined ? 0 : n.lastGiftWeek + G.cooldownWeeks - state.week;
  const reason = state.status !== 'playing' ? 'ゲームは終わっている'
    : wait > 0 ? `あと ${wait} 週で、また贈れる`
    : n.relation >= T.relation.max ? 'これ以上ないほど仲がよい'
    : state.materials[likes] < G.materials ? `${name}が足りない`
    : undefined;
  return toAction(`贈り物をする（${name} ${G.materials} → 仲 +${G.relationGain}）`, reason);
}

/** 好む素材を贈って、仲を深める */
export function giveGift(state: GameState, id: TribeId): TurnResult {
  const found = getNeighbor(state, id);
  if (!found || !getGiftAction(state, found).ok) return { state, log: [] };
  const s = structuredClone(state);
  const n = getNeighbor(s, id)!;
  const def = getTribeDef(id);
  s.materials[def.likes] -= T.gift.materials;
  n.relation = clampRelation(n.relation + T.gift.relationGain);
  n.lastGiftWeek = s.week;
  const log: LogEntry[] = [{ tone: 'good', text: `${def.name}に${getMaterialDef(def.likes).name}を贈った。とても喜んでくれた！（仲 +${T.gift.relationGain}）` }];
  addQuestProgress(s, 'gift', 1, log);
  return { state: s, log };
}

export function getPactAction(state: GameState, n: Neighbor): TribeAction {
  const P = T.pact;
  const likes = getTribeDef(n.id).likes;
  const name = getMaterialDef(likes).name;
  const reason = state.status !== 'playing' ? 'ゲームは終わっている'
    : n.relation < P.minRelation ? '「親友」になると結べる'
    : state.food < P.food ? '食料が足りない'
    : state.materials[likes] < P.materials ? `${name}が足りない`
    : undefined;
  return toAction(`盟約を結ぶ（食料 ${P.food}・${name} ${P.materials}）`, reason);
}

export function countPacts(state: Pick<GameState, 'neighbors'>): number {
  return state.neighbors.filter((n) => n.pact).length;
}

/** 盟約を結ぶ。仲が下がりにくくなり、移住しても離れず、その部族の力を借りられる */
export function makePact(state: GameState, id: TribeId): TurnResult {
  const found = getNeighbor(state, id);
  if (!found || found.pact || !getPactAction(state, found).ok) return { state, log: [] };
  const s = structuredClone(state);
  const n = getNeighbor(s, id)!;
  const def = getTribeDef(id);
  s.food -= T.pact.food;
  s.materials[def.likes] -= T.pact.materials;
  n.pact = true;
  const text = `${def.name}と盟約を結んだ！`;
  record(s, 'tribe', text);
  const left = T.alliance.pacts - countPacts(s);
  return {
    state: s,
    log: [
      { tone: 'good', text: `${text}（${def.pact.effect}）`, scene: 'quest', prelude: 'ふたつの部族の長が、火を囲んでいる…' },
      { tone: 'info', text: left > 0 ? `あと ${left} つの部族と盟約を結ぶと、大集会を開ける。` : '大集会を開く用意ができた。「部族」から開ける！' },
    ],
  };
}

export interface AllianceView extends TribeAction {
  pacts: number;
  needed: number;
}

export function getAllianceView(state: GameState): AllianceView {
  const A = T.alliance;
  const pacts = countPacts(state);
  const reason = state.status !== 'playing' ? 'ゲームは終わっている'
    : state.epilogueFrom !== undefined ? '新しい時代は、もうはじまっている'
    : pacts < A.pacts ? `盟約があと ${A.pacts - pacts} つ必要`
    : state.members.length < A.minPopulation ? `人口が ${A.minPopulation} 人必要`
    : state.food < A.food ? `食料が ${A.food} 必要`
    : undefined;
  return { ...toAction(`大集会を開く（食料 ${A.food}）`, reason), pacts, needed: A.pacts };
}

/** 大集会を開いて勝つ */
export function holdAlliance(state: GameState): TurnResult {
  if (!getAllianceView(state).ok) return { state, log: [] };
  const s = structuredClone(state);
  s.food -= T.alliance.food;
  s.status = 'won';
  s.victory = 'alliance';
  const names = s.neighbors.filter((n) => n.pact).map((n) => getTribeDef(n.id).name).join('・');
  record(s, 'tribe', `${names}とともに大集会を開き、部族たちはひとつの輪になった。`);
  return { state: s, log: [{ tone: 'good', text: `${names}が、旗をかかげて集まってきた。大集会のはじまりだ！` }] };
}

// ---------- UI 用 ----------

export interface TribeInfo {
  id: TribeId;
  name: string;
  description: string;
  temperament: Temperament;
  temperamentLabel: string;
  likes: { id: MaterialId; name: string };
  strength: number;
  relation: number;
  relationLabel: string;
  /** 旗の色 */
  color: string;
  /** 仲のバー。中央が 0 で、仲がよければ右へ、悪ければ左へ伸びる（% 単位） */
  bar: { left: number; width: number };
  offers: TradeOffer[];
  gift: TribeAction;
  /** 盟約を結ぶ操作。結んだあとは null */
  pact: TribeAction | null;
  pactEffect: string;
}

/** TribesSheet 用。出会った順に、部族ごとの表示データと交易の申し出を返す */
export function getTribesView(state: GameState): TribeInfo[] {
  return state.neighbors.map((n) => {
    const def = getTribeDef(n.id);
    const { min, max } = T.relation;
    const pos = ((n.relation - min) / (max - min)) * 100;
    return {
      id: n.id,
      name: def.name,
      description: def.description,
      temperament: def.temperament,
      temperamentLabel: TEMPERAMENT_LABELS[def.temperament],
      likes: { id: def.likes, name: getMaterialDef(def.likes).name },
      strength: n.strength,
      relation: n.relation,
      relationLabel: relationLabel(n.relation),
      color: def.color,
      bar: { left: Math.min(50, pos), width: Math.abs(pos - 50) },
      offers: getTradeOffers(state, n.id),
      gift: getGiftAction(state, n),
      pact: n.pact ? null : getPactAction(state, n),
      pactEffect: def.pact.effect,
    };
  });
}
