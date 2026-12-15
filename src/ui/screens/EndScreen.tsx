import { getVictoryInfo, type VictoryId } from '../../core';
import { Sprite } from '../art/Sprite';
import { ChronicleList } from '../components/ChronicleList';
import { backToTitle, game } from '../store';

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
  const s = game.value;
  if (!s) return null;
  const won = s.status === 'won';
  const info = won ? getVictoryInfo(s.victory ?? 'agriculture') : null;
  const weeks = s.week;
  const years = (weeks / 48).toFixed(1);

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
