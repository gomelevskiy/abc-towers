import type { Level } from '../../core/types';

/** Хрустальные горы: Л, Н, Р; слова по порядку и узор. */
export const DISTRICT_4: Level[] = [
  {
    id: 'd4-1', district: 4, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [],
    items: [
      { kind: 'letter', at: { x: 1, y: 1 }, letter: 'А' },
      { kind: 'letter', at: { x: 3, y: 1 }, letter: 'У' },
      { kind: 'letter', at: { x: 2, y: 0 }, letter: 'О' },
    ],
    task: { type: 'buildWord', word: 'АУ' },
  },
  {
    id: 'd4-2', district: 4, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 2, y: 1 }],
    items: [
      { kind: 'letter', at: { x: 1, y: 1 }, letter: 'А' },
      { kind: 'letter', at: { x: 1, y: 0 }, letter: 'М' },
      { kind: 'letter', at: { x: 3, y: 0 }, letter: 'А' },
      { kind: 'letter', at: { x: 2, y: 2 }, letter: 'Р' },
    ],
    task: { type: 'buildWord', word: 'МА' },
  },
  {
    id: 'd4-3', district: 4, cols: 6, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 5, y: 1 },
    obstacles: [{ x: 3, y: 1 }],
    items: [
      { kind: 'flower', at: { x: 1, y: 1 }, color: 'yellow' },
      { kind: 'flower', at: { x: 2, y: 1 }, color: 'blue' },
      { kind: 'flower', at: { x: 2, y: 0 }, color: 'red' },
      { kind: 'flower', at: { x: 3, y: 0 }, color: 'yellow' },
      { kind: 'flower', at: { x: 2, y: 2 }, color: 'yellow' },
      { kind: 'flower', at: { x: 4, y: 0 }, color: 'red' },
      { kind: 'flower', at: { x: 4, y: 2 }, color: 'blue' },
    ],
    task: { type: 'pattern', colors: ['yellow', 'blue', 'yellow', 'blue'] },
  },
  {
    id: 'd4-4', district: 4, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [],
    items: [
      { kind: 'letter', at: { x: 1, y: 1 }, letter: 'М' },
      { kind: 'letter', at: { x: 1, y: 0 }, letter: 'А' },
      { kind: 'letter', at: { x: 2, y: 0 }, letter: 'М' },
      { kind: 'letter', at: { x: 3, y: 0 }, letter: 'А' },
      { kind: 'letter', at: { x: 2, y: 1 }, letter: 'Н' },
    ],
    task: { type: 'buildWord', word: 'МАМА' },
  },
  {
    id: 'd4-5', district: 4, cols: 5, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 4, y: 3 },
    obstacles: [{ x: 1, y: 1 }, { x: 3, y: 1 }],
    items: [
      { kind: 'letter', at: { x: 2, y: 0 }, letter: 'С' },
      { kind: 'letter', at: { x: 2, y: 1 }, letter: 'О' },
      { kind: 'letter', at: { x: 2, y: 2 }, letter: 'М' },
      { kind: 'letter', at: { x: 0, y: 2 }, letter: 'Н' },
      { kind: 'letter', at: { x: 4, y: 1 }, letter: 'О' },
    ],
    task: { type: 'buildWord', word: 'СОМ' },
  },
  {
    id: 'd4-6', district: 4, cols: 6, rows: 4,
    start: { x: 0, y: 3 }, castle: { x: 5, y: 0 },
    obstacles: [{ x: 2, y: 2 }, { x: 4, y: 1 }],
    items: [
      { kind: 'letter', at: { x: 1, y: 2 }, letter: 'Н' },
      { kind: 'letter', at: { x: 1, y: 0 }, letter: 'О' },
      { kind: 'letter', at: { x: 3, y: 0 }, letter: 'С' },
      { kind: 'letter', at: { x: 3, y: 3 }, letter: 'С' },
      { kind: 'letter', at: { x: 3, y: 2 }, letter: 'О' },
    ],
    task: { type: 'buildWord', word: 'НОС' },
  },
  {
    id: 'd4-7', district: 4, cols: 6, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 5, y: 3 },
    obstacles: [{ x: 2, y: 1 }, { x: 3, y: 2 }],
    items: [
      { kind: 'letter', at: { x: 1, y: 0 }, letter: 'Л' },
      { kind: 'letter', at: { x: 3, y: 0 }, letter: 'У' },
      { kind: 'letter', at: { x: 4, y: 1 }, letter: 'Н' },
      { kind: 'letter', at: { x: 4, y: 3 }, letter: 'А' },
      { kind: 'letter', at: { x: 1, y: 2 }, letter: 'Р' },
      { kind: 'letter', at: { x: 2, y: 3 }, letter: 'А' },
    ],
    task: { type: 'buildWord', word: 'ЛУНА' },
  },
];
