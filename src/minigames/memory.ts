import { ALPHABET, type PictureId } from '../content/alphabet';
import { SHADOW_PICTURES } from './categories';
import { sample, shuffle, type Rand } from './rng';

/** Мемори (§7.1): карточки рубашкой вверх, найти пары. Чистая логика без React. */

export type MemoryFace = { kind: 'picture'; id: PictureId } | { kind: 'letter'; letter: string };

export interface MemoryCard {
  /** Ключ пары: у двух карточек пары он одинаковый. */
  pair: string;
  face: MemoryFace;
}

export interface MemoryRound {
  cols: number;
  rows: number;
  /** same — две одинаковые картинки, letter — буква и её картинка. */
  mode: 'same' | 'letter';
}

/** По сложности: 2×3 (3 пары) → 3×4 (6 пар) → 3×4 «буква — картинка»; дальше повторяется последний. */
export const MEMORY_ROUNDS: readonly MemoryRound[] = [
  { cols: 3, rows: 2, mode: 'same' },
  { cols: 4, rows: 3, mode: 'same' },
  { cols: 4, rows: 3, mode: 'letter' },
];

export const memoryRoundOf = (n: number): MemoryRound => MEMORY_ROUNDS[Math.min(n, MEMORY_ROUNDS.length - 1)];

export const memoryHint = (round: MemoryRound): string =>
  round.mode === 'letter' ? 'Найди пары: буква и картинка, которая на неё начинается.' : 'Найди пары одинаковых картинок.';

/** Сколько пар стоят рядом по стороне (по горизонтали или вертикали). */
export function adjacentPairs(cards: readonly MemoryCard[], cols: number): number {
  const seen = new Map<string, number>();
  let n = 0;
  cards.forEach((c, i) => {
    const j = seen.get(c.pair);
    if (j === undefined) {
      seen.set(c.pair, i);
      return;
    }
    const sameRow = Math.floor(i / cols) === Math.floor(j / cols);
    if ((sameRow && Math.abs(i - j) === 1) || Math.abs(i - j) === cols) n++;
  });
  return n;
}

/**
 * Буквы для «буква — картинка»: только те, чьё слово начинается с самой буквы.
 * Строка для взрослого говорит «картинка, которая на неё начинается», а Ы — сыр под это не подходит.
 */
export const MEMORY_LETTERS = ALPHABET.filter((l) => l.word.toUpperCase().startsWith(l.letter));

function pairsFor(round: MemoryRound, rand: Rand): MemoryCard[] {
  const count = (round.cols * round.rows) / 2;
  if (round.mode === 'letter') {
    return sample(MEMORY_LETTERS, count, rand).flatMap((l) => [
      { pair: l.letter, face: { kind: 'letter', letter: l.letter } as MemoryFace },
      { pair: l.letter, face: { kind: 'picture', id: l.picture } as MemoryFace },
    ]);
  }
  return sample(SHADOW_PICTURES, count, rand).flatMap((id) => {
    const card: MemoryCard = { pair: id, face: { kind: 'picture', id } };
    return [card, { ...card }];
  });
}

/** Сколько раз пробовать перемешать, прежде чем взять запасную раскладку. */
const ATTEMPTS = 100;

/**
 * Запасная раскладка без случайности: первые карточки пар по порядку, затем вторые со сдвигом на одну пару.
 * Для 2×3 и 3×4 ни одна пара не стоит рядом по стороне (только по диагонали или дальше).
 */
function spreadDeck(cards: readonly MemoryCard[]): MemoryCard[] {
  const firsts = cards.filter((_, i) => i % 2 === 0);
  const seconds = cards.filter((_, i) => i % 2 === 1);
  return [...firsts, ...seconds.map((_, k) => seconds[(k + seconds.length - 1) % seconds.length])];
}

/** Колода раунда: перемешана так, что рядом стоят не больше половины пар; не зависает и при постоянном rng. */
export function memoryDeck(round: MemoryRound, rand: Rand): MemoryCard[] {
  const cards = pairsFor(round, rand);
  const limit = Math.floor(cards.length / 4);
  for (let i = 0; i < ATTEMPTS; i++) {
    const deck = shuffle(cards, rand);
    if (adjacentPairs(deck, round.cols) <= limit) return deck;
  }
  return spreadDeck(cards);
}

export interface MemoryState {
  cards: MemoryCard[];
  /** Открытые, но ещё не совпавшие карточки (0–2). */
  open: number[];
  matched: boolean[];
}

export const newMemory = (cards: MemoryCard[]): MemoryState => ({ cards, open: [], matched: cards.map(() => false) });

/** opened — первая карточка; match — пара совпала; miss — не совпала, ждать hideMiss; ignored — нажатие не считается. */
export type FlipResult = 'ignored' | 'opened' | 'match' | 'miss';

export function flip(state: MemoryState, index: number): { state: MemoryState; result: FlipResult } {
  if (state.matched[index] || state.open.includes(index) || state.open.length >= 2) return { state, result: 'ignored' };
  const open = [...state.open, index];
  if (open.length === 1) return { state: { ...state, open }, result: 'opened' };
  const [a, b] = open;
  if (state.cards[a].pair === state.cards[b].pair) {
    const matched = state.matched.map((m, i) => m || i === a || i === b);
    return { state: { ...state, open: [], matched }, result: 'match' };
  }
  return { state: { ...state, open }, result: 'miss' };
}

/** Закрыть несовпавшую пару (через ~1 с после miss). */
export const hideMiss = (state: MemoryState): MemoryState => (state.open.length === 2 ? { ...state, open: [] } : state);

export const memoryDone = (state: MemoryState): boolean => state.matched.every(Boolean);
