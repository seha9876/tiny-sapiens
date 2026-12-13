import { useState } from 'preact/hooks';
import { Sprite } from '../art/Sprite';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { continueGame, deleteAllData, newGame, saveExists } from '../store';

export function TitleScreen() {
  const [confirming, setConfirming] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const has = saveExists.value;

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
      <div class="title-actions">
        {has ? (
          <button type="button" class="btn btn-primary btn-big" onClick={continueGame}>
            つづきから
          </button>
        ) : null}
        <button
          type="button"
          class={`btn btn-big ${has ? '' : 'btn-primary'}`}
          onClick={() => (has ? setConfirming(true) : newGame())}
        >
          はじめから
        </button>
      </div>
      <p class="title-note">データはこの端末のブラウザにだけ保存されます。</p>
      {has ? (
        <button type="button" class="btn-text" onClick={() => setConfirmingDelete(true)}>
          セーブデータを消す
        </button>
      ) : null}
      {confirming ? (
        <ConfirmDialog
          message="いまのセーブデータは消えます。はじめからにしますか？"
          confirmLabel="はじめから"
          onCancel={() => setConfirming(false)}
          onConfirm={() => {
            setConfirming(false);
            newGame();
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
