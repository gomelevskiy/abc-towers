import { describe, it, expect } from 'vitest';
import type { Dir, Level, Meadow } from './types';
import {
  editRules,
  fewestRules,
  hintMeadow,
  hintRules,
  initRules,
  initialWorld,
  meadowSolved,
  ruleStepLimit,
  rulePrograms,
  rulesCost,
  trailSides,
  runRules,
  shortestMeadow,
  simulate,
  slotsOf,
  solveMeadow,
  solveRules,
  stepWorld,
  searchMeadow,
  type RuleEditor,
} from './meadow';

const level = (over: Partial<Level> & { meadow: Meadow }): Level => ({
  id: 't',
  district: 13,
  cols: 5,
  rows: 3,
  start: { x: 0, y: 1 },
  castle: { x: 4, y: 1 },
  obstacles: [...(over.meadow.water ?? [])],
  items: [],
  task: { type: 'reach' },
  ...over,
});

/**
 *  . F ~ . .
 *  S . B . C
 *  . . ~ . .
 */
const bridgeLevel = level({
  meadow: {
    water: [{ x: 2, y: 0 }, { x: 2, y: 2 }],
    flowers: [{ at: { x: 1, y: 0 }, color: 'red' }],
    bridges: [{ at: { x: 2, y: 1 }, color: 'red' }],
  },
});

/**
 *  S . . . .
 *  . . o . .
 *  ~ ~ U ~ ~
 *  . . . . C
 */
const stoneLevel = level({
  rows: 4,
  start: { x: 0, y: 0 },
  castle: { x: 4, y: 3 },
  meadow: {
    water: [{ x: 0, y: 2 }, { x: 1, y: 2 }, { x: 3, y: 2 }, { x: 4, y: 2 }],
    stones: [{ x: 2, y: 1 }],
    pits: [{ x: 2, y: 2 }],
  },
});

/**
 *  . . . C
 *  . . R B
 *  . R B .
 *  S R . .     (staircase: → , red ↑, blue →)
 */
const ruleLevel = level({
  cols: 4,
  rows: 4,
  start: { x: 0, y: 3 },
  castle: { x: 3, y: 0 },
  meadow: {
    paint: [
      { at: { x: 1, y: 3 }, color: 'red' },
      { at: { x: 1, y: 2 }, color: 'blue' },
      { at: { x: 2, y: 2 }, color: 'red' },
      { at: { x: 2, y: 1 }, color: 'blue' },
      { at: { x: 3, y: 1 }, color: 'red' },
    ],
  },
});

const R: Dir = 'right';
const U: Dir = 'up';
const D: Dir = 'down';

describe('flower and bridge (events)', () => {
  it('a raised bridge stops the hero: bump on the bridge step', () => {
    const sim = simulate(bridgeLevel, [R, R, R, R]);
    expect(sim.end).toBe('bump');
    expect(sim.bump).toEqual({ index: 1, dir: R, why: 'bridge' });
    expect(sim.frames).toHaveLength(2);
  });

  it('stepping on the flower lowers the bridge of its colour', () => {
    const sim = simulate(bridgeLevel, [U, R, D, R, R, R]);
    expect(sim.end).toBe('arrive');
    expect(sim.frames[2].press).toBe('red');
    expect(sim.frames[2].world.open).toEqual(['red']);
    expect(meadowSolved(bridgeLevel, [U, R, D, R, R, R])).toBe(true);
  });

  it('a flower of another colour does not open the bridge', () => {
    const l = level({ meadow: { ...bridgeLevel.meadow!, flowers: [{ at: { x: 1, y: 0 }, color: 'blue' }] } });
    expect(simulate(l, [U, R, D, R]).bump?.why).toBe('bridge');
    expect(solveMeadow(l)).toBeNull();
  });

  it('the solver takes the detour to the flower; the shortest is 6', () => {
    expect(solveMeadow(bridgeLevel)).toEqual([U, R, D, R, R, R]);
    expect(shortestMeadow(bridgeLevel)).toBe(6);
  });

  it('💡: next arrow, ⟲ after the straight run into the raised bridge, done at the end', () => {
    expect(hintMeadow(bridgeLevel, [])).toEqual({ kind: 'step', dir: U });
    expect(hintMeadow(bridgeLevel, [R, R])).toEqual({ kind: 'undo', remove: 2, cell: { x: 1, y: 1 } });
    expect(hintMeadow(bridgeLevel, [U, R, D, R, R, R])).toEqual({ kind: 'done' });
  });
});

