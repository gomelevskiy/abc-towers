import type { Hero, PetColor, Stage } from '../../pet/pet';
import { Egg } from './Egg';
import { HeroSprite } from './Hero';
import type { PonyMood, PonyStage } from './Pony';
import { PET_PALETTE } from './palette';
import type { Outfit } from '../../pet/outfit';

/** По полю ходит герой: пока яйцо не вылупилось (первый уровень), это малыш цвета яйца. */
export const walkingStage = (stage: Stage): PonyStage => (stage === 'egg' ? 'foal' : stage);

interface Props {
  stage: Stage;
  color: PetColor;
  hero: Hero;
  size: number;
  mood?: PonyMood;
  cracked?: boolean;
  /** Одежда вместо надетой (OutfitContext) — гардероб и подарок. */
  outfit?: Outfit;
}

/** Питомец на своём этапе: яйцо или герой (пони/дракончик) с рогом, крыльями, сиянием (§7, §7.2). */
export function PetSprite({ stage, color, hero, size, mood = 'idle', cracked = false, outfit }: Props) {
  const colors = PET_PALETTE[color];
  return stage === 'egg' ? (
    <Egg size={size} colors={colors} hero={hero} cracked={cracked} />
  ) : (
    <HeroSprite hero={hero} size={size} colors={colors} stage={stage} mood={mood} outfit={outfit} />
  );
}
