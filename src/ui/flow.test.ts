import { describe, it, expect } from 'vitest';
import { initialScreen, route, type Screen } from './flow';
import { emptySave, type SaveData } from '../storage/save';
import { newPet } from '../pet/pet';

const save = (giftPending?: 'beanie' | 'crown'): SaveData => ({ ...emptySave(), pet: { ...newPet('mint'), ...(giftPending ? { giftPending } : {}) } });
const open = ['beanie'] as const;

describe('навигация и подарок (§7.3, §8)', () => {
  const targets: Screen[] = [{ name: 'map' }, { name: 'home' }, { name: 'level', index: 7, attempt: 0 }, { name: 'level', index: 6, attempt: 1 }];

  it('ждущий подарок перехватывает ▶, ещё раз, карту и домик и ведёт потом туда же', () => {
    for (const next of targets) expect(route(save('beanie'), open, next, false)).toEqual({ name: 'gift', item: 'beanie', next });
  });

  it('без подарка — обычная навигация', () => {
    for (const next of targets) expect(route(save(), open, next, false)).toEqual(next);
  });

  it('время сессии вышло: сначала подарок, потом «спокойной ночи»', () => {
    expect(route(save('beanie'), open, { name: 'map' }, true)).toEqual({ name: 'gift', item: 'beanie', next: { name: 'night' } });
    expect(route(save(), open, { name: 'map' }, true)).toEqual({ name: 'night' });
  });

  it('уход с подарка: без нового перехвата, но таймер действует', () => {
    expect(route(save('beanie'), open, { name: 'map' }, false, false)).toEqual({ name: 'map' });
    expect(route(save('beanie'), open, { name: 'level', index: 7, attempt: 0 }, true, false)).toEqual({ name: 'night' });
  });

  it('после загрузки подарок показывается сразу; вещь закрытого района — нет', () => {
    expect(initialScreen(save('beanie'), open)).toEqual({ name: 'gift', item: 'beanie', next: { name: 'map' } });
    expect(initialScreen(save('crown'), open)).toEqual({ name: 'map' });
    expect(initialScreen(save(), open)).toEqual({ name: 'map' });
  });
});
