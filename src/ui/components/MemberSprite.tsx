import { getAgeStage } from '../../core';
import { memberVariant } from '../art/look';
import { Sprite } from '../art/Sprite';
import { game } from '../store';

/** 仲間のひとりを、その人の姿で描く（SPEC §8.3）。いなくなっていれば、ふつうの大人の絵 */
export function MemberSprite({ id, size, title }: { id: number; size: number; title?: string }) {
  const s = game.value;
  const m = s?.members.find((x) => x.id === id);
  if (!s || !m) return <Sprite id="member.adult" size={size} title={title} />;
  return <Sprite id={`member.${getAgeStage(m)}`} size={size} variant={memberVariant(s.seed, m)} title={title} />;
}
