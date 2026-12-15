import { getChronicle, type GameState } from '../../core';

/** 年代記の一覧（年・季節の見出しつき、新しい順）。ChronicleSheet と EndScreen で共通 */
export function ChronicleList({ state }: { state: Pick<GameState, 'chronicle'> }) {
  const groups = getChronicle(state);
  return (
    <div class="chronicle-list">
      {groups.map((g) => (
        <section class="chronicle-group" key={`${g.year}-${g.seasonName}`}>
          <h3 class="chronicle-heading">
            {g.year}年目 {g.seasonName}
          </h3>
          <ul class="chronicle-entries">
            {g.entries.map((e, i) => (
              <li class={`chronicle-entry chronicle-${e.kind}`} key={i}>
                <span class="chronicle-week">{e.weekOfSeason}週</span>
                <span class="chronicle-text">{e.text}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
