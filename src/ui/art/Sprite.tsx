import { ART_MODE } from './config';
import { registry, type SpriteId } from './registry';

export interface SpriteProps {
  id: SpriteId;
  /** 幅・高さの両方に使う（px）。width / height で個別指定も可 */
  size?: number | string;
  width?: number | string;
  height?: number | string;
  /** 見た目の差分。例: 'injured' */
  variant?: string;
  title?: string;
  class?: string;
}

/** 絵を描く唯一の入口。ART_MODE に応じて SVG か PNG を出す */
export function Sprite({ id, size, width, height, variant, title, class: className }: SpriteProps) {
  const entry = registry[id];
  const w = width ?? size;
  const h = height ?? size;
  if (ART_MODE === 'png' && entry.png) {
    return (
      <img
        src={entry.png}
        width={w}
        height={h}
        alt={title ?? ''}
        title={title}
        class={className}
        draggable={false}
      />
    );
  }
  const Svg = entry.svg;
  return <Svg width={w} height={h} variant={variant} title={title} class={className} />;
}
