import { describe, expect, it } from 'vitest';
import { ERASER, PALETTE, blank, colorsOf, isBlank, paint, sanitizeColoring, withPage } from './coloring';
import { PAGES, PAGE_IDS, pageName } from './coloringPages';
import { arcBand, circle, ellipse, poly, rect } from './coloringShapes';

describe('картинки-раскраски', () => {
  it('56 картинок, у каждой фон и не меньше 6 крупных областей', () => {
    expect(PAGES).toHaveLength(56);
    expect(PAGES.map((p) => p.id)).toEqual([...PAGE_IDS]);
    expect(new Set(PAGE_IDS).size).toBe(PAGES.length);
    expect(new Set(PAGE_IDS.map(pageName)).size).toBe(PAGES.length);
    expect(PAGE_IDS.every((id) => !!pageName(id))).toBe(true);
    for (const page of PAGES) {
      expect(page.regions.length, page.id).toBeGreaterThanOrEqual(6);
      for (const d of page.regions) {
        expect(d.match(/[MZ]/g), page.id).toEqual(['M', 'Z']);
      }
      for (const d of [...page.regions, ...page.details.map((x) => x.d)]) {
        expect(d, page.id).toMatch(/^M/);
        expect(d, page.id).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
  });

  it('фигуры собираются в замкнутые пути', () => {
    for (const d of [circle(10, 10, 5), ellipse(10, 10, 5, 3), rect(0, 0, 10, 10, 3), rect(0, 0, 10, 10), poly(0, 0, 5, 5, 0, 5), arcBand(50, 50, 40, 20)]) {
      expect(d.trim().endsWith('Z')).toBe(true);
    }
    expect(poly(1, 2, 3, 4, 5, 6)).toBe('M1 2 L3 4 L5 6 Z');
  });

  it('палитра: белый ластик и 10 цветов', () => {
    expect(PALETTE[ERASER]).toBe('#ffffff');
    expect(PALETTE.length).toBe(11);
    expect(new Set(PALETTE).size).toBe(PALETTE.length);
  });
});

describe('формат сохранения', () => {
  // Раскраска хранится как номер цвета на каждую область. Менять число/порядок областей картинки или палитру —
  // только вместе с новым id картинки: иначе сохранённые раскраски перекрасятся или отбросятся.
  it('число областей каждой картинки и палитра не меняются', () => {
    expect(Object.fromEntries(PAGES.slice(0, 16).map((p) => [p.id, p.regions.length]))).toEqual({
      castle: 15,
      unicorn: 16,
      dragon: 15,
      rainbow: 11,
      house: 12,
      flower: 14,
      gift: 15,
      balloon: 8,
      rocket: 14,
      butterfly: 13,
      fish: 13,
      owl: 15,
      sailboat: 13,
      kite: 12,
      snail: 12,
      snowman: 16,
    });
    expect(PALETTE).toEqual(['#ffffff', '#f87171', '#fb923c', '#fde047', '#86efac', '#16a34a', '#7dd3fc', '#3b82f6', '#a78bfa', '#f9a8d4', '#a16207']);
  });
});

describe('заливка', () => {
  it('чистая картинка — все области белые', () => {
    const colors = blank('castle');
    expect(colors.length).toBe(PAGES[0].regions.length);
    expect(isBlank(colors)).toBe(true);
  });

  it('заливка меняет одну область и не трогает исходный массив', () => {
    const colors = blank('flower');
    const next = paint(colors, 2, 3);
    expect(next[2]).toBe(3);
    expect(colors[2]).toBe(ERASER);
    expect(next.filter((c) => c !== ERASER).length).toBe(1);
    expect(isBlank(next)).toBe(false);
    // Ластик возвращает белый.
    expect(isBlank(paint(next, 2, ERASER))).toBe(true);
  });

  it('каждая область каждой страницы заливается отдельно', () => {
    for (const page of PAGE_IDS) {
      const colors = blank(page);
      colors.forEach((_, region) => {
        const next = paint(colors, region, 1);
        expect(next[region], page).toBe(1);
        expect(next.filter(Boolean), page).toHaveLength(1);
      });
    }
  });

  it('тот же цвет или чужая область — тот же массив', () => {
    const colors = paint(blank('gift'), 1, 4);
    expect(paint(colors, 1, 4)).toBe(colors);
    expect(paint(colors, 99, 4)).toBe(colors);
    expect(paint(colors, -1, 4)).toBe(colors);
  });

  it('продолжить: сохранённая раскраска или чистая', () => {
    const saved = paint(blank('house'), 0, 6);
    expect(colorsOf({ house: saved }, 'house')).toBe(saved);
    expect(colorsOf({ house: saved }, 'castle')).toEqual(blank('castle'));
    expect(colorsOf(undefined, 'castle')).toEqual(blank('castle'));
  });
});

describe('галерея', () => {
  it('готовая раскраска кладётся в галерею, другие картинки остаются', () => {
    const castle = paint(blank('castle'), 0, 2);
    const house = paint(blank('house'), 1, 5);
    const g = withPage({ castle }, 'house', house)!;
    expect(g).toEqual({ castle, house });
    expect(withPage(g, 'castle', paint(castle, 3, 7))!.castle![3]).toBe(7);
  });

  it('стёртая до белого картинка убирается, пустая галерея — undefined', () => {
    const castle = paint(blank('castle'), 0, 2);
    expect(withPage({ castle }, 'castle', blank('castle'))).toBeUndefined();
    expect(withPage(undefined, 'castle', blank('castle'))).toBeUndefined();
  });
});

describe('sanitizeColoring', () => {
  const good = paint(blank('rainbow'), 2, 1);

  it('верная раскраска проходит как есть', () => {
    const teapot = paint(blank('teapot'), 3, 5);
    expect(sanitizeColoring({ rainbow: good, teapot })).toEqual({ rainbow: good, teapot });
  });

  it('испорченная картинка отбрасывается поштучно', () => {
    const castle = blank('castle');
    expect(
      sanitizeColoring({
        rainbow: good,
        castle: [...castle, 0],
        house: blank('house').map(() => 99),
        flower: blank('flower').map(() => 1.5),
        gift: 'red',
        ufo: [0, 1],
      }),
    ).toEqual({ rainbow: good });
  });

  it('пусто или не объект — undefined', () => {
    for (const raw of [undefined, null, 'x', 3, [1, 2], {}, { castle: [1] }]) expect(sanitizeColoring(raw)).toBeUndefined();
  });
});
