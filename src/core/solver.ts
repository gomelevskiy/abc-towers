import type { Cell, Dir, Item, Level, Task } from './types';
import { ALL_DIRS, manhattan, move } from './grid';
import { pathCells } from './path';
import { collected, run } from './run';
import { checkLevel, prefixViable } from './tasks';
import { need } from './need';
import { expand, type Block } from './program';
import { cardsLeft, maxSteps, planCards, writable, type Cards } from './deck';

/**
 * Предел числа посещённых узлов перебора на один вызов solve/hint, чтобы никакой уровень
 * не подвесил главный поток. При превышении решатель отвечает «не нашёл» (null).
 */
const NODE_BUDGET = 100_000;

interface Budget {
  left: number;
}

interface Search {
  level: Level;
  task: Task;
  cols: number;
  castle: number;
  /** adj[i * 4 + k] — соседняя клетка по ALL_DIRS[k] или -1 (край поля, препятствие). */
  adj: Int32Array;
  items: (Item | undefined)[];
  visited: Uint8Array;
  collected: Item[];
  dirs: Dir[];
  budget: Budget;
  queue: Int32Array;
  seen: Uint8Array;
  /** Была ли ветка отсечена именно пределом длины (а не тупиком) — значит, есть смысл поднять предел. */
  cutByLimit: boolean;
  /** «Корзинка карточек» (§4.8): карты для хвоста дорожки после prefixLen; null — колоды нет. */
  deck: DeckSearch | null;
}

interface DeckSearch {
  left: Cards;
  prefixLen: number;
  /** Без 🔁: каждая стрелка хвоста — своя карта, считаем по ходу поиска. */
  plain: boolean;
  /** Длиннее хвост не выложить. */
  maxSteps: number;
  /** spent[k] — сколько стрелок ALL_DIRS[k] уже в хвосте. */
  spent: Int32Array;
}

class Exhausted extends Error {}

const idx = (s: Search, c: Cell) => c.y * s.cols + c.x;
const cellOf = (s: Search, i: number): Cell => ({ x: i % s.cols, y: Math.floor(i / s.cols) });

function adjacency(level: Level): Int32Array {
  const size = level.cols * level.rows;
  const blocked = new Uint8Array(size);
  for (const o of level.obstacles) blocked[o.y * level.cols + o.x] = 1;
  const adj = new Int32Array(size * 4).fill(-1);
  for (let i = 0; i < size; i++) {
    const from = { x: i % level.cols, y: Math.floor(i / level.cols) };
    ALL_DIRS.forEach((d, k) => {
      const c = move(from, d);
      if (c.x < 0 || c.y < 0 || c.x >= level.cols || c.y >= level.rows) return;
      const j = c.y * level.cols + c.x;
      if (!blocked[j]) adj[i * 4 + k] = j;
    });
  }
  return adj;
}

/**
 * Нижняя оценка оставшихся шагов от клетки from (уже на дорожке) до замка
 * с учётом того, что ещё нужно собрать. Infinity — продолжения нет.
 * Заливка по свободным клеткам: если замок или нужные предметы недостижимы, ветку можно отсечь.
 */
function lowerBound(s: Search, from: number): number {
  const want = need(s.level, s.collected);
  s.seen.fill(0);
  let head = 0;
  let tail = 0;
  s.queue[tail++] = from;
  s.seen[from] = 1;
  let castleReached = false;
  const reachable: Item[] = [];
  while (head < tail) {
    const i = s.queue[head++];
    for (let k = 0; k < 4; k++) {
      const j = s.adj[i * 4 + k];
      if (j < 0 || s.seen[j] || s.visited[j]) continue;
      s.seen[j] = 1;
      if (j === s.castle) {
        castleReached = true;
        // Предмет на самой клетке замка (например, арка) берётся последним шагом — он тоже достижим.
        const atCastle = s.items[j];
        if (atCastle && want.useful(atCastle)) reachable.push(atCastle);
        continue;
      }
      const item = s.items[j];
      if (item && want.wall(item)) continue;
      if (item && want.useful(item)) reachable.push(item);
      s.queue[tail++] = j;
    }
  }
  if (!castleReached) return Infinity;
  return want.bound(cellOf(s, from), reachable);
}

