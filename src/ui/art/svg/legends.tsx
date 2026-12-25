import { Svg, palette as p, type SvgProps } from './base';

/** 背後のオーラ: 薄い円と放射 */
function Aura({ cx, cy, r, color }: { cx: number; cy: number; r: number; color: string }) {
  return (
    <g fill={color}>
      <circle cx={cx} cy={cy} r={r} opacity="0.2" />
      <circle cx={cx} cy={cy} r={r * 0.72} opacity="0.22" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <path
          d={`M${cx - 3} ${cy - r * 0.8} L${cx} ${cy - r * 1.12} L${cx + 3} ${cy - r * 0.8} Z`}
          transform={`rotate(${a} ${cx} ${cy})`}
          opacity="0.3"
        />
      ))}
    </g>
  );
}

export function LegendWhiteMammoth(props: SvgProps) {
  return (
    <Svg props={props} viewBox="0 0 96 72">
      <Aura cx={48} cy={36} r={32} color="#8fc4ee" />
      <ellipse cx="48" cy="67" rx="36" ry="3.5" fill="#000" opacity="0.12" />
      <rect x="32" y="46" width="11" height="20" rx="5" fill="#9fafbf" />
      <rect x="62" y="46" width="11" height="20" rx="5" fill="#9fafbf" />
      <ellipse cx="54" cy="37" rx="33" ry="23" fill="#c6d3e0" />
      {/* 長い毛の裾 */}
      <path d="M22 44 L26 58 L32 50 L36 62 L43 53 L49 64 L55 53 L61 62 L67 52 L73 60 L78 49 L84 52 L86 38 Z" fill="#a9bbcd" />
      <rect x="24" y="50" width="12" height="17" rx="5.5" fill="#e6ecf2" />
      <rect x="68" y="50" width="12" height="17" rx="5.5" fill="#e6ecf2" />
      <path d="M85 34 q8 5 5 16" stroke="#9fafbf" stroke-width="3.4" fill="none" stroke-linecap="round" />
      {/* 頭とたてがみ */}
      <circle cx="33" cy="24" r="15" fill="#eef2f6" />
      <path d="M22 16 Q19 7 28 10 Q30 3 36 9 Q45 5 45 17 Z" fill="#fffaf0" />
      <ellipse cx="44" cy="31" rx="6.5" ry="9" fill="#bccad8" />
      <path d="M21 30 Q10 38 13 54 Q15 61 20 57 Q16 47 27 39 Z" fill="#eef2f6" />
      {/* 大きく曲がった牙 */}
      <path d="M31 38 Q33 62 14 62 Q0 60 4 42 Q8 56 17 54 Q25 51 24 38 Z" fill="#f6e7bd" stroke="#cdb67e" stroke-width="1" stroke-linejoin="round" />
      <path d="M22 37 Q22 46 15 47 Q8 46 9 37 Q12 43 16 41 Q17 39 17 34 Z" fill="#e8d6a8" />
      <path d="M23 21 l9 2" stroke="#8ea0b4" stroke-width="2" stroke-linecap="round" />
      <circle cx="28" cy="27" r="2.4" fill="#2f6ea8" />
      <circle cx="28.7" cy="26.2" r="0.9" fill="#fff" />
    </Svg>
  );
}

