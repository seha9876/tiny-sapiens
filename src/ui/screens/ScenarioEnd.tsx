import { getScenarioView, reviewDefeat, type GameState } from '../../core';
import { crowdVariant } from '../art/look';
import { Sprite } from '../art/Sprite';
import { HistoryChart } from '../components/HistoryChart';
import { FamilyPhoto } from '../components/FamilyPhoto';
import { buildShareText } from '../../core/report';
import { ShareBox } from '../components/ShareBox';
import { Stars } from '../components/ScenarioSheet';
import { historyWithNow } from '../../core/report';
import { backToTitle, newScenarioGame, scenarioSheetOpen } from '../store';

/** シナリオの終わり（SPEC §34）。★ と、もう一度・ほかのシナリオへの入口 */
export function ScenarioEnd({ s }: { s: GameState }) {
  const v = getScenarioView(s)!;
  const won = s.status === 'won';
  const review = reviewDefeat(s);
  return (
    <div class={`end-screen ${won ? 'end-won' : 'end-lost'}`}>
      <div class="end-art">
        {won ? <><Sprite id="member.elder" size={72} variant={crowdVariant(1)} /><Sprite id="member.adult" size={84} variant={crowdVariant(2)} /><Sprite id="member.child" size={60} variant={crowdVariant(3)} /></> : <Sprite id="animal.wolf" size={96} />}
      </div>
      <h1 class="end-title">{won ? '達成！' : 'とどかなかった…'}</h1>
      <p class="end-sub">「{v.name}」 {v.goalText}</p>
      <div class="scenario-stars"><Stars n={v.stars} /></div>
      <ul class="scenario-rules">
        {v.starTexts.map((t, i) => <li key={t} class={v.stars >= 3 - i ? 'on' : ''}>★{3 - i}： {t}</li>)}
      </ul>
      <FamilyPhoto s={s} />
      {review ? (
        <p class="end-review">
          <Sprite id="member.elder" size={44} />
          <span><b>いちばん多かった死因は「{review.cause}」（{review.count} 人）</b><small>{review.tip}</small></span>
        </p>
      ) : null}
      <section class="end-history" aria-label="部族のあゆみ">
        <h2 class="end-section-title">部族のあゆみ</h2>
        <HistoryChart history={historyWithNow(s)} />
      </section>
      {won ? <ShareBox text={buildShareText(s)} /> : null}
      <button type="button" class={`btn btn-big ${v.stars < 3 ? 'btn-primary' : ''}`} onClick={() => newScenarioGame(v.id)}>もう一度</button>
      <button type="button" class={`btn btn-big ${v.stars < 3 ? '' : 'btn-primary'}`} onClick={() => { backToTitle(); scenarioSheetOpen.value = true; }}>ほかのシナリオ</button>
      <button type="button" class="btn-text" onClick={backToTitle}>タイトルへ</button>
    </div>
  );
}
