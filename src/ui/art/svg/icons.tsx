import { Svg, palette as p, type SvgProps } from './base';

const VB = '0 0 32 32';

export function IconFood(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <rect x="20" y="20" width="9" height="5" rx="2.5" fill="#f4ead2" transform="rotate(45 24.5 22.5)" />
      <circle cx="26.5" cy="27" r="2.6" fill="#f4ead2" />
      <circle cx="29" cy="24.5" r="2.4" fill="#f4ead2" />
      <path d="M5 13 Q5 4 15 5 Q25 6 22 17 Q19 26 11 23 Q5 21 5 13 Z" fill="#d9774a" />
      <path d="M9 10 Q12 7 16 8" stroke="#f2a47c" stroke-width="2.2" fill="none" stroke-linecap="round" />
    </Svg>
  );
}

export function IconTools(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <rect x="14" y="8" width="4.5" height="22" rx="2" fill={p.wood} transform="rotate(35 16 19)" />
      <path d="M5 8 Q9 2 17 4 L20 12 Q13 17 7 15 Z" fill={p.stone} stroke={p.stoneDark} stroke-width="1.4" stroke-linejoin="round" />
      <path d="M9 7 Q12 5 15 6" stroke="#d4d0c6" stroke-width="1.6" fill="none" stroke-linecap="round" />
      <path d="M13 18 l7 -6" stroke="#d9a05b" stroke-width="2" stroke-linecap="round" />
    </Svg>
  );
}

export function IconWisdom(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <circle cx="16" cy="13" r="9" fill="#ffd95a" />
      <path d="M12 13 q4 -5 8 0" stroke="#fff6c4" stroke-width="2" fill="none" stroke-linecap="round" />
      <rect x="12" y="21" width="8" height="6" rx="2" fill="#b0a58f" />
      <rect x="13" y="27" width="6" height="2.5" rx="1.2" fill="#8d8470" />
      <g stroke="#f5b83a" stroke-width="1.8" stroke-linecap="round">
        <line x1="16" y1="1" x2="16" y2="2.8" />
        <line x1="4.5" y1="6" x2="6" y2="7.2" />
        <line x1="27.5" y1="6" x2="26" y2="7.2" />
      </g>
    </Svg>
  );
}

export function IconPopulation(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <circle cx="11" cy="11" r="5" fill={p.skin} />
      <path d="M6 10 Q6 5 11 5 Q16 5 16 10 Q13 8 11 8.5 Q8 8 6 10 Z" fill={p.hair} />
      <path d="M2 27 Q2 17 11 17 Q20 17 20 27 Z" fill={p.fur} />
      <circle cx="22" cy="13" r="4.2" fill={p.skin} />
      <path d="M17.8 12 Q18 8 22 8 Q26 8 26.2 12 Q24 10.5 22 11 Q19.5 10.5 17.8 12 Z" fill="#7a4e2c" />
      <path d="M15 27 Q15 19 22 19 Q29 19 29 27 Z" fill={p.furLight} />
    </Svg>
  );
}

export function IconGather(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <path d="M7 14 Q16 4 25 14" stroke={p.wood} stroke-width="2.4" fill="none" stroke-linecap="round" />
      <circle cx="12" cy="13" r="3" fill="#d6405a" />
      <circle cx="17.5" cy="11.5" r="3" fill="#a64fb0" />
      <circle cx="21.5" cy="14" r="2.8" fill="#d6405a" />
      <path d="M4 14 H28 L25 27 Q24.5 29 22.5 29 H9.5 Q7.5 29 7 27 Z" fill="#c9945a" />
      <path d="M8 18 H24 M9 22.5 H23" stroke="#a87440" stroke-width="1.6" stroke-linecap="round" />
      <path d="M16 14 V29" stroke="#a87440" stroke-width="1.6" />
    </Svg>
  );
}

export function IconHunt(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <path d="M4 29 L24 9" stroke={p.wood} stroke-width="3" stroke-linecap="round" />
      <path d="M21 6 L28 4 L26 11 Q24 12 22 11 Q20 9 21 6 Z" fill={p.stone} stroke={p.stoneDark} stroke-width="1.4" stroke-linejoin="round" />
      <path d="M8 22 l3 3 M11 19 l3 3" stroke="#d9a05b" stroke-width="1.8" stroke-linecap="round" />
    </Svg>
  );
}

