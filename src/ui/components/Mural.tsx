import type { ChronicleKind, GameState } from '../../core';
import { buildMural, type MuralScene } from '../../core/mural';
import { Sprite } from '../art/Sprite';
import type { SpriteId } from '../art/registry';

const SPRITES: Record<ChronicleKind, SpriteId> = {
  founding: 'icon.camp',
  named: 'member.adult',
  death: 'member.elder',
  birth: 'member.child',
  invention: 'icon.invention',
  migration: 'icon.migrate',
  hunt: 'animal.deer',
  event: 'icon.quest',
  winter: 'weather.snow',
  tribe: 'icon.population',
  camp: 'structure.plaza',
  blessing: 'icon.blessing',
  quest: 'icon.quest',
  legend: 'icon.legend',
};

/** 顔料の色 */
const HANDS = ['#8c3b22', '#5b3420', '#b5642c'];

function spriteOf(s: MuralScene): SpriteId {
  if (s.legend) return `legend.${s.legend}`;
  if (s.animal) return `animal.${s.animal}`;
  return SPRITES[s.kind];
}

/** 部族の歩みを、洞窟の壁画のように描く（終了画面） */
export function Mural({ state }: { state: GameState }) {
  const m = buildMural(state);
  return (
    <section class="mural" aria-label="部族の壁画">
      <h2 class="end-section-title">部族の壁画</h2>
      <div class="mural-wall">
        <ol class="mural-scenes">
          {m.scenes.map((s, i) => (
            <li key={i}>
              <span class="mural-figure"><Sprite id={spriteOf(s)} size={56} /></span>
              <b>{s.when}</b>
              <small>{s.text}</small>
            </li>
          ))}
        </ol>
        <div class="mural-hands" role="img" aria-label={`${m.hands}人の手形`}>
          {Array.from({ length: m.hands }, (_, i) => (
            <span key={i} class={`mural-hand mural-hand-${i % 5}`}><Sprite id="icon.hand" size={26} variant={HANDS[i % HANDS.length]} /></span>
          ))}
        </div>
      </div>
    </section>
  );
}
