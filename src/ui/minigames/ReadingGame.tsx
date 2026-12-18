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

  function choose(option: string) {
    if (finished || option !== task.answer) return;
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
          {task.choices.map((option) => (
            <button key={option} className={`btn reading__choice${finished && option === task.answer ? ' reading__choice--found' : ''}`}
              disabled={finished} onClick={() => choose(option)}>{option}</button>
          ))}
        </div>
      </div>
    </GameShell>
  );
}
