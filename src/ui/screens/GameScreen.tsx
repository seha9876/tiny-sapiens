import { useState } from 'preact/hooks';
import { AssignPanel } from '../components/AssignPanel';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { InventionSheet } from '../components/InventionSheet';
import { ResultSheet } from '../components/ResultSheet';
import { StatusBar } from '../components/StatusBar';
import { TribeView } from '../components/TribeView';
import { doMigrate } from '../store';

export function GameScreen() {
  const [confirmMigrate, setConfirmMigrate] = useState(false);
  return (
    <div class="game">
      <StatusBar />
      <TribeView />
      <AssignPanel onMigrate={() => setConfirmMigrate(true)} />
      <InventionSheet />
      <ResultSheet />
      {confirmMigrate ? (
        <ConfirmDialog
          message="新しい土地へ移住しますか？ 次の週は移動で、採集と狩猟がほとんどできません。"
          confirmLabel="移住する"
          onCancel={() => setConfirmMigrate(false)}
          onConfirm={() => {
            setConfirmMigrate(false);
            doMigrate();
          }}
        />
      ) : null}
    </div>
  );
}
