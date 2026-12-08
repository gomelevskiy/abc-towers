import { describe, it, expect } from 'vitest';
import { LEVELS } from './index';
import { hint, solve } from '../../core/solver';
import { edit, editorDirs, initEditor, type EditAction, type EditorState } from '../../core/editor';
import { ALL_DIRS, inBounds, isObstacle, key, move, sameCell } from '../../core/grid';
import { pathCells } from '../../core/path';
import { isSolved, singleFixes, validLength, wrongArrow } from '../../core/fix';
import { compress, expand, presses, type Block } from '../../core/program';
import { finishOf, programOk, rightCard } from '../../core/quiz';
import { checkLevel, letterSequence } from '../../core/tasks';
import { collected, run } from '../../core/run';
import { countCards, minCards } from '../../core/deck';
import { cardsOf, fewestCards, hintCards, solveCards, walkLength } from '../../core/steps';
import { starsFor } from '../../core/stars';
import { fewestGiftCards, giftCost, giftStart, hintGift, solveGift } from '../../core/gift';
import { boxSelfAvoiding, mainBlocks } from '../../core/editor';
import {
  bestRulePrograms,
  editRules,
  fewestRules,
  hintMeadow,
  hintRules,
  initRules,
  meadowSolved,
  paintAt,
  rulePrograms,
  rulesCost,
  runRules,
  shortestMeadow,
  simulate,
  solveMeadow,
  type RuleEditor,
} from '../../core/meadow';
import { letterInfo } from '../alphabet';
import { CONTINUANTS, VOWELS, isDrawnOut, isSyllable } from '../syllables';
import { wordPicture } from '../words';
import { PICTURES } from '../../theme/pony/pictures';
import type { Dir, Level } from '../../core/types';

/** Все слоги уровня: из задания и с плашек на поле. */
function syllablesUsed(level: Level): string[] {
  const t = level.task;
  const fromTask = t.type === 'syllable' ? [t.syllable] : t.type === 'readWord' ? t.syllables : [];
  return [...fromTask, ...level.items.flatMap((i) => (i.kind === 'syllable' ? [i.syllable] : []))];
}

function lettersUsed(level: Level): string[] {
  const fromItems = level.items.flatMap((i) => (i.kind === 'letter' || i.kind === 'picture' ? [i.letter] : []));
  const t = level.task;
  const fromTask = t.type === 'deliverLetter' || t.type === 'firstSound' ? [t.letter] : [...(letterSequence(t) ?? '')];
  return [...fromItems, ...fromTask, ...syllablesUsed(level).flatMap((s) => [...s])];
}

/** Звук нельзя протянуть: взрывные К, Т обрываются, Ы не бывает в начале слова (§5). */
const NO_FIRST_SOUND = ['К', 'Т', 'Ы'];

/** Все правильные дорожки длины length (перебор с отсечением недопустимых шагов). */
function solutionsOfLength(level: Level, length: number): Dir[][] {
  const out: Dir[][] = [];
  const go = (path: Dir[]) => {
    if (validLength(level, path) !== path.length) return;
    if (path.length === length) {
      if (isSolved(level, path)) out.push(path);
      return;
    }
    for (const d of ['up', 'right', 'down', 'left'] as const) go([...path, d]);
  };
  go([]);
  return out;
}

