import { getInventionTree, getWarmthView, inEpilogue } from '../../core';
import type { GameState } from '../../core';
import { Sprite } from '../art/Sprite';
import { BottomSheet } from './BottomSheet';
import { doImproveWarmth, doResearch, game, inventionSheetOpen } from '../store';

type Invention = ReturnType<typeof getInventionTree>[number]['inventions'][number];

function InventionCard({ inv, s }: { inv: Invention; s: GameState }) {
  return (
    <button
      type="button"
      class={`invention invention-${inv.status === 'unlocked' ? 'done' : inv.status}${inv.victory ? ' invention-victory' : ''}`}
      disabled={inv.status !== 'ready'}
      onClick={() => doResearch(inv.id)}
    >
      {inv.victory && !inEpilogue(s) ? <span class="invention-victory-tag">勝利の発明</span> : null}
      <div class="invention-head">
        <span class="invention-name">{inv.name}</span>
        <span class={`invention-cost${inv.wisdomEnough ? '' : ' material-short'}`}>
          知恵{' '}
          {inv.discounted ? (
            <>
              <s>{inv.baseWisdomCost}</s> {inv.wisdomCost} <b class="invention-discount">半分！</b>
            </>
          ) : (
            inv.wisdomCost
          )}
        </span>
      </div>
      <p class="invention-desc">{inv.description}</p>
      {inv.materials.length > 0 ? (
        <p class="invention-materials">
          素材:{' '}
          {inv.materials.map((c) => (
            <span key={c.id} class={`material-cost${c.enough ? '' : ' material-short'}`}>
              <Sprite id={`icon.material.${c.id}`} size={16} />
              {c.name} {c.amount}
              {c.enough ? '' : `（持ち ${Math.floor(s.materials[c.id])}）`}
            </span>
          ))}
        </p>
      ) : null}
      {inv.requires.length > 0 || inv.minPopulation !== undefined ? (
        <p class="invention-req">
          前提:{' '}
          {inv.requires.map((r, i) => (
            <span key={r.id} class={r.done ? 'req-done' : 'req-todo'}>
              {i > 0 ? '、' : ''}
              {r.name}
            </span>
          ))}
          {inv.minPopulation !== undefined ? (
            <span class={s.members.length >= inv.minPopulation ? 'req-done' : 'req-todo'}>
              {inv.requires.length > 0 ? '、' : ''}人口 {inv.minPopulation} 人以上
            </span>
          ) : null}
        </p>
      ) : null}
      <p class="invention-state">
        {inv.status === 'unlocked' ? '解放済み' : inv.status === 'ready' ? '発明できる' : (inv.reason ?? '発明できない')}
      </p>
    </button>
  );
}

export function InventionSheet() {
  const s = game.value;
  if (!s || !inventionSheetOpen.value) return null;
  const close = () => (inventionSheetOpen.value = false);
  const tree = getInventionTree(s);
  // これから発明するものを先に、発明したものは最後にたたんで出す
  const done = tree.flatMap((tier) => tier.inventions.filter((inv) => inv.status === 'unlocked'));
  const warmth = getWarmthView(s);

  return (
    <BottomSheet
      title="発明"
      onClose={close}
      footer={
        <button type="button" class="btn btn-wide" onClick={close}>
          とじる
        </button>
      }
    >
      <p class="sheet-note">知恵: {s.wisdom.toFixed(1)}</p>
      {warmth ? (
        <section class="invention-tier">
          <h3 class="invention-tier-title">新しい時代の工夫</h3>
          <button type="button" class={`invention invention-${warmth.ok ? 'ready' : 'locked'}`} disabled={!warmth.ok} onClick={doImproveWarmth}>
            <div class="invention-head">
              <span class="invention-name">寒さへの工夫{warmth.level > 0 ? `（${warmth.level} 段）` : ''}</span>
              <span class={`invention-cost${warmth.wisdomEnough ? '' : ' material-short'}`}>知恵 {warmth.wisdom}</span>
            </div>
            <p class="invention-desc">冷えていく大地でも実る工夫を重ねる。1 段ごとに実り +{warmth.gainPercent}%。</p>
            <p class="invention-materials">
              素材:{' '}
              {warmth.materials.map((c) => (
                <span key={c.id} class={`material-cost${c.enough ? '' : ' material-short'}`}>
                  <Sprite id={`icon.material.${c.id}`} size={16} />
                  {c.name} {c.amount}
                </span>
              ))}
            </p>
            {warmth.reason ? <p class="invention-req">{warmth.reason}</p> : null}
          </button>
        </section>
      ) : null}
      {tree.map((tier) => {
        const open = tier.inventions.filter((inv) => inv.status !== 'unlocked');
        if (open.length === 0) return null;
        return (
          <section key={tier.tier} class="invention-tier">
            <h3 class="invention-tier-title">
              {tier.tier}　{tier.title}
            </h3>
            <ul class="invention-list">
              {open.map((inv) => <li key={inv.id}><InventionCard inv={inv} s={s} /></li>)}
            </ul>
          </section>
        );
      })}
      {done.length > 0 ? (
        <details class="invention-done-list">
          <summary>発明したもの（{done.length}）</summary>
          <ul class="invention-list">
            {done.map((inv) => <li key={inv.id}><InventionCard inv={inv} s={s} /></li>)}
          </ul>
        </details>
      ) : null}
    </BottomSheet>
  );
}
