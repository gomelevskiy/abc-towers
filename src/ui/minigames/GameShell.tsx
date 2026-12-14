import type { ReactNode } from 'react';
import { stageOf, type Pet } from '../../pet/pet';
import type { PonyMood } from '../../theme/pony/Pony';
import { Confetti } from '../fx/Confetti';
import { PlayIcon, ToyBoxIcon, TurnIcon } from '../icons';
import { PetFigure } from '../PetFigure';

export interface ShellProps {
  pet: Pet;
  xp: number;
  parentHints: boolean;
  onExit(): void;
  onNext(): void;
}

interface Props extends ShellProps {
  /** Строка для взрослого (§7.1). */
  hint: string;
  /** Настроение пони в углу: радуется верному ходу. */
  mood: PonyMood;
  won: boolean;
  /** Что показать рядом с героем на карточке победы (раскраска). */
  prize?: ReactNode;
  /** Герой уже на поле (в лодке «Переправы») — в углу его не рисуем. */
  hidePet?: boolean;
  onBackToGallery?(): void;
  children: ReactNode;
}

/** Общая рамка мини-игры: коробка назад, строка для взрослого, пони в углу, победа с конфетти. */
export function GameShell({ pet, xp, parentHints, onExit, onNext, hint, mood, won, prize, hidePet = false, onBackToGallery, children }: Props) {
  const stage = stageOf(xp);
  return (
    <div className="mg">
      <header className="mg__top">
        <button className="btn btn--round mg__back" onClick={onBackToGallery ?? onExit} aria-label={onBackToGallery ? 'К раскраскам' : 'К играм'}>
          {onBackToGallery ? <TurnIcon dir="left" /> : <ToyBoxIcon />}
        </button>
        {parentHints ? (
          <p className="level__hint mg__hint" role="note">
            {hint}
          </p>
        ) : (
          <span />
        )}
        {hidePet ? (
          <span className="mg__pony-gap" />
        ) : (
          <PetFigure className="mg__pony" stage={stage} color={pet.color} hero={pet.hero} size={110} mood={won ? 'win' : mood} />
        )}
      </header>
      <main className="mg__field">{children}</main>
      {won && (
        <>
          <Confetti />
          <div className="mg__win">
            <div className="mg__win-row">
              <PetFigure stage={stage} color={pet.color} hero={pet.hero} size={prize ? 240 : 300} mood="win" />
              {prize}
            </div>
            <div className="mg__win-buttons">
              <button className="btn btn--go mg__next" onClick={onNext} aria-label="Ещё">
                <PlayIcon className="icon icon--go" />
              </button>
              <button className="btn mg__exit" onClick={onExit} aria-label="К играм">
                <ToyBoxIcon />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
