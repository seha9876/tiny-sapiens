import type { ComponentChildren } from 'preact';
import { Svg, type SvgProps } from './base';

const VB = '0 0 48 48';

function Cloud({ fill = '#f4f6f8', dy = 0 }: { fill?: string; dy?: number }) {
  return (
    <g transform={`translate(0 ${dy})`} fill={fill}>
      <circle cx="17" cy="22" r="9" />
      <circle cx="28" cy="18" r="10" />
      <circle cx="36" cy="25" r="7" />
      <rect x="10" y="22" width="30" height="10" rx="5" />
    </g>
  );
}

function Rays({ cx, cy, r1, r2, color }: { cx: number; cy: number; r1: number; r2: number; color: string }) {
  const rays: ComponentChildren[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    rays.push(
      <line
        key={i}
        x1={cx + Math.cos(a) * r1}
        y1={cy + Math.sin(a) * r1}
        x2={cx + Math.cos(a) * r2}
        y2={cy + Math.sin(a) * r2}
      />,
    );
  }
  return (
    <g stroke={color} stroke-width="3" stroke-linecap="round">
      {rays}
    </g>
  );
}

export function WeatherSunny(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <Rays cx={24} cy={24} r1={15} r2={21} color="#f5b83a" />
      <circle cx="24" cy="24" r="11" fill="#ffd45a" />
      <circle cx="20.5" cy="22" r="1.4" fill="#4a3426" />
      <circle cx="27.5" cy="22" r="1.4" fill="#4a3426" />
      <path d="M21 27 q3 3 6 0" stroke="#4a3426" stroke-width="1.4" fill="none" stroke-linecap="round" />
    </Svg>
  );
}

export function WeatherRain(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <Cloud fill="#c4ced8" dy={-4} />
      <g stroke="#5a9bd5" stroke-width="3" stroke-linecap="round">
        <line x1="16" y1="33" x2="14" y2="40" />
        <line x1="25" y1="33" x2="23" y2="42" />
        <line x1="34" y1="33" x2="32" y2="40" />
      </g>
    </Svg>
  );
}

export function WeatherStorm(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <Cloud fill="#8d98a6" dy={-5} />
      <path d="M26 26 L18 38 H25 L22 47 L33 33 H26 L29 26 Z" fill="#ffd23f" stroke="#e0a800" stroke-width="1" stroke-linejoin="round" />
    </Svg>
  );
}

export function WeatherHeat(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <Rays cx={24} cy={22} r1={14} r2={20} color="#ee7b3a" />
      <circle cx="24" cy="22" r="10" fill="#ff9a4a" />
      <circle cx="20.5" cy="20.5" r="1.3" fill="#4a3426" />
      <circle cx="27.5" cy="20.5" r="1.3" fill="#4a3426" />
      <path d="M20.5 25.5 q3.5 -2.5 7 0" stroke="#4a3426" stroke-width="1.4" fill="none" stroke-linecap="round" />
      <path d="M10 42 q3 -3 6 0 t6 0 t6 0 t6 0" stroke="#ee7b3a" stroke-width="2.4" fill="none" stroke-linecap="round" />
    </Svg>
  );
}

export function WeatherColdsnap(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <g stroke="#6bb6e8" stroke-width="3.2" stroke-linecap="round">
        <line x1="24" y1="5" x2="24" y2="43" />
        <line x1="7.5" y1="14.5" x2="40.5" y2="33.5" />
        <line x1="7.5" y1="33.5" x2="40.5" y2="14.5" />
      </g>
      <g stroke="#6bb6e8" stroke-width="2.4" stroke-linecap="round" fill="none">
        <path d="M19 9 L24 14 L29 9" />
        <path d="M19 39 L24 34 L29 39" />
      </g>
      <circle cx="24" cy="24" r="4.5" fill="#e6f4fd" stroke="#6bb6e8" stroke-width="2" />
    </Svg>
  );
}

export function WeatherSnow(props: SvgProps) {
  return (
    <Svg props={props} viewBox={VB}>
      <Cloud fill="#dfe6ee" dy={-5} />
      <g fill="#8fc1e6">
        <circle cx="15" cy="35" r="2.6" />
        <circle cx="24" cy="40" r="2.6" />
        <circle cx="33" cy="35" r="2.6" />
        <circle cx="20" cy="45" r="1.8" />
        <circle cx="29" cy="45" r="1.8" />
      </g>
    </Svg>
  );
}
