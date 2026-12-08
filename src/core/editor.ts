import type { Dir, Level, MainCard } from './types';
import { canStep, isComplete } from './path';
import { move } from './grid';
import { expand, MAX_COUNT, MAX_PATTERN, REPEAT_TIMES, type Block } from './program';
import { replaceAt, validLength } from './fix';
import { hasCard } from './deck';

/** Состояние набора программы на экране уровня — без React, чтобы проверять тестами. */
export interface EditorState {
  blocks: Block[];
  /** Последний блок — открытая рамка 🔁: стрелки идут в узор, ждём ×N. */
  open: boolean;
  /** «Почини дорожку»: выбранная стрелка ленты (индекс шага). */
  selected: number | null;
  /** Сколько правок сделано — замены и дописанные стрелки (⟲ не в счёт), для звёзд «почини дорожку» (§4.3). */
  edits: number;
  /** «Шагомер» (§4.10): стрелка нажата, ждём число — открыта панель чисел, в ленте пунктирная «→ ?». */
  pending: Dir | null;
  /** «Волшебная коробка» (§4.11): стрелки коробки (карточка 🎁 выполняет их). */
  box: Dir[];
  /** «Волшебная коробка»: куда идут стрелки пульта — в главную ленту или в коробку. */
  target: BoxTarget;
}

/** Лента, в которую идут стрелки на уровне с коробкой. */
export type BoxTarget = 'main' | 'box';

/** Сколько карточек помещается в главную ленту на уровне с коробкой: 🎁 с пустой коробкой не делает шагов. */
export const MAX_MAIN = 12;

export type EditAction =
  | { type: 'dir'; dir: Dir }
  | { type: 'undo' }
  | { type: 'clear' }
  | { type: 'repeat' }
  | { type: 'times'; times: number }
  | { type: 'select'; index: number }
  /** «Шагомер»: бусина-число 1–5 — кладёт карточку «выбранная стрелка × n шагов». */
  | { type: 'count'; n: number }
  /** «Волшебная коробка»: карточка 🎁 в главную ленту. */
  | { type: 'gift' }
  /** «Волшебная коробка»: выбрать ленту, куда пойдут стрелки (нажатие на ленту или коробку). */
  | { type: 'target'; where: BoxTarget };

/** bump — действие отклонено или дорожка обрезана: UI играет «бум» и трясёт кнопку. */
export interface EditResult {
  state: EditorState;
  bump: boolean;
}

const asBlocks = (dirs: readonly Dir[]): Block[] => dirs.map((dir) => ({ kind: 'dir', dir }));

/** Карточки главной ленты, заданные уровнем (§4.11), — блоки программы. */
export const mainBlocks = (cards: readonly MainCard[]): Block[] =>
  cards.map((c): Block => (c === 'gift' ? { kind: 'gift' } : { kind: 'dir', dir: c }));

export function initEditor(level: Level): EditorState {
  const box = level.box;
  const blocks = box?.main ? mainBlocks(box.main) : asBlocks(level.preset ?? []);
  return {
    blocks,
    open: false,
    selected: null,
    edits: 0,
    pending: null,
    box: [...(box?.fixed ?? [])],
    target: box?.main ? 'box' : 'main',
  };
}

export function editorDirs(s: EditorState): Dir[] {
  return expand(s.blocks, s.box);
}

/** Стрелки коробки сами по себе не наступают на свою клетку (→ ← никогда не пройти). */
export function boxSelfAvoiding(box: readonly Dir[]): boolean {
  let at = { x: 0, y: 0 };
  const seen = new Set(['0,0']);
  for (const d of box) {
    at = move(at, d);
    const k = `${at.x},${at.y}`;
    if (seen.has(k)) return false;
    seen.add(k);
  }
  return true;
}

const reject = (state: EditorState): EditResult => ({ state, bump: true });
const accept = (state: EditorState): EditResult => ({ state, bump: false });

