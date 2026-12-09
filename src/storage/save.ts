import { HEROES, MAX_ENERGY, PET_COLORS, type Hero, type Pet, type PetColor } from '../pet/pet';
import { ITEM_IDS, sanitizeOutfit, type ItemId } from '../pet/outfit';
import { sanitizeColoring, type Coloring } from '../minigames/coloring';

export const SAVE_KEY = 'pony-abc/save';

/** Таймер сессии в минутах: 0 — выключен. */
export const TIMER_OPTIONS = [0, 10, 15, 20] as const;
export type TimerMin = (typeof TIMER_OPTIONS)[number];

export interface Settings {
  timerMin: TimerMin;
  /** Родительский режим: все уровни открыты, звёзды и опыт не пишутся (completeLevel). */
  unlockAll: boolean;
  /** Строка-подсказка для взрослых на экране уровня. */
  parentHints: boolean;
  jingles: boolean;
}

export const DEFAULT_SETTINGS: Settings = { timerMin: 20, unlockAll: false, parentHints: true, jingles: true };

export interface SaveData {
  version: 5;
  /** id уровня → лучшие звёзды 1..3 */
  levels: Record<string, number>;
  /** null — яйцо ещё не выбрано: первый запуск, старое сохранение или испорченный питомец. */
  pet: Pet | null;
  settings: Settings;
  /**
   * Галерея «Раскраски» (§7.1): последняя раскраска каждой картинки. Необязательное поле той же версии 5:
   * старые сохранения его не имеют, пустая галерея не пишется.
   */
  coloring?: Coloring;
}

export interface KV {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const emptySave = (): SaveData => ({ version: 5, levels: {}, pet: null, settings: { ...DEFAULT_SETTINGS } });

export function defaultStorage(): KV | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0;

function sanitizeLevels(raw: unknown): Record<string, number> {
  if (!isObject(raw)) return {};
  const out: Record<string, number> = {};
  for (const [id, stars] of Object.entries(raw)) {
    if (isCount(stars) && stars >= 1 && stars <= 3) out[id] = stars;
  }
  return out;
}

/**
 * Испорченный питомец не роняет прогресс: только он сбрасывается, и яйцо выбирается заново.
 * Испорченный герой — не повод терять питомца: он становится единорогом; испорченная одежда — снимается.
 */
function sanitizePet(raw: unknown): Pet | null {
  if (!isObject(raw)) return null;
  const { color, energy, apples, hero, outfit, giftPending } = raw;
  if (!PET_COLORS.includes(color as PetColor)) return null;
  if (!isCount(energy) || energy > MAX_ENERGY || !isCount(apples)) return null;
  return {
    color: color as PetColor,
    energy,
    apples,
    hero: HEROES.includes(hero as Hero) ? (hero as Hero) : 'pony',
    outfit: sanitizeOutfit(outfit),
    // Неизвестный подарок просто не показывается — питомец остаётся.
    ...(ITEM_IDS.includes(giftPending as ItemId) ? { giftPending: giftPending as ItemId } : {}),
  };
}

/** Испорченные настройки сбрасываются поштучно: звёзды и питомец не страдают. */
function sanitizeSettings(raw: unknown): Settings {
  const r = isObject(raw) ? raw : {};
  return {
    timerMin: TIMER_OPTIONS.includes(r.timerMin as TimerMin) ? (r.timerMin as TimerMin) : DEFAULT_SETTINGS.timerMin,
    unlockAll: typeof r.unlockAll === 'boolean' ? r.unlockAll : DEFAULT_SETTINGS.unlockAll,
    jingles: typeof r.jingles === 'boolean' ? r.jingles : DEFAULT_SETTINGS.jingles,
    parentHints: typeof r.parentHints === 'boolean' ? r.parentHints : DEFAULT_SETTINGS.parentHints,
  };
}

/**
 * Старые версии сохранения → текущая; null — версия неизвестна (чистый старт).
 * v1 = { version: 1, levels } — до питомца: звёзды остаются, питомца нет (pet: null).
 * v2 = { version: 2, levels, pet } — до настроек: берутся значения по умолчанию.
 * v3 = { version: 3, levels, pet, settings } — до героя: питомец был единорогом.
 * v4 = { version: 4, levels, pet: { color, energy, apples, hero }, settings } — до одежды: ничего не надето.
 * Версия новее 5 читается как 5; не число / ≤ 0 — null.
 */
export function migrate(data: Record<string, unknown>): Record<string, unknown> | null {
  switch (data.version) {
    case 1:
      return migrate({ ...data, version: 2, pet: null });
    case 2:
      return migrate({ ...data, version: 3, settings: { ...DEFAULT_SETTINGS } });
    case 3:
      return migrate({ ...data, version: 4, pet: isObject(data.pet) ? { ...data.pet, hero: 'pony' } : data.pet });
    case 4:
      return { ...data, version: 5, pet: isObject(data.pet) ? { ...data.pet, outfit: {} } : data.pet };
    case 5:
      return data;
    default:
      // Сохранение новее этой версии игры (откат, другая ветка): поля — надмножество текущих,
      // поэтому читаем его как текущее, а sanitize* отбросят лишнее. Прогресс не теряется.
      return typeof data.version === 'number' && Number.isInteger(data.version) && data.version > 5 ? { ...data, version: 5 } : null;
  }
}

/** Both browser storage and backup files go through the same migrations. */
export function decodeSave(raw: string, backup = false): SaveData | null {
  try {
    const data: unknown = JSON.parse(raw);
    if (!isObject(data) || (backup && !isObject(data.levels))) return null;
    const current = migrate(data);
    if (!current) return null;
    const pet = sanitizePet(current.pet);
    if (backup && current.pet !== null && !pet) return null;
    const coloring = sanitizeColoring(current.coloring);
    return {
      version: 5,
      levels: sanitizeLevels(current.levels),
      pet,
      settings: sanitizeSettings(current.settings),
      ...(coloring ? { coloring } : {}),
    };
  } catch {
    return null;
  }
}

export function load(storage: KV | null = defaultStorage()): SaveData {
  try {
    const raw = storage?.getItem(SAVE_KEY);
    return (raw && decodeSave(raw)) || emptySave();
  } catch {
    return emptySave();
  }
}

export function persist(data: SaveData, storage: KV | null = defaultStorage()): void {
  if (!storage) return;
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // нет места или запрещено — играем без сохранения
  }
}
