import { BALANCE } from '../data/balance';
import { EVENTS } from '../data/events';
import { getCalendar } from './calendar';
import { onDeath, record } from './chronicle';
import { clampAssignments, headcounts, type ClampedAssignments } from './commands';
import { difficultyOf } from './difficulty';
import { rollRegionOptions } from './hunting';
import { findShortMaterial } from './materials';
import { getRegionDef, getTribeDef } from './defs';
import { addMember, getAgeStage } from './population';
import { chance, createRng, int, pick, weightedPick, type Rng } from './rng';
import {
  applyRaidWin,
  changeRelation,
  eligibleNeighbors,
  maybeMeetTribe,
  meetTribe,
  raidWinChance,
  removeNeighbor,
  unmetTribes,
} from './tribes';
import type {
  EventChoice,
  EventCondition,
  EventDef,
  EventEffect,
  EventOutcome,
  GameState,
  LogEntry,
  Neighbor,
  TribeId,
  TurnResult,
} from './types';

export function meetsCondition(s: GameState, c: EventCondition | undefined, a: ClampedAssignments): boolean {
  if (!c) return true;
  if (c.tribe && eligibleNeighbors(s, c.tribe).length === 0) return false;
  if (c.unmetTribe !== undefined && (unmetTribes(s).length > 0) !== c.unmetTribe) return false;
  if (c.water !== undefined && (getRegionDef(s.region.id).water === true) !== c.water) return false;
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
  if (c.lacksFlag !== undefined && s.flags.includes(c.lacksFlag)) return false;
  return true;
}

/** 効果を適用するときの文脈。部族のイベントでは tribeId が相手、a が前の週の人数（迎え撃ちの守りの力に使う） */
interface EffectContext {
  a: ClampedAssignments;
  tribeId?: TribeId;
}

/** {tribe} を相手の名前に置き換える（相手がいなければそのまま） */
function fillTribe(text: string, tribeId: TribeId | undefined): string {
  return tribeId ? text.split('{tribe}').join(getTribeDef(tribeId).name) : text;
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
      if (!s.flags.includes(e.flag)) s.flags.push(e.flag);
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
      applyRaidFight(s, rng, log, ctx);
      break;
  }
}

/**
 * 迎え撃ちの判定（SPEC §4.4）。乱数は 勝ち負け 1 回 →（負けたら）ケガ人の選び →
 * 死亡の判定 1 回 →（当たれば）亡くなる人の選び、の順。
 * 勝ち: 相手の強さ −2（最低 2）、仲 +5。負け: 2 人ケガ、30% で 1 人亡くなる、食料 −20%、仲 −5。
 */
function applyRaidFight(s: GameState, rng: Rng, log: LogEntry[], ctx: EffectContext): void {
  const id = ctx.tribeId;
  if (!id) return;
  const R = BALANCE.tribe.raid;
  const name = getTribeDef(id).name;
  if (chance(rng, raidWinChance(s, id, ctx.a))) {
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
  log.push({ tone: outcome.tone, text: `【${def.title}】${fillTribe(outcome.text, tribeId)}`, scene: 'event', prelude: '……おや？' });
  for (const e of outcome.effects) applyEffect(s, rng, e, log, { a, tribeId });
}

/**
 * 確率でイベントを 1 件抽選する。選択式なら pendingEvent にするだけで、効果は resolveEvent で適用する。
 * 乱数の順番（部族のイベントがなければ従来どおり 2 回だけ）:
 *  1. 発生するか（37%）
 *  2. 条件を満たすイベントそれぞれについて、部族のイベントなら相手を 1 つ選ぶ（イベントの並び順に 1 回ずつ）。
 *     相手の候補（出会っていて条件を満たす部族）がいなければ、そのイベントはここに残らない
 *  3. （イベント, 相手）の組を重みで 1 回抽選。略奪（warlikeBoost）は、相手が好戦的なら重みが 2 倍
 */
export function rollEvent(s: GameState, rng: Rng, a: ClampedAssignments, log: LogEntry[]): void {
  if (!chance(rng, BALANCE.event.chance)) return;
  const candidates = EVENTS.filter((e) => meetsCondition(s, e.condition, a)).map((def) => ({
    def,
    tribe: def.condition?.tribe ? pick(rng, eligibleNeighbors(s, def.condition.tribe)) : undefined,
  }));
  const diff = difficultyOf(s);
  const weightOf = (c: { def: EventDef; tribe?: Neighbor }) =>
    c.def.weight * (c.def.bad ? diff.badEvent : 1) * (c.def.id === 'tribe_raid' ? diff.raid : 1) * (c.def.warlikeBoost && c.tribe && getTribeDef(c.tribe.id).temperament === 'warlike' ? BALANCE.tribe.warlikeWeightMult : 1);
  const picked = weightedPick(rng, candidates, weightOf);
  if (!picked) return;
  const { def, tribe } = picked;
  if (def.choices && def.choices.length > 0) {
    s.pendingEvent = tribe ? { id: def.id, tribeId: tribe.id } : { id: def.id };
    log.push({ tone: 'event', text: `【${def.title}】${fillTribe(def.text ?? '', tribe?.id)}`, scene: 'event', prelude: '……おや？' });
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
  choices: { label: string; hint?: string; ok: boolean; reason?: string }[];
}

/** UI 用。選択待ちのイベントの題名・説明文・選択肢（選べるかどうかつき）。なければ null */
export function getPendingEvent(state: GameState): PendingEventView | null {
  if (!state.pendingEvent) return null;
  const def = findDef(state.pendingEvent.id);
  if (!def?.choices) return null;
  const tribeId = state.pendingEvent.tribeId;
  return {
    title: def.title,
    text: fillTribe(def.text ?? '', tribeId),
    choices: def.choices.map((c) => {
      const check = canChoose(state, c);
      return { label: fillTribe(c.label, tribeId), hint: c.hint && fillTribe(c.hint, tribeId), ok: check.ok, reason: check.reason };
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
  const tribeId = s.pendingEvent?.tribeId;
  const outcome = pickOutcome(s, rng, choice.outcomes, a);
  if (outcome) {
    const text = fillTribe(outcome.text, tribeId);
    log.push({ tone: outcome.tone, text: `【${def.title}】${text}`, scene: 'event' });
    for (const e of outcome.effects) applyEffect(s, rng, e, log, { a, tribeId });
    record(s, 'event', `【${def.title}】『${fillTribe(choice.label, tribeId)}』— ${text}`);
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
