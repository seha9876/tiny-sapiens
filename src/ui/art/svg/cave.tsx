import { Svg, palette as p, type SvgProps } from './base';

/** 洞窟の中。variant が危なさ（calm / odd / beast）で、奥のようすが変わる */
export function BgCave(props: SvgProps) {
  return (
    <Svg props={props} viewBox="0 0 360 180" preserveAspectRatio="xMidYMid slice">
      <rect width="360" height="180" fill="#2c211c" />
      <path d="M0 0 H360 V60 Q330 30 300 58 Q270 24 236 50 Q200 18 168 46 Q130 20 100 52 Q60 26 36 60 Q16 44 0 66 Z" fill="#1d1512" />
      {/* 石のつらら */}
      <g fill="#3b2d26">
        <path d="M44 34 L54 34 L49 74 Z M112 24 L124 24 L118 60 Z M206 22 L216 22 L211 54 Z M282 34 L296 34 L289 80 Z" />
      </g>
      {/* 二つの道 */}
      <path d="M58 180 V118 Q58 76 98 76 Q138 76 138 118 V180 Z" fill="#120c0a" />
      <path d="M222 180 V118 Q222 76 262 76 Q302 76 302 118 V180 Z" fill="#120c0a" />
      <path d="M58 180 V118 Q58 76 98 76 Q138 76 138 118 V180" fill="none" stroke="#55433a" stroke-width="7" />
      <path d="M222 180 V118 Q222 76 262 76 Q302 76 302 118 V180" fill="none" stroke="#55433a" stroke-width="7" />
      {/* 壁画 */}
      <g stroke="#b5583a" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8">
        <path d="M164 92 q8 -9 20 -4 l8 -5 M168 92 v9 M182 92 v9 M190 84 l4 -8 M190 84 l7 -5" />
      </g>
      <circle cx="176" cy="116" r="4" fill="#b5583a" opacity="0.8" />
      <path d="M0 180 V156 Q90 140 180 154 Q270 168 360 150 V180 Z" fill="#46362e" />
      {/* たいまつの光 */}
      <circle cx="180" cy="128" r="74" fill="#f3a13c" opacity="0.13" />
      <circle cx="180" cy="128" r="44" fill="#f7c35c" opacity="0.16" />
    </Svg>
  );
}

export function IconCave(props: SvgProps) {
  return (
    <Svg props={props} viewBox="0 0 64 64">
      <path d="M4 56 Q4 30 18 18 Q32 4 46 18 Q60 30 60 56 Z" fill={p.stoneDark} />
      <path d="M10 56 Q11 34 22 24 Q32 14 42 24 Q53 34 54 56 Z" fill={p.stone} />
      <path d="M20 56 V44 Q20 30 32 30 Q44 30 44 44 V56 Z" fill="#2c211c" />
      <path d="M32 40 q5 5 2 9 q-2 3 -5 0 q-3 -4 3 -9 Z" fill="#f3a13c" />
      <path d="M31.5 50 V56" stroke={p.wood} stroke-width="3" />
    </Svg>
  );
}
