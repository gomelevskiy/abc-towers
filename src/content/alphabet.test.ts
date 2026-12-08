import { describe, it, expect } from 'vitest';
import { ALPHABET, letterInfo } from './alphabet';

describe('alphabet', () => {
  it('has 15 unique letters, 3 per district 1..5', () => {
    expect(ALPHABET).toHaveLength(15);
    expect(new Set(ALPHABET.map((l) => l.letter)).size).toBe(15);
    for (let d = 1; d <= 5; d++) {
      expect(ALPHABET.filter((l) => l.district === d)).toHaveLength(3);
    }
  });

  it('has a lowercase picture word for every letter', () => {
    for (const l of ALPHABET) {
      expect(l.word.length).toBeGreaterThan(0);
      expect(l.word).toBe(l.word.toLowerCase());
    }
  });

  it('looks up letters and throws on unknown', () => {
    expect(letterInfo('М').word).toBe('мяч');
    expect(() => letterInfo('Я')).toThrow();
  });
});
