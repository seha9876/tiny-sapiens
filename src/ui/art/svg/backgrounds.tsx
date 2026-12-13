import { Svg, type SvgProps } from './base';

const VB = '0 0 320 200';
const PAR = 'xMidYMid slice';

function Tree({ x, y, s = 1, crown, trunk = '#8b6239' }: { x: number; y: number; s?: number; crown: string; trunk?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-3" y="-8" width="6" height="22" rx="3" fill={trunk} />
      <circle cx="0" cy="-18" r="14" fill={crown} />
      <circle cx="-9" cy="-10" r="9" fill={crown} />
      <circle cx="9" cy="-10" r="9" fill={crown} />
    </g>
  );
}

function Pine({ x, y, s = 1, snow = false }: { x: number; y: number; s?: number; snow?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-3" y="4" width="6" height="12" rx="2" fill="#7b5632" />
      <path d="M0 -34 L16 -8 H-16 Z" fill="#4f7d5b" />
      <path d="M0 -22 L20 6 H-20 Z" fill="#5d8f69" />
      {snow ? (
        <g fill="#f7fbff">
          <path d="M0 -34 L7 -23 Q0 -19 -7 -23 Z" />
          <path d="M0 -22 L11 -8 Q0 -3 -11 -8 Z" />
        </g>
      ) : null}
    </g>
  );
}

export function BgSpring(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB} preserveAspectRatio={PAR}>
      <rect width="320" height="200" fill="#d4ecf3" />
      <ellipse cx="60" cy="40" rx="30" ry="10" fill="#fff" opacity="0.9" />
      <ellipse cx="82" cy="34" rx="20" ry="9" fill="#fff" opacity="0.9" />
      <ellipse cx="250" cy="55" rx="28" ry="9" fill="#fff" opacity="0.8" />
      <path d="M0 120 Q60 80 130 112 Q200 70 320 110 V200 H0 Z" fill="#b5dca0" />
      <path d="M0 140 Q90 118 180 140 T320 134 V200 H0 Z" fill="#9ccc82" />
      <rect y="165" width="320" height="35" fill="#8bbf73" />
      <Tree x={48} y={125} s={0.9} crown="#8fcf7a" />
      <Tree x={275} y={120} s={0.8} crown="#7fc46d" />
      <g>
        {[
          [40, 170, '#f7a8c4'], [90, 182, '#fff3a0'], [140, 172, '#f7a8c4'], [200, 184, '#fff3a0'],
          [250, 172, '#f7a8c4'], [290, 186, '#fff3a0'], [20, 188, '#fff3a0'], [170, 190, '#f7a8c4'],
        ].map(([x, y, c], i) => (
          <circle key={i} cx={x as number} cy={y as number} r="3" fill={c as string} />
        ))}
      </g>
    </Svg>
  );
}

export function BgSummer(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB} preserveAspectRatio={PAR}>
      <rect width="320" height="200" fill="#bfe6f6" />
      <circle cx="262" cy="46" r="26" fill="#ffe27a" />
      <circle cx="262" cy="46" r="34" fill="#ffe27a" opacity="0.3" />
      <ellipse cx="70" cy="50" rx="30" ry="9" fill="#fff" opacity="0.9" />
      <path d="M0 118 Q80 84 160 112 Q240 80 320 108 V200 H0 Z" fill="#a8d57c" />
      <path d="M0 142 Q100 120 200 142 T320 138 V200 H0 Z" fill="#8cc563" />
      <rect y="168" width="320" height="32" fill="#7fb858" />
      <Tree x={40} y={128} s={1} crown="#6fb35a" />
      <Tree x={150} y={122} s={0.7} crown="#7cc065" />
      <Tree x={285} y={126} s={0.9} crown="#6fb35a" />
      <g fill="#f7d24a">
        {[30, 100, 170, 230, 300].map((x, i) => (
          <circle key={i} cx={x} cy={178 + (i % 2) * 8} r="3" />
        ))}
      </g>
    </Svg>
  );
}

export function BgAutumn(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB} preserveAspectRatio={PAR}>
      <rect width="320" height="200" fill="#f7dfb8" />
      <circle cx="70" cy="52" r="22" fill="#fbc77a" />
      <ellipse cx="240" cy="44" rx="34" ry="9" fill="#fff4de" opacity="0.9" />
      <path d="M0 120 Q70 86 140 114 Q220 78 320 112 V200 H0 Z" fill="#e0b46a" />
      <path d="M0 144 Q100 124 200 144 T320 140 V200 H0 Z" fill="#d49a52" />
      <rect y="168" width="320" height="32" fill="#c68a46" />
      <Tree x={44} y={128} s={1} crown="#e2793f" />
      <Tree x={140} y={124} s={0.7} crown="#e9a23b" />
      <Tree x={278} y={126} s={0.95} crown="#d8602f" />
      <g>
        {[
          [90, 160, '#e2793f'], [190, 178, '#e9a23b'], [230, 160, '#d8602f'], [20, 184, '#e9a23b'],
          [120, 190, '#d8602f'], [300, 180, '#e2793f'],
        ].map(([x, y, c], i) => (
          <ellipse key={i} cx={x as number} cy={y as number} rx="4.5" ry="2.6" fill={c as string} transform={`rotate(${i * 30} ${x} ${y})`} />
        ))}
      </g>
    </Svg>
  );
}

export function BgWinter(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB} preserveAspectRatio={PAR}>
      <rect width="320" height="200" fill="#dbe7f2" />
      <ellipse cx="240" cy="44" rx="34" ry="10" fill="#f4f8fc" />
      <path d="M0 122 Q70 92 140 118 Q220 84 320 116 V200 H0 Z" fill="#eef4fa" />
      <path d="M0 146 Q100 126 200 146 T320 142 V200 H0 Z" fill="#f6fafd" />
      <rect y="170" width="320" height="30" fill="#ffffff" />
      <Pine x={50} y={128} s={1.1} snow />
      <Pine x={120} y={132} s={0.75} snow />
      <Pine x={282} y={126} s={1} snow />
      <g fill="#fff">
        {[
          [20, 30], [60, 70], [110, 20], [150, 80], [190, 40], [225, 90], [270, 20], [300, 70],
          [40, 110], [95, 150], [175, 130], [250, 150], [305, 140],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 2.6 : 1.8} />
        ))}
      </g>
    </Svg>
  );
}
