import { useState } from 'preact/hooks';
import { getDailySetup, trialsUnlocked, type TrialId, getCodexView, getDifficultyDef, listAchievements, listDifficulties, listOrigins, listScenarios, type Difficulty, type OriginId } from '../../core';
import { crowdVariant } from '../art/look';
import { Sprite } from '../art/Sprite';
import { titleScene } from '../art/titleScene';
import { AchievementsSheet } from '../components/AchievementsSheet';
import { CodexSheet } from '../components/CodexSheet';
import { ContestGame, ContestSheet } from '../components/Contest';
import { ScenarioSheet } from '../components/ScenarioSheet';
import { RunsSheet } from '../components/RunsSheet';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { KeepsakeToggle } from '../components/KeepsakeView';
import { OriginPicker } from '../components/OriginPicker';
import { TrialPicker } from '../components/TrialPicker';
import {
  achievementsSheetOpen,
  codexSheetOpen,
  contestSheetOpen,
  runsSheetOpen,
  continueGame,
  deleteAllData,
  helpSheetOpen,
  meta,
  newDailyGame,
  newGame,
  saveExists,
  settingsSheetOpen,
  sideSave,
  scenarioSheetOpen,
  todayKey,
} from '../store';

export function TitleScreen() {
  /** セーブがあるときに確認中の始め方 */
  const [confirming, setConfirming] = useState<'new' | 'daily' | null>(null);
  const [originId, setOriginId] = useState<OriginId>('wanderers');
  const [trialIds, setTrialIds] = useState<TrialId[]>([]);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [seedText, setSeedText] = useState('');
  const has = saveExists.value;
  const side = sideSave.value;
  const difficulties = listDifficulties();
  const { achievements, best } = meta.value;
  const unlockedCount = listAchievements().filter((a) => achievements[a.id] !== undefined).length;
  const origins = listOrigins(achievements);
  // データを消したあとなど、選んでいた起源が未解放に戻っていたら旅の民にする
  const origin = origins.find((o) => o.id === originId)?.unlocked ? originId : 'wanderers';
  const canTrial = trialsUnlocked(achievements);
  const trials = canTrial ? trialIds : [];
  const scenarios = listScenarios(meta.value.scenarios);
  const today = todayKey();
  const todayBest = meta.value.daily[today];
  const start = (mode: 'new' | 'daily') => (mode === 'daily' ? newDailyGame() : newGame(difficulty, seedText, origin, trials));
  const request = (mode: 'new' | 'daily') => ((mode === 'daily' ? side : has) ? setConfirming(mode) : start(mode));

  return (
    <div class="title-screen">
      <div class="title-tools">
        <button type="button" class="title-round" aria-label="設定" onClick={() => (settingsSheetOpen.value = true)}>
          <Sprite id="icon.settings" size={24} />
        </button>
        <button type="button" class="title-round" aria-label="遊び方" onClick={() => (helpSheetOpen.value = true)}>
          <Sprite id="icon.help" size={24} />
        </button>
      </div>
      <div class="title-art">
        <Sprite id="bg.land" variant={titleScene(new Date(), meta.value.codex.region ?? [])} width="100%" height="100%" class="tribe-bg" />
        <div class="title-cast">
          <Sprite id="member.elder" size={72} variant={crowdVariant(1)} />
          <Sprite id="member.adult" size={84} variant={crowdVariant(2)} />
          <Sprite id="member.child" size={60} variant={crowdVariant(3)} />
        </div>
        <Sprite id="animal.mammoth" size={96} class="title-mammoth" />
      </div>
      <h1 class="title-logo">tiny sapiens</h1>
      <p class="title-sub">ちいさな部族を、新石器時代へ。</p>
      {has ? (
        <button type="button" class="btn btn-primary btn-big title-continue" onClick={() => continueGame()}>
          つづきから
        </button>
      ) : null}
      {side ? (
        <button type="button" class={`btn title-side ${has ? '' : 'btn-primary'}`} onClick={() => continueGame('side')}>
          {side} のつづき
        </button>
      ) : null}
      <section class="title-setup" aria-label="あたらしいゲームの設定">
        <div class="difficulty-chips" role="radiogroup" aria-label="難易度">
          {difficulties.map((d) => (
            <button
              type="button"
              role="radio"
              key={d.id}
              class={`difficulty-chip${difficulty === d.id ? ' difficulty-chip-on' : ''}`}
              aria-checked={difficulty === d.id}
              onClick={() => setDifficulty(d.id)}
            >
              <span class="difficulty-name">{d.name}</span>
              <small class="difficulty-best">最高点 {best[d.id] ?? '―'}</small>
            </button>
          ))}
        </div>
        <p class="difficulty-desc">{getDifficultyDef(difficulty).description}</p>
        <OriginPicker origins={origins} value={origin} onChange={setOriginId} />
        <KeepsakeToggle />
        <TrialPicker unlocked={canTrial} value={trials} onChange={setTrialIds} />
        <details class="seed-box">
          <summary>シードを指定</summary>
          <input
            class="seed-input"
            type="text"
            value={seedText}
            placeholder="数字でも言葉でも（空ならランダム）"
            aria-label="シード"
            autocomplete="off"
            onInput={(e) => setSeedText((e.currentTarget as HTMLInputElement).value)}
          />
          <small class="seed-help">同じシードと難易度なら、同じ部族と土地で始まります。</small>
        </details>
      </section>
      <div class="title-actions">
        <button type="button" class={`btn btn-big ${has || side ? '' : 'btn-primary'}`} onClick={() => request('new')}>
          はじめから
        </button>
        <button type="button" class="btn btn-daily" onClick={() => request('daily')}>
          <Sprite id="icon.calendar" size={32} />
          <span class="daily-text">
            <span class="daily-head">
              <b>今日の部族</b>
              <span>
                {today}
                {todayBest !== undefined ? ` ／ 最高点 ${todayBest}` : ''}
              </span>
            </span>
            <small>ふつう・{getDailySetup(today).label}。日替わりで、みんな同じはじまり</small>
          </span>
        </button>
      </div>
      <button type="button" class="btn btn-daily btn-scenario" onClick={() => (scenarioSheetOpen.value = true)}>
        <Sprite id="icon.quest" size={32} />
        <span class="daily-text">
          <span class="daily-head">
            <b>シナリオ</b>
            <span>★ {scenarios.reduce((t, x) => t + x.best, 0)} / {scenarios.length * 3}</span>
          </span>
          <small>10〜30 分で終わる、短い物語。★3 をめざそう</small>
        </span>
      </button>
      <button type="button" class="btn btn-daily btn-scenario" onClick={() => (contestSheetOpen.value = true)}>
        <Sprite id="icon.cmd.hunt" size={32} />
        <span class="daily-text">
          <span class="daily-head"><b>わざくらべ</b></span>
          <small>槍投げや石割りだけの 5 本勝負。すきま時間に</small>
        </span>
      </button>
      <button type="button" class="btn btn-achievements" onClick={() => (achievementsSheetOpen.value = true)}>
        <Sprite id="icon.trophy" size={22} /> 実績 {unlockedCount} / {listAchievements().length}
      </button>
      <div class="title-records">
        <button type="button" class="btn" onClick={() => (codexSheetOpen.value = true)}>
          <Sprite id="icon.chronicle" size={22} /> 図鑑 {getCodexView(meta.value.codex).percent}%
        </button>
        <button type="button" class="btn" onClick={() => (runsSheetOpen.value = true)}>
          <Sprite id="icon.tribe" size={22} variant="#d9774a" /> 歴代の部族
        </button>
      </div>
      <p class="title-note">データはこの端末のブラウザにだけ保存されます。</p>
      {has || side ? (
        <button type="button" class="btn-text" onClick={() => setConfirmingDelete(true)}>
          セーブデータを消す
        </button>
      ) : null}
      <AchievementsSheet />
      <CodexSheet />
      <RunsSheet />
      <ScenarioSheet />
      <ContestSheet />
      <ContestGame />
      {confirming ? (
        <ConfirmDialog
          message={confirming === 'daily' ? `「${side}」のつづきは消えます。はじめますか？` : 'いまのセーブデータは消えます。はじめからにしますか？'}
          confirmLabel="はじめる"
          onCancel={() => setConfirming(null)}
          onConfirm={() => {
            setConfirming(null);
            start(confirming);
          }}
        />
      ) : null}
      {confirmingDelete ? (
        <ConfirmDialog
          message="この端末に保存されたセーブデータをすべて消します。元には戻せません。消しますか？"
          confirmLabel="消す"
          onCancel={() => setConfirmingDelete(false)}
          onConfirm={() => {
            setConfirmingDelete(false);
            deleteAllData();
          }}
        />
      ) : null}
    </div>
  );
}
