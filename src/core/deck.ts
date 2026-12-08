import type { DeckCard, Dir } from './types';
import { MAX_PATTERN, REPEAT_TIMES, type Block } from './program';

/**
 * «Корзинка карточек» (§4.8): колода стрелок вместо пульта. Остаток карт не хранится —
 * это колода минус стрелки ленты: стрелка узора — одна карта, рамка — карта 🔁, ×N карт не тратит.
 */
export type Cards = Record<DeckCard, number>;

/** Порядок карточек в корзинке — как на пульте: ← ↑ ↓ →, затем 🔁. Решение он не подсказывает. */
export const DECK_ORDER: readonly DeckCard[] = ['left', 'up', 'down', 'right', 'repeat'];

const none = (): Cards => ({ left: 0, up: 0, down: 0, right: 0, repeat: 0 });

export function countCards(cards: readonly DeckCard[]): Cards {
  const n = none();
  for (const c of cards) n[c]++;
  return n;
}

/** Карты, которые лежат в ленте. */
export function usedCards(blocks: readonly Block[]): DeckCard[] {
  return blocks.flatMap((b): DeckCard[] => (b.kind === 'dir' ? [b.dir] : b.kind === 'repeat' ? ['repeat', ...b.pattern] : []));
}

export function cardsLeft(deck: readonly DeckCard[], blocks: readonly Block[]): Cards {
  const left = countCards(deck);
  for (const c of usedCards(blocks)) left[c]--;
  return left;
}

export function hasCard(deck: readonly DeckCard[], blocks: readonly Block[], card: DeckCard): boolean {
  return cardsLeft(deck, blocks)[card] > 0;
}

export function deckOrder(deck: readonly DeckCard[]): DeckCard[] {
  return DECK_ORDER.flatMap((c) => deck.filter((d) => d === c));
}

/**
 * Какие места корзинки (индексы в deckOrder) заняты картами ленты — по порядку выкладывания.
 * taken — прошлый ответ, pressed — место только что нажатой карточки: пропадает именно она.
 * ⟲ и 🗑 снимают карты с конца ленты — их места освобождаются. Если taken не сходится с лентой,
 * недостающие места берутся первыми свободными того же вида.
 */
export function followTaken(
  taken: readonly number[],
  deck: readonly DeckCard[],
  blocks: readonly Block[],
  pressed: number | null = null,
): number[] {
  const order = deckOrder(deck);
  const used = usedCards(blocks);
  const out: number[] = [];
  for (let k = 0; k < used.length; k++) {
    const fits = (i: number | null | undefined): i is number =>
      i !== null && i !== undefined && order[i] === used[k] && !out.includes(i);
    const kept = taken[k];
    if (fits(kept)) out.push(kept);
    else if (k === used.length - 1 && fits(pressed)) out.push(pressed);
    else {
      const free = order.findIndex((c, i) => c === used[k] && !out.includes(i));
      if (free >= 0) out.push(free);
    }
  }
  return out;
}

/** Карточки корзинки по порядку; used — карта лежит в ленте (на её месте пунктирный след). */
export function basketCards(
  deck: readonly DeckCard[],
  blocks: readonly Block[],
  taken: readonly number[] = [],
): { card: DeckCard; used: boolean }[] {
  const busy = new Set(followTaken(taken, deck, blocks));
  return deckOrder(deck).map((card, i) => ({ card, used: busy.has(i) }));
}

/**
 * Наименьшее число карт, которым дорожка выкладывается из cards (null — не выкладывается).
 * Каждая карта 🔁 — одна рамка: узор из 1–3 стрелок, повторённый ×2…×4.
 */
export function minCards(dirs: readonly Dir[], cards: Cards): number | null {
  const left = { ...cards };
  const go = (i: number): number => {
    if (i === dirs.length) return 0;
    let best = Infinity;
    const d = dirs[i];
    if (left[d] > 0) {
      left[d]--;
      best = 1 + go(i + 1);
      left[d]++;
    }
    if (left.repeat > 0) {
      for (let len = 1; len <= MAX_PATTERN && i + len <= dirs.length; len++) {
        const pattern = dirs.slice(i, i + len);
        const want = countCards(pattern);
        if (pattern.some((p) => left[p] < want[p])) continue;
        for (const times of REPEAT_TIMES) {
          const end = i + len * times;
          if (end > dirs.length) break;
          let same = true;
          for (let j = i + len; j < end && same; j++) same = dirs[j] === pattern[(j - i) % len];
          if (!same) break;
          left.repeat--;
          for (const p of pattern) left[p]--;
          best = Math.min(best, 1 + len + go(end));
          for (const p of pattern) left[p]++;
          left.repeat++;
        }
      }
    }
    return best;
  };
  const n = go(0);
  return Number.isFinite(n) ? n : null;
}

/**
 * Как выложить дорожку картами cards: блоки ленты (стрелки и рамки 🔁) или null. Сначала пробует обычную карточку,
 * потом рамку — так подсказка зовёт к 🔁, только когда без неё дальше не собрать.
 */
export function planCards(dirs: readonly Dir[], cards: Cards): Block[] | null {
  const left = { ...cards };
  const go = (i: number): Block[] | null => {
    if (i === dirs.length) return [];
    const d = dirs[i];
    if (left[d] > 0) {
      left[d]--;
      const rest = go(i + 1);
      left[d]++;
      if (rest) return [{ kind: 'dir', dir: d }, ...rest];
    }
    if (left.repeat > 0) {
      for (let len = 1; len <= MAX_PATTERN && i + len <= dirs.length; len++) {
        const pattern = dirs.slice(i, i + len);
        const want = countCards(pattern);
        if (pattern.some((p) => left[p] < want[p])) continue;
        for (const times of REPEAT_TIMES) {
          const end = i + len * times;
          if (end > dirs.length) break;
          let same = true;
          for (let j = i + len; j < end && same; j++) same = dirs[j] === pattern[(j - i) % len];
          if (!same) break;
          left.repeat--;
          for (const p of pattern) left[p]--;
          const rest = go(end);
          for (const p of pattern) left[p]++;
          left.repeat++;
          if (rest) return [{ kind: 'repeat', pattern, times }, ...rest];
        }
      }
    }
    return null;
  };
  return go(0);
}

/** Выкладывается ли дорожка картами cards. */
export function writable(dirs: readonly Dir[], cards: Cards): boolean {
  return minCards(dirs, cards) !== null;
}

/** Самая длинная дорожка, которую можно выложить: каждая 🔁 растягивает до трёх стрелок в четыре раза. */
export function maxSteps(cards: Cards): number {
  let arrows = cards.left + cards.up + cards.down + cards.right;
  let steps = arrows;
  const maxTimes = Math.max(...REPEAT_TIMES);
  for (let r = 0; r < cards.repeat && arrows > 0; r++) {
    const used = Math.min(MAX_PATTERN, arrows);
    steps += used * (maxTimes - 1);
    arrows -= used;
  }
  return steps;
}
