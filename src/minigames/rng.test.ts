import { describe, expect, it } from 'vitest';
import { mulberry32, pick, sample, shuffle } from './rng';

describe('rng', () => {
  it('mulberry32 is deterministic and in [0, 1)', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    for (let i = 0; i < 100; i++) {
      const x = a();
      expect(x).toBe(b());
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });
  it('shuffle is a permutation and keeps the input', () => {
    const src = [1, 2, 3, 4, 5, 6];
    const out = shuffle(src, mulberry32(1));
    expect([...out].sort()).toEqual(src);
    expect(src).toEqual([1, 2, 3, 4, 5, 6]);
  });
  it('sample takes n distinct items', () => {
    const out = sample(['a', 'b', 'c', 'd', 'e'], 3, mulberry32(7));
    expect(out).toHaveLength(3);
    expect(new Set(out).size).toBe(3);
  });
  it('pick returns an element', () => {
    expect(['x', 'y']).toContain(pick(['x', 'y'], mulberry32(3)));
  });
});
