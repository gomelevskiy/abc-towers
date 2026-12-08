import type { Cell } from '../../core/types';

export interface Point {
  x: number;
  y: number;
}

/** Прямоугольник на экране — подходит результат getBoundingClientRect(). */
export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export const boxCenter = (b: Box): Point => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 });

/** Центр клетки поля на экране: поле занимает box целиком, клеток cols × rows. */
export function cellCenter(board: Box, cols: number, rows: number, c: Cell): Point {
  return {
    x: board.left + ((c.x + 0.5) * board.width) / cols,
    y: board.top + ((c.y + 0.5) * board.height) / rows,
  };
}
