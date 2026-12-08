import type { Level } from '../../core/types';

/** Звёздный замок: К, Т, И; блок 🔁 и слова КОТ, КИТ, ТОРТ. */
export const DISTRICT_5: Level[] = [
  {
    id: 'd5-1', district: 5, cols: 5, rows: 5,
    start: { x: 0, y: 4 }, castle: { x: 4, y: 0 },
    // Лесенка в обрамлении деревьев: единственный кратчайший путь — (↑→)×4.
    obstacles: [{ x: 0, y: 2 }, { x: 1, y: 1 }, { x: 2, y: 0 }, { x: 1, y: 4 }, { x: 2, y: 3 }, { x: 3, y: 2 }, { x: 4, y: 1 }],
    items: [],
    task: { type: 'reach' },
    allowRepeat: true,
  },
  {
    id: 'd5-2', district: 5, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [],
    items: [
      { kind: 'letter', at: { x: 1, y: 1 }, letter: 'К' },
      { kind: 'letter', at: { x: 2, y: 0 }, letter: 'О' },
      { kind: 'letter', at: { x: 3, y: 0 }, letter: 'Т' },
      { kind: 'letter', at: { x: 2, y: 1 }, letter: 'И' },
    ],
    task: { type: 'buildWord', word: 'КОТ' },
  },
  {
    id: 'd5-3', district: 5, cols: 7, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 6, y: 3 },
    obstacles: [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 3, y: 0 }, { x: 2, y: 2 }, { x: 3, y: 2 }, { x: 5, y: 1 }, { x: 4, y: 3 }, { x: 5, y: 3 }],
    items: [
      { kind: 'letter', at: { x: 4, y: 2 }, letter: 'К' },
      { kind: 'letter', at: { x: 6, y: 0 }, letter: 'Т' },
    ],
    task: { type: 'deliverLetter', letter: 'К' },
    allowRepeat: true,
  },
  {
    id: 'd5-4', district: 5, cols: 5, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 4, y: 3 },
    obstacles: [{ x: 1, y: 1 }, { x: 3, y: 1 }],
    items: [
      { kind: 'letter', at: { x: 2, y: 0 }, letter: 'К' },
      { kind: 'letter', at: { x: 2, y: 1 }, letter: 'И' },
      { kind: 'letter', at: { x: 2, y: 2 }, letter: 'Т' },
      { kind: 'letter', at: { x: 0, y: 2 }, letter: 'О' },
      { kind: 'letter', at: { x: 4, y: 1 }, letter: 'К' },
    ],
    task: { type: 'buildWord', word: 'КИТ' },
  },
  {
    id: 'd5-5', district: 5, cols: 7, rows: 5,
    start: { x: 0, y: 4 }, castle: { x: 6, y: 0 },
    obstacles: [
      { x: 0, y: 3 }, { x: 1, y: 3 }, { x: 3, y: 4 }, { x: 2, y: 2 },
      { x: 3, y: 2 }, { x: 5, y: 3 }, { x: 4, y: 1 }, { x: 5, y: 1 },
    ],
    items: [
      { kind: 'apple', at: { x: 2, y: 3 } },
      { kind: 'apple', at: { x: 4, y: 2 } },
      { kind: 'apple', at: { x: 6, y: 1 } },
      { kind: 'apple', at: { x: 6, y: 4 } },
    ],
    task: { type: 'countApples', count: 3 },
    allowRepeat: true,
  },
  {
    id: 'd5-6', district: 5, cols: 6, rows: 4,
    start: { x: 0, y: 3 }, castle: { x: 5, y: 0 },
    obstacles: [{ x: 1, y: 2 }, { x: 3, y: 1 }],
    items: [
      { kind: 'letter', at: { x: 1, y: 3 }, letter: 'Т' },
      { kind: 'letter', at: { x: 2, y: 3 }, letter: 'О' },
      { kind: 'letter', at: { x: 2, y: 2 }, letter: 'Р' },
      { kind: 'letter', at: { x: 2, y: 1 }, letter: 'Т' },
      { kind: 'letter', at: { x: 0, y: 1 }, letter: 'К' },
      { kind: 'letter', at: { x: 0, y: 0 }, letter: 'И' },
    ],
    task: { type: 'buildWord', word: 'ТОРТ' },
  },
  {
    id: 'd5-7', district: 5, cols: 7, rows: 5,
    start: { x: 0, y: 0 }, castle: { x: 6, y: 4 },
    obstacles: [{ x: 1, y: 1 }, { x: 3, y: 0 }, { x: 3, y: 2 }, { x: 5, y: 1 }, { x: 5, y: 3 }, { x: 1, y: 3 }, { x: 4, y: 3 }],
    items: [
      { kind: 'letter', at: { x: 4, y: 2 }, letter: 'И' },
      { kind: 'letter', at: { x: 2, y: 2 }, letter: 'Т' },
    ],
    task: { type: 'deliverLetter', letter: 'И' },
    allowRepeat: true,
  },
];