export function IconCraft(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <rect x="14" y="12" width="4.5" height="18" rx="2" fill={p.wood} transform="rotate(-30 16 21)" />
      <path d="M4 12 Q5 5 12 5 L22 4 Q27 5 26 11 L24 15 Q16 18 8 17 Q4 16 4 12 Z" fill={p.stone} stroke={p.stoneDark} stroke-width="1.4" stroke-linejoin="round" transform="rotate(10 15 11)" />
      <path d="M9 9 Q13 7 18 8" stroke="#d4d0c6" stroke-width="1.6" fill="none" stroke-linecap="round" />
      <g stroke="#f5b83a" stroke-width="1.8" stroke-linecap="round">
        <line x1="26" y1="21" x2="29" y2="19" />
        <line x1="26" y1="25" x2="30" y2="25" />
      </g>
    </Svg>
  );
}

export function IconRest(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <path d="M20 4 A12 12 0 1 0 28 22 A10 10 0 1 1 20 4 Z" fill="#ffd95a" />
      <g fill="none" stroke="#7a8bb8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M18 5 h5 l-5 5 h5" />
        <path d="M25 13 h3.5 l-3.5 3.5 h3.5" />
      </g>
    </Svg>
  );
}

export function IconScout(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <g fill="#a67c52">
        <ellipse cx="10" cy="22" rx="3.6" ry="5" transform="rotate(-12 10 22)" />
        <circle cx="6.4" cy="14.5" r="1.3" />
        <circle cx="9.2" cy="13" r="1.4" />
        <circle cx="12.2" cy="13.2" r="1.3" />
        <circle cx="14.4" cy="15" r="1.2" />
      </g>
      <g fill="#8a5a2b">
        <ellipse cx="22" cy="12" rx="3.6" ry="5" transform="rotate(12 22 12)" />
        <circle cx="18.6" cy="5" r="1.3" />
        <circle cx="21.4" cy="3.6" r="1.4" />
        <circle cx="24.4" cy="3.8" r="1.3" />
        <circle cx="26.6" cy="5.6" r="1.2" />
      </g>
    </Svg>
  );
}

export function IconInvention(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <path d="M16 3 L19.5 12.5 L29 16 L19.5 19.5 L16 29 L12.5 19.5 L3 16 L12.5 12.5 Z" fill="#ffd95a" stroke="#f0b52f" stroke-width="1.4" stroke-linejoin="round" />
      <circle cx="16" cy="16" r="3" fill="#fff6c4" />
    </Svg>
  );
}

export function IconMigrate(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <path d="M3 22 Q3 14 11 14 L20 14 L20 9 L29 17 L20 25 L20 20 L11 20 Q8 20 8 22 Z" fill="#7fb069" stroke="#5c8f4b" stroke-width="1.4" stroke-linejoin="round" />
    </Svg>
  );
}

/** ネームドの印（星） */
export function IconNamed(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <path
        d="M16 2.5 L19.7 11.2 L29 12 L21.9 18.2 L24.1 27.4 L16 22.5 L7.9 27.4 L10.1 18.2 L3 12 L12.3 11.2 Z"
        fill="#ffd95a"
        stroke="#e0a526"
        stroke-width="1.8"
        stroke-linejoin="round"
      />
      <path d="M12 12 Q16 8 20 12" stroke="#fff6c4" stroke-width="1.8" fill="none" stroke-linecap="round" />
    </Svg>
  );
}

/** 年代記の印（巻物） */
export function IconChronicle(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <rect x="6" y="6" width="20" height="20" rx="2" fill="#f4ead2" stroke="#c9b48a" stroke-width="1.4" />
      <ellipse cx="6" cy="16" rx="3" ry="11" fill="#e6d3a8" stroke="#c9b48a" stroke-width="1.4" />
      <ellipse cx="26" cy="16" rx="3" ry="11" fill="#e6d3a8" stroke="#c9b48a" stroke-width="1.4" />
      <path d="M11 12 H21 M11 16 H21 M11 20 H18" stroke={p.wood} stroke-width="1.8" stroke-linecap="round" />
    </Svg>
  );
}

