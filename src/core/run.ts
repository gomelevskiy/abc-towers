import type { Cell, Dir, Item, Level } from './types';
import { itemAt, sameCell } from './grid';
import { pathCells } from './path';

export type RunEvent =
  | { type: 'step'; at: Cell; index: number }
  | { type: 'pickup'; item: Item; index: number }
  | { type: 'arrive' }
  | { type: 'deadEnd' };

/** index — номер стрелки в программе, на которой это произошло. */
export function run(level: Level, dirs: readonly Dir[]): RunEvent[] {
  const cells = pathCells(level, dirs);
  const events: RunEvent[] = [];
  for (let i = 1; i < cells.length; i++) {
    events.push({ type: 'step', at: cells[i], index: i - 1 });
    const item = itemAt(level, cells[i]);
    if (item) events.push({ type: 'pickup', item, index: i - 1 });
  }
  const last = cells[cells.length - 1];
  events.push(sameCell(last, level.castle) ? { type: 'arrive' } : { type: 'deadEnd' });
  return events;
}

export function collected(events: readonly RunEvent[]): Item[] {
  return events.flatMap((e) => (e.type === 'pickup' ? [e.item] : []));
}
