import type { Level } from '../../core/types';

/** Слоговая поляна: слияние согласной с гласной в слог и слова из плашек-складов (§4.5). */
export const DISTRICT_6: Level[] = [
  {
    id: 'd6-1', district: 6, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [],
    items: [
      { kind: 'letter', at: { x: 1, y: 1 }, letter: 'М' },
      { kind: 'letter', at: { x: 3, y: 1 }, letter: 'А' },
    ],
    task: { type: 'syllable', syllable: 'МА' },
  },
  {
    id: 'd6-2', district: 6, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    // У лежит прямо на пути — сначала надо зайти за М.
    obstacles: [{ x: 3, y: 2 }],
    items: [
      { kind: 'letter', at: { x: 1, y: 1 }, letter: 'У' },
      { kind: 'letter', at: { x: 1, y: 0 }, letter: 'М' },
    ],
    task: { type: 'syllable', syllable: 'МУ' },
  },
  {
    id: 'd6-3', district: 6, cols: 6, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 5, y: 1 },
    // На прямой — О, а нужна А: МА, а не МО.
    obstacles: [{ x: 4, y: 2 }],
    items: [
      { kind: 'letter', at: { x: 1, y: 1 }, letter: 'М' },
      { kind: 'letter', at: { x: 2, y: 1 }, letter: 'О' },
      { kind: 'letter', at: { x: 2, y: 0 }, letter: 'А' },
    ],
    task: { type: 'syllable', syllable: 'МА' },
  },
  {
    id: 'd6-4', district: 6, cols: 6, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 5, y: 3 },
    // Ш рядом со стартом, С — дальше: СА, а не ША.
    obstacles: [{ x: 2, y: 1 }, { x: 4, y: 1 }],
    items: [
      { kind: 'letter', at: { x: 1, y: 0 }, letter: 'Ш' },
      { kind: 'letter', at: { x: 0, y: 2 }, letter: 'С' },
      { kind: 'letter', at: { x: 3, y: 2 }, letter: 'А' },
    ],
    task: { type: 'syllable', syllable: 'СА' },
  },
  {
    id: 'd6-5', district: 6, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 2, y: 1 }],
    items: [
      { kind: 'syllable', at: { x: 1, y: 1 }, syllable: 'МА' },
      { kind: 'syllable', at: { x: 3, y: 0 }, syllable: 'МА' },
    ],
    task: { type: 'readWord', syllables: ['МА', 'МА'] },
  },
  {
    id: 'd6-6', district: 6, cols: 6, rows: 4,
    start: { x: 0, y: 3 }, castle: { x: 5, y: 0 },
    // НА лежит на прямой дороге к замку, но читать надо с ЛУ.
    obstacles: [{ x: 2, y: 2 }, { x: 4, y: 1 }],
    items: [
      { kind: 'syllable', at: { x: 1, y: 1 }, syllable: 'ЛУ' },
      { kind: 'syllable', at: { x: 3, y: 1 }, syllable: 'НА' },
    ],
    task: { type: 'readWord', syllables: ['ЛУ', 'НА'] },
  },
  {
    id: 'd6-7', district: 6, cols: 6, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 5, y: 3 },
    // Лишняя плашка МИ — той же гласной, что и ЛИ (тот же цвет): по цвету не угадать, надо читать.
    obstacles: [{ x: 3, y: 1 }, { x: 1, y: 3 }],
    items: [
      { kind: 'syllable', at: { x: 1, y: 1 }, syllable: 'МИ' },
      { kind: 'syllable', at: { x: 2, y: 0 }, syllable: 'ЛИ' },
      { kind: 'syllable', at: { x: 4, y: 2 }, syllable: 'СА' },
    ],
    task: { type: 'readWord', syllables: ['ЛИ', 'СА'] },
  },
];
