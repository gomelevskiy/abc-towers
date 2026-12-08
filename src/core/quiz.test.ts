import { describe, it, expect } from 'vitest';
import { canMark, finishOf, isRightGuess, programOk, rightCard, routeOf } from './quiz';
import { attemptStars } from './stars';
import { makeLevel } from './fixtures';
import type { Block } from './program';
import type { Dir } from './types';

const arrows = (...dirs: Dir[]): Block[] => dirs.map((dir) => ({ kind: 'dir', dir }));
const loop = (times: number, ...pattern: Dir[]): Block => ({ kind: 'repeat', pattern, times });

// 4×3, старт (0,1), дерево на (2,1).
const field = { obstacles: [{ x: 2, y: 1 }] };

describe('quiz: guess where the program ends (§4.7)', () => {
  const program = [...arrows('right', 'up'), loop(2, 'right')];
  const level = makeLevel({ ...field, castle: { x: 3, y: 0 }, quiz: { kind: 'predict', program } });

  it('finds the finish of a program, expanding 🔁', () => {
    expect(finishOf(level, program)).toEqual({ x: 3, y: 0 });
    expect(finishOf(level, [loop(3, 'right', 'up')])).toEqual({ x: 3, y: -2 });
    expect(finishOf(level, [])).toEqual(level.start);
  });

  it('lets the child mark any free cell but the hero’s own and trees', () => {
    expect(canMark(level, { x: 3, y: 2 })).toBe(true);
    expect(canMark(level, { x: 0, y: 1 })).toBe(false);
    expect(canMark(level, { x: 2, y: 1 })).toBe(false);
    expect(canMark(level, { x: 4, y: 1 })).toBe(false);
  });

  it('checks the guess against the finish', () => {
    expect(isRightGuess(level, { x: 3, y: 0 })).toBe(true);
    expect(isRightGuess(level, { x: 2, y: 0 })).toBe(false);
  });

  it('compares with the real finish of the program, not with `castle`', () => {
    const moved = { ...level, castle: { x: 3, y: 2 } };
    expect(isRightGuess(moved, { x: 3, y: 0 })).toBe(true);
    expect(isRightGuess(moved, { x: 3, y: 2 })).toBe(false);
    expect(isRightGuess(makeLevel(), { x: 3, y: 1 })).toBe(false);
  });

  it('accepts only programs that stay on the board, off trees and off their own trail', () => {
    expect(programOk(level, program)).toBe(true);
    expect(programOk(level, arrows('right', 'right'))).toBe(false);
    expect(programOk(level, arrows('left'))).toBe(false);
    expect(programOk(level, arrows('up', 'down'))).toBe(false);
    expect(programOk(level, [])).toBe(false);
  });
});

describe('quiz: which program fits (§4.7)', () => {
  const right = [...arrows('up', 'right', 'right', 'right')];
  const wrong = [...arrows('up', 'right', 'right')];
  const level = makeLevel({ ...field, castle: { x: 3, y: 0 }, quiz: { kind: 'chooseProgram', cards: [wrong, right] } });

  it('finds the only card that reaches the castle', () => {
    expect(rightCard(level)).toBe(1);
  });

  it('returns -1 without a quiz or without a fitting card', () => {
    expect(rightCard(makeLevel())).toBe(-1);
    expect(rightCard({ ...level, quiz: { kind: 'chooseProgram', cards: [wrong] } })).toBe(-1);
  });

  it('draws the route of the right card from the hero to the castle', () => {
    expect(routeOf(level)).toEqual([
      { x: 0, y: 1 },
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 3, y: 0 },
    ]);
    expect(routeOf(makeLevel())).toEqual([]);
  });
});

describe('attemptStars', () => {
  it('gives 3 for the first try, 2 for the second, 1 later', () => {
    expect([1, 2, 3, 4, 9].map(attemptStars)).toEqual([3, 2, 1, 1, 1]);
  });
});
