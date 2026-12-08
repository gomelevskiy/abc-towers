import { describe, it, expect } from 'vitest';
import { fewestGiftCards, giftCost, hintGift, solveGift } from './gift';
import { makeLevel } from './fixtures';
import { expand, usesGift, type Block } from './program';
import { isSolved } from './fix';
import { edit, initEditor, type EditAction, type EditorState } from './editor';
import type { Dir, Level } from './types';

const gift: Block = { kind: 'gift' };
const dir = (d: Dir): Block => ({ kind: 'dir', dir: d });
// 4×4, старт (0,3), замок (3,0): лесенка (→↑) ×3 — 🎁🎁🎁 и коробка из двух стрелок.
const stairs = (over: Partial<Level> = {}) =>
  makeLevel({ cols: 4, rows: 4, start: { x: 0, y: 3 }, castle: { x: 3, y: 0 }, box: { size: 3 }, ...over });

const solves = (l: Level, main: readonly Block[], box: readonly Dir[]) => isSolved(l, expand(main, box));

describe('giftCost: cards of the main strip and of the box, if a 🎁 uses it', () => {
  it('counts both strips when a 🎁 is laid', () => {
    expect(giftCost([gift, gift, gift], ['right', 'up'])).toBe(5);
  });
  it('an unused box does not count', () => {
    expect(giftCost([dir('up'), dir('right')], ['right', 'up', 'up'])).toBe(2);
  });
});

describe('solveGift: the fewest cards with a box', () => {
  it('a staircase: three 🎁 and a box of two arrows beat six arrows', () => {
    const l = stairs();
    const plan = solveGift(l)!;
    expect(giftCost(plan.main, plan.box)).toBe(5);
    expect(usesGift(plan.main)).toBe(true);
    expect(solves(l, plan.main, plan.box)).toBe(true);
    expect(fewestGiftCards(l)).toBe(5);
  });

  it('a straight road needs no box', () => {
    const l = makeLevel({ box: { size: 3 } });
    const plan = solveGift(l)!;
    expect(giftCost(plan.main, plan.box)).toBe(3);
    expect(usesGift(plan.main)).toBe(false);
  });

  it('a fixed box: only 🎁 and arrows go to the main strip', () => {
    const l = stairs({ box: { size: 2, fixed: ['right', 'up'] } });
    const plan = solveGift(l)!;
    expect(plan.box).toEqual(['right', 'up']);
    expect(plan.main).toEqual([gift, gift, gift]);
  });

  it('a fixed box that does not fit the way: plain arrows are still a solution', () => {
    const l = stairs({ box: { size: 2, fixed: ['down', 'down'] } });
    const plan = solveGift(l)!;
    expect(usesGift(plan.main)).toBe(false);
    expect(giftCost(plan.main, plan.box)).toBe(6);
  });

  it('a fixed main strip: only the box is filled', () => {
    const l = stairs({ box: { size: 3, main: ['gift', 'gift', 'gift'] }, obstacles: [{ x: 1, y: 3 }] });
    const plan = solveGift(l)!;
    expect(plan.main).toEqual([gift, gift, gift]);
    expect(plan.box).toEqual(['up', 'right']);
  });

  it('keeps what is already laid: the box prefix and the main prefix', () => {
    const l = stairs();
    const plan = solveGift(l, { blocks: [], box: ['up'] })!;
    expect(plan.box[0]).toBe('up');
    expect(solves(l, plan.main, plan.box)).toBe(true);
    const main = solveGift(l, { blocks: [dir('right')], box: [] })!;
    expect(main.main[0]).toEqual(dir('right'));
    expect(solves(l, main.main, main.box)).toBe(true);
  });

  it('a laid strip that cannot be finished: no plan', () => {
    const l = stairs({ box: { size: 3, main: ['gift', 'gift', 'gift'] } });
    expect(solveGift(l, { blocks: [gift, gift, gift], box: ['right', 'right'] })).toBeNull();
  });

  it('the castle only at the very end: a 🎁 must not walk through it', () => {
    // Коробка «→ →» ×2 прошла бы через замок (3,1) на 5×3 — так нельзя; решение — стрелками.
    const l = makeLevel({ cols: 5, rows: 3, castle: { x: 3, y: 1 }, box: { size: 2, fixed: ['right', 'right'] } });
    const plan = solveGift(l)!;
    expect(solves(l, plan.main, plan.box)).toBe(true);
  });

  it('collects the task items: three apples on the steps', () => {
    const l = stairs({
      items: [
        { kind: 'apple', at: { x: 1, y: 2 } },
        { kind: 'apple', at: { x: 2, y: 1 } },
        { kind: 'apple', at: { x: 0, y: 1 } },
      ],
      task: { type: 'countApples', count: 2 },
    });
    const plan = solveGift(l)!;
    expect(solves(l, plan.main, plan.box)).toBe(true);
    expect(giftCost(plan.main, plan.box)).toBe(5);
  });
});

describe('hintGift: the next card, ⟲ or ▶', () => {
  it('from empty strips: the box first, then the main strip', () => {
    const l = stairs();
    expect(hintGift(l, { blocks: [], box: [] })).toMatchObject({ kind: 'card', where: 'box' });
    const h = hintGift(l, { blocks: [], box: ['right', 'up'] });
    expect(h).toEqual({ kind: 'card', where: 'main', card: 'gift' });
  });

  it('done when the program is right', () => {
    expect(hintGift(stairs(), { blocks: [gift, gift, gift], box: ['right', 'up'] })).toEqual({ kind: 'done' });
  });

  it('a wrong box arrow: ⟲ in the box', () => {
    const l = stairs({ box: { size: 3, main: ['gift', 'gift', 'gift'] } });
    expect(hintGift(l, { blocks: [gift, gift, gift], box: ['right', 'right'] })).toEqual({ kind: 'undo', where: 'box' });
  });

  it('a wrong main arrow: ⟲ in the main strip', () => {
    const l = stairs({ obstacles: [{ x: 3, y: 2 }, { x: 1, y: 1 }] });
    // →→→ упирается: из (3,3) наверх — дерево (3,2).
    const h = hintGift(l, { blocks: [dir('right'), dir('right'), dir('right')], box: [] });
    expect(h).toEqual({ kind: 'undo', where: 'main' });
  });

  it('following 💡 from empty strips, as a child would, gives the fewest cards', () => {
    for (const l of [stairs(), stairs({ box: { size: 2, fixed: ['right', 'up'] } }), stairs({ box: { size: 3, main: ['gift', 'gift', 'gift'] } })]) {
      let state: EditorState = initEditor(l);
      const act = (a: EditAction) => {
        const r = edit(l, state, a);
        expect(r.bump, a.type).toBe(false);
        state = r.state;
      };
      let done = false;
      for (let turn = 0; turn < 30 && !done; turn++) {
        const h = hintGift(l, state);
        if (h.kind === 'done') done = true;
        else {
          if (state.target !== h.where) state = { ...state, target: h.where };
          if (h.kind === 'undo') act({ type: 'undo' });
          else act(h.card === 'gift' ? { type: 'gift' } : { type: 'dir', dir: h.card });
        }
      }
      expect(done).toBe(true);
      expect(solves(l, state.blocks, state.box)).toBe(true);
      expect(giftCost(state.blocks, state.box)).toBe(fewestGiftCards(l));
    }
  });
});

describe('hintGift: a useless box', () => {
  it('a wrong box arrow with an empty main strip: ⟲ in the box, not a long road of arrows', () => {
    const l = stairs();
    expect(hintGift(l, { blocks: [], box: ['left'] })).toEqual({ kind: 'undo', where: 'box' });
  });
});
