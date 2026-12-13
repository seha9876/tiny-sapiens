import { Svg, palette as p, type SvgProps } from './base';

function Face({ cx, cy, injured }: { cx: number; cy: number; injured: boolean }) {
  return (
    <g>
      {injured ? (
        <g stroke={p.ink} stroke-width="1.6" stroke-linecap="round" fill="none">
          <path d={`M${cx - 6.5} ${cy - 1.5} l3 1.5 l-3 1.5`} />
          <path d={`M${cx + 6.5} ${cy - 1.5} l-3 1.5 l3 1.5`} />
          <path d={`M${cx - 3} ${cy + 5.5} q3 -2.5 6 0`} />
        </g>
      ) : (
        <g>
          <circle cx={cx - 5} cy={cy} r="1.8" fill={p.ink} />
          <circle cx={cx + 5} cy={cy} r="1.8" fill={p.ink} />
          <path
            d={`M${cx - 3} ${cy + 4} q3 3 6 0`}
            stroke={p.ink}
            stroke-width="1.5"
            stroke-linecap="round"
            fill="none"
          />
        </g>
      )}
      <circle cx={cx - 8} cy={cy + 3.5} r="2.2" fill={p.cheek} opacity="0.55" />
      <circle cx={cx + 8} cy={cy + 3.5} r="2.2" fill={p.cheek} opacity="0.55" />
    </g>
  );
}

function Bandage({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g transform={`rotate(-14 ${cx} ${cy})`}>
      <rect x={cx - r} y={cy - 3} width={r * 2} height="6" rx="2.5" fill="#fbf3e2" stroke="#d8c8a8" stroke-width="0.8" />
      <path d={`M${cx - 2} ${cy - 2} v4 M${cx + 2} ${cy - 2} v4`} stroke="#d77a6a" stroke-width="1.2" />
    </g>
  );
}

function Feet({ y }: { y: number }) {
  return (
    <g fill={p.skinShade}>
      <ellipse cx="25" cy={y} rx="5" ry="3" />
      <ellipse cx="39" cy={y} rx="5" ry="3" />
    </g>
  );
}

export function MemberAdult(props: SvgProps) {
  const injured = props.variant === 'injured';
  return (
    <Svg props={props} viewBox="0 0 64 64">
      <ellipse cx="32" cy="61" rx="17" ry="2.6" fill="#000" opacity="0.1" />
      <Feet y={59} />
      <ellipse cx="16.5" cy="46" rx="4" ry="6.5" fill={p.skin} transform="rotate(10 16.5 46)" />
      <ellipse cx="47.5" cy="46" rx="4" ry="6.5" fill={p.skin} transform="rotate(-10 47.5 46)" />
      <path
        d="M19 57 Q16 41 25 38 H39 Q48 41 45 57 L41 53 L36.5 57 L32 53 L27.5 57 L23 53 Z"
        fill={p.fur}
      />
      <path d="M25 38 L39 52" stroke={p.furDark} stroke-width="3" stroke-linecap="round" />
      <circle cx="29" cy="48" r="1.4" fill={p.furDark} />
      <circle cx="36" cy="46" r="1.2" fill={p.furDark} />
      <circle cx="32" cy="27" r="12" fill={p.skin} />
      <path d="M19.5 26 Q19 11.5 32 11.5 Q45 11.5 44.5 26 Q39 18 32 19.5 Q25 18 19.5 26 Z" fill={p.hair} />
      <circle cx="32" cy="10.5" r="3" fill={p.hair} />
      <Face cx={32} cy={28} injured={injured} />
      {injured ? <Bandage cx={32} cy={19.5} r={11} /> : null}
    </Svg>
  );
}

