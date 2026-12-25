import type { OpportunityView } from '../../core';
import { Sprite } from '../art/Sprite';

const WORK_LABELS: Record<OpportunityView['work'], string> = { gather: '採集', hunt: '狩猟', craft: '道具づくり', scout: '偵察', rest: '休養' };

/** 今週の好機（SPEC §29）。集める仕事・人数・ほうびを見せる */
export function OpportunityStrip({ v }: { v: OpportunityView }) {
  return (
    <div class={`chance${v.met ? ' chance-met' : ''}`} role="status">
      <Sprite id={`icon.cmd.${v.work}`} size={30} />
      <div title={v.text}>
        <span class="chance-head">
          <em>好機</em><b>{v.title}</b>
          <strong>{v.met ? 'そろった！' : `あと ${v.need - v.have} 人`}</strong>
        </span>
        <span class="chance-need">{WORK_LABELS[v.work]}に {v.need} 人で {v.reward}</span>
      </div>
    </div>
  );
}
