import { useState } from 'preact/hooks';
import { checkAchievements, computeScore, getAchievementDef, getDifficultyDef, getVictoryInfo, type VictoryId } from '../../core';
import { Sprite } from '../art/Sprite';
import { ChronicleList } from '../components/ChronicleList';
import { backToTitle, copyText, game, meta, newBest } from '../store';

/** 勝ち方ごとの絵。既存の Sprite を並べるだけ */
function VictoryArt({ victory }: { victory: VictoryId }) {
  if (victory === 'pastoralism') {
    return (
      <>
        <Sprite id="animal.deer" size={64} />
        <Sprite id="member.adult" size={84} />
        <Sprite id="animal.deer" size={56} />
        <Sprite id="animal.boar" size={52} />
        <Sprite id="member.child" size={56} />
      </>
    );
  }
  if (victory === 'village') {
    return (
      <>
        <Sprite id="member.child" size={52} />
        <Sprite id="member.adult" size={72} />
        <Sprite id="member.elder" size={68} />
        <Sprite id="member.adult" size={80} />
        <Sprite id="member.child" size={48} />
        <Sprite id="member.adult" size={72} />
        <Sprite id="member.elder" size={64} />
      </>
    );
  }
  return (
    <>
      <Sprite id="member.elder" size={72} />
      <Sprite id="member.adult" size={84} />
      <Sprite id="member.child" size={60} />
    </>
  );
}

export function EndScreen() {
  const [copied, setCopied] = useState(false);
  const s = game.value;
  if (!s) return null;
  const won = s.status === 'won';
  const info = won ? getVictoryInfo(s.victory ?? 'agriculture') : null;
  const weeks = s.week;
  const years = (weeks / 48).toFixed(1);
  const score = computeScore(s);
  const difficulty = getDifficultyDef(s.difficulty);
  const bestScore = meta.value.best[s.difficulty];
  // このゲームの状態で満たしている実績（名前順ではなく、実績の定義の並び）
  const earned = checkAchievements(s).flatMap((id) => getAchievementDef(id) ?? []);
  const copySeed = async () => {
    if (await copyText(String(s.seed))) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div class={`end-screen ${won ? 'end-won' : 'end-lost'}`}>
      <div class={`end-art${s.victory === 'village' ? ' end-art-crowd' : ''}`}>
        {won ? (
          <VictoryArt victory={s.victory ?? 'agriculture'} />
        ) : (
          <Sprite id="animal.wolf" size={96} />
        )}
      </div>
      <h1 class="end-title">{info ? info.title : '絶滅…'}</h1>
      <p class="end-sub">
        {info ? info.text : '最後の一人が、静かに眠りについた。'}
      </p>
      <section class="end-score" aria-label="スコア">
        <h2 class="end-section-title">スコア</h2>
        <dl class="end-score-items">
          {score.items.map((i) => (
            <div key={i.label}>
              <dt>{i.label}</dt>
              <dd class={i.value < 0 ? 'neg' : ''}>{i.value}</dd>
            </div>
          ))}
          <div class="end-score-mult">
            <dt>難易度「{difficulty.name}」の倍率</dt>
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
        <div class="end-seed">
          <span>
            難易度 <b>{difficulty.name}</b> ／ シード <b class="end-seed-value">{s.seed}</b>
          </span>
          <button type="button" class="btn btn-small" onClick={copySeed}>
            {copied ? 'コピーした' : 'コピー'}
          </button>
        </div>
      </section>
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
      </dl>
      <section class="end-chronicle">
        <h2 class="end-chronicle-title">
          <Sprite id="icon.chronicle" size={22} /> 年代記
        </h2>
        <ChronicleList state={s} />
      </section>
      <button type="button" class="btn btn-primary btn-big" onClick={backToTitle}>
        はじめから
      </button>
    </div>
  );
}
