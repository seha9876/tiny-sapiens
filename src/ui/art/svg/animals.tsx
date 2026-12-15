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

export function AnimalRabbit(props: SvgProps) {
  return (
    <Svg props={props} viewBox="0 0 64 56">
      <ellipse cx="34" cy="52" rx="24" ry="3" fill="#000" opacity="0.1" />
      {/* しっぽ */}
      <circle cx="54" cy="38" r="5.5" fill="#fffaf0" />
      {/* 体 */}
      <ellipse cx="37" cy="39" rx="18" ry="13" fill="#d8b98a" />
      <ellipse cx="42" cy="49" rx="9" ry="4" fill="#c4a272" />
      <ellipse cx="18" cy="49" rx="5" ry="3.5" fill="#e6cfa6" />
      {/* 耳 */}
      <ellipse cx="17" cy="11" rx="4" ry="11" fill="#c4a272" transform="rotate(-10 17 11)" />
      <ellipse cx="27" cy="11" rx="4" ry="11" fill="#d8b98a" transform="rotate(12 27 11)" />
      <ellipse cx="27" cy="12" rx="2" ry="7.5" fill="#f0b8a6" transform="rotate(12 27 12)" />
      {/* 頭 */}
      <circle cx="20" cy="31" r="11" fill="#e6cfa6" />
      <ellipse cx="12" cy="35" rx="5" ry="4" fill="#fffaf0" />
      <ellipse cx="9" cy="33" rx="1.8" ry="1.4" fill="#e58f86" />
      <circle cx="19" cy="34" r="2" fill="#f0a08a" opacity="0.6" />
      <circle cx="16" cy="28" r="2" fill={p.ink} />
      <circle cx="16.6" cy="27.3" r="0.7" fill="#fff" />
    </Svg>
  );
}

export function AnimalDeer(props: SvgProps) {
  return (
    <Svg props={props} viewBox="0 0 88 80">
      <ellipse cx="50" cy="76" rx="28" ry="3" fill="#000" opacity="0.1" />
      {/* 奥の足 */}
      <rect x="38" y="58" width="6" height="17" rx="3" fill="#6f4a2d" />
      <rect x="66" y="58" width="6" height="17" rx="3" fill="#6f4a2d" />
      {/* 奥の角 */}
      <path d="M32 38 Q32 30 40 24 L36 16 L44 18 L46 8 L52 17 L62 11 L60 23 L72 21 L64 31 Q54 36 46 38 Z" fill="#c9a574" stroke="#a98456" stroke-width="1" stroke-linejoin="round" />
      {/* 体 */}
      <ellipse cx="54" cy="55" rx="23" ry="13" fill="#9a6a3e" />
      <rect x="32" y="60" width="7" height="15" rx="3.5" fill="#85582f" />
      <rect x="62" y="60" width="7" height="15" rx="3.5" fill="#85582f" />
      <path d="M72 50 q8 0 8 8 q-6 -2 -10 -2 Z" fill="#fffaf0" />
      {/* 首と頭 */}
      <path d="M26 46 Q34 38 42 40 L48 54 Q36 56 28 54 Z" fill="#a97b49" />
      <ellipse cx="22" cy="46" rx="10" ry="7.5" fill="#b98a55" />
      <ellipse cx="13" cy="49" rx="4.5" ry="3.5" fill="#e6cfa6" />
      <circle cx="9.5" cy="48.5" r="1.4" fill={p.ink} />
      {/* 手前の角 */}
      <path d="M24 40 Q24 30 32 24 L12 22 L18 16 L8 10 L20 10 L20 3 L30 12 L38 4 L40 16 L52 14 L44 26 Q38 32 34 38 Z" fill="#dcbc8a" stroke="#b8935f" stroke-width="1" stroke-linejoin="round" />
      <ellipse cx="29" cy="42" rx="3" ry="4.5" fill="#c9966a" transform="rotate(30 29 42)" />
      <circle cx="19" cy="44" r="2" fill={p.ink} />
      <circle cx="19.6" cy="43.4" r="0.7" fill="#fff" />
    </Svg>
  );
}

