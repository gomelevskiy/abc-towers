import { stageOf, type Pet } from '../pet/pet';
import { Hearts } from './PetMeters';
import { PetFigure } from './PetFigure';
import { HomeIcon, MapIcon } from './icons';

interface Props {
  pet: Pet;
  xp: number;
  onHome(): void;
  onMap(): void;
}

/** «Zzz» — три зигзага разного размера; без букв (§2). */
export function Snore() {
  return (
    <svg className="sleepy__z" width={120} height={120} viewBox="0 0 100 100" aria-hidden="true">
      {[
        [10, 70, 16],
        [38, 42, 22],
        [70, 10, 28],
      ].map(([x, y, s], i) => (
        <path
          key={x}
          className="sleepy__zz"
          style={{ animationDelay: `${i * 0.4}s` }}
          d={`M${x} ${y} h${s} l${-s} ${s} h${s}`}
          fill="none"
          stroke="#4338ca"
          strokeWidth={6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

/** Сердечек нет (§7): пони зевает перед уровнем, сердечки пустые, мигает кнопка домика. Без голоса и текста. */
export function SleepyScreen({ pet, xp, onHome, onMap }: Props) {
  return (
    <div className="sleepy">
      <button className="btn btn--round sleepy__map" onClick={onMap} aria-label="Карта">
        <MapIcon />
      </button>
      <div className="sleepy__pony">
        <PetFigure stage={stageOf(xp)} color={pet.color} hero={pet.hero} size={380} mood="sleepy" />
        <Snore />
      </div>
      <Hearts value={pet.energy} />
      <button className="btn btn--go btn--home btn--pulse" onClick={onHome} aria-label="Домик">
        <HomeIcon />
      </button>
    </div>
  );
}
