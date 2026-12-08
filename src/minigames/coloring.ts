import { PAGE_IDS, pageById, type PageId } from './coloringPages';

/**
 * «Раскраска» (§7.1): свободное творчество без верных и неверных ответов.
 * Раскраска картинки — индекс цвета палитры на каждую область; 0 — белый (ластик и «не закрашено»).
 */

export const PALETTE = [
  '#ffffff',
  '#f87171',
  '#fb923c',
  '#fde047',
  '#86efac',
  '#16a34a',
  '#7dd3fc',
  '#3b82f6',
  '#a78bfa',
  '#f9a8d4',
  '#a16207',
] as const;
export const ERASER = 0;

/** Последняя раскраска каждой картинки — в сохранении (SaveData.coloring). */
export type Coloring = Partial<Record<PageId, number[]>>;

export const blank = (page: PageId): number[] => pageById(page).regions.map(() => ERASER);

/** Сохранённая раскраска или чистая картинка. */
export const colorsOf = (gallery: Coloring | undefined, page: PageId): number[] => gallery?.[page] ?? blank(page);

/** Залить область цветом; та же заливка возвращает тот же массив (нечего сохранять). */
export function paint(colors: readonly number[], region: number, color: number): number[] {
  if (colors[region] === color || region < 0 || region >= colors.length) return colors as number[];
  const next = [...colors];
  next[region] = color;
  return next;
}

export const isBlank = (colors: readonly number[]): boolean => colors.every((c) => c === ERASER);

/** Галерея с новой раскраской картинки; чистая картинка из галереи убирается, пустая галерея — undefined. */
export function withPage(gallery: Coloring | undefined, page: PageId, colors: readonly number[]): Coloring | undefined {
  const { [page]: _old, ...rest } = gallery ?? {};
  const next: Coloring = isBlank(colors) ? rest : { ...rest, [page]: [...colors] };
  return Object.keys(next).length > 0 ? next : undefined;
}

const isColor = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < PALETTE.length;

/**
 * Раскраски из сохранения: неизвестная картинка, массив не той длины (картинку перерисовали) или неверный цвет
 * отбрасывают только эту картинку. Пусто — undefined (поле в сохранение не пишется).
 */
export function sanitizeColoring(raw: unknown): Coloring | undefined {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return undefined;
  const out: Coloring = {};
  for (const id of PAGE_IDS) {
    const colors = (raw as Record<string, unknown>)[id];
    if (Array.isArray(colors) && colors.length === pageById(id).regions.length && colors.every(isColor)) out[id] = [...colors];
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

export const COLORING_HINT = 'Раскрась картинку как хочется: выбери цвет и нажми на часть картинки. Галочка — готово.';
