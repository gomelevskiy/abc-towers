import type { Level } from '../../core/types';

/**
 * Шагомер (§4.10): стрелка с числом шагов. Ребёнок считает клетки до поворота и кладёт одну карточку «→ 3»
 * вместо трёх «→»; звёзды — за число карточек.
 */
export const DISTRICT_11: Level[] = [
  {
    id: 'd11-1', district: 11, cols: 5, rows: 3, stepCounts: true,
    // Замок не у края: «→ 4» проведёт мимо замка — число надо посчитать.
    start: { x: 0, y: 1 }, castle: { x: 3, y: 1 },
    obstacles: [],
    items: [],
    task: { type: 'reach' },
  },
  {
    id: 'd11-2', district: 11, cols: 4, rows: 3, stepCounts: true,
    // Подъём у старта закрыт деревом: «→ 2», потом «↑ 2».
    start: { x: 0, y: 2 }, castle: { x: 2, y: 0 },
    obstacles: [{ x: 0, y: 1 }],
    items: [],
    task: { type: 'reach' },
  },
  {
    id: 'd11-3', district: 11, cols: 5, rows: 3, stepCounts: true,
    // Шагов 4, а яблок 3: кто посчитает яблоки, положит «→ 3» и не дойдёт.
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [],
    items: [
      { kind: 'apple', at: { x: 1, y: 1 } },
      { kind: 'apple', at: { x: 2, y: 1 } },
      { kind: 'apple', at: { x: 3, y: 1 } },
    ],
    task: { type: 'countApples', count: 3 },
  },
  {
    id: 'd11-4', district: 11, cols: 5, rows: 3, stepCounts: true,
    // Дерево и камень посередине: обход сверху — «↑ 1», «→ 4», «↓ 1».
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 2, y: 1 }, { x: 2, y: 2 }],
    items: [],
    task: { type: 'reach' },
  },
  {
    id: 'd11-5', district: 11, cols: 5, rows: 4, stepCounts: true,
    // «→ 2» к единице, «↑ 3» через двойку, «→ 2» к замку.
    start: { x: 0, y: 3 }, castle: { x: 4, y: 0 },
    obstacles: [],
    items: [
      { kind: 'digit', at: { x: 2, y: 3 }, n: 1 },
      { kind: 'digit', at: { x: 2, y: 1 }, n: 2 },
    ],
    task: { type: 'digitOrder', row: [1, 2] },
  },
  {
    id: 'd11-6', district: 11, cols: 6, rows: 3, stepCounts: true,
    // Длинная дорога вдоль изгороди: «→ 5», «↑ 2». «→ 4» приводит под изгородь — наверх оттуда не пройти.
    start: { x: 0, y: 2 }, castle: { x: 5, y: 0 },
    obstacles: [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 3, y: 1 }, { x: 4, y: 1 }],
    items: [],
    task: { type: 'reach' },
  },
  {
    id: 'd11-7', district: 11, cols: 6, rows: 4, stepCounts: true, locked: true,
    // Без ключика хватило бы трёх карточек (↑2 →5 ↓2); за ключиком — наверх: «↑ 3», «→ 4», «↓ 3», «→ 1».
    start: { x: 0, y: 3 }, castle: { x: 5, y: 3 },
    obstacles: [{ x: 2, y: 3 }, { x: 2, y: 2 }, { x: 3, y: 3 }, { x: 3, y: 2 }, { x: 5, y: 0 }],
    items: [{ kind: 'key', at: { x: 1, y: 0 } }],
    task: { type: 'reach' },
  },
];
