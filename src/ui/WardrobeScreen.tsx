import { useEffect, useRef, useState } from 'react';
import { stageOf, type Pet } from '../pet/pet';
import { ITEM_NAMES, ITEMS, SLOTS, type ItemId } from '../pet/outfit';
import type { PonyMood } from '../theme/pony/Pony';
import { HERO_NAMES } from '../theme/pony/Hero';
import { ItemArt } from '../theme/pony/Outfit';
import { PetFigure } from './PetFigure';
import { HomeIcon, LockIcon } from './icons';

/** Строка для взрослого (§7.3): одна, приглушённая, без имени героя. */
export const WARDROBE_HINT = 'Нажми на вещь, чтобы надеть или снять. Новая одежда открывается за пройденные районы.';

/** Радость после переодевания. */
const HAPPY_MS = 900;

interface Props {
  pet: Pet;
  xp: number;
  /** Стартовые вещи и награды из звёзд районов. */
  unlocked: readonly ItemId[];
  parentHints: boolean;
  /** Тап по открытой вещи: надеть или снять (в категории одна вещь). */
  onWear(item: ItemId): void;
  onHome(): void;
}

/**
 * Гардероб (§7.3): герой крупно, справа четыре полки — шапки, курточки, ботинки, очки. Открытая вещь — цветная,
 * тап надевает/снимает (надетая — в золотой рамке); закрытая — серый силуэт с замочком. Без текста для ребёнка.
 */
export function WardrobeScreen({ pet, xp, unlocked, parentHints, onWear, onHome }: Props) {
  const available = new Set(unlocked);
  const clothes = [...ITEMS.filter(({ id }) => available.has(id)), ...ITEMS.filter(({ id }) => !available.has(id))];
  const [mood, setMood] = useState<PonyMood>('idle');
  const [tick, setTick] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const tap = (id: ItemId) => {
    onWear(id);
    setMood('happy');
    setTick((n) => n + 1);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMood('idle'), HAPPY_MS);
  };

  return (
    <div className="wardrobe">
      <header className="wardrobe__top">
        <button className="btn btn--round" onClick={onHome} aria-label="Домик">
          <HomeIcon />
        </button>
        {parentHints && <p className="level__hint wardrobe__hint">{WARDROBE_HINT}</p>}
      </header>
      <div className="wardrobe__main">
        <div className="wardrobe__pet" aria-label={HERO_NAMES[pet.hero]}>
          <span key={tick} className={tick ? 'wardrobe__hop' : undefined}>
            <PetFigure stage={stageOf(xp)} color={pet.color} hero={pet.hero} size={360} mood={mood} />
          </span>
        </div>
        <div className="wardrobe__shelves">
          {SLOTS.map((slot) => (
            <div key={slot} className="wardrobe__shelf">
              {clothes.filter((i) => i.slot === slot).map(({ id }) => {
                const open = available.has(id);
                const on = pet.outfit[slot] === id;
                return (
                  <button
                    key={id}
                    className={`btn wardrobe__item${on ? ' wardrobe__item--on' : ''}${open ? '' : ' wardrobe__item--locked'}`}
                    disabled={!open}
                    aria-pressed={open ? on : undefined}
                    aria-label={open ? ITEM_NAMES[id] : 'Закрыто'}
                    onClick={() => tap(id)}
                  >
                    <svg className="wardrobe__art" viewBox="0 0 100 100" aria-hidden="true">
                      <ItemArt id={id} />
                    </svg>
                    {!open && <LockIcon className="icon wardrobe__lock" />}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
