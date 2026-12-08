import { useEffect, useMemo, useState } from 'react';
import { createHold, HOLD_MS } from '../parent/hold';
import { GearIcon } from './icons';

const R = 44;
const LEN = 2 * Math.PI * R;

interface Props {
  onOpen(): void;
  className?: string;
}

/**
 * Шестерёнка родительского меню (§6): открывается только удержанием 3 с,
 * кольцо вокруг заполняется по кругу. Отпустил раньше — сброс; простой клик ничего не делает.
 */
export function GearButton({ onOpen, className = '' }: Props) {
  const [holding, setHolding] = useState(false);
  const hold = useMemo(
    () =>
      createHold(HOLD_MS, () => {
        setHolding(false);
        onOpen();
      }),
    [onOpen],
  );
  useEffect(() => () => hold.cancel(), [hold]);

  const stop = () => {
    hold.cancel();
    setHolding(false);
  };

  return (
    <button
      className={`btn btn--round gear ${className}`}
      aria-label="Родительское меню (удерживайте 3 секунды)"
      onPointerDown={(e) => {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // захват указателя необязателен
        }
        setHolding(true);
        hold.start();
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
    >
      <GearIcon />
      <svg className="gear__ring" viewBox="0 0 100 100" aria-hidden="true">
        {holding && (
          <circle
            className="gear__arc"
            cx={50}
            cy={50}
            r={R}
            transform="rotate(-90 50 50)"
            style={{ strokeDasharray: LEN, strokeDashoffset: LEN, animationDuration: `${HOLD_MS}ms` }}
          />
        )}
      </svg>
    </button>
  );
}
