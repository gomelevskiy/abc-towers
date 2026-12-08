import { useEffect, useRef } from 'react';
import type { Dir } from '../core/types';
import { blockSteps, locate, type Block } from '../core/program';
import { ArrowIcon, GiftIcon, RepeatIcon } from './icons';
import { StepBead, UnknownBead } from '../theme/pony/Numbers';

interface Props {
  blocks: readonly Block[];
  /** Текущий шаг прогона (индекс в раскрытой дорожке). */
  active: number | null;
  /** Открыта ли последняя рамка 🔁. */
  open: boolean;
  /** «Почини дорожку»: стрелки ленты нажимаются. */
  selectable: boolean;
  selected: number | null;
  /** Стрелки с этого индекса пони пройти не может — они бледные. */
  validLength: number;
  /** Подсказка: неверная стрелка мигает. */
  hinted: number | null;
  onSelect(index: number): void;
  /** Подпись ленты для чтения с экрана; null — без подписи (лента внутри подписанной карточки). */
  label?: string | null;
  /** «Шагомер» (§4.10): стрелка нажата, число ещё не выбрано — в конце ленты пунктирная карточка «→ ?». */
  pending?: Dir | null;
  /** «Волшебная коробка» (§4.11): стрелки коробки — сколько шагов делает карточка 🎁. */
  box?: readonly Dir[];
  /** «Волшебная коробка»: стрелки идут в эту ленту — она светится. */
  chosen?: boolean;
  /** «Волшебная коробка»: нажатие на ленту выбирает её. */
  onChoose?: () => void;
}

export function ProgramStrip({
  blocks,
  active,
  open,
  selectable,
  selected,
  validLength,
  hinted,
  onSelect,
  label = 'Программа',
  pending = null,
  box = [],
  chosen = false,
  onChoose,
}: Props) {
  const activeRef = useRef<HTMLElement>(null);
  const at = active === null ? null : locate(blocks, active, box);

  // Во время прогона держим текущую стрелку в поле зрения, если лента не помещается.
  useEffect(() => {
    activeRef.current?.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' });
  }, [active]);

  /** Индекс первого шага каждого блока в раскрытой дорожке. */
  const starts: number[] = [];
  blocks.reduce((from, b) => {
    starts.push(from);
    return from + blockSteps(b, box);
  }, 0);

  function chip(d: Dir, key: string, step: number, isActive: boolean) {
    const cls = [
      'strip__chip',
      isActive && 'strip__chip--active',
      step === selected && 'strip__chip--selected',
      step === hinted && 'strip__chip--hint',
      step >= validLength && 'strip__chip--faded',
    ]
      .filter(Boolean)
      .join(' ');
    const ref = isActive ? (el: HTMLElement | null) => void (activeRef.current = el) : undefined;
    if (selectable && step <= validLength) {
      return (
        <button key={key} ref={ref} className={cls} onClick={() => onSelect(step)} aria-label="Стрелка">
          <ArrowIcon dir={d} className="strip__arrow" />
        </button>
      );
    }
    return (
      <span key={key} ref={ref} className={cls}>
        <ArrowIcon dir={d} className="strip__arrow" />
      </span>
    );
  }

  /** Карточка «стрелка с числом»: стрелка и бусина-цифра с точками; подсвечена все свои шаги. */
  function card(d: Dir, n: number, i: number) {
    const isActive = at?.block === i;
    const ref = isActive ? (el: HTMLElement | null) => void (activeRef.current = el) : undefined;
    // Карточка мигает, если на одном из её шагов ошибка (перебор шагов, §4.10); бледная — если герой до неё не дойдёт.
    const cls = [
      'strip__chip strip__chip--card',
      isActive && 'strip__chip--active',
      hinted !== null && hinted >= starts[i] && hinted < starts[i] + n && 'strip__chip--hint',
      starts[i] >= validLength && 'strip__chip--faded',
    ]
      .filter(Boolean)
      .join(' ');
    return (
      <span key={i} ref={ref} className={cls}>
        <ArrowIcon dir={d} className="strip__arrow" />
        <StepBead n={n} className="strip__bead" />
      </span>
    );
  }

  /** Карточка 🎁: подсвечена все шаги коробки; мигает, если ошибка на одном из них (§4.11). */
  function gift(i: number) {
    const isActive = at?.block === i;
    const ref = isActive ? (el: HTMLElement | null) => void (activeRef.current = el) : undefined;
    // Пустая коробка: 🎁 не делает шагов — карточка бледная и не мигает (её шаг — у следующей карточки).
    const cls = [
      'strip__chip strip__chip--gift',
      isActive && 'strip__chip--active',
      hinted !== null && hinted >= starts[i] && hinted < starts[i] + box.length && 'strip__chip--hint',
      (box.length === 0 || starts[i] >= validLength) && 'strip__chip--faded',
    ]
      .filter(Boolean)
      .join(' ');
    return (
      <span key={i} ref={ref} className={cls} aria-label="Подарок">
        <GiftIcon className="strip__arrow" />
      </span>
    );
  }

  return (
    <div
      className={chosen ? 'strip strip--chosen' : 'strip'}
      aria-label={label ?? undefined}
      {...(onChoose
        ? { role: 'button', tabIndex: 0, 'aria-pressed': chosen, onClick: onChoose, onKeyDown: (e: { key: string }) => (e.key === 'Enter' || e.key === ' ') && onChoose() }
        : {})}
    >
      {blocks.map((b, i) =>
        b.kind === 'gift' ? (
          gift(i)
        ) : b.kind === 'dir' && b.n !== undefined ? (
          card(b.dir, b.n, i)
        ) : b.kind === 'dir' ? (
          chip(b.dir, String(i), starts[i], at?.block === i)
        ) : (
          <span key={i} className={open && i === blocks.length - 1 ? 'strip__frame strip__frame--open' : 'strip__frame'}>
            <span className="strip__badge strip__badge--icon">
              <RepeatIcon />
            </span>
            {b.pattern.map((d, j) => chip(d, `${i}-${j}`, starts[i] + j, at?.block === i && at.inner === j))}
            <span className="strip__badge">{open && i === blocks.length - 1 ? '×?' : `×${b.times}`}</span>
          </span>
        ),
      )}
      {pending && (
        <span className="strip__chip strip__chip--card strip__chip--pending">
          <ArrowIcon dir={pending} className="strip__arrow" />
          <UnknownBead className="strip__bead" />
        </span>
      )}
    </div>
  );
}
