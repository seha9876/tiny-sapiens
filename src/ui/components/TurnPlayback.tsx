import { useEffect, useState } from 'preact/hooks';
import type { Scene } from '../../core';
import { crowdVariant } from '../art/look';
import { Sprite } from '../art/Sprite';
import type { SpriteId } from '../art/registry';
import { playSound, type SoundId } from '../audio/sound';
import { finishPlayback, playback, settings } from '../store';

type Phase = 'prelude' | 'reveal';

const PRELUDE_MS = 1600;
const HUNT_PRELUDE_MS = 2000;
const REVEAL_MS = 1600;

const SCENE_ICON: Record<string, SpriteId> = {
  gather: 'icon.cmd.gather',
  craft: 'icon.cmd.craft',
  scout: 'icon.cmd.scout',
  hunger: 'icon.food',
  weather: 'icon.population',
};

function startPhase(scene: Scene): Phase {
  return scene.prelude ? 'prelude' : 'reveal';
}

/** 「はやい」のときの、待ち時間の割合 */
const FAST_RATE = 0.45;

/** 場面ごとの効果音。溜めのあいだは、狩りの足音と「おや？」だけ */
function sceneSound(scene: Scene, phase: Phase): SoundId | null {
  if (phase === 'prelude') return scene.kind === 'hunt' ? (scene.legend ? 'legend' : 'hunt_wait') : scene.kind === 'event' ? 'event' : null;
  const bad = scene.entries.some((e) => e.tone === 'bad');
  switch (scene.kind) {
    case 'gather': return 'gather';
    case 'craft': return 'craft';
    case 'hunt': return bad ? 'hurt' : isSuccess(scene) ? 'hunt_win' : scene.legend ? 'hurt' : 'hunt_miss';
    case 'death': return 'death';
    case 'birth': return 'birth';
    case 'quest': return 'quest';
    case 'season': return 'season';
    case 'hunger': return 'bad';
    case 'event': return bad ? 'bad' : scene.entries[0]?.tone === 'good' ? 'good' : null;
    default: return null;
  }
}

function isSuccess(scene: Scene): boolean {
  return scene.entries[0]?.tone === 'good';
}

function Stage({ scene, phase }: { scene: Scene; phase: Phase }) {
  const waiting = phase === 'prelude';
  const crew = Math.min(4, Math.max(1, scene.crew ?? 1));
  if (scene.kind === 'quest') {
    return (
      <div class="pb-stage">
        <span class={waiting ? 'pb-bob' : 'pb-pop'}><Sprite id="icon.quest" size={84} /></span>
      </div>
    );
  }
  if (scene.kind === 'hunt' && scene.animal) {
    const ok = isSuccess(scene);
    const animalClass = waiting ? 'pb-sway' : scene.legend && !ok ? 'pb-hit' : ok ? 'pb-fall' : 'pb-run-away';
    return (
      <div class="pb-stage pb-hunt">
        <div class="pb-crew">
          {Array.from({ length: crew }, (_, i) => (
            <span key={i} class={waiting ? 'pb-bob' : ''} style={{ animationDelay: `${i * 0.12}s` }}>
              <Sprite id="member.adult" size={44} variant={crowdVariant(i)} />
            </span>
          ))}
        </div>
        <span class={`pb-animal ${animalClass}`}>
          <Sprite id={scene.legend ? `legend.${scene.legend}` : `animal.${scene.animal}`} size={scene.legend ? 128 : 84} />
        </span>
      </div>
    );
  }
  if (scene.kind === 'event') {
    return (
      <div class={`pb-stage ${waiting ? 'pb-shake' : 'pb-pop'}`}>
        <span class="pb-bang" aria-hidden="true">{waiting ? '！' : '！？'}</span>
      </div>
    );
  }
  if (scene.kind === 'death') {
    return (
      <div class="pb-stage">
        <span class="pb-gray"><Sprite id="member.adult" size={72} /></span>
      </div>
    );
  }
  if (scene.kind === 'birth') {
    return (
      <div class="pb-stage">
        <span class="pb-pop"><Sprite id="member.child" size={72} /></span>
      </div>
    );
  }
  if (scene.kind === 'season') {
    return (
      <div class="pb-stage pb-season">
        <span class={waiting ? 'pb-bob' : 'pb-pop'}><Sprite id="weather.snow" size={72} /></span>
        <div class="pb-crew">
          {Array.from({ length: crew }, (_, i) => (
            <span key={i} class={waiting ? 'pb-bob' : ''} style={{ animationDelay: `${i * 0.12}s` }}>
              <Sprite id="member.adult" size={44} variant={crowdVariant(i)} />
            </span>
          ))}
        </div>
      </div>
    );
  }
  const icon = SCENE_ICON[scene.kind] ?? 'icon.population';
  return (
    <div class="pb-stage">
      <span class={waiting ? 'pb-bob' : 'pb-pop'}>
        <Sprite id={icon} size={72} />
      </span>
    </div>
  );
}

let playbackSerial = 0;
const serials = new WeakMap<Scene[], number>();

export function TurnPlayback() {
  const scenes = playback.value;
  if (!scenes || scenes.length === 0) return null;
  // 再生ごとに作り直し、最初のフレームから正しい段階で始める（結果が一瞬見えないように）
  let key = serials.get(scenes);
  if (key === undefined) {
    key = ++playbackSerial;
    serials.set(scenes, key);
  }
  return <Player key={key} scenes={scenes} />;
}

function Player({ scenes }: { scenes: Scene[] }) {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>(() => startPhase(scenes[0]!));
  const scene = scenes[index];

  useEffect(() => {
    if (!scene) return;
    const sound = sceneSound(scene, phase);
    if (sound) playSound(sound);
    const rate = settings.value.speed === 'fast' ? FAST_RATE : 1;
    const ms = rate * ( phase === 'prelude' ? (scene.kind === 'hunt' ? HUNT_PRELUDE_MS : PRELUDE_MS) : REVEAL_MS);
    const id = setTimeout(() => advance(), ms);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, phase]);

  if (!scene) return null;

  function advance() {
    const list = scenes;
    if (phase === 'prelude') {
      setPhase('reveal');
    } else if (index + 1 < list.length) {
      setIndex(index + 1);
      setPhase(startPhase(list[index + 1]!));
    } else {
      finishPlayback();
    }
  }

  const waiting = phase === 'prelude';
  const ok = isSuccess(scene);
  return (
    <div class="playback-root" role="dialog" aria-label="今週のようす" onClick={advance}>
      <button
        type="button"
        class="playback-skip"
        onClick={(e) => {
          e.stopPropagation();
          finishPlayback();
        }}
      >
        スキップ
      </button>
      <div class={`playback-card playback-${scene.kind} ${!waiting ? (ok ? 'is-ok' : 'is-ng') : ''}`}>
        <Stage scene={scene} phase={phase} />
        <div class="playback-text" role="status" aria-live="polite">
          {waiting ? (
            <p class="playback-prelude">
              {scene.prelude?.replace(/…+$/, '')}
              <span class="pb-dots" aria-hidden="true"><i>・</i><i>・</i><i>・</i></span>
            </p>
          ) : (
            <ul class="log-list playback-results">
              {scene.entries.map((e, i) => (
                <li key={i} class={`log log-${e.tone} pb-pop`} style={{ animationDelay: `${i * 0.15}s` }}>
                  {e.text}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div class="playback-dots" aria-hidden="true">
        {scenes.map((_, i) => (
          <span key={i} class={i === index ? 'on' : i < index ? 'done' : ''} />
        ))}
        <small>{index + 1} / {scenes.length}</small>
      </div>
    </div>
  );
}
