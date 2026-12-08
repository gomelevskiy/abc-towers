import { describe, it, expect } from 'vitest';
import { PET_COLORS } from '../../pet/pet';
import { PET_PALETTE } from './palette';

describe('pet palette', () => {
  it('has a coat and a mane for each of the 6 egg colours', () => {
    expect(PET_COLORS).toHaveLength(6);
    for (const c of PET_COLORS) {
      expect(PET_PALETTE[c].body, c).toMatch(/^#[0-9a-f]{6}$/);
      expect(PET_PALETTE[c].mane, c).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('makes every egg look different', () => {
    expect(new Set(PET_COLORS.map((c) => PET_PALETTE[c].body)).size).toBe(6);
    expect(new Set(PET_COLORS.map((c) => PET_PALETTE[c].mane)).size).toBe(6);
  });
});