describe('levels', () => {
  it('have unique ids', () => {
    expect(new Set(LEVELS.map((l) => l.id)).size).toBe(LEVELS.length);
  });

  it('are 7 per district, districts 1..13 in order', () => {
    expect(LEVELS).toHaveLength(91);
    for (let d = 1; d <= 13; d++) {
      expect(LEVELS.slice((d - 1) * 7, d * 7).every((l) => l.district === d)).toBe(true);
    }
  });

  describe('district 7: words from syllables (§4.6)', () => {
    const d7 = LEVELS.filter((l) => l.district === 7);
    const words = d7.map((l) => (l.task.type === 'readWord' ? l.task.syllables : []));

    it('reads a word from plates on every level', () => {
      for (const l of d7) expect(l.task.type, l.id).toBe('readWord');
    });

    it('words: НО-ТА, РУ-КА, МУ-ХА, ША-РЫ, МА-ЛИ-НА, МА-ШИ-НА, СО-РО-КА', () => {
      expect(words.map((w) => w.join('-'))).toEqual(['НО-ТА', 'РУ-КА', 'МУ-ХА', 'ША-РЫ', 'МА-ЛИ-НА', 'МА-ШИ-НА', 'СО-РО-КА']);
    });

    it('brings plosives К and Т into syllables', () => {
      expect(words.flat().some((s) => !isDrawnOut(s))).toBe(true);
    });

    it('has decoy plates on levels 4, 6 and 7', () => {
      const decoys = d7.map((l, i) => l.items.some((it) => it.kind === 'syllable' && !words[i].includes(it.syllable)));
      expect(decoys).toEqual([false, false, false, true, false, true, true]);
    });

    it('never repeats a board of district 6 (size, start, castle, obstacles)', () => {
      const board = (l: Level) =>
        [l.cols, l.rows, key(l.start), key(l.castle), ...l.obstacles.map(key).sort()].join(' ');
      const d6 = new Set(LEVELS.filter((l) => l.district === 6).map(board));
      for (const l of d7) expect(d6.has(board(l)), l.id).toBe(false);
    });

    it('decoys lie on a shortest path to the castle that ignores the task (they really tempt)', () => {
      for (const l of d7) {
        const t = l.task;
        if (t.type !== 'readWord') continue;
        const decoys = l.items.filter((i) => i.kind === 'syllable' && !t.syllables.includes(i.syllable));
        if (decoys.length === 0) continue;
        const reach = { ...l, items: l.items.filter((i) => !decoys.includes(i)), task: { type: 'reach' as const } };
        const len = solve(reach)!.length;
        const via = (d: (typeof decoys)[number]) => {
          const toDecoy = { ...reach, castle: d.at };
          const fromDecoy = { ...reach, start: d.at };
          return solve(toDecoy)!.length + solve(fromDecoy)!.length;
        };
        expect(decoys.some((d) => via(d) === len), l.id).toBe(true);
      }
    });

    it('on the last level the right path is not the most direct one', () => {
      const l = d7[6];
      const direct = Math.abs(l.castle.x - l.start.x) + Math.abs(l.castle.y - l.start.y);
      expect(solve(l)!.length).toBeGreaterThan(direct);
    });
  });

  describe('district 8: guess meadow (§4.7)', () => {
    const d8 = LEVELS.filter((l) => l.district === 8);
    const by = (id: string) => d8.find((l) => l.id === id)!;
    const hasFrame = (p: readonly Block[]) => p.some((b) => b.kind === 'repeat' && b.times >= 2);
    const programsOf = (l: Level): Block[][] =>
      l.quiz?.kind === 'predict' ? [l.quiz.program] : l.quiz?.kind === 'chooseProgram' ? l.quiz.cards : [];

    it('alternates the two mechanics in order', () => {
      expect(d8.map((l) => l.quiz?.kind)).toEqual([
        'predict', 'predict', 'chooseProgram', 'predict', 'chooseProgram', 'predict', 'chooseProgram',
      ]);
    });

    it('is only about reading: task reach, no items, no keypad 🔁, no preset, no key', () => {
      for (const l of d8) {
        expect(l.task.type, l.id).toBe('reach');
        expect(l.items, l.id).toEqual([]);
        expect(l.allowRepeat, l.id).toBeFalsy();
        expect(l.preset, l.id).toBeUndefined();
        expect(l.locked, l.id).toBeFalsy();
      }
    });

    it('every program stays on the board, off trees and off its own trail', () => {
      for (const l of d8) for (const p of programsOf(l)) expect(programOk(l, p), `${l.id}: ${expand(p).join(' ')}`).toBe(true);
    });

    it('predict: the program ends exactly at `castle`, never at the start, in 2..10 steps', () => {
      for (const l of d8) {
        if (l.quiz?.kind !== 'predict') continue;
        const steps = expand(l.quiz.program).length;
        expect(finishOf(l, l.quiz.program), l.id).toEqual(l.castle);
        expect(sameCell(l.castle, l.start), l.id).toBe(false);
        expect(steps, l.id).toBeGreaterThanOrEqual(2);
        expect(steps, l.id).toBeLessThanOrEqual(10);
      }
    });

    it('chooseProgram: exactly one card reaches the castle, the others end elsewhere, all differ', () => {
      for (const l of d8) {
        if (l.quiz?.kind !== 'chooseProgram') continue;
        const cards = l.quiz.cards;
        expect(cards.length, l.id).toBeGreaterThanOrEqual(2);
        expect(cards.length, l.id).toBeLessThanOrEqual(3);
        const reach = cards.filter((c) => sameCell(finishOf(l, c), l.castle));
        expect(reach, l.id).toHaveLength(1);
        expect(rightCard(l), l.id).toBeGreaterThanOrEqual(0);
        expect(new Set(cards.map((c) => expand(c).join(' '))).size, l.id).toBe(cards.length);
      }
    });

    it('chooseProgram: the right card is not always first', () => {
      const right = d8.filter((l) => l.quiz?.kind === 'chooseProgram').map(rightCard);
      expect(new Set(right).size).toBeGreaterThanOrEqual(2);
      expect(right.some((i) => i > 0)).toBe(true);
    });

    it('d8-1: field 3×2, program → →', () => {
      const l = by('d8-1');
      expect([l.cols, l.rows]).toEqual([3, 2]);
      expect(l.quiz?.kind === 'predict' && expand(l.quiz.program)).toEqual(['right', 'right']);
    });

    it('d8-2: one turn → ↑ →', () => {
      const l = by('d8-2');
      expect(l.quiz?.kind === 'predict' && expand(l.quiz.program)).toEqual(['right', 'up', 'right']);
    });

    it('d8-3: two cards; d8-5 and d8-7: three', () => {
      const cards = (id: string) => programsOf(by(id)).length;
      expect([cards('d8-3'), cards('d8-5'), cards('d8-7')]).toEqual([2, 3, 3]);
    });

    it('d8-4: the program repeats with 🔁', () => {
      expect(programsOf(by('d8-4')).every(hasFrame)).toBe(true);
    });

    it('d8-5: each wrong card differs from the right one by a single arrow', () => {
      const l = by('d8-5');
      const cards = programsOf(l).map((p) => expand(p));
      const right = cards[rightCard(l)];
      for (const c of cards) {
        if (c === right) continue;
        expect(c).toHaveLength(right.length);
        expect(c.filter((d, i) => d !== right[i])).toHaveLength(1);
      }
    });

    it('d8-6: 5–6 arrows, a tree and free tempting cells next to the finish', () => {
      const l = by('d8-6');
      const steps = programsOf(l)[0].length;
      expect(steps).toBeGreaterThanOrEqual(5);
      expect(steps).toBeLessThanOrEqual(6);
      const around = ALL_DIRS.map((d) => move(l.castle, d)).filter((c) => inBounds(l, c));
      expect(around.some((c) => isObstacle(l, c))).toBe(true);
      expect(around.filter((c) => !isObstacle(l, c) && !sameCell(c, l.start)).length).toBeGreaterThanOrEqual(2);
    });

    it('d8-7: the right card is the one with 🔁', () => {
      const l = by('d8-7');
      const cards = programsOf(l);
      expect(hasFrame(cards[rightCard(l)])).toBe(true);
    });
  });

  describe('district 9: basket of cards (§4.8)', () => {
    const d9 = LEVELS.filter((l) => l.district === 9);
    const by = (id: string) => d9.find((l) => l.id === id)!;
    const hasArchOn = (l: Level) => l.items.some((i) => i.kind === 'arch');
    const mechanics = (l: Level) =>
      [l.deck && 'deck', l.task.type === 'collectInOrder' && `order${l.task.count}`, hasArchOn(l) && 'arch', l.deck?.includes('repeat') && '🔁']
        .filter(Boolean)
        .join('+');

    /** Все правильные дорожки до maxLen шагов (без самопересечений), что выкладываются колодой. */
    function solutions(level: Level, maxLen: number): Dir[][] {
      const out: Dir[][] = [];
      const cards = level.deck ? countCards(level.deck) : null;
      const go = (path: Dir[], at: { x: number; y: number }, seen: Set<string>) => {
        if (sameCell(at, level.castle)) {
          const ok = checkLevel(level, collected(run(level, path))).ok && (!cards || minCards(path, cards) !== null);
          if (ok) out.push([...path]);
          return;
        }
        if (path.length >= maxLen) return;
        for (const d of ALL_DIRS) {
          const n = move(at, d);
          if (!inBounds(level, n) || isObstacle(level, n) || seen.has(key(n))) continue;
          seen.add(key(n));
          go([...path, d], n, seen);
          seen.delete(key(n));
        }
      };
      go([], level.start, new Set([key(level.start)]));
      return out;
    }

    it('brings the mechanics in the order of §4.8', () => {
      expect(d9.map(mechanics)).toEqual(['deck', 'deck', 'order2', 'order3', 'arch', 'deck+arch', 'deck+order3+🔁']);
    });

    it('a deck: 2–9 cards, at most one 🔁, never with a preset, a quiz or the keypad 🔁', () => {
      for (const l of d9) {
        if (!l.deck) continue;
        expect(l.deck.length, l.id).toBeGreaterThanOrEqual(2);
        expect(l.deck.length, l.id).toBeLessThanOrEqual(9);
        expect(l.deck.filter((c) => c === 'repeat').length, l.id).toBeLessThanOrEqual(1);
        expect(l.preset, l.id).toBeUndefined();
        expect(l.quiz, l.id).toBeUndefined();
        expect(l.allowRepeat, l.id).toBeFalsy();
      }
    });

    it('with a deck every solution has the shortest length: any solution is 3 stars', () => {
      for (const l of d9) {
        if (!l.deck) continue;
        const shortest = solve(l)!.length;
        const all = solutions(l, shortest + 4);
        expect(all.length, l.id).toBeGreaterThan(0);
        for (const p of all) expect(p.length, `${l.id}: ${p.join(' ')}`).toBe(shortest);
      }
    });

    it('a deck has at most one spare card, and no solution uses it', () => {
      for (const l of d9) {
        if (!l.deck) continue;
        const shortest = solve(l)!.length;
        const used = solutions(l, shortest + 4).map((p) => minCards(p, countCards(l.deck!))!);
        const spare = l.deck.length - Math.min(...used);
        expect(spare, l.id).toBeLessThanOrEqual(1);
        expect(new Set(used).size, l.id).toBe(1);
      }
      expect(by('d9-1').deck!.length - minCards(solve(by('d9-1'))!, countCards(by('d9-1').deck!))!).toBe(0);
      expect(by('d9-2').deck!.length - minCards(solve(by('d9-2'))!, countCards(by('d9-2').deck!))!).toBe(0);
      expect(by('d9-6').deck!.length - minCards(solve(by('d9-6'))!, countCards(by('d9-6').deck!))!).toBe(1);
    });

    it('berries carry exactly the dots 1…count, one of each', () => {
      for (const l of d9) {
        if (l.task.type !== 'collectInOrder') continue;
        const dots = l.items.flatMap((i) => (i.kind === 'berry' ? [i.dots] : [])).sort();
        expect(dots, l.id).toEqual(Array.from({ length: l.task.count }, (_, i) => i + 1));
      }
    });

    it('an arch never stands on the start, the castle or an obstacle', () => {
      for (const l of LEVELS) {
        for (const a of l.items.filter((i) => i.kind === 'arch')) {
          expect(sameCell(a.at, l.start), l.id).toBe(false);
          expect(sameCell(a.at, l.castle), l.id).toBe(false);
          expect(isObstacle(l, a.at), l.id).toBe(false);
        }
      }
    });

    it('an arch at most once, and the way straight to the castle skips it and is shorter', () => {
      for (const l of d9) {
        const arches = l.items.filter((i) => i.kind === 'arch');
        expect(arches.length, l.id).toBeLessThanOrEqual(1);
        if (arches.length === 0) continue;
        const free = { ...l, deck: undefined, items: l.items.filter((i) => i.kind !== 'arch') };
        expect(solve(free)!.length, l.id).toBeLessThan(solve(l)!.length);
      }
    });

    it('d9-2: the straight way is blocked, the deck turns twice', () => {
      const l = by('d9-2');
      expect(l.deck).toContain('up');
      expect(l.deck).toContain('down');
      expect(isObstacle(l, move(move(l.start, 'right'), 'right'))).toBe(true);
    });

    it('d9-4: berry 2 lies nearer to the start than berry 1 (a trap)', () => {
      const l = by('d9-4');
      const dist = (n: number) => {
        const b = l.items.find((i) => i.kind === 'berry' && i.dots === n)!;
        return Math.abs(b.at.x - l.start.x) + Math.abs(b.at.y - l.start.y);
      };
      expect(dist(2)).toBeLessThan(dist(1));
    });

    it('d9-7: the deck needs its 🔁, and the mirrored staircase takes berry 2 first', () => {
      const l = by('d9-7');
      expect(solve({ ...l, deck: l.deck!.filter((c) => c !== 'repeat') })).toBeNull();
      const mirrored = expand([{ kind: 'repeat', pattern: ['up', 'right'], times: 3 }]);
      expect(pathCells(l, mirrored).at(-1)).toEqual(l.castle);
      const first = collected(run(l, mirrored)).find((i) => i.kind === 'berry');
      expect(first?.kind === 'berry' && first.dots).toBe(2);
    });
  });

  describe('district 10: the counting meadow (§4.9)', () => {
    const d10 = LEVELS.filter((l) => l.district === 10);
    const by = (id: string) => d10.find((l) => l.id === id)!;
    const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
    const mechanic = (l: Level) => {
      const t = l.task;
      if (t.type === 'digitOrder') return t.row.map((n) => (n === t.gap ? '?' : n)).join('-');
      if (t.type === 'compare') return `${t.mode}:${l.items.filter((i) => i.kind === 'basket').length}`;
      return t.type;
    };
    const digitAt = (l: Level, n: number) => l.items.find((i) => i.kind === 'digit' && i.n === n)!.at;
    /** Предмет лежит на каком-то кратчайшем пути к замку, если задание не учитывать (он правда соблазняет). */
    const onStraightWay = (l: Level, at: { x: number; y: number }) => {
      const reach = { ...l, items: [], task: { type: 'reach' as const } };
      return solve({ ...reach, castle: at })!.length + solve({ ...reach, start: at })!.length === solve(reach)!.length;
    };

    it('brings the mechanics in the order of §4.9', () => {
      expect(d10.map(mechanic)).toEqual(['1-2-3', '1-2-3-4', 'more:2', '3-2-1', 'less:2', '1-?-3', 'same:3']);
    });

    it('holds only digits 1–5 and baskets of 1–5 apples, no keys, decks or 🔁', () => {
      for (const l of d10) {
        for (const i of l.items) {
          expect(['digit', 'basket'], l.id).toContain(i.kind);
          const n = i.kind === 'digit' ? i.n : i.kind === 'basket' ? i.apples : 0;
          expect(n, l.id).toBeGreaterThanOrEqual(1);
          expect(n, l.id).toBeLessThanOrEqual(5);
        }
        expect(l.locked || l.deck || l.allowRepeat || l.preset || l.quiz, l.id).toBeFalsy();
      }
    });

    it('a row without a gap: exactly its digits on the field, one of each', () => {
      for (const l of d10) {
        const t = l.task;
        if (t.type !== 'digitOrder' || t.gap !== undefined) continue;
        const digits = l.items.flatMap((i) => (i.kind === 'digit' ? [i.n] : [])).sort();
        expect(digits, l.id).toEqual([...t.row].sort());
      }
    });

    it('a gap: the missing digit once, the decoys are not from the row', () => {
      for (const l of d10) {
        const t = l.task;
        if (t.type !== 'digitOrder' || t.gap === undefined) continue;
        expect(t.row, l.id).toContain(t.gap);
        const digits = l.items.flatMap((i) => (i.kind === 'digit' ? [i.n] : []));
        expect(digits.filter((n) => n === t.gap), l.id).toHaveLength(1);
        for (const n of digits) if (n !== t.gap) expect(t.row, l.id).not.toContain(n);
        expect(digits.length, l.id).toBeGreaterThanOrEqual(2);
      }
    });

    it('compare: 2–3 baskets, exactly one fits, it is the unique max / min / equal to the sample', () => {
      for (const l of d10) {
        const t = l.task;
        if (t.type !== 'compare') continue;
        const apples = l.items.flatMap((i) => (i.kind === 'basket' ? [i.apples] : []));
        expect(apples.length, l.id).toBeGreaterThanOrEqual(2);
        expect(apples.length, l.id).toBeLessThanOrEqual(3);
        expect(apples.filter((n) => n === t.apples), l.id).toHaveLength(1);
        if (t.mode === 'more') expect(Math.max(...apples), l.id).toBe(t.apples);
        if (t.mode === 'less') expect(Math.min(...apples), l.id).toBe(t.apples);
      }
    });

    it('d10-2: digit 3 lies nearer to the start than digit 2 (a trap)', () => {
      const l = by('d10-2');
      expect(dist(l.start, digitAt(l, 3))).toBeLessThan(dist(l.start, digitAt(l, 2)));
    });

    it('d10-4: digit 1 lies on the straight way to the castle', () => {
      const l = by('d10-4');
      expect(onStraightWay(l, digitAt(l, 1))).toBe(true);
    });

    it('d10-3, d10-5, d10-7: a wrong basket tempts — on the straight way; on d10-5 it is the nearer one', () => {
      for (const id of ['d10-3', 'd10-5', 'd10-7']) {
        const l = by(id);
        const t = l.task;
        const wrong = l.items.filter((i) => i.kind === 'basket' && t.type === 'compare' && i.apples !== t.apples);
        expect(wrong.some((b) => onStraightWay(l, b.at)), id).toBe(true);
      }
      const l = by('d10-5');
      const near = [...l.items].sort((a, b) => dist(l.start, a.at) - dist(l.start, b.at))[0];
      expect(near.kind === 'basket' && near.apples).toBe(4);
    });

    it('d10-6: the decoy 4 lies on the straight way', () => {
      const l = by('d10-6');
      expect(onStraightWay(l, digitAt(l, 4))).toBe(true);
    });
  });

  describe('district 11: the step meter (§4.10)', () => {
    const d11 = LEVELS.filter((l) => l.district === 11);
    const by = (id: string) => d11.find((l) => l.id === id)!;
    const card = (dir: Dir, n: number): Block => ({ kind: 'dir', dir, n });

    /** Наименьшее число карточек полным перебором всех дорожек до maxLen клеток (без солвера). */
    function bruteFewest(level: Level, maxLen: number): number | null {
      let best: number | null = null;
      const go = (path: Dir[], at: { x: number; y: number }, seen: Set<string>) => {
        if (sameCell(at, level.castle)) {
          if (checkLevel(level, collected(run(level, path))).ok) {
            const n = cardsOf(path).length;
            if (best === null || n < best) best = n;
          }
          return;
        }
        if (path.length >= maxLen) return;
        for (const d of ALL_DIRS) {
          const n = move(at, d);
          if (!inBounds(level, n) || isObstacle(level, n) || seen.has(key(n))) continue;
          seen.add(key(n));
          go([...path, d], n, seen);
          seen.delete(key(n));
        }
      };
      go([], level.start, new Set([key(level.start)]));
      return best;
    }

    it('step counts on every level of the district and nowhere else', () => {
      for (const l of LEVELS) expect(!!l.stepCounts, l.id).toBe(l.district === 11);
    });

    it('no 🔁, deck, preset or quiz; the field is at most 7×5', () => {
      for (const l of d11) {
        expect(l.allowRepeat || l.deck || l.preset || l.quiz, l.id).toBeFalsy();
        expect(l.cols, l.id).toBeLessThanOrEqual(7);
        expect(l.rows, l.id).toBeLessThanOrEqual(5);
      }
    });

    it('the fewest-card solution: at most 6 cards and 12 cells, and it really solves the level', () => {
      for (const l of d11) {
        const sol = solveCards(l)!;
        expect(sol, l.id).not.toBeNull();
        expect(sol.length, l.id).toBeLessThanOrEqual(6);
        expect(expand(sol).length, l.id).toBeLessThanOrEqual(12);
        expect(isSolved(l, expand(sol)), l.id).toBe(true);
      }
    });

    it('the solver finds the same fewest number of cards as a full search (3 stars are certain)', () => {
      // Предел перебора — все клетки поля: самоизбегающая дорожка длиннее не бывает.
      for (const l of d11) expect(fewestCards(l), l.id).toBe(bruteFewest(l, l.cols * l.rows));
    });

    it('brings the cards in the order of §4.10', () => {
      const plan = (id: string) => solveCards(by(id))!;
      expect(plan('d11-1')).toEqual([card('right', 3)]);
      expect(plan('d11-2')).toEqual([card('right', 2), card('up', 2)]);
      expect(plan('d11-3')).toEqual([card('right', 4)]);
      expect(plan('d11-4')).toEqual([card('up', 1), card('right', 4), card('down', 1)]);
      expect(by('d11-5').task).toEqual({ type: 'digitOrder', row: [1, 2] });
      expect(plan('d11-5')).toHaveLength(3);
      expect(plan('d11-6')).toEqual([card('right', 5), card('up', 2)]);
      expect(by('d11-7').locked).toBe(true);
      expect(plan('d11-7').length).toBeGreaterThanOrEqual(4);
      expect(plan('d11-7').length).toBeLessThanOrEqual(5);
    });

    it('one step at a time reaches the castle too, but for fewer stars', () => {
      for (const l of d11) {
        const sol = solveCards(l)!;
        const singles = expand(sol).length;
        if (singles > sol.length) expect(starsFor(singles, sol.length), l.id).toBeLessThan(3);
      }
    });

    it('a bead never shakes: «press 5, smaller on a shake» lays fives and fails every level', () => {
      for (const l of d11) {
        let state = initEditor(l);
        for (const c of solveCards(l)!) {
          if (c.kind !== 'dir') continue;
          state = edit(l, state, { type: 'dir', dir: c.dir }).state;
          // Стратегия «жми 5, при тряске меньше»: тряски больше нет — ложится первая же «5».
          let n = 5;
          for (; n >= 1; n--) {
            const r = edit(l, state, { type: 'count', n });
            if (!r.bump) {
              state = r.state;
              break;
            }
          }
          expect(n, l.id).toBe(5);
          // Перебор оставил хвост, который герой не пройдёт: дальше стрелки не принимаются.
          if (validLength(l, editorDirs(state)) < editorDirs(state).length) break;
        }
        expect(isSolved(l, editorDirs(state)), l.id).toBe(false);
      }
    });

    it('d11-1: the castle is not at the edge — «→ 4» walks past it (and fails on the run)', () => {
      const l = by('d11-1');
      const r = edit(l, { ...initEditor(l), pending: 'right' }, { type: 'count', n: 4 });
      expect(r.bump).toBe(false);
      expect(isSolved(l, editorDirs(r.state))).toBe(false);
      expect(walkLength(l, editorDirs(r.state))).toBe(4);
    });

    it('d11-3: four steps but three apples — «→ 3» stops short of the castle', () => {
      const l = by('d11-3');
      expect(l.task).toEqual({ type: 'countApples', count: 3 });
      expect(pathCells(l, expand([card('right', 3)])).at(-1)).not.toEqual(l.castle);
    });

    it('d11-6: «→ 4» leads under the hedge, there is no way up from there', () => {
      const l = by('d11-6');
      const under = expand([card('right', 4)]);
      expect(isObstacle(l, move(pathCells(l, under).at(-1)!, 'up'))).toBe(true);
      expect(fewestCards({ ...l, start: pathCells(l, under).at(-1)! })).toBe(2);
    });

    it('d11-7: without the key three cards would do; the key costs more cards', () => {
      const l = by('d11-7');
      expect(fewestCards({ ...l, locked: false, items: [] })).toBe(3);
      expect(fewestCards(l)).toBeGreaterThan(3);
    });
  });

  describe('district 12: the gift box (§4.11)', () => {
    const d12 = LEVELS.filter((l) => l.district === 12);
    const by = (id: string) => d12.find((l) => l.id === id)!;
    const G: Block = { kind: 'gift' };
    const D = (d: Dir): Block => ({ kind: 'dir', dir: d });

    /** Все последовательности длины n из алфавита. */
    function* words<T>(alphabet: readonly T[], n: number): Generator<T[]> {
      if (n === 0) {
        yield [];
        return;
      }
      for (const w of words(alphabet, n - 1)) for (const a of alphabet) yield [...w, a];
    }

    /** Полным перебором (без солвера): есть ли программа с 🎁 дешевле cost карточек. */
    function cheaperWithGift(level: Level, cost: number): boolean {
      const box = level.box!;
      const boxes = box.fixed ? [box.fixed] : [1, 2, 3, 4].filter((n) => n <= box.size).flatMap((n) => [...words(ALL_DIRS, n)]);
      for (const b of boxes) {
        const mains = box.main
          ? [mainBlocks(box.main)]
          : Array.from({ length: Math.max(0, cost - 1 - b.length) }, (_, i) => i + 1).flatMap((n) => [...words<Block>([...ALL_DIRS.map(D), G], n)]);
        for (const m of mains) {
          if (!m.some((x) => x.kind === 'gift') || giftCost(m, b) >= cost) continue;
          if (isSolved(level, expand(m, b))) return true;
        }
      }
      return false;
    }

    it('the box on every level of the district and nowhere else; no 🔁, deck, preset, quiz or step counts', () => {
      for (const l of LEVELS) expect(!!l.box, l.id).toBe(l.district === 12);
      for (const l of d12) {
        expect(l.allowRepeat || l.deck || l.preset || l.quiz || l.stepCounts, l.id).toBeFalsy();
        expect(l.cols, l.id).toBeLessThanOrEqual(7);
        expect(l.rows, l.id).toBeLessThanOrEqual(4);
      }
    });

    it('levels 1–2: the box is given; 3–4: the main strip is given; 5–7: both are free, the box has 3–4 slots (a given strip — as many as the answer)', () => {
      d12.forEach((l, i) => {
        const b = l.box!;
        expect(!!b.fixed, l.id).toBe(i < 2);
        expect(!!b.main, l.id).toBe(i === 2 || i === 3);
        if (b.fixed) expect(b.fixed.length, l.id).toBe(b.size);
        else if (!b.main) expect(b.size, l.id).toBeGreaterThanOrEqual(3);
        expect(b.size, l.id).toBeLessThanOrEqual(4);
        if (b.fixed) expect(boxSelfAvoiding(b.fixed), l.id).toBe(true);
      });
    });

    it('the fewest cards use the box, and the program really solves the level', () => {
      for (const l of d12) {
        const plan = solveGift(l)!;
        expect(plan, l.id).not.toBeNull();
        expect(plan.main.some((b) => b.kind === 'gift'), l.id).toBe(true);
        expect(isSolved(l, expand(plan.main, plan.box)), l.id).toBe(true);
        expect(plan.main.length, l.id).toBeLessThanOrEqual(6);
      }
    });

    it('a full search finds no cheaper program with the box (3 stars are certain)', () => {
      for (const l of d12) expect(cheaperWithGift(l, fewestGiftCards(l)!), l.id).toBe(false);
    });

    it('without the box it is longer: no 3 stars; on levels 5–7 notably longer', () => {
      d12.forEach((l, i) => {
        const best = fewestGiftCards(l)!;
        if (l.box!.main) return; // лента дана — без коробки не решить
        const plain = solve(l)!.length;
        expect(plain, l.id).toBeGreaterThan(best);
        expect(starsFor(plain, best), l.id).toBeLessThan(3);
        if (i >= 4) expect(plain - best, l.id).toBeGreaterThanOrEqual(2);
      });
      expect(starsFor(solve(by('d12-5'))!.length, fewestGiftCards(by('d12-5'))!)).toBe(1);
      expect(starsFor(solve(by('d12-7'))!.length, fewestGiftCards(by('d12-7'))!)).toBe(1);
    });

    it('brings the programs in the order of §4.11', () => {
      const plan = (id: string) => solveGift(by(id))!;
      expect(plan('d12-1').main).toEqual([G, G, G]);
      expect(plan('d12-2').main).toEqual([D('up'), G, G]);
      expect(plan('d12-3').box).toEqual(['up', 'right']);
      expect(plan('d12-4').box).toEqual(['right', 'up', 'right']);
      expect(plan('d12-5').main).toEqual([G, G, G]);
      expect(plan('d12-6').box).toEqual(['right', 'right', 'up', 'right']);
      expect(plan('d12-7').main).toEqual([G, G, G]);
      expect(by('d12-7').task).toEqual({ type: 'countApples', count: 3 });
    });

    it('d12-2: a 🎁 right from the start runs into the tree', () => {
      const l = by('d12-2');
      expect(isSolved(l, expand([G, G, D('up')], l.box!.fixed))).toBe(false);
    });

    it('d12-3 and d12-4: the only boxes that work', () => {
      for (const id of ['d12-3', 'd12-4']) {
        const l = by(id);
        const ok = [1, 2, 3].flatMap((n) => [...words(ALL_DIRS, n)]).filter((b) => isSolved(l, expand(mainBlocks(l.box!.main!), b)));
        expect(ok, id).toEqual([solveGift(l)!.box]);
      }
    });

    it('a given main strip: the box has exactly as many slots as the right box has arrows', () => {
      for (const l of d12.filter((x) => x.box!.main)) expect(l.box!.size, l.id).toBe(solveGift(l)!.box.length);
    });

    it('d12-7: the staircase «→ → ↓» misses the apples', () => {
      const l = by('d12-7');
      expect(isSolved(l, expand([G, G, G], ['right', 'right', 'down']))).toBe(false);
    });

    it('following 💡 from the start, as a child would, gives 3 stars', () => {
      for (const l of d12) {
        let state: EditorState = initEditor(l);
        const act = (a: EditAction) => {
          const r = edit(l, state, a);
          expect(r.bump, `${l.id}: ${a.type}`).toBe(false);
          state = r.state;
        };
        let done = false;
        for (let turn = 0; turn < 30 && !done; turn++) {
          const h = hintGift(l, state);
          if (h.kind === 'done') {
            done = true;
            break;
          }
          // 💡 сама выбирает нужную ленту — мигающая кнопка срабатывает с первого нажатия.
          if (state.target !== h.where) act({ type: 'target', where: h.where });
          if (h.kind === 'undo') act({ type: 'undo' });
          else act(h.card === 'gift' ? { type: 'gift' } : { type: 'dir', dir: h.card });
        }
        expect(done, l.id).toBe(true);
        expect(isSolved(l, editorDirs(state)), l.id).toBe(true);
        expect(starsFor(giftCost(state.blocks, state.box), fewestGiftCards(l)!), l.id).toBe(3);
      }
    });

    it('💡 after a wrong card leads back: ⟲ in the right strip, then to 3 stars', () => {
      for (const l of d12.filter((x) => !x.box!.fixed)) {
        // Неверная стрелка в коробке («←» никогда не нужна: все замки правее старта).
        let state: EditorState = { ...initEditor(l), target: 'box' };
        state = edit(l, state, { type: 'dir', dir: 'left' }).state;
        expect(hintGift(l, state), l.id).toEqual({ kind: 'undo', where: 'box' });
      }
      expect(giftStart(by('d12-3')).blocks).toEqual([G, G, G]);
    });
  });

  describe('district 13: the if-meadow (§4.12)', () => {
    const d13 = LEVELS.filter((l) => l.district === 13);
    const by = (id: string) => d13.find((l) => l.id === id)!;
    const rules = (l: Level) => !!l.meadow?.paint?.length;
    const R: Dir = 'right';
    const U: Dir = 'up';
    const Dn: Dir = 'down';
    const L: Dir = 'left';

    it('the meadow on every level of the district and nowhere else; only «reach», no items, 🔁, deck, preset, quiz, box', () => {
      for (const l of LEVELS) expect(!!l.meadow, l.id).toBe(l.district === 13);
      for (const l of d13) {
        expect(l.task, l.id).toEqual({ type: 'reach' });
        expect(l.items, l.id).toEqual([]);
        expect(l.allowRepeat || l.deck || l.preset || l.quiz || l.stepCounts || l.box || l.locked, l.id).toBeFalsy();
        expect(l.cols, l.id).toBeLessThanOrEqual(6);
        expect(l.rows, l.id).toBeLessThanOrEqual(4);
      }
    });

    it('brings the mechanics in order: flower 1–2, stone 3–4, colour rules 5–7; at most two colours', () => {
      d13.forEach((l, i) => {
        const m = l.meadow!;
        expect(!!m.flowers?.length && !!m.bridges?.length, l.id).toBe(i < 2);
        expect(!!m.stones?.length && !!m.pits?.length, l.id).toBe(i === 2 || i === 3);
        expect(rules(l), l.id).toBe(i >= 4);
        const colours = new Set([...(m.flowers ?? []), ...(m.bridges ?? []), ...(m.paint ?? [])].map((x) => x.color));
        expect(colours.size, l.id).toBeLessThanOrEqual(2);
      });
    });

    it('water is an obstacle; every meadow thing is on the board, off obstacles, start, castle and each other', () => {
      for (const l of d13) {
        const m = l.meadow!;
        for (const w of m.water ?? []) expect(isObstacle(l, w), `${l.id} ${key(w)}`).toBe(true);
        const things = [
          ...(m.flowers ?? []).map((x) => x.at),
          ...(m.bridges ?? []).map((x) => x.at),
          ...(m.stones ?? []),
          ...(m.pits ?? []),
          ...(m.paint ?? []).map((x) => x.at),
        ];
        const keys = [l.start, l.castle, ...l.obstacles, ...things].map(key);
        expect(new Set(keys).size, l.id).toBe(keys.length);
        for (const c of things) expect(inBounds(l, c), l.id).toBe(true);
      }
    });

    it('a flower for every bridge colour', () => {
      for (const l of d13) {
        const flowers = new Set((l.meadow!.flowers ?? []).map((f) => f.color));
        for (const b of l.meadow!.bridges ?? []) expect(flowers.has(b.color), l.id).toBe(true);
      }
    });

    it('arrow levels: the shortest path is short (≤ 10) and really solves the level; a full search finds nothing shorter', () => {
      for (const l of d13.filter((x) => !rules(x))) {
        const sol = solveMeadow(l)!;
        expect(sol, l.id).not.toBeNull();
        expect(sol.length, l.id).toBeLessThanOrEqual(10);
        expect(meadowSolved(l, sol), l.id).toBe(true);
        // Полный перебор дорожек короче: ни одна не доходит до замка.
        for (let n = 1; n < sol.length; n++) {
          expect(solutionsOfLength(l, n).filter((p) => meadowSolved(l, p)), `${l.id} length ${n}`).toEqual([]);
        }
      }
    });

    it('arrow levels: a shortest way that ignores the flower or the stone bumps; past a bridge it is shorter', () => {
      for (const l of d13.filter((x) => !rules(x))) {
        const naive = solve(l)!.length;
        expect(naive, l.id).toBeLessThanOrEqual(shortestMeadow(l)!);
        if (l.meadow!.bridges) expect(naive, l.id).toBeLessThan(shortestMeadow(l)!);
        expect(solutionsOfLength(l, naive).some((p) => simulate(l, p).end === 'bump'), l.id).toBe(true);
      }
    });

    it('d13-1: straight on runs into the raised bridge; the path goes over the flower', () => {
      const l = by('d13-1');
      expect(simulate(l, [R, R]).bump?.why).toBe('bridge');
      expect(solveMeadow(l)).toEqual([U, R, Dn, R, R, R]);
    });

    it('d13-2: the red flower does not lower the blue bridge', () => {
      const l = by('d13-2');
      const sim = simulate(l, [U, R, R, R]);
      expect(sim.frames[3].press).toBe('red');
      expect(sim.bump?.why).toBe('bridge');
      expect(meadowSolved(l, solveMeadow(l)!)).toBe(true);
    });

    it('d13-3: pushed from the side the stone misses the pit', () => {
      const l = by('d13-3');
      const sim = simulate(l, [Dn, R, R, Dn]);
      expect(sim.frames[3].push?.fill).toBe(false);
      expect(sim.bump?.why).toBe('pit');
    });

    it('d13-4: the stone needs two pushes; pushed down it is stuck', () => {
      const l = by('d13-4');
      const sol = simulate(l, solveMeadow(l)!);
      expect(sol.frames.filter((f) => f.push).length).toBe(2);
      expect(simulate(l, [R, Dn]).bump?.why).toBe('stone');
    });

    it('the start cell (and the castle) is never painted', () => {
      for (const l of d13) {
        expect(paintAt(l, l.start), l.id).toBeNull();
        expect(paintAt(l, l.castle), l.id).toBeNull();
      }
    });

    it('rule levels: the fewest cards are 2, a single arrow never reaches the castle', () => {
      for (const l of d13.filter(rules)) {
        expect(fewestRules(l), l.id).toBe(2);
        for (const start of ALL_DIRS) expect(runRules(l, { start, rules: {} }).end, l.id).not.toBe('arrive');
      }
    });

    it('rule levels: a needless rule costs a star — a winning program dearer than the best exists, it gives 2 stars', () => {
      for (const l of d13.filter(rules)) {
        const best = fewestRules(l)!;
        const dear = rulePrograms(l).filter((p) => runRules(l, p).end === 'arrive' && rulesCost(p) > best);
        expect(dear.length, l.id).toBeGreaterThan(0);
        for (const p of dear) expect(starsFor(rulesCost(p), best), l.id).toBe(2);
      }
    });

    it('rule levels: a full search of programs finds nothing cheaper than the solver; the best one is unique', () => {
      for (const l of d13.filter(rules)) {
        const ok = rulePrograms(l).filter((p) => runRules(l, p).end === 'arrive');
        expect(Math.min(...ok.map(rulesCost)), l.id).toBe(fewestRules(l));
        expect(bestRulePrograms(l), l.id).toHaveLength(1);
      }
      expect(bestRulePrograms(by('d13-5'))[0]).toEqual({ start: R, rules: { red: U } });
      expect(bestRulePrograms(by('d13-6'))[0]).toEqual({ start: R, rules: { blue: U } });
      expect(bestRulePrograms(by('d13-7'))[0]).toEqual({ start: Dn, rules: { red: L } });
    });

    it('rule levels: the run stays short (≤ 12 steps), and the trap rules fail', () => {
      for (const l of d13.filter(rules)) expect(runRules(l, bestRulePrograms(l)[0]).dirs.length, l.id).toBeLessThanOrEqual(12);
      // d13-5: «на синей ↑» — в дерево; «на синей →» лишнее, но доходит.
      expect(runRules(by('d13-5'), { start: R, rules: { red: U, blue: U } }).end).toBe('bump');
      expect(runRules(by('d13-5'), { start: R, rules: { red: U, blue: R } }).end).toBe('arrive');
      // d13-6: первая красная манит: «на красной ↑» — в дерево; «на красной →, на синей ←» — по кругу.
      expect(runRules(by('d13-6'), { start: R, rules: { red: U } }).end).toBe('bump');
      expect(runRules(by('d13-6'), { start: R, rules: { red: R, blue: L } }).end).toBe('loop');
      // d13-7: старт ← — к замку не прийти; «на синей ←» сворачивает рано, в дерево.
      expect(runRules(by('d13-7'), { start: L, rules: { red: Dn } }).end).not.toBe('arrive');
      expect(runRules(by('d13-7'), { start: Dn, rules: { red: L, blue: L } }).end).toBe('bump');
    });

    it('following 💡 from the start, as a child would, gives 3 stars on all 7 levels', () => {
      for (const l of d13) {
        if (rules(l)) {
          let s: RuleEditor = initRules();
          const act = (a: Parameters<typeof editRules>[2]) => {
            const r = editRules(l, s, a);
            expect(r.bump, `${l.id}: ${a.type}`).toBe(false);
            s = r.state;
          };
          for (let turn = 0; turn < 10; turn++) {
            const h = hintRules(l, s);
            if (h.kind === 'done') break;
            act({ type: 'select', slot: h.slot });
            act(h.kind === 'set' ? { type: 'dir', dir: h.dir } : { type: 'undo' });
          }
          expect(hintRules(l, s), l.id).toEqual({ kind: 'done' });
          expect(runRules(l, s).end, l.id).toBe('arrive');
          expect(starsFor(rulesCost(s), fewestRules(l)!), l.id).toBe(3);
          continue;
        }
        let state: EditorState = initEditor(l);
        const act = (a: EditAction) => {
          const r = edit(l, state, a);
          expect(r.bump, `${l.id}: ${a.type}`).toBe(false);
          state = r.state;
        };
        let done = false;
        for (let turn = 0; turn < 30 && !done; turn++) {
          const dirs = editorDirs(state);
          const h = hintMeadow(l, dirs);
          if (h.kind === 'done') done = true;
          else if (h.kind === 'step') act({ type: 'dir', dir: h.dir });
          else if (h.kind === 'undo') for (let k = 0; k < h.remove; k++) act({ type: 'undo' });
        }
        expect(done, l.id).toBe(true);
        expect(meadowSolved(l, editorDirs(state)), l.id).toBe(true);
        expect(starsFor(editorDirs(state).length, shortestMeadow(l)!), l.id).toBe(3);
      }
    });

    it('💡 after the tempting mistake leads back: ⟲, then on to the castle', () => {
      const mistakes: Record<string, Dir[]> = { 'd13-1': [R, R], 'd13-2': [U, R, R, R], 'd13-3': [Dn, R, R, Dn], 'd13-4': [R, Dn] };
      for (const [id, dirs] of Object.entries(mistakes)) {
        const l = by(id);
        expect(simulate(l, dirs).bump?.index, id).toBe(dirs.length - 1);
        let state: EditorState = initEditor(l);
        for (const d of dirs) state = edit(l, state, { type: 'dir', dir: d }).state;
        expect(editorDirs(state), id).toEqual(dirs);
        const h = hintMeadow(l, dirs);
        expect(h.kind, id).toBe('undo');
        if (h.kind !== 'undo') continue;
        const back = dirs.slice(0, dirs.length - h.remove);
        expect(solveMeadow(l, back), id).not.toBeNull();
      }
      // Правила: неверная стрелка цвета — 💡 заменяет её.
      const l = by('d13-6');
      const s: RuleEditor = { start: R, rules: { red: U, blue: U }, selected: 'start', order: ['start', 'red', 'blue'] };
      expect(hintRules(l, s)).toEqual({ kind: 'clear', slot: 'red' });
      // Лишнее, но верное правило — 💡 просит его убрать (до 3★).
      const extra: RuleEditor = { start: R, rules: { red: R, blue: U }, selected: 'start', order: ['start', 'red', 'blue'] };
      expect(runRules(l, extra).end).toBe('arrive');
      expect(hintRules(l, extra)).toEqual({ kind: 'clear', slot: 'red' });
    });
  });

  it('fix-the-path levels break at different arrows, not always the second', () => {
    const wrong = LEVELS.filter((l) => l.preset).map((l) => wrongArrow(l, l.preset!));
    expect(new Set(wrong).size).toBeGreaterThanOrEqual(2);
  });

  for (const level of LEVELS) {
    describe(level.id, () => {
      it('is solvable within the solver budget, fast', () => {
        // solve() возвращает null и при исчерпании бюджета узлов, так что non-null = решён в бюджете.
        const t0 = performance.now();
        const sol = solve(level);
        const ms = performance.now() - t0;
        expect(sol).not.toBeNull();
        expect(ms).toBeLessThan(50);
      });

      // «Если-поляна» (§4.12): своя подсказка — проверяется в блоке района 13.
      if (!level.preset && !level.quiz && !level.box && !level.meadow) {
        it('following 💡 from an empty strip, as a child would, reaches the castle (done)', () => {
          let state: EditorState = initEditor(level);
          const act = (a: EditAction) => {
            const r = edit(level, state, a);
            expect(r.bump, `${level.id}: ${a.type}`).toBe(false);
            state = r.state;
          };
          for (let turn = 0; turn < 40; turn++) {
            const dirs = editorDirs(state);
            const valid = dirs.slice(0, validLength(level, dirs));
            const h = level.stepCounts ? hintCards(level, state.blocks) : hint(level, valid, level.deck ? state.blocks : undefined);
            if (h.kind === 'done') {
              expect(isSolved(level, valid), level.id).toBe(true);
              // «Шагомер»: по 💡 — наименьшее число карточек, то есть 3 звезды (§4.10).
              if (level.stepCounts) expect(state.blocks.length, level.id).toBe(fewestCards(level));
              return;
            }
            if (h.kind === 'step') act({ type: 'dir', dir: h.dir });
            else if (h.kind === 'card') {
              // «Шагомер»: мигает стрелка, потом бусина числа (§4.10).
              act({ type: 'dir', dir: h.dir });
              act({ type: 'count', n: h.n });
            } else if (h.kind === 'repeat') {
              // Мигает 🔁: ребёнок открывает рамку, кладёт узор и закрывает ×N (💡 в открытой рамке выключена).
              act({ type: 'repeat' });
              for (const d of h.pattern) act({ type: 'dir', dir: d });
              act({ type: 'times', times: h.times });
            } else {
              // ⟲ — пока дорожка не станет на h.remove шагов короче (рамку ⟲ снимает целиком).
              const target = valid.length - h.remove;
              while (editorDirs(state).length > target) act({ type: 'undo' });
            }
          }
          throw new Error(`${level.id}: 💡 does not reach the castle in 40 turns`);
        });
      }

      it('has a short shortest solution (at most 10 steps; 12 cells on the step meter)', () => {
        expect(solve(level)!.length).toBeLessThanOrEqual(level.stepCounts ? 12 : 10);
      });

      it('puts every item where the pony can reach it', () => {
        const blocked = new Set([...level.obstacles, level.castle].map(key));
        const seen = new Set([key(level.start)]);
        const queue = [level.start];
        while (queue.length) {
          const c = queue.shift()!;
          for (const d of ALL_DIRS) {
            const n = move(c, d);
            if (!inBounds(level, n) || blocked.has(key(n)) || seen.has(key(n))) continue;
            seen.add(key(n));
            queue.push(n);
          }
        }
        for (const i of level.items) expect(seen.has(key(i.at)), `${i.kind} at ${key(i.at)}`).toBe(true);
      });

      it('keeps every object on the board without overlaps', () => {
        const cells = [level.start, level.castle, ...level.obstacles, ...level.items.map((i) => i.at)];
        for (const c of cells) expect(inBounds(level, c)).toBe(true);
        expect(new Set(cells.map(key)).size).toBe(cells.length);
      });

      it('uses only letters learned so far, each with a picture', () => {
        for (const l of lettersUsed(level)) {
          const info = letterInfo(l);
          expect(info.district).toBeLessThanOrEqual(level.district);
          expect(PICTURES[info.picture]).toBeTypeOf('function');
        }
      });

      it('asks for the first sound only of drawable sounds (no plosives К, Т, no Ы)', () => {
        const t = level.task;
        if (t.type !== 'firstSound') return;
        expect(NO_FIRST_SOUND).not.toContain(t.letter);
        for (const i of level.items) if (i.kind === 'picture') expect(NO_FIRST_SOUND).not.toContain(i.letter);
      });

      it('uses syllables of the alphabet; drawn-out consonants only in district 6 (§4.5, §4.6)', () => {
        for (const s of syllablesUsed(level)) expect(isSyllable(s), s).toBe(true);
        if (level.district !== 6) return;
        for (const s of syllablesUsed(level)) expect(isDrawnOut(s), s).toBe(true);
        // На слоговой поляне и буквы на поле — только протяжные согласные и гласные (никаких К, Т).
        for (const i of level.items) if (i.kind === 'letter') expect([...CONTINUANTS, ...VOWELS]).toContain(i.letter);
      });

      it('shows a picture for a word read from plates', () => {
        const t = level.task;
        if (t.type === 'readWord') expect(() => wordPicture(t.syllables.join(''))).not.toThrow();
      });

      it('gives a decoy plate the same vowel (colour) as a target, so reading is needed, not colour matching', () => {
        const t = level.task;
        if (t.type !== 'readWord') return;
        const decoys = level.items.flatMap((i) => (i.kind === 'syllable' && !t.syllables.includes(i.syllable) ? [i.syllable] : []));
        if (decoys.length === 0) return;
        expect(decoys.some((d) => t.syllables.some((s) => s.slice(-1) === d.slice(-1)))).toBe(true);
      });

      it('never offers 🔁 on a fix-the-path level', () => {
        if (level.preset) expect(level.allowRepeat).toBeFalsy();
      });

      it('counts apples from 1 to 5', () => {
        const t = level.task;
        if (t.type === 'countApples') {
          expect(t.count).toBeGreaterThanOrEqual(1);
          expect(t.count).toBeLessThanOrEqual(5);
        }
      });

      it('has exactly one key when locked and none otherwise', () => {
        const keys = level.items.filter((i) => i.kind === 'key').length;
        expect(keys).toBe(level.locked ? 1 : 0);
      });

      it('has a pattern of at least 3 flowers with all its colors on the field', () => {
        const t = level.task;
        if (t.type !== 'pattern') return;
        expect(t.colors.length).toBeGreaterThanOrEqual(3);
        expect(new Set(t.colors).size).toBeGreaterThanOrEqual(2);
        for (const c of new Set(t.colors)) {
          expect(level.items.some((i) => i.kind === 'flower' && i.color === c)).toBe(true);
        }
      });

      if (level.preset) {
        const preset = level.preset;
        it('fix-the-path: the preset fails as it is', () => {
          expect(isSolved(level, preset)).toBe(false);
        });

        it('fix-the-path: exactly one wrong arrow, fixable by one change, found by the hint', () => {
          const fixes = singleFixes(level, preset);
          expect(fixes.length).toBeGreaterThan(0);
          const indices = new Set(fixes.map((f) => f.index));
          expect(indices.size).toBe(1);
          expect(wrongArrow(level, preset)).toBe(fixes[0].index);
        });
      }

      if (level.allowRepeat) {
        it('repeat: the shortest path is a staircase that 🔁 makes notably shorter', () => {
          const sol = solve(level)!;
          const blocks = compress(sol);
          expect(blocks).not.toBeNull();
          expect(presses(blocks!)).toBeLessThanOrEqual(sol.length - 3);
        });

        it('repeat: every shortest path is such a staircase (3 stars need 🔁)', () => {
          const all = solutionsOfLength(level, solve(level)!.length);
          for (const path of all) {
            const blocks = compress(path);
            expect(blocks, path.join(' ')).not.toBeNull();
            expect(presses(blocks!), path.join(' ')).toBeLessThanOrEqual(path.length - 3);
          }
        });
      }
    });
  }
});
