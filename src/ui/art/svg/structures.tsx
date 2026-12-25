import type { ComponentChildren } from 'preact';
import { Svg, palette as p, type SvgProps } from './base';

const VB = '0 0 64 64';

/** 設備共通の土台: 接地の薄い影 */
function Ground({ props, children }: { props: SvgProps; children: ComponentChildren }) {
  return (
    <Svg props={props} viewBox={VB}>
      <ellipse cx="32" cy="59" rx="28" ry="3.5" fill="#000" opacity="0.1" />
      {children}
    </Svg>
  );
}

export function StructureStoragePit(props: SvgProps) {
  return (
    <Ground props={props}>
      <ellipse cx="32" cy="46" rx="24" ry="11" fill="#4a3426" />
      {/* 奥の石 */}
      <g fill={p.stoneDark}>
        <ellipse cx="13" cy="40" rx="6" ry="5" />
        <ellipse cx="22" cy="36" rx="6.5" ry="4.5" />
        <ellipse cx="33" cy="35" rx="7" ry="4.5" />
      </g>
      {/* 木の実 */}
      <g fill="#d6405a">
        <circle cx="18" cy="44" r="3.8" />
        <circle cx="24" cy="42" r="3.8" />
        <circle cx="22" cy="48" r="3.8" />
        <circle cx="29" cy="46" r="3.8" />
      </g>
      <circle cx="17" cy="42.8" r="1.1" fill="#fffaf0" opacity="0.7" />
      <circle cx="23" cy="40.8" r="1.1" fill="#fffaf0" opacity="0.7" />
      {/* ずらした木のふた */}
      <g transform="rotate(-24 44 32)">
        <ellipse cx="44" cy="35" rx="17" ry="8" fill="#6b4a2a" />
        <ellipse cx="44" cy="32" rx="17" ry="8" fill="#b4854f" />
        <path d="M33 27 V37 M44 24 V40 M55 27 V37" stroke={p.wood} stroke-width="1.6" stroke-linecap="round" />
        <rect x="38" y="29" width="12" height="4" rx="2" fill={p.wood} />
      </g>
      {/* 手前の石 */}
      <g fill={p.stone}>
        <ellipse cx="11" cy="49" rx="6.5" ry="5" />
        <ellipse cx="21" cy="54" rx="7.5" ry="5" />
        <ellipse cx="34" cy="55" rx="7.5" ry="5" />
        <ellipse cx="46" cy="53" rx="7" ry="5" />
        <ellipse cx="54" cy="47" rx="6" ry="5" />
      </g>
    </Ground>
  );
}

export function StructureDryingRack(props: SvgProps) {
  return (
    <Ground props={props}>
      <g stroke={p.wood} stroke-width="3.6" stroke-linecap="round" fill="none">
        <path d="M5 58 L11 12 L17 58" />
        <path d="M47 58 L53 12 L59 58" />
        <path d="M5 16 H59" />
      </g>
      <g stroke="#e8d6b0" stroke-width="1.4">
        <path d="M18 16 V22 M29 16 V21 M36 16 V21 M45 16 V22" />
      </g>
      {/* 肉 */}
      <path d="M14 22 Q22 19 23 27 Q23 36 19 39 Q14 40 14 32 Z" fill="#b8503c" />
      <path d="M17 26 q3 4 1 9" stroke="#f4d7c2" stroke-width="1.6" fill="none" stroke-linecap="round" />
      {/* 魚（尾を上に） */}
      <g fill="#8fa9bd">
        <path d="M29 24 L25 19 H33 Z" />
        <ellipse cx="29" cy="33" rx="4" ry="10" />
      </g>
      <circle cx="28" cy="39" r="1.3" fill={p.ink} />
      <g fill="#a7bdcc">
        <path d="M37 24 L33 19 H40 Z" />
        <ellipse cx="36.5" cy="31" rx="3.4" ry="8.5" />
      </g>
      <circle cx="36" cy="36" r="1.1" fill={p.ink} />
      <path d="M41 22 Q50 20 49 29 Q50 40 45 42 Q40 38 42 31 Z" fill="#a9432f" />
      <path d="M45 26 q2 5 0 11" stroke="#f4d7c2" stroke-width="1.6" fill="none" stroke-linecap="round" />
    </Ground>
  );
}

