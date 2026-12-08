import { describe, it, expect } from 'vitest';
import {
  MAX_ENERGY,
  STAGES,
  STAGE_XP,
  applesFrom,
  canPlay,
  feedOutcome,
  growth,
  newPet,
  HEROES,
  petReducer,
  stageOf,
  xpGain,
  xpOf,
  type Pet,
} from './pet';
import type { Item } from '../core/types';
import { LEVELS } from '../content/levels';

describe('xpGain: опыт за прохождение уровня', () => {
  it('gives 1 for the first completion plus 1 per star', () => {
    expect(xpGain(0, 1)).toBe(2);
    expect(xpGain(0, 3)).toBe(4);
  });

  it('gives 1 per new star above the best result', () => {
    expect(xpGain(1, 3)).toBe(2);
    expect(xpGain(2, 3)).toBe(1);
  });

  it('gives nothing for a replay without improvement', () => {
    expect(xpGain(3, 3)).toBe(0);
    expect(xpGain(2, 1)).toBe(0);
  });
});

describe('xpOf: опыт из лучших звёзд', () => {
  it('sums 1 + stars over completed levels', () => {
    expect(xpOf({})).toBe(0);
    expect(xpOf({ a: 1, b: 3 })).toBe(2 + 4);
  });

  it('equals the sum of gains over any history of results', () => {
    const history: [string, number][] = [['a', 1], ['a', 1], ['b', 2], ['a', 3], ['b', 1], ['c', 2]];
    const best: Record<string, number> = {};
    let total = 0;
    for (const [id, stars] of history) {
      total += xpGain(best[id] ?? 0, stars);
      best[id] = Math.max(best[id] ?? 0, stars);
    }
    expect(total).toBe(xpOf(best));
  });
});

describe('stageOf and growth', () => {
  it('hatches the egg after the first completed level', () => {
    expect(stageOf(0)).toBe('egg');
    expect(stageOf(xpGain(0, 1))).toBe('foal');
  });

  it('changes stage exactly at the thresholds', () => {
    for (const s of STAGES) {
      expect(stageOf(STAGE_XP[s])).toBe(s);
      if (STAGE_XP[s] > 0) expect(stageOf(STAGE_XP[s] - 1)).not.toBe(s);
    }
  });

  it('fills the bar from one threshold to the next', () => {
    expect(growth(0)).toEqual({ stage: 'egg', fill: 0 });
    const { foal, horn } = STAGE_XP;
    expect(growth(foal)).toEqual({ stage: 'foal', fill: 0 });
    expect(growth((foal + horn) / 2)).toEqual({ stage: 'foal', fill: 0.5 });
    expect(growth(10_000)).toEqual({ stage: 'super', fill: 1 });
  });
});

describe('stage thresholds for the 91 levels', () => {
  const perLevel = (stars: number) => LEVELS.length * (1 + stars);
  /** Опыт в конце района d, если каждый уровень пройден на stars звёзд. */
  const atDistrictEnd = (d: number, stars: number) => LEVELS.filter((l) => l.district <= d).length * (1 + stars);

  it('go up strictly in stage order', () => {
    const xs = STAGES.map((s) => STAGE_XP[s]);
    expect(xs[0]).toBe(0);
    expect(xs[1]).toBe(1);
    for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeGreaterThan(xs[i - 1]);
  });

  it('make every stage reachable: super below the maximum of 364', () => {
    expect(perLevel(3)).toBe(364);
    expect(stageOf(perLevel(3))).toBe('super');
  });

  it('change at district ends for a child with 2 stars on average', () => {
    expect(stageOf(atDistrictEnd(1, 2))).toBe('foal');
    expect(stageOf(atDistrictEnd(2, 2))).toBe('horn');
    expect(stageOf(atDistrictEnd(3, 2))).toBe('horn');
    expect(stageOf(atDistrictEnd(4, 2))).toBe('wings');
    expect(stageOf(atDistrictEnd(5, 2))).toBe('super');
  });

  it('give wings for districts 1–7 on 1 star; districts 1–8 (56 levels), even on 1 star, give super', () => {
    expect(stageOf(atDistrictEnd(7, 1))).toBe('wings');
    expect(stageOf(atDistrictEnd(8, 1))).toBe('super');
    expect(stageOf(perLevel(1))).toBe('super');
    expect(stageOf(perLevel(2))).toBe('super');
  });

  it('do not skip a stage within one level (at most 4 xp per level)', () => {
    for (let i = 1; i < STAGES.length - 1; i++) {
      expect(STAGE_XP[STAGES[i + 1]] - STAGE_XP[STAGES[i]]).toBeGreaterThan(4);
    }
  });
});

