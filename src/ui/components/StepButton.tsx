import { useEffect, useRef } from 'preact/hooks';

interface Props {
  label: string;
  text: string;
  disabled: boolean;
  onStep: () => void;
}

const HOLD_MS = 380;
const REPEAT_MS = 75;

/** ＋／− のボタン。押しっぱなしで続けて増減する */
export function StepButton({ label, text, disabled, onStep }: Props) {
  // 続けて呼ぶあいだも、いつも最新の onStep を使う
  const step = useRef(onStep);
  step.current = onStep;
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const held = useRef(false);

  const stop = () => {
    clearTimeout(timer.current);
    timer.current = undefined;
  };
  const start = () => {
    held.current = false;
    stop();
    const repeat = () => {
      held.current = true;
      step.current();
      timer.current = setTimeout(repeat, REPEAT_MS);
    };
    timer.current = setTimeout(repeat, HOLD_MS);
  };
  useEffect(() => stop, []);
  useEffect(() => {
    if (disabled) stop();
  }, [disabled]);

  return (
    <button
      type="button"
      class="step-btn"
      aria-label={label}
      disabled={disabled}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      onClick={() => {
        // 押しっぱなしのあとの click は、数えない
        if (held.current) held.current = false;
        else onStep();
      }}
    >
      {text}
    </button>
  );
}
