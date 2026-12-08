/**
 * Куда ведёт смена экрана (§7.3, §8): чистые функции без React, под тестами.
 * App вызывает их на каждую навигацию: таймер сессии и подарок за район решаются здесь.
 */

import type { ItemId } from '../pet/outfit';
import type { SaveData } from '../storage/save';
import type { GameId } from './minigames/MiniGameScreen';

export type Screen =
  | { name: 'map' }
  | { name: 'home' }
  | { name: 'sleepy' }
  | { name: 'night' }
  | { name: 'games' }
  | { name: 'game'; game: GameId; round: number }
  | { name: 'level'; index: number; attempt: number }
  | { name: 'wardrobe' }
  /** Подарок за пройденный район (§7.3); next — куда ребёнок шёл. */
  | { name: 'gift'; item: ItemId; next: Screen };

/** Ждущий подарок — только вещь открытого района (защита от ручных правок и старых веток). */
export function pendingGift(save: SaveData, unlocked: readonly ItemId[]): ItemId | null {
  const item = save.pet?.giftPending;
  return item && unlocked.includes(item) ? item : null;
}

/**
 * Следующий экран: если время сессии вышло — «спокойной ночи» вместо него; если ждёт подарок — сначала подарок,
 * а после него — этот экран (в том числе «спокойной ночи»). withGift = false — уход с самого подарка.
 */
export function route(save: SaveData, unlocked: readonly ItemId[], next: Screen, expired: boolean, withGift = true): Screen {
  const target: Screen = expired ? { name: 'night' } : next;
  const item = withGift ? pendingGift(save, unlocked) : null;
  return item ? { name: 'gift', item, next: target } : target;
}

/** Экран после загрузки: подарок, не показанный до перезагрузки, — сразу, потом карта. */
export const initialScreen = (save: SaveData, unlocked: readonly ItemId[]): Screen => route(save, unlocked, { name: 'map' }, false);
