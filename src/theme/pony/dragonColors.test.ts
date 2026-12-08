import { describe, it, expect } from 'vitest';
import { PET_COLORS } from '../../pet/pet';
import { PET_PALETTE } from './palette';
import { dragonColors } from './dragonColors';
import { hueOf, lightOf } from './color';

const gap = (a: string, b: string) => {
  const d = Math.abs(hueOf(a) - hueOf(b)) % 360;
  return Math.min(d, 360 - d);
};
/** Часть читается на чешуе: другой оттенок или заметно другая светлота. */
const readable = (part: string, scale: string) => gap(part, scale) >= 25 || Math.abs(lightOf(part) - lightOf(scale)) >= 0.12;

describe('dragon colours (§7.2)', () => {
  const all = PET_COLORS.map((c) => [c, dragonColors(PET_PALETTE[c])] as const);

  it('are hex colours for every egg colour', () => {
    for (const [c, p] of all) for (const [part, v] of Object.entries(p)) expect(v, `${c}.${part}`).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('give six different scales, coloured by the pet colour', () => {
    expect(new Set(all.map(([, p]) => p.scale)).size).toBe(6);
    for (const [c, p] of all) expect(gap(p.scale, PET_PALETTE[c].body), c).toBeLessThan(12);
  });

  it('keep the belly and the horns readable on the scales', () => {
    for (const [c, p] of all) {
      expect(readable(p.belly, p.scale), `${c} belly`).toBe(true);
      expect(readable(p.horn, p.scale), `${c} horn`).toBe(true);
    }
  });

  it('draw the outline darker than the scales and the shade', () => {
    for (const [c, p] of all) {
      expect(lightOf(p.line), c).toBeLessThan(lightOf(p.shade) - 0.15);
      expect(lightOf(p.shade), c).toBeLessThan(lightOf(p.scale));
      expect(lightOf(p.light), c).toBeGreaterThan(lightOf(p.scale));
    }
  });

  it('keep the cream belly and peach horns of the reference on cool colours', () => {
    const sky = dragonColors(PET_PALETTE.sky);
    expect(hueOf(sky.belly)).toBeGreaterThan(30);
    expect(hueOf(sky.belly)).toBeLessThan(55);
    expect(hueOf(sky.horn)).toBeGreaterThan(15);
    expect(hueOf(sky.horn)).toBeLessThan(40);
  });
});
