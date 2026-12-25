import { Svg, palette as p, type SvgProps } from './base';

export function BerryBush(props: SvgProps) {
  return (
    <Svg props={props} viewBox="0 0 64 64">
      <ellipse cx="32" cy="57" rx="25" ry="4" fill="#000" opacity="0.12" />
      <g fill={p.leafDark}><circle cx="17" cy="42" r="14" /><circle cx="47" cy="42" r="14" /><circle cx="32" cy="34" r="17" /></g>
      <g fill={p.leaf}><circle cx="18" cy="39" r="11" /><circle cx="46" cy="39" r="11" /><circle cx="32" cy="30" r="13" /></g>
    </Svg>
  );
}

export function BerryRipe(props: SvgProps) {
  return (
    <Svg props={props} viewBox="0 0 64 64">
      <path d="M32 22 Q30 10 40 6" stroke={p.wood} stroke-width="4" fill="none" stroke-linecap="round" />
      <path d="M33 17 Q46 4 57 14 Q46 26 33 17 Z" fill="#8fc673" stroke={p.leafDark} stroke-width="2" />
      <g fill="#d6304a" stroke="#8f1c31" stroke-width="2"><circle cx="20" cy="33" r="13" /><circle cx="44" cy="33" r="13" /><circle cx="32" cy="47" r="13" /></g>
      <g fill="#fffaf0" opacity="0.85"><circle cx="16" cy="28" r="3" /><circle cx="40" cy="28" r="3" /><circle cx="28" cy="42" r="3" /></g>
    </Svg>
  );
}

export function BerryPoison(props: SvgProps) {
  return (
    <Svg props={props} viewBox="0 0 64 64">
      <path d="M24 34 L22 56 Q32 62 42 56 L40 34 Z" fill="#efe6d2" stroke="#6b5a80" stroke-width="2" />
      <path d="M6 36 Q8 8 32 8 Q56 8 58 36 Q32 44 6 36 Z" fill="#7a4fa3" stroke="#472c66" stroke-width="2.5" />
      <g fill="#f4ecff"><circle cx="21" cy="22" r="4.5" /><circle cx="37" cy="16" r="4" /><circle cx="47" cy="28" r="4.5" /><circle cx="31" cy="30" r="3.5" /></g>
      <path d="M27 45 l4 3 M37 45 l-4 3" stroke="#472c66" stroke-width="2" stroke-linecap="round" />
    </Svg>
  );
}
