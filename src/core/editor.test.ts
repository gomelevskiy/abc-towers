import { describe, it, expect } from 'vitest';
import { edit, editorDirs, firstBlockedRepeatStep, initEditor, type EditAction, type EditorState } from './editor';
import { makeLevel } from './fixtures';
import { fixStars } from './stars';
import type { Dir, Level, MainCard } from './types';

function apply(level: Level, actions: EditAction[], from = initEditor(level)): { state: EditorState; bumps: number } {
  let state = from;
  let bumps = 0;
  for (const a of actions) {
    const r = edit(level, state, a);
    state = r.state;
    if (r.bump) bumps++;
  }
  return { state, bumps };
}

// 6×5, старт внизу слева, замок вверху справа — «лесенка».
const stairs = makeLevel({ cols: 6, rows: 5, start: { x: 0, y: 4 }, castle: { x: 5, y: 0 }, allowRepeat: true });

describe('editor: plain arrows', () => {
  const level = makeLevel();
  it('appends valid arrows and bumps on invalid ones', () => {
    const { state, bumps } = apply(level, [{ type: 'dir', dir: 'right' }, { type: 'dir', dir: 'left' }]);
    expect(editorDirs(state)).toEqual(['right']);
    expect(bumps).toBe(1);
  });

  it('undoes and clears', () => {
    const { state } = apply(level, [
      { type: 'dir', dir: 'right' },
      { type: 'dir', dir: 'right' },
      { type: 'undo' },
    ]);
    expect(editorDirs(state)).toEqual(['right']);
    expect(editorDirs(apply(level, [{ type: 'clear' }], state).state)).toEqual([]);
  });

  it('refuses the repeat block where it is not allowed', () => {
    expect(apply(level, [{ type: 'repeat' }]).bumps).toBe(1);
  });
});

describe('editor: repeat 🔁', () => {
  it('builds a pattern in an open frame and expands it with ×N', () => {
    const { state, bumps } = apply(stairs, [
      { type: 'repeat' },
      { type: 'dir', dir: 'right' },
      { type: 'dir', dir: 'up' },
      { type: 'times', times: 4 },
      { type: 'dir', dir: 'right' },
    ]);
    expect(bumps).toBe(0);
    expect(state.open).toBe(false);
    expect(state.blocks).toEqual([
      { kind: 'repeat', pattern: ['right', 'up'], times: 4 },
      { kind: 'dir', dir: 'right' },
    ]);
    expect(editorDirs(state)).toHaveLength(9);
  });

  it('draws the first round of the pattern right away', () => {
    const { state } = apply(stairs, [{ type: 'repeat' }, { type: 'dir', dir: 'right' }]);
    expect(state.open).toBe(true);
    expect(editorDirs(state)).toEqual(['right']);
  });

  it('limits the pattern to three arrows', () => {
    const { bumps } = apply(stairs, [
      { type: 'repeat' },
      { type: 'dir', dir: 'right' },
      { type: 'dir', dir: 'right' },
      { type: 'dir', dir: 'up' },
      { type: 'dir', dir: 'up' },
    ]);
    expect(bumps).toBe(1);
  });

  it('bumps and keeps the frame open when ×N leaves the board', () => {
    const { state, bumps } = apply(stairs, [
      { type: 'repeat' },
      { type: 'dir', dir: 'up' },
      { type: 'dir', dir: 'up' },
      { type: 'times', times: 3 },
    ]);
    expect(bumps).toBe(1);
    expect(state.open).toBe(true);
    const closed = apply(stairs, [{ type: 'times', times: 2 }], state);
    expect(closed.bumps).toBe(0);
    expect(editorDirs(closed.state)).toEqual(['up', 'up', 'up', 'up']);
  });

  it('refuses ×N with an empty pattern and a second open frame', () => {
    expect(apply(stairs, [{ type: 'repeat' }, { type: 'times', times: 2 }]).bumps).toBe(1);
    expect(apply(stairs, [{ type: 'repeat' }, { type: 'repeat' }]).bumps).toBe(1);
  });

  it('accepts only ×2, ×3 and ×4', () => {
    for (const times of [0, 1, 5, 2.5]) {
      const r = apply(stairs, [{ type: 'repeat' }, { type: 'dir', dir: 'right' }, { type: 'times', times }]);
      expect(r.bumps, `×${times}`).toBe(1);
      expect(r.state.open).toBe(true);
    }
  });

  it('bumps on ×N when a pass would step past the castle', () => {
    const line = makeLevel({ allowRepeat: true }); // замок через 3 шага вправо
    const r = apply(line, [{ type: 'repeat' }, { type: 'dir', dir: 'right' }, { type: 'times', times: 4 }]);
    expect(r.bumps).toBe(1);
    expect(r.state.open).toBe(true);
    const ok = apply(line, [{ type: 'times', times: 3 }], r.state);
    expect(ok.bumps).toBe(0);
    expect(editorDirs(ok.state)).toEqual(['right', 'right', 'right']);
  });

  it('refuses 🔁 once the path has reached the castle', () => {
    const line = makeLevel({ allowRepeat: true });
    const { bumps } = apply(line, [
      { type: 'dir', dir: 'right' },
      { type: 'dir', dir: 'right' },
      { type: 'dir', dir: 'right' },
      { type: 'repeat' },
    ]);
    expect(bumps).toBe(1);
  });

  it('undo takes arrows out of an open frame, then closes it', () => {
    const { state } = apply(stairs, [{ type: 'repeat' }, { type: 'dir', dir: 'right' }, { type: 'undo' }]);
    expect(state.open).toBe(true);
    expect(editorDirs(state)).toEqual([]);
    const closed = apply(stairs, [{ type: 'undo' }], state).state;
    expect(closed.open).toBe(false);
    expect(closed.blocks).toEqual([]);
  });

  it('undo removes a closed frame as a whole', () => {
    const { state } = apply(stairs, [
      { type: 'dir', dir: 'up' },
      { type: 'repeat' },
      { type: 'dir', dir: 'right' },
      { type: 'times', times: 3 },
      { type: 'undo' },
    ]);
    expect(editorDirs(state)).toEqual(['up']);
  });
});

