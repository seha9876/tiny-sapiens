import type { EventDef } from '../core/types';

export const EVENTS: EventDef[] = [
  {
    id: 'bumper_crop', title: '豊作', weight: 10,
    condition: { seasons: ['spring', 'summer', 'autumn'] },
    outcomes: [{ text: '木の実がたわわに実っていた！みんなで拾い集めた。', tone: 'good', effects: [{ type: 'food', amount: 15 }, { type: 'abundance', amount: 0.1 }] }],
  },
  {
    id: 'beast_attack', title: '獣の襲来', weight: 8, condition: { minPopulation: 3 },
    outcomes: [
      { when: { assigned: { command: 'hunt', min: 2 } }, text: '獣が襲ってきたけれど、狩人たちが追い払った。お礼に肉が手に入った！', tone: 'good', effects: [{ type: 'food', amount: 8 }] },
      { text: '獣が襲ってきた！逃げる途中でケガ人が出てしまった。', tone: 'bad', effects: [{ type: 'injure', count: 1 }] },
    ],
  },
  {
    id: 'plague', title: '流行り病', weight: 5, condition: { minWeek: 24, minPopulation: 3 },
    outcomes: [
      { when: { hasInvention: 'fire' }, text: '病がはやったけれど、火のおかげで軽くすんだ。', tone: 'bad', effects: [{ type: 'healthAll', amount: -5 }] },
      { text: '病がはやって、みんなの具合が悪くなった…。', tone: 'bad', effects: [{ type: 'healthAll', amount: -12 }] },
    ],
  },
  {
    id: 'strange_stone', title: '不思議な石', weight: 6,
    outcomes: [{ text: '光る不思議な石を見つけた。みんなで眺めて、いろいろ思いついた。', tone: 'event', effects: [{ type: 'wisdom', amount: 3 }] }],
  },
  {
    id: 'wanderer', title: '迷い人', weight: 5, condition: { minPopulation: 2 },
    outcomes: [{ text: '道に迷った旅人がやってきて、そのまま仲間になった。', tone: 'good', effects: [{ type: 'join', count: 1 }] }],
  },
  {
    id: 'flood', title: '川の氾濫', weight: 5, condition: { seasons: ['spring', 'summer'] },
    outcomes: [{ text: '川があふれて、蓄えの一部が流されてしまった。', tone: 'bad', effects: [{ type: 'foodPercent', percent: -25 }, { type: 'abundance', amount: -0.1 }] }],
  },
  {
    id: 'herd', title: '獣の群れ', weight: 8, condition: { seasons: ['autumn'] },
    outcomes: [
      { when: { assigned: { command: 'hunt', min: 1 } }, text: '獣の群れが通りかかった！狩人たちが大物をしとめた。', tone: 'good', effects: [{ type: 'food', amount: 20 }] },
      { text: '獣の群れが通りかかったけれど、狩りに出ていなかったので見送った。', tone: 'info', effects: [] },
    ],
  },
  {
    id: 'tool_break', title: '道具の破損', weight: 6, condition: { minTools: 1 },
    outcomes: [{ text: '使っていた道具が割れてしまった。', tone: 'bad', effects: [{ type: 'tools', amount: -1 }] }],
  },
  {
    id: 'lightning_fire', title: '落雷の火', weight: 4, condition: { lacksInvention: 'fire' },
    outcomes: [{ text: '雷が木に落ちて火がついた！ふしぎな赤い光に、みんな見入った。', tone: 'event', effects: [{ type: 'wisdom', amount: 4 }] }],
  },
  {
    id: 'bitter_night', title: '極寒の夜', weight: 10, condition: { seasons: ['winter'] },
    outcomes: [
      { when: { hasInvention: 'fur_clothes' }, text: '凍える夜だったけれど、毛皮の服のおかげでへっちゃらだった。', tone: 'info', effects: [] },
      { text: '凍えるような夜で、みんなの体力が削られた…。', tone: 'bad', effects: [{ type: 'healthAll', amount: -10 }] },
    ],
  },
  {
    id: 'elder_tale', title: '長老の語り', weight: 8, condition: { hasElder: true },
    outcomes: [{ text: '長老が昔の話を聞かせてくれた。たくさんのことを学んだ。', tone: 'good', effects: [{ type: 'wisdom', amount: 2 }] }],
  },
];
