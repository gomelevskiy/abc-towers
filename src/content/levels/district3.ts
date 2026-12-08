import type { Level } from '../../core/types';

/** Цветочный луг: С, Х, Ш; первый звук, счёт до пяти, «почини дорожку». */
export const DISTRICT_3: Level[] = [
  {
    id: 'd3-1', district: 3, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 2, y: 1 }],
    items: [
      { kind: 'picture', at: { x: 2, y: 0 }, letter: 'М' },
      { kind: 'picture', at: { x: 2, y: 2 }, letter: 'С' },
    ],
    task: { type: 'firstSound', letter: 'С' },
  },
  {
    id: 'd3-2', district: 3, cols: 6, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 5, y: 3 },
    obstacles: [{ x: 2, y: 1 }, { x: 3, y: 2 }],
    items: [
      { kind: 'apple', at: { x: 1, y: 0 } },
      { kind: 'apple', at: { x: 3, y: 0 } },
      { kind: 'apple', at: { x: 4, y: 1 } },
      { kind: 'apple', at: { x: 5, y: 2 } },
      { kind: 'apple', at: { x: 0, y: 3 } },
    ],
    task: { type: 'countApples', count: 4 },
  },
  {
    id: 'd3-3', district: 3, cols: 5, rows: 3,
    start: { x: 0, y: 2 }, castle: { x: 4, y: 0 },
    obstacles: [{ x: 2, y: 2 }, { x: 2, y: 0 }, { x: 0, y: 1 }],
    items: [],
    task: { type: 'reach' },
    // Верно: → ↑ → → ↑ →. Вторая стрелка ведёт в дерево.
    preset: ['right', 'right', 'right', 'right', 'up', 'right'],
  },
  {
    id: 'd3-4', district: 3, cols: 5, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 4, y: 3 },
    obstacles: [{ x: 1, y: 1 }, { x: 3, y: 2 }],
    items: [
      { kind: 'picture', at: { x: 2, y: 0 }, letter: 'Х' },
      { kind: 'picture', at: { x: 0, y: 2 }, letter: 'Ш' },
      { kind: 'picture', at: { x: 2, y: 2 }, letter: 'С' },
    ],
    task: { type: 'firstSound', letter: 'Ш' },
  },
  {
    id: 'd3-5', district: 3, cols: 6, rows: 5,
    start: { x: 0, y: 2 }, castle: { x: 5, y: 2 },
    obstacles: [{ x: 2, y: 2 }, { x: 3, y: 2 }],
    items: [
      { kind: 'apple', at: { x: 1, y: 1 } },
      { kind: 'apple', at: { x: 2, y: 1 } },
      { kind: 'apple', at: { x: 3, y: 1 } },
      { kind: 'apple', at: { x: 4, y: 1 } },
      { kind: 'apple', at: { x: 4, y: 3 } },
      { kind: 'apple', at: { x: 2, y: 4 } },
    ],
    task: { type: 'countApples', count: 5 },
  },
  {
    id: 'd3-6', district: 3, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 2, y: 1 }],
    items: [
      { kind: 'letter', at: { x: 2, y: 0 }, letter: 'Х' },
      { kind: 'letter', at: { x: 2, y: 2 }, letter: 'Ш' },
    ],
    task: { type: 'deliverLetter', letter: 'Х' },
    // Верно: ↑ → → → → ↓. Третья стрелка уводит вниз, и пони упирается в дерево.
    preset: ['up', 'right', 'down', 'right', 'right', 'down'],
  },
  {
    id: 'd3-7', district: 3, cols: 6, rows: 4,
    start: { x: 0, y: 3 }, castle: { x: 5, y: 0 },
    obstacles: [{ x: 1, y: 2 }, { x: 3, y: 1 }, { x: 4, y: 2 }],
    items: [
      { kind: 'key', at: { x: 0, y: 0 } },
      { kind: 'picture', at: { x: 2, y: 0 }, letter: 'Х' },
      { kind: 'picture', at: { x: 3, y: 3 }, letter: 'Ш' },
      { kind: 'picture', at: { x: 2, y: 2 }, letter: 'М' },
    ],
    task: { type: 'firstSound', letter: 'Х' },
    locked: true,
  },
];
