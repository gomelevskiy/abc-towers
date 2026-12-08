import { describe, it, expect } from 'vitest';
import { impactOf, showsImpact } from './impact';
import { buttonOf } from '../Controls';
import { initEditor, MAX_MAIN, type EditorState } from '../../core/editor';
import { makeLevel } from '../../core/fixtures';

// 4×3: пони (0,1), замок (3,1), дерево (1,0).
const level = makeLevel({ obstacles: [{ x: 1, y: 0 }] });
const withDirs = (...dirs: ('up' | 'down' | 'left' | 'right')[]): EditorState => ({
  ...initEditor(level),
  blocks: dirs.map((dir) => ({ kind: 'dir', dir })),
});

describe('impactOf: where the bump star flashes', () => {
  it('hits the side of the path end the child pressed', () => {
    expect(impactOf(level, initEditor(level), { type: 'dir', dir: 'left' })).toEqual({ cell: { x: 0, y: 1 }, dir: 'left' });
    expect(impactOf(level, withDirs('right'), { type: 'dir', dir: 'up' })).toEqual({ cell: { x: 1, y: 1 }, dir: 'up' });
  });

  it('hits where ×N cannot repeat the pattern any further', () => {
    // Замок (3,2), дерево (3,1): узор ➡ трижды упирается в дерево на втором повторе.
    const stairs = makeLevel({ castle: { x: 3, y: 2 }, obstacles: [{ x: 3, y: 1 }], allowRepeat: true });
    const open: EditorState = { ...initEditor(stairs), blocks: [{ kind: 'repeat', pattern: ['right'], times: 1 }], open: true };
    expect(impactOf(stairs, open, { type: 'times', times: 3 })).toEqual({ cell: { x: 2, y: 1 }, dir: 'right' });
  });

  it('hits where a replaced arrow cuts the tail of a fix-the-path strip', () => {
    const fix = makeLevel({ obstacles: [{ x: 1, y: 0 }], preset: ['right', 'right', 'right'] });
    const selected: EditorState = { ...initEditor(fix), selected: 0 };
    // ⬆ вместо первой ➡: (0,0), дальше ➡ в дерево (1,0) — хвост обрезан.
    expect(impactOf(fix, selected, { type: 'dir', dir: 'up' })).toEqual({ cell: { x: 0, y: 0 }, dir: 'right' });
  });

  it('flashes in the middle of the path end when there is no side', () => {
    expect(impactOf(level, withDirs('right'), { type: 'repeat' })).toEqual({ cell: { x: 1, y: 1 }, dir: null });
  });

  it('flashes in the middle of the path end for ×N with a closed or empty frame', () => {
    const closed: EditorState = { ...initEditor(level), blocks: [{ kind: 'repeat', pattern: ['right'], times: 2 }], open: false };
    expect(impactOf(level, closed, { type: 'times', times: 3 })).toEqual({ cell: { x: 2, y: 1 }, dir: null });
    const empty: EditorState = { ...initEditor(level), blocks: [{ kind: 'repeat', pattern: [], times: 1 }], open: true };
    expect(impactOf(level, empty, { type: 'times', times: 3 })).toEqual({ cell: { x: 0, y: 1 }, dir: null });
  });
});

describe('buttonOf: which control shakes', () => {
  it('names the arrow, the repeat button and the ×N button', () => {
    expect(buttonOf({ type: 'dir', dir: 'left' })).toBe('left');
    expect(buttonOf({ type: 'repeat' })).toBe('repeat');
    expect(buttonOf({ type: 'times', times: 3 })).toBe('times-3');
  });

  it('shakes nothing for clear and select (⟲ shakes only when refused — on the gift box, §4.11)', () => {
    expect(buttonOf({ type: 'clear' })).toBeNull();
    expect(buttonOf({ type: 'select', index: 1 })).toBeNull();
  });
});

describe('step counts (§4.10)', () => {
  it('a bead would shake under its own key (only without a chosen arrow)', () => {
    expect(buttonOf({ type: 'count', n: 4 })).toBe('count-4');
  });
});

describe('the gift box (§4.11): when a refusal flashes the bump star', () => {
  const level = makeLevel({ cols: 4, rows: 4, start: { x: 0, y: 3 }, castle: { x: 3, y: 0 }, box: { size: 3 } });
  const gift = { kind: 'gift' } as const;

  it('a refused box arrow only shakes the button', () => {
    expect(showsImpact(level, { ...initEditor(level), target: 'box' }, { type: 'dir', dir: 'left' })).toBe(false);
  });

  it('a refused 🎁 with the box chosen hits the end of the path', () => {
    expect(showsImpact(level, { ...initEditor(level), target: 'box' }, { type: 'gift' })).toBe(true);
  });

  it('a full main strip: arrows and 🎁 only shake the button, no wall at the end of the path', () => {
    const full: EditorState = { ...initEditor(level), blocks: Array.from({ length: MAX_MAIN }, () => gift) };
    expect(showsImpact(level, full, { type: 'gift' })).toBe(false);
    expect(showsImpact(level, full, { type: 'dir', dir: 'up' })).toBe(false);
  });

  it('a main arrow into a wall still hits it; ⟲, 🗑 and taps on strips never do', () => {
    expect(showsImpact(level, initEditor(level), { type: 'dir', dir: 'down' })).toBe(true);
    expect(showsImpact(level, initEditor(level), { type: 'target', where: 'box' })).toBe(false);
    expect(showsImpact(level, initEditor(level), { type: 'select', index: 0 })).toBe(false);
  });
});

describe('the gift box (§4.11): ⟲ with nothing to take off', () => {
  it('shakes the ⟲ button', () => expect(buttonOf({ type: 'undo' })).toBe('undo'));
});
