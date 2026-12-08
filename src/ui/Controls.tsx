import { useEffect, useRef, type ReactNode } from 'react';
import type { Dir } from '../core/types';
import { REPEAT_TIMES, STEP_COUNTS } from '../core/program';
import type { EditAction } from '../core/editor';
import { ArrowIcon, BulbIcon, GiftIcon, PlayIcon, RepeatIcon, TrashIcon } from './icons';
import { StepBead } from '../theme/pony/Numbers';

/** «Шагомер» (§4.10): панель чисел 1–5 на месте стрелок пульта. */
export interface StepPanel {
  /** Стрелка нажата — вместо стрелок видны бусины-числа. */
  open: boolean;
  /** Подсказка 💡: мигает бусина этого числа. */
  pulse: number | null;
  onCount(n: number): void;
}

/** «Волшебная коробка» (§4.11): кнопка 🎁 рядом со стрелками. */
export interface GiftButton {
  /** 💡: мигает 🎁. */
  pulse: boolean;
  /** Нет — лента дана уровнем (кнопка видна, но не нажимается). */
  disabled: boolean;
  onGift(): void;
}

/** Какая кнопка пульта трясётся, когда действие отклонено: стрелка, 🔁 или ×N. */
export function buttonOf(action: EditAction): string | null {
  switch (action.type) {
    case 'dir':
      return action.dir;
    case 'repeat':
      return 'repeat';
    case 'times':
      return `times-${action.times}`;
    case 'count':
      return `count-${action.n}`;
    case 'gift':
      return 'gift';
    case 'undo':
      // «Волшебная коробка»: ⟲, когда снимать нечего, — отказ (на других уровнях ⟲ не отказывает).
      return 'undo';
    default:
      return null;
  }
}

interface Props {
  disabled: boolean;
  /** Стрелки выключены и когда дорожка уже дошла до замка (§3.2). */
  arrowsDisabled: boolean;
  /** Кнопка, которая трясётся (см. buttonOf). */
  shakeKey: string | null;
  /** Меняется при каждом ударе — чтобы тряска повторялась. */
  shakeId: number;
  undoPulse: boolean;
  /** Мигает ▶ — подсказка «дорожка готова, запускай» (§3.5). */
  goPulse: boolean;
  /** На уровне есть блок 🔁 (§3.4). */
  repeatAllowed: boolean;
  /** Рамка 🔁 открыта: на месте 🔁 — кнопки ×2 ×3 ×4, 🗑 и 💡 выключены. */
  repeatOpen: boolean;
  /** Мигает 🔁 — подсказка на уровне-лесенке. */
  repeatPulse: boolean;
  onDir(d: Dir): void;
  onUndo(): void;
  onClear(): void;
  onHint(): void;
  onGo(): void;
  onRepeat(): void;
  onTimes(times: number): void;
  /** «Корзинка карточек» (§4.8): корзинка вместо стрелок; 🔁 — её карточка, кнопки 🔁 нет (×N остаются). */
  basket?: ReactNode;
  /** «Шагомер» (§4.10): стрелка открывает панель чисел; без этого — обычный пульт. */
  steps?: StepPanel;
  /** Подсказка 💡 «шагомера»: мигает стрелка следующей карточки. */
  arrowPulse?: Dir | null;
  /** «Волшебная коробка»: кнопка 🎁 после стрелок. */
  gift?: GiftButton;
  /** Пульт уже 1000 px сжимается, как пульт с 🎁, — ряд помещается в 800 px. По умолчанию включено во всех районах. */
  compact?: boolean;
}

