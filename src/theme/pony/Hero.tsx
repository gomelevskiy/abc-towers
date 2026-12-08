import type { Hero } from '../../pet/pet';
import { Dragon } from './Dragon';
import { Pony, type PonyColors, type PonyMood, type PonyStage } from './Pony';
import type { Outfit } from '../../pet/outfit';
import { useOutfit } from './Outfit';

/** Имена героев для взрослых: подписи в меню, aria-label на кнопках и в домике. */
export const HERO_NAMES: Readonly<Record<Hero, string>> = { pony: 'Единорог', dragon: 'Дракончик' };

/**
 * Где рот героя — доля ширины и высоты картинки (viewBox 0..100): туда летит еда в домике.
 * Пони: морда длинная, рот правее; у дракончика мордочка короче и рот ниже.
 */
export const MOUTH_AT: Readonly<Record<Hero, { x: number; y: number }>> = {
  pony: { x: 0.88, y: 0.38 },
  dragon: { x: 0.75, y: 0.45 },
};

interface Props {
  hero: Hero;
  size: number;
  colors?: PonyColors;
  mood?: PonyMood;
  stage?: PonyStage;
  /** Одежда; по умолчанию — надетое питомцем (OutfitContext из App). */
  outfit?: Outfit;
}

/**
 * Единственное место, где выбирается рисунок героя (§7.2): единорог или дракончик.
 * Пропсы и CSS-классы анимаций у них одинаковые, поэтому экраны о герое не знают.
 * Одежда приходит из OutfitContext (§7.3), поэтому экраны не знают и о ней.
 */
export function HeroSprite({ hero, outfit, ...props }: Props) {
  const worn = useOutfit();
  const o = outfit ?? worn;
  return hero === 'dragon' ? <Dragon {...props} outfit={o} /> : <Pony {...props} outfit={o} />;
}
