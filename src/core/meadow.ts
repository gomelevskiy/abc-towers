import type { Cell, Dir, Level, Paint } from './types';
import { ALL_DIRS, inBounds, isObstacle, key, move, sameCell } from './grid';
import { pathCells } from './path';
import { validLength } from './fix';
import { solve, type Hint } from './solver';

/**
 * «Если-поляна» (§4.12): поле меняется на прогоне. Цветок-кнопка опускает мост своего цвета, камень толкается
 * и засыпает яму, окрашенные клетки поворачивают героя по правилам. Чистый модуль без React.
 */

/** Что изменилось на поле за прогон. */
export interface World {
  /** Цвета опущенных мостов. */
  open: Paint[];
  /** Где сейчас камни (засыпавший яму камень отсюда исчезает). */
  stones: Cell[];
  /** Ямы, засыпанные камнем: по ним можно идти. */
  filled: Cell[];
}

export const initialWorld = (level: Level): World => ({ open: [], stones: [...(level.meadow?.stones ?? [])], filled: [] });

/** Почему шаг не удался: стена (край, дерево, вода), поднятый мост, камень некуда толкнуть, пустая яма. */
export type Blocked = 'wall' | 'bridge' | 'stone' | 'pit';

/** Толчок камня: откуда, куда и засыпал ли он яму. */
export interface Push {
  from: Cell;
  to: Cell;
  fill: boolean;
}

export type StepResult = { ok: true; to: Cell; world: World; push?: Push; press?: Paint } | { ok: false; why: Blocked };

const has = (cells: readonly Cell[] | undefined, c: Cell): boolean => !!cells?.some((x) => sameCell(x, c));
const colorAt = (cells: readonly { at: Cell; color: Paint }[] | undefined, c: Cell): Paint | null =>
  cells?.find((x) => sameCell(x.at, c))?.color ?? null;

/** Клетка речки (рисуется водой). */
export const isWater = (level: Level, c: Cell): boolean => has(level.meadow?.water, c);
export const flowerAt = (level: Level, c: Cell): Paint | null => colorAt(level.meadow?.flowers, c);
export const bridgeAt = (level: Level, c: Cell): Paint | null => colorAt(level.meadow?.bridges, c);
export const paintAt = (level: Level, c: Cell): Paint | null => colorAt(level.meadow?.paint, c);
const isPit = (level: Level, c: Cell): boolean => has(level.meadow?.pits, c);

/** Можно ли поставить камень на клетку: только трава или пустая яма (тогда камень её засыпает). */
function holdsStone(level: Level, world: World, c: Cell): boolean {
  if (!inBounds(level, c) || isObstacle(level, c) || sameCell(c, level.castle)) return false;
  if (has(world.stones, c) || bridgeAt(level, c) || flowerAt(level, c)) return false;
  return true;
}

/** Один шаг героя с клетки at в сторону d. Поле (world) не меняется — возвращается новое. */
export function stepWorld(level: Level, world: World, at: Cell, d: Dir): StepResult {
  const to = move(at, d);
  if (!inBounds(level, to) || isObstacle(level, to)) return { ok: false, why: 'wall' };
  const bridge = bridgeAt(level, to);
  if (bridge && !world.open.includes(bridge)) return { ok: false, why: 'bridge' };
  let next = world;
  let push: Push | undefined;
  if (has(world.stones, to)) {
    const beyond = move(to, d);
    if (!holdsStone(level, world, beyond)) return { ok: false, why: 'stone' };
    const fill = isPit(level, beyond) && !has(world.filled, beyond);
    const stones = world.stones.filter((s) => !sameCell(s, to));
    next = fill ? { ...world, stones, filled: [...world.filled, beyond] } : { ...world, stones: [...stones, beyond] };
    push = { from: to, to: beyond, fill };
  } else if (isPit(level, to) && !has(world.filled, to)) return { ok: false, why: 'pit' };
  const flower = flowerAt(level, to);
  const press = flower && !next.open.includes(flower) ? flower : undefined;
  if (press) next = { ...next, open: [...next.open, press] };
  return { ok: true, to, world: next, ...(push ? { push } : {}), ...(press ? { press } : {}) };
}

