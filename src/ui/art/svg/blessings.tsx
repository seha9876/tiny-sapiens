import type { ComponentChildren } from 'preact';
import { Svg, type SvgProps } from './base';

/** 壁画の絵の具（クリーム色） */
const C = '#fbeccb';

/** 加護の土台: 丸い石のメダル。中の絵はクリーム色、抜き（目など）は地の色で描く */
function Medal({ props, bg, rim, children }: { props: SvgProps; bg: string; rim: string; children: ComponentChildren }) {
  return (
    <Svg props={props} viewBox="0 0 64 64">
      <circle cx="32" cy="33" r="30" fill="#000" opacity="0.12" />
      <circle cx="32" cy="32" r="30" fill={rim} />
      <circle cx="32" cy="32" r="26" fill={bg} />
      <g fill="#000" opacity="0.08">
        <ellipse cx="17" cy="19" rx="4" ry="2.6" />
        <ellipse cx="47" cy="48" rx="5" ry="3" />
        <circle cx="49" cy="17" r="2" />
        <circle cx="16" cy="45" r="1.6" />
      </g>
      {children}
    </Svg>
  );
}

const RED = { bg: '#a8543a', rim: '#7d3c29' };
const OCHRE = { bg: '#b9803f', rim: '#8a5a2b' };
const BROWN = { bg: '#8a5238', rim: '#633624' };
const SIENNA = { bg: '#b0683a', rim: '#834a27' };

export function BlessingMammoth(props: SvgProps) {
  return (
    <Medal props={props} {...RED}>
      <path d="M14 34 Q12 18 26 19 Q30 13 37 17 Q53 20 52 36 L51 48 H45 L44 40 Q38 42 32 40 L31 48 H25 L23 37 Q18 36 18 42 Q18 50 13 50 Q10 49 11 46 Q14 46 14 42 Z" fill={C} />
      <path d="M22 36 Q22 47 9 41 Q17 42 17 34 Z" fill={C} stroke={RED.bg} stroke-width="1.4" />
      <circle cx="22" cy="27" r="1.8" fill={RED.bg} />
      <path d="M31 23 Q35 28 31 33" stroke={RED.bg} stroke-width="1.6" fill="none" stroke-linecap="round" />
    </Medal>
  );
}

export function BlessingBear(props: SvgProps) {
  return (
    <Medal props={props} {...BROWN}>
      <circle cx="19" cy="20" r="7" fill={C} />
      <circle cx="45" cy="20" r="7" fill={C} />
      <circle cx="32" cy="33" r="17" fill={C} />
      <circle cx="19" cy="20" r="2.8" fill={BROWN.bg} />
      <circle cx="45" cy="20" r="2.8" fill={BROWN.bg} />
      <circle cx="25" cy="29" r="2.4" fill={BROWN.bg} />
      <circle cx="39" cy="29" r="2.4" fill={BROWN.bg} />
      <ellipse cx="32" cy="40" rx="8" ry="6.5" fill="none" stroke={BROWN.bg} stroke-width="1.8" />
      <ellipse cx="32" cy="37.5" rx="3.6" ry="2.6" fill={BROWN.bg} />
    </Medal>
  );
}

export function BlessingWolf(props: SvgProps) {
  return (
    <Medal props={props} {...SIENNA}>
      {/* 月に向かって遠吠えする、座った横向きの姿 */}
      <path d="M13 9 L18 9 L27 19 L31 17 L38 13 L37 22 Q43 28 44 38 Q46 46 42 50 L46 50 Q53 48 54 40 Q61 53 46 55 L22 55 Q19 52 24 50 L25 39 Q22 35 22 30 L19 23 L24 24 L12 13 Z" fill={C} />
      <path d="M26 24 l4 2 M32 52 Q31 42 37 40" stroke={SIENNA.bg} stroke-width="2" fill="none" stroke-linecap="round" />
      <circle cx="46" cy="18" r="5" fill="#ffd95a" />
    </Medal>
  );
}

export function BlessingRabbit(props: SvgProps) {
  return (
    <Medal props={props} {...OCHRE}>
      <g fill={C}>
        <ellipse cx="25" cy="19" rx="4" ry="12" transform="rotate(-14 25 19)" />
        <ellipse cx="37" cy="19" rx="4" ry="12" transform="rotate(20 37 19)" />
        <circle cx="29" cy="33" r="10" />
        <ellipse cx="35" cy="44" rx="13" ry="9" />
        <circle cx="49" cy="43" r="5" />
        <rect x="21" y="48" width="14" height="6" rx="3" />
      </g>
      <circle cx="25" cy="31" r="2" fill={OCHRE.bg} />
      <path d="M38 41 q6 2 5 10" stroke={OCHRE.bg} stroke-width="1.8" fill="none" stroke-linecap="round" />
    </Medal>
  );
}

