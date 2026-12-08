import { stageOf, type Pet } from '../pet/pet';
import { PetFigure } from './PetFigure';
import { GearButton } from './GearButton';
import { Snore } from './SleepyScreen';

interface Props {
  pet: Pet;
  xp: number;
  onParent(): void;
}

/** Таймер вышел: «спокойной ночи». Без текста; выйти можно только через шестерёнку с удержанием. */
export function NightScreen({ pet, xp, onParent }: Props) {
  return (
    <div className="sleepy night">
      <GearButton className="night__gear" onOpen={onParent} />
      <div className="sleepy__pony">
        <PetFigure stage={stageOf(xp)} color={pet.color} hero={pet.hero} size={380} mood="sleepy" />
        <Snore />
      </div>
    </div>
  );
}
