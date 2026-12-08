import type { Dir } from '../core/types';
import { ArrowIcon, GiftIcon } from './icons';

interface Props {
  box: readonly Dir[];
  /** Сколько слотов в коробке. */
  size: number;
  /** Коробка дана уровнем: её не выбрать и не изменить (бант завязан). */
  locked: boolean;
  /** Стрелки пульта идут в коробку — рамка светится. */
  chosen: boolean;
  /** Коробку можно выбрать нажатием (уровни, где наполняют и ленту, и коробку). */
  selectable: boolean;
  /** Текущая стрелка коробки на прогоне (внутри карточки 🎁). */
  active: number | null;
  /** Стрелка коробки, на которой ошибка, — мигает после прогона. */
  hinted: number | null;
  /** Коробку сейчас нельзя выбрать нажатием (идёт прогон). */
  disabled: boolean;
  onSelect(): void;
}

/**
 * «Волшебная коробка» (§4.11): короткая лента в рамке-подарке под главной лентой. Слева — бант-подарок,
 * в слотах — стрелки; пустые слоты пунктирные. На прогоне подсвечивается текущая стрелка коробки.
 */
export function GiftBoxStrip({ box, size, locked, chosen, selectable, active, hinted, disabled, onSelect }: Props) {
  const cls = ['giftbox', chosen && 'giftbox--chosen', locked && 'giftbox--locked', selectable && 'giftbox--selectable']
    .filter(Boolean)
    .join(' ');
  const slots = Array.from({ length: locked ? box.length : size }, (_, i) => {
    const d = box[i];
    if (!d) return <span key={i} className="giftbox__slot giftbox__slot--empty" />;
    const slot = [
      'strip__chip giftbox__slot',
      active === i && 'strip__chip--active',
      hinted === i && 'strip__chip--hint',
    ]
      .filter(Boolean)
      .join(' ');
    return (
      <span key={i} className={slot}>
        <ArrowIcon dir={d} className="strip__arrow" />
      </span>
    );
  });
  const body = (
    <>
      <span className="giftbox__bow">
        <GiftIcon className="giftbox__icon" />
      </span>
      {slots}
    </>
  );
  return selectable ? (
    <button className={cls} onClick={onSelect} disabled={disabled} aria-label="Коробка" aria-pressed={chosen}>
      {body}
    </button>
  ) : (
    <div className={cls} aria-label="Коробка">
      {body}
    </div>
  );
}