export function StructureWindbreak(props: SvgProps) {
  return (
    <Ground props={props}>
      {/* うしろの支え */}
      <path d="M38 20 L56 57 M26 26 L44 57" stroke="#6b4a2a" stroke-width="3.4" stroke-linecap="round" />
      {/* 枝 */}
      <g stroke={p.wood} stroke-width="3" stroke-linecap="round">
        <path d="M6 58 L20 8 M17 58 L30 7 M29 58 L41 9 M41 58 L50 14" />
      </g>
      {/* 毛皮 */}
      <path d="M13 24 L24 18 L34 21 L48 18 L45 30 L48 38 L42 48 L44 55 L32 52 L22 56 L19 51 L6 53 L11 42 L8 36 Z" fill={p.furLight} />
      <path d="M26 23 L36 26 L44 24 L43 38 L36 45 L27 40 L22 30 Z" fill={p.fur} />
      <path d="M13 40 l2 4 M18 30 l2 4 M33 33 l2 4 M38 29 l2 4 M26 46 l2 3" stroke={p.furDark} stroke-width="1.8" stroke-linecap="round" />
      <path d="M11 20 L49 14" stroke={p.wood} stroke-width="3" stroke-linecap="round" />
      <g fill="#e8d6b0">
        <circle cx="17" cy="20" r="1.8" />
        <circle cx="28" cy="17.5" r="1.8" />
        <circle cx="39" cy="15.5" r="1.8" />
      </g>
    </Ground>
  );
}

export function StructureWatchtower(props: SvgProps) {
  return (
    <Ground props={props}>
      <g stroke="#6b4a2a" stroke-width="3.6" stroke-linecap="round">
        <path d="M22 24 L16 58 M42 24 L48 58" />
        <path d="M20 34 L45 48 M44 34 L19 48" stroke-width="2.2" />
      </g>
      {/* 屋根 */}
      <path d="M11 14 L32 2 L53 14 Z" fill="#c9a45c" />
      <path d="M22 11 l-2 3 M32 7 v7 M42 11 l2 3" stroke="#a9863f" stroke-width="1.6" stroke-linecap="round" />
      <path d="M19 13 V25 M45 13 V25" stroke={p.wood} stroke-width="3" />
      {/* 台 */}
      <rect x="14" y="21" width="36" height="8" rx="3" fill="#b4854f" />
      <rect x="12" y="28" width="40" height="5" rx="2.5" fill={p.wood} />
      <path d="M23 21 V28 M32 21 V28 M41 21 V28" stroke={p.wood} stroke-width="1.6" />
      {/* はしご */}
      <g stroke="#c9945a" stroke-width="2.6" stroke-linecap="round">
        <path d="M27 33 L24 59 M37 33 L40 59" />
        <path d="M27 38 H37 M26.5 44 H37.5 M26 50 H38.5 M25 55 H39" stroke-width="2" />
      </g>
    </Ground>
  );
}

export function StructureHerbGarden(props: SvgProps) {
  const sprouts: [number, number][] = [
    [15, 41],
    [31, 38],
    [47, 41],
    [23, 49],
    [40, 49],
  ];
  return (
    <Ground props={props}>
      <ellipse cx="32" cy="46" rx="27" ry="12" fill="#8a6242" />
      {/* 奥の柵 */}
      <g stroke={p.wood} stroke-width="3" stroke-linecap="round">
        <path d="M8 42 V32 M18 38 V27 M30 36 V25 M43 37 V26 M55 42 V31" />
        <path d="M8 36 L18 31 L30 29 L43 30 L55 36" stroke-width="2" fill="none" />
      </g>
      {sprouts.map(([x, y], i) => (
        <g transform={`translate(${x} ${y})`}>
          <path d="M0 5 Q-10 3 -9 -5 Q-1 -4 0 5 Z M0 5 Q10 3 9 -5 Q1 -4 0 5 Z" fill={p.leaf} />
          <path d="M0 5 Q-5 -5 0 -11 Q5 -5 0 5 Z" fill={p.leafDark} />
          {i % 2 === 0 ? (
            <g>
              <g fill={i === 2 ? '#c99be0' : '#fffaf0'}>
                <circle cx="-3" cy="-10" r="2.6" />
                <circle cx="3" cy="-10" r="2.6" />
                <circle cx="0" cy="-13" r="2.6" />
                <circle cx="0" cy="-7.5" r="2.6" />
              </g>
              <circle cx="0" cy="-10" r="2" fill="#ffd95a" />
            </g>
          ) : null}
        </g>
      ))}
      {/* 手前の柵 */}
      <g stroke="#a97b49" stroke-width="3.4" stroke-linecap="round">
        <path d="M6 57 V49 M19 60 V52 M32 61 V53 M45 60 V52 M58 57 V49" />
        <path d="M6 52 L19 55 L32 56 L45 55 L58 52" stroke-width="2.2" fill="none" />
      </g>
    </Ground>
  );
}