describe('push stone (planning)', () => {
  it('pushing the stone into the pit fills it, and the hero walks over', () => {
    const sim = simulate(stoneLevel, [R, R, D, D, D, R, R]);
    expect(sim.end).toBe('arrive');
    expect(sim.frames[3].push).toEqual({ from: { x: 2, y: 1 }, to: { x: 2, y: 2 }, fill: true });
    expect(sim.frames[3].world).toEqual({ open: [], stones: [], filled: [{ x: 2, y: 2 }] });
  });

  it('an empty pit stops the hero like water', () => {
    // Камень столкнут вбок, а не в яму.
    const sim = simulate(stoneLevel, [D, R, R, D]);
    expect(sim.frames[3].push).toEqual({ from: { x: 2, y: 1 }, to: { x: 3, y: 1 }, fill: false });
    expect(sim.bump).toEqual({ index: 3, dir: D, why: 'pit' });
  });

  it('a stone with nowhere to go is a wall', () => {
    const w = { ...initialWorld(stoneLevel), stones: [{ x: 4, y: 1 }] };
    expect(stepWorld(stoneLevel, w, { x: 3, y: 1 }, R)).toEqual({ ok: false, why: 'stone' });
    // Камень не встаёт в воду, на другой камень и на замок.
    const w2 = { ...initialWorld(stoneLevel), stones: [{ x: 1, y: 1 }] };
    expect(stepWorld(stoneLevel, w2, { x: 1, y: 0 }, D)).toEqual({ ok: false, why: 'stone' });
  });

  it('the solver finds the push first; 7 steps', () => {
    expect(solveMeadow(stoneLevel)).toEqual([R, R, D, D, D, R, R]);
  });

  it('💡 after pushing the stone aside: ⟲ back to before the push', () => {
    const h = hintMeadow(stoneLevel, [D, R, R]);
    expect(h.kind).toBe('undo');
  });
});

describe('colour rules (conditions)', () => {
  it('runs the staircase with → and two rules', () => {
    const run = runRules(ruleLevel, { start: R, rules: { red: U, blue: R } });
    expect(run.end).toBe('arrive');
    expect(run.dirs).toEqual([R, U, R, U, R, U]);
    expect(run.by).toEqual(['start', 'red', 'blue', 'red', 'blue', 'red']);
  });

  it('no rule: the hero walks straight into the edge — bump, blamed on the start', () => {
    const run = runRules(ruleLevel, { start: R, rules: {} });
    expect(run.end).toBe('bump');
    expect(run.blame).toEqual(['start']);
    expect(run.bump?.why).toBe('wall');
  });

  it('a loop ends the run (red ↑, blue ↓ bounce for ever)', () => {
    const run = runRules(ruleLevel, { start: R, rules: { red: U, blue: D } });
    expect(run.end).toBe('loop');
    expect(run.dirs.length).toBeLessThan(40);
    // По кругу ведут обе карточки: и красная ↑, и синяя ↓.
    expect([...run.blame].sort()).toEqual(['blue', 'red']);
  });

  it('no start arrow: the hero does not move', () => {
    expect(runRules(ruleLevel, { start: null, rules: { red: U } }).end).toBe('noStart');
  });

  it('the solver: the fewest cards; a full search finds nothing cheaper', () => {
    const p = solveRules(ruleLevel)!;
    expect(rulesCost(p)).toBe(3);
    expect(fewestRules(ruleLevel)).toBe(3);
    expect(rulePrograms(ruleLevel)).toHaveLength(4 * 5 * 5);
    const ok = rulePrograms(ruleLevel).filter((q) => runRules(ruleLevel, q).end === 'arrive');
    expect(Math.min(...ok.map(rulesCost))).toBe(3);
  });

  it('slots: start and one per colour', () => {
    expect(slotsOf(ruleLevel)).toEqual(['start', 'red', 'blue']);
  });
});