export function BlessingOwl(props: SvgProps) {
  return (
    <Medal props={props} {...BROWN}>
      <path d="M16 11 L25 17 Q32 14 39 17 L48 11 L47 25 Q52 40 42 49 Q32 55 22 49 Q12 40 17 25 Z" fill={C} />
      <circle cx="25" cy="27" r="7" fill={BROWN.bg} />
      <circle cx="39" cy="27" r="7" fill={BROWN.bg} />
      <circle cx="25" cy="27" r="3" fill={C} />
      <circle cx="39" cy="27" r="3" fill={C} />
      <path d="M29 32 H35 L32 38 Z" fill={BROWN.bg} />
      <path d="M24 42 l3 3 l3 -3 M34 42 l3 3 l3 -3" stroke={BROWN.bg} stroke-width="1.8" fill="none" stroke-linecap="round" />
    </Medal>
  );
}

export function BlessingTurtle(props: SvgProps) {
  return (
    <Medal props={props} {...OCHRE}>
      <g fill={C}>
        <circle cx="32" cy="14" r="6" />
        <ellipse cx="17" cy="24" rx="7" ry="4" transform="rotate(35 17 24)" />
        <ellipse cx="47" cy="24" rx="7" ry="4" transform="rotate(-35 47 24)" />
        <ellipse cx="17" cy="45" rx="7" ry="4" transform="rotate(-35 17 45)" />
        <ellipse cx="47" cy="45" rx="7" ry="4" transform="rotate(35 47 45)" />
        <path d="M29 48 L32 56 L35 48 Z" />
        <ellipse cx="32" cy="35" rx="15" ry="17" />
      </g>
      <path d="M32 26 L39 30 V39 L32 43 L25 39 V30 Z M32 26 V19 M39 30 L45 27 M39 39 L45 43 M32 43 V51 M25 39 L19 43 M25 30 L19 27" stroke={OCHRE.bg} stroke-width="1.8" fill="none" stroke-linejoin="round" />
    </Medal>
  );
}

export function BlessingSquirrel(props: SvgProps) {
  return (
    <Medal props={props} {...SIENNA}>
      {/* 大きく巻いた尾 */}
      <path d="M31 49 Q55 54 54 31 Q53 11 39 12 Q28 14 32 23 Q36 28 40 24 Q45 25 43 33 Q41 40 31 40 Z" fill={C} />
      <g fill={C}>
        <ellipse cx="25" cy="42" rx="9" ry="11" />
        <circle cx="21" cy="27" r="8" />
        <path d="M21 21 L23 10 L29 22 Z" />
        <rect x="14" y="49" width="18" height="5" rx="2.5" />
      </g>
      <circle cx="18" cy="26" r="1.8" fill={SIENNA.bg} />
      <ellipse cx="14" cy="38" rx="4.6" ry="5.4" fill={C} stroke={SIENNA.bg} stroke-width="1.6" />
      <path d="M10 35 Q14 31 19 35" stroke={SIENNA.bg} stroke-width="2.4" fill="none" stroke-linecap="round" />
    </Medal>
  );
}

export function BlessingTree(props: SvgProps) {
  return (
    <Medal props={props} {...BROWN}>
      <g fill={C}>
        <circle cx="32" cy="17" r="10" />
        <circle cx="20" cy="23" r="9" />
        <circle cx="44" cy="23" r="9" />
        <circle cx="25" cy="30" r="8" />
        <circle cx="39" cy="30" r="8" />
        <path d="M28 30 H36 Q35 45 40 49 L49 54 Q38 52 35 54 L32 51 L29 54 Q26 52 15 54 L24 49 Q29 45 28 30 Z" />
      </g>
      <path d="M32 46 V24 M32 34 L24 27 M32 31 L40 24" stroke={BROWN.bg} stroke-width="1.8" fill="none" stroke-linecap="round" />
    </Medal>
  );
}

export function BlessingSun(props: SvgProps) {
  return (
    <Medal props={props} {...RED}>
      <circle cx="32" cy="32" r="11" fill={C} />
      <circle cx="32" cy="32" r="5" fill="none" stroke={RED.bg} stroke-width="1.8" />
      <g stroke={C} stroke-width="3.4" stroke-linecap="round">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <path d="M32 16 V9" transform={`rotate(${a} 32 32)`} />
        ))}
        {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((a) => (
          <path d="M32 17 V14" transform={`rotate(${a} 32 32)`} />
        ))}
      </g>
    </Medal>
  );
}

