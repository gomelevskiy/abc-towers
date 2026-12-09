import { ALL_DIRS, key, move, sameCell } from '../core/grid';
import type { Cell } from '../core/types';

const MAPS = [
  ['S..##', '.#.##', '##..F'],
  ['S...#', '.##.#', '..#.#', '#...F'],
  ['S...F', '.###.', '.....'],
  ['S....', '.###.', '...#F', '##...'],
  ['S..#..', '.#.#.#', '.#...F', '.....#'],
  ['S.#...', '.....#', '.##..F', '......'],
  ['..S...', '.##.#.', '...##.', '..F...'],
  ['......', 'S.##.F', '..##..', '......'],
  ['S...#.', '.#....', '.#.#F.', '......'],
  ['...#..', 'S#....', '...#F.', '......'],
] as const;

export const MAZE_ROUNDS = MAPS.length;

export function mazeRound(round: number) {
  const index = round % MAZE_ROUNDS;
  const rows = MAPS[index];
  const cells = rows.flatMap((row, y) => Array.from(row, (tile, x) => ({ x, y, tile })));
  return {
    cells,
    cols: rows[0].length,
    start: cells.find((cell) => cell.tile === 'S')!,
    goal: cells.find((cell) => cell.tile === 'F')!,
    shortest: index >= 2,
  };
}

export function shortestDistance(cells: readonly (Cell & { tile: string })[], start: Cell, goal: Cell): number {
  const walkable = new Set(cells.filter(({ tile }) => tile !== '#').map(key));
  const queue = [{ cell: start, steps: 0 }];
  walkable.delete(key(start));
  for (let i = 0; i < queue.length; i++) {
    const { cell, steps } = queue[i];
    if (sameCell(cell, goal)) return steps;
    for (const dir of ALL_DIRS) {
      const next = move(cell, dir);
      if (walkable.delete(key(next))) queue.push({ cell: next, steps: steps + 1 });
    }
  }
  return Infinity;
}
