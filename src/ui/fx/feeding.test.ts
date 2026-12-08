import { describe, it, expect } from 'vitest';
import { reaction } from './feeding';

describe('reaction: how the pony answers in her home', () => {
  it('laughs and jumps when tapped', () => {
    expect(reaction('tap')).toMatchObject({ mood: 'laugh', fly: false, burst: false });
  });

  it('munches grass that flies to her mouth', () => {
    expect(reaction('ate', 'grass')).toMatchObject({ mood: 'eat', fly: true, burst: false });
  });

  it('is happier with an apple: laughs with a burst of hearts', () => {
    expect(reaction('ate', 'apple')).toMatchObject({ mood: 'laugh', fly: true, burst: true });
  });

  it('shakes her head when full; the food stays', () => {
    expect(reaction('full', 'grass')).toMatchObject({ mood: 'no', fly: false, burst: false });
  });

  it('does nothing without an apple', () => {
    expect(reaction('noFood', 'apple')).toBeNull();
  });

  it('lasts long enough for the animation', () => {
    for (const r of [reaction('tap'), reaction('ate', 'grass'), reaction('ate', 'apple'), reaction('full', 'apple')]) {
      expect(r!.ms).toBeGreaterThanOrEqual(800);
    }
  });
});
