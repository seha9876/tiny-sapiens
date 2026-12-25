import { BALANCE } from '../data/balance';
import { EVENTS } from '../data/events';
import { RAID_APPROACHES } from '../data/raids';
import { getKeepsakeDef } from './keepsakes';
import { getLegendDef } from './legends';
import { getMeal } from './meals';
import { getCalendar } from './calendar';
import { onDeath, record } from './chronicle';
import { wintersSinceVictory } from './modifiers';
import { effectiveJob, gainExp, traitOf } from './named';
import { clampAssignments, headcounts, type ClampedAssignments } from './commands';
import { difficultyOf } from './difficulty';
import { rollRegionOptions } from './hunting';
import { findShortMaterial } from './materials';
import { getMaterialDef, getRegionDef, getTribeDef } from './defs';
import { addMember, getAgeStage, isAssignable } from './population';
import { chance, createRng, int, pick, weightedPick, type Rng } from './rng';
import {
  applyRaidWin,
  changeRelation,
  eligibleNeighbors,
  maybeMeetTribe,
  meetTribe,
  raidTacticMult,
  raidWinChance,
  removeNeighbor,
  unmetTribes,
} from './tribes';
import type {
  AgeStage,
  EventChoice,
  EventCondition,
  EventDef,
  EventEffect,
  EventOutcome,
  GameState,
  HeroCondition,
  LogEntry,
  Member,
  Neighbor,
  RaidApproach,
  RaidTactic,
  TribeId,
  TurnResult,
} from './types';

/** 主役になれるネームド（ケガ人と子どもは除く） */
export function eligibleHeroes(s: Pick<GameState, 'members'>, c: HeroCondition): Member[] {
  return s.members.filter((m) => {
    if (!m.named || !isAssignable(m)) return false;
    if (c.trait && m.named.trait !== c.trait) return false;
    if (c.work && effectiveJob(m) !== c.work) return false;
    if (c.partner && !s.members.some((x) => x.id === m.named!.partnerId)) return false;
    return true;
  });
}

export function meetsCondition(s: GameState, c: EventCondition | undefined, a: ClampedAssignments): boolean {
  if (!c) return true;
  if (c.hero && eligibleHeroes(s, c.hero).length === 0) return false;
  if (c.tribe && eligibleNeighbors(s, c.tribe).length === 0) return false;
  if (c.unmetTribe !== undefined && (unmetTribes(s).length > 0) !== c.unmetTribe) return false;
  if (c.water !== undefined && (getRegionDef(s.region.id).water === true) !== c.water) return false;
  if (c.region && s.region.id !== c.region) return false;
  if (c.epilogue !== undefined && (s.epilogueFrom !== undefined) !== c.epilogue) return false;
  if (c.minYearsSinceWin !== undefined && wintersSinceVictory(s) < c.minYearsSinceWin) return false;
  if (c.seasons && !c.seasons.includes(getCalendar(s.week).season)) return false;
  if (c.minWeek !== undefined && s.week < c.minWeek) return false;
  if (c.minPopulation !== undefined && s.members.length < c.minPopulation) return false;
  if (c.hasInvention && !s.inventions.includes(c.hasInvention)) return false;
  if (c.lacksInvention && s.inventions.includes(c.lacksInvention)) return false;
  if (c.hasElder !== undefined && s.members.some((m) => getAgeStage(m) === 'elder') !== c.hasElder) return false;
  if (c.assigned && (a[c.assigned.command] ?? 0) < c.assigned.min) return false;
  if (c.minTools !== undefined && s.tools < c.minTools) return false;
  if (c.hasStructure && !s.camp.structures.includes(c.hasStructure)) return false;
  if (c.hasChild !== undefined && s.members.some((m) => getAgeStage(m) === 'child') !== c.hasChild) return false;
  if (c.hasFlag !== undefined && !s.flags.includes(c.hasFlag)) return false;
  if (c.hasFlag !== undefined && c.minFlagAge !== undefined && s.week - (s.flagWeeks?.[c.hasFlag] ?? -Infinity) < c.minFlagAge) return false;
  if (c.lacksFlag !== undefined && s.flags.includes(c.lacksFlag)) return false;
  if (c.deed) {
    const { cave, legends, keepsake, meal } = c.deed;
    if (cave !== undefined && (s.stats.deepestCave ?? 0) < cave) return false;
    if (legends !== undefined && s.legendsSlain.length < legends) return false;
    if (keepsake !== undefined && (getKeepsakeDef(s.keepsake) !== undefined) !== keepsake) return false;
    if (meal !== undefined && getMeal(s).id !== meal) return false;
  }
  return true;
}

