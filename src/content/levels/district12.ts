import type { Level } from '../../core/types';

/**
 * Волшебная коробка (§4.11): подпрограмма. Под главной лентой — коробка со стрелками; карточка 🎁 в ленте
 * выполняет их. 1–2: коробка дана — ребёнок кладёт 🎁; 3–4: лента дана — ребёнок наполняет коробку;
 * 5–7: и то и другое, узор пути повторяется, без коробки решение заметно длиннее. Звёзды — за карточки.
 */
export const DISTRICT_12: Level[] = [
  {
    id: 'd12-1', district: 12, cols: 4, rows: 4,
    // Лесенка (→↑) ×3: коробка дана, ребёнок кладёт 🎁 три раза. Деревья в углах закрывают «прямые» дороги.
    box: { size: 2, fixed: ['right', 'up'] },
    start: { x: 0, y: 3 }, castle: { x: 3, y: 0 },
    obstacles: [{ x: 3, y: 3 }, { x: 0, y: 0 }],
    items: [],
    task: { type: 'reach' },
  },
  {
    id: 'd12-2', district: 12, cols: 5, rows: 4,
    // Коробка «→ → ↑» дана; справа от старта дерево — сначала стрелка «↑», потом 🎁 🎁.
    box: { size: 3, fixed: ['right', 'right', 'up'] },
    start: { x: 0, y: 3 }, castle: { x: 4, y: 0 },
    obstacles: [{ x: 1, y: 3 }],
    items: [],
    task: { type: 'reach' },
  },
  {
    id: 'd12-3', district: 12, cols: 4, rows: 4,
    // Лента 🎁 🎁 🎁 дана; в коробку — «↑ →» (справа от старта дерево, «→ ↑» не пройти). Слотов ровно два.
    box: { size: 2, main: ['gift', 'gift', 'gift'] },
    start: { x: 0, y: 3 }, castle: { x: 3, y: 0 },
    obstacles: [{ x: 1, y: 3 }],
    items: [],
    task: { type: 'reach' },
  },
  {
    id: 'd12-4', district: 12, cols: 5, rows: 4,
    // Лента «🎁 ↑ 🎁» дана: коробка работает дважды в разных местах. В коробку — «→ ↑ →».
    box: { size: 3, main: ['gift', 'up', 'gift'] },
    start: { x: 0, y: 3 }, castle: { x: 4, y: 0 },
    obstacles: [{ x: 2, y: 3 }, { x: 0, y: 2 }],
    items: [],
    task: { type: 'reach' },
  },
  {
    id: 'd12-5', district: 12, cols: 7, rows: 4,
    // Длинная лесенка: коробка «→ → ↑» и 🎁 ×3 — 6 карточек; без коробки — 9 стрелок.
    box: { size: 3 },
    start: { x: 0, y: 3 }, castle: { x: 6, y: 0 },
    obstacles: [{ x: 6, y: 3 }, { x: 0, y: 0 }],
    items: [],
    task: { type: 'reach' },
  },
  {
    id: 'd12-6', district: 12, cols: 7, rows: 3,
    // Лесенка с площадками: коробка «→ → ↑ →» и 🎁 ×2 — 6 карточек; без коробки — 8 стрелок.
    box: { size: 4 },
    start: { x: 0, y: 2 }, castle: { x: 6, y: 0 },
    obstacles: [{ x: 3, y: 2 }, { x: 1, y: 1 }, { x: 6, y: 2 }],
    items: [],
    task: { type: 'reach' },
  },
  {
    id: 'd12-7', district: 12, cols: 7, rows: 4,
    // Лесенка вниз с яблоками на ступеньках: ровно 3 яблочка. Коробка «↓ → →» (или «→ ↓ →») и 🎁 ×3.
    box: { size: 3 },
    start: { x: 0, y: 0 }, castle: { x: 6, y: 3 },
    obstacles: [{ x: 6, y: 0 }],
    items: [
      { kind: 'apple', at: { x: 1, y: 1 } },
      { kind: 'apple', at: { x: 3, y: 2 } },
      { kind: 'apple', at: { x: 5, y: 3 } },
    ],
    task: { type: 'countApples', count: 3 },
  },
];