export function LegendOneEyeTiger(props: SvgProps) {
  return (
    <Svg props={props} viewBox="0 0 88 64">
      <Aura cx={44} cy={31} r={28} color="#e0542f" />
      <ellipse cx="46" cy="60" rx="34" ry="3" fill="#000" opacity="0.12" />
      <path d="M72 34 Q88 32 84 12 Q80 26 70 26 Z" fill="#9c4a1c" />
      <rect x="36" y="44" width="10" height="16" rx="5" fill="#97461a" />
      <rect x="66" y="44" width="10" height="16" rx="5" fill="#97461a" />
      <ellipse cx="52" cy="34" rx="30" ry="18" fill="#c2621f" />
      <path d="M44 17 q4 9 0 17 M54 16 q4 10 0 19 M64 17 q4 9 0 18 M74 23 q3 7 0 13" stroke="#4d2410" stroke-width="3.4" fill="none" stroke-linecap="round" />
      <rect x="28" y="44" width="12" height="16" rx="6" fill="#d9772c" />
      <rect x="58" y="44" width="12" height="16" rx="6" fill="#d9772c" />
      <path d="M30 59 v2 M34 59 v2 M38 59 v2 M60 59 v2 M64 59 v2 M68 59 v2" stroke="#fffaf0" stroke-width="1.8" stroke-linecap="round" />
      {/* たてがみ */}
      <path d="M22 9 L31 12 L40 10 L39 19 L47 24 L39 29 L44 37 L35 38 L36 47 L27 43 L12 44 L6 30 L9 16 Z" fill="#7a3414" />
      <path d="M11 14 L8 2 L21 9 Z" fill="#9c4a1c" />
      <path d="M31 11 L39 2 L40 17 Z" fill="#9c4a1c" />
      <circle cx="23" cy="27" r="16" fill="#d9772c" />
      <path d="M20 12 l2 7 l2 -7" stroke="#4d2410" stroke-width="2.2" fill="none" stroke-linecap="round" />
      <ellipse cx="14" cy="35" rx="9" ry="6.5" fill="#fbe9cc" />
      <ellipse cx="8" cy="32" rx="3" ry="2.2" fill="#4d2410" />
      <path d="M10 37 L7 56 L15 39 Z M19 39 L18 58 L24 37 Z" fill="#fffaf0" stroke="#d3c4a3" stroke-width="0.8" stroke-linejoin="round" />
      {/* 手前の眼は鋭く、奥の眼は傷で閉じている */}
      <path d="M11 22 L18 25 M26 22 L34 20" stroke="#4d2410" stroke-width="2.2" stroke-linecap="round" />
      <circle cx="15" cy="27" r="2.6" fill="#ffd95a" />
      <circle cx="15" cy="27" r="1.1" fill={p.ink} />
      <path d="M25 27 q4 2.5 8 0" stroke="#4d2410" stroke-width="2" fill="none" stroke-linecap="round" />
      <path d="M32 17 L26 36" stroke="#f7c9b0" stroke-width="2.6" stroke-linecap="round" />
    </Svg>
  );
}

export function LegendMountainBear(props: SvgProps) {
  return (
    <Svg props={props} viewBox="0 0 88 72">
      <Aura cx={46} cy={36} r={32} color="#7fb069" />
      <ellipse cx="46" cy="68" rx="38" ry="3.5" fill="#000" opacity="0.12" />
      <rect x="40" y="50" width="14" height="17" rx="6" fill="#33241c" />
      <rect x="68" y="50" width="14" height="17" rx="6" fill="#33241c" />
      {/* 山のように盛り上がった体 */}
      <path d="M22 44 Q24 16 48 13 Q66 8 75 24 Q88 36 84 52 Q78 64 56 62 Q30 64 22 44 Z" fill="#54403a" />
      {/* 背の岩と苔 */}
      <path d="M34 22 L46 10 L56 16 L62 9 L74 22 L82 34 Q76 30 72 34 Q68 27 62 30 Q58 23 51 27 Q44 21 34 22 Z" fill={p.leafDark} />
      <path d="M42 17 Q47 12 53 17 Q48 19 42 17 Z M62 17 Q68 17 72 23 Q66 23 62 17 Z" fill={p.leaf} />
      {/* 小さな木 */}
      <path d="M48 15 V6 M66 17 V9" stroke={p.wood} stroke-width="2.4" stroke-linecap="round" />
      <path d="M41 10 L48 0 L55 10 Z" fill="#4c7a3e" />
      <circle cx="66" cy="8" r="6" fill={p.leaf} />
      <circle cx="71" cy="11" r="4" fill={p.leafDark} />
      <rect x="16" y="50" width="16" height="17" rx="7" fill="#6a5046" />
      <rect x="55" y="50" width="16" height="17" rx="7" fill="#6a5046" />
      <path d="M19 65 v4 M24 66 v4 M29 65 v4 M59 65 v4 M64 66 v4" stroke="#fbf3e2" stroke-width="2.2" stroke-linecap="round" />
      {/* 頭 */}
      <circle cx="14" cy="24" r="6" fill="#4a362e" />
      <circle cx="34" cy="23" r="6" fill="#4a362e" />
      <circle cx="24" cy="37" r="16" fill="#6a5046" />
      <path d="M15 24 Q24 18 33 24 Q28 26 24 25 Q20 27 15 24 Z" fill={p.leafDark} />
      <ellipse cx="14" cy="43" rx="9.5" ry="7" fill="#b39a86" />
      <ellipse cx="7.5" cy="40.5" rx="3.4" ry="2.5" fill={p.ink} />
      <path d="M11 47 q4 2 9 0" stroke={p.ink} stroke-width="1.4" fill="none" stroke-linecap="round" />
      <path d="M14 30 L22 33 M32 32 L27 34" stroke="#33241c" stroke-width="2.4" stroke-linecap="round" />
      <circle cx="19" cy="35" r="2.3" fill="#ffd95a" />
      <circle cx="19" cy="35" r="1" fill={p.ink} />
    </Svg>
  );
}