/** 毛皮: 広げた獣の皮（足の先が出た、やわらかい茶色） */
export function IconMaterialHide(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <path d="M9 5 Q16 2 23 5 L28 4 L27 10 L29 15 L26 18 L27 25 L23 27 L22 22 Q16 24 10 22 L9 27 L5 25 L6 18 L3 15 L5 10 L4 4 Z" fill={p.furLight} stroke={p.furDark} stroke-width="1.4" stroke-linejoin="round" />
      <path d="M10 10 Q16 8 22 10" stroke="#f0cf96" stroke-width="2" fill="none" stroke-linecap="round" />
      <g stroke={p.furDark} stroke-width="1.5" stroke-linecap="round">
        <path d="M13 15 l1.5 2" />
        <path d="M18 14 l1.5 2" />
        <path d="M15 19 l1.5 1.5" />
      </g>
    </Svg>
  );
}

/** 骨: 両端がふくらんだ太い骨 */
export function IconMaterialBone(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <g fill="#f4ead2" stroke="#b9a981" stroke-width="1.4" stroke-linejoin="round">
        <path d="M9 21 L21 9 L23 11 L11 23 Z" />
        <circle cx="7.5" cy="20" r="3.2" />
        <circle cx="10.5" cy="25" r="3.2" />
        <circle cx="21.5" cy="7" r="3.2" />
        <circle cx="25" cy="10.5" r="3.2" />
      </g>
      <path d="M12 20 L19 13" stroke="#fffaf0" stroke-width="1.8" stroke-linecap="round" />
    </Svg>
  );
}

/** 薬草: 3 枚の葉がのびた草 */
export function IconMaterialHerb(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <path d="M16 29 V14" stroke={p.leafDark} stroke-width="2.4" stroke-linecap="round" />
      <path d="M16 15 Q16 4 16 3 Q22 8 16 15 Z" fill={p.leaf} stroke={p.leafDark} stroke-width="1.4" stroke-linejoin="round" />
      <path d="M16 22 Q6 22 5 12 Q14 12 16 22 Z" fill="#8fc77a" stroke={p.leafDark} stroke-width="1.4" stroke-linejoin="round" />
      <path d="M16 20 Q26 20 27 10 Q18 10 16 20 Z" fill={p.leaf} stroke={p.leafDark} stroke-width="1.4" stroke-linejoin="round" />
      <path d="M9 14 Q12 16 14 19 M23 13 Q20 15 18 18" stroke="#d9f0c8" stroke-width="1.3" fill="none" stroke-linecap="round" />
    </Svg>
  );
}

/** 部族の旗: 木の棒に、色つきの布（色は variant に '#rrggbb' で渡す。なければ茶色） */
export function IconTribe(props: SvgProps) {
  const color = props.variant?.startsWith('#') ? props.variant : p.fur;
  return (
    <Svg props={props} viewBox={VB}>
      <ellipse cx="9" cy="28.5" rx="6" ry="2" fill="#000" opacity="0.12" />
      <rect x="7" y="3" width="3" height="26" rx="1.5" fill={p.wood} />
      <circle cx="8.5" cy="3.5" r="2.4" fill={p.furLight} stroke={p.furDark} stroke-width="1" />
      <path d="M10 6 Q16 3.5 21 6.5 Q26 9 29 7 L28 19 Q24 21 20 18.5 Q15 16 10 18 Z" fill={color} stroke={p.ink} stroke-width="1.2" stroke-linejoin="round" />
      <path d="M12 9 Q16 7.5 20 9.5" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.55" />
      <circle cx="17.5" cy="13.5" r="2.2" fill="#fffaf0" opacity="0.85" />
    </Svg>
  );
}

/** トロフィー: 実績の印（金色の杯。色を失った状態は CSS で薄くする） */
export function IconTrophy(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <ellipse cx="16" cy="29" rx="8" ry="2" fill="#000" opacity="0.12" />
      <path d="M8 6 H4 Q3 14 10 16" stroke="#d99a1e" stroke-width="2.2" fill="none" stroke-linecap="round" />
      <path d="M24 6 H28 Q29 14 22 16" stroke="#d99a1e" stroke-width="2.2" fill="none" stroke-linecap="round" />
      <path d="M7 4 H25 Q25 18 16 20 Q7 18 7 4 Z" fill="#ffd95a" stroke="#d99a1e" stroke-width="1.4" stroke-linejoin="round" />
      <path d="M10.5 7 Q10.5 13 14 16" stroke="#fff6c4" stroke-width="2" fill="none" stroke-linecap="round" />
      <rect x="14" y="19" width="4" height="5" fill="#e8b42e" />
      <rect x="9.5" y="24" width="13" height="4.5" rx="2" fill={p.wood} />
      <circle cx="16" cy="12" r="2.2" fill="#fff6c4" opacity="0.9" />
    </Svg>
  );
}
