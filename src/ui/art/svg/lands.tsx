// 土地ごとの景色（SPEC §8.3）。variant は「季節:土地」。季節の色の上に、土地のかたちを重ねる。
// 画面では上下が切れて、だいたい y=50〜150 が見える。
import type { ComponentChildren } from 'preact';
import { Svg, type SvgProps } from './base';

interface Tone {
  sky: string;
  back: string;
  front: string;
  ground: string;
  crowns: [string, string];
  water: string;
  rock: string;
  rockShade: string;
  far: string;
  snow: boolean;
}

const TONES: Record<string, Tone> = {
  spring: { sky: '#d4ecf3', back: '#b5dca0', front: '#9ccc82', ground: '#8bbf73', crowns: ['#8fcf7a', '#7fc46d'], water: '#8fd0e6', rock: '#b3ada2', rockShade: '#8f897e', far: '#b9cdd6', snow: false },
  summer: { sky: '#bfe6f6', back: '#a8d57c', front: '#8cc563', ground: '#7fb858', crowns: ['#6fb35a', '#7cc065'], water: '#6fc3e4', rock: '#aaa498', rockShade: '#868075', far: '#a6c6d4', snow: false },
  autumn: { sky: '#f7dfb8', back: '#e0b46a', front: '#d49a52', ground: '#c68a46', crowns: ['#e2793f', '#e9a23b'], water: '#8dbfca', rock: '#a99c8c', rockShade: '#85796b', far: '#d9c0a0', snow: false },
  night: { sky: '#2c3767', back: '#3f5f63', front: '#35544f', ground: '#2d4a43', crowns: ['#2f5a4b', '#386652'], water: '#4a6fa5', rock: '#6d7083', rockShade: '#565a6e', far: '#46548a', snow: false },
  winternight: { sky: '#27325f', back: '#7f93b8', front: '#93a6c8', ground: '#a4b5d3', crowns: ['#3e6457', '#34574b'], water: '#5f82b5', rock: '#6d7083', rockShade: '#565a6e', far: '#4b5b92', snow: true },
  winter: { sky: '#dbe7f2', back: '#eef4fa', front: '#f6fafd', ground: '#ffffff', crowns: ['#5d8f69', '#4f7d5b'], water: '#b8dcee', rock: '#a9b0ba', rockShade: '#87909c', far: '#c3d2e0', snow: true },
};

type P = { x: number; y: number; s?: number };

function Tree({ x, y, s = 1, t, i = 0, fruit }: P & { t: Tone; i?: number; fruit?: boolean }) {
  if (t.snow) return <Pine x={x} y={y} s={s * 0.95} t={t} />;
  const crown = t.crowns[i % 2]!;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-3" y="-8" width="6" height="22" rx="3" fill="#8b6239" />
      <circle cx="0" cy="-18" r="14" fill={crown} />
      <circle cx="-9" cy="-10" r="9" fill={crown} />
      <circle cx="9" cy="-10" r="9" fill={crown} />
      {fruit ? <g fill="#d6473c"><circle cx="-7" cy="-16" r="2.2" /><circle cx="4" cy="-24" r="2.2" /><circle cx="9" cy="-11" r="2.2" /><circle cx="-2" cy="-9" r="2.2" /></g> : null}
    </g>
  );
}

function Pine({ x, y, s = 1, t }: P & { t: Tone }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-3" y="4" width="6" height="12" rx="2" fill="#7b5632" />
      <path d="M0 -34 L16 -8 H-16 Z" fill="#4f7d5b" />
      <path d="M0 -22 L20 6 H-20 Z" fill="#5d8f69" />
      {t.snow ? <path d="M0 -34 L7 -23 Q0 -19 -7 -23 Z M0 -14 L11 -6 Q0 0 -11 -6 Z" fill="#f7fbff" /> : null}
    </g>
  );
}

function Rock({ x, y, s = 1, t }: P & { t: Tone }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-16 8 L-12 -7 L-2 -13 L10 -8 L16 8 Z" fill={t.rock} />
      <path d="M-2 -13 L10 -8 L16 8 H4 Z" fill={t.rockShade} />
      {t.snow ? <path d="M-12 -7 L-2 -13 L10 -8 Q2 -5 -4 -7 Z" fill="#fff" /> : null}
    </g>
  );
}

