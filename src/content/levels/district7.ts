import type { Level } from '../../core/types';

const plate = (x: number, y: number, syllable: string) => ({ kind: 'syllable' as const, at: { x, y }, syllable });

/**
 * Слова из слогов (§4.6): слоги с К и Т, первые слова из трёх слогов, плашки-приманки той же гласной (цвета).
 * Механика — «прочитай слово» района 6.
 */
export const DISTRICT_7: Level[] = [
  {
    id: 'd7-1', district: 7, cols: 5, rows: 3,
    start: { x: 0, y: 0 }, castle: { x: 4, y: 2 },
    obstacles: [{ x: 1, y: 2 }],
    items: [plate(1, 0, 'НО'), plate(3, 1, 'ТА')],
    task: { type: 'readWord', syllables: ['НО', 'ТА'] },
  },
  {
    id: 'd7-2', district: 7, cols: 5, rows: 4,
    start: { x: 0, y: 3 }, castle: { x: 4, y: 0 },
    // КА лежит у самого старта, но читать надо с РУ: сначала наверх, потом назад к КА.
    obstacles: [{ x: 2, y: 3 }, { x: 2, y: 1 }],
    items: [plate(1, 2, 'КА'), plate(0, 1, 'РУ')],
    task: { type: 'readWord', syllables: ['РУ', 'КА'] },
  },
  {
    id: 'd7-3', district: 7, cols: 6, rows: 3,
    start: { x: 0, y: 2 }, castle: { x: 5, y: 1 },
    // ХА — на ближней дороге; за МУ надо подняться наверх.
    obstacles: [{ x: 1, y: 2 }, { x: 4, y: 2 }],
    items: [plate(1, 0, 'МУ'), plate(3, 1, 'ХА')],
    task: { type: 'readWord', syllables: ['МУ', 'ХА'] },
  },
  {
    id: 'd7-4', district: 7, cols: 6, rows: 4,
    start: { x: 0, y: 1 }, castle: { x: 5, y: 2 },
    // Приманка МЫ — той же гласной, что РЫ (тот же цвет), лежит на прямой дороге.
    obstacles: [{ x: 1, y: 3 }, { x: 4, y: 0 }],
    items: [plate(2, 0, 'ША'), plate(3, 1, 'МЫ'), plate(3, 2, 'РЫ')],
    task: { type: 'readWord', syllables: ['ША', 'РЫ'] },
  },
  {
    id: 'd7-5', district: 7, cols: 6, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 5, y: 1 },
    obstacles: [{ x: 2, y: 1 }],
    items: [plate(1, 1, 'МА'), plate(2, 0, 'ЛИ'), plate(4, 1, 'НА')],
    task: { type: 'readWord', syllables: ['МА', 'ЛИ', 'НА'] },
  },
  {
    id: 'd7-6', district: 7, cols: 7, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 6, y: 1 },
    // Приманка МИ — той же гласной, что ШИ, лежит на прямой дороге прямо под ШИ.
    obstacles: [{ x: 3, y: 2 }, { x: 5, y: 0 }],
    items: [plate(1, 1, 'МА'), plate(3, 1, 'МИ'), plate(3, 0, 'ШИ'), plate(5, 1, 'НА')],
    task: { type: 'readWord', syllables: ['МА', 'ШИ', 'НА'] },
  },
  {
    id: 'd7-7', district: 7, cols: 5, rows: 4,
    start: { x: 0, y: 0 }, castle: { x: 4, y: 3 },
    // Прямая дорога берёт РО раньше СО: сначала вниз за СО, потом назад к РО.
    // Приманка ТО — той же гласной (тот же цвет), лежит у короткого спуска к КА.
    obstacles: [{ x: 4, y: 0 }],
    items: [plate(1, 1, 'РО'), plate(0, 2, 'СО'), plate(2, 2, 'ТО'), plate(3, 2, 'КА')],
    task: { type: 'readWord', syllables: ['СО', 'РО', 'КА'] },
  },
];
