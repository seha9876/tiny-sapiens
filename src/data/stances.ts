import type { HuntStanceDef } from '../core/types';

/** 狩りの構え（SPEC §4.2）。毎週、狩りの前に選べる。次の週も同じ構えが続く */
export const HUNT_STANCES: HuntStanceDef[] = [
  { id: 'careful', name: '慎重', effect: '危険が半分・とれる量は少なめ', modifiers: [{ target: 'huntInjury', mult: 0.5 }, { target: 'hunt', mult: 0.82 }] },
  { id: 'normal', name: 'ふつう', effect: '' },
  { id: 'bold', name: '大胆', effect: 'とれる量が増える・危険で、土地もやせる', modifiers: [{ target: 'huntInjury', mult: 1.8 }, { target: 'hunt', mult: 1.25 }], abundanceCost: 0.015 },
];