describe('rule strip editor', () => {
  const act = (s: RuleEditor, ...as: Parameters<typeof editRules>[2][]) =>
    as.reduce((st, a) => editRules(ruleLevel, st, a).state, s);

  it('an arrow fills the chosen slot, the choice moves to the next empty slot', () => {
    const s = act(initRules(), { type: 'dir', dir: R });
    expect(s.start).toBe(R);
    expect(s.selected).toBe('red');
    const s2 = act(s, { type: 'dir', dir: U });
    expect(s2.rules).toEqual({ red: U });
    expect(s2.selected).toBe('blue');
  });

  it('an arrow into a filled chosen slot replaces it', () => {
    const s = act(initRules(), { type: 'dir', dir: R }, { type: 'select', slot: 'start' }, { type: 'dir', dir: U });
    expect(s.start).toBe(U);
    expect(s.order).toEqual(['start']);
  });

  it('⟲ clears the chosen slot, or the last filled one; nothing to clear — bump', () => {
    let s = act(initRules(), { type: 'dir', dir: R }, { type: 'dir', dir: U });
    expect(s.selected).toBe('blue');
    s = act(s, { type: 'undo' });
    expect(s.rules).toEqual({});
    expect(s.selected).toBe('red');
    s = act(s, { type: 'undo' });
    expect(s.start).toBeNull();
    expect(editRules(ruleLevel, s, { type: 'undo' }).bump).toBe(true);
  });

  it('a slot of a colour that is not on the field cannot be chosen', () => {
    const one = level({ meadow: { paint: [{ at: { x: 2, y: 1 }, color: 'red' }] } });
    expect(editRules(one, initRules(), { type: 'select', slot: 'blue' }).bump).toBe(true);
  });

  it('following 💡 from the start gives the fewest cards', () => {
    let s = initRules();
    for (let i = 0; i < 10; i++) {
      const h = hintRules(ruleLevel, s);
      if (h.kind === 'done') break;
      s = act(s, { type: 'select', slot: h.slot }, h.kind === 'set' ? { type: 'dir', dir: h.dir } : { type: 'undo' });
    }
    expect(runRules(ruleLevel, s).end).toBe('arrive');
    expect(rulesCost(s)).toBe(3);
  });

  it('💡 fixes a wrong rule first: replace it', () => {
    const s = act(initRules(), { type: 'dir', dir: R }, { type: 'dir', dir: D });
    expect(hintRules(ruleLevel, s)).toEqual({ kind: 'set', slot: 'red', dir: U });
  });

  it('💡 asks to clear a needless rule', () => {
    const one = level({ cols: 3, rows: 2, start: { x: 0, y: 1 }, castle: { x: 2, y: 0 }, meadow: { paint: [{ at: { x: 2, y: 1 }, color: 'red' }, { at: { x: 0, y: 0 }, color: 'blue' }] } });
    const s: RuleEditor = { start: R, rules: { red: U, blue: R }, selected: 'blue', order: ['start', 'red', 'blue'] };
    expect(runRules(one, s).end).toBe('arrive');
    expect(hintRules(one, s)).toEqual({ kind: 'clear', slot: 'blue' });
  });
});

describe('review fixes', () => {
  it('💡 with an exhausted budget is not a false ⟲: it falls back to a next arrow', () => {
    expect(searchMeadow(bridgeLevel, [R, R], { left: 0 }).kind).toBe('none');
    expect(searchMeadow(bridgeLevel, [U], { left: 0 }).kind).toBe('exhausted');
    expect(searchMeadow(bridgeLevel, [U], { left: 2 }).kind).toBe('exhausted');
    // Дорожка → → упирается в мост; с крошечным бюджетом откат не доказан — ⟲ не показывается.
    expect(hintMeadow(bridgeLevel, [R, R], 2).kind).not.toBe('undo');
    expect(hintMeadow(bridgeLevel, [R, R]).kind).toBe('undo');
  });

  it('the step limit depends on the field: a long honest run (42 steps of a staircase on 22×22) is not a loop', () => {
    const n = 22;
    const paint: { at: { x: number; y: number }; color: 'red' | 'blue' }[] = [];
    for (let i = 1; i < n; i++) {
      paint.push({ at: { x: i, y: i - 1 }, color: 'red' });
      if (i < n - 1) paint.push({ at: { x: i, y: i }, color: 'blue' });
    }
    const stairs = level({ cols: n, rows: n, start: { x: 0, y: 0 }, castle: { x: n - 1, y: n - 1 }, meadow: { paint } });
    expect(ruleStepLimit(stairs)).toBeGreaterThan(n * n * 4);
    const run = runRules(stairs, { start: R, rules: { red: D, blue: R } });
    expect(run.dirs.length).toBe(42);
    expect(run.end).toBe('arrive');
  });

  it('the trail of a loop joins only cells next to each other on the way', () => {
    const cells = [
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 2, y: 1 },
      { x: 1, y: 1 },
      { x: 1, y: 0 },
    ];
    const t = trailSides(cells);
    expect(t).toHaveLength(5);
    const at = (x: number, y: number) => t.find((c) => c.at.x === x && c.at.y === y)!.sides.sort();
    expect(at(1, 1)).toEqual(['left', 'right', 'up'].sort());
    expect(at(1, 0)).toEqual(['down', 'right'].sort());
    expect(at(0, 1)).toEqual(['right']);
  });
});