/** 「食料 +18・知恵 -3」のように、数で表せる効果をまとめる。なければ空文字（人の増減やケガは別の行に出る） */
export function effectSummary(effects: readonly EventEffect[]): string {
  const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);
  const parts = effects.flatMap((e) => {
    switch (e.type) {
      case 'food': return [`食料 ${signed(e.amount)}`];
      case 'foodPercent': return [`食料 ${signed(e.percent)}%`];
      case 'tools': return [`道具 ${signed(e.amount)}`];
      case 'wisdom': return [`知恵 ${signed(e.amount)}`];
      case 'healthAll': return [`みんなの健康 ${signed(e.amount)}`];
      case 'heroHealth': return [`本人の健康 ${signed(e.amount)}`];
      case 'scout': return [`偵察 ${signed(e.amount)}`];
      case 'material': return [`${getMaterialDef(e.id).name} ${signed(e.amount)}`];
      case 'abundance': return [e.amount > 0 ? '土地が豊かに' : '土地がやせた'];
      case 'relation': return [`仲 ${signed(e.amount)}`];
      default: return [];
    }
  });
  return parts.length > 0 ? `（${parts.join('・')}）` : '';
}

/** 効果を適用するときの文脈。部族のイベントでは tribeId が相手、heroId が主役、a が前の週の人数（迎え撃ちの守りの力に使う） */
interface EffectContext {
  a: ClampedAssignments;
  tribeId?: TribeId;
  heroId?: number;
  raid?: { approach: RaidApproach; sign: number };
}

type Cast = Pick<EffectContext, 'tribeId' | 'heroId' | 'raid'>;

function heroOf(s: Pick<GameState, 'members'>, cast: Cast): Member | undefined {
  return cast.heroId === undefined ? undefined : s.members.find((m) => m.id === cast.heroId);
}

/** {tribe} を相手の部族、{hero} を主役、{partner} をその相棒の名前に置き換える */
function fillNames(s: Pick<GameState, 'members' | 'keepsake' | 'legendsSlain'>, text: string, cast: Cast): string {
  const hero = heroOf(s, cast);
  const partner = hero?.named?.partnerId === undefined ? undefined : s.members.find((m) => m.id === hero.named!.partnerId);
  const legend = s.legendsSlain[s.legendsSlain.length - 1];
  return text
    .split('{keepsake}').join(getKeepsakeDef(s.keepsake)?.name ?? '形見')
    .split('{legend}').join(legend ? getLegendDef(legend).name : '伝説の獣')
    .split('{tribe}').join(cast.tribeId ? getTribeDef(cast.tribeId).name : 'よその部族')
    .split('{sign}').join(cast.raid ? RAID_APPROACHES.find((x) => x.id === cast.raid!.approach)?.signs[cast.raid.sign] ?? '' : '')
    .split('{hero}').join(hero?.name ?? '仲間')
    .split('{partner}').join(partner?.name ?? '相棒');
}

