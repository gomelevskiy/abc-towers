import { describe, it, expect } from 'vitest';
import { LEVELS } from '../../content/levels';
import { CASTLES } from './Castle';
import { backgroundOf, isDarkDistrict } from './backgrounds';

const DISTRICTS = [...new Set(LEVELS.map((l) => l.district))];

describe('district look', () => {
  it('every district has its own castle', () => {
    for (const d of DISTRICTS) expect(CASTLES[d], `district ${d}`).toBeTypeOf('function');
    expect(new Set(DISTRICTS.map((d) => CASTLES[d])).size).toBe(DISTRICTS.length);
  });

  it('every district has a background', () => {
    for (const d of DISTRICTS) expect(backgroundOf(d), `district ${d}`).toMatch(/\.jpg/);
  });

  it('district 7: its own d7.jpg; light', () => {
    expect(backgroundOf(7)).toMatch(/d7\.jpg/);
    expect(isDarkDistrict(7)).toBe(false);
  });

  it('district 8: its own d8.jpg or, until it is drawn, the background of district 6; light', () => {
    expect(backgroundOf(8)).toMatch(/d8\.jpg/);
    expect(isDarkDistrict(8)).toBe(false);
  });

  it('district 9: its own d9.jpg; light', () => {
    expect(backgroundOf(9)).toMatch(/d9\.jpg/);
    expect(isDarkDistrict(9)).toBe(false);
  });

  it('district 10: the abacus background d12.jpg (d10/d11.jpg wait for their districts); light', () => {
    expect(DISTRICTS).toContain(10);
    expect(backgroundOf(10)).toMatch(/d12\.jpg/);
    expect(isDarkDistrict(10)).toBe(false);
  });

  it('district 11: its own d13.jpg (steps and measuring tape); light', () => {
    expect(DISTRICTS).toContain(11);
    expect(backgroundOf(11)).toMatch(/d13\.jpg/);
    expect(isDarkDistrict(11)).toBe(false);
  });

  it('district 12: the gift boxes d10.jpg; light', () => {
    expect(DISTRICTS).toContain(12);
    expect(backgroundOf(12)).toMatch(/d10\.jpg/);
    expect(isDarkDistrict(12)).toBe(false);
  });

  it('district 13: the traffic lights and bridges d11.jpg; light', () => {
    expect(DISTRICTS).toContain(13);
    expect(backgroundOf(13)).toMatch(/d11\.jpg/);
    expect(isDarkDistrict(13)).toBe(false);
  });
});