export function AnimalBoar(props: SvgProps) {
  return (
    <Svg props={props} viewBox="0 0 80 60">
      <ellipse cx="42" cy="56" rx="28" ry="3" fill="#000" opacity="0.1" />
      {/* 奥の足 */}
      <rect x="30" y="42" width="8" height="14" rx="4" fill="#3e2a1d" />
      <rect x="58" y="42" width="8" height="14" rx="4" fill="#3e2a1d" />
      {/* 体と背中の毛 */}
      <path d="M26 26 l3 -8 l4 6 l4 -8 l4 6 l4 -8 l4 6 l4 -7 l4 7 l3 -4 l3 8 Z" fill="#3e2a1d" />
      <ellipse cx="48" cy="34" rx="26" ry="16" fill="#5e3f2b" />
      <rect x="22" y="42" width="9" height="14" rx="4.5" fill="#6d4a33" />
      <rect x="52" y="42" width="9" height="14" rx="4.5" fill="#6d4a33" />
      <path d="M72 30 q6 -2 5 -8 q-1 4 -5 4" stroke="#3e2a1d" stroke-width="2.4" fill="none" stroke-linecap="round" />
      {/* 頭 */}
      <circle cx="24" cy="34" r="13" fill="#6d4a33" />
      <path d="M20 22 L24 11 L31 24 Z" fill="#3e2a1d" />
      <ellipse cx="10" cy="38" rx="7" ry="6" fill="#c98f7a" />
      <circle cx="6.5" cy="36.5" r="1.2" fill="#6b3f35" />
      <circle cx="6.5" cy="40.5" r="1.2" fill="#6b3f35" />
      {/* 牙 */}
      <path d="M13 43 Q9 44 9 36 Q13 38 15 42 Z" fill="#fbf3e2" stroke="#e1d3b5" stroke-width="0.8" />
      <circle cx="21" cy="30" r="2" fill="#1f1510" />
      <circle cx="21.6" cy="29.4" r="0.7" fill="#fff" />
    </Svg>
  );
}

export function AnimalRhino(props: SvgProps) {
  return (
    <Svg props={props} viewBox="0 0 96 68">
      <ellipse cx="52" cy="64" rx="34" ry="3.5" fill="#000" opacity="0.1" />
      {/* しっぽ */}
      <path d="M86 36 q6 4 4 12" stroke="#6b3a24" stroke-width="3" fill="none" stroke-linecap="round" />
      {/* 奥の足 */}
      <rect x="34" y="46" width="11" height="17" rx="5" fill="#6b3a24" />
      <rect x="68" y="46" width="11" height="17" rx="5" fill="#6b3a24" />
      {/* 体 */}
      <ellipse cx="56" cy="36" rx="32" ry="20" fill="#9a5a3a" />
      <circle cx="40" cy="22" r="11" fill="#9a5a3a" />
      <path d="M26 46 l3 8 l4 -7 l4 9 l4 -8 l5 8 l4 -8 l5 8 l4 -8 l5 8 l4 -8 l4 7 l3 -6 L84 44 Z" fill="#7d4529" />
      <rect x="26" y="46" width="12" height="17" rx="5.5" fill="#a9684a" />
      <rect x="60" y="46" width="12" height="17" rx="5.5" fill="#a9684a" />
      {/* 頭 */}
      <ellipse cx="21" cy="40" rx="15" ry="11" fill="#a9684a" />
      <ellipse cx="33" cy="30" rx="4.5" ry="6" fill="#7d4529" />
      {/* 角 */}
      <path d="M20 33 Q22 25 28 24 Q28 30 28 36 Z" fill="#d9ccb0" />
      <path d="M6 38 Q2 24 12 15 Q16 26 18 36 Z" fill="#efe4c8" stroke="#d3c4a3" stroke-width="1" />
      <circle cx="15" cy="41" r="2" fill={p.ink} />
      <circle cx="15.6" cy="40.4" r="0.7" fill="#fff" />
    </Svg>
  );
}

export function AnimalBear(props: SvgProps) {
  return (
    <Svg props={props} viewBox="0 0 88 72">
      <ellipse cx="48" cy="68" rx="32" ry="3.5" fill="#000" opacity="0.1" />
      {/* 奥の足 */}
      <rect x="40" y="50" width="13" height="17" rx="6" fill="#3f281b" />
      <rect x="64" y="50" width="13" height="17" rx="6" fill="#3f281b" />
      {/* 体 */}
      <ellipse cx="52" cy="40" rx="30" ry="22" fill="#5a3a28" />
      <circle cx="48" cy="22" r="12" fill="#5a3a28" />
      <circle cx="82" cy="46" r="4" fill="#4a2f20" />
      {/* 手前の足と爪 */}
      <rect x="18" y="50" width="14" height="17" rx="7" fill="#6b4632" />
      <rect x="54" y="52" width="14" height="15" rx="7" fill="#6b4632" />
      <path d="M21 66 v3 M25 66 v3 M29 66 v3" stroke="#fbf3e2" stroke-width="2" stroke-linecap="round" />
      {/* 頭 */}
      <circle cx="15" cy="23" r="5.5" fill="#4a2f20" />
      <circle cx="33" cy="22" r="5.5" fill="#4a2f20" />
      <circle cx="24" cy="34" r="15" fill="#6b4632" />
      <ellipse cx="14" cy="40" rx="9" ry="6.5" fill="#b08968" />
      <ellipse cx="7.5" cy="37.5" rx="3.2" ry="2.4" fill={p.ink} />
      <path d="M12 44 q4 2 8 0" stroke={p.ink} stroke-width="1.4" fill="none" stroke-linecap="round" />
      <path d="M16 26 L25 28" stroke="#3f281b" stroke-width="2" stroke-linecap="round" />
      <circle cx="20" cy="31" r="2.2" fill="#1f1510" />
      <circle cx="20.7" cy="30.3" r="0.8" fill="#fff" />
    </Svg>
  );
}