describe('editor: fix the path', () => {
  // Деревья на (2,1) и (0,0); верно → ↑ → → ↓, в заготовке вторая стрелка упирается в дерево.
  const level: Level = makeLevel({
    obstacles: [{ x: 2, y: 1 }, { x: 0, y: 0 }],
    preset: ['right', 'right', 'right', 'right', 'down'],
  });

  it('starts from the preset', () => {
    expect(editorDirs(initEditor(level))).toEqual(level.preset);
  });

  it('selects an arrow and replaces it with one edit', () => {
    const { state, bumps } = apply(level, [{ type: 'select', index: 1 }, { type: 'dir', dir: 'up' }]);
    expect(bumps).toBe(0);
    expect(editorDirs(state)).toEqual(['right', 'up', 'right', 'right', 'down']);
    expect(state.edits).toBe(1);
    expect(state.selected).toBeNull();
  });

  it('cuts an invalid tail with a bump', () => {
    const { state, bumps } = apply(level, [{ type: 'select', index: 1 }, { type: 'dir', dir: 'down' }]);
    expect(bumps).toBe(1);
    expect(editorDirs(state)).toEqual(['right', 'down', 'right', 'right']);
  });

  it('does not select arrows beyond the broken one', () => {
    expect(apply(level, [{ type: 'select', index: 3 }]).bumps).toBe(1);
  });

  it('toggles the selection off on a second press', () => {
    const { state } = apply(level, [{ type: 'select', index: 1 }, { type: 'select', index: 1 }]);
    expect(state.selected).toBeNull();
  });

  it('refuses appending while the path is still broken', () => {
    expect(apply(level, [{ type: 'dir', dir: 'up' }]).bumps).toBe(1);
  });

  it('refuses 🔁 on a fix-the-path level, even if the level allows it', () => {
    expect(apply({ ...level, allowRepeat: true }, [{ type: 'repeat' }]).bumps).toBe(1);
  });

  it('refuses 🔁 while an arrow of the strip is selected', () => {
    const free = makeLevel({ allowRepeat: true });
    const withArrow = apply(free, [{ type: 'dir', dir: 'right' }]).state;
    const selected = { ...withArrow, selected: 0 };
    expect(edit(free, selected, { type: 'repeat' }).bump).toBe(true);
  });

  it('refuses selecting an arrow while a repeat frame is open', () => {
    const open = { ...initEditor(level), open: true };
    expect(edit(level, open, { type: 'select', index: 0 }).bump).toBe(true);
  });

  it('does not count undo as an edit: undo, then one replacement is still a one-change fix', () => {
    const { state } = apply(level, [{ type: 'undo' }, { type: 'select', index: 1 }, { type: 'dir', dir: 'up' }]);
    expect(state.edits).toBe(1);
    expect(fixStars(state.edits)).toBe(3);
  });

  it('counts appended arrows as edits', () => {
    const { state } = apply(level, [
      { type: 'undo' },
      { type: 'select', index: 1 },
      { type: 'dir', dir: 'up' },
      { type: 'dir', dir: 'down' },
    ]);
    expect(editorDirs(state)).toEqual(['right', 'up', 'right', 'right', 'down']);
    expect(state.edits).toBe(2);
    expect(fixStars(state.edits)).toBe(2);
  });

  it('restores the preset on clear', () => {
    const { state } = apply(level, [{ type: 'select', index: 1 }, { type: 'dir', dir: 'up' }, { type: 'clear' }]);
    expect(editorDirs(state)).toEqual(level.preset);
    expect(state.edits).toBe(0);
  });
});

