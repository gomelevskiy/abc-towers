import type { Level } from '../../core/types';

/** Яблоневый сад: Ы, Э, М; яблочки до трёх, ключ и ворота, узор. */
export const DISTRICT_2: Level[] = [
  {
    id: 'd2-1', district: 2, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 2, y: 1 }],
    items: [
      { kind: 'apple', at: { x: 1, y: 0 } },
      { kind: 'apple', at: { x: 3, y: 0 } },
    ],
    task: { type: 'countApples', count: 2 },
  },
  {
    id: 'd2-2', district: 2, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 2, y: 1 }],
    items: [
      { kind: 'letter', at: { x: 2, y: 0 }, letter: 'Ы' },
      { kind: 'letter', at: { x: 2, y: 2 }, letter: 'М' },
    ],
    task: { type: 'deliverLetter', letter: 'М' },
  },
  {
    id: 'd2-3', district: 2, cols: 5, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 4, y: 3 },
    obstacles: [{ x: 2, y: 0 }, { x: 2, y: 2 }],
    items: [
      { kind: 'letter', at: { x: 1, y: 1 }, letter: 'Ы' },
      { kind: 'letter', at: { x: 0, y: 3 }, letter: 'Э' },
      { kind: 'letter', at: { x: 3, y: 1 }, letter: 'М' },
    ],
    task: { type: 'deliverLetter', letter: 'Э' },
  },
  {
    id: 'd2-4', district: 2, cols: 6, rows: 4,
    start: { x: 0, y: 3 }, castle: { x: 5, y: 0 },
    obstacles: [{ x: 2, y: 2 }, { x: 3, y: 1 }],
    items: [
      { kind: 'apple', at: { x: 1, y: 3 } },
      { kind: 'apple', at: { x: 1, y: 1 } },
      { kind: 'apple', at: { x: 4, y: 2 } },
      { kind: 'apple', at: { x: 4, y: 0 } },
    ],
    task: { type: 'countApples', count: 3 },
  },
  {
    id: 'd2-5', district: 2, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 2, y: 0 }],
    items: [{ kind: 'key', at: { x: 1, y: 2 } }],
    task: { type: 'reach' },
    locked: true,
  },
  {
    id: 'd2-6', district: 2, cols: 6, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 5, y: 1 },
    obstacles: [],
    items: [
      { kind: 'flower', at: { x: 1, y: 1 }, color: 'red' },
      { kind: 'flower', at: { x: 2, y: 1 }, color: 'blue' },
      { kind: 'flower', at: { x: 3, y: 1 }, color: 'red' },
      { kind: 'flower', at: { x: 4, y: 0 }, color: 'red' },
      { kind: 'flower', at: { x: 4, y: 2 }, color: 'blue' },
    ],
    task: { type: 'pattern', colors: ['red', 'blue', 'red', 'blue'] },
  },
  {
    id: 'd2-7', district: 2, cols: 6, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 5, y: 3 },
    obstacles: [{ x: 1, y: 1 }, { x: 3, y: 2 }, { x: 4, y: 1 }],
    items: [
      { kind: 'key', at: { x: 2, y: 1 } },
      { kind: 'letter', at: { x: 3, y: 0 }, letter: 'Ы' },
      { kind: 'letter', at: { x: 2, y: 3 }, letter: 'Э' },
      { kind: 'letter', at: { x: 4, y: 3 }, letter: 'М' },
    ],
    task: { type: 'deliverLetter', letter: 'Ы' },
    locked: true,
  },
];
