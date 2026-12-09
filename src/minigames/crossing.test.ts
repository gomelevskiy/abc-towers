import { describe, expect, it } from 'vitest';
import {
  CROSS_LEVELS,
  applyHint,
  conflictAmong,
  crossLevelOf,
  hint,
  initialState,
  isGoal,
  load,
  locked,
  sail,
  solve,
  unload,
  type CrossLevel,
  type CrossState,
  type Side,
} from './crossing';

const level = (id: string): CrossLevel => CROSS_LEVELS.find((l) => l.id === id)!;
const classic = level('classic');

/** Все сочетания берегов и лодки (в том числе недостижимые), с каждым возможным грузом. */
function allStates(lv: CrossLevel): CrossState[] {
  const out: CrossState[] = [];
  const n = lv.cast.length;
  for (let mask = 0; mask < 1 << n; mask++) {
    for (const boat of ['L', 'R'] as Side[]) {
      const at = Object.fromEntries(lv.cast.map((c, i) => [c, mask & (1 << i) ? 'R' : 'L']));
      const base: CrossState = { at, boat, cargo: null };
      out.push(base, ...lv.cast.filter((c) => at[c] === boat).map((c) => ({ ...base, cargo: c })));
    }
  }
  return out;
}

/** Положения, достижимые из начала разрешёнными ходами (с любым грузом в лодке). */
function reachable(lv: CrossLevel): CrossState[] {
  const key = (s: CrossState) => JSON.stringify([s.boat, lv.cast.map((c) => s.at[c]), s.cargo]);
  const seen = new Map<string, CrossState>();
  const stack = [initialState(lv)];
  while (stack.length) {
    const s = stack.pop()!;
    if (seen.has(key(s))) continue;
    seen.set(key(s), s);
    const next: CrossState[] = [unload(s)];
    for (const c of lv.cast) {
      const l = load(lv, s, c);
      if (l) next.push(l);
    }
    const r = sail(lv, s);
    if (r.ok) next.push(r.state);
    stack.push(...next);
  }
  return [...seen.values()];
}

describe('уровни переправы', () => {
  it('шесть уровней с разными правилами и стартовыми позициями', () => {
    expect(CROSS_LEVELS.map((l) => l.id)).toEqual(['wolf-cabbage', 'goat-cabbage', 'classic', 'fox', 'fox-cabbage', 'wolf-across']);
    expect(CROSS_LEVELS[0].rules).toEqual([]);
    expect(CROSS_LEVELS[1].rules.length).toBe(1);
  });

  it('раунды идут по порядку, затем повторяются четыре уровня с тремя пассажирами', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((r) => crossLevelOf(r).id)).toEqual([
      'wolf-cabbage',
      'goat-cabbage',
      'classic',
      'fox',
      'fox-cabbage',
      'wolf-across',
      'classic',
      'fox',
    ]);
  });

  it('строка для взрослого: классика — как в задании, без имени героя', () => {
    expect(classic.hint).toBe('Нельзя оставлять волка с козой и козу с капустой без присмотра.');
    for (const l of CROSS_LEVELS) expect(l.hint).not.toMatch(/пони|единорог|дракон/i);
  });
});

describe('ходы', () => {
  it('посадить можно только с берега лодки; место одно — сидящий меняется', () => {
    const s = initialState(classic);
    const goat = load(classic, s, 'goat')!;
    expect(goat.cargo).toBe('goat');
    expect(load(classic, goat, 'wolf')!.cargo).toBe('wolf');
    expect(load(classic, goat, 'goat')).toBeNull();
    expect(load(classic, s, 'fox')).toBeNull();
    const across = sail(classic, goat);
    expect(across.ok).toBe(true);
    if (!across.ok) return;
    expect(load(classic, across.state, 'wolf')).toBeNull();
    expect(unload(goat).cargo).toBeNull();
  });

  it('по прибытии груз сходит на берег, лодка на другом берегу', () => {
    const r = sail(classic, load(classic, initialState(classic), 'goat')!);
    expect(r).toEqual({ ok: true, state: { at: { wolf: 'L', goat: 'R', cabbage: 'L' }, boat: 'R', cargo: null } });
  });
});

