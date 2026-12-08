import type { Cell, Dir, Item, Level } from './types';
import { ALL_DIRS, move } from './grid';
import { pathCells } from './path';
import { collected, run } from './run';
import { checkLevel, prefixViable } from './tasks';
import { validLength } from './fix';
import { blockSteps, expand, MAX_COUNT, type Block } from './program';
import { solve, type Hint } from './solver';

/**
 * «Шагомер» (§4.10): карточки «стрелка с числом шагов». Звёзды — за число карточек, поэтому
 * солвер ищет программу из наименьшего числа карточек (а не кратчайшую по клеткам дорожку).
 */

/** Предел узлов перебора на один вызов — как у обычного солвера: никакой уровень не подвесит поток. */
const NODE_BUDGET = 100_000;

const card = (dir: Dir, n: number): Block => ({ kind: 'dir', dir, n });

/** Дорожка наименьшим числом карточек: каждая серия одного направления — карточки по 5 шагов и остаток. */
export function cardsOf(dirs: readonly Dir[]): Block[] {
  const out: Block[] = [];
  for (const d of dirs) {
    const last = out[out.length - 1];
    if (last && last.kind === 'dir' && last.dir === d && (last.n ?? 1) < MAX_COUNT) {
      out[out.length - 1] = card(d, (last.n ?? 1) + 1);
    } else out.push(card(d, 1));
  }
  return out;
}

class Exhausted extends Error {}

interface Search {
  level: Level;
  cols: number;
  castle: number;
  blocked: Uint8Array;
  items: (Item | undefined)[];
  visited: Uint8Array;
  collected: Item[];
  cards: Block[];
  budget: number;
  /** Была ли ветка отсечена пределом числа карточек — значит, есть смысл поднять предел. */
  cutByLimit: boolean;
}

const cellOf = (s: Search, i: number): Cell => ({ x: i % s.cols, y: Math.floor(i / s.cols) });
const indexOf = (s: Search, c: Cell): number => c.y * s.cols + c.x;
const inside = (s: Search, c: Cell): boolean => c.x >= 0 && c.y >= 0 && c.x < s.level.cols && c.y < s.level.rows;

/** Нижняя оценка числа карточек до замка: по каждой оси — сколько карточек нужно, чтобы сместиться. */
function lowerBound(s: Search, cur: number): number {
  const from = cellOf(s, cur);
  const dx = Math.abs(from.x - s.level.castle.x);
  const dy = Math.abs(from.y - s.level.castle.y);
  return Math.ceil(dx / MAX_COUNT) + Math.ceil(dy / MAX_COUNT);
}

/**
 * Перебор карточек с пределом limit. last — направление и число прошлой карточки: продолжать в ту же сторону
 * имеет смысл, только если прошлая карточка полная (5 шагов) — иначе их можно было слить в одну.
 */
function dfs(s: Search, cur: number, limit: number, last: Block | null): boolean {
  if (--s.budget < 0) throw new Exhausted();
  const left = limit - s.cards.length;
  if (lowerBound(s, cur) > left) {
    s.cutByLimit = true;
    return false;
  }
  for (const d of ALL_DIRS) {
    if (last && last.kind === 'dir' && last.dir === d && (last.n ?? 1) < MAX_COUNT) continue;
    const walked: number[] = [];
    let picked = 0;
    let at = cellOf(s, cur);
    let found = false;
    for (let n = 1; n <= MAX_COUNT; n++) {
      at = move(at, d);
      if (!inside(s, at)) break;
      const i = indexOf(s, at);
      if (s.blocked[i] || s.visited[i]) break;
      const item = s.items[i];
      if (item) {
        s.collected.push(item);
        picked++;
        if (!prefixViable(s.level.task, s.collected)) break;
      }
      s.visited[i] = 1;
      walked.push(i);
      s.cards.push(card(d, n));
      if (i === s.castle) {
        // Замок — только последней клеткой карточки: дальше дорожка не идёт.
        if (checkLevel(s.level, s.collected).ok) found = true;
      } else if (left <= 1) s.cutByLimit = true;
      else if (dfs(s, i, limit, s.cards[s.cards.length - 1])) found = true;
      if (found) break;
      s.cards.pop();
      if (i === s.castle) break;
    }
    if (found) return true;
    for (const i of walked) s.visited[i] = 0;
    s.collected.length -= picked;
  }
  return false;
}

/**
 * Итог перебора: found — хвост наименьшим числом карточек; none — продолжения нет (тупик);
 * exhausted — кончился предел узлов, ответ неизвестен (это не тупик).
 */
export type CardSearch = { kind: 'found'; tail: Block[] } | { kind: 'none' } | { kind: 'exhausted' };