function applyEffect(s: GameState, rng: Rng, e: EventEffect, log: LogEntry[], ctx: EffectContext): void {
  switch (e.type) {
    case 'food':
      s.food = Math.max(0, s.food + e.amount);
      break;
    case 'foodPercent':
      s.food = Math.max(0, s.food * (1 + e.percent / 100));
      break;
    case 'tools':
      s.tools = Math.max(0, s.tools + e.amount);
      break;
    case 'wisdom':
      s.wisdom = Math.max(0, s.wisdom + e.amount);
      break;
    case 'injure': {
      for (let i = 0; i < e.count; i++) {
        const target = pick(rng, s.members.filter((m) => !m.injured));
        if (!target) break;
        target.injured = true;
        log.push({ tone: 'bad', text: `${target.name}がケガをした。`, scene: 'event' });
      }
      break;
    }
    case 'kill': {
      for (let i = 0; i < e.count; i++) {
        const target = pick(rng, s.members);
        if (!target) break;
        log.push({ tone: 'bad', text: `${target.name}が亡くなった。`, scene: 'event' });
        onDeath(s, rng, target, { type: 'event' }, log);
      }
      break;
    }
    case 'healthAll':
      for (const m of s.members) m.health = Math.min(BALANCE.health.max, m.health + e.amount);
      break;
    case 'join': {
      for (let i = 0; i < e.count; i++) {
        const m = addMember(
          s, rng,
          int(rng, BALANCE.joiner.ageMin, BALANCE.joiner.ageMax),
          BALANCE.joiner.health,
        );
        log.push({ tone: 'good', text: `${m.name}が仲間に加わった。`, scene: 'event' });
      }
      break;
    }
    case 'abundance':
      s.region.abundance = Math.min(
        s.region.maxAbundance,
        Math.max(BALANCE.abundance.min, s.region.abundance + e.amount),
      );
      break;
    case 'scout': {
      // 候補が出ているあいだは増えない。100 で頭打ちし、届いたら偵察と同じく候補を作る
      if (s.migrationOptions.length > 0) break;
      s.scoutProgress = Math.min(BALANCE.scout.threshold, s.scoutProgress + e.amount);
      if (s.scoutProgress >= BALANCE.scout.threshold) {
        s.migrationOptions = rollRegionOptions(rng, s.region.id, BALANCE.scout.options);
        const names = s.migrationOptions.map((o) => getRegionDef(o.id).name).join('、');
        log.push({ tone: 'event', text: `新しい土地の手がかりが見つかった！（${names}）「移住」から行き先を選べる。`, scene: 'event' });
        maybeMeetTribe(s, rng, log, 'event');
      }
      break;
    }
    case 'material':
      s.materials[e.id] = Math.max(0, s.materials[e.id] + e.amount);
      break;
    case 'flag':
      if (!s.flags.includes(e.flag)) {
        s.flags.push(e.flag);
        s.flagWeeks = { ...s.flagWeeks, [e.flag]: s.week };
      }
      break;
    case 'unflag':
      s.flags = s.flags.filter((f) => f !== e.flag);
      break;
    case 'cure':
      for (const m of s.members.filter((x) => x.injured).slice(0, e.count)) {
        m.injured = false;
        log.push({ tone: 'good', text: `${m.name}のケガが治った。`, scene: 'event' });
      }
      break;
    case 'heroExp': {
      const hero = heroOf(s, ctx);
      if (hero?.named) gainExp(s, hero, e.work ?? hero.named.specialty, e.amount, log);
      break;
    }
    case 'heroHealth': {
      const hero = heroOf(s, ctx);
      if (hero) hero.health = Math.min(BALANCE.health.max, hero.health + e.amount);
      break;
    }
    case 'heroInjure': {
      const hero = heroOf(s, ctx);
      if (!hero || hero.injured) break;
      hero.injured = true;
      log.push({ tone: 'bad', text: `${hero.name}がケガをした。`, scene: 'event' });
      break;
    }
    case 'relation':
      changeRelation(s, ctx.tribeId, e.amount);
      break;
    case 'merge': {
      if (!ctx.tribeId) break;
      record(s, 'tribe', `${getTribeDef(ctx.tribeId).name}と合流して、ひとつの部族になった。`);
      removeNeighbor(s, ctx.tribeId);
      s.stats.merges += 1;
      break;
    }
    case 'meetTribe':
      meetTribe(s, rng, log, 'event');
      break;
    case 'raidFight':
      applyRaidFight(s, rng, log, ctx, e.tactic);
      break;
  }
}

