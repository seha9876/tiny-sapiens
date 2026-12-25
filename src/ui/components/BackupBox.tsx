import { useState } from 'preact/hooks';
import { exportBackup, importBackup, MAX_BACKUP_LENGTH } from '../../persistence/backup';
import { reloadAll, todayKey } from '../store';
import { ConfirmDialog } from './ConfirmDialog';

/** データの書き出しと読み込み（設定の中） */
export function BackupBox() {
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState<string | null>(null);

  const save = () => {
    const text = exportBackup(Date.now());
    if (!text) return setMessage('書き出せませんでした。');
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `tiny-sapiens-${todayKey()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setMessage('ファイルに書き出しました。');
  };

  const pick = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    input.value = '';
    setMessage('');
    if (!file) return;
    if (file.size > MAX_BACKUP_LENGTH * 3) return setMessage('ファイルが大きすぎます。');
    try {
      setPending(await file.text());
    } catch {
      setMessage('ファイルを読めませんでした。');
    }
  };

  const load = () => {
    const r = importBackup(pending ?? '');
    setPending(null);
    if (r.ok) reloadAll();
    else setMessage(r.reason);
  };

  return (
    <div class="backup">
      <b>バックアップ</b>
      <small>セーブ・実績・図鑑は、この端末のブラウザにだけあります。ファイルに書き出しておくと、別の端末にも移せます。</small>
      <div class="backup-actions">
        <button type="button" class="btn btn-small" onClick={save}>書き出す</button>
        <label class="btn btn-small backup-pick">
          読み込む
          <input type="file" accept="application/json,.json" onChange={(e) => void pick(e.currentTarget)} />
        </label>
      </div>
      {message ? <small role="status" class="backup-message">{message}</small> : null}
      {pending !== null ? (
        <ConfirmDialog message="いまのセーブ・実績・図鑑は、ファイルの中身に置き換わります。読み込みますか？" confirmLabel="読み込む" onCancel={() => setPending(null)} onConfirm={load} />
      ) : null}
    </div>
  );
}