/** Рисованная стрелка «назад»: глифа ⟲ может не быть в шрифтах Windows. */
function UndoIcon() {
  return (
    <svg className="icon" viewBox="0 0 48 48" aria-hidden="true">
      <path
        d="M14 20 H30 a10 10 0 0 1 0 20 H20"
        fill="none"
        stroke="currentColor"
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M20 10 L10 20 L20 30" fill="none" stroke="currentColor" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * После смены набора кнопок (рамка 🔁 открылась или закрылась) нажатия инструментов какое-то время
 * игнорируются: второй щелчок двойного клика не должен попасть в новую кнопку.
 */
const SWITCH_GUARD_MS = 350;

const LAYOUT: { dir: Dir; label: string }[] = [
  { dir: 'left', label: 'Влево' },
  { dir: 'up', label: 'Вверх' },
  { dir: 'down', label: 'Вниз' },
  { dir: 'right', label: 'Вправо' },
];

export function Controls({
  disabled,
  arrowsDisabled,
  shakeKey,
  shakeId,
  undoPulse,
  goPulse,
  repeatAllowed,
  repeatOpen,
  repeatPulse,
  onDir,
  onUndo,
  onClear,
  onHint,
  onGo,
  onRepeat,
  onTimes,
  basket,
  steps,
  arrowPulse = null,
  gift,
  compact = true,
}: Props) {
  const switchedAt = useRef(0);
  /** Какой набор кнопок на месте: смена рамки 🔁 или панели чисел включает защиту от двойного клика. */
  const mode = repeatOpen ? 'repeat' : steps?.open ? 'count' : 'arrows';
  // Сравнение с прошлым значением, а не «первый рендер»: StrictMode запускает эффект дважды.
  const wasMode = useRef(mode);
  useEffect(() => {
    if (wasMode.current === mode) return;
    wasMode.current = mode;
    switchedAt.current = performance.now();
  }, [mode]);
  /** Обработчик кнопки-инструмента, который молчит сразу после смены набора кнопок. */
  const guarded = (fn: () => void) => () => {
    if (performance.now() - switchedAt.current < SWITCH_GUARD_MS) return;
    fn();
  };
  /** Трясущаяся кнопка получает новый key — анимация начинается заново при каждом ударе. */
  const shaken = (k: string) => (shakeKey === k ? { key: `${k}-${shakeId}`, shake: ' shake' } : { key: k, shake: '' });

  // Раскладка не меняется: ⟲ 🗑 💡 на своих местах, ×2 ×3 ×4 встают на место 🔁 (правее всех).
  return (
    <div
      className={
        basket ? 'controls controls--deck' : steps ? 'controls controls--steps' : gift ? 'controls controls--box' : compact ? 'controls controls--compact' : 'controls'
      }
    >
      <div className={repeatAllowed ? 'controls__tools controls__tools--repeat' : 'controls__tools'}>
        <button
          key={shaken('undo').key}
          className={`btn btn--tool${undoPulse ? ' btn--pulse' : ''}${shaken('undo').shake}`}
          disabled={disabled}
          onClick={guarded(onUndo)}
          aria-label="Назад"
        >
          <UndoIcon />
        </button>
        <button className="btn btn--tool" disabled={disabled || repeatOpen} onClick={guarded(onClear)} aria-label="Очистить">
          <TrashIcon />
        </button>
        <button className="btn btn--tool" disabled={disabled || repeatOpen} onClick={guarded(onHint)} aria-label="Подсказка">
          <BulbIcon />
        </button>
        {repeatOpen
          ? REPEAT_TIMES.map((n) => (
              <button
                key={shaken(`times-${n}`).key}
                className={`btn btn--times${shaken(`times-${n}`).shake}`}
                disabled={disabled}
                onClick={guarded(() => onTimes(n))}
                aria-label={`Повторить ${n} раза`}
              >
                ×{n}
              </button>
            ))
          : repeatAllowed &&
            !basket && (
              <button
                key={shaken('repeat').key}
                className={`btn btn--tool${repeatPulse ? ' btn--pulse' : ''}${shaken('repeat').shake}`}
                disabled={disabled}
                onClick={guarded(onRepeat)}
                aria-label="Повтори"
              >
                <RepeatIcon />
              </button>
            )}
      </div>
      {basket ? (
        <div className="controls__basket">{basket}</div>
      ) : steps?.open ? (
        // Бусины встают на место стрелок: второй щелчок двойного клика по стрелке не должен выбрать число.
        <div className="controls__arrows controls__counts">
          {STEP_COUNTS.map((n) => (
            <button
              key={shaken(`count-${n}`).key}
              className={`btn btn--count${steps.pulse === n ? ' btn--pulse' : ''}${shaken(`count-${n}`).shake}`}
              disabled={disabled}
              onClick={guarded(() => steps.onCount(n))}
              aria-label={`Шагов: ${n}`}
            >
              <StepBead n={n} className="count__bead" />
            </button>
          ))}
        </div>
      ) : (
        <div className="controls__arrows">
          {LAYOUT.map(({ dir, label }) => (
            <button
              key={shaken(dir).key}
              className={`btn btn--arrow${arrowPulse === dir ? ' btn--pulse' : ''}${shaken(dir).shake}`}
              disabled={disabled || arrowsDisabled}
              onClick={steps ? guarded(() => onDir(dir)) : () => onDir(dir)}
              aria-label={label}
            >
              <ArrowIcon dir={dir} />
            </button>
          ))}
          {gift && (
            <button
              key={shaken('gift').key}
              className={`btn btn--arrow btn--gift${gift.pulse ? ' btn--pulse' : ''}${shaken('gift').shake}`}
              disabled={disabled || gift.disabled}
              onClick={gift.onGift}
              aria-label="Подарок"
            >
              <GiftIcon />
            </button>
          )}
        </div>
      )}
      <button className={goPulse ? 'btn btn--go btn--pulse' : 'btn btn--go'} disabled={disabled} onClick={onGo} aria-label="Поехали">
        <PlayIcon className="icon icon--go" />
      </button>
    </div>
  );
}