/**
 * 迎え撃ちの判定（SPEC §4.4）。乱数は 勝ち負け 1 回 →（負けたら）ケガ人の選び →
 * 死亡の判定 1 回 →（当たれば）亡くなる人の選び、の順。
 * 勝ち: 相手の強さ −2（最低 2）、仲 +5。負け: 2 人ケガ、30% で 1 人亡くなる、食料 −20%、仲 −5。
 */
function applyRaidFight(s: GameState, rng: Rng, log: LogEntry[], ctx: EffectContext, tactic: RaidTactic): void {
  const id = ctx.tribeId;
  if (!id) return;
  const R = BALANCE.tribe.raid;
  const name = getTribeDef(id).name;
  const mult = raidTacticMult(ctx.raid?.approach, tactic);
  const read = RAID_APPROACHES.find((x) => x.id === ctx.raid?.approach)?.read;
  if (read && mult > 1) log.push({ tone: 'good', text: `読みどおり！ 相手は${read}つもりだった。`, scene: 'event' });
  if (read && mult < 1) log.push({ tone: 'bad', text: `裏をかかれた。相手は${read}つもりだったのだ。`, scene: 'event' });
  if (chance(rng, raidWinChance(s, id, ctx.a, mult))) {
    applyRaidWin(s, id);
    s.stats.raidsRepelled += 1;
    log.push({ tone: 'good', text: `${name}を追い払った！ しばらくは近づいてこないだろう。`, scene: 'event' });
    record(s, 'tribe', `${name}の略奪を追い払った。`);
    return;
  }
  log.push({ tone: 'bad', text: `${name}に押されて、やられてしまった…。`, scene: 'event' });
  record(s, 'tribe', `${name}の略奪に、やられてしまった。`);
  applyEffect(s, rng, { type: 'injure', count: R.loseInjured }, log, ctx);
  if (chance(rng, R.loseDeathChance)) applyEffect(s, rng, { type: 'kill', count: 1 }, log, ctx);
  applyEffect(s, rng, { type: 'foodPercent', percent: R.loseFoodPercent }, log, ctx);
  changeRelation(s, id, R.loseRelation);
}

/** when を満たし、かつ chance に当たった最初の outcome を選ぶ（当たらなければ乱数は when を満たしたものだけ消費する） */
function pickOutcome(s: GameState, rng: Rng, outcomes: EventOutcome[], a: ClampedAssignments): EventOutcome | undefined {
  for (const o of outcomes) {
    if (!meetsCondition(s, o.when, a)) continue;
    if (o.chance !== undefined && !chance(rng, o.chance)) continue;
    return o;
  }
  return undefined;
}

/** 選択肢のないイベントを適用する（s は呼び出し側が所有するコピー） */
export function applyEvent(s: GameState, rng: Rng, def: EventDef, a: ClampedAssignments, log: LogEntry[], tribeId?: TribeId): void {
  const outcome = pickOutcome(s, rng, def.outcomes, a);
  if (!outcome) return;
  log.push({ tone: outcome.tone, text: `【${def.title}】${fillNames(s, outcome.text, { tribeId })}${effectSummary(outcome.effects)}`, scene: 'event', event: { id: def.id, tribeId }, prelude: '……おや？' });
  for (const e of outcome.effects) applyEffect(s, rng, e, log, { a, tribeId });
}

/**
 * 確率でイベントを 1 件抽選する。選択式なら pendingEvent にするだけで、効果は resolveEvent で適用する。
 * 乱数の順番（部族のイベントがなければ従来どおり 2 回だけ）:
 *  1. 発生するか（37%）
 *  2. 条件を満たすイベントそれぞれについて、部族のイベントなら相手を 1 つ、主役のいるイベントなら主役を 1 人選ぶ（イベントの並び順に 1 回ずつ）。
 *     相手の候補（出会っていて条件を満たす部族）がいなければ、そのイベントはここに残らない
 *  3. （イベント, 相手）の組を重みで 1 回抽選。略奪（warlikeBoost）は、相手が好戦的なら重みが 2 倍。
 *     最近起きた選択式のイベントは重みを下げる（BALANCE.event.repeat）
 */
