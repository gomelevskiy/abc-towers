import { useRef, useState, type CSSProperties } from 'react';
import { flip, hideMiss, memoryDeck, memoryDone, memoryHint, memoryRoundOf, newMemory, type MemoryCard } from '../../minigames/memory';
import { STAR_PATH } from '../icons';
import { GameShell } from './GameShell';
import type { RoundProps } from './MiniGameScreen';
import { MiniPicture } from './MiniPicture';
import { useGameFx } from './useGameFx';

/** Несовпавшая пара закрывается через ~1 с. */
const MISS_MS = 1000;

function Face({ card }: { card: MemoryCard }) {
  return card.face.kind === 'letter' ? (
    <span className="mg-card__letter">{card.face.letter}</span>
  ) : (
    <MiniPicture id={card.face.id} />
  );
}

/** Мемори (§7.1): открыть две карточки; совпали — остаются открытыми с искрой. */
export function MemoryGame({ round, start: _start, ...shell }: RoundProps) {
  const config = memoryRoundOf(round);
  const [state, setState] = useState(() => newMemory(memoryDeck(config, Math.random)));
  /** Последнее состояние сразу, не дожидаясь отрисовки: два быстрых нажатия не теряют первое. */
  const current = useRef(state);
  const fx = useGameFx();
  const update = (next: typeof state) => {
    current.current = next;
    setState(next);
  };

  function tap(i: number) {
    const r = flip(current.current, i);
    if (r.result === 'ignored') return;
    update(r.state);
    if (r.result === 'miss') fx.later(MISS_MS, () => update(hideMiss(current.current)));
    if (r.result === 'match') {
      fx.cheer();
      if (memoryDone(r.state)) fx.win();
    }
  }

  return (
    <GameShell {...shell} hint={memoryHint(config)} mood={fx.mood} won={fx.won}>
      <div className="mg-memory" style={{ '--cols': config.cols } as CSSProperties}>
        {state.cards.map((card, i) => {
          const open = state.open.includes(i) || state.matched[i];
          return (
            <button
              key={i}
              className={`mg-card${open ? ' mg-card--open' : ''}${state.matched[i] ? ' mg-card--matched' : ''}`}
              onClick={() => tap(i)}
              aria-label={open ? 'Открытая карточка' : 'Карточка'}
            >
              <span className="mg-card__inner">
                <span className="mg-card__back">
                  <svg viewBox="0 0 48 48" className="mg-card__star" aria-hidden="true">
                    <path d={STAR_PATH} fill="#fde68a" stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
                  </svg>
                </span>
                <span className="mg-card__face">
                  <Face card={card} />
                </span>
              </span>
              {state.matched[i] && <span className="mg-spark" aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </GameShell>
  );
}