/** Кадр прогона: где герой и каким стало поле после шага (кадр 0 — старт). */
export interface Frame {
  at: Cell;
  world: World;
  push?: Push;
  press?: Paint;
}

/** Удар на прогоне: номер шага, сторона и причина. */
export interface Bump {
  index: number;
  dir: Dir;
  why: Blocked;
}

export interface Simulation {
  frames: Frame[];
  /** arrive — дошли до замка; bump — удар; short — стрелки кончились раньше замка. */
  end: 'arrive' | 'bump' | 'short';
  bump?: Bump;
}

/** Прогон ленты стрелок (уровни 1–4): шаг за шагом с изменением поля, до замка, удара или конца ленты. */
export function simulate(level: Level, dirs: readonly Dir[]): Simulation {
  let frame: Frame = { at: level.start, world: initialWorld(level) };
  const frames: Frame[] = [frame];
  for (let i = 0; i < dirs.length; i++) {
    const r = stepWorld(level, frame.world, frame.at, dirs[i]);
    if (!r.ok) return { frames, end: 'bump', bump: { index: i, dir: dirs[i], why: r.why } };
    frame = { at: r.to, world: r.world, ...(r.push ? { push: r.push } : {}), ...(r.press ? { press: r.press } : {}) };
    frames.push(frame);
    if (sameCell(r.to, level.castle)) return { frames, end: 'arrive' };
  }
  return { frames, end: 'short' };
}

/** Дорожка доходит до замка последним шагом. */
export function meadowSolved(level: Level, dirs: readonly Dir[]): boolean {
  const sim = simulate(level, dirs);
  return sim.end === 'arrive' && sim.frames.length === dirs.length + 1;
}

/** Предел узлов перебора: никакой уровень не подвесит поток. */
const NODE_BUDGET = 200_000;
/** Дорожка района не длиннее (с запасом к правилу контента «до 10 шагов»). */
const MAX_PATH = 16;

class Exhausted extends Error {}

/** Итог перебора: found — кратчайшая дорожка; none — решения нет; exhausted — кончился предел узлов (это не тупик). */
export type MeadowSearch = { kind: 'found'; path: Dir[] } | { kind: 'none' } | { kind: 'exhausted' };

/**
 * Кратчайшая дорожка до замка, продолжающая prefix (не пересекает себя, §3.2; поле меняется по ходу).
 * Перебор с углублением по длине: первая найденная — кратчайшая. budget — общий предел узлов (тратится).
 */
export function searchMeadow(level: Level, prefix: readonly Dir[], budget: { left: number }): MeadowSearch {
  const none: MeadowSearch = { kind: 'none' };
  if (validLength(level, prefix) !== prefix.length) return none;
  const sim = simulate(level, prefix);
  if (sim.end === 'bump') return none;
  if (sim.end === 'arrive') return sim.frames.length === prefix.length + 1 ? { kind: 'found', path: [...prefix] } : none;
  if (budget.left <= 0) return { kind: 'exhausted' };
  const last = sim.frames[sim.frames.length - 1];
  const visited = new Set(pathCells(level, prefix).map(key));
  const path = [...prefix];
  let cut = false;
  const dfs = (at: Cell, world: World, limit: number): boolean => {
    if (--budget.left < 0) throw new Exhausted();
    const dist = Math.abs(at.x - level.castle.x) + Math.abs(at.y - level.castle.y);
    if (path.length + dist > limit) {
      cut = true;
      return false;
    }
    for (const d of ALL_DIRS) {
      const r = stepWorld(level, world, at, d);
      if (!r.ok || visited.has(key(r.to))) continue;
      path.push(d);
      if (sameCell(r.to, level.castle)) return true;
      visited.add(key(r.to));
      if (dfs(r.to, r.world, limit)) return true;
      visited.delete(key(r.to));
      path.pop();
    }
    return false;
  };
  try {
    for (let limit = prefix.length + 1; limit <= MAX_PATH; limit++) {
      cut = false;
      if (dfs(last.at, last.world, limit)) return { kind: 'found', path };
      if (!cut) return none;
    }
  } catch (e) {
    if (e instanceof Exhausted) return { kind: 'exhausted' };
    throw e;
  }
  return none;
}

