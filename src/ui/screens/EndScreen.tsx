import { Sprite } from '../art/Sprite';
import { ChronicleList } from '../components/ChronicleList';
import { backToTitle, game } from '../store';

export function EndScreen() {
  const s = game.value;
  if (!s) return null;
  const won = s.status === 'won';
  const weeks = s.week;
  const years = (weeks / 48).toFixed(1);

  return (
    <div class={`end-screen ${won ? 'end-won' : 'end-lost'}`}>
      <div class="end-art">
        {won ? (
          <>
            <Sprite id="member.elder" size={72} />
            <Sprite id="member.adult" size={84} />
            <Sprite id="member.child" size={60} />
          </>
        ) : (
          <Sprite id="animal.wolf" size={96} />
        )}
      </div>
      <h1 class="end-title">{won ? '新石器時代へ！' : '絶滅…'}</h1>
      <p class="end-sub">
        {won ? '農耕をはじめた部族は、定住の暮らしへ歩き出した。' : '最後の一人が、静かに眠りについた。'}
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