export function LegendGreatAntler(props: SvgProps) {
  return (
    <Svg props={props} viewBox="0 0 88 80">
      <Aura cx={44} cy={32} r={30} color="#ffd95a" />
      <ellipse cx="52" cy="76" rx="30" ry="3" fill="#000" opacity="0.12" />
      <rect x="40" y="58" width="6.5" height="17" rx="3" fill="#5f3d25" />
      <rect x="68" y="58" width="6.5" height="17" rx="3" fill="#5f3d25" />
      {/* 奥の角 */}
      <path d="M34 40 Q36 30 46 26 L44 14 L52 20 L58 6 L62 19 L74 8 L73 22 L87 17 L80 30 L87 34 Q70 42 46 40 Z" fill="#d9b262" stroke="#b08a3f" stroke-width="1" stroke-linejoin="round" />
      <ellipse cx="56" cy="55" rx="24" ry="14" fill="#8a5a36" />
      <rect x="33" y="60" width="8" height="15" rx="4" fill="#76492a" />
      <rect x="63" y="60" width="8" height="15" rx="4" fill="#76492a" />
      <path d="M75 49 q9 0 8 10 q-6 -3 -11 -2 Z" fill="#fffaf0" />
      <path d="M26 46 Q34 36 43 39 L51 55 Q38 58 28 56 Z" fill="#9a6a3e" />
      {/* 胸の白いたてがみ */}
      <path d="M31 53 L34 64 L38 58 L42 65 L45 57 L50 59 L47 48 Z" fill="#f4e6c6" />
      <ellipse cx="22" cy="47" rx="11" ry="8" fill="#a97b49" />
      <ellipse cx="13" cy="50" rx="5" ry="4" fill="#f4e6c6" />
      <circle cx="9" cy="49.5" r="1.6" fill={p.ink} />
      {/* 手前の大角 */}
      <path d="M25 41 Q26 31 33 26 Q18 30 6 26 L11 21 L1 14 L12 14 L8 3 L19 11 L22 1 L28 12 L38 3 L37 15 L50 11 L45 23 L54 25 Q44 32 35 39 Z" fill="#f4d37c" stroke="#c99b3d" stroke-width="1.2" stroke-linejoin="round" />
      <path d="M31 35 Q33 24 24 18 M33 27 Q20 24 13 21" stroke="#fff6c4" stroke-width="1.6" fill="none" stroke-linecap="round" />
      {/* 葉と光の玉 */}
      <g fill={p.leaf}>
        <path d="M12 14 Q18 17 17 23 Q11 21 12 14 Z" />
        <path d="M37 15 Q45 14 46 20 Q39 22 37 15 Z" />
        <path d="M74 22 Q68 27 71 32 Q77 29 74 22 Z" />
      </g>
      <g fill="#fffaf0">
        <circle cx="8" cy="3" r="2.6" />
        <circle cx="22" cy="2.5" r="2.4" />
        <circle cx="38" cy="3.5" r="2.6" />
        <circle cx="58" cy="6" r="2.2" />
        <circle cx="86" cy="17" r="2" />
      </g>
      <ellipse cx="30" cy="43" rx="3" ry="4.8" fill="#c9966a" transform="rotate(35 30 43)" />
      <circle cx="19" cy="45" r="2.2" fill={p.ink} />
      <circle cx="19.6" cy="44.3" r="0.8" fill="#fff" />
    </Svg>
  );
}

