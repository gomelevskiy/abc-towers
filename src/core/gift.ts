import type { Cell, Dir, Item, Level } from './types';
import { ALL_DIRS, move } from './grid';
import { checkLevel, prefixViable } from './tasks';
import { boxSelfAvoiding, mainBlocks, MAX_MAIN, type BoxTarget } from './editor';
import { expand, usesGift, type Block } from './program';
import { validLength } from './fix';
import { solve } from './solver';

/**
 * «Волшебная коробка» (§4.11): программа — главная лента и коробка-подпрограмма; карточка 🎁 выполняет стрелки коробки.
 * Звёзды — за карточки: главная лента плюс коробка, если в ленте есть 🎁. Солвер перебирает коробки (узоры до
 * `size` стрелок, сами себя не пересекающие) и для каждой ищет главную ленту с углублением по числу карточек.
 */

/** Предел узлов перебора на один вызов: никакой уровень не подвесит поток. */
const NODE_BUDGET = 300_000;

/** Что уже выложено: главная лента и коробка (как в редакторе). */
export interface GiftState {
  blocks: readonly Block[];
  box: readonly Dir[];
}

export interface GiftPlan {
  main: Block[];
  box: Dir[];
}

/** Карточек в программе: главная лента и коробка, если 🎁 её использует. */
export function giftCost(main: readonly Block[], box: readonly Dir[]): number {
  return main.length + (usesGift(main) ? box.length : 0);
}

class Exhausted extends Error {}

const GIFT: Block = { kind: 'gift' };
const CARDS: Block[] = [...ALL_DIRS.map((dir): Block => ({ kind: 'dir', dir })), GIFT];

interface Search {
  level: Level;
  cols: number;
  castle: number;
  blocked: Uint8Array;
  items: (Item | undefined)[];
  visited: Uint8Array;
  collected: Item[];
  box: readonly Dir[];
  /** Смещение коробки за один 🎁 по манхэттену — для нижней оценки. */
  reach: number;
  /** Решение должно использовать 🎁 (для пустой коробки — нет). */
  needGift: boolean;
  main: Block[];
  gifts: number;
  budget: { left: number };
  cutByLimit: boolean;
}

const cellOf = (s: Search, i: number): Cell => ({ x: i % s.cols, y: Math.floor(i / s.cols) });

/**
 * Карточка с клетки cur: клетки её шагов (уже отмечены на дорожке) или null — шаг за край, на дерево, на свою клетку,
 * через замок посреди карточки или предмет ломает задание. arrived — карточка кончилась на замке.
 */
function walk(s: Search, cur: number, card: Block): { cells: number[]; picked: number; arrived: boolean } | null {
  const steps = card.kind === 'gift' ? s.box : card.kind === 'dir' ? [card.dir] : [];
  const cells: number[] = [];
  let picked = 0;
  let at = cellOf(s, cur);
  let ok = steps.length > 0;
  for (let k = 0; k < steps.length && ok; k++) {
    at = move(at, steps[k]);
    if (at.x < 0 || at.y < 0 || at.x >= s.level.cols || at.y >= s.level.rows) ok = false;
    else {
      const i = at.y * s.cols + at.x;
      if (s.blocked[i] || s.visited[i] || (i === s.castle && k < steps.length - 1)) ok = false;
      else {
        s.visited[i] = 1;
        cells.push(i);
        const item = s.items[i];
        if (item) {
          s.collected.push(item);
          picked++;
          if (!prefixViable(s.level.task, s.collected)) ok = false;
        }
      }
    }
  }
  if (!ok) {
    unwalk(s, cells, picked);
    return null;
  }
  return { cells, picked, arrived: cells[cells.length - 1] === s.castle };
}

function unwalk(s: Search, cells: readonly number[], picked: number) {
  for (const i of cells) s.visited[i] = 0;
  s.collected.length -= picked;
}

const arrivedOk = (s: Search) => checkLevel(s.level, s.collected).ok && (!s.needGift || s.gifts > 0);

function lowerBound(s: Search, cur: number): number {
  const at = cellOf(s, cur);
  const dist = Math.abs(at.x - s.level.castle.x) + Math.abs(at.y - s.level.castle.y);
  const bound = Math.ceil(dist / Math.max(1, s.reach));
  return s.needGift && s.gifts === 0 ? Math.max(1, bound) : bound;
}

/** Продолжение главной ленты не длиннее limit карточек всего. */
function dfs(s: Search, cur: number, limit: number): boolean {
  if (--s.budget.left < 0) throw new Exhausted();
  if (s.main.length + lowerBound(s, cur) > limit) {
    s.cutByLimit = true;
    return false;
  }
  for (const card of CARDS) {
    if (card.kind === 'gift' && s.box.length === 0) continue;
    const w = walk(s, cur, card);
    if (!w) continue;
    s.main.push(card);
    if (card.kind === 'gift') s.gifts++;
    let found = false;
    if (w.arrived) found = arrivedOk(s);
    else found = dfs(s, w.cells[w.cells.length - 1], limit);
    if (found) return true;
    if (card.kind === 'gift') s.gifts--;
    s.main.pop();
    unwalk(s, w.cells, w.picked);
  }
  return false;
}

