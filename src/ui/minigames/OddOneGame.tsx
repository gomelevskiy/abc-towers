import { useState } from 'react';
import { oddHint, oddRound } from '../../minigames/oddOne';
import { GameShell } from './GameShell';
import type { RoundProps } from './MiniGameScreen';
import { MiniPicture } from './MiniPicture';
import { useGameFx } from './useGameFx';

const NEXT_MS = 1100;

/** «Что лишнее» (§7.1): из четырёх картинок одна не такая, как три другие. */
export function OddOneGame({ round: _round, start: _start, ...shell }: RoundProps) {
  const [tasks] = useState(() => oddRound(Math.random));
  const [step, setStep] = useState(0);
  const [found, setFound] = useState(false);
  const fx = useGameFx();
  const task = tasks[step];

  function choose(i: number) {
    if (found || fx.won) return;
    if (i !== task.odd) {
      fx.fireShake(i);
      return;
    }
    setFound(true);
    fx.cheer();
    if (step + 1 === tasks.length) {
      fx.win();
      return;
    }
    fx.later(NEXT_MS, () => {
      setFound(false);
      setStep((s) => s + 1);
    });
  }

  return (
    <GameShell {...shell} hint={oddHint(task)} mood={fx.mood} won={fx.won}>
      <div className="mg-odd" key={step}>
        {task.items.map((id, i) => {
          const odd = found && i === task.odd;
          return (
            <button
              key={id}
              className={`btn mg-odd__item${fx.shakeOf(i)}${odd ? ' mg-odd__item--found' : ''}${found && !odd ? ' mg-odd__item--rest' : ''}`}
              onClick={() => choose(i)}
              aria-label="Картинка"
            >
              <MiniPicture id={id} />
              {odd && <span className="mg-spark" aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </GameShell>
  );
}
