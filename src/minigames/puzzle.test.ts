import { describe, expect, it } from 'vitest';
import { mulberry32 } from './rng';
import { CASTLE_CROP, DISTRICTS, PUZZLE_DISTRICTS, PUZZLE_HINT, castleOf, newPuzzle, pieceStyle, place, puzzleDone, puzzleSizeOf, trayOrder } from './puzzle';

describe('puzzle sizes', () => {
  it('2×2 → 3×2 → 3×3 → 4×3, then 4×3 again', () => {
    expect([0, 1, 2, 3, 9].map((n) => puzzleSizeOf(n)).map((s) => `${s.cols}x${s.rows}`)).toEqual(['2x2', '3x2', '3x3', '4x3', '4x3']);
  });
  it('castles go round all 13 districts', () => {
    expect([0, 1, 2, 3, 4, 5].map((r) => castleOf(9, r))).toEqual([9, 10, 11, 12, 13, 1]);
    expect(DISTRICTS).toBe(13);
    expect(PUZZLE_DISTRICTS).toContain(11);
  });
  it('has a parent hint', () => expect(PUZZLE_HINT).toBe('Собери картинку замка.'));
});

describe('trayOrder', () => {
  const isDerangement = (order: number[]) => order.every((p, i) => p !== i);
  it('is a permutation with no piece in its own place (2×2, 3×2, 3×3, 4×3)', () => {
    for (const n of [4, 6, 9, 12]) {
      for (let seed = 1; seed <= 200; seed++) {
        const order = trayOrder(n, mulberry32(seed));
        expect([...order].sort((a, b) => a - b)).toEqual(Array.from({ length: n }, (_, i) => i));
        expect(isDerangement(order)).toBe(true);
      }
    }
  });
  it('does not hang on a constant rng: falls back to a cyclic shift', () => {
    for (const n of [4, 6, 9, 12]) {
      for (const c of [0, 0.5, 0.999]) {
        const order = trayOrder(n, () => c);
        expect(isDerangement(order)).toBe(true);
        expect(new Set(order).size).toBe(n);
      }
    }
  });
});

describe('pieceStyle', () => {
  it('cuts the picture by percentages', () => {
    expect(pieceStyle(0, 3, 3)).toEqual({ backgroundSize: '300% 300%', backgroundPosition: '0% 0%' });
    expect(pieceStyle(4, 3, 3)).toEqual({ backgroundSize: '300% 300%', backgroundPosition: '50% 50%' });
    expect(pieceStyle(5, 3, 2)).toEqual({ backgroundSize: '300% 200%', backgroundPosition: '100% 100%' });
    expect(pieceStyle(1, 2, 2)).toEqual({ backgroundSize: '200% 200%', backgroundPosition: '100% 0%' });
  });
  it('cuts a window around the castle', () => {
    const crop = { x: 0.25, y: 0, w: 0.5, h: 0.5 };
    // Картинка вдвое больше окна: 2×2 → фон 400%, окно начинается с четверти ширины.
    expect(pieceStyle(0, 2, 2, crop)).toEqual({ backgroundSize: '400% 400%', backgroundPosition: '33.3% 0%' });
    expect(pieceStyle(3, 2, 2, crop)).toEqual({ backgroundSize: '400% 400%', backgroundPosition: '66.7% 33.3%' });
    // Образец целиком (1×1) — окно по центру по горизонтали.
    expect(pieceStyle(0, 1, 1, CASTLE_CROP).backgroundPosition).toBe('50% 0%');
  });
});

describe('place', () => {
  it('snaps a piece only into its own cell, once', () => {
    let s = newPuzzle(4);
    let r = place(s, 2, 1);
    expect(r.ok).toBe(false);
    expect(r.state).toBe(s);
    r = place(s, 2, 2);
    expect(r.ok).toBe(true);
    s = r.state;
    expect(s.placed).toEqual([false, false, true, false]);
    expect(place(s, 2, 2).ok).toBe(false);
  });
  it('done when every piece is placed', () => {
    let s = newPuzzle(4);
    for (const i of [3, 0, 2, 1]) s = place(s, i, i).state;
    expect(puzzleDone(s)).toBe(true);
    expect(puzzleDone(newPuzzle(4))).toBe(false);
  });
});