type Outcome = { kind: 'found'; main: Block[] } | { kind: 'none' } | { kind: 'exhausted' };

/**
 * Главная лента наименьшей длины (не больше maxMain) для коробки box, начинающаяся с prefix.
 * withGifts — можно класть 🎁; needGift — решение должно использовать коробку. fixed — лента закрыта.
 */
function searchMain(
  level: Level,
  box: readonly Dir[],
  prefix: readonly Block[],
  opts: { withGifts: boolean; needGift: boolean; fixed: boolean; maxMain: number },
  budget: { left: number },
): Outcome {
  const size = level.cols * level.rows;
  const s: Search = {
    level,
    cols: level.cols,
    castle: level.castle.y * level.cols + level.castle.x,
    blocked: new Uint8Array(size),
    items: new Array<Item | undefined>(size),
    visited: new Uint8Array(size),
    collected: [],
    box: opts.withGifts ? box : [],
    reach: 0,
    needGift: opts.needGift,
    main: [...prefix],
    gifts: prefix.filter((b) => b.kind === 'gift').length,
    budget,
    cutByLimit: false,
  };
  if (opts.withGifts) {
    const end = box.reduce((c, d) => move(c, d), { x: 0, y: 0 });
    s.reach = Math.abs(end.x) + Math.abs(end.y);
  }
  for (const o of level.obstacles) s.blocked[o.y * level.cols + o.x] = 1;
  for (const it of level.items) s.items[it.at.y * level.cols + it.at.x] = it;
  let cur = level.start.y * level.cols + level.start.x;
  s.visited[cur] = 1;
  // Выложенные карточки: пустой 🎁 не делает шагов, остальные должны пройти целиком.
  for (let k = 0; k < prefix.length; k++) {
    const b = prefix[k];
    if (b.kind === 'gift' && box.length === 0) continue;
    if (b.kind === 'gift' && !opts.withGifts) return { kind: 'none' };
    const w = walk({ ...s, box }, cur, b);
    if (!w) return { kind: 'none' };
    cur = w.cells[w.cells.length - 1];
    if (w.arrived) {
      const rest = prefix.slice(k + 1).some((x) => x.kind !== 'gift' || box.length > 0);
      return !rest && arrivedOk(s) ? { kind: 'found', main: [...prefix] } : { kind: 'none' };
    }
  }
  if (opts.fixed || prefix.length >= opts.maxMain) return { kind: 'none' };
  try {
    for (let limit = prefix.length + Math.max(1, lowerBound(s, cur)); limit <= opts.maxMain; limit++) {
      s.cutByLimit = false;
      if (dfs(s, cur, limit)) return { kind: 'found', main: [...s.main] };
      if (!s.cutByLimit) return { kind: 'none' };
    }
  } catch (e) {
    if (e instanceof Exhausted) return { kind: 'exhausted' };
    throw e;
  }
  return { kind: 'none' };
}

/** Коробки, которые продолжают уже выложенную: закрытая — только она; иначе все узоры до size стрелок. */
function boxesFrom(level: Level, prefix: readonly Dir[]): Dir[][] {
  const box = level.box;
  if (!box) return [];
  if (box.fixed) return [[...box.fixed]];
  const out: Dir[][] = [];
  const grow = (b: Dir[]) => {
    if (!boxSelfAvoiding(b)) return;
    if (b.length > 0) out.push(b);
    if (b.length < box.size) for (const d of ALL_DIRS) grow([...b, d]);
  };
  grow([...prefix]);
  return out.sort((a, b) => a.length - b.length);
}

export type GiftSearch = { kind: 'found'; plan: GiftPlan } | { kind: 'none' } | { kind: 'exhausted' };

/**
 * Программа из наименьшего числа карточек, продолжающая выложенное (state). Решение без 🎁 допустимо
 * (коробка тогда не в счёт); при равной цене берётся решение с коробкой — уровень учит ею пользоваться.
 */
/** Что выложено на старте уровня: закрытые ленты. */
export const giftStart = (level: Level): GiftState => ({ blocks: mainBlocks(level.box?.main ?? []), box: level.box?.fixed ?? [] });