/**
 * Стрелка в коробку (§4.11) принимается, пока есть слот и узор сам себя не пересекает, — даже если дорожка
 * с ней упрётся: недособранная коробка часто ведёт в стену, а готовая верна. Последствие видно на прогоне.
 */
function addToBox(level: Level, s: EditorState, d: Dir): EditResult {
  const box = level.box!;
  if (box.fixed || s.box.length >= box.size) return reject(s);
  const next = [...s.box, d];
  if (!boxSelfAvoiding(next)) return reject(s);
  return accept({ ...s, box: next, edits: s.edits + 1 });
}

/** 🎁 — в главную ленту, пока дорожка цела и не дошла до замка; дальше подарок может и упереться (видно на прогоне). */
function addGift(level: Level, s: EditorState): EditResult {
  if (!level.box || level.box.main || s.blocks.length >= MAX_MAIN) return reject(s);
  const dirs = editorDirs(s);
  if (validLength(level, dirs) < dirs.length || isComplete(level, dirs)) return reject(s);
  return accept({ ...s, blocks: [...s.blocks, { kind: 'gift' }], target: 'main', edits: s.edits + 1 });
}

function addDir(level: Level, s: EditorState, d: Dir): EditResult {
  if (level.box) {
    if (s.target === 'box') return addToBox(level, s, d);
    if (level.box.main || s.blocks.length >= MAX_MAIN) return reject(s);
  }
  const dirs = editorDirs(s);
  if (s.selected !== null) {
    if (dirs[s.selected] === d) return accept({ ...s, selected: null });
    const { dirs: next, cut } = replaceAt(level, dirs, s.selected, d);
    return { state: { ...s, blocks: asBlocks(next), selected: null, edits: s.edits + 1 }, bump: cut };
  }
  if (validLength(level, dirs) < dirs.length || !canStep(level, dirs, d)) return reject(s);
  // «Шагомер» (§4.10): стрелка только открывает панель чисел; вторая стрелка до числа не принимается.
  if (level.stepCounts) return s.pending ? reject(s) : accept({ ...s, pending: d });
  // «Корзинка карточек» (§4.8): стрелку можно положить, только пока её карточка в корзинке.
  if (level.deck && !hasCard(level.deck, s.blocks, d)) return reject(s);
  if (s.open) {
    const last = s.blocks[s.blocks.length - 1];
    if (last.kind !== 'repeat' || last.pattern.length >= MAX_PATTERN) return reject(s);
    const frame: Block = { ...last, pattern: [...last.pattern, d] };
    return accept({ ...s, blocks: [...s.blocks.slice(0, -1), frame], edits: s.edits + 1 });
  }
  return accept({ ...s, blocks: [...s.blocks, { kind: 'dir', dir: d }], edits: s.edits + 1 });
}

/**
 * «Шагомер»: карточка «pending × n» ложится при любом n от 1 до 5 — даже если шагов больше, чем клеток.
 * Перебор ребёнок видит на прогоне (герой упирается или проходит мимо замка, §4.10), а не по тряске бусины:
 * иначе счёт превращается в подбор «жми 5, трясётся — меньше».
 */
function addCount(level: Level, s: EditorState, n: number): EditResult {
  if (!level.stepCounts || !s.pending || !Number.isInteger(n) || n < 1 || n > MAX_COUNT) return reject(s);
  return accept({ ...s, blocks: [...s.blocks, { kind: 'dir', dir: s.pending, n }], pending: null, edits: s.edits + 1 });
}

