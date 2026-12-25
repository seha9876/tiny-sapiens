import { useState } from 'preact/hooks';
import {
  getTale,
  canContinue,
  checkAchievements,
  computeScore,
  getAchievementDef,
  getBlessingDef,
  getDifficultyDef,
  getEpilogueView,
  getLegendDef,
  getNextGoals,
  getOriginDef,
  reviewDefeat,
  getTrialDefs,
  getVictoryInfo,
  type VictoryId,
} from '../../core';
import { historyWithNow } from '../../core/report';
import { crowdVariant } from '../art/look';
import { Sprite } from '../art/Sprite';
import { ChronicleList } from '../components/ChronicleList';
import { KeepsakePicker } from '../components/KeepsakeView';
import { ScenarioEnd } from './ScenarioEnd';
import { HistoryChart } from '../components/HistoryChart';
import { Mural } from '../components/Mural';
import { FamilyPhoto } from '../components/FamilyPhoto';
import { buildShareText } from '../../core/report';
import { ShareBox } from '../components/ShareBox';
import { backToTitle, doContinueAfterVictory, copyText, game, meta, newBest } from '../store';

/** 勝ち方ごとの絵。既存の Sprite を並べるだけ */
function VictoryArt({ victory }: { victory: VictoryId }) {
  if (victory === 'pastoralism') {
    return (
      <>
        <Sprite id="animal.deer" size={64} />
        <Sprite id="member.adult" size={84} variant={crowdVariant(1)} />
        <Sprite id="animal.deer" size={56} />
        <Sprite id="animal.boar" size={52} />
        <Sprite id="member.child" size={56} variant={crowdVariant(2)} />
      </>
    );
  }
  if (victory === 'village') {
    return (
      <>
        <Sprite id="member.child" size={52} variant={crowdVariant(3)} />
        <Sprite id="member.adult" size={72} variant={crowdVariant(4)} />
        <Sprite id="member.elder" size={68} variant={crowdVariant(5)} />
        <Sprite id="member.adult" size={80} variant={crowdVariant(6)} />
        <Sprite id="member.child" size={48} variant={crowdVariant(7)} />
        <Sprite id="member.adult" size={72} variant={crowdVariant(8)} />
        <Sprite id="member.elder" size={64} variant={crowdVariant(9)} />
      </>
    );
  }
  if (victory === 'alliance') {
    return (
      <>
        {['#4f9ed8', '#8d8a82'].map((c) => <Sprite key={c} id="icon.tribe" size={52} variant={c} />)}
        <Sprite id="member.adult" size={76} variant={crowdVariant(10)} />
        <Sprite id="structure.plaza" size={72} />
        <Sprite id="member.elder" size={68} variant={crowdVariant(11)} />
        {['#b8452f', '#e0a23a'].map((c) => <Sprite key={c} id="icon.tribe" size={52} variant={c} />)}
      </>
    );
  }
  return (
    <>
      <Sprite id="member.elder" size={72} variant={crowdVariant(12)} />
      <Sprite id="member.adult" size={84} variant={crowdVariant(13)} />
      <Sprite id="member.child" size={60} variant={crowdVariant(14)} />
    </>
  );
}