describe('firstBlockedRepeatStep', () => {
  it('returns the path before the blocked step and the side that is blocked', () => {
    // 6×5, старт (0,4): ⬆⬆ три раза — третий проход выходит за поле на втором шаге (y = −1).
    expect(firstBlockedRepeatStep(stairs, ['up', 'up'], ['up', 'up'], 3)).toEqual({ path: ['up', 'up', 'up', 'up'], dir: 'up' });
  });

  it('is null when every repeat fits, and for ×1', () => {
    expect(firstBlockedRepeatStep(stairs, ['right'], ['right'], 3)).toBeNull();
    expect(firstBlockedRepeatStep(stairs, ['up', 'up'], ['up', 'up'], 1)).toBeNull();
  });

  it('does not mutate the given path', () => {
    const dirs: ('up' | 'right')[] = ['up'];
    firstBlockedRepeatStep(stairs, dirs, ['up'], 3);
    expect(dirs).toEqual(['up']);
  });
});

describe('editor: deck of cards (§4.8)', () => {
  const level = makeLevel({ cols: 5, rows: 4, start: { x: 0, y: 3 }, castle: { x: 3, y: 0 }, deck: ['right', 'up', 'repeat'] });
  const right: EditAction = { type: 'dir', dir: 'right' };
  const up: EditAction = { type: 'dir', dir: 'up' };

  it('lays an arrow only while its card is in the basket', () => {
    const { state, bumps } = apply(level, [right, right, up]);
    expect(editorDirs(state)).toEqual(['right', 'up']);
    expect(bumps).toBe(1);
  });

  it('undo and clear give the cards back', () => {
    const { state } = apply(level, [right, { type: 'undo' }, right]);
    expect(editorDirs(state)).toEqual(['right']);
    const cleared = apply(level, [{ type: 'clear' }, right], state).state;
    expect(editorDirs(cleared)).toEqual(['right']);
  });

  it('🔁 is a card: the frame takes cards for its pattern, ×N is free', () => {
    const { state, bumps } = apply(level, [{ type: 'repeat' }, right, up, { type: 'times', times: 3 }]);
    expect(bumps).toBe(0);
    expect(editorDirs(state)).toEqual(['right', 'up', 'right', 'up', 'right', 'up']);
    // Второй карты 🔁 нет.
    expect(apply(level, [{ type: 'repeat' }], apply(level, [{ type: 'repeat' }, right, { type: 'times', times: 2 }]).state).bumps).toBe(1);
  });

  it('without a 🔁 card there is no frame, even with allowRepeat', () => {
    const plain = { ...level, deck: ['right', 'up'] as Level['deck'], allowRepeat: true };
    expect(apply(plain, [{ type: 'repeat' }]).bumps).toBe(1);
  });
});

