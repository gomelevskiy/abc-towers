import { describe, it, expect } from 'vitest';
import { completeLevel, finishLevel, giftShown, recordResult, resetProgress, isUnlocked, currentIndex, saveColoring } from './progress';
import { blank, paint } from '../minigames/coloring';
import { emptySave } from './save';
import { makeLevel } from '../core/fixtures';
import { newPet } from '../pet/pet';

const levels = [makeLevel({ id: 'a' }), makeLevel({ id: 'b' }), makeLevel({ id: 'c' })];

describe('progress', () => {
  it('keeps the best stars', () => {
    const s1 = recordResult(emptySave(), 'a', 2);
    expect(recordResult(s1, 'a', 1).levels.a).toBe(2);
    expect(recordResult(s1, 'a', 3).levels.a).toBe(3);
  });

  it('unlocks the first level and the one after a completed level', () => {
    const save = recordResult(emptySave(), 'a', 1);
    expect(isUnlocked(levels, emptySave(), 0)).toBe(true);
    expect(isUnlocked(levels, emptySave(), 1)).toBe(false);
    expect(isUnlocked(levels, save, 1)).toBe(true);
    expect(isUnlocked(levels, save, 2)).toBe(false);
  });

  it('unlockAll opens every level without touching stars', () => {
    const save = { ...emptySave(), settings: { ...emptySave().settings, unlockAll: true } };
    expect([0, 1, 2].map((i) => isUnlocked(levels, save, i))).toEqual([true, true, true]);
    expect(save.levels).toEqual({});
    expect(currentIndex(levels, save)).toBe(0);
  });

  it('points to the first unfinished level', () => {
    expect(currentIndex(levels, emptySave())).toBe(0);
    const save = recordResult(recordResult(emptySave(), 'a', 1), 'b', 3);
    expect(currentIndex(levels, save)).toBe(2);
  });

  it('has no current level once every level is complete', () => {
    const save = recordResult(recordResult(recordResult(emptySave(), 'a', 1), 'b', 3), 'c', 1);
    expect(currentIndex(levels, save)).toBeNull();
  });

  it('completing a level records stars, spends a heart and fills the basket', () => {
    const save = { ...emptySave(), pet: newPet('sky') };
    const after = completeLevel(save, 'a', 2, 3);
    expect(after.levels.a).toBe(2);
    expect(after.pet).toEqual({ color: 'sky', energy: 4, apples: 3, hero: 'pony', outfit: {} });
    // Переигрывание тоже тратит сердечко, но звёзды остаются лучшими.
    expect(completeLevel(after, 'a', 1, 0)).toEqual({ ...after, pet: { color: 'sky', energy: 3, apples: 3, hero: 'pony', outfit: {} } });
  });

  it('with unlockAll completing a level keeps stars but still spends a heart', () => {
    const base = { ...emptySave(), pet: newPet('sky') };
    const save = { ...base, settings: { ...base.settings, unlockAll: true } };
    const after = completeLevel(save, 'b', 3, 2);
    expect(after.levels).toEqual({});
    expect(after.pet).toEqual({ color: 'sky', energy: 4, apples: 2, hero: 'pony', outfit: {} });
  });

  it('completing a level without a pet only records stars', () => {
    expect(completeLevel(emptySave(), 'a', 3, 0)).toEqual(recordResult(emptySave(), 'a', 3));
  });
});

describe('подарок за район (§7.3)', () => {
  const two = [makeLevel({ id: 'a', district: 1 }), makeLevel({ id: 'b', district: 1 }), makeLevel({ id: 'c', district: 2 })];
  const withPet = (levelsDone: Record<string, number>, unlockAll = false) => ({
    ...emptySave(),
    levels: levelsDone,
    pet: newPet('sky'),
    settings: { ...emptySave().settings, unlockAll },
  });

  it('последний непройденный уровень района оставляет подарок в сохранении', () => {
    expect(finishLevel(two, withPet({ a: 1 }), 'b', 2, 0).pet?.giftPending).toBe('beanie');
    expect(finishLevel(two, withPet({}), 'a', 3, 0).pet?.giftPending).toBeUndefined();
  });

  it('переигровка пройденного района и режим «все уровни» подарка не дают', () => {
    expect(finishLevel(two, withPet({ a: 1, b: 1 }), 'b', 3, 0).pet?.giftPending).toBeUndefined();
    expect(finishLevel(two, withPet({ a: 1 }, true), 'b', 3, 0).pet?.giftPending).toBeUndefined();
  });

  it('показанный подарок убирается; сброс убирает и неполученный', () => {
    const won = finishLevel(two, withPet({ a: 1 }), 'b', 1, 0);
    expect(giftShown(won).pet).not.toHaveProperty('giftPending');
    expect(giftShown(won).levels).toEqual(won.levels);
    expect(resetProgress(won)).toEqual({ ...won, levels: {}, pet: null });
  });

  it('каждая заливка пишется в галерею, стёртая картинка убирается, остальное сохранение не трогается', () => {
    const base = { ...emptySave(), levels: { a: 2 } };
    const one = saveColoring(base, 'castle', paint(blank('castle'), 0, 3));
    expect(one.coloring?.castle?.[0]).toBe(3);
    expect(one.levels).toEqual(base.levels);
    const two = saveColoring(one, 'castle', paint(one.coloring!.castle!, 1, 5));
    expect(two.coloring?.castle?.slice(0, 2)).toEqual([3, 5]);
    expect(saveColoring(two, 'castle', blank('castle'))).not.toHaveProperty('coloring');
  });

  it('сброс прогресса очищает и галерею раскрасок, настройки остаются', () => {
    const drawn = { ...emptySave(), levels: { a: 2 }, coloring: { castle: [1, 2, 3] } };
    const reset = resetProgress(drawn);
    expect(reset).not.toHaveProperty('coloring');
    expect(reset.settings).toEqual(drawn.settings);
  });
});
