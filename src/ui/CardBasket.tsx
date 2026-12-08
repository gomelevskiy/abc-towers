import type { DeckCard } from '../core/types';
import type { Block } from '../core/program';
import { basketCards } from '../core/deck';
import { ArrowIcon, RepeatIcon } from './icons';

const LABEL: Record<DeckCard, string> = { left: 'Влево', up: 'Вверх', down: 'Вниз', right: 'Вправо', repeat: 'Повтори' };

interface Props {
  deck: readonly DeckCard[];
  /** Лента: её стрелки — взятые из корзинки карточки. */
  blocks: readonly Block[];
  /** Места корзинки, занятые картами ленты (followTaken): пропадает именно нажатая карточка. */
  taken: readonly number[];
  disabled: boolean;
  /** Какая карточка трясётся (направление или 'repeat') и счётчик ударов — тряска повторяется. */
  shakeKey: string | null;
  shakeId: number;
  /** Подсказка 💡: мигает карточка этого вида (на колоде с 🔁 — карточка 🔁, §4.8). */
  pulse?: DeckCard | null;
  /** index — место карточки в корзинке. */
  onCard(card: DeckCard, index: number): void;
}

/**
 * «Корзинка карточек» (§4.8): вместо пульта — плетёная корзинка с карточками колоды. Взятая карточка
 * оставляет пунктирный след на своём месте; ⟲ и 🗑 возвращают её (остаток = колода минус лента).
 */
export function CardBasket({ deck, blocks, taken, disabled, shakeKey, shakeId, pulse = null, onCard }: Props) {
  const cards = basketCards(deck, blocks, taken);
  // Трясётся первая ещё не взятая карточка того же вида.
  const shaken = cards.findIndex((c) => !c.used && c.card === shakeKey);
  return (
    <div className="basket" role="group" aria-label="Корзинка">
      {cards.map(({ card, used }, i) =>
        used ? (
          <span key={i} className="basket__card basket__card--used" aria-hidden="true" />
        ) : (
          <button
            key={i === shaken ? `${i}-${shakeId}` : i}
            className={`basket__card${i === shaken ? ' shake' : ''}${card === pulse ? ' btn--pulse' : ''}`}
            disabled={disabled}
            onClick={() => onCard(card, i)}
            aria-label={LABEL[card]}
          >
            {card === 'repeat' ? <RepeatIcon /> : <ArrowIcon dir={card} />}
          </button>
        ),
      )}
    </div>
  );
}
