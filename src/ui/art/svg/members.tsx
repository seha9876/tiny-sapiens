import { parseVariant } from '../look';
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

/** [肌, 肌のかげ] */
const SKINS = [[p.skin, p.skinShade], ['#e9bd8f', '#d6a270'], ['#d3a077', '#b98459'], ['#b98058', '#9c6641']] as const;
const HAIRS = [p.hair, '#33261f', '#8a4f28', '#a8743c', '#6e4536'] as const;
/** [毛皮, こいところ, 明るいところ] */
const CLOTHS = [[p.fur, p.furDark, p.furLight], ['#97816a', '#6d5a48', '#b9a48b'], ['#cc9a5b', '#93632f', '#e0ba83'], ['#a5613c', '#74401f', '#c98a62'], ['#8c7a4c', '#64552f', '#b3a06d']] as const;

function Feet({ y, fill }: { y: number; fill: string }) {
  return (
    <g fill={fill}>
      <ellipse cx="25" cy={y} rx="5" ry="3" />
      <ellipse cx="39" cy={y} rx="5" ry="3" />
    </g>
  );
}

const CAP = 'M19.5 26 Q19 11.5 32 11.5 Q45 11.5 44.5 26 Q39 18 32 19.5 Q25 18 19.5 26 Z';

/** 頭のうしろに見える髪 */
function HairBack({ style, fill }: { style: number; fill: string }) {
  if (style === 1) return <path d="M19 25 Q15 40 20 44 Q26 42 25 32 H39 Q38 42 44 44 Q49 40 45 25 Z" fill={fill} />;
  if (style === 3) return <path d="M43 20 Q54 22 51 35 Q50 41 46.5 42 Q48 33 42 27 Z" fill={fill} />;
  if (style === 4) return <circle cx="32" cy="23" r="15" fill={fill} />;
  return null;
}

/** 頭の上の髪 */
function HairTop({ style, fill }: { style: number; fill: string }) {
  return (
    <g fill={fill}>
      <path d={CAP} />
      {style === 0 ? <circle cx="32" cy="10.5" r="3" /> : null}
      {style === 2 ? <path d="M20 20 L17.5 13 L23.5 14.5 L24.5 7.5 L30 11.5 L34 6 L37 11.5 L43 8.5 L42 15 L47 15.5 L44 21 Z" /> : null}
      {style === 5 ? <g><circle cx="21.5" cy="12.5" r="4.2" /><circle cx="42.5" cy="12.5" r="4.2" /></g> : null}
    </g>
  );
}

/** 名のある者のしるし: 牙の首かざり */
function Necklace({ x, y, w }: { x: number; y: number; w: number }) {
  const c = x + w / 2;
  return (
    <g>
      <path d={`M${x} ${y} Q${c} ${y + 8} ${x + w} ${y}`} stroke="#5c3a24" stroke-width="1.6" fill="none" stroke-linecap="round" />
      <path d={`M${c - 7.4} ${y + 2} l3.4 1 l-2.4 4.4 Z M${c - 2} ${y + 3.6} h4 l-2 6 Z M${c + 7.4} ${y + 2} l-3.4 1 l2.4 4.4 Z`} fill="#fffaf0" stroke="#c9b48c" stroke-width="0.7" stroke-linejoin="round" />
    </g>
  );
}

export function MemberAdult(props: SvgProps) {
  const v = parseVariant(props.variant);
  const [skin, shade] = SKINS[v.skin] ?? SKINS[0];
  const [fur, dark] = CLOTHS[v.cloth] ?? CLOTHS[0];
  const hair = HAIRS[v.hair] ?? HAIRS[0];
  return (
    <Svg props={props} viewBox="0 0 64 64">
      <ellipse cx="32" cy="61" rx="17" ry="2.6" fill="#000" opacity="0.1" />
      <HairBack style={v.style} fill={hair} />
      <Feet y={59} fill={shade} />
      <ellipse cx="16.5" cy="46" rx="4" ry="6.5" fill={skin} transform="rotate(10 16.5 46)" />
      <ellipse cx="47.5" cy="46" rx="4" ry="6.5" fill={skin} transform="rotate(-10 47.5 46)" />
      <path d="M19 57 Q16 41 25 38 H39 Q48 41 45 57 L41 53 L36.5 57 L32 53 L27.5 57 L23 53 Z" fill={fur} />
      <path d={v.cloth % 2 === 0 ? 'M25 38 L39 52' : 'M39 38 L25 52'} stroke={dark} stroke-width="3" stroke-linecap="round" />
      <circle cx="29" cy="48" r="1.4" fill={dark} />
      <circle cx="36" cy="46" r="1.2" fill={dark} />
      {v.named ? <Necklace x={23.5} y={38.5} w={17} /> : null}
      <circle cx="32" cy="27" r="12" fill={skin} />
      <HairTop style={v.style} fill={hair} />
      <Face cx={32} cy={28} injured={v.injured} />
      {v.injured ? <Bandage cx={32} cy={19.5} r={11} /> : null}
    </Svg>
  );
}

