import { useState } from 'react';
import { dirBetween, sameCell } from '../../core/grid';
import type { Cell } from '../../core/types';
import { mazeRound, shortestDistance } from '../../minigames/maze';
import { ReplayIcon } from '../icons';
import { GameShell } from './GameShell';
import type { RoundProps } from './MiniGameScreen';
import { useGameFx } from './useGameFx';

export function MazeGame({ round, start: _start, ...shell }: RoundProps) {
  const maze = mazeRound(round);
  const [path, setPath] = useState<Cell[]>([maze.start]);
  const [tooLong, setTooLong] = useState(false);
  const [finished, setFinished] = useState(false);
  const fx = useGameFx();
  const hint = maze.shortest
    ? 'Дойди до замка за как можно меньше шагов.'
    : 'Дойди от единорога до замка. Нажимай на соседние клетки.';
  const last = path[path.length - 1];

  function step(cell: Cell, index: number) {
    if (finished) return;
    const previous = path.findIndex((point) => sameCell(point, cell));
    if (previous >= 0) {
      setPath(path.slice(0, previous + 1));
      setTooLong(false);
      return;
    }
    if (!dirBetween(last, cell) || sameCell(last, maze.goal)) {
      fx.fireShake(index);
      return;
    }
    const next = [...path, cell];
    setPath(next);
    if (!sameCell(cell, maze.goal)) return;
    if (maze.shortest && next.length - 1 > shortestDistance(maze.cells, maze.start, maze.goal)) {
      setTooLong(true);
      return;
    }
    setFinished(true);
    fx.cheer();
    fx.win();
  }

  return (
    <GameShell {...shell} hint={hint} mood={fx.mood} won={fx.won}>
      <div className="practice">
        {!shell.parentHints && <p className="practice__prompt">{maze.shortest ? 'Найди короткий путь' : 'Дойди до замка'}</p>}
        <div className="maze" style={{ gridTemplateColumns: `repeat(${maze.cols}, var(--maze-cell))` }}>
          {maze.cells.map((cell, index) => {
            if (cell.tile === '#') return <span key={index} className="maze__hedge" aria-hidden="true" />;
            const visited = path.some((point) => sameCell(point, cell));
            const here = sameCell(cell, last);
            const goal = cell.tile === 'F';
            return (
              <button key={index} className={`btn maze__cell${visited ? ' maze__cell--path' : ''}${fx.shakeOf(index)}`}
                disabled={finished} onClick={() => step(cell, index)}
                aria-label={`${here ? 'Единорог, ' : goal ? 'Замок, ' : ''}ряд ${cell.y + 1}, клетка ${cell.x + 1}`}>
                <span aria-hidden="true">{here ? '🦄' : goal ? '🏰' : visited ? '●' : ''}</span>
              </button>
            );
          })}
        </div>
        <div className="practice__tools">
          <span role="status">{tooLong ? 'Замок найден! Попробуй меньше шагов.' : `Шаги: ${path.length - 1}`}</span>
          <button className="btn btn--round practice__reset" disabled={finished || path.length === 1}
            onClick={() => { setPath([maze.start]); setTooLong(false); }} aria-label="Начать заново">
            <ReplayIcon />
          </button>
        </div>
      </div>
    </GameShell>
  );
}
