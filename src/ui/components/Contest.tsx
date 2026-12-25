import { useState } from 'preact/hooks';
import { CONTEST_MAX, CONTEST_ROUNDS, CONTESTS, contestRound, contestShareText, knapState, scoreBerries, trackState, type ContestId } from '../../core';
import { Sprite } from '../art/Sprite';
import type { SpriteId } from '../art/registry';
import { playSound } from '../audio/sound';
import { contest, contestSheetOpen, doFinishContest, meta, startContest } from '../store';
import { BerryPlay } from './BerryGame';
import { BottomSheet } from './BottomSheet';
import { KnapPlay } from './KnapGame';
import { ShareBox } from './ShareBox';
import { SpearPlay } from './SpearGame';
import { TrackPlay } from './TrackGame';

const ICONS: Record<ContestId, SpriteId> = { spear: 'icon.cmd.hunt', berry: 'berry.ripe', knap: 'stone.core', track: 'icon.cmd.scout' };

/** わざくらべの一覧（SPEC §37） */
export function ContestSheet() {
  if (!contestSheetOpen.value) return null;
  const close = () => (contestSheetOpen.value = false);
  return (
    <BottomSheet title="わざくらべ" onClose={close} footer={<button type="button" class="btn btn-wide" onClick={close}>とじる</button>}>
      <p class="sheet-note">だんだん手ごわくなる 5 本勝負。1 本 3 点、{CONTEST_MAX} 点満点。部族の物語には影響しません。</p>
      <ul class="choice-list">
        {CONTESTS.map((c) => (
          <li key={c.id}>
            <button type="button" class="choice contest-pick" onClick={() => startContest(c.id)}>
              <Sprite id={ICONS[c.id]} size={44} />
              <span><span class="choice-label">{c.name}</span><small class="choice-hint">{c.text}</small></span>
              <b class="contest-best"><small>最高</small>{meta.value.contests[c.id] ?? '―'}</b>
            </button>
          </li>
        ))}
      </ul>
    </BottomSheet>
  );
}

/** 遊んでいるあいだの画面 */
export function ContestGame() {
  const c = contest.value;
  return c ? <Match key={c.seed} id={c.id} seed={c.seed} /> : null;
}

function Match({ id, seed }: { id: ContestId; seed: number }) {
  const [points, setPoints] = useState<number[]>([]);
  const [isBest, setIsBest] = useState(false);
  const total = points.reduce((a, b) => a + b, 0);
  const quit = () => (contest.value = null);

  if (points.length >= CONTEST_ROUNDS) {
    return (
      <div class="spear-root" role="dialog" aria-modal="true" aria-label="わざくらべの結果">
        <div class="spear-card">
          <h2>{CONTESTS.find((c) => c.id === id)!.name} 5 本勝負</h2>
          <p class="contest-total"><b>{total}</b> / {CONTEST_MAX} 点</p>
          {isBest ? <p class="contest-new">いちばんよい記録！</p> : null}
          <ol class="contest-points">{points.map((p, i) => <li key={i}><small>{i + 1} 本目</small><b>{p}</b></li>)}</ol>
          <ShareBox text={contestShareText(id, points)} />
          <div class="berry-actions">
            <button type="button" class="btn" onClick={() => { quit(); contestSheetOpen.value = true; }}>ほかのわざ</button>
            <button type="button" class="btn btn-primary" onClick={() => startContest(id)}>もう一度</button>
          </div>
        </div>
      </div>
    );
  }

  const add = (grade: number) => {
    const next = [...points, grade];
    setPoints(next);
    if (next.length < CONTEST_ROUNDS) return;
    setIsBest(doFinishContest(id, next.reduce((a, b) => a + b, 0)));
    playSound('good');
  };
  const n = points.length;
  const r = contestRound(id, seed, n);
  const common = { onQuit: quit, round: `${n + 1} 本目・${total} 点` };
  switch (r.id) {
    case 'spear': return <SpearPlay key={n} {...common} view={r.view} onFinish={add} />;
    case 'berry': return <BerryPlay key={n} {...common} view={r.view} onFinish={(picked) => add(scoreBerries(r.view.items, picked).grade)} />;
    case 'knap': return <KnapPlay key={n} {...common} view={r.view} stone={r.stone} onFinish={(blows) => add(knapState(r.stone, blows).grade)} />;
    case 'track': return <TrackPlay key={n} {...common} view={r.view} onFinish={(taps) => add(trackState(r.view.path, taps).grade)} />;
  }
}