function undo(level: Level, s: EditorState): EditResult {
  // Открытая панель чисел: ⟲ отменяет выбранную стрелку, лента не меняется.
  if (s.pending) return accept({ ...s, pending: null });
  // «Волшебная коробка»: ⟲ снимает последнюю карточку выбранной ленты; закрытую ленту не трогает.
  if (level.box) {
    if (s.target === 'box' && s.box.length > 0) return level.box.fixed ? reject(s) : accept({ ...s, box: s.box.slice(0, -1) });
    // Коробка пуста — ⟲ снимает последнюю карточку ленты и выбирает ленту; и она пуста или закрыта — отказ.
    if (level.box.main || s.blocks.length === 0) return reject(s);
    return accept({ ...s, blocks: s.blocks.slice(0, -1), target: 'main' });
  }
  const last = s.blocks[s.blocks.length - 1];
  if (!last) return accept(s);
  const rest = s.blocks.slice(0, -1);
  if (s.open && last.kind === 'repeat' && last.pattern.length > 0) {
    return accept({ ...s, blocks: [...rest, { ...last, pattern: last.pattern.slice(0, -1) }], selected: null });
  }
  // Пустая рамка закрывается; закрытая рамка 🔁 убирается целиком; обычная стрелка — одна.
  // ⟲ правкой не считается: звёзды «почини дорожку» — за замены и дописанные стрелки.
  return accept({ ...s, blocks: rest, open: false, selected: null });
}

/**
 * Первый шаг, на котором узор ×N упирается: дорожка до него и сторона, куда пони не пустило.
 * dirs — дорожка вместе с первым проходом узора; повторы идут дальше (k = 1…times−1). null — всё проходит.
 */
export function firstBlockedRepeatStep(
  level: Level,
  dirs: readonly Dir[],
  pattern: readonly Dir[],
  times: number,
): { path: Dir[]; dir: Dir } | null {
  const path = [...dirs];
  for (let k = 1; k < times; k++) {
    for (const d of pattern) {
      if (!canStep(level, path, d)) return { path, dir: d };
      path.push(d);
    }
  }
  return null;
}

function closeRepeat(level: Level, s: EditorState, times: number): EditResult {
  const last = s.blocks[s.blocks.length - 1];
  if (!(REPEAT_TIMES as readonly number[]).includes(times)) return reject(s);
  if (!s.open || !last || last.kind !== 'repeat' || last.pattern.length === 0) return reject(s);
  if (firstBlockedRepeatStep(level, editorDirs(s), last.pattern, times)) return reject(s);
  const frame: Block = { ...last, times };
  return accept({ ...s, blocks: [...s.blocks.slice(0, -1), frame], open: false });
}

export function edit(level: Level, s: EditorState, a: EditAction): EditResult {
  switch (a.type) {
    case 'dir':
      return addDir(level, s, a.dir);
    case 'undo':
      return undo(level, s);
    case 'clear':
      // На «почини дорожку» корзинка возвращает исходную дорожку, а не пустую; закрытые ленты коробки остаются.
      return accept(initEditor(level));
    case 'gift':
      return addGift(level, s);
    case 'target': {
      const box = level.box;
      const locked = !box || (a.where === 'box' ? !!box.fixed : !!box.main);
      return locked ? reject(s) : accept({ ...s, target: a.where });
    }
    case 'repeat': {
      // На «почини дорожку» 🔁 нет; рамку нельзя открыть поверх выбранной стрелки и после замка.
      // С колодой 🔁 — карточка (§4.8): рамка открывается, только пока карточка 🔁 в корзинке.
      const allowed = level.deck ? hasCard(level.deck, s.blocks, 'repeat') : !!level.allowRepeat;
      if (!allowed || level.preset || s.open || s.selected !== null) return reject(s);
      if (isComplete(level, editorDirs(s))) return reject(s);
      return accept({ ...s, blocks: [...s.blocks, { kind: 'repeat', pattern: [], times: 1 }], open: true });
    }
    case 'times':
      return closeRepeat(level, s, a.times);
    case 'count':
      return addCount(level, s, a.n);
    case 'select': {
      const dirs = editorDirs(s);
      if (!level.preset || s.open || a.index >= dirs.length || a.index > validLength(level, dirs)) return reject(s);
      return accept({ ...s, selected: s.selected === a.index ? null : a.index });
    }
  }
}