/** Хватит ли оставшихся стрелок колоды без 🔁, чтобы хотя бы сместиться до замка. */
function deckReaches(s: Search, d: DeckSearch, cur: number): boolean {
  const from = cellOf(s, cur);
  const to = s.level.castle;
  const rest = (k: number) => d.left[ALL_DIRS[k]] - d.spent[k];
  // ALL_DIRS: up, right, down, left.
  return (
    Math.max(0, from.y - to.y) <= rest(0) &&
    Math.max(0, to.x - from.x) <= rest(1) &&
    Math.max(0, to.y - from.y) <= rest(2) &&
    Math.max(0, from.x - to.x) <= rest(3)
  );
}

/** Хвост дорожки выкладывается оставшимися картами (или колоды нет). */
function deckOk(s: Search): boolean {
  return !s.deck || s.deck.plain || writable(s.dirs.slice(s.deck.prefixLen), s.deck.left);
}

function dfs(s: Search, cur: number, limit: number): boolean {
  if (--s.budget.left < 0) throw new Exhausted();
  const bound = lowerBound(s, cur);
  if (bound === Infinity) return false;
  if (s.dirs.length + bound > limit) {
    s.cutByLimit = true;
    return false;
  }
  const deck = s.deck;
  if (deck) {
    if (s.dirs.length - deck.prefixLen + bound > deck.maxSteps) return false;
    if (deck.plain && !deckReaches(s, deck, cur)) return false;
  }
  for (let k = 0; k < 4; k++) {
    const next = s.adj[cur * 4 + k];
    if (next < 0 || s.visited[next]) continue;
    if (deck?.plain && deck.spent[k] >= deck.left[ALL_DIRS[k]]) continue;
    const item = s.items[next];
    if (item) {
      s.collected.push(item);
      if (!prefixViable(s.task, s.collected)) {
        s.collected.pop();
        continue;
      }
    }
    s.dirs.push(ALL_DIRS[k]);
    if (deck) deck.spent[k]++;
    if (next === s.castle) {
      if (checkLevel(s.level, s.collected).ok && deckOk(s)) return true;
    } else {
      s.visited[next] = 1;
      if (dfs(s, next, limit)) return true;
      s.visited[next] = 0;
    }
    if (deck) deck.spent[k]--;
    s.dirs.pop();
    if (item) s.collected.pop();
  }
  return false;
}

/** Карты колоды, что остались после выложенных блоков (без блоков — каждая стрелка префикса своя карта). */
function deckLeft(level: Level, prefix: readonly Dir[], blocks?: readonly Block[]): Cards | null {
  if (!level.deck) return null;
  return cardsLeft(level.deck, blocks ?? prefix.map((dir): Block => ({ kind: 'dir', dir })));
}

function solveWithin(level: Level, prefix: readonly Dir[], budget: Budget, left: Cards | null): Dir[] | null {
  const cells = pathCells(level, prefix);
  const last = cells[cells.length - 1];
  const got = collected(run(level, prefix));
  if (!prefixViable(level.task, got)) return null;
  if (left && Object.values(left).some((n) => n < 0)) return null;
  if (last.x === level.castle.x && last.y === level.castle.y) {
    return checkLevel(level, got).ok ? [...prefix] : null;
  }

  const size = level.cols * level.rows;
  const s: Search = {
    level,
    task: level.task,
    cols: level.cols,
    castle: level.castle.y * level.cols + level.castle.x,
    adj: adjacency(level),
    items: new Array<Item | undefined>(size),
    visited: new Uint8Array(size),
    collected: got,
    dirs: [...prefix],
    budget,
    queue: new Int32Array(size),
    seen: new Uint8Array(size),
    cutByLimit: false,
    deck: left && {
      left,
      prefixLen: prefix.length,
      plain: left.repeat === 0,
      maxSteps: maxSteps(left),
      spent: new Int32Array(4),
    },
  };
  for (const it of level.items) s.items[idx(s, it.at)] = it;
  for (const c of cells) s.visited[idx(s, c)] = 1;

  const from = idx(s, last);
  // Сетка двудольная: длина любого пути от last до замка той же чётности, что и manhattan,
  // поэтому предел растёт на 2 — первый найденный путь остаётся кратчайшим.
  const maxLen = prefix.length + (left ? Math.min(size, maxSteps(left)) : size);
  try {
    for (let limit = prefix.length + manhattan(last, level.castle); limit <= maxLen; limit += 2) {
      s.cutByLimit = false;
      if (dfs(s, from, limit)) return [...s.dirs];
      if (!s.cutByLimit) return null;
    }
  } catch (e) {
    if (e instanceof Exhausted) return null;
    throw e;
  }
  return null;
}

