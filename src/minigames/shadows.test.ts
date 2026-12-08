import { describe, expect, it } from 'vitest';
import { SHADOW_PICTURES } from './categories';
import { mulberry32 } from './rng';
import { SHADOW_HINT, SHADOW_TASKS, shadowRound } from './shadows';

const seeds = Array.from({ length: 200 }, (_, i) => i + 1);

describe('shadowRound', () => {
  it('6 tasks: 3 options first, then 4; target is among the options', () => {
    const round = shadowRound(mulberry32(1));
    expect(round).toHaveLength(SHADOW_TASKS);
    expect(round.map((t) => t.options.length)).toEqual([3, 3, 3, 4, 4, 4]);
    for (const t of round) expect(t.options).toContain(t.target);
  });
  it('options are distinct pictures from the pool, targets do not repeat in a round', () => {
    for (const seed of seeds) {
      const round = shadowRound(mulberry32(seed));
      for (const t of round) {
        expect(new Set(t.options).size).toBe(t.options.length);
        for (const o of t.options) expect(SHADOW_PICTURES).toContain(o);
      }
      expect(new Set(round.map((t) => t.target)).size).toBe(round.length);
    }
  });
  it('options of neighbouring tasks never overlap', () => {
    for (const seed of seeds) {
      const round = shadowRound(mulberry32(seed));
      for (let i = 1; i < round.length; i++) {
        for (const o of round[i].options) expect(round[i - 1].options).not.toContain(o);
      }
    }
  });
  it('has a parent hint', () => expect(SHADOW_HINT).toBe('Какая картинка подходит к тени?'));
});
