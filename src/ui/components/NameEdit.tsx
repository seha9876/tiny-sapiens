import { useState } from 'preact/hooks';

interface Props {
  /** 今の名前（まだなければ空文字） */
  value: string;
  max: number;
  label: string;
  onSave: (name: string) => void;
}

/** 「名前を変える」ボタン。押すと入力欄になる */
export function NameEdit({ value, max, label, onSave }: Props) {
  const [text, setText] = useState<string | null>(null);
  if (text === null) {
    return (
      <button type="button" class="btn btn-small name-edit-open" onClick={() => setText(value)}>
        {label}
      </button>
    );
  }
  return (
    <form
      class="name-edit"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(text);
        setText(null);
      }}
    >
      <input class="seed-input" type="text" value={text} maxLength={max} aria-label={label} autocomplete="off" ref={(el) => el?.focus()} onInput={(e) => setText(e.currentTarget.value)} />
      <button type="submit" class="btn btn-small">決める</button>
    </form>
  );
}