export function MemberChild(props: SvgProps) {
  const injured = props.variant === 'injured';
  return (
    <Svg props={props} viewBox="0 0 64 64">
      <ellipse cx="32" cy="61" rx="13" ry="2.4" fill="#000" opacity="0.1" />
      <g fill={p.skinShade}>
        <ellipse cx="27" cy="59" rx="4.2" ry="2.8" />
        <ellipse cx="37" cy="59" rx="4.2" ry="2.8" />
      </g>
      <ellipse cx="20.5" cy="49" rx="3.3" ry="5" fill={p.skin} transform="rotate(14 20.5 49)" />
      <ellipse cx="43.5" cy="49" rx="3.3" ry="5" fill={p.skin} transform="rotate(-14 43.5 49)" />
      <path
        d="M22 57 Q20 45 27 43 H37 Q44 45 42 57 L38.5 54 L35 57 L32 54 L29 57 L25.5 54 Z"
        fill={p.furLight}
      />
      <circle cx="30" cy="50" r="1.2" fill={p.fur} />
      <circle cx="35.5" cy="49" r="1.1" fill={p.fur} />
      <circle cx="32" cy="30" r="14" fill={p.skin} />
      <path d="M18.5 28 Q19 14 32 14 Q45 14 45.5 28 Q40 22 32 23 Q24 22 18.5 28 Z" fill="#7a4e2c" />
      <path d="M32 14 Q30 7 36 6 Q34 10 36 13" fill="#7a4e2c" />
      <Face cx={32} cy={32} injured={injured} />
      {injured ? <Bandage cx={32} cy={22.5} r={12.5} /> : null}
    </Svg>
  );
}

export function MemberElder(props: SvgProps) {
  const injured = props.variant === 'injured';
  return (
    <Svg props={props} viewBox="0 0 64 64">
      <ellipse cx="30" cy="61" rx="17" ry="2.6" fill="#000" opacity="0.1" />
      <Feet y={59} />
      {/* 杖 */}
      <path d="M51 34 L53 60" stroke={p.wood} stroke-width="3" stroke-linecap="round" />
      <circle cx="50.5" cy="33.5" r="2.4" fill={p.wood} />
      <ellipse cx="14.5" cy="47" rx="3.8" ry="6" fill={p.skin} transform="rotate(8 14.5 47)" />
      <ellipse cx="48" cy="44" rx="3.8" ry="5.5" fill={p.skin} />
      <path
        d="M17 57 Q14 42 23 40 H38 Q47 42 44 57 L40 53 L35.5 57 L31 53 L26.5 57 L22 53 Z"
        fill="#8d6e55"
      />
      <path d="M23 40 L38 53" stroke="#6e523d" stroke-width="3" stroke-linecap="round" />
      <circle cx="30" cy="30" r="11.5" fill={p.skin} />
      {/* 白髪 */}
      <path d="M18.5 30 Q17 16 30 15.5 Q43 16 41.5 30 Q39 22 30 22.5 Q21 22 18.5 30 Z" fill="#f1ece2" />
      <circle cx="17.5" cy="31" r="3.6" fill="#f1ece2" />
      <circle cx="42.5" cy="31" r="3.6" fill="#f1ece2" />
      {/* ひげ */}
      <path d="M21 35 Q22 47 30 48 Q38 47 39 35 Q34 40 30 39 Q26 40 21 35 Z" fill="#f1ece2" />
      <path d="M24.5 25 q2.5 -2 5 0 M31 25 q2.5 -2 5 0" stroke="#d9d3c6" stroke-width="1.6" fill="none" stroke-linecap="round" />
      {injured ? (
        <g stroke={p.ink} stroke-width="1.6" stroke-linecap="round" fill="none">
          <path d="M22.5 29.5 l3 1.5 l-3 1.5" />
          <path d="M37.5 29.5 l-3 1.5 l3 1.5" />
        </g>
      ) : (
        <g fill={p.ink}>
          <circle cx="25" cy="30.5" r="1.6" />
          <circle cx="35" cy="30.5" r="1.6" />
        </g>
      )}
      <circle cx="22.5" cy="34" r="2" fill={p.cheek} opacity="0.5" />
      <circle cx="37.5" cy="34" r="2" fill={p.cheek} opacity="0.5" />
      {injured ? <Bandage cx={30} cy={20.5} r={10.5} /> : null}
    </Svg>
  );
}