/** 遠くの山 */
function Peaks({ d, t, caps }: { d: string; t: Tone; caps: [number, number][] }) {
  return (
    <g>
      <path d={d} fill={t.far} />
      {caps.map(([x, y]) => <path key={x} d={`M${x} ${y} l12 15 l-6 -2 l-6 5 l-6 -5 l-6 2 Z`} fill="#fff" opacity="0.9" />)}
    </g>
  );
}

function Hills({ t, back = 'M0 120 Q60 82 130 112 Q200 74 320 110 V200 H0 Z', front = 'M0 140 Q90 118 180 140 T320 134 V200 H0 Z' }: { t: Tone; back?: string; front?: string }) {
  return (
    <g>
      <path d={back} fill={t.back} />
      <path d={front} fill={t.front} />
      <rect y="166" width="320" height="34" fill={t.ground} />
    </g>
  );
}

const FLAT = { back: 'M0 112 Q80 104 160 110 T320 106 V200 H0 Z', front: 'M0 138 Q90 130 180 138 T320 134 V200 H0 Z' };

function Reed({ x, y, t }: P & { t: Tone }) {
  const stem = t.snow ? '#b7a582' : '#6f8f4a';
  return (
    <g stroke={stem} stroke-width="1.8" stroke-linecap="round" fill="none">
      <path d={`M${x} ${y} q-1 -12 -4 -20 M${x + 3} ${y} q0 -14 1 -26 M${x + 6} ${y} q2 -10 6 -17`} />
      <path d={`M${x + 4} ${y - 24} v-8`} stroke="#8a5a34" stroke-width="4.5" />
      <path d={`M${x - 4} ${y - 19} l-1 -6`} stroke="#8a5a34" stroke-width="4" />
    </g>
  );
}

function Tuft({ x, y, t }: P & { t: Tone }) {
  return <path d={`M${x} ${y} l-5 -11 M${x} ${y} l0 -14 M${x} ${y} l5 -11`} stroke={t.snow ? '#c9b98f' : t.crowns[0]} stroke-width="2.2" stroke-linecap="round" />;
}

