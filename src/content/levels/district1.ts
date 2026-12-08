import type { Level } from '../../core/types';

export const DISTRICT_1: Level[] = [
  {
    id: 'd1-1', district: 1, cols: 4, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 3, y: 1 },
    obstacles: [], items: [],
    task: { type: 'reach' },
  },
  {
    id: 'd1-2', district: 1, cols: 4, rows: 3,
    start: { x: 0, y: 0 }, castle: { x: 3, y: 2 },
    obstacles: [{ x: 1, y: 0 }, { x: 1, y: 1 }], items: [],
    task: { type: 'reach' },
  },
  {
    id: 'd1-3', district: 1, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 2, y: 0 }, { x: 2, y: 1 }], items: [],
    task: { type: 'reach' },
  },
  {
    id: 'd1-4', district: 1, cols: 4, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 3, y: 1 },
    obstacles: [],
    items: [
      { kind: 'letter', at: { x: 1, y: 0 }, letter: 'А' },
      { kind: 'letter', at: { x: 1, y: 2 }, letter: 'О' },
    ],
    task: { type: 'deliverLetter', letter: 'А' },
  },
  {
    id: 'd1-5', district: 1, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 2, y: 1 }],
    items: [
      { kind: 'letter', at: { x: 2, y: 2 }, letter: 'У' },
      { kind: 'letter', at: { x: 2, y: 0 }, letter: 'А' },
    ],
    task: { type: 'deliverLetter', letter: 'У' },
  },
  {
    id: 'd1-6', district: 1, cols: 5, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 4, y: 3 },
    obstacles: [{ x: 1, y: 1 }, { x: 2, y: 1 }],
    items: [
      { kind: 'letter', at: { x: 3, y: 0 }, letter: 'О' },
      { kind: 'letter', at: { x: 1, y: 2 }, letter: 'У' },
      { kind: 'letter', at: { x: 2, y: 2 }, letter: 'А' },
    ],
    task: { type: 'deliverLetter', letter: 'О' },
  },
  {
    id: 'd1-7', district: 1, cols: 5, rows: 4,
    start: { x: 0, y: 3 }, castle: { x: 4, y: 0 },
    obstacles: [{ x: 1, y: 1 }, { x: 3, y: 1 }],
    items: [
      { kind: 'letter', at: { x: 0, y: 0 }, letter: 'А' },
      { kind: 'letter', at: { x: 2, y: 2 }, letter: 'О' },
      { kind: 'letter', at: { x: 4, y: 2 }, letter: 'У' },
    ],
    task: { type: 'deliverLetter', letter: 'А' },
  },
];
