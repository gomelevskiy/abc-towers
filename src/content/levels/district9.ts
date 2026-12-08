import type { Level } from '../../core/types';

/**
 * Корзинка карточек (§4.8): колода карточек-стрелок вместо пульта (`deck`, с 🔁),
 * сбор ягодок по порядку точек (`collectInOrder`) и обязательная арка (предмет `arch`).
 */
export const DISTRICT_9: Level[] = [
  {
    id: 'd9-1', district: 9, cols: 4, rows: 3,
    start: { x: 0, y: 2 }, castle: { x: 2, y: 1 },
    obstacles: [{ x: 1, y: 1 }],
    items: [],
    task: { type: 'reach' },
    // Колода ровно на путь → → ↑ (дерево закрывает ↑ раньше времени).
    deck: ['right', 'right', 'up'],
  },
  {
    id: 'd9-2', district: 9, cols: 5, rows: 3,
    start: { x: 0, y: 2 }, castle: { x: 4, y: 2 },
    obstacles: [{ x: 2, y: 2 }, { x: 2, y: 0 }],
    items: [],
    task: { type: 'reach' },
    // Прямо → → → → мешает дерево; обход через проход (2,1) — ровно на колоду: ↑, четыре →, ↓.
    deck: ['right', 'right', 'right', 'right', 'up', 'down'],
  },
  {
    id: 'd9-3', district: 9, cols: 4, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 3, y: 1 },
    obstacles: [],
    items: [
      { kind: 'berry', at: { x: 1, y: 0 }, dots: 1 },
      { kind: 'berry', at: { x: 2, y: 2 }, dots: 2 },
    ],
    task: { type: 'collectInOrder', count: 2 },
  },
  {
    id: 'd9-4', district: 9, cols: 5, rows: 3,
    start: { x: 0, y: 1 }, castle: { x: 4, y: 1 },
    obstacles: [{ x: 4, y: 0 }],
    items: [
      // Ловушка: «2» прямо у старта, ближе «1».
      { kind: 'berry', at: { x: 1, y: 1 }, dots: 2 },
      { kind: 'berry', at: { x: 1, y: 0 }, dots: 1 },
      { kind: 'berry', at: { x: 3, y: 2 }, dots: 3 },
    ],
    task: { type: 'collectInOrder', count: 3 },
  },
  {
    id: 'd9-5', district: 9, cols: 5, rows: 3,
    start: { x: 0, y: 2 }, castle: { x: 4, y: 2 },
    obstacles: [{ x: 4, y: 0 }],
    // Прямо к замку — 4 шага мимо арки; через арку — 6.
    items: [{ kind: 'arch', at: { x: 2, y: 1 } }],
    task: { type: 'reach' },
  },
  {
    id: 'd9-6', district: 9, cols: 4, rows: 3,
    start: { x: 0, y: 2 }, castle: { x: 3, y: 2 },
    obstacles: [{ x: 0, y: 0 }],
    items: [{ kind: 'arch', at: { x: 2, y: 1 } }],
    task: { type: 'reach' },
    // Через арку: ↑, три →, ↓. Вторая ↑ лишняя: без второй ↓ её не использовать.
    deck: ['up', 'up', 'down', 'right', 'right', 'right'],
  },
  {
    id: 'd9-7', district: 9, cols: 4, rows: 4,
    start: { x: 0, y: 3 }, castle: { x: 3, y: 0 },
    obstacles: [{ x: 0, y: 0 }],
    items: [
      { kind: 'berry', at: { x: 1, y: 3 }, dots: 1 },
      { kind: 'berry', at: { x: 1, y: 2 }, dots: 2 },
      { kind: 'berry', at: { x: 3, y: 1 }, dots: 3 },
    ],
    task: { type: 'collectInOrder', count: 3 },
    // Три карточки на шесть шагов: лесенка (→↑) ×3. При (↑→) ×3 первой попадается «2».
    deck: ['right', 'up', 'repeat'],
  },
];
