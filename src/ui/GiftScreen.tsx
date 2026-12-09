import { useEffect, useState } from 'react';
import { stageOf, type Pet } from '../pet/pet';
import type { ItemId } from '../pet/outfit';
import { ItemArt } from '../theme/pony/Outfit';
import { PetFigure } from './PetFigure';
import { PlayIcon, STAR_PATH } from './icons';

/** Коробка падает, качается, крышка слетает, вещь поднимается — потом появляется кнопка (§7.3). */
export const GIFT_READY_MS = 2100;

interface Props {
  item: ItemId;
  pet: Pet;
  xp: number;
  /** Дальше — туда, куда ребёнок шёл с экрана уровня. */
  onDone(): void;
}

const SPARKS = [-70, -35, 0, 35, 70, 110, 250, 290];

/**
 * Подарок за пройденный район (§7.3): после экрана победы, без текста. Коробка открывается анимацией, из неё
 * поднимается вещь; рядом герой. Вещь становится доступна в домашнем гардеробе.
 */
export function GiftScreen({ item, pet, xp, onDone }: Props) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), GIFT_READY_MS);
    return () => clearTimeout(t);
  }, []);
  const stage = stageOf(xp);

  return (
    <div className="gift">
      <div className="gift__stage">
        <div className="gift__box" aria-hidden="true">
          <svg className="gift__crate" viewBox="0 0 200 200">
            <path d="M30 92 H 170 V 178 C 170 184 166 188 160 188 H 40 C 34 188 30 184 30 178 Z" fill="#f9a8d4" stroke="#5b3a8c" strokeWidth={6} strokeLinejoin="round" />
            <path d="M86 92 H 114 V 188 H 86 Z" fill="#fde047" stroke="#5b3a8c" strokeWidth={5} strokeLinejoin="round" />
            <path d="M44 104 V 172" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.6} />
          </svg>
          <div className="gift__item">
            <svg viewBox="0 0 100 100">
              <ItemArt id={item} />
            </svg>
          </div>
          <span className="gift__sparks">
            {SPARKS.map((a) => (
              <svg key={a} className="gift__spark" viewBox="0 0 48 48" style={{ ['--a' as string]: `${a}deg` }}>
                <path d={STAR_PATH} fill="#fde047" stroke="#f59e0b" strokeWidth={2} />
              </svg>
            ))}
          </span>
          <svg className="gift__lid" viewBox="0 0 200 80">
            <path d="M18 34 H 182 V 62 C 182 66 179 68 175 68 H 25 C 21 68 18 66 18 62 Z" fill="#f472b6" stroke="#5b3a8c" strokeWidth={6} strokeLinejoin="round" />
            <path d="M86 34 H 114 V 68 H 86 Z" fill="#fde047" stroke="#5b3a8c" strokeWidth={5} strokeLinejoin="round" />
            <path d="M100 34 C 78 4 52 10 62 26 C 68 34 84 34 100 34 Z M100 34 C 122 4 148 10 138 26 C 132 34 116 34 100 34 Z" fill="#c084fc" stroke="#5b3a8c" strokeWidth={5} strokeLinejoin="round" />
          </svg>
        </div>
        <div className="gift__pet">
          <PetFigure stage={stage} color={pet.color} hero={pet.hero} size={320} mood="happy" />
        </div>
      </div>
      <div className="gift__buttons">
        {ready && (
          <button className="btn btn--go gift__next" onClick={onDone} aria-label="Дальше">
            <PlayIcon className="icon icon--go" />
          </button>
        )}
      </div>
    </div>
  );
}
