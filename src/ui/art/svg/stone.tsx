import { Svg, type SvgProps } from './base';

/** 打つほど、左上から刃の形にけずれていく */
const SHAPES = [
  'M22 34 Q34 14 62 16 Q94 16 104 44 Q110 74 88 92 Q56 104 30 88 Q10 66 22 34 Z',
  'M24 40 L40 18 Q66 12 88 24 Q106 44 102 68 Q90 94 58 96 Q30 92 20 68 Z',
  'M28 46 L46 20 L70 12 Q92 26 96 54 Q92 84 62 98 Q36 90 26 68 Z',
  'M34 52 L48 26 L64 8 L82 28 L92 56 Q86 86 62 100 Q40 88 34 70 Z',
];
const FLAKES = ['', 'M40 18 L52 40 L24 40', 'M46 20 L56 44 L28 46 M70 12 L68 38', 'M48 26 L58 50 L34 52 M64 8 L62 36 M82 28 L70 50 L92 56'];
const CRACKS = ['', 'M84 66 L74 74', 'M88 62 L74 70 L78 82', 'M90 58 L72 68 L76 82 L58 78 L50 90'];

export function StoneCore(props: SvgProps) {
  const broken = props.variant === 'broken';
  const [sharp = 0, danger = 0] = broken ? [] : (props.variant ?? '0:0').split(':').map(Number);
  return (
    <Svg props={props} viewBox="0 0 120 112">
      <ellipse cx="60" cy="100" rx="46" ry="7" fill="#000" opacity="0.14" />
      {broken ? (
        <g fill="#8d97a3" stroke="#4d5661" stroke-width="3" stroke-linejoin="round">
          <path d="M14 60 L36 34 L50 48 L42 66 L52 84 L28 94 Z" /><path d="M68 40 L90 36 L108 62 L98 90 L70 92 L78 68 Z" />
          <path d="M54 88 L64 82 L66 96 L54 98 Z" fill="#b4bcc6" />
        </g>
      ) : (
        <g stroke-linejoin="round" stroke-linecap="round">
          <path d={SHAPES[sharp] ?? SHAPES[0]} fill="#8d97a3" stroke="#4d5661" stroke-width="3" />
          <path d={FLAKES[sharp] ?? ''} fill="#c3cad3" fill-opacity="0.6" stroke="#e9edf2" stroke-width="2.5" />
          <path d={CRACKS[danger] ?? ''} fill="none" stroke="#2b2f36" stroke-width="3" />
        </g>
      )}
    </Svg>
  );
}