export function LegendMistWolf(props: SvgProps) {
  return (
    <Svg props={props} viewBox="0 0 88 72">
      <Aura cx={44} cy={36} r={31} color="#a98fe0" />
      <ellipse cx="46" cy="68" rx="32" ry="3" fill="#000" opacity="0.12" />
      {/* 霧のように流れるしっぽ */}
      <path d="M62 42 Q86 40 84 12 Q80 20 74 18 Q78 26 70 26 Q72 32 60 32 Z" fill="#d9d2ee" />
      <path d="M66 38 Q80 34 80 22" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.8" />
      <rect x="36" y="48" width="9" height="19" rx="4" fill="#6f6890" />
      <rect x="62" y="48" width="9" height="19" rx="4" fill="#6f6890" />
      <ellipse cx="51" cy="42" rx="25" ry="15" fill="#8d86b0" />
      <path d="M30 30 L42 27 L50 31 L58 28 L64 34 L74 38 Q60 38 52 36 Q40 40 30 38 Z" fill="#c4bce0" />
      <rect x="28" y="49" width="9" height="18" rx="4" fill="#a49dc6" />
      <rect x="54" y="49" width="9" height="18" rx="4" fill="#a49dc6" />
      {/* 胸の長い毛 */}
      <path d="M18 38 L20 54 L26 48 L30 59 L35 49 L42 53 L42 34 Z" fill="#e9e4f6" />
      <path d="M12 20 L8 1 L22 12 Z" fill="#8d86b0" />
      <path d="M29 12 L39 1 L38 20 Z" fill="#8d86b0" />
      <path d="M12 16 L11 7 L18 13 Z M32 13 L37 6 L36 16 Z" fill="#e9b9cc" />
      <circle cx="24" cy="26" r="15" fill="#a49dc6" />
      <path d="M12 28 Q3 36 11 41 Q22 43 29 35 Q22 28 12 28 Z" fill="#f3effb" />
      <ellipse cx="7.5" cy="33" rx="3.2" ry="2.5" fill={p.ink} />
      <path d="M10 38 l2 4 l2 -3.5 M18 39 l2 4 l2 -4.5" fill="#fffaf0" stroke="#8d86b0" stroke-width="0.8" stroke-linejoin="round" />
      {/* 額の三日月 */}
      <path d="M25 12 q-6 3 -2 9 q-1 -5 5 -6 q0 -2 -3 -3 Z" fill="#ffe9a0" />
      <path d="M12 21 L19 24 M36 22 L28 24" stroke="#4b456b" stroke-width="2.2" stroke-linecap="round" />
      <circle cx="17" cy="27" r="2.4" fill="#ffd95a" />
      <circle cx="30" cy="27" r="2.4" fill="#ffd95a" />
      <circle cx="17" cy="27" r="1" fill={p.ink} />
      <circle cx="30" cy="27" r="1" fill={p.ink} />
      {/* 足もとの霧 */}
      <g fill="#fff" opacity="0.65">
        <ellipse cx="22" cy="65" rx="16" ry="4" />
        <ellipse cx="50" cy="67" rx="20" ry="3.5" />
        <ellipse cx="74" cy="64" rx="12" ry="3.5" />
      </g>
    </Svg>
  );
}

export function LegendStoneBack(props: SvgProps) {
  return (
    <Svg props={props} viewBox="0 0 96 76">
      <Aura cx={50} cy={38} r={33} color="#d98a4f" />
      <ellipse cx="52" cy="71" rx="37" ry="3.5" fill="#000" opacity="0.12" />
      <rect x="38" y="52" width="13" height="18" rx="5" fill="#4f4a48" />
      <rect x="72" y="52" width="13" height="18" rx="5" fill="#4f4a48" />
      <ellipse cx="59" cy="42" rx="33" ry="21" fill="#75706c" />
      {/* 岩のよろい */}
      <g stroke="#5d5652" stroke-width="1.6" stroke-linejoin="round">
        <path d="M34 32 L40 14 L53 10 L57 28 Z" fill="#b9b0a4" />
        <path d="M53 10 L68 9 L73 26 L57 28 Z" fill="#a49a8d" />
        <path d="M68 9 L83 19 L89 36 L73 26 Z" fill="#8f867b" />
        <path d="M34 32 L57 28 L58 43 L38 45 Z" fill="#a49a8d" />
        <path d="M57 28 L73 26 L77 42 L58 43 Z" fill="#b9b0a4" />
        <path d="M73 26 L89 36 L90 46 L77 42 Z" fill="#a49a8d" />
      </g>
      {/* すきまに燃える赤 */}
      <path d="M57 28 L53 10 M57 28 L73 26 M57 28 L58 43 M73 26 L77 42" stroke="#f08a3c" stroke-width="1.8" stroke-linecap="round" />
      <rect x="29" y="53" width="14" height="17" rx="6" fill="#8b8580" />
      <rect x="63" y="53" width="14" height="17" rx="6" fill="#8b8580" />
      <path d="M32 68 v3 M36 69 v2.5 M40 68 v3 M66 68 v3 M70 69 v2.5 M74 68 v3" stroke="#efe4c8" stroke-width="2" stroke-linecap="round" />
      <ellipse cx="24" cy="46" rx="17" ry="13" fill="#8b8580" />
      <ellipse cx="37" cy="33" rx="5" ry="7" fill="#5d5652" />
      <path d="M22 38 Q24 26 32 24 Q32 32 31 41 Z" fill="#d9ccb0" />
      <path d="M5 45 Q-2 24 13 6 Q17 24 20 41 Z" fill="#f6e7bd" stroke="#c9ab6a" stroke-width="1.2" stroke-linejoin="round" />
      <path d="M8 34 Q10 28 9 20" stroke="#fffaf0" stroke-width="1.8" fill="none" stroke-linecap="round" />
      <path d="M14 44 L23 47" stroke="#3b3634" stroke-width="2.4" stroke-linecap="round" />
      <circle cx="18" cy="49" r="2.5" fill="#ffb03a" />
      <circle cx="18" cy="49" r="1.1" fill={p.ink} />
      <ellipse cx="9" cy="52" rx="1.8" ry="1.3" fill="#3b3634" />
    </Svg>
  );
}
