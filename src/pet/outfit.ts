/**
 * Одежда питомца: стартовый гардероб и награды за пройденные районы.
 * В сохранении хранится только надетая одежда.
 */

import type { Level } from '../core/types';

/** Категории по порядку полок гардероба: в каждой надета одна вещь или ничего. */
export const SLOTS = ['hat', 'jacket', 'boots', 'glasses'] as const;
export type Slot = (typeof SLOTS)[number];

export const ITEM_IDS = [
  'beanie',
  'rubber',
  'round',
  'raincoat',
  'cap',
  'sneakers',
  'hearts',
  'sweater',
  'wreath',
  'fur',
  'stars',
  'starjacket',
  'crown',
  'earmuffs',
  'sunhat',
  'fleece',
  'poncho',
  'snowboots',
  'sandals',
  'sunglasses',
] as const;
export type ItemId = (typeof ITEM_IDS)[number];

export interface ItemDef {
  id: ItemId;
  slot: Slot;
  /** Вещь без номера района доступна сразу. */
  district?: number;
}

/**
 * Район → вещь. Категории чередуются, чтобы подряд не приходили две шапки; финал — корона.
 * Имена — для взрослых и кода (ребёнок видит только картинки).
 */
export const ITEMS: readonly ItemDef[] = [
  { id: 'beanie', slot: 'hat', district: 1 }, // шапочка с помпоном
  { id: 'rubber', slot: 'boots', district: 2 }, // резиновые сапожки в горошек
  { id: 'round', slot: 'glasses', district: 3 }, // круглые очки
  { id: 'raincoat', slot: 'jacket', district: 4 }, // жёлтый дождевик
  { id: 'cap', slot: 'hat', district: 5 }, // кепка
  { id: 'sneakers', slot: 'boots', district: 6 }, // кеды
  { id: 'hearts', slot: 'glasses', district: 7 }, // очки-сердечки
  { id: 'sweater', slot: 'jacket', district: 8 }, // полосатый свитер
  { id: 'wreath', slot: 'hat', district: 9 }, // веночек
  { id: 'fur', slot: 'boots', district: 10 }, // меховые сапожки
  { id: 'stars', slot: 'glasses', district: 11 }, // очки-звёздочки
  { id: 'starjacket', slot: 'jacket', district: 12 }, // звёздная курточка
  { id: 'crown', slot: 'hat', district: 13 }, // корона
  { id: 'earmuffs', slot: 'hat' },
  { id: 'sunhat', slot: 'hat' },
  { id: 'fleece', slot: 'jacket' },
  { id: 'poncho', slot: 'jacket' },
  { id: 'snowboots', slot: 'boots' },
  { id: 'sandals', slot: 'boots' },
  { id: 'sunglasses', slot: 'glasses' },
];

/** Имена вещей — для взрослых (aria-label кнопок); ребёнок видит только картинки. */
export const ITEM_NAMES: Readonly<Record<ItemId, string>> = {
  beanie: 'Шапочка с помпоном',
  rubber: 'Резиновые сапожки',
  round: 'Круглые очки',
  raincoat: 'Дождевик',
  cap: 'Кепка',
  sneakers: 'Кеды',
  hearts: 'Очки-сердечки',
  sweater: 'Полосатый свитер',
  wreath: 'Веночек',
  fur: 'Меховые сапожки',
  stars: 'Очки-звёздочки',
  starjacket: 'Звёздная курточка',
  crown: 'Корона',
  earmuffs: 'Меховые наушники',
  sunhat: 'Панамка',
  fleece: 'Стёганая курточка',
  poncho: 'Пончо от дождя',
  snowboots: 'Зимние ботиночки',
  sandals: 'Сандалии',
  sunglasses: 'Солнцезащитные очки',
};

const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));

export const itemById = (id: ItemId): ItemDef => BY_ID.get(id)!;
export const itemOf = (district: number): ItemDef | undefined => ITEMS.find((i) => i.district === district);

/** Надетое: по вещи на категорию, пустая категория — ничего. */
export type Outfit = Partial<Record<Slot, ItemId>>;

/** Стартовые вещи и награды районов, где все уровни пройдены хотя бы на 1★. */
export function unlockedItems(levels: readonly Level[], stars: Readonly<Record<string, number>>): ItemId[] {
  return ITEMS.filter((item) => {
    if (item.district === undefined) return true;
    const own = levels.filter((l) => l.district === item.district);
    return own.length > 0 && own.every((l) => (stars[l.id] ?? 0) > 0);
  }).map((i) => i.id);
}

/** Вещи, которые открылись между двумя состояниями звёзд (после уровня) — для подарка. */
export function newItems(
  levels: readonly Level[],
  before: Readonly<Record<string, number>>,
  after: Readonly<Record<string, number>>,
): ItemId[] {
  const had = new Set(unlockedItems(levels, before));
  return unlockedItems(levels, after).filter((id) => !had.has(id));
}

/** Тап по вещи в гардеробе: надеть (заменяет вещь той же категории) или снять, если уже надета. */
export function wear(outfit: Outfit, id: ItemId): Outfit {
  const { slot } = itemById(id);
  if (outfit[slot] === id) {
    const next = { ...outfit };
    delete next[slot];
    return next;
  }
  return { ...outfit, [slot]: id };
}

/** Что рисовать на герое: надетое, но только из открытых вещей. */
export function wornOutfit(outfit: Outfit, unlocked: readonly ItemId[]): Outfit {
  const out: Outfit = {};
  for (const slot of SLOTS) {
    const id = outfit[slot];
    if (id && unlocked.includes(id)) out[slot] = id;
  }
  return out;
}

/** Из сохранения: в категории — только известная вещь этой категории, остальное отбрасывается. */
export function sanitizeOutfit(raw: unknown): Outfit {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return {};
  const r = raw as Record<string, unknown>;
  const out: Outfit = {};
  for (const slot of SLOTS) {
    const item = BY_ID.get(r[slot] as ItemId);
    if (item && item.slot === slot) out[slot] = item.id;
  }
  return out;
}