/**
 * Кратчайшее правильное решение, начинающееся с prefix, или null (нет решения или перебор слишком велик).
 * С колодой (§4.8) хвост выкладывается оставшимися картами; blocks — как префикс выложен в ленте (с рамками 🔁).
 */
export function solve(level: Level, prefix: readonly Dir[] = [], blocks?: readonly Block[]): Dir[] | null {
  return solveWithin(level, prefix, { left: NODE_BUDGET }, deckLeft(level, prefix, blocks));
}

/**
 * undo: дорожка ведёт в тупик. remove — сколько последних шагов убрать (наименьшее k, при котором
 * оставшаяся дорожка ещё решается), cell — первая клетка, которую надо убрать.
 */
export type Hint =
  | { kind: 'step'; dir: Dir }
  | { kind: 'undo'; remove: number; cell: Cell }
  | { kind: 'done' }
  /**
   * Колода с 🔁 (§4.8): следующий шаг dir надо класть не обычной карточкой, а в рамку — иначе карт не хватит.
   * UI мигает карточкой 🔁 и подсвечивает клетку шага dir; pattern и times — рамка из решения.
   */
  | { kind: 'repeat'; dir: Dir; pattern: Dir[]; times: number }
  /** «Шагомер» (§4.10): следующая карточка целиком — стрелка dir и число шагов n (`hintCards`). */
  | { kind: 'card'; dir: Dir; n: number };

/**
 * Подсказка 💡 от текущей дорожки. С колодой blocks — как дорожка выложена в ленте (какие карты потрачены),
 * и подсказка ведёт к решению, которое реально собирается из оставшихся карт.
 * Рамка 🔁 должна быть закрыта: при открытой рамке совет был бы неверным (стрелка ушла бы в узор),
 * поэтому UI блокирует 💡, пока рамка открыта (Controls: 💡 выключена при repeatOpen) — это обязательно.
 */
export function hint(level: Level, dirs: readonly Dir[], blocks?: readonly Block[]): Hint {
  const budget = { left: NODE_BUDGET };
  const left = deckLeft(level, dirs, blocks);
  const sol = solveWithin(level, dirs, budget, left);
  if (sol) {
    if (sol.length === dirs.length) return { kind: 'done' };
    const dir = sol[dirs.length];
    // С колодой: если следующий блок плана — рамка, обычной карточкой этот шаг не класть.
    const first = left && planCards(sol.slice(dirs.length), left)?.[0];
    if (first && first.kind === 'repeat') return { kind: 'repeat', dir, pattern: [...first.pattern], times: first.times };
    return { kind: 'step', dir };
  }
  let keep: number;
  if (level.deck && blocks) {
    // С колодой ⟲ снимает блок целиком (рамку 🔁 — всю): пробуем оставлять целые блоки.
    let k = blocks.length - 1;
    const kept = (n: number) => expand(blocks.slice(0, n)).slice(0, dirs.length);
    while (k > 0 && !solveWithin(level, kept(k), budget, deckLeft(level, kept(k), blocks.slice(0, k)))) k--;
    keep = kept(Math.max(k, 0)).length;
  } else {
    keep = dirs.length - 1;
    while (keep > 0 && !solveWithin(level, dirs.slice(0, keep), budget, deckLeft(level, dirs.slice(0, keep)))) keep--;
  }
  const remove = dirs.length - Math.max(keep, 0);
  const cells = pathCells(level, dirs);
  return { kind: 'undo', remove, cell: cells[Math.min(cells.length - 1, cells.length - remove)] };
}
