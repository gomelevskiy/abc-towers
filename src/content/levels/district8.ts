import type { Level } from '../../core/types';
import type { Block } from '../../core/program';
import type { Dir } from '../../core/types';

/** Стрелки ленты по порядку. */
const arrows = (...dirs: Dir[]): Block[] => dirs.map((dir) => ({ kind: 'dir', dir }));
/** Рамка 🔁: узор, повторённый times раз. */
const loop = (times: number, ...pattern: Dir[]): Block => ({ kind: 'repeat', pattern, times });

/**
 * Угадай-поляна (§4.7): готовую программу надо прочитать.
 * predict — угадать клетку, где герой остановится (`castle` = финиш программы, замок не рисуется);
 * chooseProgram — выбрать карточку, что ведёт по пунктирной дорожке до замка.
 */
export const DISTRICT_8: Level[] = [
  {
    id: 'd8-1', district: 8, cols: 3, rows: 2,
    start: { x: 0, y: 0 }, castle: { x: 2, y: 0 },
    obstacles: [],
    items: [],
    task: { type: 'reach' },
    quiz: { kind: 'predict', program: arrows('right', 'right') },
  },
  {
    id: 'd8-2', district: 8, cols: 4, rows: 3,
    start: { x: 0, y: 2 }, castle: { x: 2, y: 1 },
    obstacles: [{ x: 3, y: 2 }],
    items: [],
    task: { type: 'reach' },
    // Первый поворот; рядом с финишем свободные (2,2) и (3,1) — туда тянет, если забыть ↑.
    quiz: { kind: 'predict', program: arrows('right', 'up', 'right') },
  },
  {
    id: 'd8-3', district: 8, cols: 4, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 3, y: 0 },
    obstacles: [{ x: 1, y: 2 }],
    items: [],
    task: { type: 'reach' },
    // Две карточки: ↑ или ↓ на третьем шаге. Верная — первая.
    quiz: {
      kind: 'chooseProgram',
      cards: [arrows('right', 'right', 'up', 'right'), arrows('right', 'right', 'down', 'right')],
    },
  },
  {
    id: 'd8-4', district: 8, cols: 4, rows: 3,
    start: { x: 0, y: 2 }, castle: { x: 2, y: 0 },
    obstacles: [{ x: 3, y: 2 }, { x: 0, y: 0 }],
    items: [],
    task: { type: 'reach' },
    // Лесенка: (→↑) ×2.
    quiz: { kind: 'predict', program: [loop(2, 'right', 'up')] },
  },
  {
    id: 'd8-5', district: 8, cols: 5, rows: 3,
    start: { x: 0, y: 2 }, castle: { x: 4, y: 0 },
    obstacles: [{ x: 2, y: 2 }, { x: 1, y: 0 }],
    items: [],
    task: { type: 'reach' },
    // Верная — вторая; неверные отличаются одной стрелкой: пятой (↓ вместо ↑) и последней (← вместо →).
    quiz: {
      kind: 'chooseProgram',
      cards: [
        arrows('right', 'up', 'right', 'right', 'down', 'right'),
        arrows('right', 'up', 'right', 'right', 'up', 'right'),
        arrows('right', 'up', 'right', 'right', 'up', 'left'),
      ],
    },
  },
  {
    id: 'd8-6', district: 8, cols: 5, rows: 4,
    start: { x: 0, y: 3 }, castle: { x: 3, y: 2 },
    obstacles: [{ x: 1, y: 2 }, { x: 3, y: 1 }, { x: 4, y: 3 }],
    items: [],
    task: { type: 'reach' },
    // Шесть стрелок; у финиша дерево сверху и свободные соседи (4,2), (3,3) — соблазн промахнуться на шаг.
    quiz: { kind: 'predict', program: arrows('up', 'up', 'right', 'right', 'down', 'right') },
  },
  {
    id: 'd8-7', district: 8, cols: 5, rows: 4,
    start: { x: 0, y: 3 }, castle: { x: 3, y: 0 },
    obstacles: [{ x: 1, y: 1 }, { x: 3, y: 2 }, { x: 4, y: 3 }],
    items: [],
    task: { type: 'reach' },
    // Верная — последняя, лесенка (→↑) ×3. Неверные: та же лесенка ×2 и → → мимо замка; ↑ ↑ ↑ → → — рядом с ним.
    quiz: {
      kind: 'chooseProgram',
      cards: [
        [loop(2, 'right', 'up'), ...arrows('right', 'right')],
        arrows('up', 'up', 'up', 'right', 'right'),
        [loop(3, 'right', 'up')],
      ],
    },
  },
];