export function rollEvent(s: GameState, rng: Rng, a: ClampedAssignments, log: LogEntry[]): void {
  if (!chance(rng, BALANCE.event.chance)) return;
  const candidates = EVENTS.filter((e) => meetsCondition(s, e.condition, a)).map((def) => ({
    def,
    hero: def.condition?.hero ? pick(rng, eligibleHeroes(s, def.condition.hero)) : undefined,
    tribe: def.condition?.tribe ? pick(rng, eligibleNeighbors(s, def.condition.tribe)) : undefined,
  }));
  const diff = difficultyOf(s);
  const repeatMult = (def: EventDef) => {
    const last = s.eventWeeks?.[def.id];
    // 略奪は部族との仲で決まる脅威なので、間をあけない
    if (last === undefined || def.id === 'tribe_raid') return 1;
    return BALANCE.event.repeat.find((r) => s.week - last < r.weeks)?.mult ?? 1;
  };
  const weightOf = (c: { def: EventDef; tribe?: Neighbor }) =>
    c.def.weight * repeatMult(c.def) * (c.def.bad ? diff.badEvent : 1) * (c.def.id === 'tribe_raid' ? diff.raid : 1) * (c.def.warlikeBoost && c.tribe && getTribeDef(c.tribe.id).temperament === 'warlike' ? BALANCE.tribe.warlikeWeightMult : 1);
  const picked = weightedPick(rng, candidates, weightOf);
  if (!picked) return;
  const { def, tribe, hero } = picked;
  // 近づき方は、週の終わりの本流の乱数をずらさないよう、別に作った乱数で決める
  let raid: Cast['raid'];
  if (def.id === 'tribe_raid') {
    const own = createRng(rng.state ^ 0x2545f491);
    const approach = pick(own, RAID_APPROACHES)!;
    raid = { approach: approach.id, sign: int(own, 0, approach.signs.length - 1) };
  }
  if (def.choices && def.choices.length > 0) {
    s.eventWeeks = { ...s.eventWeeks, [def.id]: s.week };
    s.pendingEvent = { id: def.id, ...(tribe ? { tribeId: tribe.id } : {}), ...(hero ? { heroId: hero.id } : {}), ...(raid ? { raid } : {}) };
    log.push({ tone: 'event', text: `【${fillNames(s, def.title, { heroId: hero?.id })}】${fillNames(s, def.text ?? '', { tribeId: tribe?.id, heroId: hero?.id, raid })}`, scene: 'event', event: { id: def.id, tribeId: tribe?.id, heroId: hero?.id }, prelude: '……おや？' });
    return;
  }
  applyEvent(s, rng, def, a, log, tribe?.id);
}

function findDef(id: string): EventDef | undefined {
  return EVENTS.find((e) => e.id === id);
}

/** 答えを待っている選択式イベントがあるか。保存データに残った id が今のイベントにないときは false（そのまま進める） */
export function isAwaitingChoice(state: GameState): boolean {
  if (!state.pendingEvent) return false;
  return (findDef(state.pendingEvent.id)?.choices?.length ?? 0) > 0;
}

/** 選択肢を選べるか。足りないものは reason に「食料が 10 必要」のように返す */
export function canChoose(state: GameState, choice: EventChoice): { ok: boolean; reason?: string } {
  if (state.status !== 'playing') return { ok: false, reason: 'ゲームは終わっている' };
  const need = choice.requires;
  if (need?.food !== undefined && state.food < need.food) return { ok: false, reason: `食料が ${need.food} 必要` };
  if (need?.tools !== undefined && state.tools < need.tools) return { ok: false, reason: `道具が ${need.tools} 必要` };
  const short = findShortMaterial(state, need?.materials);
  if (short) return { ok: false, reason: `${short.name}が ${short.need} 必要` };
  return { ok: true };
}

