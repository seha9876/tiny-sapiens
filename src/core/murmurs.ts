// 部族のつぶやき（SPEC §20）。様子を見て、何人かがひとこと話す。遊び方のヒントにもなる。
import { DREAMS } from '../data/dreams';
import { MURMURS } from '../data/murmurs';
import { getCalendar } from './calendar';
import { getAnimalDef } from './defs';
import { computeConsumption } from './food';
import { activeRite } from './rites';
import { getAgeStage, isGrieving } from './population';
import { createRng, weightedPick } from './rng';
import type { GameState, Member } from './types';

export interface Murmur {
  memberId: number;
  text: string;
}

type Key = keyof typeof MURMURS | 'dream';

/** その話題の、今週のことば。週ごとに順にまわすので、つづけて同じことは言わない */
function lineOf(state: Pick<GameState, 'seed' | 'week'>, key: keyof typeof MURMURS): string {
  const lines: readonly string[] = MURMURS[key];
  return lines[(state.seed + key.length + state.week) % lines.length]!;
}

/** 今週のつぶやきを最大 count 人ぶん。同じ週・同じ状態なら同じ結果（ゲームの乱数は使わない） */
export function getMurmurs(state: GameState, count = 2): Murmur[] {
  const rng = createRng((state.seed ^ (state.week * 2654435761)) >>> 0);
  const cal = getCalendar(state.week);
  const need = computeConsumption(state);
  const shared: [Key, number][] = [[cal.season === 'winter' ? 'winter' : cal.season, 2]];
  if (state.food < need * 2) shared.push(['hungry', 12]);
  if (state.food > need * 12) shared.push(['plenty', 3]);
  if (cal.season === 'autumn' && cal.weekOfSeason >= 6) shared.push(['winterSoon', 6]);
  if (state.legend) shared.push(['legend', 7]);
  if (getAnimalDef(state.prey).difficulty >= 4) shared.push(['bigPrey', 5]);
  if (state.region.abundance < 0.6) shared.push(['poorLand', 6]);
  if (state.weather === 'storm') shared.push(['storm', 5]);
  if (state.weather === 'heat') shared.push(['heat', 5]);
  if (state.weather === 'rain') shared.push(['rain', 3]);
  if (activeRite(state)) shared.push(['rite', 5]);
  if (state.epilogueFrom !== undefined) shared.push(['newEra', 4]);
  if (state.camp.structures.length > 0) shared.push(['camp', 2]);

  const partnerOf = (m: Member) => (m.named?.partnerId === undefined ? undefined : state.members.find((x) => x.id === m.named!.partnerId));
  const own = (m: Member): [Key, number][] => {
    if (m.injured) return [['injured', 1]];
    if (isGrieving(m)) return [['grief', 1]];
    if (m.health < 40) return [['tired', 1]];
    const stage = getAgeStage(m);
    if (stage === 'child') return [['child', 1]];
    const mine = [...shared];
    if (stage === 'elder') mine.push(['elder', 5]);
    if (m.named) mine.push([m.named.trait, 5]);
    if (m.named?.dream) mine.push(['dream', 5]);
    if (partnerOf(m)) mine.push(['partner', 4]);
    return mine;
  };

  const pool = [...state.members];
  const out: Murmur[] = [];
  const used = new Set<string>();
  while (out.length < count && pool.length > 0) {
    // ケガ・悲しみ・疲れのある人が話しやすい
    const m = weightedPick(rng, pool, (x) => (x.injured || isGrieving(x) || x.health < 40 ? 3 : 1))!;
    pool.splice(pool.indexOf(m), 1);
    const key = weightedPick(rng, own(m), ([, w]) => w)![0];
    const text = (key === 'dream' ? (DREAMS.find((d) => d.id === m.named?.dream?.id)?.talk ?? '……。') : lineOf(state, key)).split('{partner}').join(partnerOf(m)?.name ?? '');
    if (used.has(text)) continue;
    used.add(text);
    out.push({ memberId: m.id, text });
  }
  return out;
}
