import { describe, expect, it } from 'vitest';
import { isSyllable } from '../content/syllables';
import { mazeRound, shortestDistance } from './maze';
import { readingRound } from './reading';

describe('лабиринты', () => {
  it('у всех карт есть проходимый маршрут, а финиш помечен', () => {
    for (let i = 0; i < 6; i++) {
      const { cells, start, goal } = mazeRound(i);
      expect(start.tile).toBe('S');
      expect(goal.tile).toBe('F');
      expect(shortestDistance(cells, start, goal)).toBeGreaterThan(0);
      expect(shortestDistance(cells, start, goal)).toBeLessThan(Infinity);
    }
  });

  it('в третьем раунде верхняя дорожка вдвое короче обхода', () => {
    const { cells, start, goal, shortest } = mazeRound(2);
    expect(shortest).toBe(true);
    expect(shortestDistance(cells, start, goal)).toBe(4);
    expect(shortestDistance(cells.filter((cell) => cell.x !== 2 || cell.y !== 0), start, goal)).toBe(8);
  });
});

describe('буквы и слоги', () => {
  it('первые три раунда знакомят с буквами, далее появляются слоги', () => {
    expect([0, 1, 2, 3, 4].map((round) => readingRound(round, 0.4).syllable)).toEqual([false, false, false, false, true]);
  });

  it('у каждой картинки один верный ответ среди трёх вариантов', () => {
    for (let round = 0; round < 58; round++) {
      const { word, beginning, ending, answer, choices, syllable } = readingRound(round, 0.54);
      expect(new Set(choices).size).toBe(3);
      expect(choices).toContain(answer);
      if (syllable) {
        expect(isSyllable(answer)).toBe(true);
        expect(`${beginning}${answer}${ending}`.replaceAll(' ', '')).toBe(word.toUpperCase());
      } else {
        expect(word.toUpperCase().startsWith(answer)).toBe(true);
      }
    }
  });
});