export function EndScreen() {
  const [copied, setCopied] = useState(false);
  const s = game.value;
  if (!s) return null;
  if (s.scenario) return <ScenarioEnd s={s} />;
  const won = s.status === 'won';
  const info = won ? getVictoryInfo(s.victory ?? 'agriculture') : null;
  const epilogue = getEpilogueView(s);
  const weeks = s.week;
  const years = (weeks / 48).toFixed(1);
  const score = computeScore(s);
  const difficulty = getDifficultyDef(s.difficulty);
  const bestScore = meta.value.best[s.difficulty];
  const origin = getOriginDef(s.origin);
  const dailyBest = s.daily ? meta.value.daily[s.daily] : undefined;
  const blessings = s.blessings.map(getBlessingDef);
  const legends = s.legendsSlain.map(getLegendDef);
  const review = reviewDefeat(s);
  const goals = getNextGoals(meta.value.achievements);
  // このゲームの状態で満たしている実績（名前順ではなく、実績の定義の並び）
  const earned = checkAchievements(s).flatMap((id) => getAchievementDef(id) ?? []);
  const copySeed = async () => {
    if (await copyText(String(s.seed))) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div class={`end-screen ${won || epilogue ? 'end-won' : 'end-lost'}`}>
      <div class={`end-art${s.victory === 'village' || s.victory === 'alliance' ? ' end-art-crowd' : ''}`}>
        {won ? (
          <VictoryArt victory={s.victory ?? 'agriculture'} />
        ) : epilogue ? (
          <VictoryArt victory={s.victory ?? 'agriculture'} />
        ) : (
          <Sprite id="animal.wolf" size={96} />
        )}
      </div>
      <h1 class="end-title">{info ? info.title : epilogue ? `${epilogue.year} 年の物語` : '絶滅…'}</h1>
      <p class="end-sub">
        {info ? info.text : epilogue ? `新しい時代をひらいた部族は、そのあと ${epilogue.weeksSince} 週、${epilogue.winters} 回の冬を越えて、長い眠りについた。` : '最後の一人が、静かに眠りについた。'}
      </p>
      {won ? <FamilyPhoto s={s} /> : null}
      <section class="tale" aria-label="語りつがれる物語">
        {getTale(s).map((line, i) => <p key={line} style={{ animationDelay: `${0.1 + i * 0.5}s` }}>{line}</p>)}
      </section>
      {review ? (
        <p class="end-review">
          <Sprite id="member.elder" size={44} />
          <span>
            <b>いちばん多かった死因は「{review.cause}」（{review.count} 人）{review.winter ? '。最後は冬だった' : ''}</b>
            <small>{review.tip}</small>
          </span>
        </p>
      ) : null}
      <p class="end-tags">
        {s.daily ? (
          <span class="end-tag">
            <Sprite id="icon.calendar" size={18} /> 今日の部族 {s.daily}
          </span>
        ) : null}
        {s.tribeName ? <span class="end-tag">{s.tribeName}</span> : null}
        <span class="end-tag">起源「{origin.name}」</span>
        {getTrialDefs(s.trials).map((t) => <span class="end-tag" key={t.id}>試練「{t.name}」</span>)}
      </p>
      {canContinue(s) ? (
        <button type="button" class="btn btn-wide btn-epilogue" onClick={doContinueAfterVictory}>
          <Sprite id="icon.population" size={26} />
          <span>
            この部族を見守りつづける
            <small>得点はこのまま。何年つづくかな？</small>
          </span>
        </button>
      ) : null}
      {epilogue ? null : <section class="end-score" aria-label="スコア">
        <h2 class="end-section-title">スコア</h2>
        <dl class="end-score-items">
          {score.items.map((i) => (
            <div key={i.label}>
              <dt>{i.label}</dt>
              <dd class={i.value < 0 ? 'neg' : ''}>{i.value}</dd>
            </div>
          ))}
          <div class="end-score-mult">
            <dt>難易度・起源・試練の倍率</dt>
            <dd>×{score.multiplier}</dd>
          </div>
          <div class="end-score-total">
            <dt>合計</dt>
            <dd>{score.total}</dd>
          </div>
        </dl>
        <p class="end-best">
          {newBest.value ? '最高点を更新！ ' : ''}
          {bestScore !== undefined ? `${difficulty.name}の最高点 ${bestScore}` : ''}
        </p>
        {dailyBest !== undefined ? <p class="end-daily-best">この日の今日の部族の最高点 {dailyBest}</p> : null}
        <div class="end-seed">
          <span>
            難易度 <b>{difficulty.name}</b> ／ シード <b class="end-seed-value">{s.seed}</b>
          </span>
          <button type="button" class="btn btn-small" onClick={copySeed}>
            {copied ? 'コピーした' : 'コピー'}
          </button>
        </div>
      </section>}
      <KeepsakePicker state={s} />
      <Mural state={s} />
      <ShareBox text={buildShareText(s)} />
      <section class="end-history" aria-label="部族のあゆみ">
        <h2 class="end-section-title">部族のあゆみ</h2>
        <HistoryChart history={historyWithNow(s)} />
      </section>
      {blessings.length > 0 ? (
        <section class="end-rewards" aria-label="授かった加護">
          <h2 class="end-section-title">
            <Sprite id="icon.blessing" size={22} /> 授かった加護
          </h2>
          <ul class="end-reward-list">
            {blessings.map((b, i) => (
              <li key={`${b.id}-${i}`}>
                <Sprite id={`blessing.${b.id}`} size={40} />
                <span>
                  <b>{b.name}</b>
                  <small>{b.effect}</small>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {legends.length > 0 ? (
        <section class="end-rewards" aria-label="伝説の戦利品">
          <h2 class="end-section-title">
            <Sprite id="icon.legend" size={22} /> 伝説の戦利品
          </h2>
          <ul class="end-reward-list">
            {legends.map((l) => (
              <li key={l.id}>
                <Sprite id={`legend.${l.id}`} size={48} />
                <span>
                  <b>{l.trophy}</b>
                  <small>
                    「{l.name}」をたおした／{l.effect}
                  </small>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {earned.length > 0 ? (
        <section class="end-achievements" aria-label="このゲームで解除した実績">
          <h2 class="end-section-title">
            <Sprite id="icon.trophy" size={22} /> このゲームの実績
          </h2>
          <ul class="end-achievement-list">
            {earned.map((a) => (
              <li key={a.id}>
                <b>{a.name}</b>
                <small>{a.description}</small>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <dl class="end-stats">
        <div>
          <dt>生き延びた期間</dt>
          <dd>{weeks}週（{years}年）</dd>
        </div>
        <div>
          <dt>文明度</dt>
          <dd>{s.inventions.length}</dd>
        </div>
        <div>
          <dt>生まれた人数</dt>
          <dd>{s.stats.births}</dd>
        </div>
        <div>
          <dt>亡くなった人数</dt>
          <dd>{s.stats.deaths}</dd>
        </div>
        <div>
          <dt>最大人口</dt>
          <dd>{s.stats.peakPopulation}</dd>
        </div>
        <div>
          <dt>
            <Sprite id="icon.quest" size={18} /> かなえた願い
          </dt>
          <dd>{s.stats.questsDone}</dd>
        </div>
      </dl>
      <section class="end-chronicle">
        <h2 class="end-chronicle-title">
          <Sprite id="icon.chronicle" size={22} /> 年代記
        </h2>
        <ChronicleList state={s} />
      </section>
      {goals.length > 0 ? (
        <section class="end-goals" aria-label="次の目標">
          <h2 class="end-section-title">
            <Sprite id="icon.quest" size={22} /> 次の目標
          </h2>
          <ul class="end-achievement-list end-goal-list">
            {goals.map((g) => (
              <li key={g.title}>
                <b>{g.title}</b>
                <small>{g.hint}</small>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <button type="button" class="btn btn-primary btn-big" onClick={backToTitle}>
        はじめから
      </button>
    </div>
  );
}