describe('pet: energy, basket, feeding', () => {
  const pet = (over: Partial<Pet> = {}): Pet => ({ ...newPet('pink'), ...over });

  it('starts with 5 hearts and an empty basket', () => {
    expect(newPet('mint')).toEqual({ color: 'mint', energy: MAX_ENERGY, apples: 0, hero: 'pony', outfit: {} });
    expect(MAX_ENERGY).toBe(5);
  });

  it('spends one heart per completed level and never goes below zero', () => {
    expect(petReducer(pet(), { type: 'complete', apples: 0 }).energy).toBe(4);
    expect(petReducer(pet({ energy: 0 }), { type: 'complete', apples: 0 }).energy).toBe(0);
  });

  it('puts the collected apples into the basket', () => {
    expect(petReducer(pet({ apples: 2 }), { type: 'complete', apples: 3 }).apples).toBe(5);
  });

  it('feeds grass for +1 heart without using the basket', () => {
    expect(petReducer(pet({ energy: 0 }), { type: 'feed', food: 'grass' })).toEqual(pet({ energy: 1 }));
  });

  it('feeds an apple for +2 hearts, up to 5, and takes it from the basket', () => {
    expect(petReducer(pet({ energy: 1, apples: 2 }), { type: 'feed', food: 'apple' })).toEqual(pet({ energy: 3, apples: 1 }));
    expect(petReducer(pet({ energy: 4, apples: 1 }), { type: 'feed', food: 'apple' })).toEqual(pet({ energy: 5, apples: 0 }));
  });

  it('does not eat when full or when there is no apple', () => {
    const full = pet({ apples: 1 });
    expect(feedOutcome(full, 'grass')).toBe('full');
    expect(petReducer(full, { type: 'feed', food: 'apple' })).toBe(full);
    const noApples = pet({ energy: 2 });
    expect(feedOutcome(noApples, 'apple')).toBe('noFood');
    expect(petReducer(noApples, { type: 'feed', food: 'apple' })).toBe(noApples);
    expect(feedOutcome(noApples, 'grass')).toBe('ate');
  });

  it('can play only with at least one heart', () => {
    expect(canPlay(pet({ energy: 1 }))).toBe(true);
    expect(canPlay(pet({ energy: 0 }))).toBe(false);
  });
});

describe('applesFrom: apples for the basket', () => {
  const at = { x: 0, y: 0 };
  const apple: Item = { kind: 'apple', at };

  it('counts apples of countApples levels only', () => {
    expect(applesFrom({ type: 'countApples', count: 3 }, [apple, apple, apple])).toBe(3);
    expect(applesFrom({ type: 'reach' }, [apple])).toBe(0);
    expect(applesFrom({ type: 'countApples', count: 1 }, [{ kind: 'key', at }, apple])).toBe(1);
  });
});

describe('hero: единорог или дракончик', () => {
  it('has two heroes, the unicorn first', () => {
    expect(HEROES).toEqual(['pony', 'dragon']);
  });

  it('starts a pet with the chosen hero', () => {
    expect(newPet('sky', 'dragon')).toEqual({ color: 'sky', energy: MAX_ENERGY, apples: 0, hero: 'dragon', outfit: {} });
  });

  it('changes only the look: colour, hearts and apples stay', () => {
    const pet = { ...newPet('peach'), energy: 2, apples: 3 };
    expect(petReducer(pet, { type: 'hero', hero: 'dragon' })).toEqual({ ...pet, hero: 'dragon' });
    expect(petReducer({ ...pet, hero: 'dragon' }, { type: 'hero', hero: 'pony' })).toEqual(pet);
  });

  it('keeps the hero through levels and feeding', () => {
    const pet = { ...newPet('mint', 'dragon'), energy: 3, apples: 1 };
    expect(petReducer(pet, { type: 'complete', apples: 2 }).hero).toBe('dragon');
    expect(petReducer(pet, { type: 'feed', food: 'apple' }).hero).toBe('dragon');
  });
});

describe('outfit: надеть, снять, смена героя (§7.3)', () => {
  it('wears and takes off an item, one per slot', () => {
    const pet = newPet('sky');
    const capped = petReducer(pet, { type: 'wear', item: 'cap' });
    expect(capped.outfit).toEqual({ hat: 'cap' });
    expect(petReducer(capped, { type: 'wear', item: 'crown' }).outfit).toEqual({ hat: 'crown' });
    expect(petReducer(capped, { type: 'wear', item: 'cap' }).outfit).toEqual({});
  });

  it('keeps the outfit when the parent changes the hero, and through levels and feeding', () => {
    const pet = { ...newPet('mint'), energy: 3, outfit: { hat: 'beanie', boots: 'fur' } as const };
    expect(petReducer(pet, { type: 'hero', hero: 'dragon' }).outfit).toEqual(pet.outfit);
    expect(petReducer(pet, { type: 'complete', apples: 1 }).outfit).toEqual(pet.outfit);
    expect(petReducer(pet, { type: 'feed', food: 'grass' }).outfit).toEqual(pet.outfit);
  });
});
