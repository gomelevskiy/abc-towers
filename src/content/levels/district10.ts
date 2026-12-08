import type { Level } from '../../core/types';

/**
 * Счётная поляна (§4.9): цифры 1–5 по порядку — вперёд, обратный счёт, пропущенная цифра (`digitOrder`),
 * и корзинки с яблоками — где больше, меньше, столько же (`compare`).
 */
export const DISTRICT_10: Level[] = [
  {
    id: 'd10-1', district: 10, cols: 4, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 3, y: 1 },
    obstacles: [],
    // Прямо к замку цифр не собрать: 1 и 2 наверху, 3 внизу.
    items: [
      { kind: 'digit', at: { x: 1, y: 0 }, n: 1 },
      { kind: 'digit', at: { x: 2, y: 0 }, n: 2 },
      { kind: 'digit', at: { x: 2, y: 2 }, n: 3 },
    ],
    task: { type: 'digitOrder', row: [1, 2, 3] },
  },
  {
    id: 'd10-2', district: 10, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 4, y: 0 }],
    items: [
      { kind: 'digit', at: { x: 1, y: 1 }, n: 1 },
      // Ловушка: «3» прямо за «1», ближе «2».
      { kind: 'digit', at: { x: 2, y: 1 }, n: 3 },
      { kind: 'digit', at: { x: 2, y: 0 }, n: 2 },
      { kind: 'digit', at: { x: 3, y: 2 }, n: 4 },
    ],
    task: { type: 'digitOrder', row: [1, 2, 3, 4] },
  },
  {
    id: 'd10-3', district: 10, cols: 4, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 3, y: 1 },
    obstacles: [{ x: 3, y: 0 }],
    items: [
      // Меньшая корзинка — на прямой дороге к замку.
      { kind: 'basket', at: { x: 2, y: 1 }, apples: 1 },
      { kind: 'basket', at: { x: 1, y: 2 }, apples: 3 },
    ],
    task: { type: 'compare', mode: 'more', apples: 3 },
  },
  {
    id: 'd10-4', district: 10, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 4, y: 2 }],
    items: [
      { kind: 'digit', at: { x: 1, y: 0 }, n: 3 },
      { kind: 'digit', at: { x: 2, y: 2 }, n: 2 },
      // «1» на прямой дороге: кто считает вперёд, возьмёт её первой.
      { kind: 'digit', at: { x: 3, y: 1 }, n: 1 },
    ],
    task: { type: 'digitOrder', row: [3, 2, 1] },
  },
  {
    id: 'd10-5', district: 10, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 3, y: 0 }],
    items: [
      // Ближняя корзинка — неверная: в ней больше.
      { kind: 'basket', at: { x: 1, y: 1 }, apples: 4 },
      { kind: 'basket', at: { x: 2, y: 2 }, apples: 2 },
    ],
    task: { type: 'compare', mode: 'less', apples: 2 },
  },
  {
    id: 'd10-6', district: 10, cols: 5, rows: 3,
    start: { x: 0, y: 2 }, castle: { x: 4, y: 0 },
    obstacles: [{ x: 1, y: 0 }],
    items: [
      // На значке 1 ? 3. Приманка «4» — на прямой дороге, «2» — у нижнего края.
      { kind: 'digit', at: { x: 2, y: 1 }, n: 4 },
      { kind: 'digit', at: { x: 3, y: 2 }, n: 2 },
    ],
    task: { type: 'digitOrder', row: [1, 2, 3], gap: 2 },
  },
  {
    id: 'd10-7', district: 10, cols: 5, rows: 4,
    start: { x: 0, y: 2 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 3, y: 1 }],
    items: [
      // Образец — 3 яблока. «4» на прямой дороге, «2» наверху.
      { kind: 'basket', at: { x: 2, y: 2 }, apples: 4 },
      { kind: 'basket', at: { x: 2, y: 0 }, apples: 2 },
      { kind: 'basket', at: { x: 2, y: 3 }, apples: 3 },
    ],
    task: { type: 'compare', mode: 'same', apples: 3 },
  },
];
