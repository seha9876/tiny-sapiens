import { BALANCE } from '../data/balance';
import { EVENTS } from '../data/events';
import { getCalendar } from './calendar';
import type { ClampedAssignments } from './commands';
import { addMember, getAgeStage, removeMember } from './population';
import { chance, int, pick, weightedPick, type Rng } from './rng';
import type { EventCondition, EventDef, EventEffect, GameState, LogEntry } from './types';

export function meetsCondition(s: GameState, c: EventCondition | undefined, a: ClampedAssignments): boolean {
  if (!c) return true;
  if (c.seasons && !c.seasons.includes(getCalendar(s.week).season)) return false;
  if (c.minWeek !== undefined && s.week < c.minWeek) return false;
  if (c.minPopulation !== undefined && s.members.length < c.minPopulation) return false;
  if (c.hasInvention && !s.inventions.includes(c.hasInvention)) return false;
  if (c.lacksInvention && s.inventions.includes(c.lacksInvention)) return false;
  if (c.hasElder !== undefined && s.members.some((m) => getAgeStage(m) === 'elder') !== c.hasElder) return false;
  if (c.assigned && (a[c.assigned.command] ?? 0) < c.assigned.min) return false;
  if (c.minTools !== undefined && s.tools < c.minTools) return false;
  return true;
}

function applyEffect(s: GameState, rng: Rng, e: EventEffect, log: LogEntry[]): void {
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
        removeMember(s, target.id);
        log.push({ tone: 'bad', text: `${target.name}が亡くなった。`, scene: 'event' });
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
  }
}

/** 指定したイベントを適用する（s は呼び出し側が所有するコピー） */
export function applyEvent(s: GameState, rng: Rng, def: EventDef, a: ClampedAssignments, log: LogEntry[]): void {
  const outcome = def.outcomes.find((o) => meetsCondition(s, o.when, a));
  if (!outcome) return;
  log.push({ tone: outcome.tone, text: `【${def.title}】${outcome.text}`, scene: 'event', prelude: '……おや？' });
  for (const e of outcome.effects) applyEffect(s, rng, e, log);
}

/** 確率でイベントを 1 件抽選して適用する */
export function rollEvent(s: GameState, rng: Rng, a: ClampedAssignments, log: LogEntry[]): void {
  if (!chance(rng, BALANCE.event.chance)) return;
  const candidates = EVENTS.filter((e) => meetsCondition(s, e.condition, a));
  const def = weightedPick(rng, candidates, (e) => e.weight);
  if (def) applyEvent(s, rng, def, a, log);
}