/** Хвост программы от уже выложенных карточек (dirs — их раскрытые шаги). */
function solveTail(level: Level, dirs: readonly Dir[], budget: { left: number }): CardSearch {
  const none: CardSearch = { kind: 'none' };
  if (validLength(level, dirs) !== dirs.length) return none;
  const cells = pathCells(level, dirs);
  const end = cells[cells.length - 1];
  const got = collected(run(level, dirs));
  if (!prefixViable(level.task, got)) return none;
  if (end.x === level.castle.x && end.y === level.castle.y) return checkLevel(level, got).ok ? { kind: 'found', tail: [] } : none;
  if (budget.left <= 0) return { kind: 'exhausted' };

  const size = level.cols * level.rows;
  const s: Search = {
    level,
    cols: level.cols,
    castle: level.castle.y * level.cols + level.castle.x,
    blocked: new Uint8Array(size),
    items: new Array<Item | undefined>(size),
    visited: new Uint8Array(size),
    collected: got,
    cards: [],
    budget: budget.left,
    cutByLimit: false,
  };
  for (const o of level.obstacles) s.blocked[indexOf(s, o)] = 1;
  for (const it of level.items) s.items[indexOf(s, it.at)] = it;
  for (const c of cells) s.visited[indexOf(s, c)] = 1;
  const from = indexOf(s, end);
  try {
    for (let limit = Math.max(1, lowerBound(s, from)); limit <= size; limit++) {
      s.cutByLimit = false;
      if (dfs(s, from, limit, null)) return { kind: 'found', tail: [...s.cards] };
      if (!s.cutByLimit) return none;
    }
  } catch (e) {
    if (e instanceof Exhausted) return { kind: 'exhausted' };
    throw e;
  } finally {
    budget.left = Math.max(0, s.budget);
  }
  return none;
}

/** Перебор карточек с явным итогом (budget — предел узлов; меньше — только для тестов). */
export function searchCards(level: Level, prefix: readonly Block[] = [], budget = NODE_BUDGET): CardSearch {
  return solveTail(level, expand(prefix), { left: budget });
}

/**
 * Запасной ответ, когда перебор карточек не уложился в предел: кратчайшая по клеткам дорожка
 * обычного солвера, сложенная в карточки. Решение верное, но не обязательно из наименьшего числа карточек.
 */
function fallbackTail(level: Level, dirs: readonly Dir[]): Block[] | null {
  const sol = solve(level, dirs);
  return sol && cardsOf(sol.slice(dirs.length));
}

/**
 * Программа из наименьшего числа карточек, начинающаяся с prefix (уже выложенные карточки ленты), или null
 * (решения нет). Возвращает всю программу — prefix и продолжение. Если перебор не уложился в предел узлов,
 * берётся запасное решение (`fallbackTail`) — так «перебор кончился» не выглядит как «решения нет».
 */
export function solveCards(level: Level, prefix: readonly Block[] = [], budget = NODE_BUDGET): Block[] | null {
  const r = searchCards(level, prefix, budget);
  const tail = r.kind === 'found' ? r.tail : r.kind === 'exhausted' ? fallbackTail(level, expand(prefix)) : null;
  return tail && [...prefix, ...tail];
}

/** Наименьшее число карточек, которым проходится уровень (3 звезды), или null (решения нет). */
export function fewestCards(level: Level, budget = NODE_BUDGET): number | null {
  return solveCards(level, [], budget)?.length ?? null;
}

/**
 * «Шагомер»: сколько шагов дорожки герой пройдёт на прогоне. В отличие от `validLength`, замок не останавливает:
 * карточка с лишними шагами проводит героя мимо замка дальше (§4.10). Останавливают край, препятствие, своя клетка.
 */
export function walkLength(level: Level, dirs: readonly Dir[]): number {
  let at = level.start;
  const seen = new Set([`${at.x},${at.y}`]);
  for (let i = 0; i < dirs.length; i++) {
    const next = move(at, dirs[i]);
    const k = `${next.x},${next.y}`;
    const blocked = level.obstacles.some((o) => o.x === next.x && o.y === next.y);
    if (next.x < 0 || next.y < 0 || next.x >= level.cols || next.y >= level.rows || blocked || seen.has(k)) return i;
    seen.add(k);
    at = next;
  }
  return dirs.length;
}

/**
 * Подсказка 💡 «шагомера»: следующая карточка целиком (стрелка и число), «готово» или тупик —
 * сколько шагов снять (целыми карточками, как их снимает ⟲) и первая клетка, которую надо убрать.
 * Карточка с лишними шагами (упирается или проходит мимо замка) — тоже тупик: её надо снять.
 * Предел узлов кончился — это не тупик: подсказка берёт запасное решение, а снимать карточки не просит.
 */
export function hintCards(level: Level, blocks: readonly Block[], limit = NODE_BUDGET): Hint {
  const budget = { left: limit };
  const dirs = expand(blocks);
  const r = solveTail(level, dirs, budget);
  const tail = r.kind === 'found' ? r.tail : r.kind === 'exhausted' ? fallbackTail(level, dirs) : null;
  if (tail) {
    const next = tail[0];
    return next && next.kind === 'dir' ? { kind: 'card', dir: next.dir, n: next.n ?? 1 } : { kind: 'done' };
  }
  let keep = blocks.length - 1;
  // Снимаем, пока остаток точно тупик; «не уложились в предел» — останавливаемся (ложный тупик хуже).
  while (keep > 0 && solveTail(level, expand(blocks.slice(0, keep)), budget).kind === 'none') keep--;
  keep = Math.max(keep, 0);
  const kept = blocks.slice(0, keep).reduce((n, b) => n + blockSteps(b), 0);
  const remove = dirs.length - kept;
  // Первая снимаемая клетка — на поле: карточка с перебором может «уйти» за край.
  const cells = pathCells(level, dirs.slice(0, validLength(level, dirs)));
  return { kind: 'undo', remove, cell: cells[Math.min(cells.length - 1, kept + 1)] };
}
