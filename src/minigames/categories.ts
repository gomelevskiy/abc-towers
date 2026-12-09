import { ALPHABET, type PictureId } from '../content/alphabet';

export type CategoryId = 'animals' | 'food' | 'toys' | 'sky';

export interface Category {
  id: CategoryId;
  items: PictureId[];
  /** Для строки взрослого: «Лишнее — не животное.» */
  notLabel: string;
}

/**
 * Категории «что лишнее» (§7.1) из существующих картинок. Мама ни в одну не входит.
 * Три похожие берутся только из категорий с ≥ 4 картинками (USABLE_CATEGORIES), лишняя — из любой другой.
 */
export const CATEGORIES: Category[] = [
  { id: 'animals', items: ['duck', 'hamster', 'fish', 'cat', 'fox', 'magpie', 'fly'], notLabel: 'не животное' },
  { id: 'food', items: ['watermelon', 'cheese', 'eskimo', 'cake', 'raspberry'], notLabel: 'не еда' },
  { id: 'toys', items: ['ball', 'balloon', 'balloons'], notLabel: 'не игрушка' },
  { id: 'sky', items: ['cloud', 'sun', 'moon'], notLabel: 'не на небе' },
];
// Нота и игла — спорные «вещи» (нота — не предмет, игла — не игрушка): ни в одну категорию не входят.

/** Основа задания — только категории, где хватает картинок: три из одной + запас, чтобы задания различались. */
export const MIN_CATEGORY = 4;
export const USABLE_CATEGORIES = CATEGORIES.filter((c) => c.items.length >= MIN_CATEGORY);

const BY_PICTURE = new Map(CATEGORIES.flatMap((c) => c.items.map((id) => [id, c.id] as const)));

export const categoryOf = (id: PictureId): CategoryId | undefined => BY_PICTURE.get(id);

/** Картинки для «теней»: все картинки азбуки и лиса; мама — не предмет, её силуэт не узнать. */
export const SHADOW_PICTURES: PictureId[] = [
  ...ALPHABET.map((l) => l.picture), 'fox', 'hand', 'fly', 'balloons', 'raspberry', 'car', 'magpie',
];
