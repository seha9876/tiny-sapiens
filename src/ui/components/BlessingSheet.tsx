import { getBlessingOffer, getYearReview } from '../../core';
import { Sprite } from '../art/Sprite';
import { doChooseBlessing, game, pendingLog, playback } from '../store';
import { BottomSheet } from './BottomSheet';

/** 冬を越えたあとの、祖霊の加護えらび（SPEC §15）。選ぶまで閉じられない */
export function BlessingSheet() {
  const s = game.value;
  if (!s || s.status !== 'playing' || s.blessingOffer.length === 0) return null;
  if (playback.value !== null || pendingLog.value.length > 0) return null;
  const review = getYearReview(s);
  return (
    <BottomSheet title="祖霊の加護">
      {review ? (
        <section class="year-review" aria-label={`${review.year}年目のふり返り`}>
          <b>{review.year}年目のふり返り</b>
          <p>
            <span>人口 {review.populationFrom} → <b>{review.populationTo}</b></span>
            <span>誕生 <b>{review.births}</b></span>
            <span>別れ <b>{review.deaths}</b></span>
            <span>発明 <b>{review.inventions}</b></span>
          </p>
          {review.memories.length > 0 ? <ul>{review.memories.map((m) => <li key={m}>{m}</li>)}</ul> : null}
        </section>
      ) : null}
      <p class="event-text">冬を越えた夜、祖霊たちが夢にあらわれた。力を 1 つ、授けてくれるという。</p>
      <ul class="blessing-list">
        {getBlessingOffer(s).map((b, i) => (
          <li key={b.id} style={{ animationDelay: `${i * 0.12}s` }}>
            <button type="button" class="blessing" onClick={() => doChooseBlessing(b.id)}>
              <Sprite id={`blessing.${b.id}`} size={68} />
              <span class="blessing-text">
                <b>{b.name}</b>
                <span class="camp-effect">{b.effect}</span>
                <small>{b.description}</small>
                {b.awakens.map((x) => <span class="bond-awake" key={x.name}>結び「{x.name}」が目ざめる<small>{x.effect}</small></span>)}
                {b.partners.length > 0 ? <small class="bond-partners">結びの相手: {b.partners.join('・')}</small> : null}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </BottomSheet>
  );
}
