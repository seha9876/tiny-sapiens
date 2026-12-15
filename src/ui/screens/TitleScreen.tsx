import { useState } from 'preact/hooks';
import { getDifficultyDef, listAchievements, listDifficulties, type Difficulty } from '../../core';
import { Sprite } from '../art/Sprite';
import { AchievementsSheet } from '../components/AchievementsSheet';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { achievementsSheetOpen, continueGame, deleteAllData, meta, newGame, saveExists } from '../store';

export function TitleScreen() {
  const [confirming, setConfirming] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [seedText, setSeedText] = useState('');
  const has = saveExists.value;
  const difficulties = listDifficulties();
  const { achievements, best } = meta.value;
  const unlockedCount = listAchievements().filter((a) => achievements[a.id] !== undefined).length;
  const start = () => newGame(difficulty, seedText);

  return (
    <div class="title-screen">
      <div class="title-art">
        <Sprite id="bg.spring" width="100%" height="100%" class="tribe-bg" />
        <div class="title-cast">
          <Sprite id="member.elder" size={72} />
          <Sprite id="member.adult" size={84} />
          <Sprite id="member.child" size={60} />
        </div>
        <Sprite id="animal.mammoth" size={96} class="title-mammoth" />
      </div>
      <h1 class="title-logo">tiny sapiens</h1>
      <p class="title-sub">ちいさな部族を、新石器時代へ。</p>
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
        {has ? (
          <button type="button" class="btn btn-primary btn-big" onClick={continueGame}>
            つづきから
          </button>
        ) : null}
        <button
          type="button"
          class={`btn btn-big ${has ? '' : 'btn-primary'}`}
          onClick={() => (has ? setConfirming(true) : start())}
        >
          はじめから
        </button>
      </div>
      <button type="button" class="btn btn-achievements" onClick={() => (achievementsSheetOpen.value = true)}>
        <Sprite id="icon.trophy" size={22} /> 実績 {unlockedCount} / {listAchievements().length}
      </button>
      <p class="title-note">データはこの端末のブラウザにだけ保存されます。</p>
      {has ? (
        <button type="button" class="btn-text" onClick={() => setConfirmingDelete(true)}>
          セーブデータを消す
        </button>
      ) : null}
      <AchievementsSheet />
      {confirming ? (
        <ConfirmDialog
          message="いまのセーブデータは消えます。はじめからにしますか？"
          confirmLabel="はじめから"
          onCancel={() => setConfirming(false)}
          onConfirm={() => {
            setConfirming(false);
            start();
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
