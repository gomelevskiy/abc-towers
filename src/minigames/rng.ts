/** Источник случайности [0, 1): Math.random в игре, mulberry32(seed) в тестах. */
export type Rand = () => number;

/** Маленький генератор с зерном — повторяемые раунды в тестах. */
export function mulberry32(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Перемешивание Фишера — Йетса; вход не меняется. */
export function shuffle<T>(items: readonly T[], rand: Rand): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** n разных элементов в случайном порядке. */
export const sample = <T>(items: readonly T[], n: number, rand: Rand): T[] => shuffle(items, rand).slice(0, n);

export const pick = <T>(items: readonly T[], rand: Rand): T => items[Math.floor(rand() * items.length)];