export function searchGift(level: Level, state: GiftState = giftStart(level), limit = NODE_BUDGET): GiftSearch {
  const budget = { left: limit };
  const fixedMain = !!level.box?.main;
  let best: GiftPlan | null = null;
  let bestCost = Infinity;
  let exhausted = false;
  const take = (r: Outcome, box: readonly Dir[]): void => {
    if (r.kind === 'exhausted') exhausted = true;
    if (r.kind !== 'found') return;
    const cost = giftCost(r.main, box);
    const better = cost < bestCost || (cost === bestCost && best !== null && !usesGift(best.main) && usesGift(r.main));
    if (better) {
      best = { main: r.main, box: [...box] };
      bestCost = cost;
    }
  };
  // Без коробки: только стрелки (выложенные 🎁 тогда пустые — коробка пуста).
  const plainOk = !usesGift(state.blocks) || state.box.length === 0;
  if (plainOk) {
    take(searchMain(level, [], state.blocks, { withGifts: false, needGift: false, fixed: fixedMain, maxMain: MAX_MAIN }, budget), []);
  }
  for (const box of boxesFrom(level, state.box)) {
    if (budget.left <= 0) {
      exhausted = true;
      break;
    }
    // Строго дешевле лучшего (или столько же, если лучшее — без коробки).
    const room = (best && usesGift((best as GiftPlan).main) ? bestCost - 1 : bestCost) - box.length;
    const maxMain = Math.min(MAX_MAIN, room);
    if (maxMain < 1) continue;
    take(searchMain(level, box, state.blocks, { withGifts: true, needGift: true, fixed: fixedMain, maxMain }, budget), box);
  }
  if (best) return { kind: 'found', plan: best };
  return exhausted ? { kind: 'exhausted' } : { kind: 'none' };
}

/** Программа из наименьшего числа карточек или null (решения нет или перебор не уложился в предел). */
export function solveGift(level: Level, state?: GiftState, limit = NODE_BUDGET): GiftPlan | null {
  const r = searchGift(level, state, limit);
  return r.kind === 'found' ? r.plan : null;
}

/** Наименьшее число карточек (3 звезды) или null. */
export function fewestGiftCards(level: Level): number | null {
  const plan = solveGift(level);
  return plan && giftCost(plan.main, plan.box);
}

/**
 * Подсказка 💡 «волшебной коробки»: следующая карточка (в какую ленту и какая — стрелка или 🎁), ⟲ в ленте where
 * (выложенное уже не довести до решения) или «готово». Коробка наполняется раньше главной ленты.
 */
export type GiftHint = { kind: 'card'; where: BoxTarget; card: Dir | 'gift' } | { kind: 'undo'; where: BoxTarget } | { kind: 'done' };

export function hintGift(level: Level, state: GiftState): GiftHint {
  const r = searchGift(level, state);
  if (r.kind === 'found') {
    // Коробка не пригодилась (решение — одними стрелками), а без её неверных стрелок вышло бы дешевле: ⟲ в коробке.
    if (!usesGift(r.plan.main) && state.box.length > 0 && !level.box?.fixed) {
      const cost = giftCost(r.plan.main, r.plan.box);
      for (let j = 1; j <= state.box.length; j++) {
        const fixed = solveGift(level, { blocks: state.blocks, box: state.box.slice(0, state.box.length - j) });
        if (fixed && giftCost(fixed.main, fixed.box) < cost) return { kind: 'undo', where: 'box' };
      }
    }
    return nextCard(state, r.plan);
  }
  if (r.kind === 'exhausted') {
    // Перебор не уложился в предел: продолжаем дорожку стрелками обычного солвера (это не тупик).
    const dirs = expand(state.blocks, state.box);
    const sol = !level.box?.main && validLength(level, dirs) === dirs.length ? solve(level, dirs) : null;
    if (sol && sol.length > dirs.length) return { kind: 'card', where: 'main', card: sol[dirs.length] };
  }
  // Тупик: снимаем как можно меньше карточек; из равных — то, после чего решение дешевле.
  const fromMain = level.box?.main ? 0 : state.blocks.length;
  const fromBox = level.box?.fixed ? 0 : state.box.length;
  for (let n = 1; n <= fromMain + fromBox; n++) {
    let pick: { where: BoxTarget; cost: number } | null = null;
    for (let j = Math.min(n, fromBox); j >= 0; j--) {
      const i = n - j;
      if (i > fromMain) break;
      const plan = solveGift(level, { blocks: state.blocks.slice(0, state.blocks.length - i), box: state.box.slice(0, state.box.length - j) });
      if (!plan) continue;
      const cost = giftCost(plan.main, plan.box);
      if (!pick || cost < pick.cost) pick = { where: j > 0 ? 'box' : 'main', cost };
    }
    if (pick) return { kind: 'undo', where: pick.where };
  }
  return { kind: 'done' };
}

function nextCard(state: GiftState, plan: GiftPlan): GiftHint {
  if (usesGift(plan.main) && plan.box.length > state.box.length) {
    return { kind: 'card', where: 'box', card: plan.box[state.box.length] };
  }
  if (plan.main.length > state.blocks.length) {
    const b = plan.main[state.blocks.length];
    return { kind: 'card', where: 'main', card: b.kind === 'dir' ? b.dir : 'gift' };
  }
  return { kind: 'done' };
}