export function AnimalTiger(props: SvgProps) {
  return (
    <Svg props={props} viewBox="0 0 88 64">
      <ellipse cx="48" cy="60" rx="30" ry="3" fill="#000" opacity="0.1" />
      {/* しっぽ */}
      <path d="M72 34 Q84 34 82 46 Q78 40 70 42 Z" fill="#c9742c" />
      {/* 奥の足 */}
      <rect x="34" y="44" width="8" height="15" rx="4" fill="#b8651f" />
      <rect x="62" y="44" width="8" height="15" rx="4" fill="#b8651f" />
      {/* 体 */}
      <ellipse cx="50" cy="35" rx="28" ry="16" fill="#e0893a" />
      <path d="M40 21 q3 8 0 14 M50 20 q3 9 0 16 M60 21 q3 8 0 15 M70 26 q2 6 0 10" stroke="#8a4a1c" stroke-width="2.6" fill="none" stroke-linecap="round" />
      <rect x="26" y="44" width="9" height="15" rx="4.5" fill="#ee9a4c" />
      <rect x="55" y="44" width="9" height="15" rx="4.5" fill="#ee9a4c" />
      {/* 頭 */}
      <path d="M14 14 L12 4 L22 11 Z" fill="#c9742c" />
      <path d="M30 13 L35 3 L38 17 Z" fill="#c9742c" />
      <circle cx="23" cy="28" r="14" fill="#ee9a4c" />
      <path d="M26 15 l-1 5 M32 18 l-2 4" stroke="#8a4a1c" stroke-width="2" stroke-linecap="round" />
      <ellipse cx="14" cy="34" rx="8" ry="6" fill="#fbe9cc" />
      <ellipse cx="8.5" cy="31.5" rx="2.6" ry="2" fill="#6b3f35" />
      {/* 長い牙 */}
      <path d="M11 35 L9.5 52 L15 37 Z" fill="#fffaf0" stroke="#e1d3b5" stroke-width="0.8" stroke-linejoin="round" />
      <path d="M17 37 L17.5 53 L21 36 Z" fill="#fffaf0" stroke="#e1d3b5" stroke-width="0.8" stroke-linejoin="round" />
      <circle cx="21" cy="25" r="2" fill={p.ink} />
      <circle cx="21.6" cy="24.4" r="0.7" fill="#fff" />
    </Svg>
  );
}

export function AnimalSloth(props: SvgProps) {
  return (
    <Svg props={props} viewBox="0 0 80 84">
      <ellipse cx="46" cy="80" rx="28" ry="3" fill="#000" opacity="0.1" />
      {/* しっぽ */}
      <ellipse cx="68" cy="68" rx="9" ry="6" fill="#6f5d4b" transform="rotate(-20 68 68)" />
      {/* 後ろ足 */}
      <rect x="32" y="66" width="13" height="13" rx="6" fill="#6f5d4b" />
      <rect x="52" y="66" width="13" height="13" rx="6" fill="#7a6652" />
      <path d="M33 79 v-2 M38 79 v-2 M43 79 v-2" stroke="#fbf3e2" stroke-width="2" stroke-linecap="round" />
      {/* 体 */}
      <ellipse cx="48" cy="52" rx="24" ry="26" fill="#8a7560" />
      <path d="M26 56 l-3 6 l6 -2 l-2 6 l6 -4 M60 70 l3 5 l3 -6 M66 46 l5 3 l-1 -6" stroke="#6f5d4b" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      {/* 腕と爪 */}
      <path d="M36 40 Q22 48 16 66" stroke="#7a6652" stroke-width="11" fill="none" stroke-linecap="round" />
      <path d="M10 68 q1 6 3 9 M16 70 q1 6 3 9 M22 68 q1 6 3 8" stroke="#fffaf0" stroke-width="2.6" fill="none" stroke-linecap="round" />
      {/* 頭 */}
      <circle cx="32" cy="22" r="14" fill="#a89580" />
      <circle cx="19" cy="14" r="4" fill="#8a7560" />
      <ellipse cx="27" cy="26" rx="10" ry="8" fill="#dccdb2" />
      <path d="M22 21 q3 2 6 0 M33 20 q3 2 6 0" stroke={p.ink} stroke-width="1.8" fill="none" stroke-linecap="round" />
      <ellipse cx="19" cy="26" rx="3" ry="2.2" fill={p.ink} />
      <path d="M22 31 q4 3 8 0" stroke={p.ink} stroke-width="1.4" fill="none" stroke-linecap="round" />
    </Svg>
  );
}
