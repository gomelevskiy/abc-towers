import { describe, it, expect } from 'vitest';
import { CONSONANTS, CONTINUANTS, PLOSIVES, VOWELS, isDrawnOut, isSyllable } from './syllables';
import { letterInfo } from './alphabet';

describe('syllables', () => {
  it('takes consonants and vowels only from districts 1–5', () => {
    for (const l of [...CONSONANTS, ...VOWELS]) expect(letterInfo(l).district).toBeLessThanOrEqual(5);
  });

  it('splits consonants into drawn-out and plosive', () => {
    expect([...CONSONANTS].sort()).toEqual([...CONTINUANTS, ...PLOSIVES].sort());
    expect(PLOSIVES).toEqual(['К', 'Т']);
  });

  it('accepts any consonant of the alphabet followed by a vowel (district 7)', () => {
    for (const s of ['МА', 'МУ', 'СА', 'ЛИ', 'РЫ', 'КА', 'ТО', 'ТА', 'КИ']) expect(isSyllable(s), s).toBe(true);
  });

  it('rejects unknown letters, wrong order and wrong length', () => {
    for (const s of ['БА', 'ВО', 'АМ', 'АО', 'МН', 'М', 'МАМ', '']) expect(isSyllable(s), s).toBe(false);
  });

  it('drawn-out syllables (district 6): only М Н Л Р С Ш Х, no plosives', () => {
    for (const s of ['МА', 'МУ', 'МО', 'СА', 'ША', 'ЛУ', 'НА', 'ЛИ', 'ХО', 'РЫ']) expect(isDrawnOut(s), s).toBe(true);
    for (const s of ['КА', 'ТО', 'БА', 'АМ', 'МН', 'МАМ', '']) expect(isDrawnOut(s), s).toBe(false);
  });
});