describe('editor: arrows with a step count (§4.10)', () => {
  // 5×3, старт (0,1), замок (4,1); дерево в (2,0).
  const meter = makeLevel({ cols: 5, rows: 3, castle: { x: 4, y: 1 }, obstacles: [{ x: 2, y: 0 }], stepCounts: true });

  it('an arrow only opens the number panel; the number lays one card of n steps', () => {
    const picked = apply(meter, [{ type: 'dir', dir: 'right' }]);
    expect(picked.bumps).toBe(0);
    expect(picked.state.pending).toBe('right');
    expect(picked.state.blocks).toEqual([]);
    const { state, bumps } = apply(meter, [{ type: 'count', n: 3 }], picked.state);
    expect(bumps).toBe(0);
    expect(state.pending).toBeNull();
    expect(state.blocks).toEqual([{ kind: 'dir', dir: 'right', n: 3 }]);
    expect(editorDirs(state)).toEqual(['right', 'right', 'right']);
  });

  it('a step of one is the bead 1 too', () => {
    const { state } = apply(meter, [{ type: 'dir', dir: 'up' }, { type: 'count', n: 1 }]);
    expect(state.blocks).toEqual([{ kind: 'dir', dir: 'up', n: 1 }]);
  });

  it('bumps an arrow with no free step and keeps the panel closed', () => {
    const { state, bumps } = apply(meter, [{ type: 'dir', dir: 'left' }]);
    expect(bumps).toBe(1);
    expect(state.pending).toBeNull();
  });

  it('takes any number 1–5 without a bump: too many steps show on the run, not while counting', () => {
    // Вверх из (0,1) — одна клетка, но «↑ 3» ложится: перебор увидят на прогоне.
    const up = apply(meter, [{ type: 'dir', dir: 'up' }, { type: 'count', n: 3 }]);
    expect(up.bumps).toBe(0);
    expect(up.state.blocks).toEqual([{ kind: 'dir', dir: 'up', n: 3 }]);
    // Мимо замка — тоже ложится.
    const far = apply(meter, [{ type: 'dir', dir: 'right' }, { type: 'count', n: 5 }]);
    expect(far.bumps).toBe(0);
    expect(far.state.blocks).toEqual([{ kind: 'dir', dir: 'right', n: 5 }]);
  });

  it('after a card that cannot be walked, arrows are refused until ⟲ takes it off', () => {
    const over = apply(meter, [{ type: 'dir', dir: 'up' }, { type: 'count', n: 3 }]).state;
    expect(apply(meter, [{ type: 'dir', dir: 'right' }], over).bumps).toBe(1);
    const back = apply(meter, [{ type: 'undo' }, { type: 'dir', dir: 'right' }], over);
    expect(back.bumps).toBe(0);
    expect(back.state.pending).toBe('right');
  });

  it('refuses numbers outside 1–5 and a number with no arrow chosen', () => {
    expect(apply(meter, [{ type: 'count', n: 2 }]).bumps).toBe(1);
    expect(apply(meter, [{ type: 'dir', dir: 'right' }, { type: 'count', n: 0 }]).bumps).toBe(1);
    expect(apply(meter, [{ type: 'dir', dir: 'right' }, { type: 'count', n: 6 }]).bumps).toBe(1);
  });

  it('⟲ first cancels the chosen arrow, then takes off the last card whole', () => {
    const built = apply(meter, [{ type: 'dir', dir: 'right' }, { type: 'count', n: 2 }, { type: 'dir', dir: 'down' }]).state;
    const cancelled = apply(meter, [{ type: 'undo' }], built).state;
    expect(cancelled.pending).toBeNull();
    expect(cancelled.blocks).toHaveLength(1);
    const empty = apply(meter, [{ type: 'undo' }], cancelled).state;
    expect(empty.blocks).toEqual([]);
    expect(editorDirs(empty)).toEqual([]);
  });

  it('🗑 clears the strip and the chosen arrow', () => {
    const built = apply(meter, [{ type: 'dir', dir: 'right' }, { type: 'count', n: 2 }, { type: 'dir', dir: 'down' }]).state;
    const { state } = apply(meter, [{ type: 'clear' }], built);
    expect(state.blocks).toEqual([]);
    expect(state.pending).toBeNull();
  });

  it('a second arrow while the panel is open is refused: change it with ⟲', () => {
    const { state, bumps } = apply(meter, [{ type: 'dir', dir: 'right' }, { type: 'dir', dir: 'down' }]);
    expect(bumps).toBe(1);
    expect(state.pending).toBe('right');
  });

  it('no arrows after the castle', () => {
    const { bumps } = apply(meter, [{ type: 'dir', dir: 'right' }, { type: 'count', n: 4 }, { type: 'dir', dir: 'up' }]);
    expect(bumps).toBe(1);
  });

  it('a plain level knows nothing of numbers: arrows lay at once, count is refused', () => {
    const plain = makeLevel();
    const { state, bumps } = apply(plain, [{ type: 'dir', dir: 'right' }, { type: 'count', n: 2 }]);
    expect(bumps).toBe(1);
    expect(state.pending).toBeNull();
    expect(state.blocks).toEqual([{ kind: 'dir', dir: 'right' }]);
  });
});

