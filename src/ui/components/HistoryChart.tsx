import { buildHistoryChart, type HistoryKey } from '../../core/report';
import type { HistoryPoint } from '../../core';

// SVG の中の寸法。幅は画面に合わせて伸び縮みする
const PLOT_W = 252;
const PLOT_H = 56;
const PAD_LEFT = 6;
const PAD_TOP = 18;
const PAD_RIGHT = 42;
const PAD_BOTTOM = 4;

const SERIES: { key: HistoryKey; label: string }[] = [
  { key: 'population', label: '人口' },
  { key: 'food', label: '食料' },
];

function Panel({ history, series }: { history: HistoryPoint[]; series: (typeof SERIES)[number] }) {
  const c = buildHistoryChart(history, PLOT_W, PLOT_H, series.key);
  const end = c.points[c.points.length - 1];
  const top = c.maxPoint;
  // 最後の点が最大なら、数字は右側の 1 つだけにする
  const showMax = top && end && (c.max !== c.last || top.x < end.x - 30);
  return (
    <figure class={`history-panel history-${series.key}`}>
      <figcaption>{series.label}</figcaption>
      <svg
        viewBox={`0 0 ${PAD_LEFT + PLOT_W + PAD_RIGHT} ${PAD_TOP + PLOT_H + PAD_BOTTOM}`}
        role="img"
        aria-label={`${series.label}の移り変わり。最大 ${c.max}、最後 ${c.last}`}
      >
        <g transform={`translate(${PAD_LEFT} ${PAD_TOP})`}>
          {c.winters.map((w) => (
            <rect key={w.x} class="history-winter" x={w.x} y={0} width={w.width} height={PLOT_H} />
          ))}
          <line class="history-base" x1={0} y1={PLOT_H} x2={PLOT_W} y2={PLOT_H} />
          <path class="history-line" d={c.path} />
          {showMax ? (
            <>
              <circle class="history-dot" cx={top.x} cy={top.y} r={3} />
              <text class="history-value" x={top.x} y={top.y - 6} text-anchor={top.x < 20 ? 'start' : top.x > PLOT_W - 20 ? 'end' : 'middle'}>
                最大 {c.max}
              </text>
            </>
          ) : null}
          {end ? (
            <>
              <circle class="history-dot" cx={end.x} cy={end.y} r={3.5} />
              <text class="history-value" x={end.x + 7} y={end.y + 4}>
                {c.last}
              </text>
            </>
          ) : null}
        </g>
      </svg>
    </figure>
  );
}

/** 部族のあゆみ。人口と食料は目盛りが違うので、別々のグラフを 2 段に並べる */
export function HistoryChart({ history }: { history: HistoryPoint[] }) {
  const first = history[0];
  const last = history[history.length - 1];
  return (
    <div class="history-chart">
      {SERIES.map((s) => (
        <Panel key={s.key} history={history} series={s} />
      ))}
      {first && last ? (
        <p class="history-axis">
          <span>{first.week}週</span>
          <span>
            <i class="history-key" aria-hidden="true" /> 冬
          </span>
          <span>{last.week}週</span>
        </p>
      ) : null}
    </div>
  );
}
