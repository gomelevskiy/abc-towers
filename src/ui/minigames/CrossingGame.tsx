import { useState, type CSSProperties } from 'react';
import {
  crossLevelOf,
  hint,
  initialState,
  isGoal,
  load,
  locked,
  sail,
  unload,
  type Character,
  type CrossHint,
  type CrossState,
  type Rule,
  type Side,
} from '../../minigames/crossing';
import { stageOf } from '../../pet/pet';
import { BoatHull, CrossingCharacter } from '../../theme/pony/CrossingArt';
import { BulbIcon, PlayIcon } from '../icons';
import { PetFigure } from '../PetFigure';
import { GameShell } from './GameShell';
import type { RoundProps } from './MiniGameScreen';
import { useGameFx } from './useGameFx';

/** Лодка плывёт (CSS-переход left той же длины). */
export const SAIL_MS = 1100;
/** Конфликт: лодка отходит и возвращается, один тянется, другой пугается. */
export const CONFLICT_MS = 1500;

interface Conflict {
  rule: Rule;
  side: Side;
}

/**
 * «Переправа» (§7.1): волк, коза и капуста для 5 лет. Тап по персонажу на берегу лодки — садится, тап по сидящему —
 * выходит, лодка или ▶ — плыть. Конфликт показывается анимацией и отменяет ход. 💡 — рамка на том, что делать.
 */
export function CrossingGame({ round, start: _start, ...shell }: RoundProps) {
  const level = crossLevelOf(round);
  const [state, setState] = useState<CrossState>(() => initialState(level));
  /** Кто плывёт в лодке прямо сейчас (в состоянии он уже на том берегу). */
  const [transit, setTransit] = useState<Character | null>(null);
  const [sailing, setSailing] = useState(false);
  const [conflict, setConflict] = useState<Conflict | null>(null);
  const [tip, setTip] = useState<CrossHint | null>(null);
  const fx = useGameFx();
  // Все уже на том берегу — до карточки победы поле не нажимается (лодка не уплывает, конфликта нет).
  const busy = locked(level, state, sailing || conflict !== null || fx.won);
  const cargo = transit ?? state.cargo;

  function act(next: CrossState | null) {
    if (!next) return;
    setTip(null);
    setState(next);
  }

  function tapShore(who: Character, i: number) {
    if (busy) return;
    if (state.at[who] !== state.boat) {
      fx.fireShake(i);
      return;
    }
    act(load(level, state, who));
  }

  function tapCargo() {
    if (busy || !state.cargo) return;
    act(unload(state));
  }

  function go() {
    if (busy) return;
    setTip(null);
    const r = sail(level, state);
    if (!r.ok) {
      setConflict({ rule: r.rule, side: r.side });
      fx.later(CONFLICT_MS, () => setConflict(null));
      return;
    }
    setTransit(state.cargo);
    setSailing(true);
    setState(r.state);
    fx.later(SAIL_MS, () => {
      setTransit(null);
      setSailing(false);
      if (isGoal(level, r.state)) {
        fx.cheer();
        fx.win();
      }
    });
  }

  function showTip() {
    if (busy) return;
    setTip(hint(level, state));
  }

  const stage = stageOf(shell.xp);
  const heroMood = fx.won ? 'win' : conflict ? 'no' : fx.mood;
  const tipOn = (kind: CrossHint['kind'], who?: Character) =>
    tip?.kind === kind && (kind !== 'load' || (tip.kind === 'load' && tip.who === who)) ? ' cr-tip' : '';

  function bank(side: Side) {
    return (
      <div className={`cr-bank cr-bank--${side}`}>
        {level.cast.map((who, i) => {
          const here = state.at[who] === side && who !== cargo;
          if (!here) return <span key={who} className="cr-slot" />;
          const reach = conflict?.side === side && conflict.rule[0] === who;
          const scared = conflict?.side === side && conflict.rule[1] === who;
          const prey = reach ? level.cast.indexOf(conflict!.rule[1]) : i;
          return (
            <button
              key={who}
              className={`btn cr-slot cr-char${reach ? ' cr-char--reach' : ''}${scared ? ' cr-char--scared' : ''}${fx.shakeOf(i)}${tipOn('load', who)}`}
              style={reach ? ({ '--reach-n': prey - i } as CSSProperties) : undefined}
              onClick={() => tapShore(who, i)}
              aria-label="Персонаж"
            >
              <CrossingCharacter who={who} scared={scared} />
            </button>
          );
        })}
      </div>
    );
  }

  const boatSide = state.boat;
  return (
    <GameShell {...shell} hint={level.hint} mood={fx.mood} won={fx.won} hidePet>
      <div className={`cr cr--${level.id}`}>
        <div className="cr__scene">
          {bank('L')}
          <div className="cr-river">
            <div
              className={`cr-boat cr-boat--${boatSide}${conflict ? ` cr-boat--bounce-${conflict.side}` : ''}`}
              style={{ '--sail-ms': `${SAIL_MS}ms` } as CSSProperties}
            >
              <button className={`cr-boat__hero${tipOn('sail')}`} onClick={go} aria-label="Плыть">
                <PetFigure stage={stage} color={shell.pet.color} hero={shell.pet.hero} size={112} mood={heroMood} className="cr-hero" />
              </button>
              {cargo ? (
                <button className={`cr-boat__cargo${tipOn('unload')}`} onClick={tapCargo} aria-label="Высадить">
                  <CrossingCharacter who={cargo} />
                </button>
              ) : (
                <span className="cr-boat__cargo cr-boat__cargo--empty" />
              )}
              <BoatHull />
            </div>
          </div>
          {bank('R')}
        </div>
        <div className="cr__controls">
          <button className="btn btn--round cr__tip-btn" onClick={showTip} disabled={busy} aria-label="Подсказка">
            <BulbIcon />
          </button>
          <button className={`btn btn--go cr__go${tipOn('sail')}`} onClick={go} disabled={busy} aria-label="Плыть">
            <PlayIcon className="icon icon--go" />
          </button>
        </div>
      </div>
    </GameShell>
  );
}
