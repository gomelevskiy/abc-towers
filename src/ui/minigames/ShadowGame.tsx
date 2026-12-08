import { useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { SHADOW_HINT, shadowRound } from '../../minigames/shadows';
import { GameShell } from './GameShell';
import type { RoundProps } from './MiniGameScreen';
import { MiniPicture } from './MiniPicture';
import { useGameFx } from './useGameFx';

/** Картинка летит в тень; потом тень раскрашивается и идёт следующее задание. */
const FLY_MS = 650;
const NEXT_MS = 1300;

interface Fly {
  index: number;
  dx: number;
  dy: number;
  scale: number;
}

/** Тени (§7.1): какая из цветных картинок подходит к тени. */
export function ShadowGame({ round: _round, start: _start, ...shell }: RoundProps) {
  const [tasks] = useState(() => shadowRound(Math.random));
  const [step, setStep] = useState(0);
  const [fly, setFly] = useState<Fly | null>(null);
  const [filled, setFilled] = useState(false);
  const shadowRef = useRef<HTMLDivElement>(null);
  const fx = useGameFx();
  const task = tasks[step];

  function choose(i: number, e: MouseEvent<HTMLButtonElement>) {
    if (fly || fx.won) return;
    if (task.options[i] !== task.target) {
      fx.fireShake(i);
      return;
    }
    const from = e.currentTarget.getBoundingClientRect();
    const to = shadowRef.current?.getBoundingClientRect() ?? from;
    setFly({
      index: i,
      dx: to.left + to.width / 2 - (from.left + from.width / 2),
      dy: to.top + to.height / 2 - (from.top + from.height / 2),
      scale: to.width / from.width,
    });
    fx.cheer();
    fx.later(FLY_MS, () => setFilled(true));
    if (step + 1 === tasks.length) {
      fx.win();
      return;
    }
    fx.later(NEXT_MS, () => {
      setFly(null);
      setFilled(false);
      setStep((s) => s + 1);
    });
  }

  return (
    <GameShell {...shell} hint={SHADOW_HINT} mood={fx.mood} won={fx.won}>
      <div className="mg-shadows" key={step}>
        <div ref={shadowRef} className={`mg-shadow${filled ? ' mg-shadow--filled' : ''}`}>
          <MiniPicture id={task.target} className="mg-shadow__pic" />
        </div>
        <div className="mg-options">
          {task.options.map((id, i) => {
            const flying = fly?.index === i;
            return (
              <button
                key={id}
                className={`btn mg-option${flying ? ' mg-option--fly' : ''}${fx.shakeOf(i)}${fly && !flying ? ' mg-option--away' : ''}`}
                style={flying ? ({ '--dx': `${fly.dx}px`, '--dy': `${fly.dy}px`, '--s': fly.scale } as CSSProperties) : undefined}
                onClick={(e) => choose(i, e)}
                aria-label="Картинка"
              >
                <MiniPicture id={id} />
              </button>
            );
          })}
        </div>
      </div>
    </GameShell>
  );
}
