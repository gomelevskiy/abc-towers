/**
 * Куда ведёт смена экрана (§7.3, §8): чистые функции без React, под тестами.
 * App вызывает их на каждую навигацию: здесь проверяется подарок за район.
 */

import { itemById, type ItemId } from '../pet/outfit';
import type { SaveData } from '../storage/save';
import type { GameId } from './minigames/MiniGameScreen';

export type Screen =
  | { name: 'map'; district?: number }
  | { name: 'home' }
  | { name: 'sleepy' }
  | { name: 'games' }
  | { name: 'game'; game: GameId; round: number }
  | { name: 'level'; index: number; attempt: number }
  | { name: 'wardrobe' }
  /** Подарок за пройденный район (§7.3); next — куда ребёнок шёл. */
  | { name: 'gift'; item: ItemId; next: Screen };

/** Ждущий подарок — только вещь открытого района (защита от ручных правок и старых веток). */
export function pendingGift(save: SaveData, unlocked: readonly ItemId[]): ItemId | null {
  const item = save.pet?.giftPending;
  return item && unlocked.includes(item) && itemById(item).district !== undefined ? item : null;
}

/** Показать подарок перед переходом. При выходе с самого подарка withGift = false. */
export function route(save: SaveData, unlocked: readonly ItemId[], next: Screen, withGift = true): Screen {
  const item = withGift ? pendingGift(save, unlocked) : null;
  return item ? { name: 'gift', item, next } : next;
}

/** Экран после загрузки: подарок, не показанный до перезагрузки, — сразу, потом карта. */
export const initialScreen = (save: SaveData, unlocked: readonly ItemId[]): Screen => route(save, unlocked, { name: 'map' });