const LANDS: Record<string, (t: Tone) => ComponentChildren> = {
  riverside_forest: (t) => (
    <>
      <Hills t={t} />
      {[[18, 118, 0.8], [52, 124, 1], [92, 116, 0.7], [205, 112, 0.7], [246, 116, 0.9], [294, 122, 1]].map(([x, y, s], i) => <Tree key={x} x={x!} y={y!} s={s!} t={t} i={i} />)}
      <path d="M150 106 Q176 116 150 128 Q112 146 176 166 H236 Q168 146 188 130 Q204 116 162 106 Z" fill={t.water} />
      <path d="M160 134 q8 -4 14 0 M170 152 q8 -4 14 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.8" />
    </>
  ),
  rocky_foothills: (t) => (
    <>
      <Peaks t={t} d="M-10 122 L52 56 L92 96 L150 50 L214 102 L262 66 L330 120 Z" caps={[[52, 56], [150, 50], [262, 66]]} />
      <Hills t={t} back="M0 122 Q60 102 130 116 Q200 98 320 114 V200 H0 Z" />
      <Rock x={34} y={130} s={1.2} t={t} /><Rock x={62} y={138} s={0.7} t={t} /><Rock x={212} y={124} s={0.9} t={t} /><Rock x={292} y={132} s={1.4} t={t} />
      <Pine x={130} y={118} s={0.6} t={t} />
    </>
  ),
  grassland: (t) => (
    <>
      <Hills t={t} {...FLAT} />
      <g transform="translate(262 112)">
        <path d="M0 10 Q-2 -6 -8 -18 M0 0 Q4 -10 10 -18" stroke="#8b6239" stroke-width="4" fill="none" stroke-linecap="round" />
        <ellipse cx="0" cy="-22" rx="30" ry="8" fill={t.snow ? '#fff' : t.crowns[0]} />
      </g>
      {[20, 58, 96, 138, 180, 216, 300].map((x, i) => <Tuft key={x} x={x} y={122 + (i % 3) * 12} t={t} />)}
    </>
  ),
  lakeside: (t) => (
    <>
      <Hills t={t} />
      <Tree x={24} y={122} s={0.9} t={t} /><Tree x={58} y={114} s={0.6} t={t} i={1} /><Tree x={300} y={120} s={0.9} t={t} />
      <ellipse cx="172" cy="134" rx="112" ry="18" fill={t.water} />
      <path d="M100 130 q9 -4 18 0 M160 126 q9 -4 18 0 M214 134 q9 -4 18 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.8" />
    </>
  ),
  quiet_valley: (t) => (
    <>
      <path d="M0 60 Q70 66 128 126 V200 H0 Z M320 54 Q250 62 196 126 V200 H320 Z" fill={t.far} />
      <path d="M0 84 Q66 88 150 134 V200 H0 Z M320 80 Q256 84 172 134 V200 H320 Z" fill={t.back} />
      <Hills t={t} back="M0 0" front="M0 128 Q80 122 161 129 Q240 122 320 128 V200 H0 Z" />
      <Tree x={36} y={104} s={0.7} t={t} /><Tree x={78} y={118} s={0.6} t={t} i={1} /><Tree x={284} y={102} s={0.7} t={t} i={1} />
    </>
  ),
  sea_cave: (t) => (
    <>
      <rect y="78" width="320" height="60" fill={t.water} />
      <path d="M30 88 q9 -4 18 0 M96 96 q9 -4 18 0 M150 86 q9 -4 18 0 M56 102 q9 -4 18 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.85" />
      <path d="M212 134 L222 76 L250 56 L290 62 L330 50 V150 H212 Z" fill={t.rock} />
      <path d="M250 56 L290 62 L282 134 H262 Z" fill={t.rockShade} opacity="0.5" />
      <path d="M240 130 Q238 98 256 96 Q274 98 272 130 Z" fill="#3c332d" />
      <path d="M0 116 Q90 106 180 118 T320 122 V200 H0 Z" fill={t.snow ? '#f6fafd' : '#f0dcab'} />
      <rect y="166" width="320" height="34" fill={t.snow ? '#fff' : '#e6cd95'} />
    </>
  ),
  highland_woods: (t) => (
    <>
      <Peaks t={t} d="M-10 110 L70 62 L140 100 L230 56 L330 108 Z" caps={[[70, 62], [230, 56]]} />
      <Hills t={t} back="M0 100 Q90 92 170 96 Q250 90 320 98 V200 H0 Z" front="M0 134 Q90 124 180 134 T320 130 V200 H0 Z" />
      {[[22, 112, 0.9], [50, 122, 1.1], [86, 110, 0.7], [140, 106, 0.6], [216, 108, 0.7], [250, 118, 1], [296, 116, 1.1]].map(([x, y, s]) => <Pine key={x} x={x!} y={y!} s={s!} t={t} />)}
    </>
  ),
  wetland: (t) => (
    <>
      <Hills t={t} {...FLAT} />
      {[[60, 126, 40], [150, 142, 34], [236, 124, 44], [300, 144, 30]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r! * 0.18} fill={t.water} />)}
      <Reed x={26} y={130} t={t} /><Reed x={92} y={128} t={t} /><Reed x={196} y={126} t={t} /><Reed x={274} y={130} t={t} />
      <Tree x={128} y={106} s={0.5} t={t} />
    </>
  ),
  red_rocks: (t) => (
    <>
      <path d="M14 126 L22 72 H66 L78 126 Z M112 122 L120 88 H146 L152 122 Z M222 126 L232 62 H286 L300 126 Z" fill="#c9694a" />
      <path d="M52 72 H66 L78 126 H58 Z M138 88 H146 L152 122 H142 Z M268 62 H286 L300 126 H276 Z" fill="#a5513a" />
      <path d="M18 98 H72 M227 92 H293" stroke="#e08a64" stroke-width="4" opacity="0.7" />
      {t.snow ? <path d="M22 72 H66 L62 78 H26 Z M120 88 H146 L143 93 H123 Z M232 62 H286 L281 69 H237 Z" fill="#fff" /> : null}
      <path d="M0 122 Q90 112 170 120 T320 118 V200 H0 Z" fill={t.snow ? '#f1ece8' : '#e3a878'} />
      <path d="M0 142 Q90 132 180 142 T320 138 V200 H0 Z" fill={t.snow ? '#f8f5f2' : '#d6935f'} />
      <rect y="166" width="320" height="34" fill={t.snow ? '#fff' : '#c9834f'} />
      <Tuft x={94} y={134} t={t} /><Tuft x={196} y={130} t={t} />
    </>
  ),
  nut_hill: (t) => (
    <>
      <Hills t={t} back="M-20 140 Q150 24 340 140 V200 H-20 Z" />
      {[[62, 112, 0.8], [106, 92, 0.75], [158, 84, 0.85], [212, 94, 0.75], [258, 112, 0.85]].map(([x, y, s], i) => <Tree key={x} x={x!} y={y!} s={s!} t={t} i={i} fruit />)}
    </>
  ),
  frozen_plain: (t) => (
    <>
      <path d="M-6 114 L14 78 L40 84 L58 66 L96 92 L112 114 Z M206 112 L226 82 L252 88 L274 64 L306 84 L330 112 Z" fill="#cfe6f2" />
      <path d="M58 66 L96 92 L112 114 H70 Z M274 64 L306 84 L330 112 H288 Z" fill="#a9cfe3" />
      <path d={FLAT.back} fill={t.snow ? '#eef4fa' : '#d8e6df'} />
      <path d={FLAT.front} fill={t.snow ? '#f8fbfd' : '#e6efe9'} />
      <rect y="166" width="320" height="34" fill="#f7fafb" />
      <ellipse cx="150" cy="126" rx="46" ry="6" fill="#bfe0ef" />
      {t.snow ? null : <><Tuft x={40} y={130} t={t} /><Tuft x={214} y={128} t={t} /><Tuft x={280} y={134} t={t} /></>}
    </>
  ),
};