/** Кратчайшая дорожка, продолжающая prefix, или null (решения нет или перебор не уложился в предел). */
export function solveMeadow(level: Level, prefix: readonly Dir[] = [], budget = NODE_BUDGET): Dir[] | null {
  const r = searchMeadow(level, prefix, { left: budget });
  return r.kind === 'found' ? r.path : null;
}

/** Длина кратчайшей дорожки (3 звезды) или null. */
export function shortestMeadow(level: Level): number | null {
  return solveMeadow(level)?.length ?? null;
}

/**
 * Подсказка 💡 уровней со стрелками: следующая стрелка, «готово» или ⟲ — сколько стрелок снять, чтобы дорожку
 * снова можно было довести до замка, и первая снимаемая клетка. Предел узлов общий на всю подсказку; если он кончился,
 * это не тупик: ⟲ не показывается, а следующая стрелка берётся у обычного солвера (без учёта мостов и камней).
 */
export function hintMeadow(level: Level, dirs: readonly Dir[], limit = NODE_BUDGET): Hint {
  const budget = { left: limit };
  const fallback = (): Hint => {
    const sol = solve(level, dirs);
    return sol && sol.length > dirs.length ? { kind: 'step', dir: sol[dirs.length] } : { kind: 'done' };
  };
  const r = searchMeadow(level, dirs, budget);
  if (r.kind === 'found') return r.path.length === dirs.length ? { kind: 'done' } : { kind: 'step', dir: r.path[dirs.length] };
  if (r.kind === 'exhausted') return fallback();
  let remove = 1;
  for (; remove < dirs.length; remove++) {
    const back = searchMeadow(level, dirs.slice(0, dirs.length - remove), budget);
    if (back.kind === 'found') break;
    if (back.kind === 'exhausted') return fallback();
  }
  remove = Math.min(remove, dirs.length);
  const cells = pathCells(level, dirs.slice(0, validLength(level, dirs)));
  const first = dirs.length - remove + 1;
  return { kind: 'undo', remove, cell: cells[Math.min(first, cells.length - 1)] };
}

/**
 * След героя для рисования: каждая клетка один раз, со всеми сторонами, к которым он подходил по ходу прогона
 * (петля проходит по своим клеткам; стыки — только между соседними по ходу клетками).
 */
export function trailSides(cells: readonly Cell[]): { at: Cell; sides: Dir[] }[] {
  const out = new Map<string, { at: Cell; sides: Dir[] }>();
  const add = (c: Cell, d: Dir | null) => {
    const k = key(c);
    const t = out.get(k) ?? { at: c, sides: [] };
    if (d && !t.sides.includes(d)) t.sides.push(d);
    out.set(k, t);
  };
  cells.forEach((c, i) => {
    add(c, null);
    const prev = cells[i - 1];
    if (prev) {
      const d = ALL_DIRS.find((x) => sameCell(move(prev, x), c)) ?? null;
      if (d) {
        add(prev, d);
        add(c, OPPOSITE[d]);
      }
    }
  });
  return [...out.values()];
}

const OPPOSITE: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };

// ——— Правила по цвету клетки (уровни 5–7) ———

/** Слот ленты правил: старт (куда идти) или цвет клетки. */
export type Slot = 'start' | Paint;

/** Программа правил: стартовая стрелка и стрелка для каждого цвета (нет — иди прямо). */
export interface RuleProgram {
  start: Dir | null;
  rules: Partial<Record<Paint, Dir>>;
}

const PAINTS: readonly Paint[] = ['red', 'blue'];

/** Цвета окрашенных клеток уровня по порядку: красный, синий. */
export const paintsOf = (level: Level): Paint[] => PAINTS.filter((p) => level.meadow?.paint?.some((x) => x.color === p));

/** Слоты ленты правил уровня: старт и по слоту на цвет. */
export const slotsOf = (level: Level): Slot[] => ['start', ...paintsOf(level)];

