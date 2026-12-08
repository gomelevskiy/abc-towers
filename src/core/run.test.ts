import { describe, it, expect } from 'vitest';
import { run, collected } from './run';
import { makeLevel } from './fixtures';

const level = makeLevel({
  items: [{ kind: 'letter', at: { x: 1, y: 1 }, letter: 'А' }],
});

describe('run', () => {
  it('emits steps, pickups and arrival', () => {
    expect(run(level, ['right', 'right', 'right'])).toEqual([
      { type: 'step', at: { x: 1, y: 1 }, index: 0 },
      { type: 'pickup', item: level.items[0], index: 0 },
      { type: 'step', at: { x: 2, y: 1 }, index: 1 },
      { type: 'step', at: { x: 3, y: 1 }, index: 2 },
      { type: 'arrive' },
    ]);
  });

  it('ends with deadEnd when the path stops before the castle', () => {
    const events = run(level, ['right']);
    expect(events[events.length - 1]).toEqual({ type: 'deadEnd' });
  });

  it('treats an empty path as a dead end', () => {
    expect(run(level, [])).toEqual([{ type: 'deadEnd' }]);
  });

  it('picks an item and then ends with deadEnd', () => {
    expect(run(level, ['right', 'down'])).toEqual([
      { type: 'step', at: { x: 1, y: 1 }, index: 0 },
      { type: 'pickup', item: level.items[0], index: 0 },
      { type: 'step', at: { x: 1, y: 2 }, index: 1 },
      { type: 'deadEnd' },
    ]);
  });

  it('collects several items in path order', () => {
    const many = makeLevel({
      items: [
        { kind: 'apple', at: { x: 2, y: 1 } },
        { kind: 'letter', at: { x: 1, y: 0 }, letter: 'М' },
        { kind: 'letter', at: { x: 0, y: 0 }, letter: 'А' },
      ],
    });
    expect(collected(run(many, ['up', 'right', 'down', 'right', 'right']))).toEqual([
      many.items[2],
      many.items[1],
      many.items[0],
    ]);
  });

  it('collects picked items in order', () => {
    expect(collected(run(level, ['right', 'right', 'right']))).toEqual([level.items[0]]);
  });
});
