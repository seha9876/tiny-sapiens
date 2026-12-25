import { getCaveView } from '../../core';
import { MemberSprite } from './MemberSprite';
import { Sprite } from '../art/Sprite';
import { caveOpen, doEnterCave, doGoDeeper, doLeaveCave, game, pendingLog, playback } from '../store';
import { BottomSheet } from './BottomSheet';

/** 洞窟たんけん（SPEC §30）。もぐっているあいだは、引き返すまで閉じられない */
export function CaveSheet() {
  const s = game.value;
  if (!s || playback.value !== null || pendingLog.value.length > 0) return null;
  if (!s.cave && !caveOpen.value) return null;
  const v = getCaveView(s);
  const close = () => (caveOpen.value = false);
  const a = v.active;
  if (!a) {
    return (
      <BottomSheet title="洞窟たんけん" onClose={close} footer={<button type="button" class="btn btn-wide" onClick={close}>とじる</button>}>
        <div class="cave-scene"><Sprite id="bg.cave" width="100%" height="100%" /></div>
        <p class="event-text">ネームドを 1 人、洞窟へ送り出す。奥へ行くほど、よいものがあり、危なくもなる。しくじると、持ち物の半分をなくし、ケガをして帰ってくる。</p>
        <ul class="choice-list">
          {v.heroes.map((h) => (
            <li key={h.id}>
              <button type="button" class={`choice cave-hero${v.ok ? '' : ' choice-off'}`} disabled={!v.ok} onClick={() => doEnterCave(h.id)}>
                <MemberSprite id={h.id} size={40} />
                <span><span class="choice-label">{h.name}</span><small class="choice-hint">偵察 Lv{h.scoutLevel}（高いほど安全） ・ 体力 {h.health}</small></span>
              </button>
            </li>
          ))}
        </ul>
        <small class="rite-cost">{v.ok ? `食料 ${v.cost} を持たせる` : v.reason}</small>
      </BottomSheet>
    );
  }
  return (
    <BottomSheet
      title={a.depth === 0 ? '洞窟の入り口' : `洞窟 ${a.depth} の間`}
      footer={<button type="button" class="btn btn-wide" onClick={doLeaveCave}>{a.loot ? `引き返す（${a.loot}）` : '引き返す'}</button>}
    >
      <div class="cave-scene" key={a.depth}>
        <Sprite id="bg.cave" width="100%" height="100%" />
        <span class="cave-walker"><MemberSprite id={a.heroId} size={64} title={a.hero} /></span>
      </div>
      <p class="cave-depth" aria-label={`${a.maxDepth} の間のうち ${a.depth} まで来た`}>
        {Array.from({ length: a.maxDepth }, (_, i) => <i key={i} class={i < a.depth ? 'on' : ''} />)}
      </p>
      <p class="event-text">{a.found ? <b class="cave-found">{a.found}</b> : null}{a.hero}の前に、道が 2 つある。どうする？</p>
      <ul class="choice-list">
        {a.paths.map((p, i) => (
          <li key={i}>
            <button type="button" class="choice" onClick={() => doGoDeeper(i)}>
              <span class="choice-label">{i === 0 ? '左の道' : '右の道'} <em class={`cave-risk cave-${p.risk}`}>{p.riskLabel}</em></span>
              <small class="choice-hint">{p.sign}</small>
            </button>
          </li>
        ))}
      </ul>
    </BottomSheet>
  );
}
