import { describe, it, expect } from 'vitest';
import { fixStars, starsFor } from './stars';

describe('starsFor', () => {
  it('gives 3 for the shortest path', () => {
    expect(starsFor(5, 5)).toBe(3);
  });
  it('gives 2 for up to 2 extra steps', () => {
    expect(starsFor(6, 5)).toBe(2);
    expect(starsFor(7, 5)).toBe(2);
  });
  it('gives 1 otherwise', () => {
    expect(starsFor(8, 5)).toBe(1);
    expect(starsFor(9, 5)).toBe(1);
  });

  describe('on a repeat level', () => {
    it('gives 3 only when the repeat was used and the path is shortest', () => {
      expect(starsFor(9, 9, { usedRepeat: true })).toBe(3);
      expect(starsFor(9, 9, { usedRepeat: false })).toBe(2);
    });
    it('keeps the usual rule below 3', () => {
      expect(starsFor(11, 9, { usedRepeat: true })).toBe(2);
      expect(starsFor(11, 9, { usedRepeat: false })).toBe(2);
      expect(starsFor(12, 9, { usedRepeat: true })).toBe(1);
    });
  });
});

describe('fixStars', () => {
  it('gives 3 for a fix with one change and 2 otherwise', () => {
    expect(fixStars(1)).toBe(3);
    expect(fixStars(2)).toBe(2);
    expect(fixStars(5)).toBe(2);
  });
});
