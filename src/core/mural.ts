// 終了画面の壁画（SPEC §23）。年代記から、部族の歩みを語る場面を選ぶ。純粋関数だけ。
import { ANIMALS } from '../data/animals';
import { LEGENDS } from '../data/legends';
import { getCalendar } from './calendar';
import type { AnimalId, ChronicleEntry, ChronicleKind, GameState, LegendId } from './types';

export interface MuralScene {
  week: number;
  kind: ChronicleKind;
  /** 「2年目 冬」 */
  when: string;
  text: string;
  animal?: AnimalId;
  legend?: LegendId;
}

export interface Mural {
  /** 古い順 */
  scenes: MuralScene[];
  /** 手形の数。生き残った人数（全滅したら、いちばん多かったときの人数） */
  hands: number;
}

const MAX_SCENES = 9;
const MAX_HANDS = 24;

/** 場面の選ばれやすさ。同じ種類が続くと下がる（buildMural） */
const WEIGHT: Record<ChronicleKind, number> = {
  founding: 100, legend: 9, migration: 6, winter: 6, hunt: 5, invention: 5, tribe: 5, camp: 4, blessing: 4, event: 4, birth: 4, death: 4, quest: 2, named: 2,
};

/** 場面そのものの点。伝説の獣は、たおしたときだけ高い */
function baseScore(e: ChronicleEntry): number {
  return e.kind === 'legend' && !e.text.includes('たおした') ? 1 : WEIGHT[e.kind];
}

function toScene(e: ChronicleEntry): MuralScene {
  const cal = getCalendar(e.week);
  const legend = LEGENDS.find((d) => e.kind === 'legend' && e.text.includes(d.name));
  const animal = legend ? undefined : ANIMALS.find((d) => e.kind === 'hunt' && e.text.includes(d.name));
  return { week: e.week, kind: e.kind, when: `${cal.year}年目 ${cal.seasonName}`, text: e.text, ...(animal ? { animal: animal.id } : {}), ...(legend ? { legend: legend.id } : {}) };
}

/** 種類がかたよらないように、点の高い場面から最大 9 つ選び、古い順に並べる */
export function buildMural(state: Pick<GameState, 'chronicle' | 'members' | 'stats'>): Mural {
  const rest = state.chronicle.map((e, i) => ({ e, i }));
  const lastWeek = state.chronicle[state.chronicle.length - 1]?.week ?? 0;
  const spread = Math.max(1, lastWeek / MAX_SCENES);
  const used: Partial<Record<ChronicleKind, number>> = {};
  const picked: typeof rest = [];
  // さいごの場面（勝利や、さいごの別れ）は必ず描く
  const end = rest.pop();
  if (end) picked.push(end);
  while (picked.length < MAX_SCENES && rest.length > 0) {
    let best = 0;
    let bestScore = -1;
    rest.forEach(({ e }, k) => {
      // 同じ種類と、すでに選んだ場面に近い週は、選ばれにくくする
      const near = Math.min(...picked.map((p) => Math.abs(p.e.week - e.week)));
      const score = (baseScore(e) / (1 + (used[e.kind] ?? 0) * 2)) * (0.6 + 0.4 * Math.min(1, near / spread));
      if (score > bestScore) {
        best = k;
        bestScore = score;
      }
    });
    const [p] = rest.splice(best, 1);
    if (!p) break;
    used[p.e.kind] = (used[p.e.kind] ?? 0) + 1;
    picked.push(p);
  }
  const hands = state.members.length > 0 ? state.members.length : state.stats.peakPopulation;
  return { scenes: picked.sort((a, b) => a.i - b.i).map(({ e }) => toScene(e)), hands: Math.min(MAX_HANDS, hands) };
}
