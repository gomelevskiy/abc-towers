import { describe, it, expect } from 'vitest';
import { isSolved, replaceAt, singleFixes, validLength, wrongArrow } from './fix';
import { makeLevel } from './fixtures';

// 4×3, старт (0,1), замок (3,1), деревья на (2,1) и (0,0).
const level = makeLevel({ obstacles: [{ x: 2, y: 1 }, { x: 0, y: 0 }] });
// Верно: → ↑ → → ↓. В заготовке вторая стрелка «→» упирается в дерево.
const broken = ['right', 'right', 'right', 'right', 'down'] as const;

describe('fix the path', () => {
  it('measures the valid prefix', () => {
    expect(validLength(level, broken)).toBe(1);
    expect(validLength(level, ['right', 'up', 'right', 'right', 'down'])).toBe(5);
    expect(validLength(level, ['left'])).toBe(0);
  });

  it('stops counting after the castle', () => {
    const open = makeLevel();
    expect(validLength(open, ['right', 'right', 'right', 'up'])).toBe(3);
  });

  it('replaces an arrow and keeps a valid tail', () => {
    expect(replaceAt(level, broken, 1, 'up')).toEqual({
      dirs: ['right', 'up', 'right', 'right', 'down'],
      cut: false,
    });
  });

  it('cuts the tail with a bump when it becomes invalid', () => {
    expect(replaceAt(level, ['right', 'up', 'right', 'right', 'down'], 1, 'down')).toEqual({
      dirs: ['right', 'down', 'right', 'right'],
      cut: true,
    });
  });

  it('knows a solved path', () => {
    expect(isSolved(level, ['right', 'up', 'right', 'right', 'down'])).toBe(true);
    expect(isSolved(level, broken)).toBe(false);
    expect(isSolved(level, ['right', 'up'])).toBe(false);
  });

  it('finds the wrong arrow', () => {
    expect(wrongArrow(level, broken)).toBe(1);
  });

  it('finds a wrong arrow that leads into a dead end, not only into a wall', () => {
    const letter = makeLevel({
      items: [{ kind: 'letter', at: { x: 1, y: 0 }, letter: 'А' }],
      task: { type: 'deliverLetter', letter: 'А' },
    });
    // Вторая → проходит под буквой: после неё букву А уже не взять — дорожка не пускает назад.
    expect(wrongArrow(letter, ['right', 'right', 'up', 'right'])).toBe(1);
  });

  it('has no wrong arrow on a solved or merely unfinished path', () => {
    expect(wrongArrow(level, ['right', 'up', 'right', 'right', 'down'])).toBeNull();
    expect(wrongArrow(level, ['right', 'up'])).toBeNull();
  });

  it('lists single fixes', () => {
    expect(singleFixes(level, broken)).toEqual([{ index: 1, dir: 'up' }]);
  });
});