describe('editor: the gift box (§4.11)', () => {
  const gift = { kind: 'gift' } as const;
  // 4×4, старт (0,3), замок (3,0): лесенка (→↑) ×3.
  const both = makeLevel({ cols: 4, rows: 4, start: { x: 0, y: 3 }, castle: { x: 3, y: 0 }, box: { size: 3 } });
  const fixedBox = { ...both, box: { size: 2, fixed: ['right', 'up'] as Dir[] } };
  const fixedMain = { ...both, box: { size: 3, main: ['gift', 'gift', 'gift'] as MainCard[] } };

  it('starts empty on the main strip; a fixed box or a fixed main strip is laid from the start', () => {
    const s = initEditor(both);
    expect(s.blocks).toEqual([]);
    expect(s.box).toEqual([]);
    expect(s.target).toBe('main');
    expect(initEditor(fixedBox).box).toEqual(['right', 'up']);
    expect(initEditor(fixedMain).blocks).toEqual([gift, gift, gift]);
    expect(initEditor(fixedMain).target).toBe('box');
  });

  it('arrows go to the chosen strip; tapping the box chooses it', () => {
    const { state, bumps } = apply(both, [{ type: 'target', where: 'box' }, { type: 'dir', dir: 'right' }, { type: 'dir', dir: 'up' }]);
    expect(bumps).toBe(0);
    expect(state.box).toEqual(['right', 'up']);
    expect(state.blocks).toEqual([]);
    expect(editorDirs(state)).toEqual([]);
  });

  it('🎁 goes to the main strip, chooses it and runs the box', () => {
    const filled = apply(both, [{ type: 'target', where: 'box' }, { type: 'dir', dir: 'right' }, { type: 'dir', dir: 'up' }]).state;
    const { state, bumps } = apply(both, [{ type: 'gift' }, { type: 'gift' }, { type: 'gift' }], filled);
    expect(bumps).toBe(0);
    expect(state.target).toBe('main');
    expect(state.blocks).toEqual([gift, gift, gift]);
    expect(editorDirs(state)).toEqual(['right', 'up', 'right', 'up', 'right', 'up']);
  });

  it('a box arrow is taken even if the path then runs into a wall (shown on the run), but not past its slots', () => {
    // Коробка «→» ×3 упирается в край (4 клетки в ширину — только 3 шага): всё равно ложится.
    const s = apply(both, [{ type: 'gift' }, { type: 'gift' }, { type: 'gift' }, { type: 'gift' }, { type: 'target', where: 'box' }, { type: 'dir', dir: 'right' }]);
    expect(s.bumps).toBe(0);
    expect(s.state.box).toEqual(['right']);
    const full = apply(both, [{ type: 'dir', dir: 'up' }, { type: 'dir', dir: 'up' }, { type: 'dir', dir: 'right' }], { ...s.state });
    expect(full.state.box).toEqual(['right', 'up', 'up']);
    expect(apply(both, [{ type: 'dir', dir: 'right' }], full.state).bumps).toBe(1);
  });

  it('a box arrow onto the box’s own trail is refused (→ ← never works)', () => {
    const { state, bumps } = apply(both, [{ type: 'target', where: 'box' }, { type: 'dir', dir: 'right' }, { type: 'dir', dir: 'left' }]);
    expect(bumps).toBe(1);
    expect(state.box).toEqual(['right']);
  });

  it('a plain main arrow keeps the usual rules: no wall, no own cell, nothing after the castle', () => {
    expect(apply(both, [{ type: 'dir', dir: 'down' }]).bumps).toBe(1);
    const done = apply(both, [{ type: 'dir', dir: 'up' }, { type: 'dir', dir: 'up' }, { type: 'dir', dir: 'up' }, { type: 'dir', dir: 'right' }, { type: 'dir', dir: 'right' }, { type: 'dir', dir: 'right' }]);
    expect(done.bumps).toBe(0);
    expect(apply(both, [{ type: 'gift' }], done.state).bumps).toBe(1);
  });

  it('🎁 after a broken path is refused', () => {
    const s = apply(both, [{ type: 'target', where: 'box' }, { type: 'dir', dir: 'right' }, { type: 'dir', dir: 'right' }, { type: 'dir', dir: 'right' }, { type: 'gift' }]).state;
    // 🎁 → → → ведёт в (3,3); второй 🎁 упирается в край — ложится, третий уже нельзя.
    const two = apply(both, [{ type: 'gift' }], s);
    expect(two.bumps).toBe(0);
    expect(apply(both, [{ type: 'gift' }], two.state).bumps).toBe(1);
  });

  it('⟲ and 🗑: ⟲ takes off the last card of the chosen strip; 🗑 resets both', () => {
    const s = apply(both, [{ type: 'target', where: 'box' }, { type: 'dir', dir: 'right' }, { type: 'dir', dir: 'up' }, { type: 'gift' }, { type: 'gift' }]).state;
    const main = apply(both, [{ type: 'undo' }], s).state;
    expect(main.blocks).toEqual([gift]);
    expect(main.box).toEqual(['right', 'up']);
    const box = apply(both, [{ type: 'target', where: 'box' }, { type: 'undo' }], main).state;
    expect(box.box).toEqual(['right']);
    expect(box.blocks).toEqual([gift]);
    const cleared = apply(both, [{ type: 'clear' }], box).state;
    expect(cleared.blocks).toEqual([]);
    expect(cleared.box).toEqual([]);
  });

  it('a fixed box cannot be chosen or changed: arrows and 🎁 go to the main strip', () => {
    const { state, bumps } = apply(fixedBox, [{ type: 'target', where: 'box' }]);
    expect(bumps).toBe(1);
    expect(state.target).toBe('main');
    const laid = apply(fixedBox, [{ type: 'gift' }, { type: 'undo' }, { type: 'gift' }, { type: 'clear' }]).state;
    expect(laid.box).toEqual(['right', 'up']);
    expect(laid.blocks).toEqual([]);
  });

  it('a fixed main strip cannot be chosen or changed: 🎁 is refused, arrows go to the box', () => {
    expect(apply(fixedMain, [{ type: 'target', where: 'main' }]).bumps).toBe(1);
    expect(apply(fixedMain, [{ type: 'gift' }]).bumps).toBe(1);
    const { state } = apply(fixedMain, [{ type: 'dir', dir: 'right' }, { type: 'dir', dir: 'up' }, { type: 'undo' }, { type: 'undo' }, { type: 'undo' }]);
    expect(state.box).toEqual([]);
    expect(state.blocks).toEqual([gift, gift, gift]);
  });

  it('a plain level knows nothing of the box', () => {
    const plain = makeLevel();
    expect(apply(plain, [{ type: 'gift' }]).bumps).toBe(1);
    expect(apply(plain, [{ type: 'target', where: 'box' }]).bumps).toBe(1);
  });
});

describe('editor: ⟲ with an empty chosen box (§4.11)', () => {
  const both = makeLevel({ cols: 4, rows: 4, start: { x: 0, y: 3 }, castle: { x: 3, y: 0 }, box: { size: 3 } });
  const fixedMain = { ...both, box: { size: 2, main: ['gift', 'gift', 'gift'] as MainCard[] } };

  it('takes off the last card of the main strip and chooses the main strip', () => {
    const s = apply(both, [{ type: 'gift' }, { type: 'dir', dir: 'up' }, { type: 'target', where: 'box' }]).state;
    const { state, bumps } = apply(both, [{ type: 'undo' }], s);
    expect(bumps).toBe(0);
    expect(state.blocks).toEqual([{ kind: 'gift' }]);
    expect(state.target).toBe('main');
  });

  it('both strips empty — refused with a shake', () => {
    expect(apply(both, [{ type: 'target', where: 'box' }, { type: 'undo' }]).bumps).toBe(1);
  });

  it('the main strip is given — refused, nothing changes', () => {
    const { state, bumps } = apply(fixedMain, [{ type: 'undo' }]);
    expect(bumps).toBe(1);
    expect(state.blocks).toHaveLength(3);
  });
});
