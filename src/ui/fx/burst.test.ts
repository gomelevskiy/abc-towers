import { describe, it, expect } from 'vitest';
import { burst, CONFETTI_COLORS } from './burst';

/** Предсказуемый генератор для тестов (линейный конгруэнтный). */
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe('burst', () => {
  it('makes the requested number of pieces', () => {
    expect(burst(70, seeded(1))).toHaveLength(70);
    expect(burst(0, seeded(1))).toEqual([]);
  });

  it('throws every piece outward, but not further than one radius', () => {
    for (const p of burst(200, seeded(2))) {
      const r = Math.hypot(p.x, p.y);
      expect(r).toBeGreaterThanOrEqual(0.4 - 1e-9);
      expect(r).toBeLessThanOrEqual(1 + 1e-9);
    }
  });

  it('uses the whole rainbow and staggers the start a little', () => {
    const pieces = burst(60, seeded(3));
    expect(new Set(pieces.map((p) => p.color))).toEqual(new Set(CONFETTI_COLORS));
    for (const p of pieces) {
      expect(p.delay).toBeGreaterThanOrEqual(0);
      expect(p.delay).toBeLessThanOrEqual(300);
    }
  });

  it('is repeatable with the same random source', () => {
    expect(burst(10, seeded(4))).toEqual(burst(10, seeded(4)));
  });
});
