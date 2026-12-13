import { Svg, palette as p, type SvgProps } from './base';

export function AnimalMammoth(props: SvgProps) {
  return (
    <Svg props={props} viewBox="0 0 96 72">
      <ellipse cx="48" cy="67" rx="34" ry="3.5" fill="#000" opacity="0.1" />
      {/* 奥の足 */}
      <rect x="30" y="46" width="10" height="20" rx="5" fill="#7a4f2a" />
      <rect x="60" y="46" width="10" height="20" rx="5" fill="#7a4f2a" />
      {/* 体 */}
      <ellipse cx="52" cy="38" rx="32" ry="22" fill="#9a6a3a" />
      <path d="M26 44 q4 6 2 12 M36 50 q3 5 1 10 M50 52 q3 5 1 11 M64 50 q3 5 1 10" stroke="#7a4f2a" stroke-width="2.4" stroke-linecap="round" fill="none" />
      {/* 手前の足 */}
      <rect x="22" y="48" width="11" height="18" rx="5.5" fill="#a97b49" />
      <rect x="66" y="48" width="11" height="18" rx="5.5" fill="#a97b49" />
      {/* 頭のこぶ */}
      <circle cx="32" cy="26" r="14" fill="#a97b49" />
      <path d="M22 16 Q32 8 42 16" stroke="#7a4f2a" stroke-width="3" fill="none" stroke-linecap="round" />
      {/* 耳 */}
      <ellipse cx="42" cy="32" rx="6" ry="8" fill="#c9966a" />
      {/* 鼻 */}
      <path d="M20 32 Q10 38 12 52 Q14 58 18 55 Q16 46 24 40 Z" fill="#a97b49" />
      {/* 牙 */}
      <path d="M22 40 Q8 44 8 58 Q8 62 12 60 Q12 52 24 46 Z" fill="#fbf3e2" stroke="#e1d3b5" stroke-width="1" />
      <circle cx="28" cy="27" r="2" fill={p.ink} />
      {/* しっぽ */}
      <path d="M83 36 q6 4 4 12" stroke="#7a4f2a" stroke-width="3" fill="none" stroke-linecap="round" />
    </Svg>
  );
}

export function AnimalWolf(props: SvgProps) {
  return (
    <Svg props={props} viewBox="0 0 80 64">
      <ellipse cx="40" cy="60" rx="26" ry="3" fill="#000" opacity="0.1" />
      {/* しっぽ */}
      <path d="M60 34 Q78 28 74 12 Q70 24 58 26 Z" fill="#8f979e" />
      {/* 体 */}
      <ellipse cx="44" cy="38" rx="22" ry="14" fill="#9aa2a9" />
      <rect x="28" y="42" width="7" height="16" rx="3.5" fill="#808890" />
      <rect x="52" y="42" width="7" height="16" rx="3.5" fill="#808890" />
      <rect x="35" y="44" width="7" height="15" rx="3.5" fill="#aab2b9" />
      <rect x="59" y="44" width="7" height="15" rx="3.5" fill="#aab2b9" />
      {/* 頭 */}
      <circle cx="22" cy="26" r="13" fill="#aab2b9" />
      <path d="M12 16 L11 4 L21 12 Z" fill="#8f979e" />
      <path d="M30 14 L34 3 L38 17 Z" fill="#8f979e" />
      <path d="M14 29 Q8 36 15 39 Q24 40 28 34 Z" fill="#e9edf0" />
      <ellipse cx="11" cy="30" rx="3" ry="2.4" fill={p.ink} />
      <circle cx="19" cy="23" r="2" fill={p.ink} />
      <circle cx="19.6" cy="22.4" r="0.7" fill="#fff" />
    </Svg>
  );
}
