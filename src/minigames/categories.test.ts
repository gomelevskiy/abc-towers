import { describe, expect, it } from 'vitest';
import { ALPHABET } from '../content/alphabet';
import { CATEGORIES, SHADOW_PICTURES, USABLE_CATEGORIES, categoryOf } from './categories';

describe('categories', () => {
  it('usable categories have at least 4 pictures', () => {
    expect(USABLE_CATEGORIES.length).toBeGreaterThanOrEqual(2);
    for (const c of USABLE_CATEGORIES) expect(c.items.length).toBeGreaterThanOrEqual(4);
  });
  it('no disputed pictures: note and needle are out, fish stays an animal', () => {
    const all = CATEGORIES.flatMap((c) => c.items);
    expect(all).not.toContain('note');
    expect(all).not.toContain('needle');
    expect(categoryOf('fish')).toBe('animals');
  });
  it('a picture belongs to one category at most', () => {
    const all = CATEGORIES.flatMap((c) => c.items);
    expect(new Set(all).size).toBe(all.length);
    for (const c of CATEGORIES) for (const id of c.items) expect(categoryOf(id)).toBe(c.id);
  });
  it('shadow pictures: all letter pictures and the fox, no mama', () => {
    for (const l of ALPHABET) expect(SHADOW_PICTURES).toContain(l.picture);
    expect(SHADOW_PICTURES).toContain('fox');
    expect(SHADOW_PICTURES).not.toContain('mama');
  });
});
