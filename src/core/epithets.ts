// ネームドの異名（SPEC §3.3）。働きぶりに応じて付き、より名高いものに変わっていく。強さには影響しない。
import { EPITHETS, type EpithetDef } from '../data/epithets';
import { record } from './chronicle';
import { skillLevel } from './named';
import type { GameState, LogEntry, Member, NamedInfo } from './types';

export function getEpithetDef(id: string | undefined): EpithetDef | undefined {
  return EPITHETS.find((e) => e.id === id);
}

function earned(n: NamedInfo, e: EpithetDef, slewLegend: boolean): boolean {
  if (e.legend) return slewLegend;
  if (e.skill) return skillLevel(n.skills[e.skill.work]) >= e.skill.level;
  if (e.kill) return (n.record.kills[e.kill.animal] ?? 0) >= e.kill.count;
  if (e.kills !== undefined) return Object.values(n.record.kills).reduce((t, c) => t + c, 0) >= e.kills;
  if (e.weeksWorked !== undefined) return n.record.weeksWorked >= e.weeksWorked;
  return false;
}

/** 今の異名より名高いものに届いていたら、名乗りを変える（state は呼び出し側が所有するコピー）。slayers は今週、伝説の獣をたおした者 */
export function updateEpithets(state: GameState, slayers: readonly Member[], log: LogEntry[]): void {
  for (const m of state.members) {
    const n = m.named;
    if (!n) continue;
    const now = getEpithetDef(n.epithet)?.rank ?? 0;
    const best = EPITHETS.filter((e) => e.rank > now && earned(n, e, slayers.includes(m))).sort((a, b) => b.rank - a.rank)[0];
    if (!best) continue;
    n.epithet = best.id;
    log.push({ tone: 'good', text: `${m.name}は「${best.name}」と呼ばれるようになった。（${best.reason}）` });
    record(state, 'named', `${m.name}は「${best.name}」と呼ばれるようになった。`);
  }
}
