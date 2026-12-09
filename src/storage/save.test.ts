import { describe, it, expect } from 'vitest';
import { load, persist, decodeSave, emptySave, SAVE_KEY, type KV } from './save';
import { PALETTE, blank } from '../minigames/coloring';

function memory(initial: Record<string, string> = {}): KV {
  const data = { ...initial };
  return {
    getItem: (k) => data[k] ?? null,
    setItem: (k, v) => {
      data[k] = v;
    },
  };
}

const stored = (value: unknown) => memory({ [SAVE_KEY]: JSON.stringify(value) });
const defaults = { timerMin: 20, unlockAll: false, parentHints: true, jingles: true } as const;
const pet = { color: 'mint', energy: 3, apples: 2, hero: 'pony', outfit: {} } as const;
const dragon = { ...pet, hero: 'dragon' } as const;
/** Питомец из сохранений до версии 4 — без героя. */
const oldPet = { color: 'mint', energy: 3, apples: 2 } as const;

describe('save', () => {
  it('returns an empty save when nothing is stored', () => {
    expect(load(memory())).toEqual(emptySave());
    expect(emptySave()).toEqual({ version: 5, levels: {}, pet: null, settings: defaults });
  });

  it('round-trips data with the pet', () => {
    const kv = memory();
    persist({ version: 5, levels: { 'd1-1': 3 }, pet, settings: defaults }, kv);
    expect(load(kv)).toEqual({ version: 5, levels: { 'd1-1': 3 }, pet, settings: defaults });
  });

  it('migrates a version 1 save: stars kept, no pet yet', () => {
    expect(load(stored({ version: 1, levels: { 'd1-1': 3, 'd1-2': 1 } }))).toEqual({
      version: 5,
      levels: { 'd1-1': 3, 'd1-2': 1 },
      pet: null,
      settings: defaults,
    });
  });

  it('starts clean on broken json or unknown version', () => {
    expect(load(memory({ [SAVE_KEY]: '{oops' }))).toEqual(emptySave());
        expect(load(stored({ levels: { a: 3 } }))).toEqual(emptySave());
    expect(load(stored([1, 2]))).toEqual(emptySave());
  });

  it('drops invalid star values', () => {
    expect(load(stored({ version: 1, levels: { a: 2, b: 7, c: 'x' } }))).toEqual({ version: 5, levels: { a: 2 }, pet: null, settings: defaults });
  });

  it('resets a broken pet but keeps the stars', () => {
    const broken = [
      'oops',
      { ...oldPet, color: 'gold' },
      { ...oldPet, energy: 9 },
      { ...oldPet, energy: 1.5 },
      { ...oldPet, apples: -1 },
      { color: 'mint' },
    ];
    for (const p of broken) {
      expect(load(stored({ version: 2, levels: { a: 3 }, pet: p }))).toEqual({ version: 5, levels: { a: 3 }, pet: null, settings: defaults });
    }
  });

  it('works without storage', () => {
    expect(load(null)).toEqual(emptySave());
    expect(() => persist(emptySave(), null)).not.toThrow();
  });

  it('swallows storage errors', () => {
    const broken: KV = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('full');
      },
    };
    expect(load(broken)).toEqual(emptySave());
    expect(() => persist(emptySave(), broken)).not.toThrow();
  });

  it('migrates v2 to v4 keeping stars and pet, hero is the unicorn', () => {
    expect(load(stored({ version: 2, levels: { a: 2 }, pet: oldPet }))).toEqual({ version: 5, levels: { a: 2 }, pet, settings: defaults });
  });

  it('round-trips settings', () => {
    const kv = memory();
    const settings = { timerMin: 15, unlockAll: true, parentHints: false, jingles: false } as const;
    persist({ version: 5, levels: {}, pet, settings }, kv);
    expect(load(kv).settings).toEqual(settings);
  });

  it('falls back to defaults field by field, keeping stars and pet', () => {
    const r = load(stored({ version: 3, levels: { a: 3 }, pet: oldPet, settings: { timerMin: 7, unlockAll: 'yes', parentHints: false } }));
    expect(r.settings).toEqual({ ...defaults, parentHints: false });
    expect(r.levels).toEqual({ a: 3 });
    expect(r.pet).toEqual(pet);
    expect(load(stored({ version: 3, levels: {}, pet: oldPet, settings: 5 })).settings).toEqual(defaults);
    expect(load(stored({ version: 3, levels: {}, pet: oldPet })).settings).toEqual(defaults);
  });

  it('migrates v3 to v4: the pet becomes a unicorn, everything else stays', () => {
    const settings = { timerMin: 10, unlockAll: false, parentHints: false, jingles: true } as const;
    expect(load(stored({ version: 3, levels: { a: 2 }, pet: oldPet, settings }))).toEqual({ version: 5, levels: { a: 2 }, pet, settings });
    expect(load(stored({ version: 3, levels: { a: 2 }, pet: null, settings }))).toEqual({ version: 5, levels: { a: 2 }, pet: null, settings });
  });

  it('round-trips a dragon', () => {
    const kv = memory();
    persist({ version: 5, levels: { a: 1 }, pet: dragon, settings: defaults }, kv);
    expect(load(kv).pet).toEqual(dragon);
  });

  it('turns a broken hero into the unicorn without dropping the pet', () => {
    for (const hero of ['cat', 5, null, undefined]) {
      expect(load(stored({ version: 4, levels: { a: 3 }, pet: { ...oldPet, hero }, settings: defaults }))).toEqual({
        version: 5,
        levels: { a: 3 },
        pet,
        settings: defaults,
      });
    }
  });

  it('reads a save from a newer version as the current one instead of dropping progress', () => {
    const settings = { timerMin: 15, unlockAll: false, parentHints: false, jingles: true } as const;
    const future = { version: 7, levels: { a: 2, b: 9 }, pet: { ...dragon, hat: 'red', outfit: { hat: 'crown', jacket: 'cape' } }, settings: { ...settings, music: true }, extra: [1] };
    expect(load(stored(future))).toEqual({ version: 5, levels: { a: 2 }, pet: { ...dragon, outfit: { hat: 'crown' } }, settings });
    expect(load(stored({ version: 6, levels: { a: 1 } }))).toEqual({ version: 5, levels: { a: 1 }, pet: null, settings: defaults });
  });

  it('migrates v4 to v5: the pet keeps everything and wears nothing yet', () => {
    const settings = { timerMin: 10, unlockAll: true, parentHints: false, jingles: true } as const;
    const v4 = { color: 'sun', energy: 1, apples: 7, hero: 'dragon' };
    expect(load(stored({ version: 4, levels: { 'd1-1': 3, 'd1-2': 1 }, pet: v4, settings }))).toEqual({
      version: 5,
      levels: { 'd1-1': 3, 'd1-2': 1 },
      pet: { ...v4, outfit: {} },
      settings,
    });
    expect(load(stored({ version: 4, levels: { a: 2 }, pet: null, settings })).pet).toBeNull();
  });

  it('migrates every old version along the chain up to v5', () => {
    expect(load(stored({ version: 1, levels: { a: 1 } }))).toEqual({ version: 5, levels: { a: 1 }, pet: null, settings: defaults });
    expect(load(stored({ version: 2, levels: { a: 1 }, pet: oldPet })).pet).toEqual(pet);
    expect(load(stored({ version: 3, levels: { a: 1 }, pet: oldPet, settings: defaults })).pet).toEqual(pet);
  });

  it('round-trips the outfit and drops broken outfit pieces without dropping the pet', () => {
    const kv = memory();
    const dressed = { ...dragon, outfit: { hat: 'crown', boots: 'fur', glasses: 'hearts', jacket: 'sweater' } } as const;
    persist({ version: 5, levels: {}, pet: dressed, settings: defaults }, kv);
    expect(load(kv).pet).toEqual(dressed);
    const broken = { ...pet, outfit: { hat: 'fur', boots: 'fur', glasses: 7 } };
    expect(load(stored({ version: 5, levels: {}, pet: broken, settings: defaults })).pet).toEqual({ ...pet, outfit: { boots: 'fur' } });
    expect(load(stored({ version: 5, levels: {}, pet: { ...pet, outfit: 'oops' }, settings: defaults })).pet).toEqual(pet);
  });

  it('keeps a pending gift through a reload, drops an unknown one', () => {
    const kv = memory();
    persist({ version: 5, levels: {}, pet: { ...pet, giftPending: 'crown' }, settings: defaults }, kv);
    expect(load(kv).pet).toEqual({ ...pet, giftPending: 'crown' });
    expect(load(stored({ version: 5, levels: {}, pet: { ...pet, giftPending: 'scarf' }, settings: defaults })).pet).toEqual(pet);
  });

  it('keeps the coloring gallery through a reload; old saves have none (§7.1)', () => {
    const kv = memory();
    const castle = blank('castle').map((_, i) => i % PALETTE.length);
    persist({ version: 5, levels: { 'd1-1': 2 }, pet, settings: defaults, coloring: { castle } }, kv);
    expect(load(kv)).toEqual({ version: 5, levels: { 'd1-1': 2 }, pet, settings: defaults, coloring: { castle } });
    // Старое v5 без поля и миграция v4 — поля нет вовсе, не пустой объект.
    expect(load(stored({ version: 5, levels: {}, pet, settings: defaults }))).not.toHaveProperty('coloring');
    expect(load(stored({ version: 4, levels: {}, pet: oldPet, settings: defaults }))).not.toHaveProperty('coloring');
  });

  it('drops broken coloring pages one by one, keeps stars and pet', () => {
    const castle = blank('castle').map(() => 3);
    const raw = { version: 5, levels: { a: 3 }, pet, settings: defaults, coloring: { castle, house: [1, 2], ufo: [0], gift: blank('gift').map(() => 42) } };
    expect(load(stored(raw))).toEqual({ version: 5, levels: { a: 3 }, pet, settings: defaults, coloring: { castle } });
    const allBroken = load(stored({ ...raw, coloring: 'oops' }));
    expect(allBroken).not.toHaveProperty('coloring');
    expect(allBroken.pet).toEqual(pet);
  });

  it('still starts clean on a version that is not a positive integer', () => {
    for (const version of [0, -1, 2.5, '4', null]) expect(load(stored({ version, levels: { a: 3 } }))).toEqual(emptySave());
  });
});

it('переносит старое сохранение и отклоняет посторонний JSON или повреждённого питомца', () => {
  const save = { version: 5, levels: { 'd1-1': 2 }, pet, settings: defaults };
  expect(decodeSave(JSON.stringify(save), true)).toEqual(save);
  expect(decodeSave(JSON.stringify({ version: 1, levels: { 'd1-1': 3 } }), true))
    .toEqual({ ...emptySave(), levels: { 'd1-1': 3 } });
  expect(decodeSave('{"version":5}', true)).toBeNull();
  expect(decodeSave('{"version":5,"levels":{},"pet":{"hero":"dragon"}}', true)).toBeNull();
  expect(decodeSave('bad JSON', true)).toBeNull();
});