describe('конфликты', () => {
  it('волк с козой и коза с капустой без героя — ход отменяется', () => {
    const s = initialState(classic);
    expect(sail(classic, s)).toEqual({ ok: false, rule: ['wolf', 'goat'], side: 'L' });
    expect(sail(classic, load(classic, s, 'wolf')!)).toEqual({ ok: false, rule: ['goat', 'cabbage'], side: 'L' });
    expect(sail(classic, load(classic, s, 'cabbage')!)).toEqual({ ok: false, rule: ['wolf', 'goat'], side: 'L' });
    expect(sail(classic, load(classic, s, 'goat')!).ok).toBe(true);
  });

  it('распознаются все конфликтные группы и только они', () => {
    expect(conflictAmong(classic, ['wolf', 'goat'])).toEqual(['wolf', 'goat']);
    expect(conflictAmong(classic, ['goat', 'cabbage'])).toEqual(['goat', 'cabbage']);
    expect(conflictAmong(classic, ['wolf', 'goat', 'cabbage'])).not.toBeNull();
    expect(conflictAmong(classic, ['wolf', 'cabbage'])).toBeNull();
    expect(conflictAmong(classic, ['goat'])).toBeNull();
    expect(conflictAmong(classic, [])).toBeNull();
    const fox = level('fox');
    expect(conflictAmong(fox, ['fox', 'chick'])).toEqual(['fox', 'chick']);
    expect(conflictAmong(fox, ['chick', 'grain'])).toEqual(['chick', 'grain']);
    expect(conflictAmong(fox, ['fox', 'grain'])).toBeNull();
  });

  it('герой охраняет: на его берегу волк с козой — не конфликт', () => {
    // Волк и коза справа вместе с лодкой — плыть за капустой с ними нельзя, но стоять можно.
    const s: CrossState = { at: { wolf: 'R', goat: 'R', cabbage: 'L' }, boat: 'R', cargo: null };
    expect(sail(classic, s)).toEqual({ ok: false, rule: ['wolf', 'goat'], side: 'R' });
    expect(sail(classic, { ...s, cargo: 'goat' }).ok).toBe(true);
  });

  it('уровень 1 без конфликтов: любой ход разрешён', () => {
    const wc = level('wolf-cabbage');
    for (const s of allStates(wc)) expect(sail(wc, s).ok).toBe(true);
  });

  it('уровень 2: единственный конфликт — уплыть пустым от козы с капустой', () => {
    const gc = level('goat-cabbage');
    const bad = allStates(gc).filter((s) => !sail(gc, s).ok);
    expect(bad.every((s) => s.cargo === null && gc.cast.every((c) => s.at[c] === s.boat))).toBe(true);
    expect(bad.length).toBe(2);
  });
});

describe('солвер и 💡', () => {
  it('классика решается за 7 переправ, первой везут козу', () => {
    const plan = solve(classic, initialState(classic))!;
    expect(plan.length).toBe(7);
    expect(plan[0]).toBe('goat');
    expect(plan[1]).toBeNull();
  });

  it('лиса — тоже 7, уровни 1 и 2 — по 3 переправы', () => {
    expect(solve(level('fox'), initialState(level('fox')))!.length).toBe(7);
    expect(solve(level('wolf-cabbage'), initialState(level('wolf-cabbage')))!.length).toBe(3);
    expect(solve(level('goat-cabbage'), initialState(level('goat-cabbage')))!.length).toBe(3);
  });

  it('решение выполняется ходами и приводит к цели', () => {
    for (const lv of CROSS_LEVELS) {
      let s = initialState(lv);
      for (const cargo of solve(lv, s)!) {
        if (cargo) s = load(lv, s, cargo)!;
        const r = sail(lv, s);
        expect(r.ok).toBe(true);
        if (r.ok) s = r.state;
      }
      expect(isGoal(lv, s)).toBe(true);
    }
  });

  it('по 💡 всегда решается: из любого достижимого положения кратчайшим путём', () => {
    for (const lv of CROSS_LEVELS) {
      const states = reachable(lv);
      expect(states.length).toBeGreaterThan(4);
      for (const start of states) {
        let s = start;
        const crossings = solve(lv, s)!.length;
        let sails = 0;
        for (let step = 0; step < 40 && !isGoal(lv, s); step++) {
          const h = hint(lv, s)!;
          expect(h, lv.id).not.toBeNull();
          if (h.kind === 'sail') {
            expect(sail(lv, s).ok).toBe(true);
            sails++;
          }
          s = applyHint(lv, s, h);
        }
        expect(isGoal(lv, s), lv.id).toBe(true);
        expect(sails).toBe(crossings);
      }
    }
  });

  it('💡: посадить, высадить или плыть — по тому, кто в лодке', () => {
    const s = initialState(classic);
    expect(hint(classic, s)).toEqual({ kind: 'load', who: 'goat' });
    expect(hint(classic, load(classic, s, 'wolf')!)).toEqual({ kind: 'load', who: 'goat' });
    expect(hint(classic, load(classic, s, 'goat')!)).toEqual({ kind: 'sail' });
    const r = sail(classic, load(classic, s, 'goat')!);
    if (!r.ok) throw new Error('goat should cross');
    expect(hint(classic, load(classic, r.state, 'goat')!)).toEqual({ kind: 'unload' });
    expect(hint(classic, r.state)).toEqual({ kind: 'sail' });
  });

  it('после последней переправы поле заперто до карточки победы', () => {
    const s = initialState(classic);
    expect(locked(classic, s, false)).toBe(false);
    expect(locked(classic, s, true)).toBe(true);
    const done: CrossState = { at: { wolf: 'R', goat: 'R', cabbage: 'R' }, boat: 'R', cargo: null };
    expect(locked(classic, done, false)).toBe(true);
  });

  it('на цели подсказки нет', () => {
    const done: CrossState = { at: { wolf: 'R', goat: 'R', cabbage: 'R' }, boat: 'R', cargo: null };
    expect(isGoal(classic, done)).toBe(true);
    expect(hint(classic, done)).toBeNull();
    expect(solve(classic, done)).toEqual([]);
  });
});
