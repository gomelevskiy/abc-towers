import { withPage } from '../minigames/coloring';
import type { PageId } from '../minigames/coloringPages';
import type { Level } from '../core/types';
import type { SaveData } from './save';
import { petReducer } from '../pet/pet';
import { newItems } from '../pet/outfit';

export function recordResult(save: SaveData, levelId: string, stars: number): SaveData {
  const prev = save.levels[levelId] ?? 0;
  return { ...save, levels: { ...save.levels, [levelId]: Math.max(prev, stars) } };
}

/** Успешный уровень (§7): лучшие звёзды, у питомца −1 сердечко и яблочки в корзинку. Опыт следует из звёзд. */
export function completeLevel(save: SaveData, levelId: string, stars: number, apples: number): SaveData {
  // В режиме «открыть все уровни» звёзды и опыт не пишутся (§8): иначе после выключения режима
  // на карте остались бы уровни со звёздами под замком. Сердечки и яблочки считаются как обычно.
  const next = save.settings.unlockAll ? save : recordResult(save, levelId, stars);
  return next.pet ? { ...next, pet: petReducer(next.pet, { type: 'complete', apples }) } : next;
}

/**
 * Уровень пройден в игре (§7, §7.3): completeLevel, и если это был последний непройденный уровень района —
 * вещь района становится подарком, ждущим показа (pet.giftPending, в сохранении). Считается по самому
 * сохранению, поэтому годится для апдейтера setSave. Режим «все уровни» звёзд не пишет — подарка нет.
 */
export function finishLevel(levels: readonly Level[], save: SaveData, levelId: string, stars: number, apples: number): SaveData {
  const next = completeLevel(save, levelId, stars, apples);
  const [gift] = newItems(levels, save.levels, next.levels);
  return gift && next.pet ? { ...next, pet: { ...next.pet, giftPending: gift } } : next;
}

/** Подарок показан и закрыт: больше не ждёт. */
export function giftShown(save: SaveData): SaveData {
  if (!save.pet?.giftPending) return save;
  const { giftPending: _, ...pet } = save.pet;
  return { ...save, pet };
}

/** Сброс из родительского меню: звёзды и питомец (с одеждой и неполученным подарком); настройки остаются. */
/** Раскраска картинки в галерею (§7.1); стёртая до белого убирается, пустая галерея в сохранение не пишется. */
export function saveColoring(save: SaveData, page: PageId, colors: readonly number[]): SaveData {
  const { coloring: _old, ...rest } = save;
  const coloring = withPage(save.coloring, page, colors);
  return coloring ? { ...rest, coloring } : rest;
}

/** Сброс прогресса: звёзды, питомец (с одеждой и подарком) и галерея раскрасок; настройки остаются. */
export function resetProgress(save: SaveData): SaveData {
  const { coloring: _gallery, ...rest } = save;
  return { ...rest, levels: {}, pet: null };
}

export function isUnlocked(levels: readonly Level[], save: SaveData, index: number): boolean {
  return save.settings.unlockAll || index === 0 || (save.levels[levels[index - 1].id] ?? 0) > 0;
}

/** Первый непройденный уровень; null — пройдены все. */
export function currentIndex(levels: readonly Level[], save: SaveData): number | null {
  const i = levels.findIndex((l) => !(save.levels[l.id] > 0));
  return i === -1 ? null : i;
}