function Sky({ season, t }: { season: string; t: Tone }) {
  if (season.endsWith('night')) {
    return (
      <g>
        <rect width="320" height="200" fill={t.sky} />
        <circle cx="250" cy="62" r="14" fill="#fff3c9" /><circle cx="250" cy="62" r="22" fill="#fff3c9" opacity="0.15" />
        <g fill="#fff">{[[22, 60], [58, 74], [96, 54], [128, 78], [160, 58], [196, 70], [220, 52], [292, 84], [304, 56], [40, 90]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.6 : 1} />)}</g>
      </g>
    );
  }
  return (
    <g>
      <rect width="320" height="200" fill={t.sky} />
      {season === 'summer' ? <g fill="#ffe27a"><circle cx="196" cy="58" r="17" /><circle cx="196" cy="58" r="23" opacity="0.3" /></g> : null}
      {season === 'autumn' ? <circle cx="106" cy="62" r="15" fill="#fbc77a" /> : null}
      <g fill="#fff" opacity="0.85"><ellipse cx="64" cy="58" rx="24" ry="7" /><ellipse cx="82" cy="53" rx="15" ry="7" /><ellipse cx="240" cy="54" rx="22" ry="6" /></g>
    </g>
  );
}

export function BgLand(props: SvgProps) {
  const [season = 'spring', land = 'riverside_forest'] = (props.variant ?? '').split(':');
  const t = TONES[season] ?? TONES.spring!;
  return (
    <Svg props={props} viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice">
      <Sky season={season} t={t} />
      {(LANDS[land] ?? LANDS.riverside_forest!)(t)}
      {/* 季節によらない色を使う土地は、夜の色をかぶせる */}
      {season.endsWith('night') && ['sea_cave', 'red_rocks', 'frozen_plain'].includes(land) ? <rect width="320" height="200" fill="#1c2657" opacity="0.45" /> : null}
      {t.snow ? <g fill="#fff">{[[20, 60], [60, 90], [110, 56], [150, 90], [190, 70], [225, 100], [270, 62], [300, 90], [40, 120], [95, 140], [175, 120]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 2.6 : 1.8} />)}</g> : null}
    </Svg>
  );
}
