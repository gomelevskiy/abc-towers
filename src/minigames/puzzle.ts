import { shuffle, type Rand } from './rng';

/** Пазл (§7.1): картинка замка района, разрезанная CSS-ом на кусочки. */

export interface PuzzleSize {
  cols: number;
  rows: number;
}

/** 2×2 → 3×2 → 3×3 → 4×3; дальше повторяется 4×3. */
export const PUZZLE_SIZES: readonly PuzzleSize[] = [
  { cols: 2, rows: 2 },
  { cols: 3, rows: 2 },
  { cols: 3, rows: 3 },
  { cols: 4, rows: 3 },
];

export const puzzleSizeOf = (n: number): PuzzleSize => PUZZLE_SIZES[Math.min(n, PUZZLE_SIZES.length - 1)];

export const PUZZLE_HINT = 'Собери картинку замка.';

/** Районы, чьи замки идут в пазл: все, у каждого свой фон. */
export const PUZZLE_DISTRICTS: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
export const DISTRICTS = PUZZLE_DISTRICTS.length;

/** Замок раунда: по кругу по PUZZLE_DISTRICTS, начиная со start-го (1…DISTRICTS); возвращает номер района. */
export const castleOf = (start: number, round: number): number => PUZZLE_DISTRICTS[(start - 1 + round) % DISTRICTS];

/** Сколько раз пробовать перемешать, прежде чем взять запасной порядок. */
const ATTEMPTS = 100;

/**
 * Порядок кусочков в лотке — беспорядок: ни один кусочек не на своём месте (иначе лоток почти собран).
 * Если за ATTEMPTS попыток не вышло (например, rng постоянный) — циклический сдвиг на один.
 */
export function trayOrder(n: number, rand: Rand): number[] {
  const solved = Array.from({ length: n }, (_, i) => i);
  if (n < 2) return solved;
  for (let i = 0; i < ATTEMPTS; i++) {
    const order = shuffle(solved, rand);
    if (order.every((p, j) => p !== j)) return order;
  }
  return solved.map((i) => (i + 1) % n);
}

/** Часть картинки в долях: x, y — левый верхний угол, w, h — ширина и высота. */
export interface Crop {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const FULL: Crop = { x: 0, y: 0, w: 1, h: 1 };

/**
 * Замок на фонах районов — сверху посередине, внизу ровная трава или облака: такие кусочки не отличить.
 * Пазл берёт окно вокруг замка; доли по ширине и высоте равны, пропорции картинки сохраняются.
 */
export const CASTLE_CROP: Crop = { x: 0.22, y: 0, w: 0.56, h: 0.56 };

const round1 = (v: number) => Math.round(v * 1000) / 10;

/** Позиция фона в процентах: offset — сдвиг кусочка в его размерах, scaled — размер картинки в них же. */
function pct(offset: number, scaled: number): number {
  return scaled > 1 ? round1(offset / (scaled - 1)) : 0;
}

/** Кусочек piece (по строкам слева направо) окна crop: фон, увеличенный под cols×rows и сдвинутый в проценты. */
export function pieceStyle(
  piece: number,
  cols: number,
  rows: number,
  crop: Crop = FULL,
): { backgroundSize: string; backgroundPosition: string } {
  const col = piece % cols;
  const row = Math.floor(piece / cols);
  const sx = cols / crop.w;
  const sy = rows / crop.h;
  return {
    backgroundSize: `${round1(sx)}% ${round1(sy)}%`,
    backgroundPosition: `${pct(crop.x * sx + col, sx)}% ${pct(crop.y * sy + row, sy)}%`,
  };
}

export interface PuzzleState {
  placed: boolean[];
}

export const newPuzzle = (n: number): PuzzleState => ({ placed: Array.from({ length: n }, () => false) });

/** Кусочек защёлкивается только в свою клетку; неверная клетка — state без изменений. */
export function place(state: PuzzleState, piece: number, cell: number): { state: PuzzleState; ok: boolean } {
  if (piece !== cell || state.placed[piece]) return { state, ok: false };
  return { state: { placed: state.placed.map((p, i) => p || i === piece) }, ok: true };
}

export const puzzleDone = (state: PuzzleState): boolean => state.placed.every(Boolean);