export function MemberChild(props: SvgProps) {
  const v = parseVariant(props.variant);
  const [skin, shade] = SKINS[v.skin] ?? SKINS[0];
  const [fur, , light] = CLOTHS[v.cloth] ?? CLOTHS[0];
  // いつもの姿の子どもは、少し明るい茶色の髪
  const hair = v.hair === 0 ? '#7a4e2c' : HAIRS[v.hair]!;
  return (
    <Svg props={props} viewBox="0 0 64 64">
      <ellipse cx="32" cy="61" rx="13" ry="2.4" fill="#000" opacity="0.1" />
      <g fill={shade}>
        <ellipse cx="27" cy="59" rx="4.2" ry="2.8" />
        <ellipse cx="37" cy="59" rx="4.2" ry="2.8" />
      </g>
      <ellipse cx="20.5" cy="49" rx="3.3" ry="5" fill={skin} transform="rotate(14 20.5 49)" />
      <ellipse cx="43.5" cy="49" rx="3.3" ry="5" fill={skin} transform="rotate(-14 43.5 49)" />
      <path d="M22 57 Q20 45 27 43 H37 Q44 45 42 57 L38.5 54 L35 57 L32 54 L29 57 L25.5 54 Z" fill={light} />
      <circle cx="30" cy="50" r="1.2" fill={fur} />
      <circle cx="35.5" cy="49" r="1.1" fill={fur} />
      {v.style === 1 || v.style === 5 ? <g fill={hair}><circle cx="17.5" cy="25" r="4.6" /><circle cx="46.5" cy="25" r="4.6" /></g> : null}
      {v.style === 4 ? <circle cx="32" cy="25" r="16" fill={hair} /> : null}
      <circle cx="32" cy="30" r="14" fill={skin} />
      <path d="M18.5 28 Q19 14 32 14 Q45 14 45.5 28 Q40 22 32 23 Q24 22 18.5 28 Z" fill={hair} />
      {v.style === 0 || v.style === 3 ? <path d="M32 14 Q30 7 36 6 Q34 10 36 13" fill={hair} /> : null}
      {v.style === 2 ? <path d="M21 19 L19.5 12 L26 14 L29 8 L33.5 13 L39 9 L40 14 L46 14 L43 20 Z" fill={hair} /> : null}
      <Face cx={32} cy={32} injured={v.injured} />
      {v.injured ? <Bandage cx={32} cy={22.5} r={12.5} /> : null}
    </Svg>
  );
}

const GRAYS = ['#f1ece2', '#ddd6ca', '#f1ece2', '#c9c3ba', '#e6dfd0'] as const;

export function MemberElder(props: SvgProps) {
  const v = parseVariant(props.variant);
  const [skin, shade] = SKINS[v.skin] ?? SKINS[0];
  const gray = GRAYS[v.hair] ?? GRAYS[0];
  const cloth = v.cloth === 0 ? ['#8d6e55', '#6e523d'] : CLOTHS[v.cloth]!;
  // 半分ほどの長老は、ひげのかわりに、長い白髪をおだんごにまとめている
  const beard = v.style % 2 === 0;
  return (
    <Svg props={props} viewBox="0 0 64 64">
      <ellipse cx="30" cy="61" rx="17" ry="2.6" fill="#000" opacity="0.1" />
      {beard ? null : <path d="M18 29 Q14 42 19 47 Q25 44 24 34 H36 Q35 44 41 47 Q46 42 42 29 Z" fill={gray} />}
      <Feet y={59} fill={shade} />
      {/* 杖 */}
      <path d="M51 34 L53 60" stroke={p.wood} stroke-width="3" stroke-linecap="round" />
      <circle cx="50.5" cy="33.5" r="2.4" fill={p.wood} />
      <ellipse cx="14.5" cy="47" rx="3.8" ry="6" fill={skin} transform="rotate(8 14.5 47)" />
      <ellipse cx="48" cy="44" rx="3.8" ry="5.5" fill={skin} />
      <path d="M17 57 Q14 42 23 40 H38 Q47 42 44 57 L40 53 L35.5 57 L31 53 L26.5 57 L22 53 Z" fill={cloth[0]} />
      <path d="M23 40 L38 53" stroke={cloth[1]} stroke-width="3" stroke-linecap="round" />
      <circle cx="30" cy="30" r="11.5" fill={skin} />
      {/* 白髪 */}
      <path d="M18.5 30 Q17 16 30 15.5 Q43 16 41.5 30 Q39 22 30 22.5 Q21 22 18.5 30 Z" fill={gray} />
      {beard ? <g fill={gray}><circle cx="17.5" cy="31" r="3.6" /><circle cx="42.5" cy="31" r="3.6" /></g> : <circle cx="30" cy="13.5" r="4.4" fill={gray} />}
      {/* ひげ */}
      {beard ? <path d="M21 35 Q22 47 30 48 Q38 47 39 35 Q34 40 30 39 Q26 40 21 35 Z" fill={gray} /> : <path d="M27 36 q3 2.6 6 0" stroke={p.ink} stroke-width="1.5" fill="none" stroke-linecap="round" />}
      <path d="M24.5 25 q2.5 -2 5 0 M31 25 q2.5 -2 5 0" stroke="#d9d3c6" stroke-width="1.6" fill="none" stroke-linecap="round" />
      {v.injured ? (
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
      {v.named ? <Necklace x={21.5} y={beard ? 44 : 40} w={17} /> : null}
      {v.injured ? <Bandage cx={30} cy={20.5} r={10.5} /> : null}
    </Svg>
  );
}
