import { useState } from 'react';
import { readingRound } from '../../minigames/reading';
import { GameShell } from './GameShell';
import { MiniPicture } from './MiniPicture';
import type { RoundProps } from './MiniGameScreen';
import { useGameFx } from './useGameFx';

export function ReadingGame({ round, start, ...shell }: RoundProps) {
  const task = readingRound(round, start);
  const [finished, setFinished] = useState(false);
  const fx = useGameFx();
  const prompt = task.syllable ? 'Какого слога не хватает?' : 'С какой буквы начинается слово?';

  function choose(option: string, index: number) {
    if (finished) return;
    if (option !== task.answer) {
      fx.fireShake(index);
      return;
    }
    setFinished(true);
    fx.cheer();
    fx.win();
  }

  return (
    <GameShell {...shell} hint={`Попроси ребёнка назвать картинку: «${task.word}». ${prompt}`} mood={fx.mood} won={fx.won}>
      <div className="practice">
        {!shell.parentHints && <p className="practice__prompt">{prompt}</p>}
        <div className="reading__picture" role="img" aria-label={task.word}><MiniPicture id={task.picture} /></div>
        {task.syllable && <div className="reading__word" aria-live="polite">{task.beginning} {finished ? task.answer : '▢'} {task.ending}</div>}
        <div className="reading__choices">
          {task.choices.map((option, i) => (
            <button key={option} className={`btn reading__choice${finished && option === task.answer ? ' reading__choice--found' : ''}${fx.shakeOf(i)}`}
              disabled={finished} onClick={() => choose(option, i)}>{option}</button>
          ))}
        </div>
      </div>
    </GameShell>
  );
}
