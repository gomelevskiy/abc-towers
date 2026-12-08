import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { CASTLE_CROP, DISTRICTS, PUZZLE_HINT, castleOf, newPuzzle, pieceStyle, place, puzzleDone, puzzleSizeOf, trayOrder } from '../../minigames/puzzle';
import { backgroundOf } from '../../theme/pony/backgrounds';
import { GameShell } from './GameShell';
import type { RoundProps } from './MiniGameScreen';
import { useGameFx } from './useGameFx';

/** Поле в пропорциях картинки замка 1312×816. */
const BOARD_W = 540;
const BOARD_H = 336;
/** Сдвиг указателя, после которого нажатие становится перетаскиванием. */
const DRAG_PX = 8;

interface Drag {
  piece: number;
  pointerId: number;
  x0: number;
  y0: number;
  moved: boolean;
}

/** Пазл (§7.1): кусочки замка из лотка — перетащить на клетку или нажать кусочек, затем клетку. */
export function PuzzleGame({ round, start, ...shell }: RoundProps) {
  const { cols, rows } = puzzleSizeOf(round);
  const n = cols * rows;
  const image = backgroundOf(castleOf(Math.floor(start * DISTRICTS) + 1, round));
  const [tray] = useState(() => trayOrder(n, Math.random));
  const [state, setState] = useState(() => newPuzzle(n));
  const [selected, setSelected] = useState<number | null>(null);
  const [ghost, setGhost] = useState<{ piece: number; x: number; y: number } | null>(null);
  const drag = useRef<Drag | null>(null);
  const fx = useGameFx();
  const cellW = BOARD_W / cols;
  const cellH = BOARD_H / rows;

  const pieceCss = (piece: number): CSSProperties => ({ backgroundImage: `url("${image}")`, ...pieceStyle(piece, cols, rows, CASTLE_CROP) });

  function tryPlace(piece: number, cell: number) {
    setSelected(null);
    const r = place(state, piece, cell);
    if (!r.ok) {
      fx.fireShake(piece);
      return;
    }
    setState(r.state);
    fx.cheer();
    if (puzzleDone(r.state)) fx.win();
  }

  function down(e: PointerEvent<HTMLButtonElement>, piece: number) {
    // Только основная кнопка и первый палец; второй палец не перехватывает уже идущее перетаскивание.
    if (fx.won || !e.isPrimary || e.button !== 0 || drag.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { piece, pointerId: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false };
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < DRAG_PX) return;
    d.moved = true;
    setGhost({ piece: d.piece, x: e.clientX, y: e.clientY });
  }
  function up(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    drag.current = null;
    setGhost(null);
    if (!d.moved) {
      setSelected((s) => (s === d.piece ? null : d.piece));
      return;
    }
    const cell = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-cell]');
    if (cell) tryPlace(d.piece, Number(cell.dataset.cell));
  }
  function cancel() {
    drag.current = null;
    setGhost(null);
  }

  return (
    <GameShell {...shell} hint={PUZZLE_HINT} mood={fx.mood} won={fx.won}>
      <div className="mg-puzzle" style={{ '--cw': `${cellW}px`, '--ch': `${cellH}px`, '--cols': cols } as CSSProperties}>
        <div className="mg-puzzle__left">
          <div className={`mg-board${puzzleDone(state) ? ' mg-board--done' : ''}`} style={{ width: BOARD_W, height: BOARD_H }}>
            {state.placed.map((placed, cell) => (
              <button
                key={cell}
                data-cell={cell}
                className={`mg-cell${placed ? ' mg-cell--placed' : ''}`}
                style={placed ? pieceCss(cell) : undefined}
                onClick={() => selected !== null && !placed && tryPlace(selected, cell)}
                aria-label="Клетка"
              />
            ))}
          </div>
          <div
            className="mg-sample"
            style={{ backgroundImage: `url("${image}")`, ...pieceStyle(0, 1, 1, CASTLE_CROP) }}
            aria-hidden="true"
          />
        </div>
        <div className="mg-tray">
          {tray.map((piece) => {
            const hidden = state.placed[piece];
            return (
              <button
                key={piece}
                className={`mg-piece${selected === piece ? ' mg-piece--selected' : ''}${ghost?.piece === piece ? ' mg-piece--dragging' : ''}${fx.shakeOf(piece)}${hidden ? ' mg-piece--placed' : ''}`}
                style={pieceCss(piece)}
                disabled={hidden}
                onPointerDown={(e) => down(e, piece)}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={cancel}
                onLostPointerCapture={cancel}
                aria-label="Кусочек"
              />
            );
          })}
        </div>
        {ghost && (
          <div
            className="mg-piece mg-piece--ghost"
            style={{ ...pieceCss(ghost.piece), left: ghost.x, top: ghost.y }}
            aria-hidden="true"
          />
        )}
      </div>
    </GameShell>
  );
}
