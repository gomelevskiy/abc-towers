/**
 * Пони-питомец (§7): этапы роста по опыту, энергия, корзинка, кормление.
 * Чистая логика без React; опыт целиком следует из лучших звёзд уровней.
 */

import type { Item, Task } from '../core/types';
import { wear, type ItemId, type Outfit } from './outfit';

/** Этапы роста по порядку: яйцо → жеребёнок → с рогом → крылатый единорог → супер-волшебная. */
export const STAGES = ['egg', 'foal', 'horn', 'wings', 'super'] as const;
export type Stage = (typeof STAGES)[number];

/**
 * Пороги опыта этапов (настраиваются здесь). За уровень — от 2 до 4 опыта, максимум 91 × 4 = 364
 * (пороги подобраны под 42 уровня районов 1–6; районы 7–13 их не меняют — только добавляют запас:
 * 56 уровней районов 1–8 даже на 1 звезду (112) — супер).
 * Ориентир — ребёнок, который берёт в среднем 2 звезды (3 опыта за уровень, 21 за район):
 * рог — конец района 2 (42), крылья — конец района 4 (84), супер — конец района 5 (105).
 * Яйцо вылупляется после первого пройденного уровня (1).
 */
export const STAGE_XP: Readonly<Record<Stage, number>> = { egg: 0, foal: 1, horn: 42, wings: 84, super: 105 };

/** Опыт за результат уровня: первое прохождение +1 и каждая новая звезда сверх лучшего +1. */
export function xpGain(prevStars: number, stars: number): number {
  if (stars <= prevStars) return 0;
  return (prevStars > 0 ? 0 : 1) + (stars - prevStars);
}

/** Опыт из лучших звёзд: Σ (1 + звёзды) по пройденным уровням. Равен сумме xpGain по любой истории. */
export function xpOf(levels: Readonly<Record<string, number>>): number {
  return Object.values(levels).reduce((sum, stars) => sum + (stars > 0 ? 1 + stars : 0), 0);
}

export function stageOf(xp: number, thresholds: Readonly<Record<Stage, number>> = STAGE_XP): Stage {
  let stage: Stage = 'egg';
  for (const s of STAGES) if (xp >= thresholds[s]) stage = s;
  return stage;
}

/** Шкала роста: этап и доля пути до следующего (0..1); на последнем этапе шкала полная. */
export interface Growth {
  stage: Stage;
  fill: number;
}

export function growth(xp: number, thresholds: Readonly<Record<Stage, number>> = STAGE_XP): Growth {
  const stage = stageOf(xp, thresholds);
  const next = STAGES[STAGES.indexOf(stage) + 1];
  if (!next) return { stage, fill: 1 };
  const from = thresholds[stage];
  return { stage, fill: (xp - from) / (thresholds[next] - from) };
}

/** Цвет гривы и шёрстки — выбирается яйцом на старте. */
export const PET_COLORS = ['pink', 'violet', 'sky', 'mint', 'sun', 'peach'] as const;
export type PetColor = (typeof PET_COLORS)[number];

/** Герой — только внешний вид питомца (§7.2): единорог (пони) или дракончик. Механика у них общая. */
export const HEROES = ['pony', 'dragon'] as const;
export type Hero = (typeof HEROES)[number];

export const MAX_ENERGY = 5;
/** Травка бесконечная, +1 сердечко; яблочко из корзинки — +2. */
export const FOOD_ENERGY = { grass: 1, apple: 2 } as const;
export type Food = keyof typeof FOOD_ENERGY;

/** То, что хранится в сохранении. Опыт и этап не хранятся — их даёт xpOf(levels). */
export interface Pet {
  color: PetColor;
  /** Сердечки 0..MAX_ENERGY. */
  energy: number;
  /** Яблочки в корзинке. */
  apples: number;
  hero: Hero;
  /** Надетые вещи (§7.3). Какие вещи открыты, не хранится — это следует из звёзд районов. */
  outfit: Outfit;
  /**
   * Подарок за только что пройденный район, который ещё не показан (§7.3). Хранится в сохранении, чтобы
   * перезагрузка между победой и следующей кнопкой его не теряла; убирается, когда ребёнок закрыл подарок.
   */
  giftPending?: ItemId;
}

export const newPet = (color: PetColor, hero: Hero = 'pony'): Pet => ({ color, energy: MAX_ENERGY, apples: 0, hero, outfit: {} });

export type PetAction =
  /** Успешный уровень: −1 сердечко, собранные яблочки — в корзинку. */
  | { type: 'complete'; apples: number }
  | { type: 'feed'; food: Food }
  /** Родитель сменил героя (§8): меняется только внешний вид. */
  | { type: 'hero'; hero: Hero }
  /** Гардероб и подарок (§7.3): надеть вещь или снять надетую. Одежда переживает смену героя. */
  | { type: 'wear'; item: ItemId };

/** ate — съела; full — сыта, еда остаётся; noFood — в корзинке нет яблочка. */
export type FeedOutcome = 'ate' | 'full' | 'noFood';

export function feedOutcome(pet: Pet, food: Food): FeedOutcome {
  if (food === 'apple' && pet.apples === 0) return 'noFood';
  return pet.energy >= MAX_ENERGY ? 'full' : 'ate';
}

export function petReducer(pet: Pet, action: PetAction): Pet {
  switch (action.type) {
    case 'complete':
      return { ...pet, energy: Math.max(0, pet.energy - 1), apples: pet.apples + action.apples };
    case 'feed':
      if (feedOutcome(pet, action.food) !== 'ate') return pet;
      return {
        ...pet,
        energy: Math.min(MAX_ENERGY, pet.energy + FOOD_ENERGY[action.food]),
        apples: action.food === 'apple' ? pet.apples - 1 : pet.apples,
      };
    case 'hero':
      return { ...pet, hero: action.hero };
    case 'wear':
      return { ...pet, outfit: wear(pet.outfit, action.item) };
  }
}

/** Перед стартом уровня: без сердечек пони зевает и просится в домик. */
export const canPlay = (pet: Pet): boolean => pet.energy > 0;

/** Сколько яблочек уходит в корзинку: только из уровней «собери яблочки», сколько собрали. */
export function applesFrom(task: Task, items: readonly Item[]): number {
  return task.type === 'countApples' ? items.filter((i) => i.kind === 'apple').length : 0;
}