export function BlessingRiver(props: SvgProps) {
  return (
    <Medal props={props} {...SIENNA}>
      <g stroke={C} stroke-width="4.6" fill="none" stroke-linecap="round">
        <path d="M11 21 q5.25 -8 10.5 0 t10.5 0 t10.5 0 t10.5 0" />
        <path d="M11 33 q5.25 -8 10.5 0 t10.5 0 t10.5 0 t10.5 0" />
        <path d="M11 45 q5.25 -8 10.5 0 t10.5 0 t10.5 0 t10.5 0" />
      </g>
    </Medal>
  );
}

export function BlessingFlint(props: SvgProps) {
  return (
    <Medal props={props} {...BROWN}>
      {/* 打ち合わせる二つの石と火花 */}
      <path d="M11 39 L19 29 L29 34 L31 45 L22 53 L13 49 Z" fill={C} />
      <path d="M35 34 L45 28 L54 38 L50 50 L39 48 Z" fill={C} />
      <path d="M19 29 L22 41 L31 45 M45 28 L43 40 L50 50" stroke={BROWN.bg} stroke-width="1.6" fill="none" />
      <path d="M32 9 L34 19 L43 22 L34 25 L32 33 L30 25 L21 22 L30 19 Z" fill="#ffd95a" />
      <g stroke="#ffd95a" stroke-width="2.6" stroke-linecap="round">
        <path d="M19 13 l4 4 M45 13 l-4 4 M14 23 h4 M50 23 h-4" />
      </g>
    </Medal>
  );
}

export function BlessingRaven(props: SvgProps) {
  return (
    <Medal props={props} {...OCHRE}>
      {/* 横向きのカラス */}
      <path d="M8 24 L19 20 Q23 13 30 15 Q37 18 36 26 Q46 30 50 38 L57 50 L47 46 L49 52 L39 45 Q27 47 22 39 Q18 33 19 27 Z" fill="#33231c" />
      <path d="M28 30 Q40 30 47 41 Q35 40 28 30 Z" fill={C} />
      <circle cx="26" cy="21" r="2.4" fill={C} />
      <path d="M29 45 V52 M37 45 V52 M25 52 H32 M33 52 H40" stroke="#33231c" stroke-width="2.4" stroke-linecap="round" />
    </Medal>
  );
}

export function BlessingSabre(props: SvgProps) {
  return (
    <Medal props={props} {...RED}>
      {/* 大きく反った二本の牙を交差。根元は黄色の歯ぐき */}
      <path d="M13 15 L22 11 Q42 27 46 55 Q34 32 13 15 Z" fill={C} stroke={C} stroke-width="2" stroke-linejoin="round" />
      <path d="M51 15 L42 11 Q22 27 18 55 Q30 32 51 15 Z" fill={C} stroke={RED.bg} stroke-width="4.6" stroke-linejoin="round" />
      <path d="M51 15 L42 11 Q22 27 18 55 Q30 32 51 15 Z" fill={C} stroke={C} stroke-width="2" stroke-linejoin="round" />
      <path d="M11 17 L23 10 M53 17 L41 10" stroke="#ffd95a" stroke-width="5" stroke-linecap="round" />
    </Medal>
  );
}

export function BlessingDeer(props: SvgProps) {
  return (
    <Medal props={props} {...SIENNA}>
      <g stroke={C} stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M28 37 Q14 30 14 11 M18 26 L9 22 M15 18 L21 12 M23 33 L25 22" />
        <path d="M36 37 Q50 30 50 11 M46 26 L55 22 M49 18 L43 12 M41 33 L39 22" />
      </g>
      <path d="M25 37 Q32 32 39 37 L36 50 Q32 55 28 50 Z" fill={C} />
      <path d="M26 39 L18 39 L24 44 Z M38 39 L46 39 L40 44 Z" fill={C} />
      <circle cx="29" cy="41" r="1.5" fill={SIENNA.bg} />
      <circle cx="35" cy="41" r="1.5" fill={SIENNA.bg} />
    </Medal>
  );
}

export function BlessingAnt(props: SvgProps) {
  return (
    <Medal props={props} {...OCHRE}>
      <g stroke={C} stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M28 29 L18 23 L13 27 M28 32 L17 34 L12 41 M29 35 L21 43 L20 52" />
        <path d="M36 29 L46 23 L51 27 M36 32 L47 34 L52 41 M35 35 L43 43 L44 52" />
        <path d="M29 15 L24 9 L18 11 M35 15 L40 9 L46 11" />
      </g>
      <g fill={C}>
        <circle cx="32" cy="19" r="7" />
        <ellipse cx="32" cy="31" rx="5" ry="6" />
        <ellipse cx="32" cy="46" rx="8.5" ry="10" />
      </g>
      <circle cx="29.5" cy="18" r="1.4" fill={OCHRE.bg} />
      <circle cx="34.5" cy="18" r="1.4" fill={OCHRE.bg} />
    </Medal>
  );
}
