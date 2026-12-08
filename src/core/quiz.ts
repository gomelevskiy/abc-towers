import type { Cell, Level } from './types';
import { inBounds, isObstacle, sameCell } from './grid';
import { isComplete, pathCells } from './path';
import { validLength } from './fix';
import { expand, type Block } from './program';

/** «Угадай-поляна» (§4.7): чистая логика без React. */

/** Клетка, где герой остановится, пройдя программу (🔁 раскрывается). */
export function finishOf(level: Level, program: readonly Block[]): Cell {
  const cells = pathCells(level, expand(program));
  return cells[cells.length - 1];
}

/** Можно ли поставить копытце-метку: в поле, не на препятствие и не на клетку героя. */
export function canMark(level: Level, cell: Cell): boolean {
  return inBounds(level, cell) && !isObstacle(level, cell) && !sameCell(cell, level.start);
}

/** Угадана ли клетка «куда придёт»: сравнение с настоящим финишем программы уровня; не predict — false. */
export function isRightGuess(level: Level, cell: Cell): boolean {
  return level.quiz?.kind === 'predict' && sameCell(cell, finishOf(level, level.quiz.program));
}

/** Программа непустая, и герой проходит её целиком: не за край, не в препятствие, не по своей клетке, не дальше замка. */
export function programOk(level: Level, program: readonly Block[]): boolean {
  const dirs = expand(program);
  return dirs.length > 0 && validLength(level, dirs) === dirs.length;
}

/** Индекс карточки, что приводит к замку; -1 — нет такой (или уровень не «какая программа подходит»). */
export function rightCard(level: Level): number {
  if (level.quiz?.kind !== 'chooseProgram') return -1;
  return level.quiz.cards.findIndex((c) => programOk(level, c) && isComplete(level, expand(c)));
}

/** Клетки пунктирной дорожки — путь верной карточки от героя до замка; [] — дорожки нет. */
export function routeOf(level: Level): Cell[] {
  const i = rightCard(level);
  return i < 0 || level.quiz?.kind !== 'chooseProgram' ? [] : pathCells(level, expand(level.quiz.cards[i]));
}
