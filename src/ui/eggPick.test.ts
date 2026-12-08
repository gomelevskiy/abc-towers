import { describe, it, expect } from 'vitest';
import { EGG_GUARD_MS, EGG_START, eggPick, type EggPick } from './eggPick';

/** Нажатия идут с запасом по времени, кроме тестов на защиту от двойного тапа. */
const T = 10_000;
const toEggs = (hero: 'pony' | 'dragon' = 'pony', now = T) => eggPick(EGG_START, { type: 'hero', hero, now });

describe('eggPick: выбор героя, затем яйца (§7.2)', () => {
  it('starts with the hero choice', () => {
    expect(EGG_START.step).toBe('hero');
  });

  it('goes hero → egg → chosen', () => {
    const egg = toEggs('dragon');
    expect(egg).toEqual({ step: 'egg', hero: 'dragon', since: T });
    expect(eggPick(egg, { type: 'egg', color: 'sky', now: T + 1000 })).toEqual({ step: 'chosen', hero: 'dragon', color: 'sky' });
  });

  it('goes back from the eggs to the heroes, but not after the egg is chosen', () => {
    const egg = toEggs();
    expect(eggPick(egg, { type: 'back', now: T + 1000 })).toEqual({ step: 'hero', since: T + 1000 });
    const chosen = eggPick(egg, { type: 'egg', color: 'mint', now: T + 1000 });
    expect(eggPick(chosen, { type: 'back', now: T + 2000 })).toBe(chosen);
    expect(eggPick(EGG_START, { type: 'back', now: T })).toBe(EGG_START);
  });

  it('ignores taps out of order: no egg before a hero, no second choice', () => {
    expect(eggPick(EGG_START, { type: 'egg', color: 'sun', now: T })).toBe(EGG_START);
    const chosen = eggPick(toEggs(), { type: 'egg', color: 'sun', now: T + 1000 });
    expect(eggPick(chosen, { type: 'egg', color: 'pink', now: T + 2000 })).toBe(chosen);
    expect(eggPick(chosen, { type: 'hero', hero: 'dragon', now: T + 2000 })).toBe(chosen);
    const egg: EggPick = toEggs();
    expect(eggPick(egg, { type: 'hero', hero: 'dragon', now: T + 1000 })).toBe(egg);
  });

  it('ignores a double tap: the egg under the finger right after the hero is not chosen', () => {
    const egg = toEggs('pony', T);
    expect(eggPick(egg, { type: 'egg', color: 'pink', now: T + 50 })).toBe(egg);
    expect(eggPick(egg, { type: 'egg', color: 'pink', now: T + EGG_GUARD_MS - 1 })).toBe(egg);
    expect(eggPick(egg, { type: 'egg', color: 'pink', now: T + EGG_GUARD_MS }).step).toBe('chosen');
  });

  it('ignores a double tap on the back arrow too: the heroes need a fresh tap', () => {
    const heroes = eggPick(toEggs(), { type: 'back', now: T + 1000 });
    expect(eggPick(heroes, { type: 'hero', hero: 'dragon', now: T + 1100 })).toBe(heroes);
    expect(eggPick(heroes, { type: 'hero', hero: 'dragon', now: T + 1000 + EGG_GUARD_MS }).step).toBe('egg');
  });
});
