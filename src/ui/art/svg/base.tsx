import type { ComponentChildren } from 'preact';

export interface SvgProps {
  width?: number | string;
  height?: number | string;
  title?: string;
  /** 見た目の差分（例: 'injured'） */
  variant?: string;
  class?: string;
}

export const palette = {
  ink: '#4a3426',
  skin: '#f3cfa6',
  skinShade: '#e6b887',
  cheek: '#f0a08a',
  hair: '#5b3a22',
  white: '#fffaf0',
  fur: '#b9803f',
  furLight: '#dba964',
  furDark: '#8a5a2b',
  stone: '#a9a49a',
  stoneDark: '#7d786e',
  leaf: '#7fb069',
  leafDark: '#5c8f4b',
  sky: '#cfeaf2',
  wood: '#8b6239',
};

interface BaseProps {
  props: SvgProps;
  viewBox: string;
  preserveAspectRatio?: string;
  children: ComponentChildren;
}

/** すべての SVG 部品が共通で使う外枠。サイズ・タイトル・class を受け持つ */
export function Svg({ props, viewBox, preserveAspectRatio, children }: BaseProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      width={props.width}
      height={props.height}
      class={props.class}
      preserveAspectRatio={preserveAspectRatio}
      role={props.title ? 'img' : undefined}
      aria-label={props.title}
      aria-hidden={props.title ? undefined : true}
      focusable="false"
    >
      {props.title ? <title>{props.title}</title> : null}
      {children}
    </svg>
  );
}