export const slotValue = (p: RuleProgram, slot: Slot): Dir | null => (slot === 'start' ? p.start : (p.rules[slot] ?? null));

/** Карточек в программе: заполненные слоты. */
export function rulesCost(p: RuleProgram): number {
  return (p.start ? 1 : 0) + PAINTS.filter((c) => p.rules[c]).length;
}

/**
 * Предел шагов прогона правил — только запасная защита: петлю ловит повтор состояния (клетка, направление, поле).
 * Различных состояний не больше клеток × 4 направления × вариантов поля, поэтому честный прогон в предел не упрётся.
 */
export function ruleStepLimit(level: Level): number {
  const m = level.meadow;
  const changes = (m?.flowers?.length ?? 0) + (m?.stones?.length ?? 0) * level.cols * level.rows;
  return level.cols * level.rows * 4 * (1 + changes) + 1;
}

export interface RuleRun {
  frames: Frame[];
  /** Направление каждого шага и слот, который его задал. */
  dirs: Dir[];
  by: Slot[];
  /** arrive — замок; bump — удар; loop — пошли по кругу (или шагов слишком много); noStart — нет стартовой стрелки. */
  end: 'arrive' | 'bump' | 'loop' | 'noStart';
  bump?: Bump;
  /**
   * Чьи карточки виноваты: удар — слот, задавший направление; петля — все слоты, что ведут героя по кругу;
   * нет старта — сам старт.
   */
  blame: Slot[];
}

const worldKey = (w: World) => `${w.open.join()}|${w.stones.map(key).join(';')}|${w.filled.map(key).join(';')}`;

/**
 * Прогон правил: герой идёт в стартовом направлении; придя на окрашенную клетку с правилом, поворачивает по нему;
 * без правила идёт прямо. До замка, удара или петли (то же место, то же направление и поле — уже было).
 */
export function runRules(level: Level, p: RuleProgram): RuleRun {
  let frame: Frame = { at: level.start, world: initialWorld(level) };
  const frames: Frame[] = [frame];
  const dirs: Dir[] = [];
  const by: Slot[] = [];
  if (!p.start) return { frames, dirs, by, end: 'noStart', blame: ['start'] };
  let dir: Dir = p.start;
  let slot: Slot = 'start';
  /** Состояние → номер шага, с которого оно было: повтор — петля, её шаги — с того номера. */
  const seen = new Map<string, number>();
  const limit = ruleStepLimit(level);
  for (let i = 0; i < limit; i++) {
    const state = `${key(frame.at)}|${dir}|${worldKey(frame.world)}`;
    const from = seen.get(state);
    if (from !== undefined) return { frames, dirs, by, end: 'loop', blame: [...new Set(by.slice(from))] };
    seen.set(state, i);
    const r = stepWorld(level, frame.world, frame.at, dir);
    if (!r.ok) return { frames, dirs, by, end: 'bump', bump: { index: i, dir, why: r.why }, blame: [slot] };
    dirs.push(dir);
    by.push(slot);
    frame = { at: r.to, world: r.world, ...(r.push ? { push: r.push } : {}), ...(r.press ? { press: r.press } : {}) };
    frames.push(frame);
    if (sameCell(r.to, level.castle)) return { frames, dirs, by, end: 'arrive', blame: [] };
    const paint = paintAt(level, r.to);
    const turn = paint ? p.rules[paint] : undefined;
    if (paint && turn) {
      dir = turn;
      slot = paint;
    }
  }
  return { frames, dirs, by, end: 'loop', blame: [...new Set(by)] };
}

/** Все программы правил уровня (старт × «нет / стрелка» для каждого цвета), по возрастанию числа карточек. */
export function rulePrograms(level: Level): RuleProgram[] {
  let out: RuleProgram[] = ALL_DIRS.map((start) => ({ start, rules: {} }));
  for (const c of paintsOf(level)) {
    out = out.flatMap((p) => [p, ...ALL_DIRS.map((d) => ({ start: p.start, rules: { ...p.rules, [c]: d } }))]);
  }
  return out.sort((a, b) => rulesCost(a) - rulesCost(b));
}

