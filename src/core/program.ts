import type { Dir } from './types';

/** Узор 🔁 — от 1 до 3 стрелок (§3.4). */
export const MAX_PATTERN = 3;
export const REPEAT_TIMES = [2, 3, 4] as const;

/** «Шагомер» (§4.10): число шагов на карточке-стрелке — от 1 до 5. */
export const STEP_COUNTS = [1, 2, 3, 4, 5] as const;
export const MAX_COUNT = 5;

/**
 * Блок программы: обычная стрелка или узор, повторённый times раз.
 * times = 1 у незакрытой рамки, пока ребёнок не нажал ×N.
 * n — карточка «стрелка с числом» района «Шагомер» (§4.10): n шагов подряд; без n — один шаг.
 */
export type Block =
  | { kind: 'dir'; dir: Dir; n?: number }
  | { kind: 'repeat'; pattern: Dir[]; times: number }
  /** «Волшебная коробка» (§4.11): карточка 🎁 выполняет стрелки коробки. */
  | { kind: 'gift' };

/** Сколько шагов дорожки даёт блок; box — стрелки «волшебной коробки» для карточек 🎁. */
export function blockSteps(b: Block, box: readonly Dir[] = []): number {
  if (b.kind === 'gift') return box.length;
  return b.kind === 'dir' ? (b.n ?? 1) : b.pattern.length * b.times;
}

/** Раскрытие программы в шаги дорожки; карточка 🎁 раскрывается в стрелки коробки box. */
export function expand(blocks: readonly Block[], box: readonly Dir[] = []): Dir[] {
  return blocks.flatMap((b) =>
    b.kind === 'gift'
      ? [...box]
      : b.kind === 'dir'
        ? Array.from({ length: b.n ?? 1 }, () => b.dir)
        : Array.from({ length: b.times }, () => b.pattern).flat(),
  );
}

/** Есть ли в ленте карточка 🎁 (коробка использована, её стрелки идут в счёт звёзд). */
export function usesGift(blocks: readonly Block[]): boolean {
  return blocks.some((b) => b.kind === 'gift');
}

/** Использован ли повтор (рамка, закрытая ×2 и больше). */
export function usesRepeat(blocks: readonly Block[]): boolean {
  return blocks.some((b) => b.kind === 'repeat' && b.times >= 2);
}

/** Какой блок и какая стрелка внутри узора (или коробки 🎁) отвечают за шаг step раскрытой дорожки. */
export function locate(blocks: readonly Block[], step: number, box: readonly Dir[] = []): { block: number; inner: number } | null {
  let from = 0;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    const len = blockSteps(b, box);
    if (step < from + len) {
      const inner = b.kind === 'dir' ? 0 : b.kind === 'gift' ? step - from : (step - from) % b.pattern.length;
      return { block: i, inner };
    }
    from += len;
  }
  return null;
}

/** Сколько нажатий нужно ребёнку, чтобы набрать программу: стрелки (с числом — ещё бусина) + 🔁 + ×N на каждую рамку. */
export function presses(blocks: readonly Block[]): number {
  return blocks.reduce(
    (n, b) => n + (b.kind === 'gift' ? 1 : b.kind === 'dir' ? (b.n === undefined ? 1 : 2) : b.pattern.length + 2),
    0,
  );
}

/**
 * Лучшая запись дорожки с одной рамкой 🔁: та, что экономит больше всего нажатий.
 * null — повтор не помогает. Нужна тесту контента («лесенки», §3.4).
 */
export function compress(dirs: readonly Dir[]): Block[] | null {
  let best: Block[] | null = null;
  let bestPresses = dirs.length;
  for (let start = 0; start < dirs.length; start++) {
    for (let len = 1; len <= MAX_PATTERN; len++) {
      const pattern = dirs.slice(start, start + len);
      if (pattern.length < len) break;
      for (const times of REPEAT_TIMES) {
        const end = start + len * times;
        if (end > dirs.length) break;
        let same = true;
        for (let i = start; i < end && same; i++) same = dirs[i] === pattern[(i - start) % len];
        if (!same) break;
        const blocks: Block[] = [
          ...dirs.slice(0, start).map((dir): Block => ({ kind: 'dir', dir })),
          { kind: 'repeat', pattern: [...pattern], times },
          ...dirs.slice(end).map((dir): Block => ({ kind: 'dir', dir })),
        ];
        if (presses(blocks) < bestPresses) {
          best = blocks;
          bestPresses = presses(blocks);
        }
      }
    }
  }
  return best;
}
