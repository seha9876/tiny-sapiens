import { getDreamView, type GameState } from '../../core';

/** ネームドの夢（SPEC §38）。full なら本人のことばも出す */
export function DreamLine({ s, id, full = false }: { s: GameState; id: number; full?: boolean }) {
  const v = getDreamView(s, id);
  if (!v) return null;
  return (
    <div class="dream">
      {full ? <p class="dream-text">「{v.text}」</p> : null}
      <p class="dream-wish"><b>{v.of ? `${v.of}からついだ夢` : '夢'}</b> <span>{v.wish}</span> {v.goal > 1 ? <small>{v.now}/{v.goal}</small> : null}</p>
      {v.goal > 1 ? <span class="dream-bar" aria-hidden="true"><i style={{ width: `${v.progress * 100}%` }} /></span> : null}
    </div>
  );
}
