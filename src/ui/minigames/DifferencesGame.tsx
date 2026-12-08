import { useState } from 'react';
import type { PictureId } from '../../content/alphabet';
import { CheckIcon } from '../icons';
import { GameShell } from './GameShell';
import { MiniPicture } from './MiniPicture';
import type { RoundProps } from './MiniGameScreen';
import { useGameFx } from './useGameFx';

type Picture = PictureId | null;
const SCENES: readonly { left: readonly Picture[]; right: readonly Picture[] }[] = [
  { left: ['sun', 'cloud', 'duck', 'fish', 'ball', 'cat'], right: ['sun', 'cloud', 'duck', 'fish', 'balloon', 'fox'] },
  { left: ['moon', 'balloons', 'car', 'hand', 'raspberry', 'cake'], right: ['sun', 'balloons', 'car', 'hand', 'raspberry', 'cheese'] },
  { left: ['sun', 'cloud', 'balloon', 'fox', 'hamster', 'raspberry'], right: ['sun', null, 'balloons', 'fox', 'hamster', 'watermelon'] },
  { left: ['cloud', 'sun', 'magpie', 'cat', 'mama', 'cake', 'raspberry', 'ball'], right: ['cloud', 'moon', 'magpie', 'fox', 'mama', 'cake', 'raspberry', 'balloon'] },
];

export function DifferencesGame({ round, start: _start, ...shell }: RoundProps) {
  const { left, right } = SCENES[round % SCENES.length];
  const total = left.filter((picture, i) => picture !== right[i]).length;
  const [found, setFound] = useState<number[]>([]);
  const fx = useGameFx();

  function choose(side: number, index: number) {
    if (found.includes(index) || found.length === total) return;
    if (left[index] === right[index]) {
      fx.fireShake(side * left.length + index);
      return;
    }
    setFound([...found, index]);
    fx.cheer();
    if (found.length + 1 === total) fx.win();
  }

  return (
    <GameShell {...shell} hint="Сравни картинки. Нажми на предмет, который отличается или пропал." mood={fx.mood} won={fx.won}>
      <div className="practice">
        <p className="practice__prompt" role="status">Найди отличия · {found.length} / {total}</p>
        <div className="differences">
          {[left, right].map((picture, side) => (
            <div key={side} className="differences__picture" aria-label={side === 0 ? 'Первая картинка' : 'Вторая картинка'} role="group">
              {picture.map((id, i) => (
                <button key={i} className={`differences__item${found.includes(i) ? ' differences__item--found' : ''}${fx.shakeOf(side * left.length + i)}`}
                  onClick={() => choose(side, i)} aria-label={`Место ${i + 1}`} aria-pressed={found.includes(i)}>
                  {id && <MiniPicture id={id} />}
                  {found.includes(i) && <CheckIcon className="differences__mark" />}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </GameShell>
  );
}