/** Программы правил, которые доводят до замка, из наименьшего числа карточек. */
export function bestRulePrograms(level: Level): RuleProgram[] {
  const ok = rulePrograms(level).filter((p) => runRules(level, p).end === 'arrive');
  if (ok.length === 0) return [];
  const best = rulesCost(ok[0]);
  return ok.filter((p) => rulesCost(p) === best);
}

/** Программа правил из наименьшего числа карточек или null. */
export const solveRules = (level: Level): RuleProgram | null => bestRulePrograms(level)[0] ?? null;

/** Наименьшее число карточек (3 звезды) или null. */
export const fewestRules = (level: Level): number | null => {
  const p = solveRules(level);
  return p && rulesCost(p);
};

// ——— Редактор ленты правил ———

export interface RuleEditor extends RuleProgram {
  /** Выбранный слот: в него ляжет стрелка пульта. */
  selected: Slot;
  /** Заполненные слоты, от старых к новым: ⟲ снимает последний. */
  order: Slot[];
}

export type RuleAction = { type: 'dir'; dir: Dir } | { type: 'select'; slot: Slot } | { type: 'undo' } | { type: 'clear' };

export const initRules = (): RuleEditor => ({ start: null, rules: {}, selected: 'start', order: [] });

function setSlot(s: RuleEditor, slot: Slot, dir: Dir | null): RuleEditor {
  const rules = { ...s.rules };
  if (slot !== 'start') {
    if (dir) rules[slot] = dir;
    else delete rules[slot];
  }
  const order = s.order.filter((x) => x !== slot);
  return { ...s, start: slot === 'start' ? dir : s.start, rules, order: dir ? [...order, slot] : order };
}

/** Действие над лентой правил; bump — отказ (UI трясёт кнопку). */
export function editRules(level: Level, s: RuleEditor, a: RuleAction): { state: RuleEditor; bump: boolean } {
  const slots = slotsOf(level);
  switch (a.type) {
    case 'select':
      return slots.includes(a.slot) ? { state: { ...s, selected: a.slot }, bump: false } : { state: s, bump: true };
    case 'clear':
      return { state: initRules(), bump: false };
    case 'undo': {
      if (slotValue(s, s.selected)) return { state: setSlot(s, s.selected, null), bump: false };
      const last = s.order[s.order.length - 1];
      if (!last) return { state: s, bump: true };
      return { state: { ...setSlot(s, last, null), selected: last }, bump: false };
    }
    case 'dir': {
      const next = setSlot(s, s.selected, a.dir);
      // Выбор переходит к следующему пустому слоту (по кругу); все заполнены — остаётся на месте.
      const from = slots.indexOf(s.selected);
      const empty = [...slots.slice(from + 1), ...slots.slice(0, from)].find((x) => !slotValue(next, x));
      return { state: { ...next, selected: empty ?? s.selected }, bump: false };
    }
  }
}

/** Подсказка 💡 правил: поставить стрелку в слот, очистить слот или «готово». */
export type RuleHint = { kind: 'set'; slot: Slot; dir: Dir } | { kind: 'clear'; slot: Slot } | { kind: 'done' };

/**
 * Ближайшее к выложенному решение из наименьшего числа карточек; первый слот, где они расходятся: неверная или
 * лишняя стрелка — заменить или очистить, пустой нужный слот — поставить стрелку. Совпадает — «готово».
 */
export function hintRules(level: Level, p: RuleProgram): RuleHint {
  const best = bestRulePrograms(level);
  if (best.length === 0) return { kind: 'done' };
  const slots = slotsOf(level);
  const diff = (q: RuleProgram) => slots.filter((x) => slotValue(p, x) !== slotValue(q, x));
  const near = best.reduce((a, b) => (diff(b).length < diff(a).length ? b : a));
  const d = diff(near);
  if (d.length === 0) return { kind: 'done' };
  // Сначала исправить неверное (заполненный слот), потом — дополнить пустой.
  const wrong = d.find((x) => slotValue(p, x));
  const slot = wrong ?? d[0];
  const want = slotValue(near, slot);
  return want ? { kind: 'set', slot, dir: want } : { kind: 'clear', slot };
}