export function StructureWorkshop(props: SvgProps) {
  return (
    <Ground props={props}>
      {/* 屋根と柱 */}
      <path d="M9 20 V57 M55 20 V57" stroke={p.wood} stroke-width="3.6" stroke-linecap="round" />
      <path d="M2 22 L14 6 H50 L62 22 Q57 26 52 22 Q47 26 42 22 Q37 26 32 22 Q27 26 22 22 Q17 26 12 22 Q7 26 2 22 Z" fill="#c9a45c" />
      <path d="M18 9 L14 19 M32 9 V19 M46 9 L50 19" stroke="#a9863f" stroke-width="1.8" stroke-linecap="round" />
      {/* 切り株の台 */}
      <path d="M18 44 V55 Q17 58 14 59 H50 Q47 58 46 55 V44 Z" fill={p.wood} />
      <ellipse cx="32" cy="44" rx="14" ry="5.5" fill="#d9ad72" />
      <ellipse cx="32" cy="44" rx="8" ry="3" fill="none" stroke="#b4854f" stroke-width="1.2" />
      {/* 石斧 */}
      <path d="M30 43 L45 30" stroke="#6b4a2a" stroke-width="3.4" stroke-linecap="round" />
      <path d="M19 36 Q22 30 31 33 L34 43 Q27 47 22 44 Z" fill={p.stone} />
      <path d="M22 36 q3 -3 7 -1" stroke="#d4d0c6" stroke-width="1.6" fill="none" stroke-linecap="round" />
      <path d="M29 37 L35 43" stroke="#e8d6b0" stroke-width="2.2" stroke-linecap="round" />
      {/* 石片 */}
      <g fill={p.stoneDark}>
        <path d="M13 56 L18 52 L20 58 Z" />
        <path d="M46 59 L49 53 L53 58 Z" />
        <path d="M41 43 L45 40 L46 44 Z" />
      </g>
    </Ground>
  );
}

export function StructurePlaza(props: SvgProps) {
  return (
    <Ground props={props}>
      <ellipse cx="32" cy="50" rx="28" ry="9" fill="#d9bd8a" />
      {/* 旗のひも */}
      <path d="M8 51 V9 M56 51 V9" stroke={p.wood} stroke-width="3" stroke-linecap="round" />
      <path d="M8 11 Q32 27 56 11" stroke="#8a6242" stroke-width="1.4" fill="none" />
      <path d="M12 14 L19 17.5 L13 24 Z" fill="#d9774a" />
      <path d="M22 18 L29 19.5 L24 27 Z" fill="#ffd95a" />
      <path d="M35 19.5 L42 18 L40 27 Z" fill={p.leaf} />
      <path d="M45 17.5 L52 14 L51 24 Z" fill="#7fa8d0" />
      {/* たき火 */}
      <path d="M32 26 Q45 40 40 49 Q32 55 24 49 Q20 41 27 35 Q28 40 31 40 Q28 33 32 26 Z" fill="#f08a3c" />
      <path d="M32 38 Q39 46 36 51 Q32 54 28 51 Q26 46 32 38 Z" fill="#ffd95a" />
      <path d="M22 50 L41 56 M42 50 L23 56" stroke="#6b4a2a" stroke-width="4" stroke-linecap="round" />
      <g fill={p.stone}>
        <circle cx="10" cy="52" r="4" />
        <circle cx="17" cy="57" r="4" />
        <circle cx="32" cy="58" r="3.6" />
        <circle cx="47" cy="57" r="4" />
        <circle cx="54" cy="52" r="4" />
      </g>
    </Ground>
  );
}

export function StructureFishWeir(props: SvgProps) {
  return (
    <Ground props={props}>
      <ellipse cx="32" cy="43" rx="30" ry="17" fill="#8ec9e0" />
      <path d="M8 36 q4 -3 8 0 M48 34 q4 -3 8 0 M44 53 q4 -3 8 0" stroke="#e6f6fb" stroke-width="1.8" fill="none" stroke-linecap="round" />
      {/* V字に並ぶ杭 */}
      <path d="M8 29 L20 37 L32 45 L44 37 L56 29" stroke="#a97b49" stroke-width="2.4" fill="none" />
      <g stroke={p.wood} stroke-width="4.2" stroke-linecap="round">
        <path d="M8 33 V22 M16 38 V27 M24 44 V33 M32 49 V38 M40 44 V33 M48 38 V27 M56 33 V22" />
      </g>
      {/* 魚 */}
      <g fill="#e8955a">
        <path d="M20 55 Q26 50 33 55 Q26 60 20 55 Z" />
        <path d="M22 55 L15 51 V59 Z" />
      </g>
      <circle cx="29" cy="54" r="1" fill={p.ink} />
      <g fill="#5f7f99">
        <path d="M26 30 Q32 25 39 30 Q32 35 26 30 Z" />
        <path d="M37 30 L44 26 V34 Z" />
      </g>
      <circle cx="29.5" cy="29" r="1" fill="#fffaf0" />
    </Ground>
  );
}