export interface PendingEventView {
  title: string;
  text: string;
  /** 主役のネームド（主役のいるイベントだけ） */
  hero?: { id: number; name: string; stage: AgeStage; traitName: string };
  choices: { label: string; hint?: string; ok: boolean; reason?: string }[];
}

/** UI 用。選択待ちのイベントの題名・説明文・選択肢（選べるかどうかつき）。なければ null */
export function getPendingEvent(state: GameState): PendingEventView | null {
  if (!state.pendingEvent) return null;
  const def = findDef(state.pendingEvent.id);
  if (!def?.choices) return null;
  const cast = state.pendingEvent;
  // 迎え撃ちの勝ち目（読みが当たりも外れもしないとき）
  const odds = cast.tribeId ? Math.round(raidWinChance(state, cast.tribeId, headcounts(state, clampAssignments(state, state.lastAssignments))) * 100) : 0;
  const fill = (text: string) => fillNames(state, text, cast).split('{odds}').join(String(odds));
  const hero = heroOf(state, cast);
  return {
    title: fill(def.title),
    text: fill(def.text ?? ''),
    ...(hero ? { hero: { id: hero.id, name: hero.name, stage: getAgeStage(hero), traitName: traitOf(hero)?.name ?? '' } } : {}),
    choices: def.choices.map((c) => {
      const check = canChoose(state, c);
      return { label: fill(c.label), hint: c.hint && fill(c.hint), ok: check.ok, reason: check.reason };
    }),
  };
}

/** 選択待ちのイベントの choiceIndex 番目の選択肢を選ぶ。週は進めない（SPEC §8.1） */
export function resolveEvent(state: GameState, choiceIndex: number): TurnResult {
  const def = state.pendingEvent ? findDef(state.pendingEvent.id) : undefined;
  const choice = def?.choices?.[choiceIndex];
  if (!def || !choice || state.status !== 'playing') return { state, log: [] };
  const check = canChoose(state, choice);
  if (!check.ok) return { state, log: [{ tone: 'info', text: check.reason ?? '選べない' }] };

  const s = structuredClone(state);
  const rng = createRng(s.rngState);
  const log: LogEntry[] = [];
  // 条件の assigned は、直前のターンの割り振りを数え直したものを使う
  const a = headcounts(s, clampAssignments(s, s.lastAssignments));
  const cast: Cast = { tribeId: s.pendingEvent?.tribeId, heroId: s.pendingEvent?.heroId, raid: s.pendingEvent?.raid };
  // 主役が効果で亡くなっても名前が残るよう、文は先に作る
  const title = fillNames(s, def.title, cast);
  const label = fillNames(s, choice.label, cast);
  const outcome = pickOutcome(s, rng, choice.outcomes, a);
  if (outcome) {
    const text = fillNames(s, outcome.text, cast);
    log.push({ tone: outcome.tone, text: `【${title}】${text}${effectSummary(outcome.effects)}`, scene: 'event', event: { id: def.id, tribeId: cast.tribeId, heroId: cast.heroId } });
    for (const e of outcome.effects) applyEffect(s, rng, e, log, { a, ...cast });
    record(s, 'event', `【${title}】『${label}』— ${text}`);
  }
  s.pendingEvent = null;

  // 効果のあと、健康 0 以下の者は衰弱で死亡する
  for (const m of s.members.filter((x) => x.health <= 0)) {
    log.push({ tone: 'bad', text: `${m.name}が衰弱で亡くなった。`, scene: 'death' });
    onDeath(s, rng, m, { type: 'weak' }, log);
  }
  if (s.members.length === 0) {
    s.status = 'lost';
    log.push({ tone: 'bad', text: '部族の最後のひとりがいなくなった…。', scene: 'death' });
  }
  s.rngState = rng.state;
  return { state: s, log };
}
