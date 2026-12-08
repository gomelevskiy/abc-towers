import { describe, it, expect } from 'vitest';
import { barStart, heartStates } from './meters';
import { STAGE_XP } from '../../pet/pet';

describe('heartStates', () => {
  it('shows full and empty hearts without a change', () => {
    expect(heartStates(3)).toEqual(['full', 'full', 'full', 'empty', 'empty']);
    expect(heartStates(0)).toEqual(['empty', 'empty', 'empty', 'empty', 'empty']);
  });

  it('marks the heart spent by a level', () => {
    expect(heartStates(2, 3)).toEqual(['full', 'full', 'lose', 'empty', 'empty']);
    expect(heartStates(0, 1)).toEqual(['lose', 'empty', 'empty', 'empty', 'empty']);
  });

  it('marks hearts filled by food', () => {
    expect(heartStates(3, 1)).toEqual(['full', 'gain', 'gain', 'empty', 'empty']);
  });
});

describe('barStart', () => {
  it('starts from the old fill within one stage', () => {
    const { foal, horn } = STAGE_XP;
    const mid = (foal + horn) / 2;
    expect(barStart(mid, mid + 2)).toBe(0.5);
  });

  it('starts from zero when the stage changed', () => {
    expect(barStart(0, 2)).toBe(0);
    expect(barStart(STAGE_XP.horn - 1, STAGE_XP.horn + 3)).toBe(0);
  });
});
