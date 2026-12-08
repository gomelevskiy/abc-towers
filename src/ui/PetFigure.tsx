import type { Hero, PetColor, Stage } from '../pet/pet';
import type { PonyMood } from '../theme/pony/Pony';
import { PetSprite } from '../theme/pony/PetSprite';
import type { Outfit } from '../pet/outfit';

interface Props {
  stage: Stage;
  color: PetColor;
  hero: Hero;
  /** Сторона квадрата в px. */
  size: number;
  mood?: PonyMood;
  cracked?: boolean;
  className?: string;
  outfit?: Outfit;
}

/** Питомец как отдельная картинка в HTML (домик, карточка звёзд, шкала роста). */
export function PetFigure({ stage, color, hero, size, mood, cracked, className, outfit }: Props) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <PetSprite stage={stage} color={color} hero={hero} size={100} mood={mood} cracked={cracked} outfit={outfit} />
    </svg>
  );
}
